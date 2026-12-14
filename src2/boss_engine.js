/* ===== Dangerous Delhi Dave v2 — boss + minion behaviours (registered into E2.UPD) ===== */
(function (D) {
  'use strict';
  var E = D.E2, U = E.UPD, TS = 32;
  function ev(G, type, data) { G.events.push(Object.assign({}, data, { type: type })); }
  function arena(G, e) {
    var a = G.L.def.arena;
    return a ? { x0: a[0] * TS, x1: (a[1] + 1) * TS } : { x0: e.home.x - 300, x1: e.home.x + 300 };
  }
  function towards(e, tx, ty, sp) { var dx = tx - e.x, dy = ty - e.y, l = Math.sqrt(dx * dx + dy * dy) || 1; e.x += dx / l * Math.min(sp, l); e.y += dy / l * Math.min(sp, l); return l; }
  function daveNear(G, e, r) { var d = G.dave; return d.state === 'play' && Math.abs(d.x - e.x) < r && Math.abs(d.y - e.y) < 400; }
  // lob a projectile from (x,y) so it lands near (tx,ty)
  function lob(G, k, x, y, tx, ty, vy0, g, r) {
    var dy = ty - y, disc = vy0 * vy0 + 2 * g * dy, t = disc > 0 ? (-vy0 + Math.sqrt(disc)) / g : 60;
    var s = { k: k, x: x, y: y, vx: (tx - x) / Math.max(20, t), vy: vy0, g: g, r: r, t: 0 };
    var lx = x, ly = y, lv = vy0, n = 0;
    while (n++ < 220) { lv += g; lx += s.vx; ly += lv; if (E.solidPx(G.L, Math.floor(lx), Math.floor(ly))) break; }
    s.lx = lx; s.ly = ly; s.life = n;
    G.shots.push(s);
  }

  // ---------- small mosquito minion ----------
  // One that lives in a level (e.wild) hovers over its own patch and comes for Dave only while he is within NEAR of it;
  // the boss's swarm comes for him wherever he is.
  var MINI = E.MINI = { NEAR: 210 };
  U.mini = function (G, e) {
    var d = G.dave;
    var tx = d.x + Math.sin(e.t / 13) * 30, ty = d.y - 34 + Math.cos(e.t / 9) * 18;
    if (e.wild) {
      var hx = d.x - e.home.x, hy = (d.y - 30) - e.home.y;
      if (d.state !== 'play' || G.calm > 0 || hx * hx + hy * hy > MINI.NEAR * MINI.NEAR) { tx = e.home.x + Math.sin(e.t / 31) * 26; ty = e.home.y + Math.sin(e.t / 17) * 10; }
    }
    e.vx += ((tx - e.x) > 0 ? 0.08 : -0.08); e.vy += ((ty - e.y) > 0 ? 0.06 : -0.06);
    e.vx = Math.max(-1.7, Math.min(1.7, e.vx)); e.vy = Math.max(-1.4, Math.min(1.4, e.vy));
    e.x += e.vx; e.y += e.vy; e.face = e.vx < 0 ? -1 : 1;
  };
  function addMini(G, x, y) {
    G.enemies.push({ type: 'mini', x: x, y: y, w: 18, h: 14, hp: 1, pts: 50, vx: 0, vy: 0, face: 1, t: 0, state: 'fly', flash: 0, home: { x: x, y: y } });
  }

  // ---------- BOSS 1: MACHHAR MAHARAJ (the dengue mosquito king) ----------
  // e.h0 is the height a boss hovers at; e.tall is how far its picture reaches above that (the camera makes room for it)
  var MACH = E.MACHHAR = { STUCK: 90, STUCK_HIT: 120, REST: 240, KEEP: 420, SOAK: 2 };      // frames stuck in the floor (longer when the dive connected); quiet time after Dave's new life; how far he keeps off a sheltering Dave
  U.machharInit = function (G, e) { e.h0 = e.y - 120; e.tall = 90; e.y = e.h0 - 200; e.dir = -1; e.timer = 0; e.spit = 80; e.summon = 300; e.rest = 0; };
  // A new life for Dave: the boss goes to the far end and hangs there quietly for REST frames, and the swarm is gone.
  U.machharReset = function (G, e) {
    if (e.state === 'intro') return;
    var A = arena(G, e), mid = (A.x0 + A.x1) / 2, d = G.dave;
    e.state = 'hover'; e.timer = 0; e.y = e.h0; e.harmless = false;
    e.x = d.x < mid ? A.x1 - 110 : A.x0 + 110; e.dir = e.x > mid ? -1 : 1;
    e.rest = MACH.REST; e.spit = 90; e.summon = Math.max(e.summon, 300);
    G.enemies.forEach(function (m) { if (m.type === 'mini') m.dead = true; });
  };
  U.machhar = function (G, e) {
    var d = G.dave, A = arena(G, e), angry = e.hp <= e.maxHp / 2, L = G.L;
    var out = d.x < A.x0 - 6 || d.x > A.x1 + 6;       // Dave has stepped out of the tomb: the doorway and the piao are shelter
    e.st++;
    if (e.dying) {
      e.vuln = false; e.y += Math.min(6, e.st * 0.12); e.x += Math.sin(e.st / 3) * 2;
      if (e.st % 6 === 0) { G.fx.push({ k: 'puff', x: e.x + (Math.random() - 0.5) * 60, y: e.y - Math.random() * 50, t: 0 }); E.FX.drops(G, e.x, e.y - 30, Math.random() < 0.5 ? -1 : 1, 6); E.FX.shake(G, 2); }
      if (e.st > 100 || E.solidPx(L, Math.floor(e.x), Math.floor(e.y))) { e.dead = true; G.fx.push({ k: 'big', x: e.x, y: e.y - 30, t: 0 }); G.fx.push({ k: 'score', x: e.x, y: e.y - 60, t: 0, text: String(e.pts) }); E.FX.confetti(G, e.x, e.y - 40, 50); E.FX.sparks(G, e.x, e.y - 40, 24); E.FX.shake(G, 7); }
      return;
    }
    switch (e.state) {
      case 'intro':
        if (!e.seen) { if (daveNear(G, e, 380)) { e.seen = true; e.st = 0; ev(G, 'bossintro', { name: e.boss }); } else return; }
        e.y += (e.h0 - e.y) * 0.05; e.x += Math.sin(e.st / 20) * 1.2;
        if (e.st > 110) { e.state = 'hover'; e.vuln = true; e.timer = 0; }
        break;
      case 'hover':
        if (e.rest > 0 || out) {
          // quiet: no spit and no dive. While Dave shelters outside, the boss keeps beyond the pichkari's reach of the door.
          if (e.rest > 0) e.rest--;
          var keep = out ? (d.x < A.x0 ? Math.min(A.x1 - 110, A.x0 + MACH.KEEP) : Math.max(A.x0 + 110, A.x1 - MACH.KEEP)) : e.x;
          e.x += Math.max(-2.4, Math.min(2.4, keep - e.x));
          e.y += (e.h0 + Math.sin(e.t / 14) * 14 - e.y) * 0.1; e.face = d.x < e.x ? -1 : 1; e.timer = 0;
          break;
        }
        e.timer++;
        e.x += e.dir * (angry ? 2.1 : 1.5);
        if (e.x < A.x0 + 70) e.dir = 1; if (e.x > A.x1 - 70) e.dir = -1;
        e.y += (e.h0 + Math.sin(e.t / 14) * 14 - e.y) * 0.1;
        e.face = d.x < e.x ? -1 : 1;
        if (--e.spit <= 0) { e.spit = angry ? 60 : 90; lob(G, 'dengue', e.x + e.face * 30, e.y - 10, d.x, d.y - 20, -3, 0.13, 6); ev(G, 'spit'); }
        if (angry && --e.summon <= 0) {
          e.summon = 420;
          // the swarm hatches from standing water. Squirt out every tub and there is no swarm.
          var tubs = G.enemies.filter(function (q) { return q.type === 'tub'; });
          if (!tubs.length) { addMini(G, e.x - 30, e.y - 20); addMini(G, e.x + 30, e.y - 20); ev(G, 'buzz'); }
          else {
            var live = tubs.filter(function (q) { return !q.flushed; });
            live.sort(function () { return Math.random() - 0.5; }).slice(0, 2).forEach(function (q) { addMini(G, q.x, q.y - 18); q.flash = 8; });
            if (live.length) ev(G, 'hatch', { n: Math.min(2, live.length) });
          }
        }
        if (e.timer > (angry ? 170 : 240)) { e.state = 'aim'; e.st = 0; }
        break;
      case 'aim':      // telegraph: shiver, then lock on
        e.x += Math.sin(e.st * 1.7) * 2;
        if (e.st === 34) { e.tx = Math.max(A.x0 + 40, Math.min(A.x1 - 40, d.x)); e.ty = d.y - 20; e.face = d.x < e.x ? -1 : 1; ev(G, 'dive'); }      // never out of the tomb
        if (e.st > 36) { e.state = 'dive'; e.st = 0; }
        break;
      case 'dive':
        var left = towards(e, e.tx, e.ty, angry ? 7.5 : 6.2);
        if (left < 4 || e.st > 60 || E.solidPx(L, Math.floor(e.x + e.face * 10), Math.floor(e.y + 4))) {
          // stuck: he cannot hurt, and the window is longer when the dive connected (Dave needs the time to get up)
          e.state = 'stuck'; e.st = 0; e.harmless = true; e.long = (G.tick - (e.gotHim == null ? -999 : e.gotHim)) < 80;
          G.fx.push({ k: 'kick', x: e.x, y: e.y + 4, t: 0, s: 1.4 }); ev(G, 'thud');
        }
        break;
      case 'stuck':    // proboscis stuck in the ground: the moment to soak him
        e.x += Math.sin(e.st * 0.9) * 0.6;
        if (e.st > (e.long ? MACH.STUCK_HIT : MACH.STUCK)) { e.state = 'rise'; e.st = 0; }      // still harmless while he pulls free and lifts
        break;
      case 'rise':
        e.y += (e.h0 - e.y) * 0.06;
        if (Math.abs(e.y - e.h0) < 6) { e.state = 'hover'; e.timer = 0; e.harmless = false; }
        break;
    }
  };

  // ---------- BOSS 2: SMOG RAKSHAS (final) ----------
  U.rakshasInit = function (G, e) { e.h0 = e.y - 150; e.tall = 140; e.y = e.y + 60; e.cycle = 0; e.timer = 0; e.harmless = true; e.rest = 0; };
  // A new life for Dave: the same room Machhar Maharaj gives. Nothing is thrown and nothing comes up for REST frames.
  U.rakshasReset = function (G, e) { if (e.state !== 'intro') { e.state = 'float'; e.timer = 0; e.vuln = false; e.y = e.h0; e.rest = MACH.REST; } };
  U.rakshas = function (G, e) {
    var d = G.dave, A = arena(G, e), L = G.L, rage = e.hp <= e.maxHp / 2;
    var out = d.x < A.x0 - 6 || d.x > A.x1 + 6;       // Dave is off the lawns: the kulfi cart and the way in are shelter
    e.st++;
    if (e.dying) {
      e.vuln = false; e.harmless = true; e.x += Math.sin(e.st * 1.3) * 3; e.y -= 0.4;
      if (e.st % 4 === 0) { G.fx.push({ k: 'puff', x: e.x + (Math.random() - 0.5) * 120, y: e.y - Math.random() * 110, t: 0 }); E.FX.smog(G, e.x + (Math.random() - 0.5) * 100, e.y - Math.random() * 100, 3, 10); E.FX.shake(G, 2.5); }
      G.clear = Math.min(1, e.st / 160);
      if (e.st > 170) { e.dead = true; G.fx.push({ k: 'big', x: e.x, y: e.y - 60, t: 0 }); G.fx.push({ k: 'score', x: e.x, y: e.y - 90, t: 0, text: String(e.pts) }); E.FX.confetti(G, e.x, e.y - 60, 70); E.FX.sparks(G, e.x, e.y - 60, 30); E.FX.shake(G, 8); }
      return;
    }
    switch (e.state) {
      case 'intro':
        if (!e.seen) { if (daveNear(G, e, 420)) { e.seen = true; e.st = 0; ev(G, 'bossintro', { name: e.boss }); } else return; }
        e.y += (e.h0 - e.y) * 0.03;
        if (e.st > 140) { e.state = 'float'; e.timer = 0; e.harmless = false; }
        break;
      case 'float':
        if (e.rest > 0 || out) { if (e.rest > 0) e.rest--; e.timer = 0; } else e.timer++;      // quiet after a new life, and he starts nothing while Dave is outside
        var gx = Math.max(A.x0 + 90, Math.min(A.x1 - 90, d.x + Math.sin(e.t / 60) * 120));
        e.x += (gx - e.x) * 0.012; e.y += (e.h0 + Math.sin(e.t / 25) * 10 - e.y) * 0.05;
        e.face = d.x < e.x ? -1 : 1;
        if (e.timer > (rage ? 70 : 100)) { e.cycle++; e.state = ['patakha', 'hands', 'patakha', 'summon'][e.cycle % 4]; e.st = 0; }
        break;
      case 'patakha':  // lobs Diwali crackers that burst where they land
        var n = rage ? 5 : 3;
        if (e.st % 18 === 1 && e.st < n * 18) { lob(G, 'patakha', e.x + e.face * 40, e.y - 70, d.x + (Math.random() - 0.5) * 140, d.y - 4, -4.5, 0.2, 6); ev(G, 'throw'); }
        if (e.st > n * 18 + 20) { e.state = 'tired'; e.st = 0; }
        break;
      case 'hands':    // smog hands burst out of the ground under Dave
        if (e.st === 1) {
          var gy = d.onGround ? d.y : d.y + 40, xs = rage ? [-150, -75, 0, 75, 150] : [-100, 0, 100];
          xs.forEach(function (o, i) { G.hands.push({ x: d.x + o, y: gy, t: -i * 6, warn: 46 }); });
          ev(G, 'rumble');
        }
        if (e.st > 110) { e.state = 'tired'; e.st = 0; }
        break;
      case 'summon':
        if (e.st === 20) {
          [-1, 1].forEach(function (s) { G.enemies.push({ type: 'bhoot', x: e.x + s * 70, y: e.y - 40, w: 26, h: 30, hp: 1, pts: 150, vx: 0, vy: 0, face: s, t: 0, state: 'blink', flash: 0 }); });
          ev(G, 'groan');
        }
        if (e.st > 60) { e.state = 'tired'; e.st = 0; }
        break;
      case 'tired':    // coughing, mouth open, sinks low: now he can be washed out
        e.vuln = true; e.y += (e.h0 + 70 - e.y) * 0.06;
        if (e.st % 30 === 0) ev(G, 'cough');
        if (e.st > (rage ? 110 : 140)) { e.vuln = false; e.state = 'float'; e.timer = 0; }
        break;
    }
  };
})(DDD);
