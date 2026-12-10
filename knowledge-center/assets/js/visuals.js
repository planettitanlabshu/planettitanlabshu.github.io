/* =====================================================================
   TITAN KNOWLEDGE CENTER — Hero Visuals (lightweight canvas)
   Holographic library ring · knowledge nodes · energy pulses ·
   molecules · instrument glyphs · data streams · particles
   - Pauses when the hero is off-screen or the tab is hidden
   - Renders a single static frame for prefers-reduced-motion
   ===================================================================== */
(function () {
  "use strict";

  var canvas = document.getElementById("hero-canvas");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var COLORS = { red: "229,56,59", blue: "59,130,246", cyan: "34,211,238", green: "52,211,153", white: "232,238,252" };
  var EDGE_COLORS = [COLORS.cyan, COLORS.blue, COLORS.green, COLORS.red];

  var W = 0, H = 0, DPR = 1, cx = 0, cy = 0, R = 0;
  var particles = [], nodes = [], edges = [], pulses = [], molecules = [], glyphs = [], streams = [], spines = [];
  var running = false, visible = true, rafId = null, last = 0, t = 0;

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }

  /* ---------- Build scene ---------- */
  function build() {
    var rect = canvas.getBoundingClientRect();
    W = Math.max(1, rect.width); H = Math.max(1, rect.height);
    DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    var mobile = W < 640;
    cx = mobile ? W * 0.62 : W * 0.68;
    cy = mobile ? H * 0.26 : H * 0.5;
    R = Math.min(mobile ? W * 0.42 : W * 0.24, H * 0.36);

    // Ambient particles
    var count = Math.min(110, Math.round((W * H) / 14000));
    particles = [];
    for (var i = 0; i < count; i++) {
      particles.push({ x: rand(0, W), y: rand(0, H), r: rand(0.4, 1.6), vx: rand(-0.06, 0.06), vy: rand(-0.12, -0.02),
                       a: rand(0.15, 0.6), tw: rand(0, Math.PI * 2), c: Math.random() < 0.8 ? COLORS.cyan : pick([COLORS.white, COLORS.green]) });
    }

    // Knowledge nodes (laboratory hubs) around the core
    nodes = [];
    var nCount = mobile ? 10 : 15;
    for (var n = 0; n < nCount; n++) {
      var ang = (n / nCount) * Math.PI * 2 + rand(-0.2, 0.2);
      var dist = R * rand(1.15, 1.75);
      nodes.push({ bx: cx + Math.cos(ang) * dist, by: cy + Math.sin(ang) * dist * 0.62, ph: rand(0, 6.28),
                   r: rand(1.8, 3.2), c: pick(EDGE_COLORS) });
    }
    // Edges: nearest neighbours + links to core
    edges = [];
    for (var a = 0; a < nodes.length; a++) {
      edges.push([a, (a + 1) % nodes.length]);
      if (a % 3 === 0) edges.push([a, -1]); // -1 = core
      if (a % 4 === 1) edges.push([a, (a + 3) % nodes.length]);
    }
    pulses = [];

    // Holographic library: ring of book spines
    spines = [];
    var sCount = mobile ? 40 : 60;
    for (var s = 0; s < sCount; s++) {
      spines.push({ a: (s / sCount) * Math.PI * 2, h: rand(0.45, 1), w: rand(2, 4.2), c: Math.random() < 0.12 ? COLORS.red : (Math.random() < 0.2 ? COLORS.green : COLORS.cyan) });
    }

    // Molecules (hexagonal rings)
    molecules = [];
    var mCount = mobile ? 2 : 3;
    var spots = [[0.43, 0.2], [0.92, 0.78], [0.88, 0.16], [0.5, 0.85]];
    for (var m = 0; m < mCount; m++) {
      molecules.push({ x: W * spots[m][0], y: H * spots[m][1], s: rand(14, 22), rot: rand(0, 6.28), vr: rand(-0.0025, 0.0025) || 0.001, ph: rand(0, 6.28), c: pick([COLORS.cyan, COLORS.green, COLORS.blue]) });
    }

    // Instrument glyphs
    glyphs = [];
    var kinds = ["flask", "tube", "chroma", "flask"];
    var gspots = mobile ? [[0.86, 0.48], [0.18, 0.08]] : [[0.5, 0.62], [0.95, 0.42], [0.8, 0.9], [0.56, 0.1]];
    for (var g = 0; g < gspots.length; g++) {
      glyphs.push({ x: W * gspots[g][0], y: H * gspots[g][1], k: kinds[g % kinds.length], s: rand(18, 26), ph: rand(0, 6.28) });
    }

    // Data streams (columns of tiny glyphs drifting upward)
    streams = [];
    var cols = mobile ? 3 : 6;
    for (var c = 0; c < cols; c++) {
      streams.push({ x: W * rand(0.5, 0.98), y: rand(0, H), speed: rand(0.15, 0.35), len: (rand(6, 12)) | 0, chars: genChars(14) });
    }
  }

  function genChars(n) {
    var src = "0123456789ABCDEF.Δσμ±";
    var out = [];
    for (var i = 0; i < n; i++) out.push(src[(Math.random() * src.length) | 0]);
    return out;
  }

  /* ---------- Draw helpers ---------- */
  function glowDot(x, y, r, c, a) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r * 5);
    g.addColorStop(0, "rgba(" + c + "," + a + ")");
    g.addColorStop(1, "rgba(" + c + ",0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(" + c + "," + Math.min(1, a + 0.3) + ")";
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  function nodePos(i) {
    if (i === -1) return { x: cx, y: cy };
    var n = nodes[i];
    return { x: n.bx + Math.cos(t * 0.0004 + n.ph) * 6, y: n.by + Math.sin(t * 0.0005 + n.ph) * 5 };
  }

  function drawCore() {
    var pulse = 1 + Math.sin(t * 0.0012) * 0.04;
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.75 * pulse);
    g.addColorStop(0, "rgba(125,211,252,0.32)");
    g.addColorStop(0.35, "rgba(59,130,246,0.16)");
    g.addColorStop(1, "rgba(59,130,246,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 0.75 * pulse, 0, Math.PI * 2); ctx.fill();

    // Inner latitude lines (globe of knowledge)
    ctx.lineWidth = 0.8;
    for (var k = -2; k <= 2; k++) {
      ctx.strokeStyle = "rgba(" + COLORS.cyan + "," + (0.12 + (2 - Math.abs(k)) * 0.04) + ")";
      ctx.beginPath();
      ctx.ellipse(cx, cy + k * R * 0.09, R * 0.26 * Math.cos(k * 0.38), R * 0.06, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    var rot = t * 0.0003;
    for (var m = 0; m < 3; m++) {
      ctx.strokeStyle = "rgba(" + COLORS.blue + ",0.22)";
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.abs(Math.cos(rot + m * 1.05)) * R * 0.26 + 0.5, R * 0.26, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawLibrary(front) {
    // A tilted ring of glowing book spines; draw back half first, front half after the core
    var rot = t * 0.00012;
    var rx = R * 1.0, ry = R * 0.3, baseH = R * 0.34;
    for (var i = 0; i < spines.length; i++) {
      var sp = spines[i];
      var ang = sp.a + rot;
      var depth = Math.sin(ang); // -1 back .. 1 front
      if ((depth >= 0) !== front) continue;
      var x = cx + Math.cos(ang) * rx;
      var y = cy + depth * ry;
      var scale = 0.65 + (depth + 1) * 0.22;
      var h = baseH * sp.h * scale;
      var alpha = 0.08 + (depth + 1) * 0.2;
      var grad = ctx.createLinearGradient(x, y - h, x, y);
      grad.addColorStop(0, "rgba(" + sp.c + "," + (alpha * 0.2) + ")");
      grad.addColorStop(1, "rgba(" + sp.c + "," + alpha + ")");
      ctx.fillStyle = grad;
      ctx.fillRect(x - (sp.w * scale) / 2, y - h, sp.w * scale, h);
    }
    // Shelf ellipse
    ctx.strokeStyle = "rgba(" + COLORS.cyan + "," + (front ? 0.35 : 0.14) + ")";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
    ctx.stroke();
  }

  function drawNetwork(dt) {
    ctx.lineWidth = 0.7;
    for (var e = 0; e < edges.length; e++) {
      var p1 = nodePos(edges[e][0]), p2 = nodePos(edges[e][1]);
      ctx.strokeStyle = "rgba(" + COLORS.blue + ",0.16)";
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
    }
    // Spawn energy pulses (collaboration between laboratories)
    if (!reduceMotion && pulses.length < 9 && Math.random() < 0.035) {
      var ed = pick(edges);
      pulses.push({ e: ed, p: 0, sp: rand(0.00035, 0.0007), c: pick(EDGE_COLORS), dir: Math.random() < 0.5 });
    }
    for (var i = pulses.length - 1; i >= 0; i--) {
      var pu = pulses[i];
      pu.p += pu.sp * dt;
      if (pu.p >= 1) { pulses.splice(i, 1); continue; }
      var a = nodePos(pu.e[pu.dir ? 0 : 1]), b = nodePos(pu.e[pu.dir ? 1 : 0]);
      var x = a.x + (b.x - a.x) * pu.p, y = a.y + (b.y - a.y) * pu.p;
      var tx = a.x + (b.x - a.x) * Math.max(0, pu.p - 0.12), ty = a.y + (b.y - a.y) * Math.max(0, pu.p - 0.12);
      var lg = ctx.createLinearGradient(tx, ty, x, y);
      lg.addColorStop(0, "rgba(" + pu.c + ",0)"); lg.addColorStop(1, "rgba(" + pu.c + ",0.85)");
      ctx.strokeStyle = lg; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke();
      glowDot(x, y, 1.6, pu.c, 0.5);
    }
    for (var n = 0; n < nodes.length; n++) {
      var p = nodePos(n);
      var tw = 0.45 + Math.sin(t * 0.002 + nodes[n].ph) * 0.15;
      glowDot(p.x, p.y, nodes[n].r, nodes[n].c, tw * 0.5);
      ctx.strokeStyle = "rgba(" + nodes[n].c + ",0.35)";
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.arc(p.x, p.y, nodes[n].r + 4, 0, Math.PI * 2); ctx.stroke();
    }
  }

  function drawMolecule(m) {
    var bob = Math.sin(t * 0.0006 + m.ph) * 6;
    ctx.save();
    ctx.translate(m.x, m.y + bob);
    ctx.rotate(m.rot);
    ctx.strokeStyle = "rgba(" + m.c + ",0.38)"; ctx.lineWidth = 1;
    var pts = [];
    for (var i = 0; i < 6; i++) { var a = (i / 6) * Math.PI * 2; pts.push([Math.cos(a) * m.s, Math.sin(a) * m.s]); }
    ctx.beginPath();
    for (var j = 0; j <= 6; j++) { var q = pts[j % 6]; j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
    ctx.stroke();
    // inner bonds
    ctx.strokeStyle = "rgba(" + m.c + ",0.2)";
    ctx.beginPath(); ctx.arc(0, 0, m.s * 0.55, 0, Math.PI * 2); ctx.stroke();
    // substituents
    for (var k = 0; k < 6; k += 2) {
      var p = pts[k];
      ctx.strokeStyle = "rgba(" + m.c + ",0.3)";
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] * 1.7, p[1] * 1.7); ctx.stroke();
      ctx.fillStyle = "rgba(" + (k === 2 ? COLORS.red : m.c) + ",0.6)";
      ctx.beginPath(); ctx.arc(p[0] * 1.7, p[1] * 1.7, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    for (var z = 0; z < 6; z++) { ctx.fillStyle = "rgba(" + COLORS.white + ",0.55)"; ctx.beginPath(); ctx.arc(pts[z][0], pts[z][1], 1.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }

  function drawGlyph(g) {
    var bob = Math.sin(t * 0.0005 + g.ph) * 5;
    var s = g.s;
    ctx.save();
    ctx.translate(g.x, g.y + bob);
    ctx.strokeStyle = "rgba(" + COLORS.cyan + ",0.26)";
    ctx.lineWidth = 1.1; ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.beginPath();
    if (g.k === "flask") {
      ctx.moveTo(-s * 0.18, -s * 0.6); ctx.lineTo(-s * 0.18, -s * 0.1); ctx.lineTo(-s * 0.55, s * 0.55);
      ctx.lineTo(s * 0.55, s * 0.55); ctx.lineTo(s * 0.18, -s * 0.1); ctx.lineTo(s * 0.18, -s * 0.6);
      ctx.moveTo(-s * 0.28, -s * 0.6); ctx.lineTo(s * 0.28, -s * 0.6);
      ctx.stroke();
      ctx.fillStyle = "rgba(" + COLORS.green + ",0.12)";
      ctx.beginPath(); ctx.moveTo(-s * 0.4, s * 0.28); ctx.lineTo(s * 0.4, s * 0.28); ctx.lineTo(s * 0.55, s * 0.55); ctx.lineTo(-s * 0.55, s * 0.55); ctx.closePath(); ctx.fill();
    } else if (g.k === "tube") {
      ctx.moveTo(-s * 0.15, -s * 0.6); ctx.lineTo(-s * 0.15, s * 0.45);
      ctx.arc(0, s * 0.45, s * 0.15, Math.PI, 0, true);
      ctx.lineTo(s * 0.15, -s * 0.6);
      ctx.stroke();
      ctx.fillStyle = "rgba(" + COLORS.red + ",0.14)";
      ctx.fillRect(-s * 0.14, s * 0.1, s * 0.28, s * 0.35);
    } else {
      // chromatogram
      ctx.moveTo(-s, s * 0.5); ctx.lineTo(s, s * 0.5);
      ctx.moveTo(-s, s * 0.5);
      ctx.lineTo(-s * 0.6, s * 0.5); ctx.quadraticCurveTo(-s * 0.48, -s * 0.6, -s * 0.36, s * 0.5);
      ctx.lineTo(-s * 0.05, s * 0.5); ctx.quadraticCurveTo(s * 0.06, s * 0.0, s * 0.17, s * 0.5);
      ctx.lineTo(s * 0.45, s * 0.5); ctx.quadraticCurveTo(s * 0.56, -s * 0.3, s * 0.67, s * 0.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawStreams(dt) {
    ctx.font = "10px 'JetBrains Mono', monospace";
    for (var i = 0; i < streams.length; i++) {
      var st = streams[i];
      st.y -= st.speed * dt * 0.06;
      if (st.y < -st.len * 14) { st.y = H + 20; st.x = W * rand(0.5, 0.98); st.chars = genChars(14); }
      for (var k = 0; k < st.len; k++) {
        var a = (1 - k / st.len) * 0.22;
        ctx.fillStyle = "rgba(" + (k === 0 ? COLORS.white : COLORS.cyan) + "," + a + ")";
        ctx.fillText(st.chars[k % st.chars.length], st.x, st.y + k * 14);
      }
    }
  }

  function drawParticles(dt) {
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.x += p.vx * dt * 0.06; p.y += p.vy * dt * 0.06;
      if (p.y < -5) { p.y = H + 5; p.x = rand(0, W); }
      if (p.x < -5) p.x = W + 5; else if (p.x > W + 5) p.x = -5;
      var a = p.a * (0.6 + Math.sin(t * 0.0015 + p.tw) * 0.4);
      ctx.fillStyle = "rgba(" + p.c + "," + a + ")";
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
  }

  /* ---------- Frame ---------- */
  function frame(now) {
    var dt = last ? Math.min(50, now - last) : 16;
    last = now; t += dt;
    ctx.clearRect(0, 0, W, H);

    drawParticles(dt);
    drawStreams(dt);
    for (var g = 0; g < glyphs.length; g++) drawGlyph(glyphs[g]);
    for (var m = 0; m < molecules.length; m++) { molecules[m].rot += molecules[m].vr * dt * 0.06; drawMolecule(molecules[m]); }
    drawNetwork(dt);
    drawLibrary(false);
    drawCore();
    drawLibrary(true);

    if (running) rafId = requestAnimationFrame(frame);
  }

  function start() {
    if (running || reduceMotion) return;
    running = true; last = 0;
    rafId = requestAnimationFrame(frame);
  }
  function stop() { running = false; if (rafId) cancelAnimationFrame(rafId); rafId = null; }

  function renderStatic() { t = 4000; last = 0; frame(performance.now()); }

  /* ---------- Lifecycle ---------- */
  build();
  if (reduceMotion) { renderStatic(); }
  else { start(); }

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { build(); if (reduceMotion || !running) renderStatic(); }, 150);
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop(); else if (visible) start();
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible && !document.hidden) start(); else stop();
    }, { threshold: 0.02 }).observe(canvas);
  }
})();
