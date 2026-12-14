/* ===== Dangerous Delhi Dave v2 — game feel: particles, hit-stop, shake, enemy death sequences ===== */
(function (D) {
  'use strict';
  var E = D.E2, F = E.FX = {}, MAXP = 700;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function ev(G, type, data) { G.events.push(Object.assign({}, data, { type: type })); }

  F.reset = function (G) {
    G.parts = []; G.corpses = []; G.flyers = []; G.shake = 0; G.kx = 0; G.ky = 0; G.stop = 0; G.flash = 0;
    G.shout = null; if (G.shown == null) G.shown = G.score;
  };
  F.part = function (G, p) { if (G.parts.length < MAXP) { p.t = 0; G.parts.push(p); } };
  F.shake = function (G, a) { G.shake = Math.max(G.shake || 0, a); };
  F.stop = function (G, n) { G.stop = Math.max(G.stop || 0, n); };
  F.kick = function (G, x, y) { G.kx = x; G.ky = y; };

  // ---------- emitters ----------
  F.drops = function (G, x, y, dirx, n, up) {
    for (var i = 0; i < n; i++) F.part(G, { k: 'drop', x: x + rnd(-3, 3), y: y + rnd(-3, 3), vx: (dirx || 0) * rnd(0.4, 2.6) + rnd(-1, 1), vy: rnd(-3.2, -0.6) * (up || 1), g: 0.22, life: rnd(22, 38) | 0, c: Math.random() < 0.45 ? '#e8f8ff' : '#5ac8ff', s: Math.random() < 0.3 ? 2 : 1 });
  };
  F.smog = function (G, x, y, n, spread, cols) {
    cols = cols || ['#6a6078', '#7e7490', '#9088a4', '#5a5068'];
    for (var i = 0; i < n; i++) F.part(G, { k: 'smog', x: x + rnd(-spread, spread), y: y + rnd(-spread, spread), vx: rnd(-0.5, 0.5), vy: rnd(-1.3, -0.3), g: -0.008, drag: 0.98, life: rnd(28, 52) | 0, r0: rnd(2, 4), r1: rnd(7, 13), c: cols[i % cols.length] });
  };
  F.sparks = function (G, x, y, n, cols, spd) {
    cols = cols || ['#ffffff', '#ffe08a', '#ffd23f'];
    for (var i = 0; i < n; i++) { var a = rnd(0, 6.283), v = rnd(0.8, spd || 3); F.part(G, { k: 'star', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.6, g: 0.04, drag: 0.94, life: rnd(20, 36) | 0, c: cols[i % cols.length] }); }
  };
  F.confetti = function (G, x, y, n) {
    var cols = ['#ff9933', '#ffffff', '#138808', '#ff3b8a', '#3af0ff', '#ffd23f'];
    for (var i = 0; i < n; i++) { var a = rnd(-2.6, -0.5), v = rnd(2, 5.5); F.part(G, { k: 'confetti', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.09, drag: 0.97, life: rnd(50, 80) | 0, c: cols[i % cols.length], ph: rnd(0, 6) }); }
  };
  F.debris = function (G, x, y, n, cols) {
    for (var i = 0; i < n; i++) F.part(G, { k: 'chunk', x: x + rnd(-6, 6), y: y + rnd(-8, 2), vx: rnd(-2.6, 2.6), vy: rnd(-4.5, -1.5), g: 0.3, life: rnd(40, 60) | 0, c: cols[i % cols.length], s: Math.random() < 0.5 ? 3 : 2, rot: 0, vr: rnd(-0.4, 0.4) });
  };
  F.dust = function (G, x, y, dir, n, col) {
    for (var i = 0; i < n; i++) F.part(G, { k: 'dust', x: x + rnd(-3, 3), y: y - rnd(0, 3), vx: (dir || 0) * rnd(0.2, 0.8) + rnd(-0.3, 0.3), vy: rnd(-0.6, -0.1), g: 0, drag: 0.92, life: rnd(14, 22) | 0, r0: 1.5, r1: rnd(3.5, 6), c: col || '#d8c8b0' });
  };

  // ---------- an enemy's last moments ----------
  var LINES_M = ['ARREY! MAIN KAHAN HOON?', 'KYA HUA THA?', 'BAHUT THAND HAI!', 'SHUKRIYA DAVE!', 'MERA DIMAAG KHUL GAYA!'];
  var LINES_F = ['HAAYE! MERA CHAPPAL?', 'JEETE RAHO BETA!', 'BHEEG GAYI MAIN!', 'SHUKRIYA BETA!', 'CHAI PIYOGE?'];
  F.corpse = function (G, e, dirx) {
    var d = G.dave, c = { e: e.type, x: e.x, y: e.y, face: e.face, t: 0, vx: 0, vy: 0, rot: 0, vr: 0, w: e.w, h: e.h, k: 'poof' };
    dirx = dirx || (e.x < d.x ? -1 : 1);
    switch (e.type) {
      case 'zombie': case 'chappal':
        c.k = 'cure'; c.fem = e.type === 'chappal'; var lines = c.fem ? LINES_F : LINES_M; c.line = lines[(G.tick + Math.floor(e.x)) % lines.length];
        c.body = { x: e.x, y: e.y, w: 18, h: 50, vx: 0, vy: 0, onGround: e.onGround }; break;
      case 'bandar': c.k = 'flee'; c.vy = -6; c.vx = dirx * 2.4; c.vr = 0.38 * dirx; c.body = { x: e.x, y: e.y, w: 24, h: 22, vx: 0, vy: -6, onGround: false }; break;
      case 'bhoot': c.k = 'freed'; break;
      case 'makdi': case 'chuha': c.k = 'flip'; c.vy = -4.5; c.vx = dirx * 1.8; c.vr = 0.3 * dirx; break;
      case 'chamgadad': case 'mini': c.k = 'spin'; c.vy = -2; c.vx = dirx * 1.8; c.vr = 0.55 * dirx; break;
      case 'jhaag': c.k = 'splat'; break;
    }
    if (c.k === 'poof') G.fx.push({ k: 'puff', x: e.x, y: e.y - e.h / 2, t: 0 });
    else G.corpses.push(c);
  };
  function land(L, c) {     // small critters come to rest on the floor instead of sinking through it
    if (c.vy > 0 && c.t > 4 && E.solidPx(L, Math.floor(c.x), Math.floor(c.y))) { c.y = Math.floor(c.y / 32) * 32; c.vy = 0; c.vx = 0; c.landed = true; }
  }
  function updateCorpse(G, c) {
    var L = G.L, d = G.dave;
    c.t++;
    switch (c.k) {
      case 'cure':
        if (c.t < 24) { if (c.t % 2 === 0) F.smog(G, c.x + rnd(-8, 8), c.y - rnd(18, 46), 1, 2); E.moveBody(L, c.body, { step: true }); c.x = c.body.x; c.y = c.body.y; }
        else if (c.t === 24) { F.smog(G, c.x, c.y - 30, 14, 10); F.sparks(G, c.x, c.y - 32, 12); ev(G, 'cure'); c.face = d.x < c.x ? -1 : 1; }
        else {
          if (c.t < 95) { c.body.vx = 0; c.face = d.x < c.x ? -1 : 1; }
          else { if (!c.dir) c.dir = d.x < c.x ? 1 : -1; c.face = c.dir; c.body.vx = c.dir * 0.95; }
          E.moveBody(L, c.body, { step: true });
          if (c.body.hitWall) c.dir = -c.dir;
          c.x = c.body.x; c.y = c.body.y;
        }
        return c.t < 190 && c.y < L.h * 32 + 60;
      case 'flee':
        if (c.t === 1) ev(G, 'chatter');
        if (!c.body.onGround) { c.rot += c.vr; c.body.vx = c.vx; }
        else { c.rot = 0; if (!c.dir) c.dir = d.x < c.x ? 1 : -1; c.face = c.dir; c.body.vx = c.dir * 3.6; if (c.body.hitWall) c.body.vy = -6.5; }
        E.moveBody(L, c.body, { step: true });
        if (c.body.onGround && Math.abs(c.rot) > 0.01) c.rot = 0;
        c.x = c.body.x; c.y = c.body.y;
        return c.t < 100;
      case 'freed':
        if (c.t === 1) ev(G, 'wail');
        c.y -= 0.9 + c.t * 0.03; c.x += Math.sin(c.t / 5) * 0.9;
        if (c.t % 3 === 0) F.sparks(G, c.x + rnd(-8, 8), c.y - rnd(6, 26), 1, ['#ffffff', '#bfe6ff', '#e8f0ff'], 1.2);
        return c.t < 56;
      case 'flip':
        if (!c.landed) { c.vy += 0.35; c.x += c.vx; c.y += c.vy; land(L, c); }
        if (Math.abs(c.rot) < Math.PI) c.rot = Math.max(-Math.PI, Math.min(Math.PI, c.rot + c.vr));
        return c.t < 60;
      case 'spin':
        if (!c.landed) { c.vy += 0.3; c.x += c.vx; c.y += c.vy; c.rot += c.vr; land(L, c); }
        if (c.t === 38) F.smog(G, c.x, c.y - 6, 4, 4);
        return c.t < 42;
      case 'splat':
        if (c.t === 1) { for (var i = 0; i < 12; i++) F.part(G, { k: 'drop', x: c.x + rnd(-10, 10), y: c.y - rnd(4, 14), vx: rnd(-2.2, 2.2), vy: rnd(-3.5, -1), g: 0.2, life: rnd(20, 34) | 0, c: Math.random() < 0.5 ? '#f4f4ea' : '#c8ccb8', s: 2 }); ev(G, 'splat'); }
        return c.t < 50;
    }
    return false;
  }

  // ---------- per-tick update (runs only when the game isn't frozen in hit-stop) ----------
  F.update = function (G) {
    var L = G.L;
    G.parts = G.parts.filter(function (p) {
      p.t++;
      if (p.drag) { p.vx *= p.drag; p.vy *= p.drag; }
      p.vy += p.g || 0; p.x += p.vx; p.y += p.vy;
      if (p.vr) p.rot += p.vr;
      if ((p.k === 'drop' || p.k === 'chunk' || p.k === 'gun') && p.vy > 0 && E.solidPx(L, Math.floor(p.x), Math.floor(p.y))) {
        if (p.k === 'chunk' && !p.bounced) { p.bounced = true; p.vy = -p.vy * 0.35; p.vx *= 0.5; p.y -= 2; p.vr *= 0.5; }
        else if (p.k === 'drop') { if (Math.random() < 0.25) F.part(G, { k: 'dust', x: p.x, y: p.y - 1, vx: 0, vy: -0.2, g: 0, life: 8, r0: 1, r1: 2.5, c: '#bfe6ff' }); return false; }
        else if (p.k === 'gun') { p.vy = -p.vy * 0.3; p.vx *= 0.6; p.vr *= 0.6; p.y -= 2; }
      }
      return p.t < p.life;
    });
    G.corpses = G.corpses.filter(function (c) { return updateCorpse(G, c); });
    G.flyers = G.flyers.filter(function (f) { f.t++; return f.t < 26; });
    if (G.shout && ++G.shout.t > 70) G.shout = null;      // (a step up in josh, shouted over Dave's head)
    if (G.joshGone > 0) G.joshGone--;
  };
  // visual-only decay, runs every frame even during hit-stop
  F.decay = function (G) {
    G.shake = G.shake > 0.4 ? G.shake * 0.86 : 0;
    G.kx *= 0.55; G.ky *= 0.55; if (Math.abs(G.kx) < 0.3) G.kx = 0; if (Math.abs(G.ky) < 0.3) G.ky = 0;
    if (G.flash > 0) G.flash--;
    if (G.shown == null || G.shown > G.score) G.shown = G.score;
    else if (G.shown < G.score) G.shown = Math.min(G.score, G.shown + Math.max(3, Math.ceil((G.score - G.shown) * 0.18)));
  };

})(DDD);
