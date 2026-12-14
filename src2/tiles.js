/* ===== Dangerous Delhi Dave v2 — 32px tiles, items, doors, backdrops ===== */
(function (D) {
  'use strict';
  var RG = D.RIG, poly = RG.poly, ell = RG.ell, limb = RG.limb;
  var T = D.T2 = { def: {}, cache: {}, bg: {} };
  var TS = 32;
  function def(name, o) { o.name = name; o.frames = o.frames || 1; o.seeds = o.seeds || 1; T.def[name] = o; }
  T.defTile = def;
  function rect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
  function noise(g, rnd, cols, n, x0, y0, w, h, s) { for (var i = 0; i < n; i++) rect(g, x0 + Math.floor(rnd() * w), y0 + Math.floor(rnd() * h), s || 1, s || 1, cols[Math.floor(rnd() * cols.length)]); }
  T.rect = rect; T.noise = noise;

  // stair profiles: top-of-solid per column (4 steps of 8px)
  var PR = [], PL = [];
  for (var x = 0; x < 32; x++) { PR.push(24 - Math.floor(x / 8) * 8); PL.push(Math.floor(x / 8) * 8); }
  T.PROFILE = { R: PR, L: PL };

  // ---------- OLD DELHI / HAVELI ----------
  function bricks(g, rnd, base, mortar, cols, rowH) {
    rect(g, 0, 0, 32, 32, mortar);
    for (var r = 0; r < 32 / rowH; r++) {
      var off = (r % 2) ? 8 : 0;
      for (var bx = -16 + off; bx < 32; bx += 16) {
        var c = cols[Math.floor(rnd() * cols.length)], x0 = Math.max(0, bx), x1 = Math.min(31, bx + 14);
        if (x1 < x0) continue;
        rect(g, x0, r * rowH, x1 - x0 + 1, rowH - 1, c);
        rect(g, x0, r * rowH, x1 - x0 + 1, 1, D.mix(c, '#ffd8b0', 0.2));
        rect(g, x0, r * rowH + rowH - 2, x1 - x0 + 1, 1, D.mix(c, '#000000', 0.18));
        if (rnd() < 0.3) rect(g, x0 + Math.floor(rnd() * (x1 - x0)), r * rowH + 1 + Math.floor(rnd() * (rowH - 3)), 2, 1, D.mix(c, '#000000', 0.35));
      }
    }
  }
  def('brick', {
    kind: 'solid', seeds: 4, gen: function (g, f, v, s) {
      var rnd = D.rng(100 + s * 13);
      bricks(g, rnd, null, '#4b2418', ['#9a4a30', '#8c4029', '#a5573a', '#7e3a25', '#94462c'], 5);
      noise(g, rnd, ['#3a1a10', '#b86a48'], 14, 0, 0, 32, 32);
      if (v & 1) { rect(g, 0, 0, 32, 6, '#d9ccb1'); rect(g, 0, 0, 32, 2, '#f2e8d2'); rect(g, 0, 6, 32, 2, '#6e5a44'); noise(g, rnd, ['#b9ab8e', '#c8bb9e'], 10, 0, 2, 32, 4); }
    }
  });
  def('plaster', { // the haveli's own walls, cut through: dressed sandstone blocks under old lime-wash (solid)
    kind: 'solid', seeds: 4, gen: function (g, f, v, s) {
      var rnd = D.rng(200 + s * 7), base = '#a8957c';
      rect(g, 0, 0, 32, 32, '#5e5246');
      for (var r = 0; r < 2; r++) {
        var y0 = r * 16, split = (s + r) % 2 ? [[0, 20], [21, 11]] : [[0, 11], [12, 20]];
        split.forEach(function (b2) {
          var c = D.mix(base, rnd() < 0.5 ? '#8c7a64' : '#b8a88e', rnd() * 0.5);
          rect(g, b2[0], y0, b2[1], 15, c); rect(g, b2[0], y0, b2[1], 1, D.mix(c, '#fff0d8', 0.28)); rect(g, b2[0], y0 + 14, b2[1], 1, D.mix(c, '#000000', 0.25));
          rect(g, b2[0] + b2[1] - 1, y0 + 1, 1, 13, D.mix(c, '#000000', 0.15));
        });
      }
      noise(g, rnd, ['#9a876e', '#b4a188', '#8e7c66'], 26, 0, 0, 32, 32);
      if (s === 1) for (var y = 5; y < 26; y++) rect(g, 9 + Math.round(Math.sin(y / 2.6) * 1.6), y, 1, 1, '#6a5c4c');        // a hairline crack
      if (s === 2) { rect(g, 20, 17, 7, 6, '#8a7862'); rect(g, 21, 18, 5, 4, '#7a6a56'); }                                  // a chipped face
      rect(g, 0, 0, 2, 32, 'rgba(255,240,216,0.10)'); rect(g, 29, 0, 3, 32, 'rgba(20,10,20,0.22)');
      if (v & 1) { rect(g, 0, 0, 32, 6, '#c4b298'); rect(g, 0, 0, 32, 1, '#e6d8be'); rect(g, 0, 6, 32, 1, '#544a40'); for (var x = 3; x < 32; x += 8) rect(g, x, 2, 4, 2, '#a8957c'); }
    }
  });
  // the haveli's front gate, shut: two tiles of studded teak under a pointed arch (solid)
  function gateLeaf(g, top) {
    rect(g, 0, 0, 32, 32, '#5a3418');
    for (var x = 0; x < 32; x += 8) { rect(g, x, 0, 1, 32, '#3a200c'); rect(g, x + 1, 0, 1, 32, '#6e4424'); }
    rect(g, 15, 0, 2, 32, '#2a1608');                                              // where the two leaves meet
    rect(g, 0, 0, 2, 32, '#3a200c'); rect(g, 30, 0, 2, 32, '#3a200c');
    var bands = top ? [22] : [4, 24];
    bands.forEach(function (y) {
      rect(g, 0, y, 32, 4, '#26262c'); rect(g, 0, y, 32, 1, '#4a4a54');
      for (var sx = 3; sx < 32; sx += 8) { rect(g, sx, y + 1, 2, 2, '#d8b040'); rect(g, sx, y + 1, 1, 1, '#fff0a0'); }
    });
    if (top) {                                                                     // plaster spandrels above a pointed arch
      for (var ax = 0; ax < 32; ax++) {
        var dx = Math.abs(ax - 15.5), h = Math.round(1 + dx * dx / 16);            // the arch line
        rect(g, ax, 0, 1, h, '#d8c9a4'); rect(g, ax, h, 1, 1, '#8a7a58');
      }
      rect(g, 0, 0, 32, 1, '#efe4c6');
    } else {
      [[9, 13], [22, 13]].forEach(function (r) { ell(g, r[0], r[1], 3.5, 3.5, '#d8b040'); ell(g, r[0], r[1], 2, 2, '#5a3418'); rect(g, r[0] - 1, r[1] - 5, 2, 2, '#d8b040'); });   // ring handles
      rect(g, 0, 29, 32, 3, '#3a200c');                                            // the sill
      for (var cx = 9; cx <= 22; cx += 2) { rect(g, cx, 16 + ((cx - 9) % 4 ? 1 : 0) + Math.round(Math.sin((cx - 9) / 13 * Math.PI) * 3), 2, 2, (cx - 9) % 4 ? '#8e8e9a' : '#c4c4d0'); }   // a chain through the rings
      rect(g, 13, 21, 6, 6, '#c8a030'); rect(g, 13, 21, 6, 1, '#fff0a0'); rect(g, 15, 23, 2, 2, '#3a2408'); rect(g, 14, 18, 1, 3, '#9a9aa6'); rect(g, 17, 18, 1, 3, '#9a9aa6'); rect(g, 14, 18, 4, 1, '#c4c4d0');   // and a padlock
    }
  }
  def('gateT', { kind: 'solid', gen: function (g) { gateLeaf(g, true); } });
  def('gateB', { kind: 'solid', gen: function (g) { gateLeaf(g, false); } });
  // The floor between two storeys, cut through: stone flags on top, joists with their ends showing, and a moulded
  // cornice where it meets the room below.
  def('stone', {
    kind: 'solid', seeds: 4, gen: function (g, f, v, s) {
      var rnd = D.rng(300 + s * 5);
      rect(g, 0, 0, 32, 32, '#5a4844');
      noise(g, rnd, ['#52423e', '#62504a', '#4c3c3a'], 34, 0, 5, 32, 17, 2);
      // joist ends, two a tile
      [3, 19].forEach(function (x) {
        rect(g, x, 8, 10, 10, '#30201a'); rect(g, x + 1, 9, 8, 8, '#5c4030'); rect(g, x + 1, 9, 8, 1, '#765640'); rect(g, x + 1, 16, 8, 1, '#402a20');
        rect(g, x + 3, 11, 4, 4, '#4e3628'); rect(g, x + 4, 12, 2, 2, '#3c281e');
      });
      // cornice
      rect(g, 0, 22, 32, 3, '#a08a74'); rect(g, 0, 22, 32, 1, '#c4ae94');
      rect(g, 0, 25, 32, 4, '#7c6858'); for (var x2 = 1; x2 < 32; x2 += 4) rect(g, x2, 26, 2, 3, '#56463c');
      rect(g, 0, 29, 32, 3, '#4a3c36'); rect(g, 0, 31, 32, 1, '#2a2020');
      if (v & 1) {                                                                 // the floor above
        rect(g, 0, 0, 32, 5, '#94806c'); rect(g, 0, 0, 32, 1, '#c8b49a'); rect(g, 0, 1, 32, 1, '#ac9880'); rect(g, 0, 5, 32, 1, '#2a2020');
        rect(g, (s % 2) ? 9 : 22, 0, 1, 5, '#5e5044');
      }
    }
  });
  def('stairfill', { // the masonry a flight of stairs stands on
    kind: 'solid', seeds: 3, gen: function (g, f, v, s) {
      var rnd = D.rng(330 + s * 5);
      rect(g, 0, 0, 32, 32, '#54433f');
      for (var y = 0; y < 32; y += 16) { rect(g, 0, y + 15, 32, 1, '#3a2c2a'); rect(g, 0, y, 32, 1, '#655450'); rect(g, ((y / 16 + s) % 2) ? 10 : 24, y, 1, 15, '#3a2c2a'); }
      noise(g, rnd, ['#4c3c38', '#5e4c46', '#463634'], 30, 0, 0, 32, 32, 2);
    }
  });
  function stairs(g, prof, s) {
    var rnd = D.rng(400 + s), right = prof === PR;
    for (var x = 0; x < 32; x++) rect(g, x, prof[x], 1, 32 - prof[x], '#54433f');
    noise(g, rnd, ['#4c3c38', '#5e4c46'], 22, 0, 8, 32, 24, 2);
    for (var k = 0; k < 4; k++) {
      var x0 = right ? k * 8 : 24 - k * 8, top = prof[x0];
      rect(g, x0, top, 8, 8, '#6e5a50');                                           // the riser
      rect(g, right ? x0 : x0 + 7, top + 3, 1, 5, '#8a7466');                      // its lit edge
      rect(g, x0, top + 7, 8, 1, '#3a2c2a');
      rect(g, x0, top, 8, 2, '#c2ac92'); rect(g, x0, top, 8, 1, '#e4d2b8');        // the tread, pale along its front
      rect(g, x0, top + 2, 8, 1, '#3a2a26');                                       // and its shadow on the riser
    }
    for (var x2 = 0; x2 < 32; x2++) g.clearRect(x2, 0, 1, prof[x2]);
  }
  def('stairR', { kind: 'stairs', profile: PR, seeds: 2, gen: function (g, f, v, s) { stairs(g, PR, s); } });
  def('stairL', { kind: 'stairs', profile: PL, seeds: 2, gen: function (g, f, v, s) { stairs(g, PL, s); } });
  // Floorboards over a stairwell. They carry anyone who walks across; coming up the stairs passes through them, and so
  // does Dave when he holds DOWN (engine: hatch, lid). The top stair of each flight is boarded over the same way.
  function boards(g, s) {
    rect(g, 0, 0, 32, 6, '#7a4e2e'); rect(g, 0, 0, 32, 1, '#b08050'); rect(g, 0, 1, 32, 1, '#946638'); rect(g, 0, 5, 32, 1, '#3a2010');
    for (var x = (s ? 5 : 0); x < 32; x += 11) { rect(g, x, 0, 1, 5, '#4a2c18'); rect(g, x + 2, 2, 1, 1, '#2a1608'); rect(g, x + 8, 3, 1, 1, '#2a1608'); }
    rect(g, 0, 6, 32, 1, 'rgba(0,0,0,0.35)');
  }
  def('planks', { kind: 'oneway', hatch: true, seeds: 2, gen: function (g, f, v, s) { boards(g, s); } });
  def('stairRtop', { kind: 'stairs', profile: PR, lid: true, hatch: true, seeds: 2, gen: function (g, f, v, s) { stairs(g, PR, s); boards(g, s); } });
  def('stairLtop', { kind: 'stairs', profile: PL, lid: true, hatch: true, seeds: 2, gen: function (g, f, v, s) { stairs(g, PL, s); boards(g, s); } });
  // A sandook: an iron-bound trunk, one tile, solid. Indoors it does what a stall does on the street.
  def('sandook', {
    kind: 'solid', chest: true, seeds: 2, gen: function (g, f, v, s) {
      var wood = s ? '#6e4426' : '#7a4a28', dark = D.mix(wood, '#000000', 0.35), lite = D.mix(wood, '#ffd8a0', 0.25);
      rect(g, 0, 0, 32, 32, '#2a180c');
      rect(g, 1, 9, 30, 22, wood); for (var y = 14; y < 31; y += 6) rect(g, 1, y, 30, 1, dark);              // the box, in planks
      rect(g, 1, 1, 30, 8, lite); rect(g, 2, 0, 28, 1, lite); rect(g, 1, 1, 30, 1, D.mix(lite, '#ffffff', 0.25)); rect(g, 1, 8, 30, 1, dark);   // the lid
      [5, 24].forEach(function (x) { rect(g, x, 0, 3, 32, '#4a4a56'); rect(g, x, 0, 1, 32, '#6e6e7c'); for (var y2 = 3; y2 < 32; y2 += 7) rect(g, x + 1, y2, 1, 1, '#c8c8d4'); });   // iron bands, riveted
      rect(g, 14, 6, 4, 8, '#b8902e'); rect(g, 14, 6, 4, 1, '#f0d060'); rect(g, 15, 10, 2, 2, '#2a180c');     // the hasp
      rect(g, 0, 31, 32, 1, '#1a0e06');
      if (v === 9) {                                                                                          // sprung open by two squirts: the lid stands up at the back, the lining shows
        rect(g, 1, 0, 30, 9, '#120a06'); rect(g, 2, 4, 28, 5, '#5a1420'); rect(g, 2, 4, 28, 1, '#8a2030');
        rect(g, 1, 0, 30, 3, lite); rect(g, 1, 0, 30, 1, D.mix(lite, '#ffffff', 0.3)); rect(g, 1, 3, 30, 1, dark);
        [5, 24].forEach(function (x) { rect(g, x, 0, 3, 3, '#6e6e7c'); });
        rect(g, 14, 9, 4, 6, '#b8902e'); rect(g, 15, 12, 2, 2, '#2a180c');                                    // the hasp hangs loose
      }
    }
  });
  // The roof of the house next door. Its parapet is painted scenery; this is the line Dave can stand on (one-way).
  def('rooftop', { kind: 'oneway', gen: function (g) { rect(g, 0, 0, 32, 1, 'rgba(244,226,190,0.75)'); rect(g, 0, 1, 32, 2, 'rgba(40,26,20,0.4)'); } });
  // A grille set in the haveli's wall (solid): iron bars in a stone surround, with the light of the room behind it.
  def('grille', {
    kind: 'solid', gen: function (g, f, v, s) {
      rect(g, 0, 0, 32, 32, '#5e5246'); rect(g, 0, 0, 32, 31, '#a8957c'); rect(g, 0, 0, 32, 1, '#cdbda2'); rect(g, 31, 0, 1, 32, '#8c7a64');
      rect(g, 3, 2, 26, 28, '#6e5e4e'); rect(g, 3, 2, 26, 1, '#cdbda2'); rect(g, 3, 29, 26, 1, '#4a3e34');           // the surround, cut into the stone
      rect(g, 5, 4, 22, 24, '#3a2608'); rect(g, 6, 5, 20, 22, '#7a5612'); rect(g, 8, 7, 16, 18, '#b8862a'); rect(g, 11, 10, 10, 12, '#e8b84a');   // lamplight from inside
      for (var x = 9; x < 26; x += 5) { rect(g, x, 4, 2, 24, '#17131c'); rect(g, x, 4, 1, 24, '#3a3442'); }           // bars
      for (var y = 9; y < 26; y += 7) { rect(g, 5, y, 22, 2, '#17131c'); rect(g, 5, y, 22, 1, '#3a3442'); }
      for (var x2 = 9; x2 < 26; x2 += 5) for (var y2 = 9; y2 < 26; y2 += 7) rect(g, x2, y2, 2, 2, '#6e6878');        // rivets where they cross
    }
  });
  def('beam', { // wooden balcony beam: jump-through platform
    kind: 'oneway', seeds: 2, gen: function (g, f, v, s) {
      rect(g, 0, 0, 32, 7, '#6a4026'); rect(g, 0, 0, 32, 2, '#9a6a3e'); rect(g, 0, 6, 32, 1, '#3a2010');
      for (var x = (s ? 4 : 12); x < 32; x += 16) { rect(g, x, 7, 3, 6, '#5a3420'); rect(g, x - 2, 12, 7, 2, '#5a3420'); }
      rect(g, 0, 2, 32, 1, '#7a4e2e');
    }
  });
  def('tank', { // the black plastic water tank on every Delhi roof (solid)
    kind: 'solid', seeds: 2, gen: function (g, f, v, s) {
      rect(g, 0, 0, 32, 32, '#1a1a1e');
      for (var y = 4; y < 32; y += 7) { rect(g, 0, y, 32, 2, '#2c2c34'); rect(g, 0, y + 2, 32, 1, '#0c0c10'); }
      rect(g, s ? 0 : 4, 0, 3, 32, '#3a3a44');
      if (v & 1) { g.clearRect(0, 0, 32, 6); rect(g, 2, 2, 28, 4, '#1a1a1e'); rect(g, 8, 0, 16, 3, '#26262e'); rect(g, 2, 2, 28, 1, '#3a3a44'); }
      if (s === 1 && !(v & 1)) { rect(g, 6, 12, 20, 6, '#26262e'); rect(g, 8, 14, 16, 2, '#3e3e48'); }
    }
  });
  def('shutter', {
    kind: 'solid', seeds: 3, gen: function (g, f, v, s) {
      var base = ['#7a828c', '#8a6a5a', '#5a7a8a'][s];
      rect(g, 0, 0, 32, 32, base);
      for (var y = 2; y < 32; y += 3) rect(g, 0, y, 32, 1, D.mix(base, '#000000', 0.3));
      rect(g, 0, 0, 2, 32, '#3a3a40'); rect(g, 30, 0, 2, 32, '#3a3a40'); rect(g, 14, 26, 4, 3, '#d0b040');
      if (v & 1) { rect(g, 0, 0, 32, 6, ['#c83a2a', '#2a6ac8', '#e8a020'][s]); rect(g, 2, 2, 28, 2, '#ffffff'); }
    }
  });

  // The lane outside: worn setts along the top, rubble and old brick under them (solid)
  def('road', {
    kind: 'solid', seeds: 6, gen: function (g, f, v, s) {
      var rnd = D.rng(900 + s * 17), top = v & 1;
      rect(g, 0, 0, 32, 32, top ? '#2c2630' : '#221c26');
      for (var i = 0; i < (top ? 5 : 7); i++) {                                    // stones and brick ends in the fill
        var bx = Math.floor(rnd() * 28), by = (top ? 10 : 1) + Math.floor(rnd() * (top ? 19 : 28)), bw = 3 + Math.floor(rnd() * 5), c = rnd() < 0.35 ? '#4a302c' : (rnd() < 0.5 ? '#3a3440' : '#332c38');
        rect(g, bx, by, bw, 2 + Math.floor(rnd() * 2), c); rect(g, bx, by, bw, 1, D.mix(c, '#ffffff', 0.1));
      }
      noise(g, rnd, ['#1e1822', '#342c38'], 16, 0, top ? 9 : 0, 32, top ? 23 : 32);
      if (!top) return;
      var xs = s % 2 ? [0, 7, 15, 24] : [0, 9, 17, 25];                            // the setts
      xs.forEach(function (x0, i2) {
        var x1 = (xs[i2 + 1] || 32) - 1, c2 = ['#6c6676', '#625c6c', '#757082', '#5c5666'][(i2 + s) % 4];
        rect(g, x0, 1, x1 - x0, 7, c2); rect(g, x0, 0, x1 - x0, 1, D.mix(c2, '#ffffff', 0.32)); rect(g, x0 + 1, 1, x1 - x0 - 2, 1, D.mix(c2, '#ffffff', 0.14));
        rect(g, x0, 7, x1 - x0, 1, D.mix(c2, '#000000', 0.3)); rect(g, x1, 0, 1, 8, '#2a2430');
      });
      rect(g, 0, 8, 32, 1, '#18141c');
      if (s === 2) { rect(g, 4, 0, 22, 2, '#2e3a5c'); rect(g, 6, 0, 9, 1, '#8ea4d8'); rect(g, 19, 1, 4, 1, '#56689a'); }             // a puddle, with the sky in it
      if (s === 4) { rect(g, 9, 0, 14, 3, '#1c1820'); for (var gx = 10; gx < 23; gx += 3) rect(g, gx, 0, 1, 3, '#565060'); }       // a drain grating
    }
  });
  // The haveli's ground floor: sandstone flags on a rubble footing (solid)
  def('flag', {
    kind: 'solid', seeds: 4, gen: function (g, f, v, s) {
      var rnd = D.rng(940 + s * 13), top = v & 1;
      rect(g, 0, 0, 32, 32, top ? '#3a2c2c' : '#2a2022');
      for (var y = top ? 9 : 1; y < 30; y += 10) for (var x = ((y + s) % 3) * 5 - 6; x < 32; x += 17) { rect(g, x, y, 15, 8, top ? '#4a3a38' : '#382c2c'); rect(g, x, y, 15, 1, top ? '#5c4a46' : '#443636'); }
      noise(g, rnd, ['#2e2424', '#463836'], 14, 0, top ? 9 : 0, 32, top ? 23 : 32);
      if (!top) return;
      rect(g, 0, 0, 32, 7, '#927a66'); rect(g, 0, 0, 32, 1, '#cdb89c'); rect(g, 0, 1, 32, 1, '#aa9278'); rect(g, 0, 6, 32, 1, '#6a5648'); rect(g, 0, 7, 32, 2, '#1e1618');
      rect(g, s % 2 ? 15 : 0, 0, 1, 7, '#5c4a40');
      if (s === 3) { rect(g, 20, 2, 5, 1, '#6a5648'); rect(g, 23, 3, 3, 1, '#6a5648'); }
    }
  });
  // Painted once at full size, cut into tiles: a cart or a tank is drawn across several cells (def.span).
  var bigCache = {};
  function big(key, w, h, fn) { if (!bigCache[key]) { var c = D.makeCanvas(w, h); fn(D.ctx(c)); bigCache[key] = c; } return bigCache[key]; }
  // A thela: the flat hand cart every lane has, parked. Its deck is the platform (solid, two tiles).
  function thela(g) {
    function wheel(cx) {
      ell(g, cx, 20, 11.5, 11.5, '#141216'); ell(g, cx, 20, 9.5, 9.5, '#6e6a74'); ell(g, cx, 20, 8, 8, '#221c22');
      for (var a = 0; a < 8; a++) limb(g, [cx, 20], [cx + Math.cos(a * Math.PI / 4) * 8, 20 + Math.sin(a * Math.PI / 4) * 8], 1, 1, '#8a8690', false);
      ell(g, cx, 20, 2.5, 2.5, '#c8a850'); rect(g, cx - 1, 19, 1, 1, '#fff0b0');
    }
    rect(g, 4, 7, 56, 3, '#2a1a10'); rect(g, 30, 9, 4, 14, '#3a2416');                 // the frame under the deck, and its prop
    rect(g, 22, 10, 20, 14, '#7c6a48'); rect(g, 22, 10, 20, 1, '#a08c62'); rect(g, 24, 13, 16, 1, '#5e4e34'); rect(g, 24, 18, 16, 1, '#5e4e34'); rect(g, 30, 10, 1, 14, '#5e4e34');   // a sack slung under it
    wheel(13); wheel(51);
    rect(g, 0, 0, 64, 7, '#7a5230'); rect(g, 0, 0, 64, 1, '#d0a068'); rect(g, 0, 1, 64, 1, '#a87840'); rect(g, 0, 6, 64, 1, '#3a2010');   // the deck
    for (var x = 9; x < 64; x += 13) { rect(g, x, 1, 1, 5, '#56361c'); rect(g, x + 3, 3, 1, 1, '#2a1608'); }
    rect(g, 0, 1, 2, 6, '#56361c'); rect(g, 62, 1, 2, 6, '#56361c');
    rect(g, 0, 31, 64, 1, 'rgba(0,0,0,0.35)');
  }
  def('thela', {
    kind: 'solid', span: true, noEdge: true, gen: function (g, f, v) { g.drawImage(big('thela', 64, 32, thela), (v & 2) ? -32 : 0, 0); }
  });
  // Packing crates, one to a tile, for the back lane (solid)
  def('peti', {
    kind: 'solid', chest: true, seeds: 3, gen: function (g, f, v, s) {
      var wood = ['#8a643a', '#7a5a38', '#93703f'][s], dk = D.mix(wood, '#000000', 0.42), lt = D.mix(wood, '#ffe0a8', 0.3);
      rect(g, 0, 0, 32, 32, dk); rect(g, 1, 1, 30, 30, wood);
      for (var y = 7; y < 31; y += 6) rect(g, 1, y, 30, 1, D.mix(wood, '#000000', 0.25));
      rect(g, 1, 1, 30, 5, lt); rect(g, 1, 1, 30, 1, D.mix(lt, '#ffffff', 0.3)); rect(g, 1, 5, 30, 1, dk);        // the lid
      rect(g, 1, 6, 4, 25, D.mix(wood, '#000000', 0.15)); rect(g, 27, 6, 4, 25, D.mix(wood, '#000000', 0.15)); rect(g, 5, 6, 1, 25, dk); rect(g, 26, 6, 1, 25, dk);
      if (s === 0) limb(g, [6, 29], [25, 8], 3, 3, D.mix(wood, '#000000', 0.2), false);
      if (s === 1) { rect(g, 12, 12, 8, 2, dk); rect(g, 15, 10, 2, 9, dk); poly(g, [[16, 8], [20, 12], [12, 12]], dk); }                    // this way up
      if (s === 2) { rect(g, 9, 14, 14, 9, '#d8c9a0'); rect(g, 10, 16, 12, 1, '#7a2a1a'); rect(g, 10, 18, 9, 1, '#7a2a1a'); rect(g, 10, 20, 11, 1, '#3a3a5a'); }   // a pasted label
      [[2, 8], [29, 8], [2, 28], [29, 28]].forEach(function (n) { rect(g, n[0], n[1], 1, 1, '#d8d0c0'); });
      if (v === 9) { rect(g, 7, 9, 18, 9, '#120a06'); rect(g, 8, 13, 16, 5, '#c9b88a'); rect(g, 8, 13, 16, 1, '#e8dcb0'); limb(g, [6, 20], [14, 24], 3, 3, lt, false); rect(g, 24, 10, 2, 6, lt); }      // a board prised off: straw inside, the board hanging
      rect(g, 0, 31, 32, 1, '#1a0e06');
    }
  });
  // The black plastic tank every Delhi roof carries, on a stand, with its pipes (solid, two tiles by two)
  function tanki(g) {
    rect(g, 5, 48, 54, 4, '#8c8a94'); rect(g, 5, 48, 54, 1, '#bcbac4'); rect(g, 5, 51, 54, 1, '#4e4c58');          // the slab it sits on
    [[7, 12], [45, 12]].forEach(function (pr) {                                                                   // two brick piers
      rect(g, pr[0], 52, pr[1], 12, '#7a4030');
      for (var y = 52; y < 64; y += 4) { rect(g, pr[0], y + 3, pr[1], 1, '#4a2218'); rect(g, pr[0] + ((y / 4) % 2 ? 4 : 8), y, 1, 3, '#4a2218'); }
      rect(g, pr[0], 52, 1, 12, '#9a5a44');
    });
    rect(g, 19, 52, 26, 12, '#14101a');                                                                            // dark under it
    rect(g, 26, 55, 12, 3, '#a8a6b0'); rect(g, 26, 55, 12, 1, '#d0ced8'); rect(g, 30, 52, 3, 3, '#a8a6b0'); rect(g, 34, 58, 3, 6, '#a8a6b0');   // the outlet, with a valve
    rect(g, 29, 53, 6, 2, '#c8a030');
    for (var x = 4; x < 60; x++) {                                                                                 // the tank: a drum, lit from the left
      var t = (x - 4) / 55, c = t < 0.08 ? '#15151b' : t < 0.2 ? '#33333f' : t < 0.3 ? '#55556a' : t < 0.42 ? '#3b3b49' : t < 0.75 ? '#25252f' : t < 0.92 ? '#191920' : '#0e0e13';
      var inset = x < 7 ? 7 - x : x > 56 ? x - 56 : 0;
      rect(g, x, 3 + inset, 1, 45 - inset, c);
    }
    for (var y2 = 10; y2 < 46; y2 += 8) { rect(g, 4, y2, 56, 1, 'rgba(255,255,255,0.10)'); rect(g, 4, y2 + 1, 56, 2, 'rgba(0,0,0,0.30)'); }
    rect(g, 7, 2, 50, 2, '#3e3e4c'); rect(g, 7, 2, 50, 1, '#62627a');                                              // its flat top
    rect(g, 23, 0, 18, 3, '#2a2a34'); rect(g, 23, 0, 18, 1, '#55556a');                                            // and the lid
    D.text(g, '1000 L', 33, 27, 'rgba(210,214,230,0.5)', { align: 'center' });
    rect(g, 59, 6, 3, 58, '#9c9aa6'); rect(g, 59, 6, 1, 58, '#c8c6d0'); rect(g, 52, 4, 10, 3, '#9c9aa6'); rect(g, 52, 4, 10, 1, '#c8c6d0');   // the pipe that fills it
    rect(g, 58, 22, 5, 2, '#6a6874'); rect(g, 58, 44, 5, 2, '#6a6874');
  }
  def('tanki', {
    kind: 'solid', span: true, noEdge: true, gen: function (g, f, v) { g.drawImage(big('tanki', 64, 64, tanki), (v & 2) ? -32 : 0, (v & 1) ? 0 : -32); }
  });

  // ---------- background (non-solid) ----------
  def('bgbrick', { // facades of the lane, seen behind the action
    kind: 'decor', seeds: 4, gen: function (g, f, v, s) {
      var rnd = D.rng(500 + s * 9);
      bricks(g, rnd, null, '#2a140e', ['#5a2a1c', '#4e2418', '#623020', '#482014'], 5);
      if (s === 3) { rect(g, 8, 6, 16, 20, '#1a0e08'); rect(g, 10, 8, 12, 16, rnd() < 0.5 ? '#ffb850' : '#2a3a5a'); for (var x = 12; x < 22; x += 3) rect(g, x, 8, 1, 16, '#3a2010'); }
    }
  });
  def('bgtop', { // top storey of a lane facade, with a parapet against the sky
    kind: 'decor', seeds: 4, gen: function (g, f, v, s) {
      var rnd = D.rng(520 + s * 9);
      bricks(g, rnd, null, '#2a140e', ['#5a2a1c', '#4e2418', '#623020', '#482014'], 5);
      g.clearRect(0, 0, 32, 10);
      for (var x = 0; x < 32; x += 8) rect(g, x + 1, 4, 5, 6, '#4e2418');
      rect(g, 0, 10, 32, 3, '#6e3a26'); rect(g, 0, 10, 32, 1, '#8a5236'); rect(g, 0, 13, 32, 1, '#24100a');
      if (s === 1) { rect(g, 20, 0, 2, 10, '#2a2030'); rect(g, 14, 2, 14, 2, '#2a2030'); }
      if (s === 2) { rect(g, 6, -2, 18, 12, '#14100f'); rect(g, 6, 0, 18, 2, '#2a2422'); rect(g, 6, 5, 18, 1, '#2a2422'); }
    }
  });
  def('kite', {
    kind: 'decor', over: true, seeds: 3, gen: function (g, f, v, s) {
      var cs = [['#ff3b5c', '#ffd23f'], ['#2e8bff', '#ffffff'], ['#22b14c', '#ff9933']][s];
      RG.poly(g, [[16, 4], [26, 15], [16, 26], [6, 15]], cs[0]); RG.poly(g, [[16, 15], [26, 15], [16, 26], [6, 15]], cs[1]);
      RG.limb(g, [16, 4], [16, 26], 1, 1, '#3a2a1a', false); RG.limb(g, [6, 15], [26, 15], 1, 1, '#3a2a1a', false);
      for (var i = 0; i < 4; i++) rect(g, 16 + (i % 2), 27 + i, 2, 1, i % 2 ? cs[0] : cs[1]);
    }
  });
  def('iwall', { // haveli interior: faded indigo lime-wash with damp, cracks, alcoves, cobwebs (seeds 6+ are plain)
    kind: 'decor', seeds: 11, gen: function (g, f, v, s) {
      var rnd = D.rng(600 + s * 11);
      rect(g, 0, 0, 32, 32, '#3a4a78');
      noise(g, rnd, ['#33426c', '#425486', '#2e3b62'], 70, 0, 0, 32, 32, 2);
      if (s === 1) { ell(g, 10, 24, 12, 9, 'rgba(30,26,20,0.35)'); }
      if (s === 2) { rect(g, 9, 6, 14, 18, '#262e4c'); ell(g, 16, 7, 7, 5, '#262e4c'); rect(g, 10, 20, 12, 2, '#5a6a9a'); ell(g, 16, 19, 2.5, 1.5, '#c87a30'); rect(g, 16, 16, 1, 2, '#ffd27a'); }
      if (s === 3) { for (var y = 0; y < 20; y++) rect(g, 22 + Math.round(Math.sin(y / 2) * 1.5), y, 1, 1, '#1e2440'); }
      if (s === 4) { rect(g, 8, 6, 16, 14, '#8a6230'); rect(g, 10, 8, 12, 10, '#2c2a3a'); ell(g, 16, 12, 3, 3, '#6a5a6a'); rect(g, 13, 15, 6, 3, '#6a5a6a'); rect(g, 15, 3, 2, 3, '#4a3a2a'); rect(g, 10, 8, 12, 1, '#4a4660'); }
      if (s === 5) { for (var k = 0; k < 6; k++) { RG.limb(g, [0, 0], [6 + k * 2, 14 - k * 2], 1, 1, 'rgba(220,220,235,0.5)', false); } for (var r = 3; r < 14; r += 4) for (var a = 0; a < 6; a++) rect(g, Math.round(Math.cos(a * 0.25) * r), Math.round(Math.sin(a * 0.25) * r), 1, 1, 'rgba(220,220,235,0.5)'); }
    }
  });
  // The haveli's rooms, one tile for each of the four rows of a storey: a dado at the foot, then old indigo wash
  // that darkens toward the ceiling, with a stencilled border under the cornice. Kept quiet on purpose: everything
  // that matters stands in front of it.
  var WASH = '#2f3856', WASH_D = '#12131f';
  function wash(g, row, s) {            // row 1..3 above the dado; 3 is under the ceiling
    var rnd = D.rng(700 + s * 31 + row * 7);
    for (var y = 0; y < 32; y++) {
      var d = ((3 - row) * 32 + y) / 96, k = 0.5 - d * 0.5, band = Math.floor(k * 12) / 12;      // 0 at the dado, 0.5 at the ceiling, in bands
      rect(g, 0, y, 32, 1, D.mix(WASH, WASH_D, band));
      if (Math.floor((k + 1 / 48) * 12) / 12 !== band) for (var x = (y % 2); x < 32; x += 2) rect(g, x, y, 1, 1, D.mix(WASH, WASH_D, band + 1 / 12));   // dither into the next band
    }
    for (var i = 0; i < 9; i++) rect(g, Math.floor(rnd() * 30), Math.floor(rnd() * 30), 2 + Math.floor(rnd() * 3), 1, rnd() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.07)');
    if (s === 5) for (var y2 = 2; y2 < 30; y2++) rect(g, 20 + Math.round(Math.sin(y2 / 3.1) * 2 + y2 / 9), y2, 1, 1, 'rgba(8,8,18,0.34)');      // one tile in eighteen has a crack
  }
  def('iw1', { kind: 'decor', seeds: 18, gen: function (g, f, v, s) { wash(g, 1, s); } });
  def('iw2', { kind: 'decor', seeds: 18, gen: function (g, f, v, s) { wash(g, 2, s); } });
  def('iw3', {
    kind: 'decor', seeds: 18, gen: function (g, f, v, s) {
      wash(g, 3, s);
      rect(g, 0, 7, 32, 1, 'rgba(176,150,96,0.34)'); rect(g, 0, 15, 32, 1, 'rgba(176,150,96,0.34)');              // a stencilled border, mostly gone
      for (var x = 0; x < 32; x += 8) { var a = (s + x) % 5 === 0 ? 0.1 : 0.3; poly(g, [[x + 4, 9], [x + 7, 11.5], [x + 4, 14], [x + 1, 11.5]], 'rgba(176,150,96,' + a + ')'); rect(g, x + 4, 11, 1, 1, 'rgba(20,20,36,0.7)'); }
    }
  });
  def('iw0', {
    kind: 'decor', seeds: 6, gen: function (g, f, v, s) {
      var rnd = D.rng(760 + s * 5);
      rect(g, 0, 0, 32, 32, '#20353c');
      for (var i = 0; i < 10; i++) rect(g, Math.floor(rnd() * 30), 4 + Math.floor(rnd() * 22), 2 + Math.floor(rnd() * 3), 1, rnd() < 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.09)');
      rect(g, 0, 0, 32, 1, '#8c7c52'); rect(g, 0, 1, 32, 1, '#5e5236'); rect(g, 0, 2, 32, 1, '#101a20');          // the rail along its top
      rect(g, 0, 27, 32, 5, '#16252b'); rect(g, 0, 27, 32, 1, '#2c444c');                                         // the skirting
    }
  });
  def('iwx', { kind: 'decor', seeds: 3, gen: function (g, f, v, s) { rect(g, 0, 0, 32, 32, D.mix(WASH, WASH_D, 0.62)); var rnd = D.rng(790 + s); for (var i = 0; i < 6; i++) rect(g, Math.floor(rnd() * 30), Math.floor(rnd() * 30), 3, 1, 'rgba(0,0,0,0.10)'); } });   // inside a floor, seen through a stairwell
  def('fac', { kind: 'decor', gen: function () {} });      // nothing to draw: marks where a painted facade stands, so that things cast shadows on it
  def('iwall2', { // courtyard ochre wall
    kind: 'decor', seeds: 4, gen: function (g, f, v, s) {
      var rnd = D.rng(650 + s * 3);
      rect(g, 0, 0, 32, 32, '#8a6a3a'); noise(g, rnd, ['#7a5c30', '#9a7a46', '#6e5228'], 60, 0, 0, 32, 32, 2);
      if (s === 1) { rect(g, 0, 12, 32, 6, '#6e8a5a'); for (var x = 0; x < 32; x += 6) ell(g, x + 3, 15, 2, 2, '#c84a6a'); }
      if (s === 2) { ell(g, 20, 10, 10, 8, 'rgba(40,30,20,0.3)'); }
    }
  });
  // The way out to the back lane: a cusped arch in the haveli's stone, two tiles high (archT over archB)
  function archJambs(g) { rect(g, 0, 0, 5, 32, '#a8957c'); rect(g, 27, 0, 5, 32, '#8c7a64'); rect(g, 0, 0, 1, 32, '#c4b298'); rect(g, 4, 0, 1, 32, '#5e5246'); rect(g, 27, 0, 1, 32, '#5e5246'); rect(g, 5, 0, 22, 32, 'rgba(8,6,14,0.35)'); }
  def('arch', {
    kind: 'decor', over: true, gen: function (g) {
      archJambs(g); rect(g, 0, 0, 32, 7, '#a8957c'); rect(g, 0, 0, 32, 1, '#c4b298'); rect(g, 0, 7, 32, 1, '#5e5246');
      for (var i = 0; i < 3; i++) { ell(g, 9 + i * 7, 8, 3.6, 3, '#a8957c'); ell(g, 9 + i * 7, 9, 2.4, 1.6, '#8c7a64'); }
      rect(g, 13, 2, 6, 3, '#8c7a64'); rect(g, 15, 3, 2, 1, '#c4b298');
    }
  });
  def('archB', { kind: 'decor', over: true, gen: function (g) { archJambs(g); rect(g, 0, 26, 6, 6, '#8c7a64'); rect(g, 26, 26, 6, 6, '#7a6a56'); rect(g, 0, 26, 6, 1, '#c4b298'); } });
  def('pillar', {
    kind: 'decor', over: true, seeds: 2, gen: function (g, f, v, s) {
      rect(g, 11, 0, 10, 32, '#c8b088'); rect(g, 11, 0, 3, 32, '#e0caa0'); rect(g, 19, 0, 2, 32, '#8a7050');
      for (var y = (s ? 2 : 10); y < 32; y += 16) { rect(g, 9, y, 14, 3, '#d8c098'); rect(g, 9, y + 3, 14, 1, '#7a6040'); }
    }
  });
  def('lantern', {
    kind: 'decor', over: true, frames: 4, gen: function (g, f) {
      rect(g, 15, 0, 2, 8, '#2a2022');
      ell(g, 16, 16, 9 + (f % 2), 9 + (f % 2), 'rgba(255,190,90,0.12)');
      rect(g, 11, 8, 10, 3, '#3a2a1a'); rect(g, 10, 11, 12, 10, '#c83a2a'); rect(g, 12, 12, 8, 8, ['#ffd27a', '#ffe9a0', '#ffc860', '#ffe090'][f]); rect(g, 11, 21, 10, 2, '#3a2a1a');
      rect(g, 15, 23, 2, 4, '#ffb030');
    }
  });
  def('cobweb', {
    kind: 'decor', over: true, seeds: 2, gen: function (g, f, v, s) {
      var col = 'rgba(225,225,240,0.55)', fx = s ? -1 : 1, ox = s ? 31 : 0;
      for (var k = 0; k < 5; k++) RG.limb(g, [ox, 0], [ox + fx * (6 + k * 6), 26 - k * 6], 1, 1, col, false);
      for (var r = 6; r < 26; r += 6) for (var a = 0; a <= 8; a++) { var an = a / 8 * Math.PI / 2; rect(g, Math.round(ox + fx * Math.cos(an) * r), Math.round(Math.sin(an) * r), 1, 1, col); }
    }
  });
  def('wire', {
    kind: 'decor', over: true, seeds: 2, gen: function (g, f, v, s) {
      [[s ? 6 : 10, 3], [s ? 16 : 20, 5], [s ? 26 : 28, 2]].forEach(function (w, i) {
        for (var x = 0; x < 32; x++) rect(g, x, w[0] + Math.round(Math.sin(x / 31 * Math.PI) * w[1]), 1, 1, i === 1 ? '#4a3a4a' : '#2a2030');
      });
    }
  });
  def('jharokha', { // carved overhanging window (exterior background)
    kind: 'decor', over: true, gen: function (g) {
      rect(g, 4, 6, 24, 22, '#b86a3a'); rect(g, 7, 9, 18, 16, '#2a1a12'); ell(g, 16, 9, 9, 5, '#b86a3a'); ell(g, 16, 10, 8, 4, '#2a1a12');
      for (var x = 9; x < 24; x += 3) rect(g, x, 12, 1, 12, '#5a3a22');
      rect(g, 8, 18, 16, 6, '#ffc861'); for (var x2 = 9; x2 < 24; x2 += 3) rect(g, x2, 18, 1, 6, '#5a3a22');
      rect(g, 2, 27, 28, 3, '#d88a4a'); rect(g, 6, 30, 3, 2, '#8a4a2a'); rect(g, 23, 30, 3, 2, '#8a4a2a'); ell(g, 16, 4, 10, 4, '#c87a46');
    }
  });
  def('sign', {
    kind: 'decor', over: true, seeds: 3, gen: function (g, f, v, s) {
      var c = [['#ffd23f', '#c83a2a'], ['#ffffff', '#2a6ac8'], ['#fff0c0', '#2a8a4a']][s];
      rect(g, 1, 8, 30, 16, c[1]); rect(g, 2, 9, 28, 14, c[0]); rect(g, 1, 8, 30, 1, '#ffffff');
      var words = ['CHAI', 'PAAN', 'SONA'][s];
      D.text(g, words, 16, 13, c[1], { align: 'center' });
      rect(g, 6, 24, 1, 3, '#3a3030'); rect(g, 25, 24, 1, 3, '#3a3030');
    }
  });
  def('grill', { // wrought-iron balcony railing (in front, non-solid)
    kind: 'decor', over: true, gen: function (g) {
      rect(g, 0, 10, 32, 2, '#2a2a30'); rect(g, 0, 30, 32, 2, '#2a2a30');
      for (var x = 2; x < 32; x += 6) { rect(g, x, 12, 1, 18, '#2a2a30'); ell(g, x + 3, 20, 2, 3, 'rgba(0,0,0,0)'); }
      for (var x2 = 5; x2 < 32; x2 += 6) RG.ell(g, x2, 21, 2, 3, '#3a3a42');
    }
  });

  // ---------- tile access ----------
  T.get = function (name, variant, seed, frame) {
    var d = T.def[name]; if (!d) return null;
    seed = (seed || 0) % d.seeds; frame = (frame || 0) % d.frames; variant = variant || 0;
    var key = name + '|' + variant + '|' + seed + '|' + frame, c = T.cache[key];
    if (!c) { c = D.makeCanvas(TS, TS); d.gen(D.ctx(c), frame, variant, seed); T.cache[key] = c; }
    return c;
  };

  // ---------- items (24x24, drawn in a 32px cell) ----------
  function cv(w, h, fn) { var c = D.makeCanvas(w, h); fn(D.ctx(c)); return c; }
  T.buildItems = function () {
    var I = T.items = {};
    I.golgappa = RG.outline(cv(24, 24, function (g) {
      ell(g, 12, 13, 9, 8.5, '#d79a42'); ell(g, 11, 12, 8, 7.5, '#f0bf63'); ell(g, 8, 9, 3, 2.4, '#fff0c4');
      ell(g, 12, 8, 4.5, 2.6, '#6a3a12'); ell(g, 12, 8.4, 3.4, 1.8, '#5ac24a'); rect(g, 10, 8, 2, 1, '#a8f090');
      ell(g, 15, 17, 3, 2, '#c08032');
    }), '#2a160a');
    // A Metro token: a blue disc in a gold rim, stamped with an M. (It was a plain blue disc with a pale cross, which
    // read as a health pickup, and was lost on a blue wall.)
    I.token = RG.outline(cv(24, 24, function (g) {
      ell(g, 12, 13, 10.5, 10, '#9a6a10'); ell(g, 12, 12, 10.5, 10, '#f2c230'); ell(g, 11, 11, 8.5, 8, '#ffe27a'); ell(g, 12, 12, 8, 7.6, '#f2c230');
      ell(g, 12, 12, 7, 6.6, '#1c4aa8'); ell(g, 12, 11.5, 6.4, 5.8, '#2f68dc');
      [[8, 8, 2, 8], [14, 8, 2, 8], [10, 9, 1, 2], [13, 9, 1, 2], [11, 10, 2, 3]].forEach(function (r) { rect(g, r[0], r[1], r[2], r[3], '#ffffff'); });       // M
      rect(g, 8, 16, 2, 1, '#bcd2ff'); rect(g, 14, 16, 2, 1, '#bcd2ff');
      ell(g, 6.5, 6, 2, 1.3, '#fff8d8');
    }), '#3a2204');
    I.jalebi = RG.outline(cv(24, 24, function (g) {
      for (var t = 0; t <= Math.PI * 4.4; t += 0.04) { var r = 1.4 + t * 0.72, x = 12 + Math.cos(t) * r, y = 12 + Math.sin(t) * r * 0.9; ell(g, x, y, 1.9, 1.9, '#c86a00'); }
      for (var t2 = 0; t2 <= Math.PI * 4.4; t2 += 0.04) { var r2 = 1.4 + t2 * 0.72; rect(g, Math.round(12 + Math.cos(t2) * r2 - 0.5), Math.round(12 + Math.sin(t2) * r2 * 0.9 - 1), 1, 1, '#ff9a1a'); }
      for (var t3 = 0.5; t3 <= Math.PI * 4.4; t3 += 1.1) { var r3 = 1.4 + t3 * 0.72; rect(g, Math.round(12 + Math.cos(t3) * r3 - 1), Math.round(12 + Math.sin(t3) * r3 * 0.9 - 1), 1, 1, '#ffe08a'); }
    }), '#4a2000');
    I.samosa = RG.outline(cv(24, 24, function (g) {
      poly(g, [[12, 2], [22, 21], [2, 21]], '#c48535'); poly(g, [[12, 2], [16, 21], [2, 21]], '#e9b45a'); poly(g, [[12, 2], [14, 8], [6, 18]], '#ffd78a');
      for (var x = 3; x < 22; x += 3) rect(g, x, 20, 2, 2, '#9a5a1a'); ell(g, 20, 21, 3, 1.6, '#3fa34d');
    }), '#4a2a08');
    I.kulfi = RG.outline(cv(24, 24, function (g) {
      rect(g, 11, 16, 3, 8, '#c99556'); rect(g, 13, 16, 1, 8, '#94693a');
      poly(g, [[6, 4], [18, 4], [16, 17], [8, 17]], '#f7e7c1'); ell(g, 12, 4, 6, 3, '#f7e7c1'); poly(g, [[14, 4], [18, 4], [16, 17], [13, 17]], '#dcbf86');
      [[9, 7], [13, 9], [10, 12], [14, 14], [11, 5]].forEach(function (p, i) { rect(g, p[0], p[1], 2, 1, i % 2 ? '#86c440' : '#f2a33a'); });
    }), '#4a3010');
    I.mithai = RG.outline(cv(24, 24, function (g) {
      rect(g, 2, 8, 20, 13, '#ff5fa2'); rect(g, 2, 8, 20, 3, '#ffd3e8'); rect(g, 18, 8, 4, 13, '#d43f80');
      rect(g, 11, 8, 3, 13, '#ffd23f'); rect(g, 2, 13, 20, 2, '#ffd23f'); ell(g, 10, 6, 3, 2, '#ffd23f'); ell(g, 15, 6, 3, 2, '#ffd23f'); rect(g, 12, 5, 2, 3, '#e0a800');
    }), '#4a0a28');
    I.kulhad = [0, 1, 2, 3, 4].map(function (f) {
      return RG.outline(cv(24, 24, function (g) {
        poly(g, [[3, 9], [21, 9], [18, 23], [6, 23]], '#ffcc33'); poly(g, [[16, 9], [21, 9], [18, 23], [15, 23]], '#d89a00');
        ell(g, 12, 9, 9, 2.6, '#fff0a0'); ell(g, 12, 9, 7.2, 1.7, '#7a4a1e'); ell(g, 10, 9, 3, 1, '#a8703a');
        rect(g, 5, 15, 13, 1, '#e8a800'); rect(g, 7, 20, 10, 1, '#b97f00');
        var gx = 4 + f * 3; for (var y = 11; y < 22; y++) { var xx = gx + Math.floor((y - 11) / 3); if (xx > 4 && xx < 17) rect(g, xx, y, 1, 1, '#fffbe0'); }
        for (var k = 0; k < 2; k++) { var sx = 9 + k * 6 + ((f + k) % 2); rect(g, sx, 1 + (f % 2), 1, 2, '#e9eef4'); rect(g, sx + 1, 3 + (f % 2), 1, 2, '#c9d3de'); rect(g, sx, 5, 1, 2, '#e9eef4'); }
      }), '#4a3000');
    });
    // The level's Dilli Darshan postcard (pass 10): a cream card with a little picture on it and a stamp in the corner.
    I.card = RG.outline(cv(24, 24, function (g) {
      rect(g, 2, 5, 20, 15, '#f4ecd8'); rect(g, 2, 18, 20, 2, '#d8ccb0');
      rect(g, 4, 7, 11, 9, '#7ec8f0'); rect(g, 4, 13, 11, 3, '#5aa84a'); ell(g, 9.5, 12, 3, 3, '#f0e4d0'); rect(g, 6, 12, 7, 2, '#f0e4d0'); rect(g, 9, 8, 1, 2, '#f0e4d0');
      rect(g, 17, 7, 4, 5, '#d8483a'); rect(g, 18, 8, 2, 3, '#f4ecd8');
      rect(g, 16, 14, 5, 1, '#8a7a68'); rect(g, 16, 16, 4, 1, '#8a7a68');
    }), '#2a1a10');
    // The potli: the bundle of tokens Dave drops when he loses a life. Red cloth with gold spots, tied at the neck.
    I.potli = RG.outline(cv(24, 24, function (g) {
      ell(g, 12, 16, 8.5, 6.5, '#c8322a'); ell(g, 10.5, 15, 6, 4.5, '#e0483a'); rect(g, 10, 8, 4, 4, '#c8322a');
      poly(g, [[7, 3], [12, 8], [17, 3], [14, 9], [10, 9]], '#e0483a'); rect(g, 9, 9, 6, 2, '#ffd23f');
      [[8, 14], [13, 13], [16, 17], [10, 18], [5, 16]].forEach(function (q) { rect(g, q[0], q[1], 2, 2, '#ffd23f'); });
    }), '#3a0a08');
    // A QR paper ticket, for the ride between stations: white paper, a block of squares that is no real code.
    I.ticket = RG.outline(cv(24, 24, function (g) {
      rect(g, 4, 2, 16, 20, '#f8f8f4'); rect(g, 4, 20, 16, 2, '#d0d0c8');
      var q = D.rng(77); for (var y = 0; y < 6; y++) for (var x = 0; x < 6; x++) if (q() < 0.5) rect(g, 6 + x * 2, 4 + y * 2, 2, 2, '#1a1a1a');
      [[6, 4], [14, 4], [6, 12]].forEach(function (c) { rect(g, c[0], c[1], 4, 4, '#1a1a1a'); rect(g, c[0] + 1, c[1] + 1, 2, 2, '#f8f8f4'); });
      rect(g, 6, 18, 12, 1, '#3f86f4');
    }), '#2a2a30');
    I.life = RG.heroIcon;
  };

  // ---------- doors (32x64) ----------
  T.buildDoors = function () {
    function door(exit, open) {
      return cv(32, 64, function (g) {
        rect(g, 0, 6, 32, 58, '#d8c09a'); rect(g, 0, 6, 32, 2, '#f0dcb8'); rect(g, 30, 6, 2, 58, '#a8906a');
        ell(g, 16, 18, 12, 12, '#2a160c'); rect(g, 4, 18, 24, 46, '#2a160c');
        if (!open) {
          ell(g, 16, 19, 11, 11, '#8a4522'); rect(g, 5, 19, 22, 45, '#8a4522'); rect(g, 16, 8, 11, 56, '#7b3c1c'); ell(g, 21, 19, 6, 11, '#7b3c1c');
          rect(g, 15, 9, 2, 55, '#2a1208');
          for (var y = 24; y < 62; y += 7) for (var x = 7; x < 27; x += 6) { if (x > 13 && x < 18) continue; rect(g, x, y, 2, 2, '#e0b030'); }
          ell(g, 12, 40, 2, 2, '#ffd75a'); ell(g, 20, 40, 2, 2, '#ffd75a'); rect(g, 5, 32, 22, 2, '#6a3216');
        } else {
          rect(g, 6, 20, 20, 44, '#0a0608'); ell(g, 16, 20, 10, 10, '#0a0608');
        }
        if (exit) {
          for (var x2 = 0; x2 < 32; x2++) { rect(g, x2, 0, 1, 3, x2 % 2 ? '#ff7a00' : '#ffb000'); if (x2 % 4 === 1) rect(g, x2, 3, 1, 3, '#2f9a2f'); if (x2 % 4 === 3) rect(g, x2, 3, 1, 4, '#ffb000'); }
        } else {
          rect(g, 0, 0, 32, 6, '#b8a07a'); for (var x3 = 2; x3 < 32; x3 += 5) rect(g, x3, 2, 3, 2, '#8a7050');
        }
      });
    }
    T.doors = { door: RG.outline(door(false, false), '#140a06'), exit: RG.outline(door(true, false), '#140a06'), open: RG.outline(door(false, true), '#140a06') };
    // The way into the haveli: a sandstone gateway, its doors standing open, a step up to the threshold. Drawn
    // centred on the door; where it stands against the haveli's wall, the wall covers its right-hand pier.
    T.doors.grand = RG.outline(cv(64, 110, function (g) {
      var RS = '#8a4e40', RD = '#623228', RH = '#a86a56', CR = '#c4b094', CD = '#8e7c66';
      rect(g, 4, 20, 56, 86, RS);                                                                   // the frame
      rect(g, 4, 20, 56, 2, RH); rect(g, 4, 20, 2, 86, RH); rect(g, 57, 22, 3, 84, RD);
      rect(g, 8, 24, 48, 82, CR); rect(g, 8, 24, 48, 1, '#e0d0b4'); rect(g, 10, 26, 44, 80, RS);        // a cream band inside it
      for (var x = 2; x < 62; x += 10) poly(g, [[x, 20], [x + 4, 12], [x + 8, 20]], RS);               // kanguras along the top
      rect(g, 2, 18, 60, 3, RD); rect(g, 2, 18, 60, 1, RH);
      rect(g, 2, 6, 3, 14, CD); ell(g, 3.5, 5, 2.5, 3, CR); rect(g, 59, 6, 3, 14, CD); ell(g, 60.5, 5, 2.5, 3, CR);   // a finial at each corner
      // the opening: a cusped arch
      var cx = 32, hw = 15, spring = 52, bot = 106;
      function open(xx, yy) {
        if (Math.abs(xx + 0.5 - cx) >= hw || yy >= bot) return false;
        if (yy >= spring) return true;
        var dx = xx + 0.5 - cx, dy = yy + 0.5 - spring; if (dx * dx / (hw * hw) + dy * dy / (17 * 17) < 0.62) return true;
        for (var i = 0; i < 5; i++) { var an = Math.PI - i * Math.PI / 4, lx = xx + 0.5 - (cx + Math.cos(an) * 10.5), ly = yy + 0.5 - (spring - Math.sin(an) * 12.5); if (lx * lx + ly * ly < 30) return true; }
        return false;
      }
      for (var y = 28; y < bot; y++) for (var x2 = cx - hw; x2 < cx + hw; x2++) {
        if (!open(x2, y)) continue;
        var edge = !open(x2, y - 1) || !open(x2 - 1, y) || !open(x2 + 1, y);
        rect(g, x2, y, 1, 1, edge ? '#3a1c14' : D.mix('#0c0608', '#5a3212', Math.max(0, (y - 64) / 42)));      // dark above, lamplight from the hall below
      }
      ell(g, 13, 36, 2.5, 2.5, CR); ell(g, 51, 36, 2.5, 2.5, CR); rect(g, 13, 36, 1, 1, RD); rect(g, 51, 36, 1, 1, RD);   // rosettes in the spandrels
      rect(g, 30, 27, 4, 4, CR); rect(g, 31, 28, 2, 2, RD);
      // the doors, folded back against the jambs
      [[cx - hw, 1], [cx + hw - 6, -1]].forEach(function (dq) {
        rect(g, dq[0], 56, 6, 50, '#6a3e1c'); rect(g, dq[0] + (dq[1] > 0 ? 5 : 0), 56, 1, 50, '#2a1608'); rect(g, dq[0] + (dq[1] > 0 ? 0 : 5), 56, 1, 50, '#8a5a30');
        for (var sy = 60; sy < 104; sy += 8) rect(g, dq[0] + 2, sy, 2, 2, '#d8b040');
      });
      rect(g, 8, 96, 9, 10, CD); rect(g, 8, 96, 9, 1, CR); rect(g, 47, 96, 9, 10, CD); rect(g, 47, 96, 9, 1, CR);     // the jambs' bases
      rect(g, 0, 105, 64, 5, '#b8a48a'); rect(g, 0, 105, 64, 1, '#e4d4b8'); rect(g, 0, 109, 64, 1, '#5e5044');         // the threshold: one step up
    }), '#140a06');
    T.exitSign = cv(40, 14, function (g) { rect(g, 0, 0, 40, 14, '#0a2a12'); rect(g, 1, 1, 38, 12, '#1a8a3a'); D.text(g, 'EXIT', 20, 4, '#e8ffe8', { align: 'center' }); });
  };

  // ---------- backdrops (parallax) ----------
  // Level 1's far distance: the night sky, and Shahjahanabad's skyline under it: a gurdwara's gilded dome, the Jama
  // Masjid's three striped domes between its minarets, the Red Fort's gate. All of it sits in the top quarter, because
  // that is the strip of sky seen from the haveli's roof.
  function onion(g, cx, by, r, col, hi, sh, stripe) {      // an onion dome standing on by
    rect(g, Math.round(cx - r * 0.72), by - Math.round(r * 0.45), Math.round(r * 1.44), Math.round(r * 0.45), sh);
    var cy = by - r * 0.45 - r * 0.78;
    for (var y = Math.floor(cy - r); y <= Math.ceil(cy + r * 0.9); y++) {
      var dy = (y + 0.5 - cy) / r; if (Math.abs(dy) > 1) continue;
      var hw = r * Math.sqrt(1 - dy * dy) * (dy < -0.2 ? 1 + (dy + 0.2) * 0.25 : 1), x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
      rect(g, x0, y, x1 - x0, 1, col); rect(g, x0, y, Math.max(1, Math.round(hw * 0.35)), 1, hi); rect(g, x1 - Math.max(1, Math.round(hw * 0.4)), y, Math.max(1, Math.round(hw * 0.4)), 1, sh);
      if (stripe) [-0.55, -0.1, 0.4].forEach(function (u) { rect(g, Math.round(cx + u * hw), y, 1, 1, stripe); });
    }
    poly(g, [[cx - r * 0.35, cy - r * 0.9], [cx, cy - r * 1.45], [cx + r * 0.35, cy - r * 0.9]], col);
    rect(g, Math.round(cx), Math.round(cy - r * 1.45 - Math.max(3, r * 0.4)), 1, Math.max(3, Math.round(r * 0.4)), hi);
  }
  function chhatri(g, cx, by, r, col, hi, sh) {            // a small domed pavilion on four posts
    rect(g, Math.round(cx - r), by - r, 1, r, col); rect(g, Math.round(cx + r - 1), by - r, 1, r, col); rect(g, Math.round(cx - r - 1), by - r - 1, r * 2 + 2, 1, hi);
    onion(g, cx, by - r - 1, r * 0.8, col, hi, sh);
  }
  T.bg.oldDelhi = function (w, h) {
    var c = D.makeCanvas(w, h), g = D.ctx(c), rnd = D.rng(42), base = 106, i, x;
    for (var y = 0; y < h; y++) rect(g, 0, y, w, 1, y < base ? D.mix('#06051a', '#2a1e58', Math.pow(y / base, 1.6)) : D.mix('#1c1638', '#3c2034', (y - base) / (h - base)));
    for (i = 0; i < w / 4; i++) { var sx = Math.floor(rnd() * w), sy = Math.floor(rnd() * base * 0.9), big = rnd() < 0.08; rect(g, sx, sy, 1, 1, ['#4a4678', '#7a76a8', '#b8b4dc'][i % 3]); if (big) { rect(g, sx - 1, sy, 3, 1, '#8a86b8'); rect(g, sx, sy - 1, 1, 3, '#8a86b8'); rect(g, sx, sy, 1, 1, '#ffffff'); } }
    var mx = Math.round(w * 0.66), my = 34;                                                              // the moon
    ell(g, mx, my, 30, 30, '#100d30'); ell(g, mx, my, 23, 23, '#1a1642'); ell(g, mx, my, 15, 15, '#f1e3b6'); ell(g, mx + 4, my + 1, 11, 13, '#dcc892'); ell(g, mx - 5, my - 5, 5, 4, '#fbf0cc'); ell(g, mx + 3, my + 5, 3, 2, '#c8b47e'); ell(g, mx - 3, my + 2, 2, 2, '#d0bc86');
    var far = '#221c4a', farHi = '#3a3474', farSh = '#17123a', mar = '#6a6898', marHi = '#a4a2cc', marSh = '#44436c';
    // the far roofs
    for (x = 0; x < w;) { var bw = 12 + Math.floor(rnd() * 30), bh = 5 + Math.floor(rnd() * 20); rect(g, x, base - bh, bw, bh + 2, far); rect(g, x, base - bh, 1, bh, farHi); if (rnd() < 0.3) rect(g, x + 3 + Math.floor(rnd() * (bw - 6)), base - bh + 3 + Math.floor(rnd() * Math.max(1, bh - 6)), 2, 2, rnd() < 0.6 ? '#b8823a' : '#6a7ab0'); if (rnd() < 0.2) rect(g, x + 4, base - bh - 5, 6, 5, farSh); x += bw; }
    // a gurdwara: gilded domes, and the flag on its tall staff
    var gx = Math.round(w * 0.17);
    rect(g, gx - 34, base - 40, 68, 42, far); rect(g, gx - 34, base - 40, 68, 1, farHi); rect(g, gx - 34, base - 40, 1, 40, farHi);
    onion(g, gx, base - 40, 15, '#8a7030', '#c8a850', '#5a4a20'); chhatri(g, gx - 27, base - 40, 6, '#8a7030', '#c8a850', '#5a4a20'); chhatri(g, gx + 27, base - 40, 6, '#8a7030', '#c8a850', '#5a4a20');
    for (i = -2; i <= 2; i++) { ell(g, gx + i * 12, base - 22, 3.5, 5, farSh); rect(g, gx + i * 12 - 3, base - 22, 7, 10, farSh); }
    rect(g, gx + 52, base - 84, 1, 86, farHi); poly(g, [[gx + 53, base - 84], [gx + 63, base - 80], [gx + 53, base - 75]], '#b8641e');
    // the Jama Masjid
    var jx = Math.round(w * 0.43);
    rect(g, jx - 78, base - 30, 156, 32, far); rect(g, jx - 78, base - 30, 156, 1, farHi);
    for (i = -5; i <= 5; i++) { if (!i) continue; ell(g, jx + i * 13, base - 14, 4, 6, farSh); rect(g, jx + i * 13 - 4, base - 14, 8, 14, farSh); }
    rect(g, jx - 18, base - 50, 36, 52, far); rect(g, jx - 18, base - 50, 36, 1, farHi); rect(g, jx - 18, base - 50, 1, 50, farHi);
    ell(g, jx, base - 26, 9, 14, farSh); rect(g, jx - 9, base - 26, 18, 26, farSh);
    rect(g, jx - 21, base - 62, 3, 62, far); rect(g, jx + 18, base - 62, 3, 62, far); chhatri(g, jx - 19.5, base - 62, 3, mar, marHi, marSh); chhatri(g, jx + 19.5, base - 62, 3, mar, marHi, marSh);
    onion(g, jx, base - 50, 20, mar, marHi, marSh, '#2a2850'); onion(g, jx - 46, base - 30, 14, mar, marHi, marSh, '#2a2850'); onion(g, jx + 46, base - 30, 14, mar, marHi, marSh, '#2a2850');
    [-92, 92].forEach(function (dx) {
      var mxx = jx + dx; rect(g, mxx - 4, base - 92, 8, 94, far); rect(g, mxx - 4, base - 92, 1, 92, farHi); rect(g, mxx, base - 92, 1, 92, mar); rect(g, mxx + 2, base - 92, 2, 92, farSh);
      [28, 56, 84].forEach(function (ry) { rect(g, mxx - 6, base - ry, 12, 2, farHi); rect(g, mxx - 6, base - ry + 2, 12, 1, farSh); });
      chhatri(g, mxx, base - 92, 5, mar, marHi, marSh);
    });
    // the Red Fort's Lahori Gate, and the flag over it
    var fx = Math.round(w * 0.87), red = '#3a1c3c', redHi = '#5c2e52', redSh = '#281030';
    for (x = fx - 190; x < fx + 190; x += 8) rect(g, x, base - 24, 5, 4, red); rect(g, fx - 190, base - 20, 380, 22, red); rect(g, fx - 190, base - 20, 380, 1, redHi);
    rect(g, fx - 30, base - 54, 60, 56, red); rect(g, fx - 30, base - 54, 60, 1, redHi); rect(g, fx - 30, base - 54, 1, 54, redHi); ell(g, fx, base - 22, 10, 14, redSh); rect(g, fx - 10, base - 22, 20, 22, redSh);
    for (i = -3; i <= 3; i++) chhatri(g, fx + i * 8, base - 54, 3, mar, marHi, marSh);
    [-40, 40].forEach(function (dx) { rect(g, fx + dx - 8, base - 62, 16, 64, red); rect(g, fx + dx - 8, base - 62, 1, 62, redHi); rect(g, fx + dx + 5, base - 62, 3, 62, redSh); rect(g, fx + dx - 10, base - 64, 20, 3, redHi); chhatri(g, fx + dx, base - 64, 7, mar, marHi, marSh); [20, 40].forEach(function (ry) { rect(g, fx + dx - 9, base - ry, 18, 1, redHi); }); });
    rect(g, fx, base - 96, 1, 34, '#8a86b8'); rect(g, fx + 1, base - 96, 11, 2, '#c8742a'); rect(g, fx + 1, base - 94, 11, 2, '#d8d8e8'); rect(g, fx + 1, base - 92, 11, 2, '#2e8a44');
    // more of the city below the skyline, row behind row, each a little nearer and darker
    for (var row = 0; row < 5; row++) {
      var ry0 = base + 16 + row * 34, rc = D.mix('#201a44', '#191232', row / 4);
      for (x = -Math.floor(rnd() * 20); x < w;) {
        var rw = 18 + Math.floor(rnd() * 36), rh = 8 + Math.floor(rnd() * 22); rect(g, x, ry0 - rh, rw, rh + 36, rc); rect(g, x, ry0 - rh, rw, 1, D.mix(rc, '#6a62a8', 0.3)); rect(g, x, ry0 - rh, 1, rh, D.mix(rc, '#6a62a8', 0.18));
        if (rnd() < 0.3) rect(g, x + 4, ry0 - rh - 6, 7, 6, D.mix(rc, '#000000', 0.3));
        for (var wq = 0; wq < 3; wq++) if (rnd() < 0.28) rect(g, x + 3 + Math.floor(rnd() * Math.max(1, rw - 7)), ry0 - rh + 4 + Math.floor(rnd() * 20), 2, 3, rnd() < 0.65 ? '#a8742e' : '#5a6aa0');
        x += rw + Math.floor(rnd() * 3);
      }
    }
    // haze where the far city meets the sky, then nearer roofs along the bottom for the street's view
    for (i = 0; i < 26; i += 2) rect(g, 0, base - 26 + i, w, 2, 'rgba(70,56,130,' + (i / 26 * 0.16).toFixed(3) + ')');
    var nc = '#150b20', x0 = 0;
    while (x0 < w) {
      var nw = 36 + Math.floor(rnd() * 52), nh = 40 + Math.floor(rnd() * 60);
      rect(g, x0, h - nh, nw, nh, nc);
      if (rnd() < 0.55) { rect(g, x0 + 8, h - nh - 14, 18, 14, nc); rect(g, x0 + 10, h - nh - 16, 14, 2, nc); }
      if (rnd() < 0.4) { rect(g, x0 + nw - 12, h - nh - 24, 2, 24, nc); rect(g, x0 + nw - 18, h - nh - 20, 14, 2, nc); rect(g, x0 + nw - 16, h - nh - 14, 10, 2, nc); }
      for (var wy2 = h - nh + 10; wy2 < h - 8; wy2 += 16) for (var wx = x0 + 6; wx < x0 + nw - 6; wx += 12) if (rnd() < 0.25) rect(g, wx, wy2, 4, 6, rnd() < 0.5 ? '#b8743a' : '#7a5a3a');
      x0 += nw + Math.floor(rnd() * 8);
    }
    return c;
  };
})(DDD);
