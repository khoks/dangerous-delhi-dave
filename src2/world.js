/* ===== Dangerous Delhi Dave v2 — world art: mid-ground parallax, living sky, ambient particles ===== */
(function (D) {
  'use strict';
  var T = D.T2, RG = D.RIG, R = D.R2, rect = T.rect, ell = RG.ell, poly = RG.poly, limb = RG.limb;
  var W = R.W = {};                       // render-side world state
  T.mid = {};

  // ---------- helpers ----------
  function wires(g, rnd, w, y0, poles, col, n) {   // sagging, tangled Delhi wires between poles
    for (var i = 0; i < poles.length - 1; i++) {
      var a = poles[i], b = poles[i + 1];
      for (var k = 0; k < n; k++) {
        var ya = y0 + k * 3 + Math.floor(rnd() * 4), yb = y0 + k * 3 + Math.floor(rnd() * 4), sag = 6 + rnd() * 14;
        for (var x = a; x <= b; x++) { var f = (x - a) / Math.max(1, b - a); rect(g, x, Math.round(ya + (yb - ya) * f + Math.sin(f * Math.PI) * sag), 1, 1, col); }
      }
    }
  }
  function pole(g, x, y0, h, col) { rect(g, x - 1, y0, 3, h, col); rect(g, x - 7, y0 + 4, 15, 2, col); rect(g, x - 5, y0 + 10, 11, 2, col); }
  function windows(g, rnd, x0, y0, w, h, lit, cols) {
    for (var y = y0 + 6; y < y0 + h - 6; y += 10) for (var x = x0 + 4; x < x0 + w - 5; x += 9) if (rnd() < lit) rect(g, x, y, 4, 5, cols[Math.floor(rnd() * cols.length)]);
  }
  function tank(g, x, y, col) { rect(g, x, y - 12, 12, 12, col); rect(g, x + 1, y - 14, 10, 2, col); rect(g, x + 3, y - 15, 6, 1, col); }
  function dish(g, x, y, col) { ell(g, x, y - 6, 5, 6, col); rect(g, x, y - 2, 1, 3, col); }
  function tree(g, rnd, x, base, h, col, colHi) {
    rect(g, x - 1, base - h * 0.45, 3, h * 0.45, col);
    for (var i = 0; i < 7; i++) ell(g, x + (rnd() - 0.5) * h * 0.5, base - h * 0.55 - rnd() * h * 0.4, h * 0.16 + rnd() * h * 0.1, h * 0.13 + rnd() * h * 0.08, i < 2 && colHi ? colHi : col);
  }
  function mk(w, h, fn) { var c = D.makeCanvas(w, h); fn(c.getContext('2d'), D.rng(w * 7 + h)); return c; }

  // ---------- mid-ground layers (parallax 0.6) ----------
  T.mid.oldDelhi = function (w, h) {
    return mk(w, h, function (g, rnd) {
      var col = '#2a1a36', lit = ['#d89a4a', '#c87a3a', '#e8b860', '#7a8ab0'];
      var x = -10;
      while (x < w) {
        var bw = 40 + Math.floor(rnd() * 60), bh = 70 + Math.floor(rnd() * 110);
        rect(g, x, h - bh, bw, bh, col);
        for (var p = x; p < x + bw; p += 6) rect(g, p, h - bh - 4, 4, 4, col);           // parapet
        windows(g, rnd, x, h - bh, bw, bh, 0.22, lit);
        if (rnd() < 0.6) tank(g, x + 6 + Math.floor(rnd() * (bw - 20)), h - bh - 4, '#140a1c');
        if (rnd() < 0.4) dish(g, x + bw - 10, h - bh - 4, '#3a2a48');
        if (rnd() < 0.3) { rect(g, x + 8, h - bh - 22, 1, 18, col); rect(g, x + 4, h - bh - 20, 9, 1, col); rect(g, x + 5, h - bh - 16, 7, 1, col); }   // TV antenna
        if (rnd() < 0.25) { for (var c = 0; c < 4; c++) rect(g, x + 6 + c * 7, h - bh + 14, 5, 7, ['#7a3a4a', '#3a5a7a', '#6a6a3a', '#5a3a6a'][c]); rect(g, x + 4, h - bh + 13, bw - 8, 1, '#140a1c'); }
        x += bw + Math.floor(rnd() * 6);
      }
      // Taller neighbours here and there: from the haveli's roof their tops are the near skyline. Some have someone
      // up there flying a kite (drawSky draws the kite and its string from the spot noted here).
      var fly = T.mid.oldDelhi.flyers = [], col2 = '#261833', hi2 = '#3e2c50', dk2 = '#120a1a', tx2 = 150;
      while (tx2 < w - 60) {
        var tw = 46 + Math.floor(rnd() * 46), top = 40 + Math.floor(rnd() * 34);
        rect(g, tx2, top, tw, h - top, col2); rect(g, tx2, top, 1, h - top, hi2); rect(g, tx2 + tw - 3, top, 3, h - top, dk2);
        rect(g, tx2 - 1, top - 5, tw + 2, 5, col2); rect(g, tx2 - 1, top - 5, tw + 2, 1, hi2); for (var pp = tx2 + 2; pp < tx2 + tw - 3; pp += 7) rect(g, pp, top - 3, 4, 2, dk2);
        windows(g, rnd, tx2, top + 4, tw, 150, 0.16, lit);
        var kind = Math.floor(rnd() * 4);
        if (kind !== 1) { rect(g, tx2 + 6, top - 23, 16, 16, dk2); rect(g, tx2 + 8, top - 25, 12, 2, dk2); rect(g, tx2 + 9, top - 23, 2, 16, hi2); rect(g, tx2 + 7, top - 7, 3, 2, col2); rect(g, tx2 + 18, top - 7, 3, 2, col2); }      // a tank
        if (kind === 1 || kind === 3) { rect(g, tx2 + tw - 26, top - 21, 22, 16, col2); rect(g, tx2 + tw - 28, top - 23, 26, 2, dk2); rect(g, tx2 + tw - 19, top - 16, 6, 7, lit[kind === 1 ? 0 : 3]); }                                      // a room on the roof
        if (kind === 2) { dish(g, tx2 + tw - 12, top - 5, hi2); for (var cc = 0; cc < 4; cc++) rect(g, tx2 + tw - 44 + cc * 7, top - 16, 5, 7 + (cc % 2) * 3, ['#6a3442', '#34506e', '#62623a', '#523662'][cc]); rect(g, tx2 + tw - 46, top - 17, 30, 1, dk2); }
        if (fly.length < 5 && kind !== 2) {                                                                // someone with a kite up
          var fx = tx2 + Math.floor(tw / 2) + 4; rect(g, fx, top - 14, 3, 9, dk2); rect(g, fx, top - 17, 3, 3, '#4e3a4a'); limb(g, [fx + 2, top - 12], [fx + 6, top - 18], 1, 1, dk2, false);
          fly.push([fx + 6, top - 18, (fly.length % 2 ? -1 : 1) * (40 + Math.floor(rnd() * 50)), 12 + Math.floor(rnd() * 22)]);
        }
        tx2 += tw + 70 + Math.floor(rnd() * 150);
      }
      // a temple shikhara and a minaret rise above the roofs
      for (var k = 0; k < Math.ceil(w / 700); k++) {
        var tx = 180 + k * 700 + Math.floor(rnd() * 200), tb = h - 150;
        for (var s = 0; s < 70; s++) { var ww = Math.round(30 * Math.cos(s / 70 * 1.3)); rect(g, tx - ww / 2, tb - s, ww, 1, col); }
        rect(g, tx - 1, tb - 82, 2, 14, col); poly(g, [[tx + 1, tb - 82], [tx + 12, tb - 78], [tx + 1, tb - 74]], '#c8641a');
        var mx = tx + 330, mb = h - 120; rect(g, mx - 5, mb - 120, 10, 120, col); ell(g, mx, mb - 124, 7, 7, col); rect(g, mx - 8, mb - 90, 16, 3, col); rect(g, mx - 8, mb - 55, 16, 3, col); rect(g, mx, mb - 136, 1, 6, col);
      }
      // poles and the famous tangle of wires
      var poles = []; for (var px = 30; px < w; px += 150 + Math.floor(rnd() * 80)) poles.push(px);
      poles.forEach(function (q) { pole(g, q, h - 190, 190, '#1a1020'); });
      wires(g, rnd, w, h - 186, poles, 'rgba(20,12,24,0.9)', 5);
    });
  };
  T.mid.cp = function (w, h) {
    return mk(w, h, function (g, rnd) {
      var col = '#2c2c48', hi = '#46466a';
      for (var x = -20; x < w; x += 260) {
        var bh = 120 + Math.floor(rnd() * 40), bw = 230;
        rect(g, x, h - bh, bw, bh, col); rect(g, x, h - bh, bw, 6, hi);
        for (var a = x + 8; a < x + bw - 14; a += 22) { rect(g, a, h - 56, 14, 56, '#1c1c30'); ell(g, a + 7, h - 56, 7, 7, '#1c1c30'); rect(g, a + 15, h - 60, 5, 60, hi); }
        windows(g, rnd, x, h - bh + 6, bw, bh - 70, 0.35, ['#e8c070', '#ffe0a0', '#a8c8e8']);
      }
      for (var t = 40; t < w; t += 140 + Math.floor(rnd() * 60)) tree(g, rnd, t, h, 90, '#141c22', '#1a262c');
    });
  };
  T.mid.baoli = function (w, h) {
    return mk(w, h, function (g, rnd) {
      for (var t = 10; t < w; t += 60 + Math.floor(rnd() * 70)) tree(g, rnd, t, h, 80 + rnd() * 50, '#3a2440', '#4a3050');
      var poles = []; for (var px = 50; px < w; px += 200) poles.push(px);
      poles.forEach(function (q) { pole(g, q, h - 170, 170, '#2a1a34'); });
      wires(g, rnd, w, h - 166, poles, 'rgba(30,20,40,0.85)', 3);
    });
  };
  T.mid.lodhi = function (w, h) {
    return mk(w, h, function (g, rnd) {
      var col = '#0e1a16';
      for (var k = 0; k < Math.ceil(w / 600); k++) {
        var bx = 420 + k * 600, bb = h - 20;
        rect(g, bx - 50, bb - 80, 100, 80, '#16202a'); ell(g, bx, bb - 82, 38, 32, '#16202a'); rect(g, bx - 1, bb - 124, 3, 12, '#16202a');
        for (var a = -1; a <= 1; a++) { rect(g, bx + a * 26 - 8, bb - 50, 16, 34, '#0c1218'); ell(g, bx + a * 26, bb - 50, 8, 8, '#0c1218'); }
      }
      for (var t = 0; t < w; t += 50 + Math.floor(rnd() * 50)) tree(g, rnd, t, h, 70 + rnd() * 60, col, '#142420');
    });
  };
  T.mid.dwarka = function (w, h) {
    return mk(w, h, function (g, rnd) {
      var x = 0;
      while (x < w) {
        var bw = 80 + Math.floor(rnd() * 40), bh = 110 + Math.floor(rnd() * 90);
        rect(g, x, h - bh, bw, bh, '#6e3e46'); rect(g, x, h - bh, bw, 4, '#8a5a5a');
        for (var y = h - bh + 10; y < h - 8; y += 16) { rect(g, x + 4, y + 9, bw - 8, 2, '#5a3038'); for (var wx = x + 8; wx < x + bw - 10; wx += 16) rect(g, wx, y, 8, 7, rnd() < 0.45 ? '#ffd890' : '#4a2a34'); }
        tank(g, x + 10, h - bh, '#2a1820'); if (rnd() < 0.5) tank(g, x + bw - 24, h - bh, '#2a1820');
        if (rnd() < 0.5) dish(g, x + bw / 2, h - bh, '#c8b8b0');
        x += bw + 10 + Math.floor(rnd() * 20);
      }
    });
  };
  T.mid.ridge = function (w, h) {
    return mk(w, h, function (g, rnd) {
      var col = '#141c1a';
      for (var x = 0; x < w; x += 180 + Math.floor(rnd() * 120)) {
        var rw = 90 + Math.floor(rnd() * 60), rh = 50 + Math.floor(rnd() * 60);
        rect(g, x, h - rh, rw, rh, col);
        for (var a = x + 10; a < x + rw - 20; a += 26) { rect(g, a, h - rh + 16, 14, rh - 16, '#0a0e10'); poly(g, [[a, h - rh + 16], [a + 7, h - rh + 6], [a + 14, h - rh + 16]], '#0a0e10'); }
        for (var b = 0; b < 6; b++) rect(g, x + Math.floor(rnd() * rw), h - rh - Math.floor(rnd() * 8), 6 + Math.floor(rnd() * 10), 8, col);   // broken top
      }
      for (var t = 0; t < w; t += 40 + Math.floor(rnd() * 50)) tree(g, rnd, t, h, 90 + rnd() * 70, '#0c1612', '#10201a');
    });
  };
  T.mid.yamuna = function (w, h) {
    return mk(w, h, function (g, rnd) {
      for (var k = 0; k < Math.ceil(w / 500); k++) {
        var mx = 100 + k * 500 + rnd() * 100, mh = 80 + rnd() * 60;
        poly(g, [[mx - 200, h], [mx - 40, h - mh], [mx + 30, h - mh - 10], [mx + 220, h]], '#4e3c34');
        for (var b = 0; b < 30; b++) rect(g, Math.floor(mx - 150 + rnd() * 300), Math.floor(h - rnd() * mh * 0.8), 2, 2, ['#5a7ab0', '#b07090', '#d8d8d8', '#6a9a5a'][b % 4]);
      }
      for (var tr = 60; tr < w; tr += 380 + Math.floor(rnd() * 200)) {   // garbage trucks
        rect(g, tr, h - 34, 54, 22, '#3a5a3a'); rect(g, tr + 54, h - 28, 18, 16, '#2a4a2a'); rect(g, tr + 58, h - 26, 10, 6, '#8ab0c0');
        ell(g, tr + 12, h - 10, 5, 5, '#1a1a1a'); ell(g, tr + 44, h - 10, 5, 5, '#1a1a1a'); ell(g, tr + 64, h - 10, 5, 5, '#1a1a1a');
      }
      var poles = []; for (var px = 80; px < w; px += 260) poles.push(px);
      poles.forEach(function (q) { rect(g, q - 2, h - 210, 4, 210, '#3a2e2a'); rect(g, q - 16, h - 204, 32, 3, '#3a2e2a'); rect(g, q - 12, h - 190, 24, 3, '#3a2e2a'); });
      wires(g, rnd, w, h - 205, poles, 'rgba(40,30,28,0.8)', 3);
    });
  };
  T.mid.indiagate = function (w, h) {
    return mk(w, h, function (g, rnd) {
      for (var t = 0; t < w; t += 34 + Math.floor(rnd() * 20)) tree(g, rnd, t, h - 10, 70 + rnd() * 30, '#241820', '#2e1e28');
      rect(g, 0, h - 12, w, 12, '#2a1c1e');
    });
  };

  // ---------- living sky (drawn right after the far backdrop) ----------
  var NIGHT = { oldDelhi: 1, cp: 1, lodhi: 1, ridge: 1 }, DAY = { baoli: 1, dwarka: 1, yamuna: 1 };
  function skyState(G) {
    if (W.sky && W.sky.L === G.L) return W.sky;
    var rnd = D.rng(G.L.def.id * 31), s = W.sky = { L: G.L, fw: [], sparks: [], clouds: [], birds: [], nextFw: 60, nextBirds: 200, train: -400 };
    var nC = DAY[G.L.def.backdrop] ? 6 : (G.L.def.backdrop === 'indiagate' ? 3 : 2);
    for (var i = 0; i < nC; i++) s.clouds.push({ x: rnd() * 900, y: 20 + rnd() * 90, w: 60 + rnd() * 90, v: 0.05 + rnd() * 0.12, c: cloudSprite(rnd, DAY[G.L.def.backdrop] ? 1 : 0) });
    return s;
  }
  function cloudSprite(rnd, day) {
    var w = 120, h = 40;
    return mk(w, h, function (g) {
      for (var i = 0; i < 9; i++) ell(g, 18 + i * 10 + rnd() * 6, 24 - Math.sin(i / 8 * Math.PI) * 10 + rnd() * 4, 10 + rnd() * 8, 7 + rnd() * 5, day ? 'rgba(255,220,200,0.18)' : 'rgba(160,150,200,0.10)');
      for (var j = 0; j < 6; j++) ell(g, 24 + j * 12 + rnd() * 6, 28 + rnd() * 3, 9 + rnd() * 5, 5, day ? 'rgba(200,140,140,0.16)' : 'rgba(90,80,130,0.10)');
    });
  }
  W.drawSky = function (g, G, cx) {
    var s = skyState(G), bd = G.L.def.backdrop, t = G.tick, HUD = 24, par = cx * 0.25, VW = D.R2.VW, wrap = Math.max(1000, VW + 300);
    // clouds drift on their own and slide a little with the camera
    s.clouds.forEach(function (c) { c.x += c.v; var x = ((c.x - par) % wrap + wrap) % wrap - 180; g.drawImage(c.c, Math.round(x), Math.round(HUD + c.y)); });
    // Dwarka: the Blue Line train glides along the viaduct
    if (bd === 'dwarka') {
      s.train += 1.6;
      var vy = HUD + Math.round(G.L.bgH - 90) - Math.round(Math.max(0, G.cam.y) * 0.18) - 16, tx = Math.round(((s.train - cx * 0.35) % 1900 + 1900) % 1900 - 400);
      rect(g, tx, vy, 190, 16, '#e8e8f0'); rect(g, tx, vy + 10, 190, 3, '#2a5ac8'); rect(g, tx + 186, vy + 2, 4, 12, '#c8c8d0');
      for (var wn = 0; wn < 180; wn += 14) rect(g, tx + 4 + wn, vy + 2, 9, 6, '#ffe8a0');
      rect(g, tx + 62, vy, 1, 16, '#9a9aa8'); rect(g, tx + 126, vy, 1, 16, '#9a9aa8');
    }
    // birds cross the sky now and then (black kites circle over the Yamuna)
    if (bd === 'yamuna') {
      for (var k = 0; k < 6; k++) { var a = t * 0.012 + k * 1.05, bx = 420 + Math.cos(a) * (60 + k * 9) - par * 0.5, by = HUD + 70 + Math.sin(a) * 22 + k * 4, wv = Math.sin(t * 0.2 + k) > 0 ? 2 : 0;
        limb(g, [bx - 6, by - wv], [bx, by + 1], 1, 1, '#2a2020', false); limb(g, [bx, by + 1], [bx + 6, by - wv], 1, 1, '#2a2020', false); }
    } else if (!NIGHT[bd] || bd === 'oldDelhi') {
      if (--s.nextBirds <= 0) { s.nextBirds = 500 + Math.floor(Math.random() * 600); var dir = Math.random() < 0.5 ? 1 : -1; for (var b = 0; b < 5; b++) s.birds.push({ x: dir > 0 ? -20 - b * 12 : VW + 20 + b * 12, y: 50 + Math.random() * 40 + Math.abs(b - 2) * 6, v: dir * (1.2 + Math.random() * 0.2), ph: Math.random() * 6 }); }
      s.birds = s.birds.filter(function (q) {
        q.x += q.v; var wv2 = Math.sin(t * 0.35 + q.ph) > 0 ? 2 : -1, col = NIGHT[bd] ? '#3a2a48' : '#3a2430';
        limb(g, [q.x - 4, HUD + q.y - wv2], [q.x, HUD + q.y], 1, 1, col, false); limb(g, [q.x, HUD + q.y], [q.x + 4, HUD + q.y - wv2], 1, 1, col, false);
        return q.x > -60 && q.x < VW + 60;
      });
    }
    // Old Delhi: kites up from the neighbours' roofs, each on its string
    if (bd === 'oldDelhi' && T.mid.oldDelhi.flyers) {
      var my0 = HUD - Math.round(Math.max(0, G.cam.y) * 0.4), KC = [['#c43c54', '#c8a63c'], ['#3c74c4', '#c4cce0'], ['#2f984e', '#c87e3c'], ['#8a4cb0', '#c8b062'], ['#c8643c', '#e0d8c0']];
      T.mid.oldDelhi.flyers.forEach(function (f, i) {
        var ax = f[0] - Math.round(cx * 0.6), ay = my0 + f[1];
        var kx = Math.round(ax + f[2] + Math.sin(t * 0.017 + i * 2.1) * 14 + Math.sin(t * 0.041 + i) * 5), ky = Math.round(my0 + f[3] + Math.sin(t * 0.023 + i * 1.3) * 6);
        if (kx < -60 || kx > VW + 60 || ky > D.R2.VH) return;
        for (var q = 0; q <= 18; q++) { var u = q / 18; rect(g, Math.round(ax + (kx - ax) * u), Math.round(ay + (ky + 9 - ay) * u + Math.sin(u * Math.PI) * 9), 1, 1, 'rgba(214,206,236,0.38)'); }
        var kc = KC[i % KC.length], lean = Math.round(Math.sin(t * 0.017 + i * 2.1) * 2);
        poly(g, [[kx + lean, ky - 9], [kx + 8, ky], [kx - lean, ky + 10], [kx - 8, ky]], kc[0]); poly(g, [[kx - 8, ky], [kx + 8, ky], [kx - lean, ky + 10]], kc[1]);
        limb(g, [kx + lean, ky - 9], [kx - lean, ky + 10], 1, 1, '#2a1a22', false); rect(g, kx - 7, ky, 15, 1, 'rgba(42,26,34,0.7)');
        for (var tl = 0; tl < 4; tl++) rect(g, kx - lean + Math.round(Math.sin(t * 0.09 + tl * 0.9 + i) * (1 + tl * 0.5)), ky + 11 + tl * 4, 2, 3, kc[tl % 2]);
      });
    }
    // Diwali fireworks on the night levels (and over India Gate once the smog lifts)
    if (NIGHT[bd] || (bd === 'indiagate' && G.clear > 0.4)) {
      if (--s.nextFw <= 0) { s.nextFw = (bd === 'oldDelhi' ? 36 : 70) + Math.floor(Math.random() * (bd === 'indiagate' ? 40 : bd === 'oldDelhi' ? 80 : 200)); s.fw.push({ x: 60 + Math.random() * (VW - 120), y: D.R2.VH - 60, ty: bd === 'oldDelhi' ? 16 + Math.random() * 56 : 50 + Math.random() * 90, vy: -4.2 - Math.random(), c: ['#ff9933', '#ffffff', '#3ad04a', '#ff3b8a', '#ffd23f', '#3af0ff'][Math.floor(Math.random() * 6)] }); }
      s.fw = s.fw.filter(function (f) {
        f.y += f.vy; f.vy *= 0.985; rect(g, Math.round(f.x), Math.round(HUD + f.y), 1, 3, '#ffe8c0');
        if (f.y <= f.ty || f.vy > -1.2) { for (var i = 0; i < 36; i++) { var an = i / 36 * 6.283, sp = 1.2 + Math.random() * 1.3; s.sparks.push({ x: f.x, y: f.y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, t: 0, c: Math.random() < 0.2 ? '#ffffff' : f.c }); } return false; }
        return true;
      });
      s.sparks = s.sparks.filter(function (p) {
        p.t++; p.vx *= 0.97; p.vy = p.vy * 0.97 + 0.03; p.x += p.vx; p.y += p.vy;
        g.globalAlpha = Math.max(0, 1 - p.t / 60); g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(HUD + p.y), p.t < 10 ? 2 : 1, p.t < 10 ? 2 : 1);
        return p.t < 60;
      });
      g.globalAlpha = 1;
    }
  };

  // ---------- ambient particles (world space, drawn behind the action) ----------
  var AMB = { 1: ['motes'], 2: ['motes'], 3: ['motes', 'feathers'], 4: ['fireflies', 'leaves'], 5: [], 6: ['fireflies', 'leaves'], 7: ['smog', 'embers'], 8: ['smog'] };
  W.drawAmbient = function (g, G, cx, cy) {
    var kinds = AMB[G.L.def.id] || [], HUD = 24;
    if (!kinds.length) return;
    if (!W.amb || W.amb.L !== G.L) W.amb = { L: G.L, p: [] };
    var A = W.amb, t = G.tick;
    if (A.p.length < 46 && !G.frozen) {
      var k = kinds[Math.floor(Math.random() * kinds.length)], x = cx + Math.random() * (D.R2.VW + 40) - 20, y = cy + Math.random() * D.R2.VH;
      var p = { k: k, x: x, y: y, t: 0, life: 200 + Math.random() * 200, ph: Math.random() * 6.28 };
      if (k === 'leaves') { p.y = cy - 10; p.vx = 0.3 + Math.random() * 0.4; p.vy = 0.5 + Math.random() * 0.4; p.c = ['#3a6a2a', '#6a7a2a', '#8a5a2a'][Math.floor(Math.random() * 3)]; }
      if (k === 'embers') { p.vy = -0.4 - Math.random() * 0.6; p.vx = (Math.random() - 0.5) * 0.4; p.life = 120; }
      if (k === 'feathers') { p.y = cy - 10; p.vx = (Math.random() - 0.5) * 0.4; p.vy = 0.35; }
      A.p.push(p);
    }
    A.p = A.p.filter(function (p) {
      if (!G.frozen) p.t++;
      var a = Math.min(1, p.t / 30, (p.life - p.t) / 30); if (a <= 0) return false;
      var sx, sy;
      switch (p.k) {
        case 'motes': sx = p.x + Math.sin(p.t / 40 + p.ph) * 6; sy = p.y + Math.cos(p.t / 50 + p.ph) * 4 - p.t * 0.05;
          g.globalAlpha = a * 0.5; g.fillStyle = '#ffe8c0'; g.fillRect(Math.round(sx - cx), Math.round(HUD + sy - cy), 1, 1); break;
        case 'fireflies': sx = p.x + Math.sin(p.t / 30 + p.ph) * 14; sy = p.y + Math.sin(p.t / 23 + p.ph * 2) * 8;
          var on = 0.5 + 0.5 * Math.sin(p.t / 9 + p.ph); g.globalAlpha = a * on; g.fillStyle = 'rgba(210,255,120,0.25)'; g.fillRect(Math.round(sx - cx) - 1, Math.round(HUD + sy - cy) - 1, 3, 3); g.fillStyle = '#e8ff90'; g.fillRect(Math.round(sx - cx), Math.round(HUD + sy - cy), 1, 1); break;
        case 'leaves': p.x += p.vx + Math.sin(p.t / 20 + p.ph) * 0.5; p.y += p.vy; sx = p.x; sy = p.y;
          g.globalAlpha = a; g.fillStyle = p.c; g.fillRect(Math.round(sx - cx), Math.round(HUD + sy - cy), Math.sin(p.t / 8 + p.ph) > 0 ? 3 : 2, 2); break;
        case 'feathers': p.x += p.vx + Math.sin(p.t / 18 + p.ph) * 0.6; p.y += p.vy; sx = p.x; sy = p.y;
          g.globalAlpha = a * 0.8; g.fillStyle = '#c8c8d0'; g.fillRect(Math.round(sx - cx), Math.round(HUD + sy - cy), 2, 1); break;
        case 'embers': p.x += p.vx + Math.sin(p.t / 10 + p.ph) * 0.3; p.y += p.vy; sx = p.x; sy = p.y;
          g.globalAlpha = a; g.fillStyle = p.t % 20 < 10 ? '#ffb040' : '#ff6a1a'; g.fillRect(Math.round(sx - cx), Math.round(HUD + sy - cy), 1, 1); break;
        case 'smog': sx = p.x + p.t * 0.25; sy = p.y + Math.sin(p.t / 60 + p.ph) * 6;
          g.globalAlpha = a * 0.08; g.fillStyle = '#a89888'; g.beginPath(); g.ellipse(Math.round(sx - cx), Math.round(HUD + sy - cy), 30 + p.ph * 4, 7 + p.ph, 0, 0, 6.283); g.fill(); break;
      }
      return p.t < p.life && sy - cy < D.R2.VH + 60;
    });
    g.globalAlpha = 1;
  };
})(DDD);

/* ---------- props: sprites + drawing ---------- */
(function (D) {
  'use strict';
  var T = D.T2, RG = D.RIG, R = D.R2, W = R.W, E = D.E2, rect = T.rect, ell = RG.ell, poly = RG.poly, limb = RG.limb;
  function cv(w, h, fn) { var c = D.makeCanvas(w, h); fn(c.getContext('2d')); return RG.outline(c, '#120c10'); }
  function wheel(g, x, y, r, spokes) { ell(g, x, y, r, r, '#1a1a1e'); ell(g, x, y, r - 2, r - 2, '#6a6a72'); ell(g, x, y, r - 3, r - 3, '#2a2a30'); for (var i = 0; i < spokes; i++) { var a = i / spokes * Math.PI; limb(g, [x - Math.cos(a) * (r - 3), y - Math.sin(a) * (r - 3)], [x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3)], 1, 1, '#9a9aa2', false); } ell(g, x, y, 1.5, 1.5, '#c8c8d0'); }
  function cow(g, f) {      // a Delhi street cow: a zebu, humped and dewlapped, chewing, its tail swishing (96 x 62)
    var Wc = '#ece4d6', Sc = '#cfc5b4', Dc = '#a89c8a', hoof = '#3a3028', pink = '#e2b4a4';
    var tail = f ? [[10, 20], [4, 33], [3, 45]] : [[10, 20], [7, 34], [10, 46]];
    limb(g, tail[0], tail[1], 2, 2, Sc); limb(g, tail[1], tail[2], 2, 2, Sc); ell(g, tail[2][0], tail[2][1] + 3, 3, 4, '#2a2420');
    [[25, Dc], [66, Dc], [17, Wc], [59, Wc]].forEach(function (l, i) {                                  // far legs, then near ones
      var x = l[0], near = i > 1; limb(g, [x, 34], [x + (i % 2 ? 1 : -1), 46], 6, 5, near ? Wc : Sc); limb(g, [x + (i % 2 ? 1 : -1), 46], [x, 57], 4, 4, near ? Wc : Sc);
      rect(g, x - 2, 56, 5, 3, hoof); if (near) rect(g, x - 2, 44, 1, 12, Sc);
    });
    ell(g, 42, 28, 29, 13, Wc); ell(g, 41, 34, 24, 7, Sc); ell(g, 18, 22, 7, 7, Wc); ell(g, 15, 24, 3, 5, Sc);       // body, belly, the bony hip
    ell(g, 31, 41, 5, 3, pink); rect(g, 29, 43, 1, 2, pink); rect(g, 33, 43, 1, 2, pink);                           // udder
    ell(g, 36, 25, 8, 5, '#c0a080'); ell(g, 51, 33, 5, 3, '#c0a080'); ell(g, 39, 24, 4, 2, '#d0b494');               // brown patches
    ell(g, 58, 13, 10, 8, Wc); ell(g, 56, 11, 6, 4, '#f8f2e6'); ell(g, 62, 16, 6, 5, Sc);                           // the hump
    limb(g, [66, 21], [77, 27 + f], 12, 10, Wc);                                                                   // neck
    poly(g, [[62, 31], [79, 33 + f], [75, 44], [69, 46], [63, 39]], Sc); limb(g, [66, 34], [71, 44], 1, 1, Dc, false); limb(g, [71, 35], [74, 43], 1, 1, Dc, false);   // the dewlap, in folds
    ell(g, 81, 28 + f, 8, 7, Wc); ell(g, 87, 32 + f, 5, 4.5, pink); rect(g, 89, 31 + f, 1, 2, '#8a5a4e'); rect(g, 84, 35 + f + (f ? 1 : 0), 5, 1, '#8a5a4e');          // head, muzzle, the chewing mouth
    limb(g, [77, 23 + f], [74, 14 + f], 3, 1, '#cfc09a'); limb(g, [83, 22 + f], [87, 14 + f], 3, 1, '#b8a880');    // horns
    ell(g, 73, 28 + f, 3, 5, Sc); ell(g, 73, 29 + f, 1.5, 3, pink);                                                 // an ear, hanging
    rect(g, 81, 26 + f, 2, 2, '#1a1010'); rect(g, 81, 26 + f, 1, 1, '#5a4a4a'); rect(g, 80, 24 + f, 4, 1, Sc);
    rect(g, 66, 30, 13, 2, '#c83a2a'); rect(g, 70, 38, 4, 5, '#ffd23f'); rect(g, 70, 38, 4, 1, '#fff0a0'); rect(g, 71, 43, 2, 1, '#8a6a10');   // a bell on a red cord
  }
  function rickshaw(g) {
    wheel(g, 14, 38, 10, 8); wheel(g, 50, 40, 8, 6);
    limb(g, [14, 38], [34, 28], 2, 2, '#2a5a8a'); limb(g, [34, 28], [50, 40], 2, 2, '#2a5a8a'); limb(g, [34, 28], [46, 16], 2, 2, '#2a5a8a');
    rect(g, 4, 22, 22, 8, '#c83a2a'); rect(g, 4, 21, 22, 2, '#e85a4a');                                   // seat
    poly(g, [[2, 6], [26, 6], [28, 22], [2, 22]], '#2a7a5a'); poly(g, [[2, 6], [26, 6], [26, 9], [2, 9]], '#3a9a72');   // hood
    for (var x = 4; x < 26; x += 5) rect(g, x, 9, 1, 13, '#1a5a40');
    rect(g, 42, 15, 8, 2, '#1a1a1e'); rect(g, 30, 25, 9, 2, '#3a3a40');
  }
  function scooter(g) {   // the old Delhi scooter, rounded body, spare wheel
    wheel(g, 8, 26, 6, 6); wheel(g, 34, 26, 6, 6);
    poly(g, [[2, 22], [6, 12], [18, 10], [22, 16], [30, 16], [34, 6], [36, 6], [36, 20], [26, 22]], '#6ab0c8');
    poly(g, [[4, 20], [8, 13], [18, 12], [21, 17], [10, 20]], '#8acae0');
    rect(g, 6, 9, 13, 3, '#2a2a30'); rect(g, 32, 2, 8, 2, '#2a2a30'); ell(g, 37, 8, 2.5, 2.5, '#fff0b0'); rect(g, 0, 16, 3, 6, '#2a2a30');
  }
  function chai(g, f) {   // chai stall: board, stove, big kettle, glasses
    rect(g, 2, 26, 44, 4, '#7a4a26'); rect(g, 4, 30, 3, 14, '#5a3418'); rect(g, 41, 30, 3, 14, '#5a3418'); rect(g, 4, 38, 40, 2, '#5a3418');
    rect(g, 6, 20, 14, 6, '#3a3a42'); ell(g, 13, 20, 4, 1.5, f ? '#5ab0ff' : '#3a8ae0');                   // stove + flame
    ell(g, 13, 14, 7, 6, '#c8ccd4'); ell(g, 11, 12, 3, 2, '#eef0f4'); limb(g, [19, 13], [25, 9], 2, 1, '#a8acb4', false); rect(g, 11, 6, 4, 2, '#8a8e96');
    for (var i = 0; i < 4; i++) { rect(g, 26 + i * 4, 20, 3, 6, 'rgba(220,240,255,0.8)'); rect(g, 26 + i * 4, 22, 3, 4, '#c88a4a'); }
    rect(g, 30, 0, 16, 9, '#ffd23f'); rect(g, 31, 1, 14, 7, '#c83a2a'); D.text(g, 'CHAI', 38, 2, '#ffd23f', { align: 'center' }); rect(g, 37, 9, 2, 17, '#5a3418');
  }
  function piao(g) {      // a public water stand: matkas on a wooden frame
    rect(g, 2, 24, 40, 4, '#7a4a26'); rect(g, 4, 28, 3, 16, '#5a3418'); rect(g, 37, 28, 3, 16, '#5a3418');
    [[10, 16], [22, 15], [34, 16]].forEach(function (m) { ell(g, m[0], m[1], 6, 7, '#b5562e'); ell(g, m[0] - 2, m[1] - 2, 2, 2, '#d8805a'); rect(g, m[0] - 3, m[1] - 9, 6, 3, '#8a3a1e'); rect(g, m[0] - 4, m[1], 8, 1, '#f2e8d8'); });
    rect(g, 2, 0, 40, 8, '#2a6ac8'); D.text(g, 'PIAO', 22, 1, '#ffffff', { align: 'center' }); rect(g, 21, 8, 2, 4, '#5a3418');
  }
  function cart(g) {      // kulfi / ice-cream cart with an umbrella
    poly(g, [[4, 6], [24, 0], [44, 6]], '#ff5a8a'); poly(g, [[4, 6], [14, 3], [14, 6]], '#ffd23f'); poly(g, [[24, 0], [34, 3], [34, 6]], '#3af0ff'); rect(g, 23, 6, 2, 18, '#4a4a52');
    rect(g, 4, 24, 40, 20, '#f2f2f6'); rect(g, 4, 24, 40, 3, '#2a6ac8'); rect(g, 4, 40, 40, 2, '#2a6ac8'); D.text(g, 'KULFI', 24, 30, '#c83a2a', { align: 'center' });
    wheel(g, 12, 48, 5, 4); wheel(g, 36, 48, 5, 4); rect(g, 44, 28, 6, 2, '#4a4a52');
  }
  function balloons(g, f) {
    var cols = ['#ff3b5c', '#ffd23f', '#3ad04a', '#2e8bff', '#ff8a2a', '#c83ad0', '#ffffff'];
    rect(g, 15, 34, 2, 36, '#8a6a4a');
    cols.forEach(function (c, i) {
      var bx = 6 + (i % 4) * 7 + (i > 3 ? 3 : 0), by = 8 + (i > 3 ? 12 : 0) + ((i + f) % 2);
      limb(g, [bx, by + 6], [16, 34], 1, 1, 'rgba(220,220,220,0.7)', false); ell(g, bx, by, 4.5, 5.5, c); ell(g, bx - 1.5, by - 2, 1.2, 1.5, 'rgba(255,255,255,0.7)');
    });
  }
  function owl(g, f) {
    ell(g, 9, 12, 7, 8, '#7a5a3a'); ell(g, 9, 14, 5, 5, '#c8a878'); poly(g, [[3, 5], [5, 1], [7, 5]], '#7a5a3a'); poly(g, [[11, 5], [13, 1], [15, 5]], '#7a5a3a');
    ell(g, 6, 9, 3, 3, '#ffffff'); ell(g, 12, 9, 3, 3, '#ffffff');
    if (f) { rect(g, 4, 9, 5, 1, '#3a2a1a'); rect(g, 10, 9, 5, 1, '#3a2a1a'); } else { ell(g, 6, 9, 1.5, 1.5, '#1a1010'); ell(g, 12, 9, 1.5, 1.5, '#1a1010'); rect(g, 6, 8, 1, 1, '#ffd23f'); rect(g, 12, 8, 1, 1, '#ffd23f'); }
    poly(g, [[8, 11], [10, 11], [9, 13]], '#e8a040'); rect(g, 6, 19, 2, 2, '#e8a040'); rect(g, 10, 19, 2, 2, '#e8a040');
  }
  function palm(g) {
    poly(g, [[9, 36], [23, 36], [21, 48], [11, 48]], '#b5562e'); rect(g, 8, 35, 16, 3, '#d8805a');
    for (var i = 0; i < 7; i++) { var a = -Math.PI / 2 + (i - 3) * 0.42, ex = 16 + Math.cos(a) * 16, ey = 34 + Math.sin(a) * 26; limb(g, [16, 35], [ex, ey], 2, 1, i % 2 ? '#2a7a3a' : '#3a9a4a', false); for (var k = 1; k < 5; k++) { var px = 16 + (ex - 16) * k / 5, py = 35 + (ey - 35) * k / 5; limb(g, [px, py], [px + 4, py + 3], 1, 1, '#4aaa5a', false); limb(g, [px, py], [px - 4, py + 3], 1, 1, '#2a8a3a', false); } }
  }
  function pigeonsArt(g) { [[6, 10], [16, 11], [26, 10]].forEach(function (p) { ell(g, p[0], p[1], 4, 3, '#8a90a0'); ell(g, p[0] + 3, p[1] - 3, 2, 2, '#7a8090'); rect(g, p[0] + 5, p[1] - 3, 1, 1, '#e8a040'); rect(g, p[0] - 2, p[1] - 1, 4, 1, '#5a8a7a'); }); }
  function matka(g) {
    ell(g, 12, 15, 10, 10, '#b5562e'); ell(g, 9, 12, 4, 4, '#d8805a'); rect(g, 7, 3, 10, 4, '#8a3a1e'); rect(g, 5, 2, 14, 2, '#c83a2a');
    for (var x = 4; x < 21; x += 4) rect(g, x, 16, 2, 2, '#f2e8d8'); rect(g, 3, 19, 18, 1, '#f2e8d8');
  }
  function crate(g) {
    rect(g, 1, 1, 26, 26, '#c8a06a'); rect(g, 1, 1, 26, 3, '#e0bc84'); rect(g, 12, 1, 4, 26, '#b08a52'); rect(g, 1, 12, 26, 3, '#d8c8a0');
    D.text(g, 'DELHI', 14, 18, '#7a5a2a', { align: 'center' }); rect(g, 3, 6, 6, 4, '#3a3a3a');
  }
  function diya(g, lit, f) {   // a clay lamp: unlit, or burning (two frames of flame)
    ell(g, 9, 14, 7, 4, '#b5562e'); ell(g, 9, 13, 6, 2.5, '#8a3a1e'); ell(g, 7, 13, 2, 1, '#d8805a');
    poly(g, [[15, 12], [19, 10], [16, 14]], '#b5562e');                           // the spout
    rect(g, 4, 17, 10, 1, '#6e2e18');
    if (!lit) { rect(g, 16, 9, 1, 2, '#3a2a20'); return; }
    var fx = 17 + (f ? 0 : -1);
    poly(g, [[fx - 2, 10], [fx, 2 + f], [fx + 2, 10]], '#ff9a2a'); poly(g, [[fx - 1, 10], [fx, 5 + f], [fx + 1, 10]], '#ffe680'); rect(g, fx, 8, 1, 2, '#ffffff');
  }
  // A garden tap on a standpipe with a tin bucket under it. lvl 0..3: how full the bucket is (3 = ready to take).
  function nal(g, lvl, drip) {
    rect(g, 5, 10, 4, 34, '#8a8e96'); rect(g, 5, 10, 1, 34, '#c8ccd4'); rect(g, 3, 40, 8, 4, '#5a5e66');                 // the standpipe and its foot
    rect(g, 5, 8, 14, 4, '#8a8e96'); rect(g, 5, 8, 14, 1, '#c8ccd4'); rect(g, 15, 12, 4, 4, '#6a6e76');                  // elbow and spout
    rect(g, 9, 3, 6, 3, '#d8a838'); rect(g, 11, 6, 2, 2, '#b08020'); rect(g, 9, 3, 6, 1, '#ffe08a');                       // brass handle
    if (drip) rect(g, 16, 17 + drip * 3, 2, 3, '#7fd0ff');
    poly(g, [[10, 27], [26, 27], [24, 43], [12, 43]], '#9aa4b0'); poly(g, [[10, 27], [13, 27], [14, 43], [12, 43]], '#c4ccd6');      // the bucket
    rect(g, 9, 26, 18, 2, '#6a7480');
    if (lvl > 0) { var wy = 40 - lvl * 4; poly(g, [[11.5, wy], [24.5, wy], [24, 42], [12, 42]], '#2a8ae0'); rect(g, 12, wy, 12, 1, '#bfe6ff'); }
    g.strokeStyle = '#5a6470'; g.lineWidth = 1; g.beginPath(); g.arc(18, 27, 8, Math.PI, 0); g.stroke();                 // handle
  }
  // A tub of standing water. f: wrigglers at two positions; tipped: squirted out and lying on its side.
  function tub(g, f, tipped) {
    if (tipped) {
      ell(g, 16, 16.5, 14, 1.8, 'rgba(90,160,210,0.55)');                                                                // what is left of the water
      poly(g, [[6, 3], [14, 1], [18, 13], [10, 16]], '#2f6fb0'); poly(g, [[6, 3], [8, 2.5], [12, 15.5], [10, 16]], '#5a9ad8'); ell(g, 16, 7, 2.6, 6.2, '#1c3e66');
      return;
    }
    poly(g, [[2, 6], [30, 6], [27, 17], [5, 17]], '#2f6fb0'); poly(g, [[2, 6], [6, 6], [8, 17], [5, 17]], '#5a9ad8');   // old blue plastic tub
    ell(g, 16, 6, 14, 3.4, '#5a9ad8'); ell(g, 16, 6, 12, 2.4, '#3d5a3a'); ell(g, 13, 5.6, 5, 1, '#55784a');              // rim, and green standing water
    [[9, 0], [15, 1], [21, 0], [18, 2]].forEach(function (w, i) { var wx = w[0] + ((i + f) % 2 ? 1 : 0); rect(g, wx, 5 + w[1] * 0.5 + ((i + f) % 2), 2, 1, '#e8f0c0'); });      // wrigglers
  }
  T.buildProps = function () {
    var P = T.P = {};
    P.nal = [0, 1, 2, 3].map(function (l) { return cv(30, 46, function (g) { nal(g, l, 0); }); }).concat([1, 2].map(function (dr) { return cv(30, 46, function (g) { nal(g, 0, dr); }); }));
    RG.enemies.tub = { R: [cv(32, 20, function (g) { tub(g, 0, false); }), cv(32, 20, function (g) { tub(g, 1, false); }), cv(32, 20, function (g) { tub(g, 0, true); })] }; RG.enemies.tub.L = RG.enemies.tub.R;
    // the mark over water that is ready to take: a drop
    // A cut kite caught on a parapet (two frames: it flutters). Its string is drawn by drawProps, trailing down and away.
    P.kite = [0, 1].map(function (f) { return cv(30, 34, function (g) {
      var sway = f ? 1 : -1;
      poly(g, [[15, 1], [28 + sway, 14], [15, 30], [2 + sway, 14]], '#e8452c'); poly(g, [[15, 1], [28 + sway, 14], [15, 14]], '#ff7a3a'); poly(g, [[15, 14], [2 + sway, 14], [15, 30]], '#b82a1e');
      g.fillStyle = '#ffd23f'; g.fillRect(14, 2, 2, 27); g.fillRect(4 + sway, 13, 23, 2);                     // the two sticks
      poly(g, [[15, 30], [11, 33], [19, 33]], '#2e8bff');                                                     // a paper tail
    }); });
    P.drop = [cv(12, 16, function (g) { poly(g, [[6, 0], [11, 9], [6, 15], [1, 9]], '#2a8ae0'); ell(g, 6, 10, 5, 5, '#2a8ae0'); ell(g, 4.5, 9, 1.5, 2, '#bfe6ff'); })];
    P.diya = [cv(22, 20, function (g) { diya(g, false, 0); }), cv(22, 20, function (g) { diya(g, true, 0); }), cv(22, 20, function (g) { diya(g, true, 1); })];
    P.cow = [0, 1].map(function (f) { return cv(96, 62, function (g) { cow(g, f); }); });
    P.rickshaw = [cv(62, 50, function (g) { rickshaw(g); })];
    P.scooter = [cv(42, 34, function (g) { scooter(g); })];
    P.chai = [0, 1].map(function (f) { return cv(48, 46, function (g) { chai(g, f); }); });
    P.piao = [cv(44, 46, function (g) { piao(g); })];
    P.cart = [cv(52, 54, function (g) { cart(g); })];
    P.balloons = [0, 1].map(function (f) { return cv(34, 72, function (g) { balloons(g, f); }); });
    P.owl = [0, 1].map(function (f) { return cv(18, 22, function (g) { owl(g, f); }); });
    P.palm = [cv(32, 50, function (g) { palm(g); })];
    P.pigeons = [cv(32, 16, function (g) { pigeonsArt(g); })];
    RG.enemies.pot = { R: [cv(24, 28, function (g) { g.translate(0, 1); matka(g); })] }; RG.enemies.pot.L = RG.enemies.pot.R;
    RG.enemies.crate = { R: [cv(28, 28, function (g) { crate(g); })] }; RG.enemies.crate.L = RG.enemies.crate.R;
    // a flying pigeon (2 frames) for flocks taking off
    RG.birdFly = [0, 1].map(function (f) { return cv(14, 10, function (g) { ell(g, 7, 6, 4, 2.5, '#8a90a0'); ell(g, 11, 5, 2, 2, '#7a8090'); poly(g, f ? [[4, 5], [8, 0], [9, 5]] : [[4, 6], [8, 9], [9, 6]], '#a8aeb8'); }); });
  };
  W.drawProps = function (g, G, cx, cy) {
    var t = G.tick, HUD = 24;
    G.L.props.forEach(function (p, i) {
      if (p.name === 'pigeons' && p.gone) return;
      var fr = T.P[p.name]; if (!fr) return;
      var water = E.WATER[p.name], ready = water && !(p.cool > 0) && (!p.cp || p.active || p.name === 'nal');
      if (p.name === 'nal') fr = [fr[p.cool > 0 ? (p.cool > 200 ? (Math.floor(t / 10) % 2 ? 4 : 5) : p.cool > 100 ? 1 : 2) : 3]];      // the bucket fills again as the tap drips
      var spr = fr.length > 1 ? fr[p.name === 'owl' ? (t % 160 < 8 ? 1 : 0) : p.name === 'diya' ? (p.active ? 1 + Math.floor(t / 7) % 2 : 0) : Math.floor((t + i * 13) / (p.name === 'cow' ? 30 : 12)) % fr.length] : fr[0];
      var x = Math.round(p.x - spr.width / 2 - cx), y = Math.round(HUD + p.y - spr.height - cy) + (p.name === 'balloons' ? Math.round(Math.sin(t / 25 + i) * 1.5) : 0);
      if (x < -80 || x > D.R2.VW + 80 || y < -90 || y > D.R2.VH + 60) return;
      if (p.name === 'kite') {                                  // its string sags from the parapet down to the roof next door
        var kx0 = x + 15, ky0 = y + 30, kx1 = kx0 - 84, ky1 = ky0 + 190, sag = 26 + Math.sin(t / 21) * 5;
        g.strokeStyle = 'rgba(245,240,225,0.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(kx0, ky0); g.quadraticCurveTo(kx0 - 20 - sag, ky0 + 120, kx1, ky1); g.stroke();
      }
      if (p.name === 'diya' && p.active) { g.fillStyle = 'rgba(255,190,90,' + (0.16 + Math.sin(t / 9 + i) * 0.04) + ')'; g.beginPath(); g.arc(x + 17, y + 7, 12, 0, 6.3); g.fill(); }
      g.drawImage(spr, x, y);
      if (p.name === 'diya') return;
      if (ready) { var dq = T.P.drop[0]; g.drawImage(dq, x + Math.round(spr.width / 2) - 6, y - (p.cp && p.active ? 31 : 20) - Math.round(Math.sin(t / 10 + i) * 2.5)); }      // water to take here (above the checkpoint's flag, where there is one)
      if (p.name === 'chai' && t % 4 === 0) { g.fillStyle = 'rgba(255,255,255,0.35)'; for (var k = 0; k < 3; k++) { var st = (t / 2 + k * 9) % 26; g.fillRect(x + 12 + Math.round(Math.sin((t + k * 20) / 9) * 2), y + 4 - st, 2, 2); } }
      if (p.cp && p.active) { var fy = y - 10 - Math.round(Math.sin(t / 12) * 2); g.fillStyle = '#9fe0b0'; g.fillRect(x + spr.width / 2 - 1, fy, 2, 8); g.fillStyle = '#3ad04a'; g.fillRect(x + spr.width / 2 + 1, fy, 6, 4); }
    });
  };
})(DDD);
