/* ===== Dangerous Delhi Dave v2 — scenery: large painted set pieces =====
   A level lists them as [name, x, y]: the piece's bottom-left corner in pixels. Each is painted once at full size.
   They are pictures, never obstacles: 'front' pieces go over the level's tiles (a banister on a flight of stairs),
   the rest go on the wall behind. Nothing here is brighter or sharper than the things Dave has to deal with. */
(function (D) {
  'use strict';
  var T = D.T2, RG = D.RIG, poly = RG.poly, ell = RG.ell, limb = RG.limb, rect = T.rect;
  var SC = T.SC = {}, cache = {};
  function sc(name, w, h, paint, o) { o = o || {}; o.w = w; o.h = h; o.paint = paint; SC[name] = o; }
  T.scenery = function (name) {
    var d = SC[name]; if (!d) return null;
    if (!cache[name]) { var c = D.makeCanvas(d.w, d.h); d.paint(D.ctx(c), d.w, d.h); cache[name] = c; }
    return cache[name];
  };
  function mirror(src) { return function (g, w) { g.drawImage(D.flipH(T.scenery(src)), 0, 0); }; }
  function veil(g, x, y, w, h, a0, a1, col) {            // a wash of shade, a0 at the top to a1 at the bottom, in bands
    for (var k = 0; k < h; k += 4) { var a = a0 + (a1 - a0) * (k / h); if (a > 0.004) rect(g, x, y + k, w, Math.min(4, h - k), 'rgba(' + (col || '10,10,24') + ',' + a.toFixed(3) + ')'); }
  }
  function cut(g, fn) { g.save(); g.globalCompositeOperation = 'destination-out'; fn(); g.restore(); }

  // =====================================================================================================
  // INSIDE THE HAVELI
  // =====================================================================================================
  var ST = { hi: '#a59886', lt: '#8c7f70', md: '#70655a', dk: '#52493f', sh: '#362f2b' };      // stone indoors

  // A column the height of a storey: a base, a fluted shaft, a bell capital and the two brackets that carry the floor.
  sc('column', 40, 128, function (g) {
    poly(g, [[0, 0], [14, 0], [14, 16], [10, 16], [9, 11], [5, 7], [0, 5]], ST.md); poly(g, [[0, 0], [14, 0], [14, 2], [0, 2]], ST.lt);          // brackets
    poly(g, [[40, 0], [26, 0], [26, 16], [30, 16], [31, 11], [35, 7], [40, 5]], ST.dk); poly(g, [[40, 0], [26, 0], [26, 2], [40, 2]], ST.md);
    rect(g, 3, 3, 2, 2, ST.sh); rect(g, 35, 3, 2, 2, ST.sh); rect(g, 8, 8, 2, 2, ST.sh); rect(g, 30, 8, 2, 2, ST.sh);
    rect(g, 8, 0, 24, 7, ST.md); rect(g, 8, 0, 24, 1, ST.hi); rect(g, 8, 6, 24, 1, ST.sh); rect(g, 22, 1, 10, 5, ST.dk);                         // abacus
    poly(g, [[9, 7], [31, 7], [28, 19], [12, 19]], ST.lt); poly(g, [[21, 7], [31, 7], [28, 19], [21, 19]], ST.dk);                               // bell
    for (var x = 12; x < 29; x += 4) rect(g, x, 9, 1, 8, x < 21 ? ST.md : ST.sh);
    rect(g, 10, 19, 20, 4, ST.md); rect(g, 10, 19, 20, 1, ST.hi); rect(g, 10, 22, 20, 1, ST.sh); rect(g, 21, 20, 9, 2, ST.dk);                   // necking
    for (var sx = 12; sx < 28; sx++) {                                                                                                           // shaft, lit from the left
      var t = (sx - 12) / 15, c = t < 0.12 ? ST.md : t < 0.4 ? ST.hi : t < 0.62 ? ST.lt : t < 0.85 ? ST.md : ST.dk;
      rect(g, sx, 23, 1, 87, (sx - 12) % 4 === 3 ? D.mix(c, '#000000', 0.32) : c);
    }
    rect(g, 10, 110, 20, 5, ST.lt); rect(g, 10, 110, 20, 1, ST.hi); rect(g, 10, 114, 20, 1, ST.sh); rect(g, 21, 111, 9, 3, ST.md);               // base
    rect(g, 7, 115, 26, 13, ST.md); rect(g, 7, 115, 26, 1, ST.hi); rect(g, 21, 116, 12, 12, ST.dk); rect(g, 7, 126, 26, 2, ST.sh);
    g.globalCompositeOperation = 'source-atop'; veil(g, 0, 0, 40, 128, 0.42, 0.05); g.globalCompositeOperation = 'source-over';
  });

  // A tall arched window with a stone screen in its lower half, the moon behind it, and the moonlight it lets fall
  // across the wall. 128 wide: the window is at the right, the light falls to the left ('windowR' is the mirror).
  sc('windowL', 128, 128, function (g) {
    poly(g, [[76, 34], [112, 30], [66, 128], [2, 128]], 'rgba(150,178,255,0.055)');                       // moonlight on the wall
    poly(g, [[84, 40], [108, 36], [52, 128], [18, 128]], 'rgba(150,178,255,0.045)');
    [[58, 70], [44, 96], [70, 58], [30, 112], [52, 84]].forEach(function (m, i) { rect(g, m[0], m[1], 1, 1, 'rgba(210,225,255,' + (0.25 + (i % 3) * 0.12) + ')'); });      // dust in it
    var cx = 94, x0 = 76, x1 = 112, spring = 42, bot = 88;
    // a cusped arch: the opening is the wall below the springing plus five lobes set round a half circle
    var lobes = []; for (var a = 0; a < 5; a++) lobes.push([cx + Math.cos(Math.PI - a * Math.PI / 4) * 11, spring - Math.sin(a * Math.PI / 4) * 11]);
    function open(x, y) {
      if (x < x0 || x >= x1 || y >= bot) return false;
      if (y >= spring) return true;
      var dx = x + 0.5 - cx, dy = y + 0.5 - spring; if (dx * dx + dy * dy < 12 * 12) return true;
      for (var i = 0; i < 5; i++) { var lx = x + 0.5 - lobes[i][0], ly = y + 0.5 - lobes[i][1]; if (lx * lx + ly * ly < 7.2 * 7.2) return true; }
      return false;
    }
    rect(g, x0 - 7, 12, x1 - x0 + 14, bot - 12 + 4, ST.md); rect(g, x0 - 7, 12, x1 - x0 + 14, 1, ST.hi); rect(g, x0 - 7, 12, 1, bot - 8, ST.lt); rect(g, x1 + 5, 13, 2, bot - 9, ST.sh);   // the surround
    rect(g, x0 - 4, 15, x1 - x0 + 8, 1, ST.dk); rect(g, x0 - 4, 15, 1, bot - 15, ST.dk); rect(g, x1 + 3, 15, 1, bot - 15, ST.dk);
    for (var y = 18; y < bot; y++) for (var x = x0; x < x1; x++) {                                        // the sky in the opening
      if (!open(x, y)) continue;
      rect(g, x, y, 1, 1, !open(x, y - 1) || !open(x - 1, y) ? ST.sh : D.mix('#1a2858', '#5878b8', Math.min(1, (y - 22) / (bot - 22) * 1.15)));
    }
    ell(g, 100, 40, 6, 6, '#dfe8ff'); ell(g, 102, 39, 5, 5.5, '#b9c9f2'); rect(g, 97, 37, 2, 2, '#ffffff');                                     // the moon
    [[81, 50], [88, 34], [106, 54], [84, 60]].forEach(function (s2) { rect(g, s2[0], s2[1], 1, 1, '#cfdcff'); });
    for (var jy = 62; jy < bot; jy++) for (var jx = x0; jx < x1; jx++) {                                  // the screen: stone, pierced
      var hole = ((jx - x0) % 6 < 3) && ((jy - 62) % 6 < 3) && !(((jx - x0) % 6 === 0 || (jx - x0) % 6 === 2) && ((jy - 62) % 6 === 0 || (jy - 62) % 6 === 2));
      if (!hole) rect(g, jx, jy, 1, 1, ((jx - x0) % 6 === 3 || (jy - 62) % 6 === 3) ? ST.lt : ST.md);
    }
    rect(g, x0, 61, x1 - x0, 2, ST.lt); rect(g, x0, 61, x1 - x0, 1, ST.hi);
    rect(g, x0 - 10, bot, x1 - x0 + 20, 5, ST.lt); rect(g, x0 - 10, bot, x1 - x0 + 20, 1, ST.hi); rect(g, x0 - 10, bot + 4, x1 - x0 + 20, 1, ST.sh);   // the sill
    rect(g, x0 - 7, bot + 5, x1 - x0 + 14, 3, 'rgba(8,8,20,0.4)');
    g.globalCompositeOperation = 'source-atop'; veil(g, 60, 0, 68, 60, 0.22, 0); g.globalCompositeOperation = 'source-over';
  }, { lights: [[94, 54, [120, 150, 235], 58, 0]] });
  sc('windowR', 128, 128, mirror('windowL'), { lights: [[34, 54, [120, 150, 235], 58, 0]] });

  // One faded wall painting: an elephant and its people in procession, in a border. Much of it has flaked away.
  sc('fresco', 124, 62, function (g, w, h) {
    var gr = '#565266', ink = '#3a3648', och = '#8a7748', red = '#7c4640', grn = '#4a6052', gy = '#77738a', cream = '#8e8878';
    rect(g, 0, 0, w, h, och); rect(g, 1, 1, w - 2, h - 2, ink); rect(g, 3, 3, w - 6, h - 6, och); rect(g, 4, 4, w - 8, h - 8, gr);
    for (var bx = 6; bx < w - 6; bx += 6) { rect(g, bx, 1, 2, 2, och); rect(g, bx, h - 3, 2, 2, och); }
    rect(g, 4, 49, w - 8, 9, '#4e4a5c'); rect(g, 4, 49, w - 8, 1, ink);                                    // the ground they walk on
    ell(g, 102, 15, 6, 6, '#8f8358');                                                                    // a sun
    [[14, 48], [108, 48]].forEach(function (p) {                                                         // two palms
      limb(g, [p[0], p[1]], [p[0] + 2, p[1] - 26], 2, 2, '#5e5446', false);
      for (var a = 0; a < 6; a++) limb(g, [p[0] + 2, p[1] - 26], [p[0] + 2 + Math.cos(a * 1.05 - 0.3) * 10, p[1] - 26 + Math.sin(a * 1.05 - 0.3) * 5 - 3], 2, 1, grn, false);
    });
    // the elephant, walking left
    ell(g, 64, 32, 19, 12, gy); ell(g, 44, 28, 9, 9, gy); rect(g, 50, 38, 6, 12, gy); rect(g, 60, 40, 6, 10, gy); rect(g, 70, 40, 6, 10, gy); rect(g, 77, 37, 6, 13, gy);
    limb(g, [38, 30], [35, 42], 5, 3, gy, false); limb(g, [35, 42], [38, 47], 3, 2, gy, false);            // trunk
    ell(g, 49, 29, 5, 7, '#676379'); rect(g, 40, 26, 2, 2, ink); limb(g, [40, 34], [36, 37], 2, 1, cream, false);   // ear, eye, tusk
    limb(g, [83, 30], [86, 41], 1, 1, gy, false);
    rect(g, 54, 24, 22, 17, red); rect(g, 54, 24, 22, 2, och); rect(g, 54, 39, 22, 2, och); for (var q = 57; q < 76; q += 5) rect(g, q, 31, 2, 2, och);   // the cloth on its back
    rect(g, 56, 11, 18, 13, och); rect(g, 58, 13, 14, 9, ink); ell(g, 65, 11, 9, 4, red); rect(g, 64, 4, 2, 4, och);                              // the howdah
    ell(g, 65, 17, 2.5, 2.5, '#8a6a58'); rect(g, 62, 19, 6, 4, cream);                                                                           // and who rides in it
    ell(g, 46, 17, 2, 2, '#8a6a58'); rect(g, 44, 19, 5, 4, cream); limb(g, [48, 20], [40, 12], 1, 1, ink, false);                                // the mahout and his goad
    [[24, 0], [94, 1]].forEach(function (p, i) {                                                                                                // two attendants with flags
      ell(g, p[0], 34, 2.5, 2.5, '#8a6a58'); rect(g, p[0] - 3, 36, 6, 9, i ? grn : cream); rect(g, p[0] - 2, 45, 2, 5, ink); rect(g, p[0] + 1, 45, 2, 5, ink);
      limb(g, [p[0] + 3, 40], [p[0] + 5, 16], 1, 1, ink, false); poly(g, [[p[0] + 5, 16], [p[0] + 14, 19], [p[0] + 5, 23]], i ? red : och);
    });
    cut(g, function () {                                                                                 // where the plaster has gone
      var rnd = D.rng(77);
      [[20, 8, 11, 6], [96, 44, 13, 8], [70, 6, 7, 4], [8, 40, 8, 9], [112, 20, 7, 12], [48, 50, 12, 6], [84, 24, 6, 5]].forEach(function (p) {
        for (var i = 0; i < 9; i++) ell(g, p[0] + (rnd() - 0.5) * p[2], p[1] + (rnd() - 0.5) * p[3], 2 + rnd() * p[2] * 0.3, 1.5 + rnd() * p[3] * 0.3, '#000000');
      });
      for (var k = 0; k < 60; k++) rect(g, Math.floor(rnd() * w), Math.floor(rnd() * h), 1 + Math.floor(rnd() * 2), 1, '#000000');
    });
    g.globalCompositeOperation = 'source-atop'; rect(g, 0, 0, w, h, 'rgba(34,40,70,0.30)'); veil(g, 0, 0, w, h, 0.16, 0); g.globalCompositeOperation = 'source-over';
  });

  // The portrait of whoever built the place, in a heavy gilt frame, hung from a nail.
  sc('portrait', 50, 70, function (g) {
    var gh = '#b89a48', gm = '#8a7032', gd = '#4c3c1a';
    limb(g, [25, 1], [9, 10], 1, 1, '#2a2430', false); limb(g, [25, 1], [41, 10], 1, 1, '#2a2430', false); rect(g, 24, 0, 2, 2, '#8a8a96');
    rect(g, 2, 9, 46, 58, gd); rect(g, 3, 10, 44, 56, gm); rect(g, 3, 10, 44, 1, gh); rect(g, 3, 10, 1, 56, gh); rect(g, 6, 13, 38, 50, gd); rect(g, 7, 14, 36, 48, '#1b1820');
    [[3, 10], [44, 10], [3, 63], [44, 63]].forEach(function (c) { rect(g, c[0], c[1], 3, 3, gh); });
    for (var y = 14; y < 62; y++) rect(g, 7, y, 36, 1, D.mix('#262230', '#15121a', (y - 14) / 48));
    poly(g, [[10, 62], [13, 46], [20, 41], [30, 41], [37, 46], [40, 62]], '#3c1a22'); poly(g, [[25, 41], [30, 41], [37, 46], [40, 62], [25, 62]], '#2c1218');   // the coat
    rect(g, 24, 44, 2, 18, '#16080c'); for (var b = 46; b < 62; b += 5) rect(g, 23, b, 1, 1, gh);
    for (var p = 0; p < 7; p++) rect(g, 18 + p * 2, 44 + Math.round(Math.sin(p / 6 * Math.PI) * 4), 1, 1, '#c8c4b8');                                     // pearls
    rect(g, 22, 36, 6, 6, '#70503c');
    ell(g, 25, 31, 6.5, 7.5, '#8a644a'); ell(g, 27.5, 32, 4, 6, '#70503c');                                                                              // the face, half in shade
    ell(g, 25, 23, 8.5, 5.5, '#aaa08c'); ell(g, 22, 22, 5, 3.5, '#c4bba6'); ell(g, 28, 24, 5, 4, '#8a8272'); rect(g, 24, 16, 2, 4, '#8a2a2a'); rect(g, 24, 15, 2, 1, gh);   // the turban and its jewel
    rect(g, 21, 30, 2, 1, '#120c10'); rect(g, 27, 30, 2, 1, '#120c10'); rect(g, 21, 29, 3, 1, '#4a3626'); rect(g, 27, 29, 3, 1, '#4a3626'); rect(g, 22, 30, 1, 1, '#e8e0d0');   // he watches the room
    rect(g, 24, 31, 2, 3, '#70503c');
    poly(g, [[18, 35], [25, 34], [32, 35], [34, 38], [29, 37], [25, 36], [21, 37], [16, 38]], '#c8c0b0');                                                // a great white moustache
    rect(g, 17, 63, 16, 3, gh); rect(g, 18, 64, 14, 1, gd);
    for (var k = 0; k < 4; k++) limb(g, [3, 10], [3 + 4 + k * 4, 10 + 16 - k * 4], 1, 1, 'rgba(215,215,235,0.4)', false);                                 // a cobweb in one corner
    g.globalCompositeOperation = 'source-atop'; veil(g, 0, 0, 50, 70, 0.26, 0.08); g.globalCompositeOperation = 'source-over';
  });

  // A jhoomar, the hall's chandelier: brass, two rings of candles, strings of glass. Half its candles still burn.
  sc('jhoomar', 76, 60, function (g) {
    var bh = '#c8ae5c', bm = '#8e7636', bd = '#4c3e1c', cxm = 38;
    for (var y = 0; y < 14; y += 3) { rect(g, cxm - 1, y, 2, 2, bm); rect(g, cxm - 1, y, 1, 1, bh); }
    ell(g, cxm, 16, 5, 3, bm); rect(g, cxm - 2, 18, 4, 24, bm); rect(g, cxm - 2, 18, 1, 24, bh); ell(g, cxm, 30, 4, 3, bm); ell(g, cxm, 44, 5, 4, bm); ell(g, cxm - 1, 43, 2, 1.5, bh); rect(g, cxm - 1, 48, 2, 5, bd); ell(g, cxm, 54, 2, 2, '#b8d0f0');
    function arm(dx, y0, lit) {
      var ex = cxm + dx, ey = y0 - 2, mid = [cxm + dx * 0.55, y0 + 7];
      limb(g, [cxm, y0], mid, 2, 2, bm, false); limb(g, mid, [ex, ey + 4], 2, 2, bm, false); rect(g, Math.round(mid[0]), Math.round(mid[1]), 1, 1, bh);
      rect(g, ex - 3, ey + 2, 6, 2, bm); rect(g, ex - 3, ey + 2, 6, 1, bh); rect(g, ex - 1, ey - 5, 2, 7, '#d8d0b8'); rect(g, ex, ey - 5, 1, 7, '#a8a090');
      if (lit) { rect(g, ex - 1, ey - 9, 2, 4, '#ffb030'); rect(g, ex - 1, ey - 8, 1, 2, '#fff0a0'); rect(g, ex, ey - 10, 1, 1, '#ffd060'); }
      else rect(g, ex, ey - 6, 1, 1, '#2a2018');
      for (var k = 0; k < 3; k++) rect(g, ex - 2 + k * 2, ey + 5 + (k === 1 ? 2 : 0), 1, 3, k === 1 ? '#d8e6ff' : '#9ab0d8');                        // glass drops
    }
    arm(-30, 30, true); arm(30, 30, false); arm(-16, 22, false); arm(16, 22, true); arm(-22, 38, true); arm(22, 38, true);
    for (var s = -1; s <= 1; s += 2) for (var i = 0; i <= 10; i++) { var t = i / 10; rect(g, Math.round(cxm + s * (4 + t * 24)), Math.round(18 + t * 12 + Math.sin(t * Math.PI) * 7), 1, 1, i % 2 ? '#d8e6ff' : '#8aa0c8'); }   // swags of glass
    for (var c = 0; c < 5; c++) limb(g, [cxm, 2], [cxm + 6 + c * 5, 22 + c * 2], 1, 1, 'rgba(215,215,235,0.28)', false);                              // and cobwebs
  }, { lights: [[38, 30, [255, 196, 118], 84, 1]] });

  // Furniture under dust sheets. The colours are the wall's own, greyed: they are part of the room, not things in it.
  var SH0 = '#7f88a2', SH1 = '#99a2ba', SH2 = '#5c647e', SH3 = '#434a62';
  function folds(g, xs, y0, y1, seed) {
    var rnd = D.rng(seed);
    xs.forEach(function (x) { var a = y0 + Math.floor(rnd() * 6), b = y1 - Math.floor(rnd() * 3); rect(g, x, a, 1, b - a, SH2); rect(g, x + 1, a + 2, 1, b - a - 4, SH1); if (rnd() < 0.5) rect(g, x - 1, b - 8, 1, 8, SH3); });
  }
  function hem(g, x0, x1, y) { for (var x = x0; x < x1; x++) { if (((x - x0) % 9) < 3) cut(g, function () { rect(g, x, y - 1, 1, 2, '#000'); }); } rect(g, x0, y - 3, x1 - x0, 1, SH3); }
  function dusty(g, w, h) { g.globalCompositeOperation = 'source-atop'; rect(g, 0, 0, w, h, 'rgba(26,30,58,0.34)'); veil(g, 0, 0, w, h, 0.10, 0.22); g.globalCompositeOperation = 'source-over'; }
  sc('sheetSofa', 88, 46, function (g, w, h) {
    poly(g, [[3, 46], [3, 22], [7, 13], [16, 8], [30, 5], [58, 5], [72, 8], [81, 13], [85, 22], [85, 46]], SH0);
    poly(g, [[16, 8], [30, 5], [58, 5], [72, 8], [70, 11], [18, 11]], SH1);                                  // light along the back
    ell(g, 11, 22, 7, 6, SH1); ell(g, 77, 22, 7, 6, SH0); ell(g, 78, 24, 6, 5, SH2);                         // the arms
    rect(g, 18, 25, 52, 2, SH2); rect(g, 18, 27, 52, 1, SH3); rect(g, 43, 12, 1, 13, SH2);                   // where the seat meets the back
    folds(g, [9, 22, 33, 47, 58, 70, 80], 29, 44, 5); hem(g, 3, 85, 46);
    dusty(g, w, h);
  });
  sc('sheetTable', 70, 46, function (g, w, h) {
    poly(g, [[2, 46], [3, 10], [6, 4], [11, 4], [14, 10], [15, 18], [55, 18], [56, 10], [59, 4], [64, 4], [67, 10], [68, 46]], SH0);     // two chair backs and the table between
    rect(g, 15, 18, 40, 2, SH1); rect(g, 6, 4, 5, 2, SH1); rect(g, 59, 4, 5, 2, SH1); rect(g, 15, 20, 40, 1, SH3);
    poly(g, [[15, 21], [20, 21], [17, 46], [13, 46]], SH2); poly(g, [[50, 21], [55, 21], [57, 46], [53, 46]], SH2);
    folds(g, [7, 24, 31, 38, 45, 62], 23, 44, 9); hem(g, 2, 68, 46);
    dusty(g, w, h);
  });
  sc('sheetTall', 44, 94, function (g, w, h) {
    poly(g, [[3, 94], [4, 12], [7, 5], [14, 2], [30, 2], [37, 5], [40, 12], [41, 94]], SH0);                 // an almirah, by the shape of it
    poly(g, [[7, 5], [14, 2], [30, 2], [37, 5], [35, 8], [9, 8]], SH1); rect(g, 6, 14, 1, 70, SH1); rect(g, 37, 14, 2, 76, SH2);
    folds(g, [11, 18, 26, 33], 12, 92, 14); rect(g, 21, 10, 1, 60, SH3); hem(g, 3, 41, 94);
    dusty(g, w, h);
  });

  // What goes over a flight of five stair tiles: a banister on the far side, and a storage arch in the masonry
  // under the top of the flight. 'stairR5' rises to the right; 'stairL5' is its mirror.
  sc('stairR5', 160, 184, function (g, w, h) {
    var wood = '#3c281e', woodH = '#70503a', woodD = '#22160f';
    for (var k = 1; k <= 14; k++) {                                                                        // balusters, one a tread
      var bx = 8 * k + 3, top = h - 30 - (bx - 3), foot = h - 8 * (k + 1);
      rect(g, bx, top, k % 4 === 0 ? 2 : 1, foot - top, k % 4 === 0 ? wood : woodD); if (k % 4 === 0) rect(g, bx, top + 6, 2, 3, woodH);
    }
    limb(g, [3, h - 30], [121, h - 148], 3, 3, wood, false); limb(g, [3, h - 32], [121, h - 150], 1, 1, woodH, false);      // the rail, which stops under the boards
    rect(g, 1, h - 36, 5, 28, wood); rect(g, 1, h - 36, 1, 28, woodH); ell(g, 3.5, h - 39, 3.5, 3.5, wood); rect(g, 2, h - 41, 1, 1, woodH);   // the newel post
    rect(g, 119, h - 152, 4, 24, wood); rect(g, 119, h - 152, 1, 24, woodH);
    // the arch under the stairs
    var ax0 = 106, ax1 = 148, acx = 127, atop = h - 52, aspr = h - 34;
    function arch(x) { var d = Math.abs(x + 0.5 - acx) / ((ax1 - ax0) / 2); return Math.round(atop + Math.pow(d, 1.8) * (aspr - atop)); }
    for (var x = ax0 - 4; x < ax1 + 4; x++) { var ay = arch(Math.max(ax0, Math.min(ax1 - 1, x))) - 4; rect(g, x, ay, 1, h - ay, '#7e6a5c'); rect(g, x, ay, 1, 1, '#a48e7a'); }
    for (var x2 = ax0; x2 < ax1; x2++) { var ay2 = arch(x2); for (var y = ay2; y < h; y++) rect(g, x2, y, 1, 1, D.mix('#0e0a10', '#231a1e', (y - atop) / 52)); rect(g, x2, ay2, 1, 2, '#2e2426'); }
    for (var v = ax0 - 2; v < ax1 + 2; v += 7) rect(g, v, arch(Math.max(ax0, Math.min(ax1 - 1, v))) - 4, 1, 4, '#56463e');                    // joints in the arch stones
    rect(g, ax0, h - 2, ax1 - ax0, 2, '#3a2e2c');
    // what is kept there, behind an iron grille: two tin trunks, a rolled carpet, a brass pot
    rect(g, 109, h - 16, 18, 14, '#33434a'); rect(g, 109, h - 16, 18, 1, '#4c626a'); rect(g, 113, h - 16, 1, 14, '#1e2a30'); rect(g, 122, h - 16, 1, 14, '#1e2a30'); rect(g, 117, h - 10, 2, 2, '#8a7a40');
    rect(g, 111, h - 26, 14, 10, '#4a3a30'); rect(g, 111, h - 26, 14, 1, '#665244'); rect(g, 117, h - 22, 2, 2, '#8a7a40');
    limb(g, [144, h - 4], [138, h - 32], 6, 6, '#4c2630', false); limb(g, [142, h - 4], [136, h - 32], 1, 1, '#6c3a46', false); ell(g, 138, h - 32, 3, 2, '#7a6a3a'); ell(g, 138, h - 32, 1.5, 1, '#2a1a1e');
    ell(g, 132, h - 6, 4, 4, '#6e5a2a'); rect(g, 130, h - 12, 4, 3, '#6e5a2a'); rect(g, 131, h - 8, 1, 2, '#a89050');
    for (var bx2 = ax0 + 3; bx2 < ax1; bx2 += 6) { var by2 = arch(bx2) + 2; rect(g, bx2, by2, 1, h - 2 - by2, '#4c4654'); }
    rect(g, ax0, h - 30, ax1 - ax0, 1, '#4c4654'); rect(g, ax0, h - 14, ax1 - ax0, 1, '#4c4654'); rect(g, acx - 2, h - 18, 5, 5, '#8a7438'); rect(g, acx - 2, h - 18, 5, 1, '#c8b060');
  }, { front: true });
  sc('stairL5', 160, 184, mirror('stairR5'), { front: true });
  // =====================================================================================================
  // THE LANE
  // =====================================================================================================
  function mott(g, x, y, w, h, col, seed) {                  // old plaster, patchy
    var rnd = D.rng(seed); rect(g, x, y, w, h, col);
    for (var i = 0; i < w * h / 70; i++) { var pw = 2 + Math.floor(rnd() * 5); rect(g, x + Math.floor(rnd() * (w - pw)), y + Math.floor(rnd() * (h - 2)), pw, 1 + Math.floor(rnd() * 2), D.mix(col, rnd() < 0.5 ? '#000000' : '#ffffff', 0.05 + rnd() * 0.07)); }
    return rnd;
  }
  function brickPatch(g, x, y, w, h, rnd) {                  // where the plaster has fallen off the brick
    for (var r = 0; r < h; r += 4) {
      var inset = Math.floor(rnd() * 5) + (r === 0 || r >= h - 4 ? 3 : 0);
      for (var bx = x + inset + ((r / 4) % 2 ? 3 : 0); bx + 6 <= x + w - inset; bx += 7) rect(g, bx, y + r, 6, 3, ['#6a3828', '#5a2e22', '#74402e'][Math.floor(rnd() * 3)]);
    }
  }
  function facade(g, x, y, w, h, col, seed, bricks) {
    var rnd = mott(g, x, y, w, h, col, seed);
    for (var i = 0; i < w / 22; i++) { var sx = x + 3 + Math.floor(rnd() * (w - 6)), sy = y + Math.floor(rnd() * h * 0.6); rect(g, sx, sy, 1, 12 + Math.floor(rnd() * 44), 'rgba(8,4,12,0.14)'); }   // rain streaks
    (bricks || []).forEach(function (b) { brickPatch(g, x + b[0], y + b[1], b[2], b[3], rnd); });
    veil(g, x, y + h - 36, w, 36, 0, 0.22, '8,4,12');                                                     // grime at the foot
    rect(g, x, y, 1, h, 'rgba(255,255,255,0.07)'); rect(g, x + w - 2, y, 2, h, 'rgba(0,0,0,0.28)');
  }
  // a window: 'lit', 'dark' or 'shut'. o: { arch, col (shutters), curtain, frame, sill }
  function win(g, x, y, w, h, kind, o) {
    o = o || {}; var fr = o.frame || '#32241e';
    if (o.arch) ell(g, x + w / 2, y, w / 2 + 2, 6, fr);
    rect(g, x - 2, y - 2, w + 4, h + 4, fr);
    if (kind === 'shut') {
      var c = o.col || '#2e5a44';
      if (o.arch) ell(g, x + w / 2, y, w / 2, 4, D.mix(c, '#000000', 0.3));
      rect(g, x, y, w, h, c);
      for (var sy = y + 2; sy < y + h - 1; sy += 3) rect(g, x + 1, sy, w - 2, 1, D.mix(c, '#000000', 0.38));
      rect(g, x + Math.floor(w / 2), y, 1, h, '#141012'); rect(g, x, y, 1, h, D.mix(c, '#ffffff', 0.18)); rect(g, x + Math.floor(w / 2) + 1, y, 1, h, D.mix(c, '#ffffff', 0.18));
    } else {
      var lit = kind === 'lit', bar = lit ? '#3a2412' : '#0a0c14';
      if (o.arch) ell(g, x + w / 2, y, w / 2, 4, lit ? '#a8742c' : '#141a2c');
      for (var yy = 0; yy < h; yy++) rect(g, x, y + yy, w, 1, lit ? D.mix('#b8823a', '#7c4a1e', yy / h) : D.mix('#182038', '#0e1220', yy / h));
      if (lit) { var cw = Math.floor(w * 0.4); rect(g, x, y, cw, h, o.curtain || '#6e2c32'); for (var cx = x + 2; cx < x + cw - 1; cx += 3) rect(g, cx, y, 1, h, 'rgba(0,0,0,0.2)'); rect(g, x + cw - 1, y, 1, h, 'rgba(0,0,0,0.3)'); }
      else limb(g, [x + 1, y + h - 3], [x + w - 2, y + 2], 1, 1, 'rgba(120,140,190,0.22)', false);
      for (var bx = x + 3; bx < x + w; bx += 4) rect(g, bx, y, 1, h, bar);
      rect(g, x, y + Math.floor(h / 2), w, 1, bar);
    }
    rect(g, x - 4, y + h + 2, w + 8, 3, o.sill || '#84766a'); rect(g, x - 4, y + h + 2, w + 8, 1, 'rgba(255,255,255,0.22)'); rect(g, x - 3, y + h + 5, w + 6, 2, 'rgba(0,0,0,0.3)');
    rect(g, x + 2, y + h + 7, 1, 14, 'rgba(8,4,12,0.2)'); rect(g, x + w - 3, y + h + 7, 1, 9, 'rgba(8,4,12,0.2)');                                 // stains under the sill
  }
  // a balcony with its floor at y: 'iron' or 'wood' railing, 16 high
  function balcony(g, x, y, w, kind, col) {
    var c = col || '#24242c';
    rect(g, x, y, w, 4, '#84766a'); rect(g, x, y, w, 1, '#aa9c8c'); rect(g, x, y + 4, w, 2, 'rgba(0,0,0,0.4)');
    for (var bx = x + 5; bx < x + w - 6; bx += 26) { poly(g, [[bx, y + 4], [bx + 7, y + 4], [bx, y + 15]], '#665a50'); rect(g, bx, y + 4, 1, 11, '#84766a'); }
    rect(g, x, y - 16, w, 2, c); rect(g, x, y - 16, w, 1, D.mix(c, '#ffffff', 0.25));
    if (kind === 'wood') { for (var px = x + 1; px < x + w - 1; px += 4) rect(g, px, y - 14, 2, 14, D.mix(c, '#000000', 0.2)); rect(g, x, y - 8, w, 1, c); }
    else { for (var ix = x + 1; ix < x + w; ix += 5) rect(g, ix, y - 14, 1, 14, c); for (var ex = x + 3; ex < x + w - 2; ex += 5) ell(g, ex + 0.5, y - 7, 1.6, 2.6, c); rect(g, x, y - 2, w, 1, c); }
  }
  function wire(g, x0, y0, x1, y1, sag, col) {
    var n = Math.max(2, Math.abs(x1 - x0));
    for (var i = 0; i <= n; i++) { var t = i / n; rect(g, Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag), 1, 1, col || '#15111a'); }
  }
  function washing(g, x0, x1, y, seed) {
    var rnd = D.rng(seed), n = x1 - x0, cols = ['#864848', '#48668a', '#8a8060', '#587a5c', '#785a7c', '#9a9488'];
    wire(g, x0, y, x1, y, 3, '#1a1418');
    for (var cx = x0 + 3; cx < x1 - 9;) {
      var w = 6 + Math.floor(rnd() * 8), h = 8 + Math.floor(rnd() * 11), c = cols[Math.floor(rnd() * cols.length)], yy = y + Math.round(Math.sin((cx + w / 2 - x0) / n * Math.PI) * 3) + 1;
      rect(g, cx, yy, w, h, c); rect(g, cx, yy, 1, h, D.mix(c, '#ffffff', 0.18)); rect(g, cx + w - 1, yy, 1, h, D.mix(c, '#000000', 0.25));
      if (rnd() < 0.4) rect(g, cx, yy + Math.floor(h / 2), w, 2, D.mix(c, '#ffffff', 0.25));
      if (w > 9 && rnd() < 0.6) { rect(g, cx - 2, yy, 2, 4, c); rect(g, cx + w, yy, 2, 4, c); }           // sleeves: a kurta
      cx += w + 2 + Math.floor(rnd() * 5);
    }
  }
  // A shop open to the lane: a room behind a raised plinth, its shutter rolled up above. fill() paints what it sells.
  function shop(g, x, y, w, h, o, fill) {
    o = o || {};
    rect(g, x - 3, y - 9, w + 6, 9, '#4e525c'); for (var sy = y - 8; sy < y; sy += 2) rect(g, x - 3, sy, w + 6, 1, '#34363e'); rect(g, x - 3, y - 9, w + 6, 1, '#7a7e88');
    for (var yy = 0; yy < h; yy++) rect(g, x, y + yy, w, 1, D.mix(o.dark || '#1c120e', o.glow || '#4a2c16', Math.pow(1 - yy / h, 1.5) * 0.75));
    if (fill) fill(g, x, y, w, h);
    rect(g, x - 3, y, 3, h, o.jamb || '#3a3230'); rect(g, x + w, y, 3, h, o.jamb || '#3a3230'); rect(g, x - 3, y, 1, h, 'rgba(255,255,255,0.12)');
    rect(g, x - 5, y + h, w + 10, 8, o.plinth || '#665a54'); rect(g, x - 5, y + h, w + 10, 1, '#968880'); rect(g, x - 5, y + h + 7, w + 10, 1, '#2a2222');
    rect(g, x + Math.floor(w / 2) - 11, y + h + 4, 22, 4, '#766a62'); rect(g, x + Math.floor(w / 2) - 11, y + h + 4, 22, 1, '#a4968a');             // a step up
  }
  function shutter(g, x, y, w, h, col) {                     // a shop shut for the night
    rect(g, x - 2, y - 7, w + 4, 7, '#4e525c'); rect(g, x - 2, y - 7, w + 4, 1, '#7a7e88');
    rect(g, x, y, w, h, col); for (var sy = y + 2; sy < y + h; sy += 3) rect(g, x, sy, w, 1, D.mix(col, '#000000', 0.3));
    rect(g, x, y, 1, h, D.mix(col, '#ffffff', 0.2)); rect(g, x + w - 1, y, 1, h, D.mix(col, '#000000', 0.4));
    rect(g, x + Math.floor(w / 2) - 3, y + h - 7, 6, 5, '#b89a3a'); rect(g, x + Math.floor(w / 2) - 3, y + h - 7, 6, 1, '#e8d070');
    rect(g, x - 4, y + h, w + 8, 8, '#665a54'); rect(g, x - 4, y + h, w + 8, 1, '#968880'); rect(g, x - 4, y + h + 7, w + 8, 1, '#2a2222');
  }
  // A painted board: the Hindi word, then the English. o: { bg, fg, hk, en: [lines] }
  function board(g, x, y, w, h, o) {
    rect(g, x, y, w, h, '#1c1212'); rect(g, x + 1, y + 1, w - 2, h - 2, o.bg); rect(g, x + 2, y + 2, w - 4, 1, 'rgba(255,255,255,0.14)'); rect(g, x + 3, y + h - 4, w - 6, 1, o.fg);
    var hs = D.hindi.size(o.hk), ew = o.en ? Math.max.apply(null, o.en.map(function (l) { return D.textW(l); })) : 0, tw = hs[0] + (o.en ? 7 + ew : 0), tx = x + Math.floor((w - tw) / 2), hy = y + Math.floor((h - hs[1]) / 2);
    D.hindi(g, o.hk, tx + 1, hy + 1, 'rgba(0,0,0,0.4)'); D.hindi(g, o.hk, tx, hy, o.fg);
    if (o.en) o.en.forEach(function (l, i) { D.text(g, l, tx + hs[0] + 7, y + Math.floor(h / 2) - o.en.length * 5 + 1 + i * 10, o.fg2 || o.fg); });
    var rnd = D.rng(x * 7 + y); for (var i = 0; i < w / 5; i++) rect(g, x + 2 + Math.floor(rnd() * (w - 4)), y + 2 + Math.floor(rnd() * (h - 4)), 1, 1, 'rgba(0,0,0,0.25)');
    rect(g, x, y + h, w, 3, 'rgba(0,0,0,0.3)');
  }
  function awning(g, x, y, w, h, c1, c2) {
    for (var ax = 0; ax < w; ax++) rect(g, x + ax, y, 1, h + [0, 1, 2, 2, 1, 0][ax % 6], Math.floor(ax / 6) % 2 ? c1 : c2);
    rect(g, x, y, w, 1, 'rgba(255,255,255,0.2)'); rect(g, x, y + h - 1, w, 1, 'rgba(0,0,0,0.2)'); rect(g, x, y + h + 2, w, 4, 'rgba(0,0,0,0.3)');
  }
  function pipe(g, x, y0, y1) { rect(g, x, y0, 3, y1 - y0, '#46424c'); rect(g, x, y0, 1, y1 - y0, '#68646e'); for (var y = y0 + 10; y < y1; y += 34) rect(g, x - 1, y, 5, 2, '#302c36'); }
  function cooler(g, x, y) { rect(g, x, y, 22, 18, '#58606a'); rect(g, x, y, 22, 1, '#868e98'); rect(g, x + 2, y + 3, 18, 12, '#363c44'); for (var i = 0; i < 4; i++) rect(g, x + 3, y + 4 + i * 3, 16, 1, '#665638'); rect(g, x + 1, y + 18, 3, 3, '#36303a'); rect(g, x + 18, y + 18, 3, 3, '#36303a'); rect(g, x + 8, y + 21, 1, 9, 'rgba(8,4,12,0.3)'); }
  function meter(g, x, y, seed) { var rnd = D.rng(seed); for (var i = 0; i < 6; i++) wire(g, x + 2 + i * 2, y, x + 6 + Math.round((rnd() - 0.5) * 44), y - 16 - Math.floor(rnd() * 30), 0, '#15111a'); rect(g, x, y, 13, 15, '#383842'); rect(g, x, y, 13, 1, '#5c5c6a'); rect(g, x + 2, y + 3, 9, 6, '#96a09c'); rect(g, x + 3, y + 5, 5, 1, '#2a2a2a'); rect(g, x + 5, y + 11, 3, 2, '#8a2a2a'); }
  function rooftank(g, x, y) { rect(g, x, y - 20, 20, 18, '#121016'); rect(g, x + 2, y - 22, 16, 2, '#121016'); rect(g, x + 4, y - 20, 2, 18, '#2a2832'); rect(g, x + 1, y - 2, 3, 2, '#3a2a26'); rect(g, x + 16, y - 2, 3, 2, '#3a2a26'); }
  function dish(g, x, y) { rect(g, x + 5, y - 9, 1, 9, '#2a2630'); ell(g, x + 5, y - 11, 6, 4, '#3a3642'); ell(g, x + 4, y - 12, 4, 2.5, '#565262'); limb(g, [x + 5, y - 11], [x + 10, y - 16], 1, 1, '#2a2630', false); }
  function bulb(g, x, y) { rect(g, x, y - 6, 1, 6, '#1a1418'); rect(g, x - 1, y, 3, 3, '#ffe9a8'); rect(g, x, y + 1, 1, 1, '#ffffff'); }

  // --- the cloth shop: teal wash, an iron balcony with the washing out, bolts of cloth below ---
  sc('bldgA', 148, 316, function (g, w, h) {
    var W = '#2b4e52', TR = '#1e383c', HI = '#3c686c';
    facade(g, 0, 28, w, h - 28, W, 11, [[98, 44, 34, 16], [4, 196, 22, 14]]);
    rect(g, 0, 28, w, 10, TR); rect(g, 0, 28, w, 1, HI); for (var x = 4; x < w - 6; x += 10) rect(g, x, 31, 5, 5, '#132428');          // a pierced parapet
    rooftank(g, 100, 28); dish(g, 28, 28); rect(g, 66, 2, 1, 26, '#221e28'); rect(g, 60, 6, 13, 1, '#221e28'); rect(g, 62, 10, 9, 1, '#221e28');
    rect(g, 0, 116, w, 3, TR); rect(g, 0, 116, w, 1, HI);
    win(g, 16, 62, 22, 34, 'shut', { arch: true, col: '#2c5840' }); win(g, 62, 62, 22, 34, 'dark', { arch: true }); win(g, 108, 62, 22, 34, 'lit', { arch: true, curtain: '#6a2c38' });
    cooler(g, 62, 100);
    win(g, 18, 142, 20, 40, 'shut', { col: '#34486a' }); win(g, 58, 134, 30, 50, 'lit', { curtain: '#38645a' }); win(g, 110, 142, 20, 40, 'dark');
    balcony(g, 8, 190, 132, 'iron'); washing(g, 12, 136, 160, 4);
    board(g, 8, 214, 132, 30, { bg: '#6a1a1c', fg: '#e6d6a6', hk: 'kapde', en: ['CLOTH', 'HOUSE'] });
    shop(g, 14, 250, 120, 58, { glow: '#553420' }, function (g, x, y, w2, h2) {
      var cols = ['#663434', '#34486a', '#665c36', '#345a4a', '#5a3458', '#827e72', '#664834'];
      for (var r = 0; r < 3; r++) {                                                                      // shelves of cloth, in bolts
        rect(g, x + 2, y + 21 + r * 11, w2 - 4, 1, '#2a1c14');
        for (var bx = x + 4, i = 0; bx < x + w2 - 10; bx += 9, i++) { var c = cols[(i * 3 + r * 5) % 7]; rect(g, bx, y + 13 + r * 11, 8, 8, c); rect(g, bx, y + 13 + r * 11, 8, 1, D.mix(c, '#ffffff', 0.25)); rect(g, bx + 3, y + 14 + r * 11, 1, 7, D.mix(c, '#000000', 0.25)); }
      }
      for (var d = 0; d < 7; d++) { var dc = cols[(d * 2 + 1) % 7]; rect(g, x + 5 + d * 17, y, 7, 10 + (d % 3) * 3, dc); rect(g, x + 5 + d * 17, y, 1, 10 + (d % 3) * 3, D.mix(dc, '#ffffff', 0.2)); }   // dupattas hung along the front
      rect(g, x, y + h2 - 12, w2, 12, '#6c6964'); rect(g, x, y + h2 - 12, w2, 1, '#8c8982'); ell(g, x + w2 - 16, y + h2 - 14, 9, 4, '#7a3434'); ell(g, x + w2 - 18, y + h2 - 15, 5, 2, '#964848');   // the white floor to sit on, and a bolster
      bulb(g, x + 60, y + 8);
    });
    awning(g, 8, 244, 132, 8, '#742828', '#b0a084');
    pipe(g, 143, 38, 300);
  }, { lights: [[74, 262, [255, 190, 120], 54, 0]] });

  // --- the sweet shop: ochre, a wooden balcony under a tin eave, a counter of sweets and a kadhai on the fire ---
  sc('bldgB', 152, 252, function (g, w, h) {
    var W = '#745e2e', TR = '#54441f', HI = '#927a40';
    facade(g, 0, 28, w, h - 28, W, 23, [[6, 40, 28, 14], [118, 96, 26, 18]]);
    rect(g, 0, 28, w, 8, TR); rect(g, 0, 28, w, 1, HI);
    rect(g, 88, 4, 52, 24, '#3a301c'); rect(g, 86, 2, 56, 3, '#2a2214'); rect(g, 104, 12, 10, 10, '#a87a34'); rect(g, 108, 12, 1, 10, '#3a2412');       // a room on the roof, with a light on
    rect(g, 20, 0, 1, 28, '#221e28'); rect(g, 14, 4, 13, 1, '#221e28');
    win(g, 22, 70, 26, 48, 'shut', { col: '#2e5644', arch: true }); win(g, 100, 70, 26, 48, 'lit', { arch: true, curtain: '#70382a' });
    rect(g, 8, 52, 136, 6, '#34343e'); rect(g, 8, 52, 136, 1, '#5a5a68'); for (var x = 10; x < 144; x += 4) rect(g, x, 53, 1, 5, '#24242c'); rect(g, 8, 58, 136, 3, 'rgba(0,0,0,0.3)');   // a tin eave
    balcony(g, 10, 124, 132, 'wood', '#46301e');
    rect(g, 62, 114, 8, 8, '#8a4a30'); rect(g, 62, 114, 8, 1, '#b06a48'); ell(g, 66, 110, 6, 5, '#3c6a40'); ell(g, 64, 108, 3, 3, '#52865a');             // a tulsi in its pot
    meter(g, 132, 150, 3);
    board(g, 8, 146, 122, 30, { bg: '#b08c2c', fg: '#6e1410', hk: 'mithai', en: ['SWEETS'] });
    shop(g, 16, 186, 120, 58, { glow: '#5c3a1c' }, function (g, x, y, w2, h2) {
      for (var r = 0; r < 2; r++) {                                                                      // tins and jars on the shelves
        rect(g, x + 2, y + 20 + r * 12, w2 - 4, 1, '#2a1c14');
        for (var bx = x + 5, i = 0; bx < x + w2 - 8; bx += 10, i++) { var c = ['#7a6a44', '#5a6a7a', '#7a4a3a', '#6a7a5a'][(i + r) % 4]; rect(g, bx, y + 11 + r * 12, 7, 9, c); rect(g, bx, y + 11 + r * 12, 7, 2, D.mix(c, '#ffffff', 0.3)); rect(g, bx + 5, y + 13 + r * 12, 2, 7, D.mix(c, '#000000', 0.25)); }
      }
      for (var q = 0; q <= 24; q++) { var t = q / 24; rect(g, Math.round(x + 2 + t * (w2 - 5)), Math.round(y + 1 + Math.sin(t * Math.PI) * 5), 2, 2, q % 2 ? '#d8862a' : '#d8b82a'); }   // marigolds across the front
      var cx0 = x + 40;                                                                                  // the counter: glass over trays, dark wood below
      rect(g, cx0, y + 30, w2 - 40, 10, '#3a4a58'); rect(g, cx0, y + 30, w2 - 40, 1, '#8aa0b4'); rect(g, cx0, y + 30, 1, 10, '#8aa0b4');
      for (var tr = 0; tr < 4; tr++) { var tx = cx0 + 3 + tr * 19; rect(g, tx, y + 36, 16, 3, '#8a8a92'); for (var k = 0; k < 5; k++) rect(g, tx + 1 + k * 3, y + 33 + (k % 2), 2, 2, ['#c8862e', '#c8b89a', '#b85a74', '#c86a1e'][tr]); }
      rect(g, cx0, y + 40, w2 - 40, h2 - 40, '#38241a'); rect(g, cx0, y + 40, w2 - 40, 1, '#5a3c2a'); for (var px = cx0 + 12; px < x + w2; px += 20) rect(g, px, y + 41, 1, h2 - 41, '#261610');
      rect(g, x + 6, y + 42, 26, 16, '#2a2428'); rect(g, x + 6, y + 42, 26, 1, '#4a4248');                 // the stove, and the kadhai on it
      rect(g, x + 12, y + 50, 14, 6, '#140c0a'); rect(g, x + 14, y + 52, 3, 4, '#ff8a1e'); rect(g, x + 19, y + 51, 3, 5, '#ffb030'); rect(g, x + 20, y + 53, 1, 2, '#fff0a0');
      ell(g, x + 19, y + 40, 15, 5, '#18141a'); ell(g, x + 19, y + 39, 12, 3, '#6a4a1c'); ell(g, x + 16, y + 38, 4, 1, '#a87a34'); rect(g, x + 3, y + 38, 3, 2, '#18141a'); rect(g, x + 32, y + 38, 3, 2, '#18141a');
      bulb(g, x + 76, y + 10);
    });
  }, { lights: [[92, 200, [255, 186, 110], 66, 0], [35, 236, [255, 140, 50], 30, 1]] });

  // --- the haveli's gatehouse: rose sandstone, a carved jharokha, a steel shop let into it, and the way in ---
  sc('bldgC', 192, 360, function (g, w, h) {
    var W = '#70463f', TR = '#553430', CR = '#9c8870', CD = '#6e5e4e';
    facade(g, 0, 40, w, h - 40, W, 37, [[150, 122, 30, 14]]);
    for (var y = 56; y < h - 70; y += 16) rect(g, 0, y, w, 1, 'rgba(0,0,0,0.10)');
    rect(g, 0, 40, w, 9, CD); rect(g, 0, 40, w, 1, CR); for (var x = 1; x < w; x += 12) poly(g, [[x, 40], [x + 4.5, 31], [x + 9, 40]], CD);              // kanguras along the top
    // a chhatri on the corner
    [152, 162, 174, 184].forEach(function (px, i) { rect(g, px, 14, 2, 26, i % 3 ? CD : CR); });
    rect(g, 146, 11, 46, 3, CD); rect(g, 146, 11, 46, 1, CR); ell(g, 169, 11, 15, 10, CD); ell(g, 165, 8, 8, 5, CR); cut(g, function () { rect(g, 140, 14, 60, 0, '#000'); }); rect(g, 146, 11, 46, 3, CD); rect(g, 146, 11, 46, 1, CR); rect(g, 168, 0, 2, 4, CR);
    win(g, 16, 80, 20, 36, 'shut', { arch: true, col: '#54361e' }); win(g, 60, 80, 20, 36, 'dark', { arch: true }); win(g, 104, 80, 20, 36, 'shut', { arch: true, col: '#54361e' }); win(g, 152, 80, 20, 36, 'lit', { arch: true, curtain: '#5a3a5a' });
    rect(g, 0, 138, w, 4, CD); rect(g, 0, 138, w, 1, CR);
    // the jharokha: a balcony boxed in with three cusped arches, on carved brackets, under a curved roof
    var jx = 26, jw = 108, jy = 166;
    for (var bx = jx + 6; bx < jx + jw - 6; bx += 32) { poly(g, [[bx, 226], [bx + 10, 226], [bx + 2, 244], [bx, 244]], CD); rect(g, bx, 226, 1, 18, CR); }
    rect(g, jx - 4, 222, jw + 8, 5, CR); rect(g, jx - 4, 226, jw + 8, 1, '#4a3c32');
    rect(g, jx, jy, jw, 56, CD);
    for (var a = 0; a < 3; a++) {
      var ax = jx + 6 + a * 34, aw = 28;
      for (var yy = 0; yy < 44; yy++) for (var xx = 0; xx < aw; xx++) {
        var dx = Math.abs(xx + 0.5 - aw / 2) / (aw / 2), topY = Math.round(Math.pow(dx, 2.2) * 12);
        if (yy < topY) continue;
        var py = jy + 8 + yy, lower = yy > 24;
        rect(g, ax + xx, py, 1, 1, lower ? ((xx % 4 < 2) !== (yy % 4 < 2) ? CD : '#5e3e20') : D.mix('#8a5a26', '#4a2e16', yy / 26));          // lamplight above, a screen below
      }
      for (var c = 0; c < 4; c++) ell(g, ax + 4 + c * 6.6, jy + 9 + Math.round(Math.pow(Math.abs(c - 1.5) / 1.5, 2.2) * 9), 2.2, 2.2, CD);
      rect(g, ax, jy + 32, aw, 1, CR);
    }
    rect(g, jx, jy, 1, 56, CR); rect(g, jx + jw - 2, jy, 2, 56, '#4a3c32');
    poly(g, [[jx - 8, jy], [jx + 10, jy - 9], [jx + jw / 2, jy - 13], [jx + jw - 10, jy - 9], [jx + jw + 8, jy]], TR); poly(g, [[jx - 8, jy], [jx + 10, jy - 9], [jx + jw / 2, jy - 13], [jx + jw / 2, jy - 11], [jx + 10, jy - 7], [jx - 4, jy]], '#7a5048');
    rect(g, jx - 8, jy, jw + 16, 2, '#3a2420'); rect(g, jx + jw / 2 - 1, jy - 18, 2, 5, CR);
    win(g, 152, 160, 22, 34, 'dark', { arch: true });
    // the name over the door, cut in stone
    rect(g, 140, 198, 48, 48, CD); rect(g, 141, 199, 46, 46, CR); rect(g, 143, 201, 42, 42, '#84725c'); rect(g, 141, 199, 46, 1, '#b8a48a');
    D.hindi(g, 'purani', 147, 204, '#4a2c22'); D.hindi(g, 'haveli', 147, 225, '#4a2c22');
    // the bay the gateway stands in
    rect(g, 140, 250, 52, 110, '#5a3a34'); rect(g, 140, 250, 1, 110, '#3a2420');
    // the steel shop
    board(g, 6, 258, 112, 28, { bg: '#223a5c', fg: '#e8e2d0', hk: 'bartan', en: ['STEEL'] });
    shop(g, 12, 296, 100, 56, { glow: '#3c3430', dark: '#16121a' }, function (g, x, y, w2, h2) {
      function pot(px, py, pw, ph) { rect(g, px, py, pw, ph, '#49525e'); rect(g, px + 1, py, 1, ph, '#8e98a6'); rect(g, px + pw - 2, py, 2, ph, '#2e353e'); rect(g, px - 1, py, pw + 2, 1, '#6c7684'); }
      for (var r = 0; r < 2; r++) {
        rect(g, x + 2, y + 22 + r * 14, w2 - 4, 1, '#2a2428');
        for (var bx = x + 5, i = 0; bx < x + w2 - 10; i++) { var pw = 7 + ((i * 5 + r * 3) % 4) * 2, ph = 6 + ((i * 3 + r) % 3) * 2; pot(bx, y + 22 + r * 14 - ph, pw, ph); if ((i + r) % 3 === 0) pot(bx + 1, y + 22 + r * 14 - ph - 4, pw - 2, 4); bx += pw + 4; }
      }
      for (var k = 0; k < 6; k++) {                                                                      // buckets and ladles hung from the front
        var hx = x + 8 + k * 16; rect(g, hx + 3, y, 1, 4, '#2a2428');
        if (k % 2) { poly(g, [[hx, y + 4], [hx + 8, y + 4], [hx + 6, y + 13], [hx + 1, y + 13]], '#49525e'); rect(g, hx + 1, y + 4, 1, 9, '#8e98a6'); }
        else { rect(g, hx + 3, y + 4, 1, 9, '#646e7a'); ell(g, hx + 3.5, y + 14, 2.5, 2, '#646e7a'); }
      }
      pot(x + 6, y + h2 - 16, 18, 16); pot(x + 28, y + h2 - 11, 14, 11); pot(x + 70, y + h2 - 13, 20, 13); rect(g, x + 4, y + h2 - 17, 22, 2, '#6c7684');
      bulb(g, x + 50, y + 8);
    });
    awning(g, 6, 286, 112, 7, '#2c4468', '#a8a290');
  }, { lights: [[62, 306, [200, 180, 150], 42, 0]] });

  // --- the gaps between them: a lane running away, a pole, and the wiring ---
  sc('alley1', 60, 300, function (g, w, h) {
    poly(g, [[0, 44], [22, 120], [22, h], [0, h]], '#14262a'); poly(g, [[60, 108], [40, 150], [40, h], [60, h]], '#2a2212');
    rect(g, 22, 150, 18, h - 150, '#161220'); rect(g, 22, 150, 18, 1, '#26202e'); rect(g, 27, 176, 6, 8, '#a87a34'); rect(g, 29, 176, 1, 8, '#3a2412'); rect(g, 26, 214, 8, 26, '#0c0a12');
    veil(g, 0, 240, 60, 60, 0, 0.5, '6,4,10');
    var rnd = D.rng(91);
    for (var i = 0; i < 9; i++) wire(g, 0, 40 + Math.floor(rnd() * 60), 59, 30 + Math.floor(rnd() * 70), 4 + rnd() * 8, i % 3 ? '#15111a' : '#2a2430');
    rect(g, 28, 22, 4, h - 22, '#36323c'); rect(g, 28, 22, 1, h - 22, '#56525e'); rect(g, 16, 34, 28, 2, '#36323c'); rect(g, 19, 46, 22, 2, '#36323c');
    [17, 25, 33, 41].forEach(function (x) { rect(g, x, 30, 2, 4, '#8a8a94'); });
    rect(g, 22, 56, 16, 18, '#26262e'); rect(g, 22, 56, 16, 1, '#44444e'); rect(g, 25, 60, 10, 1, '#16161c'); rect(g, 25, 64, 10, 1, '#16161c');
    for (var k = 0; k < 10; k++) wire(g, 24 + Math.floor(rnd() * 12), 58 + Math.floor(rnd() * 14), rnd() < 0.5 ? 0 : 59, 50 + Math.floor(rnd() * 50), 3 + rnd() * 6, '#15111a');
    limb(g, [30, 96], [46, 90], 2, 2, '#36323c', false); rect(g, 43, 89, 10, 3, '#52505c'); rect(g, 44, 92, 8, 2, '#ffd890'); rect(g, 46, 92, 4, 1, '#ffffff');      // the street lamp
  }, { lights: [[48, 94, [255, 196, 110], 80, 1]] });
  sc('alley2', 48, 250, function (g, w, h) {
    poly(g, [[0, 40], [16, 96], [16, h], [0, h]], '#2a2212'); poly(g, [[48, 0], [30, 80], [30, h], [48, h]], '#2a1a18');
    rect(g, 16, 110, 14, h - 110, '#161220'); rect(g, 20, 150, 5, 7, '#7a8ab0'); rect(g, 19, 196, 8, 22, '#0c0a12');
    veil(g, 0, 190, 48, 60, 0, 0.5, '6,4,10');
    var rnd = D.rng(57);
    for (var i = 0; i < 7; i++) wire(g, 0, 20 + Math.floor(rnd() * 70), 47, 10 + Math.floor(rnd() * 80), 3 + rnd() * 7, i % 3 ? '#15111a' : '#2a2430');
  });

  // --- the back lane: terracotta, washing out, one shop shut for the night and a tea stall still lit ---
  sc('bldgD', 288, 284, function (g, w, h) {
    var W = '#663830', TR = '#4a2620', HI = '#84504a';
    facade(g, 0, 28, w, h - 28, W, 51, [[204, 44, 40, 16], [22, 112, 26, 14], [150, 190, 30, 12]]);
    rect(g, 0, 28, w, 9, TR); rect(g, 0, 28, w, 1, HI); for (var x = 5; x < w - 6; x += 14) rect(g, x, 31, 8, 4, '#2a1410');
    rooftank(g, 44, 28); dish(g, 232, 28); rect(g, 150, 2, 1, 26, '#221e28'); rect(g, 144, 6, 13, 1, '#221e28');
    win(g, 28, 58, 22, 30, 'dark', { arch: true }); win(g, 92, 58, 22, 30, 'lit', { arch: true, curtain: '#3a5a6e' }); win(g, 176, 58, 22, 30, 'shut', { arch: true, col: '#34506a' }); win(g, 244, 58, 22, 30, 'dark', { arch: true });
    rect(g, 0, 106, w, 3, TR); rect(g, 0, 106, w, 1, HI);
    win(g, 80, 128, 20, 36, 'shut', { col: '#2e5644' }); win(g, 130, 120, 28, 46, 'lit', { curtain: '#7a5a2a' }); win(g, 188, 128, 20, 36, 'shut', { col: '#2e5644' });
    balcony(g, 62, 170, 164, 'iron'); washing(g, 66, 222, 138, 8);
    win(g, 22, 132, 20, 30, 'dark'); cooler(g, 244, 136); win(g, 245, 122, 20, 12, 'dark');
    shutter(g, 16, 206, 108, 70, '#4c5a68');                                                             // the shop that is shut, with a blessing painted on it
    D.hindi(g, 'shubh', 50, 215, '#2a323c'); D.hindi(g, 'shubh', 49, 214, '#c8b480');
    rect(g, 150, 196, 52, 3, '#5a5a66'); rect(g, 158, 199, 36, 3, '#dfe8f0'); rect(g, 160, 200, 32, 1, '#ffffff');                                  // a tube light over door 2
    board(g, 210, 190, 72, 26, { bg: '#1e5a3a', fg: '#f0e6c0', hk: 'chai', en: ['TEA'] });
    shop(g, 214, 226, 66, 50, { glow: '#5a3a1c' }, function (g, x, y, w2, h2) {
      rect(g, x + 2, y + 20, w2 - 4, 1, '#2a1c14'); for (var bx = x + 5, i = 0; bx < x + w2 - 8; bx += 9, i++) { rect(g, bx, y + 12, 6, 8, ['#a89a8a', '#7a5a3a', '#8a3a2a'][i % 3]); rect(g, bx, y + 12, 6, 2, '#c8bcae'); }
      rect(g, x, y + h2 - 20, w2, 20, '#3a2a20'); rect(g, x, y + h2 - 20, w2, 1, '#5e4634'); ell(g, x + 18, y + h2 - 24, 8, 6, '#8a8e98'); rect(g, x + 25, y + h2 - 27, 6, 2, '#8a8e98'); ell(g, x + 16, y + h2 - 26, 3, 2, '#c4c8d0');
      for (var k = 0; k < 4; k++) rect(g, x + 36 + k * 6, y + h2 - 25, 4, 5, '#a8643c');
      bulb(g, x + 34, y + 6);
    });
    meter(g, 202, 224, 9); pipe(g, 4, 37, 270);
  }, { lights: [[176, 202, [200, 220, 255], 58, 2], [248, 238, [255, 190, 120], 56, 0]] });

  // --- the roof: a low pierced wall along its far edge, bamboo poles lashed to it, and the wires they carry ---
  sc('roofline', 1376, 96, function (g, w, h) {
    var rail = '#4c4452', post = '#5c5462', infill = '#383240';
    rect(g, 0, h - 20, w, 20, infill);
    cut(g, function () { for (var x = 3; x < w - 3; x += 6) { if (x % 32 < 5 || x % 32 > 27) continue; rect(g, x, h - 15, 3, 4, '#000'); rect(g, x, h - 8, 3, 4, '#000'); } });
    rect(g, 0, h - 22, w, 3, rail); rect(g, 0, h - 22, w, 1, '#6a6272'); rect(g, 0, h - 2, w, 2, '#2a2430');
    for (var px = 0; px < w; px += 32) { rect(g, px - 2, h - 25, 5, 25, post); rect(g, px - 2, h - 25, 1, 25, '#787084'); rect(g, px - 3, h - 27, 7, 3, post); }
    var poles = [14, 462, 910, 1358];
    poles.forEach(function (x, i) {
      rect(g, x, 6, 3, h - 6, '#4a4034'); rect(g, x, 6, 1, h - 6, '#6e6250'); for (var y = 22; y < h - 26; y += 22) rect(g, x - 1, y, 5, 1, '#2e281e');           // bamboo, jointed
      rect(g, x - 5, 9, 13, 2, '#3a3228'); rect(g, x - 2, h - 34, 7, 2, '#8a7a5a'); rect(g, x - 2, h - 46, 7, 2, '#8a7a5a');                                   // lashed on with rope
      if (i < poles.length - 1) { var nx = poles[i + 1]; wire(g, x + 1, 10, nx + 1, 10, 20); wire(g, x - 4, 11, nx - 4, 11, 13, '#221c28'); wire(g, x + 6, 11, nx + 6, 12, 27, '#1c1622'); }
    });
    // an old aerial on one pole, and a kite that came down in the wires
    rect(g, 910, 0, 1, 8, '#2a2630'); for (var a = 0; a < 4; a++) rect(g, 904 - a, 1 + a * 2, 13 + a * 2, 1, '#2a2630');
    poly(g, [[250, 20], [258, 28], [250, 37], [242, 28]], '#8a3048'); poly(g, [[250, 28], [258, 28], [250, 37], [242, 28]], '#a8862e'); rect(g, 250, 20, 1, 17, '#2a1a1a');
    for (var t = 0; t < 5; t++) rect(g, 249 + (t % 2), 38 + t * 3, 2, 2, t % 2 ? '#8a3048' : '#a8862e');
    wire(g, 690, 34, 760, 30, 5, '#3a3440'); for (var f = 0; f < 6; f++) poly(g, [[694 + f * 11, 37 + (f % 2)], [700 + f * 11, 37 + (f % 2)], [697 + f * 11, 44 + (f % 2)]], ['#8a3a3a', '#8a7a3a', '#3a6a5a'][f % 3]);
  });
})(DDD);
