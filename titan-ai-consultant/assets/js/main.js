/* ==========================================================================
   TITAN AI CONSULTANT — Page controller
   Navigasi, animasi, parallax, scroll reveal, modal, ekosistem, roadmap.
   ========================================================================== */
(function () {
  "use strict";
  var T = window.TITAN, cfg = T.config;
  var SVGNS = "http://www.w3.org/2000/svg";
  var reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  var field = null;

  function $(s, r) { return (r || document).querySelector(s); }
  function $all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function svg(tag, attrs) { var e = document.createElementNS(SVGNS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function domainById(id) { for (var i = 0; i < cfg.domains.length; i++) if (cfg.domains[i].id === id) return cfg.domains[i]; return null; }

  /* ---------- Official logo: tampilkan fallback netral bila logo.png belum ada ---------- */
  function initLogos() {
    $all("img[data-logo]").forEach(function (img) {
      var wrap = img.parentElement;
      function fail() { wrap.classList.add("logo-missing"); }
      if (img.complete && img.naturalWidth === 0) fail();
      img.addEventListener("error", fail);
    });
  }

  /* ---------- Nav ---------- */
  function initNav() {
    var nav = $(".nav"), toggle = $(".nav__toggle"), menu = $("#nav-menu");
    function onScroll() { nav.classList.toggle("is-scrolled", window.scrollY > 20); }
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      menu.classList.toggle("is-open", open);
    });
    $all("a", menu).forEach(function (a) {
      a.addEventListener("click", function () { toggle.setAttribute("aria-expanded", "false"); menu.classList.remove("is-open"); });
    });
  }

  /* ---------- Motion control (pause) ---------- */
  function setPaused(paused) {
    document.body.classList.toggle("is-paused", paused);
    var btn = $(".motion-toggle");
    btn.setAttribute("aria-pressed", String(paused));
    $(".motion-toggle__label", btn).textContent = paused ? "Lanjutkan animasi" : "Jeda animasi";
    $all("svg").forEach(function (s) { if (s.pauseAnimations) { paused ? s.pauseAnimations() : s.unpauseAnimations(); } });
    if (field) { paused ? field.stop() : field.start(); }
  }
  function initMotion() {
    var btn = $(".motion-toggle");
    btn.addEventListener("click", function () { setPaused(btn.getAttribute("aria-pressed") !== "true"); });
    if (reduceMQ.matches) setPaused(true);
  }

  /* ---------- Particles ---------- */
  function initParticles() {
    var canvas = $("#particle-field");
    if (!canvas || !canvas.getContext) return;
    field = new T.ParticleField(canvas);
    var core = $(".core");
    function updateTarget() {
      if (!core) return;
      var r = core.getBoundingClientRect();
      var visible = r.bottom > 0 && r.top < window.innerHeight;
      field.setTarget(visible ? r.left + r.width / 2 : 0, visible ? r.top + r.height / 2 : 0);
    }
    var rt;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { field.resize(); updateTarget(); if (!field.running) field.draw(); }, 150); });
    window.addEventListener("scroll", updateTarget, { passive: true });
    window.addEventListener("pointermove", function (e) { field.mouse.x = e.clientX; field.mouse.y = e.clientY; }, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) field.stop(); else if (!document.body.classList.contains("is-paused")) field.start();
    });
    updateTarget();
    if (reduceMQ.matches || document.body.classList.contains("is-paused")) field.draw(); else field.start();
  }

  /* ---------- Mouse parallax ---------- */
  function initParallax() {
    $all("[data-depth]").forEach(function (e) { e.style.setProperty("--d", e.getAttribute("data-depth")); });
    if (reduceMQ.matches || !window.matchMedia("(pointer: fine)").matches) return;
    var root = document.documentElement, raf = 0, tx = 0, ty = 0;
    window.addEventListener("pointermove", function (e) {
      tx = (e.clientX / window.innerWidth - 0.5) * 2; ty = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(function () { raf = 0;
        if (document.body.classList.contains("is-paused")) return;
        root.style.setProperty("--mx", tx.toFixed(3)); root.style.setProperty("--my", ty.toFixed(3)); });
    }, { passive: true });
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    var items = $all(".reveal");
    if (!("IntersectionObserver" in window) || reduceMQ.matches) { items.forEach(function (e) { e.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (e, i) { e.style.transitionDelay = (i % 4) * 80 + "ms"; io.observe(e); });
  }

  /* ---------- Expertise cards: 3D tilt + glow ---------- */
  function initCards() {
    var fine = window.matchMedia("(pointer: fine)").matches && !reduceMQ.matches;
    $all(".xcard").forEach(function (c) {
      if (fine) {
        c.addEventListener("pointermove", function (e) {
          var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          c.style.setProperty("--px", (x * 100).toFixed(1) + "%"); c.style.setProperty("--py", (y * 100).toFixed(1) + "%");
          c.style.setProperty("--ry", ((x - 0.5) * 8).toFixed(2) + "deg"); c.style.setProperty("--rx", ((0.5 - y) * 8).toFixed(2) + "deg");
        });
        c.addEventListener("pointerleave", function () { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
      }
    });
    $all("[data-explore]").forEach(function (b) { b.addEventListener("click", function () { openModal(b.getAttribute("data-explore"), b); }); });
  }

  /* ---------- Modal ---------- */
  var modal, lastFocus, modalDomain;
  function openModal(id, opener) {
    var d = domainById(id); if (!d) return;
    var card = $('.xcard[data-domain="' + id + '"]');
    modalDomain = id; lastFocus = opener || document.activeElement;
    var box = $(".modal__box", modal);
    box.style.setProperty("--accent", d.color);
    $("#x-modal-code").textContent = "EXPERTISE " + d.code;
    $("#x-modal-title").textContent = d.name;
    $("#x-modal-desc").textContent = card ? $("p", card).textContent : "";
    var ul = $("#x-modal-topics"); ul.innerHTML = "";
    d.topics.forEach(function (t) { var li = document.createElement("li"); li.textContent = t; ul.appendChild(li); });
    modal.hidden = false; document.body.style.overflow = "hidden";
    box.focus();
  }
  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true; document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function goConsult(id) {
    if (T.selectDomain) T.selectDomain(id);
    var cc = $("#command-center");
    cc.scrollIntoView({ behavior: reduceMQ.matches ? "auto" : "smooth", block: "start" });
    setTimeout(function () { if (T.focusConsole) T.focusConsole(); }, reduceMQ.matches ? 0 : 700);
  }
  function initModal() {
    modal = $("#x-modal");
    $all("[data-close]", modal).forEach(function (b) { b.addEventListener("click", closeModal); });
    $("#x-modal-consult").addEventListener("click", function () { var id = modalDomain; closeModal(); goConsult(id); });
    document.addEventListener("keydown", function (e) {
      if (modal.hidden) return;
      if (e.key === "Escape") { closeModal(); return; }
      if (e.key === "Tab") { // focus trap
        var f = $all("button, [href], [tabindex]:not([tabindex='-1'])", $(".modal__box", modal)).filter(function (x) { return !x.disabled && x.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === $(".modal__box", modal))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------- Knowledge ecosystem network ---------- */
  function initEcosystem() {
    var root = $("#eco-svg"), info = $("#eco-info"); if (!root) return;
    var cx = 400, cy = 320, rx = 268, ry = 238, nodes = cfg.ecosystem, n = nodes.length;
    var defs = svg("defs", {});
    var grad = svg("radialGradient", { id: "hubGrad" });
    grad.appendChild(svg("stop", { offset: "0%", "stop-color": "#7dd3fc", "stop-opacity": ".9" }));
    grad.appendChild(svg("stop", { offset: "60%", "stop-color": "#0b5cff", "stop-opacity": ".35" }));
    grad.appendChild(svg("stop", { offset: "100%", "stop-color": "#030712", "stop-opacity": "0" }));
    defs.appendChild(grad); root.appendChild(defs);

    var gMesh = svg("g", {}), gLinks = svg("g", {}), gFlow = svg("g", {}), gNodes = svg("g", {});
    root.appendChild(gMesh); root.appendChild(gLinks); root.appendChild(gFlow);

    var pos = nodes.map(function (nd, i) {
      var a = -Math.PI / 2 + (i / n) * Math.PI * 2;
      return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, a: a };
    });
    // outer mesh (kolaborasi antar-node)
    var meshD = pos.map(function (p, i) { return (i ? "L" : "M") + p.x.toFixed(1) + " " + p.y.toFixed(1); }).join(" ") + " Z";
    gMesh.appendChild(svg("path", { d: meshD, class: "eco__mesh" }));
    for (var i = 0; i < n; i += 2) {
      var p1 = pos[i], p2 = pos[(i + 3) % n];
      gMesh.appendChild(svg("path", { d: "M" + p1.x + " " + p1.y + " L" + p2.x + " " + p2.y, class: "eco__mesh" }));
    }

    var linkEls = [];
    nodes.forEach(function (nd, i) {
      var p = pos[i];
      var bend = (i % 2 ? 1 : -1) * 40;
      var mx = (cx + p.x) / 2 + Math.cos(p.a + Math.PI / 2) * bend, my = (cy + p.y) / 2 + Math.sin(p.a + Math.PI / 2) * bend;
      var dOut = "M" + cx + " " + cy + " Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + p.x.toFixed(1) + " " + p.y.toFixed(1);
      var dIn = "M" + p.x.toFixed(1) + " " + p.y.toFixed(1) + " Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + cx + " " + cy;
      var link = svg("path", { d: dOut, class: "eco__link" + (i % 2 ? " eco__link--rev" : ""), stroke: nd.color });
      gLinks.appendChild(link); linkEls.push(link);
      // bidirectional knowledge flow
      [[dOut, 2.6 + (i % 3) * 0.5, 0], [dIn, 3 + (i % 2) * 0.6, 1.2]].forEach(function (f, k) {
        var c = svg("circle", { r: k ? 3 : 2.4, fill: k ? "#ffffff" : nd.color });
        c.style.filter = "drop-shadow(0 0 5px " + nd.color + ")";
        var am = svg("animateMotion", { dur: f[1] + "s", repeatCount: "indefinite", path: f[0], begin: f[2] + "s" });
        c.appendChild(am); gFlow.appendChild(c);
      });
    });

    // hub
    var hub = svg("g", { class: "eco__hub" });
    hub.appendChild(svg("circle", { cx: cx, cy: cy, r: 110, fill: "url(#hubGrad)" }));
    var r1 = svg("circle", { cx: cx, cy: cy, r: 78, fill: "none", stroke: "#22d3ee", "stroke-width": 1.5, "stroke-dasharray": "40 14 6 14", class: "eco__hub-ring" });
    r1.style.transformOrigin = cx + "px " + cy + "px";
    var r2 = svg("circle", { cx: cx, cy: cy, r: 64, fill: "none", stroke: "#ff3b5c", "stroke-width": 2, "stroke-dasharray": "90 50", class: "eco__hub-ring eco__hub-ring--rev" });
    r2.style.transformOrigin = cx + "px " + cy + "px";
    var r3 = svg("circle", { cx: cx, cy: cy, r: 92, fill: "none", stroke: "#22ff9a", "stroke-width": 1, "stroke-dasharray": "2 8", class: "eco__hub-ring eco__hub-ring--rev" });
    r3.style.transformOrigin = cx + "px " + cy + "px";
    hub.appendChild(r3); hub.appendChild(r1); hub.appendChild(r2);
    hub.appendChild(svg("circle", { cx: cx, cy: cy, r: 50, fill: "rgba(3,7,18,.92)", stroke: "#7dd3fc", "stroke-width": 1.5 }));
    var t1 = svg("text", { x: cx, y: cy - 2, "text-anchor": "middle", fill: "#fff", "font-family": "Orbitron, sans-serif", "font-size": 15, "font-weight": 700 }); t1.textContent = "TITAN AI";
    var t2 = svg("text", { x: cx, y: cy + 16, "text-anchor": "middle", fill: "#7dd3fc", "font-family": "JetBrains Mono, monospace", "font-size": 9, "letter-spacing": 2 }); t2.textContent = "CONSULTANT";
    hub.appendChild(t1); hub.appendChild(t2);
    hub.setAttribute("tabindex", "0"); hub.setAttribute("role", "button"); hub.setAttribute("aria-label", "TITAN AI Consultant (pusat ekosistem)");
    hub.style.cursor = "pointer";

    root.appendChild(gNodes); root.appendChild(hub);

    var nodeEls = [];
    nodes.forEach(function (nd, i) {
      var p = pos[i];
      var g = svg("g", { class: "eco__node", tabindex: "0", role: "button", "aria-label": nd.label });
      g.appendChild(svg("circle", { class: "halo", cx: p.x, cy: p.y, r: 22, fill: nd.color, opacity: ".35" }));
      g.appendChild(svg("circle", { class: "disc", cx: p.x, cy: p.y, r: 15, stroke: nd.color }));
      g.appendChild(svg("circle", { cx: p.x, cy: p.y, r: 4.5, fill: nd.color }));
      var anchor = Math.abs(Math.cos(p.a)) < 0.3 ? "middle" : (Math.cos(p.a) > 0 ? "start" : "end");
      var lx = p.x + (anchor === "start" ? 24 : anchor === "end" ? -24 : 0);
      var ly = p.y + (anchor === "middle" ? (Math.sin(p.a) < 0 ? -28 : 38) : 4);
      var tx = svg("text", { x: lx, y: ly, "text-anchor": anchor }); tx.textContent = nd.label;
      g.appendChild(tx);
      gNodes.appendChild(g); nodeEls.push(g);
      function act() { activate(i); }
      g.addEventListener("click", act);
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } });
    });

    function renderInfo(title, desc, nd) {
      info.innerHTML = "";
      var ey = document.createElement("p"); ey.className = "eyebrow"; ey.textContent = nd ? "KNOWLEDGE NODE" : "CORE";
      var h = document.createElement("h3"); h.textContent = title; if (nd) h.style.color = nd.color;
      var p = document.createElement("p"); p.textContent = desc;
      info.appendChild(ey); info.appendChild(h); info.appendChild(p);
      if (nd && nd.domain) {
        var b = document.createElement("button"); b.type = "button"; b.className = "btn btn--primary btn--sm";
        b.innerHTML = "<span>Konsultasikan</span><i aria-hidden=\"true\">→</i>";
        b.addEventListener("click", function () { goConsult(nd.domain); });
        info.appendChild(b);
      }
      if (nd && nd.link === "calculator") {
        var a = document.createElement("a"); a.className = "btn btn--ghost btn--sm"; a.href = cfg.links.calculator; a.textContent = "Buka Laboratory Calculator ↗";
        info.appendChild(a);
      }
    }
    function activate(i) {
      root.classList.add("has-active");
      nodeEls.forEach(function (g, k) { g.classList.toggle("is-active", k === i); });
      linkEls.forEach(function (l, k) { l.classList.toggle("is-active", k === i); });
      renderInfo(nodes[i].label, nodes[i].desc, nodes[i]);
    }
    function reset() {
      root.classList.remove("has-active");
      nodeEls.forEach(function (g) { g.classList.remove("is-active"); });
      linkEls.forEach(function (l) { l.classList.remove("is-active"); });
      renderInfo("TITAN AI Consultant", "Pusat yang menghubungkan standar, metode, kimia produksi, keselamatan, mutu, perhitungan, dan manajemen laboratorium dalam satu ekosistem pengetahuan Planet TITAN.", null);
    }
    hub.addEventListener("click", reset);
    hub.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); reset(); } });
    if (document.body.classList.contains("is-paused") && root.pauseAnimations) root.pauseAnimations();
  }

  /* ---------- Roadmap ---------- */
  function initRoadmap() {
    var list = $("#road-list"), panel = $("#road-panel"); if (!list) return;
    var tabs = [];
    cfg.roadmap.forEach(function (p, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "phase" + (p.status === "active" ? " phase--active" : "");
      b.setAttribute("role", "tab"); b.id = "phase-tab-" + i; b.setAttribute("aria-controls", "road-panel");
      b.innerHTML = '<span class="phase__dot"></span><span class="phase__name"></span><span class="phase__status"></span>';
      $(".phase__dot", b).textContent = p.code;
      $(".phase__name", b).textContent = p.name;
      $(".phase__status", b).textContent = p.status === "active" ? "IN DEVELOPMENT" : "PLANNED";
      b.addEventListener("click", function () { select(i); });
      b.addEventListener("keydown", function (e) {
        var k = e.key, j = i;
        if (k === "ArrowRight" || k === "ArrowDown") j = (i + 1) % tabs.length;
        else if (k === "ArrowLeft" || k === "ArrowUp") j = (i - 1 + tabs.length) % tabs.length;
        else return;
        e.preventDefault(); select(j); tabs[j].focus();
      });
      list.appendChild(b); tabs.push(b);
    });
    function select(i) {
      tabs.forEach(function (t, k) { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; });
      var p = cfg.roadmap[i];
      panel.setAttribute("aria-labelledby", "phase-tab-" + i);
      panel.innerHTML = "";
      var ey = document.createElement("p"); ey.className = "eyebrow";
      ey.textContent = "PHASE " + p.code + " · " + (p.status === "active" ? "IN DEVELOPMENT" : "PLANNED");
      if (p.status === "active") ey.style.color = "var(--warn)";
      var h = document.createElement("h3"); h.textContent = p.name;
      var d = document.createElement("p"); d.textContent = p.desc;
      panel.appendChild(ey); panel.appendChild(h); panel.appendChild(d);
    }
    select(0);
  }

  document.addEventListener("DOMContentLoaded", function () {
    initLogos(); initNav(); initParallax(); initReveal(); initCards(); initModal();
    initEcosystem(); initRoadmap(); initParticles(); initMotion();
  });
})();
