/* ===== Dangerous Delhi Dave v2 — tiles + backdrops for levels 2-8 ===== */
(function (D) {
  'use strict';
  var T = D.T2, def = T.defTile, rect = T.rect, noise = T.noise, RG = D.RIG, poly = RG.poly, ell = RG.ell, limb = RG.limb;

  // ---------- helpers ----------
  // irregular rubble masonry: rows of stones of random widths
  function rubble(g, rnd, cols, mortar, rowH) {
    rect(g, 0, 0, 32, 32, mortar);
    var y = 0, r = 0;
    while (y < 32) {
      var h = rowH + Math.floor(rnd() * 3) - 1, x = -Math.floor(rnd() * 8);
      while (x < 32) {
        var w = 7 + Math.floor(rnd() * 9), c = cols[Math.floor(rnd() * cols.length)];
        var x0 = Math.max(0, x + 1), x1 = Math.min(31, x + w - 1);
        if (x1 > x0) { rect(g, x0, y + 1, x1 - x0 + 1, h - 1, c); rect(g, x0, y + 1, x1 - x0 + 1, 1, D.mix(c, '#ffffff', 0.18)); rect(g, x0, y + h - 1, x1 - x0 + 1, 1, D.mix(c, '#000000', 0.25)); }
        x += w;
      }
      y += h; r++;
    }
  }
  // stairs drawn under a profile (top-of-solid per column)
  function stairT(g, prof, body, tread, edge, rnd, specks) {
    for (var x = 0; x < 32; x++) {
      var top = prof[x];
      rect(g, x, top, 1, 32 - top, body);
      if (top % 8 === 0) { rect(g, x, top, 1, 2, tread); rect(g, x, top + 2, 1, 1, edge); }
    }
    for (var k = 0; k < 4; k++) { var xx = prof === T.PROFILE.R ? k * 8 + 7 : 31 - k * 8 - 7; rect(g, xx, prof[xx], 1, 32 - prof[xx], edge); }
    if (specks) noise(g, rnd, specks, 22, 0, 8, 32, 24);
    for (var x2 = 0; x2 < 32; x2++) for (var y = 0; y < prof[x2]; y++) g.clearRect(x2, y, 1, 1);
  }
  function stairPair(name, body, tread, edge, specks) {
    def(name + 'R', { kind: 'stairs', profile: T.PROFILE.R, seeds: 2, gen: function (g, f, v, s) { stairT(g, T.PROFILE.R, body, tread, edge, D.rng(900 + s), specks); } });
    def(name + 'L', { kind: 'stairs', profile: T.PROFILE.L, seeds: 2, gen: function (g, f, v, s) { stairT(g, T.PROFILE.L, body, tread, edge, D.rng(950 + s), specks); } });
  }
  function water(g, f, v, deep, foamy) {
    rect(g, 0, 0, 32, 32, deep);
    var top = (v & 1) ? 8 : 0;
    if (v & 1) {
      g.clearRect(0, 0, 32, 8);
      for (var x = 0; x < 32; x++) { var wy = 8 + Math.round(Math.sin((x + f * 4) / 5) * 1.2); rect(g, x, wy, 1, 32 - wy, deep); rect(g, x, wy, 1, 1, foamy ? '#f4f4ea' : '#5a8a76'); }
      if (foamy) for (var i = 0; i < 9; i++) { var bx = (i * 7 + f * 3) % 34 - 2, by = 6 + ((i * 5 + f) % 3); ell(g, bx, by, 3.2, 2.4, i % 3 ? '#f8f8f0' : '#d8dcc8'); ell(g, bx + 1, by - 1, 1.4, 1, '#ffffff'); }
      else { rect(g, (f * 8) % 32, 11, 6, 1, '#4a7a66'); rect(g, (f * 8 + 17) % 32, 15, 5, 1, '#3a6a56'); rect(g, (f * 5 + 9) % 32, 9, 2, 1, '#a8e0c8'); }
    }
    for (var k = 0; k < 4; k++) rect(g, (k * 9 + f * 5) % 32, top + 6 + k * 6, 4, 1, foamy ? '#2a2620' : '#22382e');
  }

  // ================= L2: CONNAUGHT PLACE + PALIKA BAZAAR =================
  def('cpwall', { kind: 'solid', seeds: 3, gen: function (g, f, v, s) {
    var rnd = D.rng(1100 + s);
    rect(g, 0, 0, 32, 32, '#e6e1d5'); noise(g, rnd, ['#d8d2c4', '#efeae0', '#dcd6c8'], 40, 0, 0, 32, 32, 2);
    for (var y = 7; y < 32; y += 8) rect(g, 0, y, 32, 1, '#bdb6a6');
    for (var r = 0; r < 4; r++) rect(g, (r % 2) ? 8 : 24, r * 8, 1, 7, '#c8c1b2');
    if (s === 2) { ell(g, 22, 22, 6, 4, 'rgba(120,110,90,0.25)'); }
    if (v & 1) { rect(g, 0, 0, 32, 6, '#f7f4ec'); rect(g, 0, 6, 32, 2, '#a8a090'); rect(g, 0, 0, 32, 1, '#ffffff'); for (var x = 2; x < 32; x += 6) rect(g, x, 2, 3, 3, '#e0dace'); }
  } });
  def('cpfloor', { kind: 'solid', seeds: 2, gen: function (g, f, v, s) {
    var rnd = D.rng(1150 + s);
    rect(g, 0, 0, 32, 32, '#7a7c82'); noise(g, rnd, ['#6e7076', '#868890', '#72747a'], 50, 0, 0, 32, 32, 2);
    rect(g, 0, 15, 32, 1, '#5a5c62'); rect(g, s ? 10 : 22, 0, 1, 32, '#5a5c62');
    if (v & 1) { rect(g, 0, 0, 32, 3, '#a8aab0'); rect(g, 0, 0, 32, 1, '#c8cad0'); rect(g, 0, 3, 32, 1, '#4a4c52'); }
  } });
  def('found', { kind: 'solid', seeds: 3, gen: function (g, f, v, s) {   // deep foundations / earth under the city
    var rnd = D.rng(1180 + s);
    rect(g, 0, 0, 32, 32, '#3a3440'); noise(g, rnd, ['#342e3a', '#423c48', '#2e2834'], 60, 0, 0, 32, 32, 2);
    for (var y = 0; y < 32; y += 16) { rect(g, 0, y, 32, 1, '#26202c'); rect(g, (y / 16) % 2 ? 8 : 24, y, 1, 16, '#26202c'); }
    if (s === 2) { ell(g, 10, 22, 3, 2, '#5a5260'); ell(g, 22, 8, 2, 1.5, '#5a5260'); }
  } });
  def('marble', { kind: 'solid', seeds: 1, gen: function (g, f, v) {
    for (var y = 0; y < 2; y++) for (var x = 0; x < 2; x++) { rect(g, x * 16, y * 16, 16, 16, (x + y) % 2 ? '#e8e6e0' : '#2a2c34'); }
    rect(g, 2, 2, 5, 1, 'rgba(255,255,255,0.35)'); rect(g, 18, 18, 5, 1, 'rgba(255,255,255,0.35)');
    if (v & 1) { rect(g, 0, 0, 32, 3, '#c8a040'); rect(g, 0, 0, 32, 1, '#ffe080'); rect(g, 0, 3, 32, 1, '#5a4010'); }
  } });
  stairPair('esc', '#4e545e', '#c8d0d8', '#2a2e36', ['#6a707a', '#3a3e46']);
  def('awning', { kind: 'oneway', seeds: 3, gen: function (g, f, v, s) {
    var c = ['#c8282a', '#1f7a3a', '#2a5ac8'][s];
    for (var x = 0; x < 32; x += 8) { rect(g, x, 0, 4, 9, c); rect(g, x + 4, 0, 4, 9, '#f2eee4'); }
    rect(g, 0, 0, 32, 2, D.mix(c, '#000000', 0.3)); for (var x2 = 0; x2 < 32; x2 += 4) ell(g, x2 + 2, 9, 2, 2, x2 % 8 ? '#f2eee4' : c);
    rect(g, 2, 11, 1, 6, '#3a3a40'); rect(g, 29, 11, 1, 6, '#3a3a40');
  } });
  def('cparcade', { kind: 'decor', seeds: 5, gen: function (g, f, v, s) {
    var rnd = D.rng(1200 + s);
    rect(g, 0, 0, 32, 32, '#4c556c'); noise(g, rnd, ['#465068', '#525c74'], 40, 0, 0, 32, 32, 2);
    if (s === 1) { rect(g, 4, 6, 24, 22, '#2a2a34'); rect(g, 6, 8, 20, 18, '#ffd88a'); rect(g, 6, 8, 20, 3, '#ffe9b0'); for (var i = 0; i < 4; i++) rect(g, 8 + i * 5, 14 + (i % 2) * 3, 3, 8, ['#c83a5a', '#2a6ac8', '#e8a020', '#3aa84a'][i]); }
    if (s === 2) { rect(g, 4, 6, 24, 22, '#2a2a34'); rect(g, 6, 8, 20, 18, '#a8d8ff'); for (var j = 0; j < 3; j++) rect(g, 9 + j * 6, 12, 4, 7, '#2a2a3a'), rect(g, 10 + j * 6, 13, 2, 4, '#5ac8ff'); }
  } });
  def('cpcol', { kind: 'decor', over: true, gen: function (g) {
    rect(g, 10, 0, 12, 32, '#f0ece2'); rect(g, 10, 0, 3, 32, '#ffffff'); rect(g, 19, 0, 3, 32, '#c8c2b4');
    for (var y = 0; y < 32; y += 4) rect(g, 14, y, 1, 3, '#dcd6c8');
  } });
  def('cpcap', { kind: 'decor', over: true, gen: function (g) {
    rect(g, 6, 0, 20, 5, '#f0ece2'); rect(g, 8, 5, 16, 3, '#dcd6c8'); rect(g, 10, 8, 12, 24, '#f0ece2'); rect(g, 10, 8, 3, 24, '#ffffff'); rect(g, 19, 8, 3, 24, '#c8c2b4');
    rect(g, 6, 4, 20, 1, '#a8a090');
  } });
  def('pbwall', { kind: 'decor', seeds: 9, gen: function (g, f, v, s) {
    rect(g, 0, 0, 32, 32, '#2c3244');
    for (var y = 0; y < 32; y += 8) rect(g, 0, y, 32, 1, '#262c3c'); for (var x = 0; x < 32; x += 8) rect(g, x, 0, 1, 32, '#262c3c');
    if (s === 1) { g.fillStyle = 'rgba(200,230,255,0.08)'; g.fillRect(0, 4, 32, 18); rect(g, 4, 3, 24, 2, '#f4fbff'); rect(g, 4, 5, 24, 1, '#7a8aa0'); }
    if (s === 3) { rect(g, 9, 9, 14, 11, '#1a1e2a'); rect(g, 10, 10, 12, 9, '#2c3c5c'); rect(g, 11, 11, 5, 3, '#6a90c0'); }
  } });
  def('neon', { kind: 'decor', over: true, seeds: 4, frames: 2, gen: function (g, f, v, s) {
    var c = ['#ff3b8a', '#3af0ff', '#ffe03a', '#7aff5a'][s], w = ['SALE', 'DVDS', 'LCD', '50%'][s];
    rect(g, 1, 9, 30, 13, '#120a18'); rect(g, 1, 9, 30, 1, c); rect(g, 1, 21, 30, 1, c); rect(g, 1, 9, 1, 13, c); rect(g, 30, 9, 1, 13, c);
    D.text(g, w, 16, 12, f ? c : D.mix(c, '#ffffff', 0.5), { align: 'center' });
    if (f) { g.fillStyle = D.mix(c, '#000000', 0.6); g.globalAlpha = 0.25; g.fillRect(0, 7, 32, 17); g.globalAlpha = 1; }
  } });

  // ================= L3: AGRASEN KI BAOLI =================
  def('baoli', { kind: 'solid', seeds: 4, gen: function (g, f, v, s) {
    var rnd = D.rng(1300 + s * 7);
    rubble(g, rnd, ['#9a8468', '#a89274', '#8a765c', '#b09a7a'], '#4a3e30', 7);
    if (v & 1) { rect(g, 0, 0, 32, 6, '#a8967a'); rect(g, 0, 0, 32, 1, '#c8b896'); rect(g, 0, 6, 32, 1, '#4a3e30'); noise(g, rnd, ['#988668', '#b4a284'], 10, 0, 1, 32, 5); }
  } });
  stairPair('bstep', '#7e6e58', '#b8a688', '#4a3e30', ['#8e7c64', '#6a5a48']);
  def('sledge', { kind: 'oneway', seeds: 2, gen: function (g, f, v, s) {
    rect(g, 0, 0, 32, 7, '#a8967a'); rect(g, 0, 0, 32, 1, '#c8b896'); rect(g, 0, 6, 32, 1, '#4a3e30');
    for (var x = s ? 4 : 12; x < 32; x += 16) poly(g, [[x, 7], [x + 8, 7], [x + 6, 13], [x + 2, 13]], '#8a7864');
  } });
  def('water', { kind: 'hazard', frames: 4, hit: [0, 14, 32, 18], gen: function (g, f, v) { water(g, f, v, '#14221c', false); } });
  def('baolibg', { kind: 'decor', seeds: 4, gen: function (g, f, v, s) {
    var rnd = D.rng(1350 + s * 3);
    rubble(g, rnd, ['#3a3430', '#423a34', '#332d2a'], '#1e1a18', 7);
    g.fillStyle = 'rgba(20,18,40,0.25)'; g.fillRect(0, 0, 32, 32);
  } });
  def('baolitop', { kind: 'decor', seeds: 2, gen: function (g, f, v, s) {
    rubble(g, D.rng(1360 + s), ['#3a3430', '#423a34', '#332d2a'], '#1e1a18', 7);
    g.clearRect(0, 0, 32, 18); rect(g, 0, 18, 32, 5, '#8a7a64'); rect(g, 0, 18, 32, 1, '#b8a688'); rect(g, 0, 23, 32, 1, '#2a221a');
    g.fillStyle = 'rgba(20,18,40,0.25)'; g.fillRect(0, 24, 32, 8);
  } });
  def('barch', { kind: 'decor', over: true, gen: function (g) {
    rect(g, 4, 6, 24, 26, '#7a6a56'); rect(g, 7, 12, 18, 20, '#140e0a'); ell(g, 16, 12, 9, 7, '#140e0a');
    poly(g, [[16, 3], [28, 12], [26, 12], [16, 5], [6, 12], [4, 12]], '#8a7a64'); rect(g, 4, 30, 24, 2, '#a8967a');
  } });
  def('pigeons', { kind: 'decor', over: true, frames: 2, gen: function (g, f) {
    [[6, 22], [16, 24], [25, 22]].forEach(function (p, i) {
      ell(g, p[0], p[1], 4, 3, '#7a8090'); ell(g, p[0] + 3, p[1] - 3 + ((f + i) % 2), 2, 2, '#6a7080'); rect(g, p[0] + 5, p[1] - 3 + ((f + i) % 2), 1, 1, '#e8a040');
      rect(g, p[0] - 2, p[1] - 1, 4, 1, '#5a8a7a'); rect(g, p[0] - 1, p[1] + 3, 1, 2, '#c86a5a'); rect(g, p[0] + 1, p[1] + 3, 1, 2, '#c86a5a');
    });
  } });

  // ================= L4: LODHI GARDEN TOMB =================
  def('lodhi', { kind: 'solid', seeds: 4, gen: function (g, f, v, s) {
    var rnd = D.rng(1400 + s * 5);
    rubble(g, rnd, ['#86847c', '#929088', '#7a786e', '#9c9a90'], '#5a5850', 6);
    if (s === 3) { ell(g, 12, 18, 8, 6, 'rgba(200,190,170,0.55)'); }
    if (v & 1) { rect(g, 0, 0, 32, 7, '#a8584a'); rect(g, 0, 0, 32, 1, '#c87a64'); rect(g, 0, 7, 32, 1, '#5a2a22'); for (var x = 0; x < 32; x += 8) rect(g, x, 1, 1, 6, '#8a4436'); }
  } });
  stairPair('lstep', '#8a887e', '#c0beb2', '#5a5850', ['#9a988e', '#7a786e']);
  def('lodhibg', { kind: 'decor', seeds: 7, gen: function (g, f, v, s) {
    var rnd = D.rng(1450 + s);
    rect(g, 0, 0, 32, 32, '#6a665c'); noise(g, rnd, ['#625e54', '#726e64', '#5a564c'], 60, 0, 0, 32, 32, 2);
    if (s === 1) { ell(g, 16, 16, 9, 9, '#5a564c'); ell(g, 16, 16, 7, 7, '#726e64'); for (var a = 0; a < 8; a++) ell(g, 16 + Math.cos(a * 0.785) * 5, 16 + Math.sin(a * 0.785) * 5, 1.2, 1.2, '#4a463c'); }
  } });
  def('bluetile', { kind: 'decor', over: true, gen: function (g) {
    rect(g, 0, 10, 32, 12, '#1a6a8a'); for (var x = 0; x < 32; x += 8) { poly(g, [[x + 4, 11], [x + 8, 16], [x + 4, 21], [x, 16]], '#3ab0c8'); ell(g, x + 4, 16, 1.5, 1.5, '#e8d870'); }
    rect(g, 0, 10, 32, 1, '#c8c0a8'); rect(g, 0, 21, 32, 1, '#c8c0a8');
  } });
  def('jaali', { kind: 'decor', over: true, gen: function (g) {
    rect(g, 4, 2, 24, 30, '#a8a08c'); rect(g, 7, 8, 18, 22, '#1a2030'); ell(g, 16, 8, 9, 6, '#1a2030');
    for (var y = 6; y < 30; y += 4) for (var x = 7; x < 25; x += 4) ell(g, x + 2, y + 2, 1.3, 1.3, (x + y) % 8 ? '#c8d8f0' : '#8aa0c8');
    for (var y2 = 4; y2 < 30; y2 += 4) rect(g, 7, y2, 18, 1, '#a8a08c'); for (var x2 = 7; x2 < 25; x2 += 4) rect(g, x2, 4, 1, 26, '#a8a08c');
  } });

  // ================= L5: DWARKA DDA FLATS =================
  def('dda', { kind: 'solid', seeds: 4, gen: function (g, f, v, s) {
    var rnd = D.rng(1500 + s * 3);
    rect(g, 0, 0, 32, 32, '#d6c294'); noise(g, rnd, ['#cdb888', '#dfcc9e', '#c8b282'], 50, 0, 0, 32, 32, 2);
    rect(g, 0, 26, 32, 3, '#8a5a3a');
    if (s === 1) for (var y = 0; y < 22; y++) rect(g, 14 + Math.round(Math.sin(y / 4)), y, 2, 1, 'rgba(110,90,60,0.35)');
    if (s === 2) { rect(g, 4, 4, 10, 14, 'rgba(90,80,60,0.18)'); }
    if (v & 1) { rect(g, 0, 0, 32, 5, '#e8d8b0'); rect(g, 0, 5, 32, 1, '#8a7a5a'); }
  } });
  def('ddared', { kind: 'solid', seeds: 3, gen: function (g, f, v, s) {
    var rnd = D.rng(1550 + s);
    rect(g, 0, 0, 32, 32, '#a65a3c'); noise(g, rnd, ['#9a5034', '#b26646', '#8e482e'], 50, 0, 0, 32, 32, 2);
    for (var y = 5; y < 32; y += 6) rect(g, 0, y, 32, 1, '#7a3a24');
    if (v & 1) { rect(g, 0, 0, 32, 5, '#e8d8b0'); rect(g, 0, 5, 32, 1, '#6a3a24'); }
  } });
  def('balcony', { kind: 'oneway', seeds: 2, gen: function (g, f, v, s) {
    rect(g, 0, 0, 32, 6, '#b8aa88'); rect(g, 0, 0, 32, 1, '#d8ccaa'); rect(g, 0, 6, 32, 1, '#6a5e46');
    rect(g, 0, 7, 32, 1, '#2a2a30'); rect(g, 0, 19, 32, 1, '#2a2a30');
    for (var x = 2; x < 32; x += 5) rect(g, x, 8, 1, 11, '#2a2a30');
    for (var x2 = 4; x2 < 32; x2 += 10) { ell(g, x2 + 1, 13, 2.5, 3, 'rgba(0,0,0,0)'); RG.limb(g, [x2 - 1, 10], [x2 + 3, 16], 1, 1, '#3a3a42', false); }
  } });
  def('cooler', { kind: 'solid', seeds: 2, gen: function (g, f, v, s) {
    var b = s ? '#4a6a8e' : '#8a7a5a';
    rect(g, 1, 0, 30, 32, D.mix(b, '#000000', 0.35)); rect(g, 2, 1, 28, 30, b);
    for (var y = 5; y < 26; y += 3) rect(g, 5, y, 22, 1, D.mix(b, '#000000', 0.4));
    rect(g, 5, 4, 22, 1, D.mix(b, '#ffffff', 0.3)); rect(g, 2, 28, 28, 3, D.mix(b, '#000000', 0.25));
    if (v & 1) { rect(g, 1, 0, 30, 3, D.mix(b, '#ffffff', 0.2)); }
  } });
  stairPair('dstep', '#a89c84', '#d0c4a8', '#6a604c', ['#b4a890', '#988c74']);
  def('ddabg', { kind: 'decor', seeds: 6, gen: function (g, f, v, s) {
    var rnd = D.rng(1600 + s);
    rect(g, 0, 0, 32, 32, '#9a8a6a'); noise(g, rnd, ['#928264', '#a49474', '#8a7a5c'], 40, 0, 0, 32, 32, 2);
    if (s === 1 || s === 4) { rect(g, 5, 5, 22, 20, '#2a2a30'); rect(g, 7, 7, 18, 16, s === 1 ? '#ffd27a' : '#3a4a6a'); for (var x = 9; x < 25; x += 4) rect(g, x, 7, 1, 16, '#2a2a30'); rect(g, 7, 14, 18, 1, '#2a2a30'); }
    if (s === 2) { rect(g, 6, 8, 20, 12, '#e8e8e0'); rect(g, 6, 8, 20, 2, '#c8c8c0'); for (var x2 = 8; x2 < 24; x2 += 2) rect(g, x2, 12, 1, 6, '#9a9a94'); rect(g, 10, 20, 2, 6, '#6a6a70'); }
    if (s === 3) { rect(g, 14, 0, 4, 32, '#6a6058'); rect(g, 14, 0, 1, 32, '#8a8078'); }
  } });
  def('clothes', { kind: 'decor', over: true, seeds: 2, gen: function (g, f, v, s) {
    for (var x = 0; x < 32; x++) rect(g, x, 6 + Math.round(Math.sin(x / 31 * Math.PI) * 2), 1, 1, '#d0d0d0');
    var cs = s ? ['#e83a6a', '#ffd23f', '#2a8ae0'] : ['#3ab04a', '#ffffff', '#c86a2a'];
    rect(g, 2, 8, 8, 12, cs[0]); rect(g, 2, 8, 8, 2, D.mix(cs[0], '#000000', 0.2));
    poly(g, [[12, 8], [20, 8], [21, 12], [19, 12], [19, 20], [13, 20], [13, 12], [11, 12]], cs[1]);
    rect(g, 23, 8, 6, 18, cs[2]); rect(g, 23, 8, 6, 1, '#ffffff');
  } });
  def('dish', { kind: 'decor', over: true, gen: function (g) {
    ell(g, 14, 14, 10, 11, '#e8e8e8'); ell(g, 15, 14, 8, 9, '#c8c8c8'); limb(g, [14, 14], [24, 10], 1.5, 1.5, '#5a5a60', false); ell(g, 24, 10, 2, 2, '#3a3a40');
    rect(g, 12, 24, 3, 8, '#5a5a60'); rect(g, 8, 30, 12, 2, '#5a5a60');
  } });

  // ================= L6: THE RIDGE + MALCHA MAHAL =================
  def('ruin', { kind: 'solid', seeds: 4, gen: function (g, f, v, s) {
    var rnd = D.rng(1700 + s * 9);
    rubble(g, rnd, ['#6e6c66', '#7a7872', '#62605a', '#84827a'], '#3a3834', 6);
    if (v & 1) { for (var x = 0; x < 32; x++) { var h = 2 + Math.floor(rnd() * 4); rect(g, x, 0, 1, h, rnd() < 0.5 ? '#4a7a3a' : '#5a8a46'); } noise(g, rnd, ['#6a9a52'], 6, 0, 0, 32, 3); }
    if (s === 2) { RG.limb(g, [4, 28], [12, 18], 1, 1, '#3a5a2a', false); ell(g, 12, 18, 2, 1.5, '#4a7a3a'); }
  } });
  stairPair('rstep', '#72706a', '#a8a69e', '#3e3c38', ['#82807a', '#5e5c56']);
  def('leaves', { kind: 'oneway', seeds: 3, gen: function (g, f, v, s) {
    var rnd = D.rng(1750 + s);
    for (var i = 0; i < 22; i++) { var x = rnd() * 32, y = 2 + rnd() * 9; ell(g, x, y, 3 + rnd() * 3, 2.5 + rnd() * 2, ['#1e4a24', '#2a5a2a', '#244e26'][i % 3]); }
    for (var j = 0; j < 10; j++) rect(g, Math.floor(rnd() * 32), Math.floor(rnd() * 8), 2, 1, '#4a8a3e');
    rect(g, 0, 0, 32, 1, 'rgba(120,180,90,0.5)');
  } });
  def('ruinbg', { kind: 'decor', seeds: 4, gen: function (g, f, v, s) { rubble(g, D.rng(1800 + s), ['#3e3c3a', '#46443e', '#383632'], '#24221e', 6); } });
  def('rarch', { kind: 'decor', over: true, gen: function (g) {
    rect(g, 3, 0, 26, 32, '#5e5c56'); rect(g, 7, 10, 18, 22, '#0c0e14'); poly(g, [[7, 11], [16, 1], [25, 11]], '#0c0e14');
    poly(g, [[5, 11], [16, -1], [27, 11], [25, 11], [16, 2], [7, 11]], '#7a7872');
  } });
  def('trunk', { kind: 'decor', over: true, seeds: 2, gen: function (g, f, v, s) {
    var x0 = s ? 14 : 12; for (var y = 0; y < 32; y++) { var w = 7 + Math.round(Math.sin(y / 5 + s) * 1.5); rect(g, x0 + Math.round(Math.sin(y / 7) * 2), y, w, 1, '#4a3424'); rect(g, x0 + Math.round(Math.sin(y / 7) * 2), y, 2, 1, '#6a4a32'); }
  } });
  // (Two stone graves stood in the lodge's rooms until pass 10. They belonged to the Mehrauli idea, not to a hunting lodge.)

  // ================= L7: GHAZIPUR LANDFILL + YAMUNA =================
  var TRASH = ['#5a5048', '#4e463e', '#665a50'], BITS = ['#3a7ad8', '#e85a9a', '#f0f0f0', '#3ab04a', '#e8c040', '#c83a2a', '#8a6a4a', '#2a2a2a'];
  def('trash', { kind: 'solid', seeds: 4, gen: function (g, f, v, s) {
    var rnd = D.rng(1900 + s * 13);
    rect(g, 0, 0, 32, 32, TRASH[s % 3]); noise(g, rnd, TRASH, 60, 0, 0, 32, 32, 2); noise(g, rnd, BITS, 10, 0, 0, 32, 32, 2);
    for (var i = 0; i < 3; i++) { var x = Math.floor(rnd() * 26), y = Math.floor(rnd() * 26); rect(g, x, y, 5, 3, BITS[Math.floor(rnd() * 6)]); }
    if (v & 1) { g.clearRect(0, 0, 32, 3); for (var x2 = 0; x2 < 32; x2 += 3) rect(g, x2, Math.floor(rnd() * 3), 3, 3, rnd() < 0.5 ? TRASH[0] : BITS[Math.floor(rnd() * BITS.length)]); rect(g, 6, 0, 2, 4, '#e8e8e8'); rect(g, 20, 0, 4, 2, '#3a7ad8'); }
  } });
  ['R', 'L'].forEach(function (dir) {
    def('trash' + dir, { kind: 'stairs', profile: T.PROFILE[dir], seeds: 2, gen: function (g, f, v, s) {
      var rnd = D.rng(1950 + s), prof = T.PROFILE[dir];
      for (var x = 0; x < 32; x++) { var top = prof[x]; rect(g, x, top, 1, 32 - top, TRASH[(x >> 3) % 3]); }
      noise(g, rnd, TRASH, 40, 0, 0, 32, 32, 2); noise(g, rnd, BITS, 12, 0, 0, 32, 32, 2);
      for (var x2 = 0; x2 < 32; x2++) for (var y = 0; y < prof[x2]; y++) g.clearRect(x2, y, 1, 1);
      for (var k = 0; k < 4; k++) { var xx = dir === 'R' ? k * 8 : 31 - k * 8 - 7; rect(g, xx, prof[xx], 8, 1, '#7a6e62'); }
    } });
  });
  def('foam', { kind: 'hazard', frames: 4, hit: [0, 10, 32, 22], gen: function (g, f, v) { water(g, f, v, '#14120e', true); } });
  def('fire', { kind: 'hazard', frames: 4, hit: [7, 12, 18, 20], gen: function (g, f) {
    var rnd = D.rng(2000 + f);
    for (var i = 0; i < 7; i++) { var x = 6 + i * 3 + Math.floor(rnd() * 2), h = 10 + Math.floor(rnd() * 14) - (i === 0 || i === 6 ? 6 : 0); poly(g, [[x - 3, 32], [x + 1, 32 - h], [x + 4, 32]], '#e8501a'); }
    for (var j = 0; j < 5; j++) { var x2 = 9 + j * 3 + Math.floor(rnd() * 2), h2 = 6 + Math.floor(rnd() * 9); poly(g, [[x2 - 2, 32], [x2, 32 - h2], [x2 + 2, 32]], '#ffc040'); }
    rect(g, 8, 29, 16, 3, '#3a2a20'); rect(g, 12 + (f % 3), 30 - f * 2, 1, 1, '#ffe8a0');
  } });
  def('ghat', { kind: 'solid', seeds: 2, gen: function (g, f, v, s) {
    var rnd = D.rng(2050 + s);
    rect(g, 0, 0, 32, 32, '#9a8c72'); noise(g, rnd, ['#8e8068', '#a8987c', '#867860'], 40, 0, 0, 32, 32, 2);
    rect(g, 0, 15, 32, 1, '#6a5e4a'); rect(g, s ? 8 : 20, 0, 1, 15, '#6a5e4a'); rect(g, s ? 24 : 4, 16, 1, 16, '#6a5e4a');
    if (v & 1) { rect(g, 0, 0, 32, 3, '#c0b292'); rect(g, 0, 3, 32, 1, '#5a4e3a'); }
  } });
  def('pipe', { kind: 'solid', seeds: 1, gen: function (g, f, v) {
    rect(g, 0, 0, 32, 32, '#7a7a76'); rect(g, 0, 0, 32, 4, '#9a9a94'); rect(g, 0, 26, 32, 6, '#5a5a56');
    for (var x = 0; x < 32; x += 16) rect(g, x, 0, 2, 32, '#5a5a56');
    noise(g, D.rng(2080), ['#6a6a66', '#8a8a84', '#5a6a4a'], 30, 0, 0, 32, 32, 2);
  } });

  // ================= L8: INDIA GATE + KARTAVYA PATH =================
  def('kpath', { kind: 'solid', seeds: 3, gen: function (g, f, v, s) {
    var rnd = D.rng(2100 + s);
    rect(g, 0, 0, 32, 32, '#a4584a'); noise(g, rnd, ['#9a4e40', '#ae6252', '#944a3c'], 50, 0, 0, 32, 32, 2);
    for (var y = 0; y < 32; y += 16) { rect(g, 0, y, 32, 1, '#6a2e24'); rect(g, (y / 16) % 2 ? 0 : 16, y, 1, 16, '#6a2e24'); }
    if (v & 1) { rect(g, 0, 0, 32, 4, '#c87a64'); rect(g, 0, 0, 32, 1, '#e8a088'); rect(g, 0, 4, 32, 1, '#5a2018'); }
  } });
  def('lawn', { kind: 'solid', seeds: 3, gen: function (g, f, v, s) {
    var rnd = D.rng(2150 + s);
    rect(g, 0, 0, 32, 32, '#5a4030'); noise(g, rnd, ['#4e3628', '#664a38'], 40, 0, 0, 32, 32, 2);
    if (v & 1) { rect(g, 0, 0, 32, 8, '#3a8a3a'); for (var x = 0; x < 32; x++) rect(g, x, 8, 1, 1 + Math.floor(rnd() * 3), '#3a8a3a'); noise(g, rnd, ['#4aa04a', '#2e7a30'], 24, 0, 0, 32, 8); rect(g, 0, 0, 32, 1, '#6ac05a'); }
  } });
  def('igstone', { kind: 'solid', seeds: 3, gen: function (g, f, v, s) {
    var rnd = D.rng(2200 + s);
    rect(g, 0, 0, 32, 32, '#c4a676'); noise(g, rnd, ['#b89a6a', '#ceb084', '#ae9062'], 50, 0, 0, 32, 32, 2);
    for (var y = 0; y < 32; y += 8) { rect(g, 0, y, 32, 1, '#8a7048'); rect(g, (y / 8) % 2 ? 4 : 20, y, 1, 8, '#8a7048'); }
    if (v & 1) { rect(g, 0, 0, 32, 4, '#e0c89a'); rect(g, 0, 4, 32, 1, '#7a6040'); }
  } });
  def('lamp', { kind: 'decor', over: true, frames: 2, gen: function (g, f) {
    rect(g, 15, 10, 2, 22, '#2a2a30'); rect(g, 13, 28, 6, 4, '#2a2a30'); rect(g, 10, 9, 12, 2, '#2a2a30');
    ell(g, 16, 6, 9 + f, 9 + f, 'rgba(255,220,140,0.15)'); ell(g, 16, 6, 4, 4, '#ffe8a0'); ell(g, 16, 6, 2.5, 2.5, '#ffffff'); rect(g, 12, 2, 8, 1, '#2a2a30');
  } });
  def('hedge', { kind: 'decor', over: true, gen: function (g) {
    var rnd = D.rng(2250); for (var i = 0; i < 14; i++) ell(g, 2 + rnd() * 28, 22 + rnd() * 6, 4 + rnd() * 2, 3 + rnd() * 2, ['#1e5a24', '#2a6a2a', '#245e26'][i % 3]);
    rect(g, 0, 30, 32, 2, '#1a4a1e');
  } });

  // ======================= BACKDROPS =======================
  function skyGrad(g, w, h, stops) {
    for (var y = 0; y < h; y++) {
      var t = y / Math.max(1, h - 1), i = 0; while (i < stops.length - 2 && t > stops[i + 1][0]) i++;
      var a = stops[i], b = stops[i + 1]; rect(g, 0, y, w, 1, D.mix(a[1], b[1], Math.max(0, Math.min(1, (t - a[0]) / Math.max(0.0001, b[0] - a[0])))));
    }
  }
  function stars(g, rnd, w, h, n) { for (var i = 0; i < n; i++) rect(g, Math.floor(rnd() * w), Math.floor(rnd() * h), 1, 1, ['#3a3560', '#5a5590', '#8a86b8'][i % 3]); }
  function towers(g, rnd, w, h, base, col, lit, minH, maxH, gap) {
    var x = Math.floor(rnd() * 20) - 10;
    while (x < w) {
      var bw = 26 + Math.floor(rnd() * 40), bh = minH + Math.floor(rnd() * (maxH - minH));
      rect(g, x, base - bh, bw, bh, col);
      if (rnd() < 0.3) rect(g, x + bw / 2 - 1, base - bh - 10, 2, 10, col);
      for (var wy = base - bh + 6; wy < base - 6; wy += 8) for (var wx = x + 4; wx < x + bw - 4; wx += 7) if (rnd() < lit) rect(g, wx, wy, 3, 4, rnd() < 0.7 ? '#e8c070' : '#a8c8e8');
      x += bw + (gap || 0) + Math.floor(rnd() * 8);
    }
  }
  function haze(g, w, h, y0, col, a) { for (var y = y0; y < h; y++) { g.fillStyle = col; g.globalAlpha = a * (y - y0) / (h - y0); g.fillRect(0, y, w, 1); } g.globalAlpha = 1; }
  function moon(g, x, y, r, c1, c2) { ell(g, x, y, r + 8, r + 8, 'rgba(255,240,200,0.06)'); ell(g, x, y, r, r, c1); ell(g, x + r * 0.3, y, r * 0.8, r * 0.9, c2); }

  T.bg.cp = function (w, h) {
    var c = D.makeCanvas(w, h), g = D.ctx(c), rnd = D.rng(301);
    skyGrad(g, w, h, [[0, '#0a0a22'], [0.55, '#23204a'], [1, '#5a3a58']]); stars(g, rnd, w, h * 0.5, w / 5);
    moon(g, Math.min(w - 90, 480), 60, 16, '#f1e2b8', '#e2d0a0');
    towers(g, rnd, w, h, h - 40, '#1a1836', 0.3, 60, 170, 4);
    // the giant tricolour of Central Park
    var fx = Math.round(w * 0.42), fy = h - 260;
    rect(g, fx, fy, 3, 260, '#6a6a7a');
    for (var r = 0; r < 3; r++) for (var x = 0; x < 78; x++) { var wv = Math.round(Math.sin(x / 9) * 2); rect(g, fx + 3 + x, fy + 4 + r * 16 + wv, 1, 16, ['#ff9933', '#f2f2f2', '#138808'][r]); }
    ell(g, fx + 42, fy + 28 + Math.round(Math.sin(39 / 9) * 2), 6, 6, '#000080'); ell(g, fx + 42, fy + 28 + Math.round(Math.sin(39 / 9) * 2), 4, 4, '#f2f2f2');
    // CP's white colonnaded circle
    var cy = h - 70; rect(g, 0, cy, w, 70, '#d8d4ca');
    for (var x2 = 0; x2 < w; x2 += 20) { rect(g, x2 + 4, cy + 14, 8, 44, '#f2eee6'); rect(g, x2 + 4, cy + 14, 2, 44, '#ffffff'); rect(g, x2 + 12, cy + 14, 8, 44, '#3a3a50'); }
    rect(g, 0, cy, w, 12, '#ece8de'); rect(g, 0, cy + 10, w, 2, '#a8a294'); rect(g, 0, cy + 58, w, 12, '#bcb6a8');
    for (var s = 0; s < w; s += 140) { rect(g, s + 30, cy + 22, 40, 8, '#2a2a3a'); D.text(g, ['BLOCK A', 'REGAL', 'PLAZA', 'ODEON'][(s / 140) % 4], s + 50, cy + 23, '#ffd88a', { align: 'center' }); }
    haze(g, w, h, h * 0.4, '#3a2a40', 0.25);
    return c;
  };
  T.bg.baoli = function (w, h) {
    var c = D.makeCanvas(w, h), g = D.ctx(c), rnd = D.rng(302);
    skyGrad(g, w, h, [[0, '#1a1a3a'], [0.4, '#4a3a6a'], [0.75, '#c86a5a'], [1, '#f0a868']]);
    towers(g, rnd, w, h, h - 10, '#2a2240', 0.25, 120, 240, 12);
    towers(g, rnd, w, h, h, '#3a2a48', 0.15, 50, 120, 0);
    for (var i = 0; i < 26; i++) { var bx = rnd() * w, by = 40 + rnd() * 120; rect(g, Math.floor(bx), Math.floor(by), 3, 1, '#2a2030'); rect(g, Math.floor(bx) + 1, Math.floor(by) - 1, 1, 1, '#2a2030'); }
    return c;
  };
  T.bg.lodhi = function (w, h) {
    var c = D.makeCanvas(w, h), g = D.ctx(c), rnd = D.rng(303);
    skyGrad(g, w, h, [[0, '#060814'], [0.5, '#142040'], [1, '#2a3a50']]); stars(g, rnd, w, h * 0.55, w / 4);
    moon(g, 120, 70, 22, '#f4ecd0', '#e4dcc0');
    // Bara Gumbad dome + mosque silhouettes
    for (var k = 0; k < Math.ceil(w / 420); k++) {
      var bx = 260 + k * 420, by = h - 60;
      rect(g, bx - 70, by - 110, 140, 110, '#18202e'); ell(g, bx, by - 112, 52, 48, '#18202e'); rect(g, bx - 3, by - 176, 6, 20, '#18202e');
      for (var q = -1; q <= 1; q += 2) { ell(g, bx + q * 58, by - 118, 10, 10, '#18202e'); rect(g, bx + q * 58 - 8, by - 118, 16, 10, '#18202e'); }
      for (var a = -2; a <= 2; a++) { rect(g, bx + a * 26 - 7, by - 70, 14, 40, '#0e141e'); ell(g, bx + a * 26, by - 70, 7, 7, '#0e141e'); }
    }
    // palms and lawns
    for (var t = 0; t < w; t += 70 + Math.floor(rnd() * 60)) { var th = 80 + rnd() * 50; rect(g, t, h - 40 - th, 3, th, '#0c1410'); for (var f = 0; f < 6; f++) limb(g, [t + 1, h - 40 - th], [t + 1 + Math.cos(f * 1.05) * 26, h - 40 - th + Math.sin(f * 1.05) * 12 + 6], 3, 1, '#0c1a12', false); }
    rect(g, 0, h - 40, w, 40, '#0a1610');
    return c;
  };
  T.bg.dwarka = function (w, h) {
    var c = D.makeCanvas(w, h), g = D.ctx(c), rnd = D.rng(304);
    skyGrad(g, w, h, [[0, '#3a2a5a'], [0.45, '#c8604a'], [0.7, '#f0a050'], [1, '#f8d090']]);
    ell(g, w * 0.7, h * 0.62, 30, 30, '#ffe0a0');
    // rows of DDA blocks
    var x = 0; while (x < w) { var bw = 70 + Math.floor(rnd() * 40), bh = 70 + Math.floor(rnd() * 70); rect(g, x, h - 60 - bh, bw, bh, '#8a5a5a'); for (var wy = h - 60 - bh + 8; wy < h - 64; wy += 12) for (var wx = x + 6; wx < x + bw - 6; wx += 12) rect(g, wx, wy, 6, 6, rnd() < 0.4 ? '#ffd890' : '#6a4048'); rect(g, x + 10, h - 60 - bh - 8, 14, 8, '#2a2028'); x += bw + 6; }
    // Blue Line metro viaduct with a train
    var vy = h - 90; rect(g, 0, vy, w, 10, '#c8b8b0'); rect(g, 0, vy + 10, w, 3, '#8a7a78'); for (var p = 20; p < w; p += 90) rect(g, p, vy + 13, 12, 77, '#b0a098');
    rect(g, 0, h - 60, w, 60, '#5a3a42');
    haze(g, w, h, h * 0.3, '#c87a5a', 0.3);
    return c;
  };
  // Level 6: the Central Ridge at night, around Malcha Mahal. (Until pass 10 this painted the Qutub Minar: the level
  // was titled Mehrauli, which is nine kilometres south of the lodge. What does stand next to it is the Delhi Earth
  // Station, so a dish looks over the trees now.)
  T.bg.ridge = function (w, h) {
    var c = D.makeCanvas(w, h), g = D.ctx(c), rnd = D.rng(305);
    skyGrad(g, w, h, [[0, '#04060e'], [0.6, '#101c2a'], [1, '#1a2a2a']]); stars(g, rnd, w, h * 0.6, w / 3);
    moon(g, w - 120, 64, 18, '#e8f0d8', '#d8e0c8');
    // the earth station's dish: a pedestal, the bowl tilted to the sky, the feed on its three struts, a red lamp
    var qx = Math.round(w * 0.35), qb = h - 50, col = '#1c2230', dy = qb - 150, tilt = -0.5, pts = [];
    poly(g, [[qx - 9, qb], [qx - 5, dy + 6], [qx + 5, dy + 6], [qx + 9, qb]], col); rect(g, qx - 14, qb - 46, 28, 5, col);
    for (var a = 0; a < 24; a++) { var ex = Math.cos(a / 24 * Math.PI * 2) * 44, ey = Math.sin(a / 24 * Math.PI * 2) * 15; pts.push([qx + ex * Math.cos(tilt) - ey * Math.sin(tilt), dy + ex * Math.sin(tilt) + ey * Math.cos(tilt)]); }
    poly(g, pts, col);
    poly(g, pts.map(function (q) { return [qx + (q[0] - qx) * 0.86 - 3, dy + (q[1] - dy) * 0.7 - 3]; }), '#262e40');
    var fx = qx - 30, fy = dy - 52;
    [[-36, 12], [30, -24], [6, 10]].forEach(function (o) { limb(g, [qx + o[0], dy + o[1]], [fx, fy], 2, 1, col, false); });
    rect(g, fx - 4, fy - 4, 8, 8, col); rect(g, fx - 1, fy - 7, 2, 2, '#e0321e'); ell(g, fx, fy - 6, 6, 6, 'rgba(224,50,30,0.14)');
    // forest of the Ridge
    for (var t = -20; t < w; t += 14 + Math.floor(rnd() * 16)) { var th = 50 + rnd() * 60; ell(g, t, h - 40 - th, 18 + rnd() * 12, 16 + rnd() * 10, '#0c1614'); rect(g, t - 1, h - 40 - th, 3, th, '#0a1210'); }
    rect(g, 0, h - 42, w, 42, '#08100e');
    for (var ff = 0; ff < 30; ff++) rect(g, Math.floor(rnd() * w), h - 30 - Math.floor(rnd() * 120), 1, 1, '#d8f070');
    return c;
  };
  T.bg.yamuna = function (w, h) {
    var c = D.makeCanvas(w, h), g = D.ctx(c), rnd = D.rng(306);
    skyGrad(g, w, h, [[0, '#4a3a3a'], [0.4, '#a86a4a'], [0.75, '#d89a5a'], [1, '#c8a070']]);
    ell(g, w * 0.25, h * 0.35, 24, 24, '#f0c890');
    // the landfill mountain
    poly(g, [[w * 0.45, h], [w * 0.58, h - 190], [w * 0.64, h - 210], [w * 0.72, h - 180], [w * 0.9, h]], '#5a4a40');
    for (var b = 0; b < 40; b++) rect(g, Math.floor(w * 0.5 + rnd() * w * 0.35), Math.floor(h - 20 - rnd() * 170), 2, 2, ['#3a7ad8', '#e85a9a', '#f0f0f0'][b % 3]);
    // black kites circling
    for (var k = 0; k < 12; k++) { var kx = w * 0.5 + rnd() * w * 0.3, ky = h - 260 + rnd() * 80; limb(g, [kx - 6, ky], [kx, ky + 2], 1, 1, '#2a2020', false); limb(g, [kx, ky + 2], [kx + 6, ky], 1, 1, '#2a2020', false); }
    // Signature Bridge pylon
    var px = Math.round(w * 0.15), pb = h - 40;
    poly(g, [[px - 6, pb], [px + 30, pb - 230], [px + 38, pb - 228], [px + 6, pb]], '#d8d0c8'); poly(g, [[px + 40, pb], [px + 30, pb - 230], [px + 38, pb - 228], [px + 52, pb]], '#c8c0b8');
    for (var cb = 0; cb < 9; cb++) { limb(g, [px + 33, pb - 220 + cb * 10], [px - 80 + cb * 4, pb - 30], 1, 1, 'rgba(240,240,240,0.6)', false); limb(g, [px + 35, pb - 220 + cb * 10], [px + 160 - cb * 8, pb - 30], 1, 1, 'rgba(240,240,240,0.6)', false); }
    rect(g, 0, pb - 32, w, 6, '#9a9088');
    // power plant chimneys
    for (var ch = 0; ch < 3; ch++) { var cx = w * 0.88 + ch * 22; rect(g, cx, h - 160, 12, 160, '#4a3e3a'); rect(g, cx, h - 150, 12, 6, '#c83a2a'); ell(g, cx + 6, h - 172, 14, 10, 'rgba(90,80,80,0.6)'); }
    rect(g, 0, h - 26, w, 26, '#3a3430');
    haze(g, w, h, 0, '#8a6a5a', 0.45);
    return c;
  };
  T.bg.indiagate = function (w, h) {
    var c = D.makeCanvas(w, h), g = D.ctx(c), rnd = D.rng(307);
    skyGrad(g, w, h, [[0, '#2a1e2e'], [0.5, '#6a4a4a'], [1, '#a87a5a']]);
    stars(g, rnd, w, h * 0.3, w / 12);
    // India Gate
    var ix = Math.round(w * 0.6), ib = h - 40;
    rect(g, ix - 90, ib - 230, 180, 230, '#5a4038'); rect(g, ix - 34, ib - 150, 68, 150, '#2a1a1a'); ell(g, ix, ib - 150, 34, 34, '#2a1a1a');
    rect(g, ix - 100, ib - 250, 200, 24, '#664a40'); rect(g, ix - 76, ib - 278, 152, 28, '#5a4038'); rect(g, ix - 52, ib - 300, 104, 22, '#664a40'); ell(g, ix, ib - 304, 36, 12, '#5a4038');
    D.text(g, 'INDIA', ix, ib - 240, '#8a6a58', { align: 'center', scale: 2 });
    for (var a = -1; a <= 1; a += 2) { rect(g, ix + a * 64 - 12, ib - 120, 24, 120, '#4a3430'); ell(g, ix + a * 64, ib - 120, 12, 12, '#4a3430'); }
    // the canopy (chhatri)
    var cx = Math.round(w * 0.86); rect(g, cx - 26, ib - 70, 52, 70, '#5a4038'); rect(g, cx - 20, ib - 64, 40, 64, '#2a1a1a'); rect(g, cx - 32, ib - 78, 64, 10, '#664a40'); ell(g, cx, ib - 84, 20, 12, '#5a4038');
    // Kartavya Path lamps
    for (var l = 20; l < w; l += 60) { rect(g, l, ib - 46, 2, 46, '#2a2028'); ell(g, l + 1, ib - 48, 4, 4, '#ffd890'); ell(g, l + 1, ib - 48, 10, 10, 'rgba(255,216,144,0.12)'); }
    rect(g, 0, ib, w, 40, '#3a2a2a');
    haze(g, w, h, 0, '#7a5a50', 0.35);
    return c;
  };
})(DDD);
