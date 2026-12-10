/* ==========================================================================
   TITAN AI CONSULTANT — Consultation engine & Command Center UI
   --------------------------------------------------------------------------
   Arsitektur provider:
     - DemoProvider   : AKTIF. Tidak menghasilkan jawaban teknis; hanya
                        menampilkan struktur jawaban berlabel DEMO.
     - RemoteProvider : DISIAPKAN untuk Phase 03. Memanggil secure backend
                        (proxy) milik CoP. API key TIDAK PERNAH disimpan di
                        frontend / repository publik.
   Kontrak respons provider (Promise):
     { mode: "demo"|"live", domainId, sections: {
         problem, analysis, actions, references, risk, conclusion }, sources: [] }
   ========================================================================== */
(function () {
  "use strict";
  var T = window.TITAN = window.TITAN || {};
  var cfg = T.config;

  var SECTION_TITLES = [
    ["problem", "1. Problem Understanding"],
    ["analysis", "2. Technical Analysis"],
    ["actions", "3. Recommended Actions"],
    ["references", "4. Reference Sources"],
    ["risk", "5. Risk and Limitation"],
    ["conclusion", "6. Conclusion"]
  ];

  /* ---------- Domain classifier (heuristik kata kunci, transparan) ---------- */
  function classify(text) {
    var q = text.toLowerCase(), best = null, bestScore = 0;
    cfg.domains.forEach(function (d) {
      var s = 0;
      d.keywords.forEach(function (k) { if (q.indexOf(k) !== -1) s += k.length > 4 ? 2 : 1; });
      if (s > bestScore) { bestScore = s; best = d; }
    });
    return best;
  }
  function domainById(id) { for (var i = 0; i < cfg.domains.length; i++) if (cfg.domains[i].id === id) return cfg.domains[i]; return null; }

  /* ---------- Providers ---------- */
  var DemoProvider = {
    consult: function (req) {
      var d = req.domain;
      return new Promise(function (resolve) {
        setTimeout(function () {
          resolve({
            mode: "demo",
            domainId: d ? d.id : null,
            sources: [],
            sections: {
              problem: "Pertanyaan diterima: “" + req.question + "”. Bidang terpetakan: " + (d ? d.name : "belum teridentifikasi") + ". Pada versi aktif, bagian ini akan merangkum konteks masalah dan informasi yang masih diperlukan.",
              analysis: "[DEMO] Belum ada analisis teknis. Bagian ini akan diisi setelah mesin AI terhubung dengan knowledge base terverifikasi (Phase 02–03).",
              actions: "[DEMO] Belum ada rekomendasi. Langkah tindakan hanya akan ditampilkan setelah sistem tervalidasi oleh pakar laboratorium.",
              references: "Belum tersedia. Referensi hanya akan dikutip dari dokumen yang terverifikasi dan sah digunakan — tidak ada referensi yang ditampilkan pada mode DEMO.",
              risk: "Prototipe ini tidak memberikan konsultasi teknis. Jangan gunakan tampilan ini sebagai dasar keputusan teknis, operasional, maupun keselamatan.",
              conclusion: "Simulasi struktur jawaban selesai. Untuk kebutuhan saat ini, silakan berkonsultasi dengan personel laboratorium kompeten dan mengacu pada prosedur resmi."
            }
          });
        }, req.latency || 2600);
      });
    }
  };

  var RemoteProvider = {
    /* Phase 03 — contoh kerangka; belum dipanggil selama cfg.ai.mode = "demo". */
    consult: function (req) {
      if (!cfg.ai.endpoint) return Promise.reject(new Error("Endpoint AI belum dikonfigurasi."));
      var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      var timer = ctrl && setTimeout(function () { ctrl.abort(); }, cfg.ai.timeoutMs);
      return fetch(cfg.ai.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: req.question, domain: req.domain ? req.domain.id : null }),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      }).finally(function () { if (timer) clearTimeout(timer); });
    }
  };

  T.engine = {
    provider: function () { return cfg.ai.mode === "remote" ? RemoteProvider : DemoProvider; },
    consult: function (req) { return this.provider().consult(req); },
    classify: classify
  };

  /* ---------- UI ---------- */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function initCommandCenter() {
    var chat = document.getElementById("cc-chat");
    if (!chat) return;
    var form = document.getElementById("cc-form"),
        input = document.getElementById("cc-input"),
        send = document.getElementById("cc-send"),
        clearBtn = document.getElementById("cc-clear"),
        newBtn = document.getElementById("cc-new"),
        select = document.getElementById("cc-domain"),
        topics = document.getElementById("cc-topics"),
        samples = document.getElementById("cc-samples"),
        history = document.getElementById("cc-history"),
        processing = document.getElementById("cc-processing"),
        steps = document.getElementById("cc-steps").children,
        domainLabel = document.getElementById("cc-domain-label"),
        summary = document.getElementById("cc-summary"),
        miniroad = document.getElementById("cc-miniroad");

    var welcomeHTML = chat.innerHTML;
    var state = { busy: false, count: 0, log: [] };
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // domain select
    cfg.domains.forEach(function (d) {
      var o = el("option", null, d.code + " — " + d.name); o.value = d.id; select.appendChild(o);
    });
    select.addEventListener("change", function () { renderTopics(); updateDomainLabel(); });

    // sample questions → auto-fill input
    cfg.sampleQuestions.forEach(function (q) {
      var b = el("button", null, q); b.type = "button"; b.title = q;
      b.addEventListener("click", function () { input.value = q; input.focus(); });
      samples.appendChild(b);
    });

    // mini roadmap
    cfg.roadmap.forEach(function (p) {
      var li = el("li", p.status === "active" ? "is-active" : null, "Phase " + p.code + " — " + p.name + (p.status === "active" ? " (In Development)" : " (Planned)"));
      miniroad.appendChild(li);
    });

    function currentDomain() { return select.value === "auto" ? null : domainById(select.value); }
    function updateDomainLabel() { var d = currentDomain(); domainLabel.textContent = d ? d.name.toUpperCase() : "AUTO"; }

    function renderTopics() {
      topics.innerHTML = "";
      var list = currentDomain() ? [currentDomain()] : cfg.domains.slice(0, 4);
      list.forEach(function (d) {
        d.topics.slice(0, currentDomain() ? 6 : 2).forEach(function (t) {
          var b = el("button", null, t); b.type = "button";
          b.addEventListener("click", function () {
            input.value = "Saya ingin berkonsultasi mengenai " + t.toLowerCase() + " (" + d.name + ").";
            input.focus();
          });
          topics.appendChild(b);
        });
      });
    }
    renderTopics();

    function setSummary(status, domain) {
      var dd = summary.querySelectorAll("dd");
      dd[0].textContent = status;
      dd[1].textContent = domain ? domain.name : "—";
      dd[2].textContent = String(state.count);
    }

    function scrollChat() { chat.scrollTop = chat.scrollHeight; }

    function addUser(text) {
      var m = el("div", "msg msg--user");
      var av = el("div", "msg__avatar", "YOU"); av.setAttribute("aria-hidden", "true");
      m.appendChild(av); m.appendChild(el("div", "msg__bubble", text));
      chat.appendChild(m); scrollChat();
    }

    function addResponse(res) {
      var d = domainById(res.domainId);
      var m = el("div", "msg msg--sys");
      var av = el("div", "msg__avatar"); av.setAttribute("aria-hidden", "true"); av.appendChild(el("span"));
      var bubble = el("div", "msg__bubble resp");
      var head = el("div", "resp__head");
      head.appendChild(el("span", "badge badge--demo", res.mode === "demo" ? "DEMO · STRUCTURE PREVIEW" : "LIVE"));
      head.appendChild(el("span", "resp__domain", "Bidang: " + (d ? d.code + " " + d.name : "Tidak teridentifikasi") + (res.mode === "demo" ? " (klasifikasi kata kunci)" : "")));
      bubble.appendChild(head);
      var grid = el("div", "resp__grid");
      SECTION_TITLES.forEach(function (s) {
        var sec = el("section", "resp__sec" + (s[0] === "risk" ? " resp__sec--warn" : ""));
        sec.appendChild(el("h4", null, s[1]));
        sec.appendChild(el("p", null, res.sections[s[0]] || "—"));
        grid.appendChild(sec);
      });
      bubble.appendChild(grid);
      bubble.appendChild(el("p", "resp__foot", "Mode DEMO: tidak ada mesin AI yang terhubung. AI Integration — Coming Soon."));
      m.appendChild(av); m.appendChild(bubble);
      chat.appendChild(m); scrollChat();
    }

    function addError(msg) {
      var m = el("div", "msg msg--sys");
      var b = el("div", "msg__bubble"); b.appendChild(el("p", "msg__note", msg));
      m.appendChild(el("div", "msg__avatar")); m.appendChild(b); chat.appendChild(m); scrollChat();
    }

    function addHistory(q) {
      var empty = history.querySelector(".history__empty"); if (empty) empty.remove();
      var li = el("li"), b = el("button", null, q); b.type = "button"; b.title = q;
      b.addEventListener("click", function () { input.value = q; input.focus(); });
      li.appendChild(b); history.insertBefore(li, history.firstChild);
    }

    function runSteps(total) {
      var i = 0, per = total / steps.length, timers = [];
      for (var k = 0; k < steps.length; k++) steps[k].className = "";
      (function next() {
        if (i > 0) steps[i - 1].className = "is-done";
        if (i < steps.length) { steps[i].className = "is-active"; i++; timers.push(setTimeout(next, per)); }
      })();
      return function () { timers.forEach(clearTimeout); for (var k = 0; k < steps.length; k++) steps[k].className = "is-done"; };
    }

    function setBusy(b) {
      state.busy = b; send.disabled = b; processing.hidden = !b;
      chat.setAttribute("aria-busy", b ? "true" : "false");
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = input.value.trim();
      if (!q || state.busy) { if (!q) input.focus(); return; }
      var domain = currentDomain() || classify(q);
      state.count++; state.log.push({ q: q, domain: domain ? domain.id : null });
      addUser(q); addHistory(q); input.value = "";
      setSummary("Simulasi diproses (DEMO)", domain);
      var latency = reduce ? 400 : 2600;
      setBusy(true);
      var finish = runSteps(latency);
      T.engine.consult({ question: q, domain: domain, latency: latency })
        .then(function (res) { finish(); addResponse(res); setSummary("Simulasi selesai (DEMO)", domain); })
        .catch(function (err) { finish(); addError("Konsultasi tidak dapat diproses: " + err.message); setSummary("Gagal", domain); })
        .then(function () { setBusy(false); input.focus(); });
    });

    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit", { cancelable: true })); }
    });

    function reset(clearHistory) {
      if (state.busy) return;
      chat.innerHTML = welcomeHTML; input.value = "";
      if (clearHistory) { state.count = 0; state.log = []; }
      setSummary("Menunggu pertanyaan", null);
    }
    clearBtn.addEventListener("click", function () { reset(false); input.focus(); });
    newBtn.addEventListener("click", function () { select.value = "auto"; renderTopics(); updateDomainLabel(); reset(false); input.focus(); });

    /* Public hook: pilih bidang dari kartu / ekosistem */
    T.selectDomain = function (id) {
      if (domainById(id)) select.value = id; else select.value = "auto";
      renderTopics(); updateDomainLabel();
    };
    T.focusConsole = function () { input.focus({ preventScroll: true }); };
  }

  document.addEventListener("DOMContentLoaded", initCommandCenter);
})();
