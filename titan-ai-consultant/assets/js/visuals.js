/* ==========================================================================
   TITAN AI CONSULTANT — Visual engine
   Canvas particle field: partikel melayang + aliran data menuju inti hologram.
   ========================================================================== */
(function () {
  "use strict";
  window.TITAN = window.TITAN || {};

  var COLORS = ["#22d3ee", "#3d8bff", "#22ff9a", "#ff3b5c", "#7dd3fc"];

  function ParticleField(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.particles = [];
    this.running = false;
    this.target = { x: 0, y: 0 };
    this.mouse = { x: -9999, y: -9999 };
    this._frame = this._frame.bind(this);
    this.resize();
  }

  ParticleField.prototype.resize = function () {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.floor(this.w * dpr);
    this.canvas.height = Math.floor(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = Math.round(Math.min(110, (this.w * this.h) / 14000));
    this.particles = [];
    for (var i = 0; i < count; i++) this.particles.push(this._spawn(true));
  };

  ParticleField.prototype._spawn = function (anywhere) {
    var flow = Math.random() < 0.28; // sebagian partikel mengalir ke inti
    return {
      x: Math.random() * this.w,
      y: anywhere ? Math.random() * this.h : (Math.random() < 0.5 ? -10 : this.h + 10),
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 1.6 + 0.4,
      c: COLORS[(Math.random() * COLORS.length) | 0],
      flow: flow,
      life: 0
    };
  };

  ParticleField.prototype.setTarget = function (x, y) { this.target.x = x; this.target.y = y; };

  ParticleField.prototype.draw = function () {
    var ctx = this.ctx, ps = this.particles, i, j, p, q, dx, dy, d;
    ctx.clearRect(0, 0, this.w, this.h);
    // links
    for (i = 0; i < ps.length; i++) {
      p = ps[i];
      for (j = i + 1; j < ps.length; j++) {
        q = ps[j]; dx = p.x - q.x; dy = p.y - q.y; d = dx * dx + dy * dy;
        if (d < 12000) {
          ctx.strokeStyle = "rgba(125,211,252," + (0.12 * (1 - d / 12000)).toFixed(3) + ")";
          ctx.lineWidth = 0.6;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
    }
    for (i = 0; i < ps.length; i++) {
      p = ps[i];
      ctx.beginPath();
      ctx.fillStyle = p.c;
      ctx.shadowColor = p.c;
      ctx.shadowBlur = p.flow ? 10 : 4;
      ctx.globalAlpha = p.flow ? 0.9 : 0.55;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
  };

  ParticleField.prototype.step = function () {
    var ps = this.particles, t = this.target, m = this.mouse;
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i];
      if (p.flow && t.x) {
        var dx = t.x - p.x, dy = t.y - p.y, dist = Math.sqrt(dx * dx + dy * dy) || 1;
        p.vx += (dx / dist) * 0.02; p.vy += (dy / dist) * 0.02;
        p.vx *= 0.97; p.vy *= 0.97;
        if (dist < 30) { ps[i] = this._spawn(false); ps[i].x = Math.random() * this.w; continue; }
      }
      // mouse repulsion
      var mx = p.x - m.x, my = p.y - m.y, md = mx * mx + my * my;
      if (md < 9000) { p.vx += mx * 0.0006; p.vy += my * 0.0006; }
      p.x += p.vx; p.y += p.vy;
      if (!p.flow) { p.vx *= 0.995; p.vy *= 0.995; if (Math.abs(p.vx) < 0.05) p.vx += (Math.random() - 0.5) * 0.04; if (Math.abs(p.vy) < 0.05) p.vy += (Math.random() - 0.5) * 0.04; }
      if (p.x < -20) p.x = this.w + 20; else if (p.x > this.w + 20) p.x = -20;
      if (p.y < -20) p.y = this.h + 20; else if (p.y > this.h + 20) p.y = -20;
    }
  };

  ParticleField.prototype._frame = function () {
    if (!this.running) return;
    this.step(); this.draw();
    this._raf = requestAnimationFrame(this._frame);
  };
  ParticleField.prototype.start = function () { if (this.running) return; this.running = true; this._raf = requestAnimationFrame(this._frame); };
  ParticleField.prototype.stop = function () { this.running = false; cancelAnimationFrame(this._raf); this.draw(); };

  TITAN.ParticleField = ParticleField;
})();
