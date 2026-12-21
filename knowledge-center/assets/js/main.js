/* =====================================================================
   TITAN KNOWLEDGE CENTER — Main interactions
   Rendering, search, filters, viewer, navigation.
   All content is read from assets/js/resources.js.
   ===================================================================== */
(function () {
  "use strict";

  var CONFIG = window.TITAN_CONFIG || {};
  var CATEGORIES = window.TITAN_CATEGORIES || [];
  var SECTIONS = window.TITAN_SECTIONS || [];
  var RESOURCES = (window.TITAN_RESOURCES || []).filter(function (r) { return r && r.id && r.title; });

  var PUBLIC_RESOURCES = RESOURCES.filter(isAvailable);

  var HOME = CONFIG.homepageUrl || "https://planettitanlabshu.github.io/";

  var SECTION_ACCENT = {
    "learning-modules": "#22d3ee",
    "standards": "#3b82f6",
    "technical-knowledge": "#34d399",
    "best-practices": "#e5383b",
    "publications": "#7dd3fc"
  };
  var CATEGORY_COLOR = {
    "ISO/IEC 17025": "#3b82f6",
    "HSSE": "#34d399",
    "Interlaboratory Collaboration": "#22d3ee",
    "Laboratory Standards": "#7dd3fc",
    "Production Chemistry": "#e5383b"
  };

  /* ---------- Icons (inline SVG) ---------- */
  var ICONS = {
    presentation: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/><path d="M7 12l3-3 2 2 4-4"/></svg>',
    standards: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h10l4 4v12H5z"/><path d="M15 4v4h4"/><path d="M8.5 13.5l2 2 4-4.5"/></svg>',
    instrument: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 15h9"/><circle cx="11" cy="17.5" r=".6" fill="currentColor"/><circle cx="14" cy="18.5" r=".6" fill="currentColor"/></svg>',
    innovation: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/><path d="M12 7v3l2 1"/></svg>',
    library: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5M8 19V5"/><path d="M12 19l3.2-14 3.8.9L15.8 20z"/><path d="M3 19h18"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m0 0-6-6m6 6-6 6"/></svg>'
  };

  /* ---------- Utilities ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function escRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  /* Allow only relative paths or https/http links (blocks javascript: etc.) */
  function safeUrl(u) {
    if (!u || typeof u !== "string") return "";
    var v = u.trim();
    if (/^(https?:)?\/\//i.test(v)) return /^https?:\/\//i.test(v) ? v : "";
    if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return "";
    return v;
  }
  function isExternal(u) { return /^https?:\/\//i.test(u); }
  function isPdf(u) { return /\.pdf($|[?#])/i.test(u); }

  function sectionOf(key) {
    for (var i = 0; i < SECTIONS.length; i++) if (SECTIONS[i].key === key) return SECTIONS[i];
    return null;
  }
  function sectionTitle(key) { var s = sectionOf(key); return s ? s.title : "Resource"; }

  function isAvailable(r) {
    return (r.status === "published" || r.status === "external") && !!safeUrl(r.fileUrl);
  }
  function statusLabel(r) {
    if (r.status === "external") return "Official Link";
    if (isAvailable(r)) return "Available";
    return "Coming Soon";
  }
  function statusClass(r) {
    if (r.status === "external" && isAvailable(r)) return "status-external";
    if (isAvailable(r)) return "status-published";
    return "status-coming-soon";
  }

  function formatDate(d) {
    if (!d) return null;
    var parts = String(d).split("-");
    if (parts.length !== 3) return esc(d);
    var dt = new Date(Date.UTC(+parts[0], +parts[1] - 1, +parts[2]));
    if (isNaN(dt)) return esc(d);
    return dt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  }

  function highlight(text, terms) {
    var safe = esc(text);
    if (!terms.length) return safe;
    var pattern = terms.map(function (t) { return escRegex(esc(t)); }).filter(Boolean).join("|");
    if (!pattern) return safe;
    return safe.replace(new RegExp("(" + pattern + ")", "gi"), "<mark>$1</mark>");
  }

  /* ---------- Page transitions ---------- */
  function initTransitions() {
    requestAnimationFrame(function () { document.body.classList.remove("is-loading"); });
    // Safety: never leave the page hidden
    setTimeout(function () { document.body.classList.remove("is-loading"); }, 1200);

    $all("a.js-transition").forEach(function (a) {
      a.addEventListener("click", function (e) {
        if (a.hasAttribute("data-return-to-portal") && window.parent !== window && new URLSearchParams(window.location.search).get("view") === "member-portal") {
          e.preventDefault();
          window.parent.postMessage({type:"titan-knowledge-return"}, new URL(a.href).origin);
          return;
        }
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || a.target === "_blank") return;
        var href = a.getAttribute("href");
        if (!href || href.charAt(0) === "#") return;
        e.preventDefault();
        document.body.classList.add("is-leaving");
        setTimeout(function () { window.location.href = href; }, 320);
      });
    });
    // Restore when returning via back/forward cache
    window.addEventListener("pageshow", function () { document.body.classList.remove("is-leaving", "is-loading"); });
  }

  /* ---------- Header & navigation ---------- */
  function initHeader() {
    var header = $(".site-header");
    var toggle = $(".nav-toggle");
    var nav = $("#site-nav");
    var links = $all("[data-nav-section]", nav);
    var sections = ["explore", "library", "governance"];
    var mode = "";
    var frame = 0;

    function updateHeader() {
      frame = 0;
      header.classList.toggle("is-scrolled", window.scrollY > 24);
      var line = header.offsetHeight + (window.innerHeight - header.offsetHeight) * 0.30;
      var current = "";
      sections.forEach(function (id) {
        var section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= line) current = id;
      });
      links.forEach(function (link) {
        var active = link.dataset.navSection === current &&
          (current !== "library" || (link.dataset.navMode || "") === mode);
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }
    function onScroll() {
      if (!frame) frame = window.requestAnimationFrame(updateHeader);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateHeader();

    function closeNav() {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    }
    toggle.addEventListener("click", function () {
      var open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    $all("a", nav).forEach(function (a) {
      a.addEventListener("click", function (e) {
        closeNav();
        if (!a.dataset.navSection || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        mode = a.dataset.navMode || "";
        if (mode === "training") {
          e.preventDefault();
          openPillar("learning-modules");
          $("#library-title").focus({ preventScroll: true });
        } else if (mode === "search") {
          e.preventDefault();
          resetFilters();
          $("#search-input").focus({ preventScroll: true });
          scrollToLibrary();
        } else {
          if (a.dataset.navSection === "library") resetFilters();
          var section = document.getElementById(a.dataset.navSection);
          var heading = section && $("h2", section);
          if (heading) heading.focus({ preventScroll: true });
        }
        onScroll();
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        closeNav();
        toggle.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (nav.classList.contains("is-open") && !header.contains(e.target)) closeNav();
    });
    window.matchMedia("(min-width: 1001px)").addEventListener("change", closeNav);
  }

  /* ---------- Scroll reveal ---------- */
  var revealObserver = null;
  function initReveal() {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      $all(".reveal").forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); revealObserver.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    $all(".reveal").forEach(function (el) { revealObserver.observe(el); });
  }
  function observeReveal(el) {
    if (revealObserver) revealObserver.observe(el); else el.classList.add("is-visible");
  }

  /* ---------- Pillars (five main menus) ---------- */
  function renderPillars() {
    var grid = $("#pillar-grid");
    if (!grid) return;
    grid.innerHTML = SECTIONS.map(function (s) {
      var items = PUBLIC_RESOURCES.filter(function (r) { return r.type === s.key; });
      var available = items.filter(isAvailable).length;
      var foot = available > 0
        ? available + (available === 1 ? " resource available" : " resources available")
        : "No published resources yet";
      return (
        '<a href="#library" class="pillar reveal" data-pillar="' + esc(s.key) + '" style="--accent:' + SECTION_ACCENT[s.key] + '"' +
        ' aria-label="' + esc(s.title + ": open in library") + '">' +
          '<div class="pillar-top"><span class="pillar-icon">' + (ICONS[s.icon] || ICONS.library) + '</span></div>' +
          '<h3>' + esc(s.title) + '</h3>' +
          '<p class="pillar-summary">' + esc(s.summary) + '</p>' +
          '<div class="pillar-foot"><span>' + esc(foot) + '</span><span class="go">Open ' + ICONS.arrow + '</span></div>' +
        '</a>'
      );
    }).join("");

    $all(".pillar", grid).forEach(function (btn) {
      observeReveal(btn);
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        openPillar(btn.getAttribute("data-pillar"));
      });
    });
  }

  function openPillar(key) {
    state.pillar = key;
    state.active = true; state.limit = 12;
    state.category = "all";
    state.query = "";
    $("#search-input").value = "";
    applyFilters();
    scrollToLibrary();
  }

  function scrollToLibrary() {
    var lib = document.getElementById("library");
    if (lib) lib.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }

  /* ---------- Resource card ---------- */
  function actionsHtml(r, small) {
    var url = safeUrl(r.fileUrl);
    var size = small ? " btn-small" : "";
    if (!isAvailable(r)) {
      return '<span class="btn btn-glass' + size + '" aria-disabled="true">' + ICONS.clock + ' Coming Soon</span>';
    }
    var view;
    if (isExternal(url)) {
      view = '<a class="btn btn-glass' + size + '" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + ICONS.external + ' View Resource</a>';
    } else if (isPdf(url)) {
      view = '<button type="button" class="btn btn-glass' + size + '" data-view="' + esc(r.id) + '">' + ICONS.eye + ' View Resource</button>';
    } else {
      view = '<a class="btn btn-glass' + size + '" href="' + esc(url) + '" target="_blank" rel="noopener">' + ICONS.eye + ' View Resource</a>';
    }
    var dl = (r.downloadable && !isExternal(url))
      ? '<a class="btn btn-primary' + size + '" href="' + esc(url) + '" download>' + ICONS.download + ' Download</a>'
      : "";
    return view + dl;
  }

  function cardHtml(r, terms) {
    var accent = SECTION_ACCENT[r.type] || "#22d3ee";
    var sec = sectionOf(r.type);
    var date = formatDate(r.date);
    var meta = [sectionTitle(r.type), r.category, r.format || "Document"].filter(Boolean).map(esc).join(" · ");
    return '<article class="resource-row" style="--accent:' + accent + '">' +
      '<span class="resource-icon" aria-hidden="true">' + (ICONS[sec ? sec.icon : "file"] || ICONS.file) + '</span>' +
      '<div class="resource-body"><h3>' + highlight(r.title, terms) + '</h3>' +
      '<p class="resource-meta">' + meta + '</p>' +
      '<details class="resource-details"><summary>Details</summary><p>' + highlight(r.description || "", terms) + '</p>' +
      (date ? '<p class="resource-date">' + date + '</p>' : "") + '</details></div>' +
      '<div class="resource-actions"><span class="status ' + statusClass(r) + '">' + statusLabel(r) + '</span>' +
      '<div>' + actionsHtml(r, true) + '</div></div></article>';
  }

  /* ---------- Filters & search ---------- */
  var state = { query: "", category: "all", pillar: null, active: false, limit: 12 };

  function renderCategoryChips() {
    var wrap = $("#category-filters");
    if (!wrap) return;
    var all = [{ key: "all", label: "All Resources", count: PUBLIC_RESOURCES.length }].concat(
      CATEGORIES.map(function (c) {
        return { key: c, label: c, count: PUBLIC_RESOURCES.filter(function (r) { return r.category === c; }).length };
      })
    );
    wrap.innerHTML = all.map(function (c) {
      var dot = c.key === "all" ? "" : '<span class="dot" style="--c:' + (CATEGORY_COLOR[c.key] || "#22d3ee") + '"></span>';
      return '<button type="button" class="chip" data-category="' + esc(c.key) + '" aria-pressed="' + (state.category === c.key) + '">' +
        dot + esc(c.label) + ' <span class="n">' + c.count + '</span></button>';
    }).join("");
    $all(".chip", wrap).forEach(function (chip) {
      chip.addEventListener("click", function () {
        state.category = chip.getAttribute("data-category");
        state.active = true; state.limit = 12;
        applyFilters();
      });
    });
  }

  function haystack(r) {
    return [
      r.title, r.description, r.category, r.format, sectionTitle(r.type), r.type,
      statusLabel(r), (r.keywords || []).join(" ")
    ].join(" ").toLowerCase();
  }

  function getTerms(q) {
    return q.toLowerCase().split(/\s+/).map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function applyFilters() {
    var terms = getTerms(state.query);
    var list = PUBLIC_RESOURCES.filter(function (r) {
      if (state.category !== "all" && r.category !== state.category) return false;
      if (state.pillar && r.type !== state.pillar) return false;
      if (!terms.length) return true;
      var h = haystack(r);
      return terms.every(function (t) { return h.indexOf(t) !== -1; });
    });

    // Available first, then by date (newest), then title
    list.sort(function (a, b) {
      var av = isAvailable(a) ? 0 : 1, bv = isAvailable(b) ? 0 : 1;
      if (av !== bv) return av - bv;
      var ad = a.date || "", bd = b.date || "";
      if (ad !== bd) return ad < bd ? 1 : -1;
      return a.title.localeCompare(b.title);
    });

    var grid = $("#library-grid");
    var empty = $("#empty-state");
    grid.innerHTML = state.active ? list.slice(0, state.limit).map(function (r) { return cardHtml(r, terms); }).join("") : "";
    $("#library-start").hidden = state.active;
    empty.hidden = !state.active || list.length > 0;
    grid.hidden = !state.active || list.length === 0;
    $("#library-more").hidden = !state.active || list.length <= state.limit;
    var noPublished = !PUBLIC_RESOURCES.some(function(r) { return !state.pillar || r.type === state.pillar; });
    $("#empty-title").textContent = noPublished ? "No published resources yet" : "No matching resources";
    $("#empty-message").textContent = noPublished ? "Approved materials will appear here when published." : "Try a different keyword or clear the filters.";
    $all("#pillar-grid .pillar").forEach(function(p) {
      if (p.getAttribute("data-pillar") === state.pillar) p.setAttribute("aria-current", "true");
      else p.removeAttribute("aria-current");
    });

    // Chips state
    $all("#category-filters .chip").forEach(function (c) {
      c.setAttribute("aria-pressed", String(c.getAttribute("data-category") === state.category));
    });

    // Active pillar badge
    var badge = $("#active-pillar");
    if (state.pillar) {
      badge.hidden = false;
      badge.innerHTML = 'Pillar: <strong>' + esc(sectionTitle(state.pillar)) + '</strong>' +
        '<button type="button" aria-label="Clear pillar filter">×</button>';
      $("button", badge).addEventListener("click", function () { state.pillar = null; state.limit = 12; applyFilters(); });
    } else {
      badge.hidden = true; badge.innerHTML = "";
    }

    var total = PUBLIC_RESOURCES.length;
    $("#result-count").textContent = state.active
      ? "Showing " + Math.min(state.limit, list.length) + " of " + list.length + " matching resources"
      : total + " available " + (total === 1 ? "resource" : "resources");
    $("#reset-filters").hidden = !state.active;
  }

  function resetFilters() {
    state = { query: "", category: "all", pillar: null, active: false, limit: 12 };
    $("#search-input").value = "";
    applyFilters();
  }

  function initSearch() {
    var input = $("#search-input");
    input.addEventListener("input", function () {
      state.query = input.value.trim();
      state.active = !!state.query || state.active;
      state.limit = 12;
      applyFilters();
    });
    $("#show-more").addEventListener("click", function () { state.limit += 12; applyFilters(); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { input.value = ""; state.query = ""; state.limit = 12; applyFilters(); }
    });
    $("#reset-filters").addEventListener("click", resetFilters);
    $all('[data-action="reset"]').forEach(function (b) { b.addEventListener("click", resetFilters); });

    // "/" shortcut to focus search
    document.addEventListener("keydown", function (e) {
      var tag = (e.target && e.target.tagName) || "";
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(tag) && !e.target.isContentEditable) {
        e.preventDefault();
        input.focus({ preventScroll: true });
        scrollToLibrary();
      }
    });
  }

  /* ---------- PDF viewer ---------- */
  var lastFocus = null;
  function openViewer(r) {
    var url = safeUrl(r.fileUrl);
    if (!url) return;
    var v = $("#viewer");
    lastFocus = document.activeElement;
    $("#viewer-title").textContent = r.title;
    $("#viewer-kicker").textContent = sectionTitle(r.type) + " · " + (r.format || "PDF");
    $("#viewer-frame").src = url;
    $("#viewer-newtab").href = url;
    var dl = $("#viewer-download");
    if (r.downloadable) { dl.hidden = false; dl.href = url; } else { dl.hidden = true; dl.removeAttribute("href"); }
    v.hidden = false;
    document.body.classList.add("modal-open");
    $(".viewer-close", v).focus();
  }
  function closeViewer() {
    var v = $("#viewer");
    if (v.hidden) return;
    v.hidden = true;
    $("#viewer-frame").src = "about:blank";
    document.body.classList.remove("modal-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function initViewer() {
    document.addEventListener("click", function (e) {
      var btn = e.target.closest && e.target.closest("[data-view]");
      if (btn) {
        var id = btn.getAttribute("data-view");
        var r = PUBLIC_RESOURCES.filter(function (x) { return x.id === id; })[0];
        if (r) openViewer(r);
        return;
      }
      if (e.target.closest && e.target.closest("[data-close]")) closeViewer();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeViewer();
      // simple focus trap
      var v = $("#viewer");
      if (e.key === "Tab" && !v.hidden) {
        var f = $all("a[href]:not([hidden]), button, iframe", v).filter(function (el) { return !el.hidden && el.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------- Homepage links from config ---------- */
  function applyHomeLinks() {
    $all('a[href="https://planettitanlabshu.github.io/"]').forEach(function (a) { a.setAttribute("href", HOME); });
  }

  /* ---------- Init ---------- */
  function init() {
    applyHomeLinks();
    initTransitions();
    initHeader();
    initReveal();
    renderPillars();
    renderCategoryChips();
    initSearch();
    applyFilters();
    initViewer();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
