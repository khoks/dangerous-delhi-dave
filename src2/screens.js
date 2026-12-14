/* ===== Dangerous Delhi Dave v2 — the screens between levels (pass 10) ===== */
// The Metro map (the hub), the ride to a station, the tally, the bazaar, the postcard album and the chai on the lawns.
// Like every menu they are composed for 640 by 360 and drawn in the middle of whatever the canvas is.
(function (D) {
  'use strict';
  var R = D.R2, RG = D.RIG, T = D.T2, E = D.E2, MT = D.METRO, SV = D.SAVE, UI = R.ui, menu = UI.menu, rowPitch = UI.rowPitch;
  var INK = '#0b0918';

  // ---------- small parts ----------
  // A star and a bolt, as dots: 9 by 9, drawn at any whole size. on: earned. hot: just earned (drawn white).
  var STAR = ['....X....', '....X....', '...XXX...', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '..XXXXX..', '.XXX.XXX.', '.X.....X.'];
  var BOLT = ['.....XX..', '....XX...', '...XX....', '..XXXXXX.', '.....XX..', '....XX...', '...XX....', '..XX.....', '.........'];
  function glyph(g, rows, x, y, sc, col, hi) {
    for (var r = 0; r < rows.length; r++) for (var c = 0; c < rows[r].length; c++) {
      if (rows[r][c] !== 'X') continue;
      g.fillStyle = hi && r < 4 ? hi : col; g.fillRect(x + c * sc, y + r * sc, sc, sc);
    }
  }
  function star(g, x, y, sc, on, hot) { glyph(g, STAR, x, y, sc, hot ? '#ffffff' : on ? '#ffb000' : '#3a3350', hot ? '#ffffff' : on ? '#ffe066' : '#463e60'); }
  function bolt(g, x, y, sc, on, hot) { glyph(g, BOLT, x, y, sc, hot ? '#ffffff' : on ? '#30b8e8' : '#3a3350', hot ? '#ffffff' : on ? '#b0f6ff' : '#463e60'); }
  R.star = star; R.bolt = bolt;
  // A line of the map: square dots stepped a pixel at a time along level, upright and 45-degree runs, so it stays crisp.
  function pline(g, pts, w, col, dash, phase) {
    g.fillStyle = col; var h = Math.floor(w / 2), n = 0;
    for (var i = 1; i < pts.length; i++) {
      var x = pts[i - 1][0], y = pts[i - 1][1], dx = Math.sign(pts[i][0] - x), dy = Math.sign(pts[i][1] - y), len = Math.max(Math.abs(pts[i][0] - x), Math.abs(pts[i][1] - y));
      for (var k = 0; k <= len; k++, n++) { if (!dash || ((n + (phase || 0)) % dash[1] + dash[1]) % dash[1] < dash[0]) g.fillRect(x + dx * k - h, y + dy * k - h, w, w); }
    }
  }
  // Any other line (the river): the same dots, along whatever slope it has.
  function wline(g, pts, w, col) {
    g.fillStyle = col; var h = Math.floor(w / 2);
    for (var i = 1; i < pts.length; i++) {
      var ax = pts[i - 1][0], ay = pts[i - 1][1], bx = pts[i][0], by = pts[i][1], len = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
      for (var k = 0; k <= len; k++) g.fillRect(Math.round(ax + (bx - ax) * k / len) - h, Math.round(ay + (by - ay) * k / len) - h, w, w);
    }
  }
  // A button for a row of them: a box with its word in the middle. Returns the area that takes a tap, in canvas coordinates.
  function button(g, label, x, y, w, h, sel, t, off) {
    g.fillStyle = sel ? 'rgba(46,26,10,0.94)' : 'rgba(8,5,16,0.88)'; g.fillRect(x, y, w, h);
    g.fillStyle = sel ? '#ff9933' : '#4a3d66'; g.fillRect(x, y, w, 2); g.fillRect(x, y + h - 2, w, 2); g.fillRect(x, y, 2, h); g.fillRect(x + w - 2, y, 2, h);
    D.text(g, label, x + w / 2, y + Math.floor((h - 14) / 2), off ? '#6a5f86' : sel ? ((Math.floor(t / 8) % 2) ? D.GRAD.gold : '#ffffff') : '#e0d4f2', { align: 'center', bold: true, scale: 2 });
    return [x + R.ox, y - 2 + R.oy, w, h + 4];
  }
  // Text at double size where it fits in w, at single size where it does not.
  // A line in the larger letters if it fits the width given, and in the small ones if not. Nothing in the game is
  // meant to need the small ones (7 pixels high: hard to read on a phone); R.smallText, when a check sets it to a list,
  // collects whatever did.
  function fit(g, s, x, y, w, col, o) { o = Object.assign({}, o || {}); o.scale = D.textW(s, { scale: 2, bold: o.bold }) <= w ? 2 : 1; if (o.scale === 1 && R.smallText) R.smallText.push(s); D.text(g, s, x, y + (o.scale === 1 ? 4 : 0), col, o); return o.scale; }
  function clock(sec) { return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2); }
  // The strip across the top of the hub's screens: what the run has, and what the wallet holds.
  function runBar(g, title, G, store, t) {
    var x0 = -R.ox, y0 = -R.oy, ww = R.VW, xr = Math.min(632, R.menuRight - 6);
    for (var y = y0; y < 24; y++) { g.fillStyle = D.mix('#140e20', '#251a36', Math.max(0, y) / 24); g.fillRect(x0, y, ww, 1); }
    var t3 = Math.round(ww / 3); g.fillStyle = '#ff9933'; g.fillRect(x0, 22, t3, 1); g.fillStyle = '#f2f2f2'; g.fillRect(x0 + t3, 22, ww - 2 * t3, 1); g.fillStyle = '#138808'; g.fillRect(x0 + ww - t3, 22, t3, 1);
    g.fillStyle = '#0a0610'; g.fillRect(x0, 23, ww, 1);
    D.text(g, title, 10, 4, '#ffffff', { bold: true, scale: 2 });
    var tk = String(store.tokens), tw = D.textW(tk, { bold: true, scale: 2 });
    D.text(g, tk, xr - tw, 4, D.GRAD.gold, { bold: true, scale: 2 }); g.drawImage(T.items.token, xr - tw - 26, 0);
    var x = xr - tw - 40;
    if (G) {
      var lv = 'X' + (G.lives + 1), lw = D.textW(lv, { bold: true, scale: 2 });
      D.text(g, lv, x - lw, 4, '#ffffff', { bold: true, scale: 2 }); g.drawImage(RG.heroIcon, x - lw - 23, 3); x -= lw + 38;
      var sc = ('000000' + Math.floor(G.score)).slice(-6), sw = D.textW(sc, { bold: true, scale: 2 });
      D.text(g, sc, x - sw, 4, '#ffffff', { bold: true, scale: 2 });
      R.runBarLaid = { score: [x - sw, 4, sw, 14], lives: [x + 15, 3, lw + 23, 18], tokens: [xr - tw - 26, 0, tw + 26, 24], right: xr };
    }
  }

  // ---------- the map ----------
  // What never changes is painted once: the river, the lines, the airport's mark.
  var net = null;
  function network() {
    if (net) return net;
    net = D.makeCanvas(640, 240); var g = D.ctx(net);
    // the Yamuna
    wline(g, MT.RIVER, 11, '#0f2a44'); wline(g, MT.RIVER, 7, '#143a5c');
    D.text(g, 'YAMUNA', 460, 200, '#2f6a98', { scale: 1 });
    // the lines: a dark edge under each so that crossings read, the Airport Express as a double line, the skywalk dotted
    MT.PATHS.forEach(function (P) { if (!MT.LINES[P.line].walk) pline(g, P.pts, 7, '#05040c'); });
    MT.PATHS.forEach(function (P) {
      var L = MT.LINES[P.line];
      if (L.walk) { pline(g, P.pts, 3, L.color, [2, 5]); return; }
      pline(g, P.pts, 5, L.color);
      if (L.express) pline(g, P.pts, 1, '#5a2a00');
    });
    // the airport, between Dhaula Kuan and Dwarka: a stop on the line, not a level
    g.fillStyle = '#05040c'; g.fillRect(107, 196, 7, 9); g.fillStyle = '#ffffff'; g.fillRect(108, 197, 5, 7); D.text(g, 'AIRPORT', 110, 187, '#8a7f9a', { align: 'center', scale: 1 });
    return net;
  }
  R.drawMap = function (g, MP, G, store, t) { menu(g, function () {
    var x0 = -R.ox, y0 = -R.oy, ww = R.VW, hh = R.VH, LV = D.LEVELS2, touch = R.touch, i;
    g.fillStyle = INK; g.fillRect(x0, y0, ww, hh);
    for (var gy = 34; gy < 238; gy += 12) for (var gx = x0 + ((gy / 12) % 2) * 6; gx < x0 + ww; gx += 12) { g.fillStyle = '#17132a'; g.fillRect(Math.round(gx), gy, 1, 1); }
    g.drawImage(network(), 0, 0);
    // the way to the station picked: white dots marching along it
    if (MP.open && !MP.here) MP.legs.forEach(function (leg) {
      var cur = leg.from;
      leg.edges.forEach(function (e) { var fwd = e.a === cur, ph = (fwd ? -1 : 1) * Math.floor(t / 3); cur = fwd ? e.b : e.a; pline(g, e.pts, 5, '#05040c', [3, 9], ph); pline(g, e.pts, 3, '#ffffff', [3, 9], ph); });      // (dark round each dot: white alone is lost on the Yellow Line)
    });
    // the interchanges that are not level stations (over the marching dots)
    Object.keys(MT.NODES).forEach(function (id) {
      var n = MT.NODES[id]; if (n.level) return;
      RG.ell(g, n.x + 0.5, n.y + 0.5, 5, 5, '#05040c'); RG.ell(g, n.x + 0.5, n.y + 0.5, 4, 4, '#ffffff'); RG.ell(g, n.x + 0.5, n.y + 0.5, 2, 2, INK);
    });
    // the eight level stations
    MP.rects = [];
    for (i = 0; i < LV.length; i++) {
      var def = LV[i], n = MT.of(def.id), rec = store.levels[def.id] || {}, open = SV.isOpen(i), sel = i === MP.sel, here = def.id === store.at;
      var x = n.x, y = n.y, lab = MT.LABEL[n.id];
      if (sel) { var pr = 13 + (Math.floor(t / 10) % 2); RG.ell(g, x + 0.5, y + 0.5, pr + 2, pr + 2, '#ff9933'); RG.ell(g, x + 0.5, y + 0.5, pr, pr, INK); }
      RG.ell(g, x + 0.5, y + 0.5, 11, 11, '#05040c');
      RG.ell(g, x + 0.5, y + 0.5, 10, 10, rec.done ? '#ffd23f' : open ? '#ffffff' : '#4a4266');
      RG.ell(g, x + 0.5, y + 0.5, 8, 8, rec.done ? '#fff3b0' : open ? '#e8e4f4' : '#2a2438');
      D.text(g, String(i + 1), x + 1, y - 3, rec.done ? '#5a3a00' : open ? '#1a1430' : '#6a5f86', { align: 'center', bold: true });
      // what has been won there: three pips for the stars, a blue one for the TEZ medal
      var px = x - 8, py = y + 13;
      g.fillStyle = '#05040c'; g.fillRect(px - 1, py - 1, 19, 5);
      [rec.done, rec.cured, rec.kulhad].forEach(function (on, k) { g.fillStyle = on ? '#ffd23f' : '#3a3350'; g.fillRect(px + k * 4, py, 3, 3); });
      g.fillStyle = rec.tez ? '#50d4f8' : '#3a3350'; g.fillRect(px + 14, py, 3, 3);
      if (lab) (MT.SPLIT[n.id] || [n.name]).forEach(function (ln, q) { D.text(g, ln, lab[0], lab[1] + q * 9, sel ? '#ffffff' : open ? '#c8b8e0' : '#6a5f86', { align: lab[2], scale: 1, shadow: '#05040c' }); });
      if (here) g.drawImage(RG.heroIcon, x + 5, y - 22 - (Math.floor(t / 16) % 2));
      MP.rects[i] = [x - 21 + R.ox, y - 18 + R.oy, 42, 36];
      // its name can be tapped as well: each line of it, with a little room round it
      MP.names[i] = lab ? (MT.SPLIT[n.id] || [n.name]).map(function (ln, q) { var w = D.textW(ln, { scale: 1 }); return [(lab[2] === 'right' ? lab[0] - w : lab[0]) - 4 + R.ox, lab[1] + q * 9 - 6 + R.oy, w + 8, 19]; }) : [];
    }
    if (!touch) D.text(g, '{ } STATION   ^ | BUTTON   ENTER', 624, 229, '#6a5f86', { align: 'right', scale: 1 });
    runBar(g, 'DELHI METRO', G, store, t);
    // the panel for the station picked
    var idx = MP.sel, d0 = LV[idx], nd = MT.of(d0.id), r0 = store.levels[d0.id] || {}, C = E.census(d0), cols = nd.lines.map(function (l) { return MT.LINES[l].color; });
    g.fillStyle = '#120e22'; g.fillRect(x0, 240, ww, 120 + R.oy);
    cols.forEach(function (c, k) { g.fillStyle = c; g.fillRect(x0 + Math.round(ww * k / cols.length), 240, Math.ceil(ww / cols.length), 3); });
    // four lines, spaced to what the buttons under them leave (the buttons are taller on a touch screen)
    var pp = touch ? rowPitch() : 36, bh = pp - 4, by = 356 - bh, lp = Math.min(19, Math.floor((by - 4 - 247 - 14) / 3)), y1 = 247, y2 = y1 + lp, y3 = y2 + lp, y4 = y3 + lp;
    D.text(g, (idx + 1) + '. ' + d0.name, 16, y1, MP.open ? D.GRAD.gold : '#8a7fa8', { bold: true, scale: 2 });
    var sx = 548; star(g, sx, y1 - 2, 2, r0.done); star(g, sx + 22, y1 - 2, 2, r0.cured); star(g, sx + 44, y1 - 2, 2, r0.kulhad); bolt(g, sx + 66, y1 - 2, 2, r0.tez);
    fit(g, nd.name + '. ' + MT.linesOf(nd.id), 16, y2, 608, '#e6dcf5');
    var line3 = MP.noteT > 0 ? MP.note : !MP.open ? 'NOT OPEN YET' : MP.here ? 'DAVE IS HERE' : MT.say(MP.legs);
    fit(g, line3, 16, y3, 608, MP.noteT > 0 ? '#ffb8a0' : !MP.open ? '#8a7fa8' : MP.here ? '#9fe0b0' : '#bfe6ff');
    var have = Object.keys(r0.tok || {}).length, l4 = 'BEST ' + (r0.best || 0) + '  PAR ' + clock(d0.par || 150);
    D.text(g, l4, 16, y4, '#c8b8e0', { scale: 2 });
    var l4w = D.textW(l4, { scale: 2 });
    g.drawImage(T.items.token, 16 + l4w + 18, y4 - 5, 24, 24); D.text(g, have + '/' + C.tokens.length, 16 + l4w + 46, y4, have >= C.tokens.length ? '#9fe0b0' : '#c8b8e0', { scale: 2 });
    var cx2 = 16 + l4w + 46 + D.textW(have + '/' + C.tokens.length, { scale: 2 }) + 18;
    g.globalAlpha = store.cards['c' + d0.id] ? 1 : 0.28; g.drawImage(T.items.card, cx2, y4 - 5); g.globalAlpha = 1;
    // the four buttons
    var W4 = [212, 126, 110, 136], bx = 16;
    MP.menu.forEach(function (it, k) { it.rect = button(g, it.label, bx, by, W4[k], bh, k === MP.btn, t, it.off); bx += W4[k] + 8; });
    R.mapLaid = { panel: [0, 240, 640, 120], buttons: [16, by, 608, bh], text4: [16, y4, cx2 + 24 - 16, 14], lines: [y1, y2, y3, y4], stars: [sx, y1 - 2, 84, 18] };
  }, true); };

  // ---------- the ride ----------
  // The inside of a Metro coach on the way to the station picked: the city going past the windows, the line (or
  // lines) of the ride across the top with the train moving along it, and what the ticket cost. (Pass 11 turns this
  // into something played.)
  // What the coach's display says at this moment of a ride. On the first train, the whole ride. A change of trains is
  // called as it comes, for the first half of the new stretch; after that, the train in hand and where it is going.
  R.rideSays = function (I) {
    var legs = I.legs, n = Math.max(1, legs.length), p = Math.min(1, I.t / I.len) * n, li = Math.min(n - 1, Math.floor(p)), leg = legs[li];
    if (!leg || li === 0) return I.says;
    var L = MT.LINES[leg.line];
    if (p - li < 0.5) return (L.walk ? 'TAKE THE SKYWALK AT ' : 'CHANGE HERE FOR THE ' + L.name + ': ') + MT.NODES[leg.from].name;
    return (L.walk ? 'THE SKYWALK TO ' : L.name + ' TO ') + MT.NODES[leg.to].name;
  };
  R.drawRide = function (g, I, A) { menu(g, function () {
    var t = I.t, x0 = -R.ox, ww = R.VW, y0 = -R.oy, hh = R.VH, x1 = x0 + ww, legs = I.legs, n = Math.max(1, legs.length);
    var prog = Math.min(1, t / I.len), li = Math.min(n - 1, Math.floor(prog * n)), leg = legs[li], LN = leg ? MT.LINES[leg.line] : MT.LINES.yellow;
    g.fillStyle = '#0d0a1c'; g.fillRect(x0, y0, ww, hh);
    var off = (t * 12) % 1280;
    for (var k = -1; k < 2; k++) {
      var bx = -off + k * 1280, rnd = D.rng(33);
      for (var x = 0; x < 1280; x += 20 + Math.floor(rnd() * 28)) {
        var h = 40 + Math.floor(rnd() * 100); g.fillStyle = rnd() < 0.5 ? '#2a1d44' : '#352553'; g.fillRect(bx + x, 220 - h, 24, h);
        for (var wy = 220 - h + 8; wy < 214; wy += 12) if (rnd() < 0.35) { g.fillStyle = '#ffd88a'; g.fillRect(bx + x + 6, wy, 4, 4); }
      }
    }
    g.fillStyle = 'rgba(255,170,90,0.10)'; g.fillRect(x0, 84, ww, 140);
    g.fillStyle = '#c9ced6'; g.fillRect(x0, y0, ww, 84 - y0); g.fillStyle = '#b4bac4'; g.fillRect(x0, 224, ww, 70);
    for (var wx = -320; wx < x1; wx += 160) { g.fillStyle = '#c9ced6'; g.fillRect(wx, 84, 24, 140); g.fillStyle = '#9aa1ac'; g.fillRect(wx + 20, 84, 4, 140); }
    // the strip over the doors: each leg of the ride in its line's colour, the stations it runs between, the train
    g.fillStyle = '#ffffff'; g.fillRect(x0, 36, ww, 42);
    var X0 = 48, X1 = 592, stops = [I.from].concat(legs.map(function (l) { return MT.NODES[l.to].name; }));
    legs.forEach(function (l, q) {
      var a = X0 + (X1 - X0) * q / n, b = X0 + (X1 - X0) * (q + 1) / n, L2 = MT.LINES[l.line];
      if (L2.walk) { for (var dx2 = a; dx2 < b; dx2 += 8) { g.fillStyle = '#6a727e'; g.fillRect(Math.round(dx2), 49, 4, 4); } }
      else { g.fillStyle = L2.color; g.fillRect(Math.round(a), 48, Math.round(b - a), 6); if (L2.express) { g.fillStyle = '#ffffff'; g.fillRect(Math.round(a), 50, Math.round(b - a), 2); } }
    });
    stops.forEach(function (nm, q) {
      var sx = Math.round(X0 + (X1 - X0) * q / n), past = prog * n >= q - 0.01;
      RG.ell(g, sx + 0.5, 51.5, 7, 7, '#3a3f48'); RG.ell(g, sx + 0.5, 51.5, 5, 5, past ? '#3ad04a' : '#ffffff');
      D.text(g, nm, q === 0 ? Math.max(8, sx - 30) : q === n ? Math.min(632, sx + 30) : sx, 64, '#3a3f48', { align: q === 0 ? 'left' : q === n ? 'right' : 'center', scale: 1, bold: q === n });
    });
    var tx = Math.round(X0 + (X1 - X0) * prog); g.fillStyle = '#1a1420'; g.fillRect(tx - 9, 42, 18, 6); g.fillStyle = LN.color; g.fillRect(tx - 8, 43, 16, 4); g.fillStyle = '#1a1420'; g.fillRect(tx - 5, 44, 3, 2); g.fillRect(tx + 2, 44, 3, 2);
    D.text(g, 'DELHI METRO', 12, 12, '#3a3f48', { bold: true, scale: 2 });
    D.text(g, LN.walk ? 'ON FOOT: THE SKYWALK' : LN.name, Math.min(628, R.menuRight - 6), 12, '#3a3f48', { align: 'right', bold: true, scale: 2 });
    g.fillStyle = LN.walk ? '#6a727e' : LN.color; g.fillRect(x0, 78, ww, 6);
    g.fillStyle = '#8a929e'; g.fillRect(x0, 268, ww, 12); g.fillStyle = '#6a727e'; g.fillRect(x0, 280, ww, 6);
    g.fillStyle = '#4a4f58'; g.fillRect(x0, 290, ww, 70 + R.oy); for (var fx = -320; fx < x1; fx += 32) { g.fillStyle = '#545a64'; g.fillRect(fx, 290, 2, 70 + R.oy); }
    for (var px = -240; px < x1; px += 160) { g.fillStyle = '#e8ecf0'; g.fillRect(px, 84, 4, 206); g.fillStyle = '#9aa1ac'; g.fillRect(px + 4, 84, 2, 206); }
    // Dave, standing in the coach with a hand on the pole, swaying with it
    g.drawImage(RG.hero.R.idle[Math.floor(t / 40) % 2], 296 + Math.round(Math.sin(t / 17) * 2), 228);
    // the ticket
    var tyy = 104, tw2 = 300, txx = 320 - tw2 / 2;
    g.fillStyle = 'rgba(8,5,16,0.86)'; g.fillRect(txx, tyy, tw2, 40); g.fillStyle = I.paid ? '#3f86f4' : '#3ad04a'; g.fillRect(txx, tyy, tw2, 2);
    if (I.paid) { g.drawImage(T.items.ticket, txx + 10, tyy + 8); D.text(g, 'QR TICKET', txx + 44, tyy + 8, '#ffffff', { bold: true, scale: 2 }); D.text(g, '1 TOKEN', txx + tw2 - 12, tyy + 8, D.GRAD.gold, { align: 'right', bold: true, scale: 2 }); D.text(g, 'THE GATE READS IT AND LETS YOU THROUGH', txx + 44, tyy + 27, '#bfe6ff', { scale: 1 }); }
    else { D.text(g, 'NO TOKENS? KOI BAAT NAHI.', 320, tyy + 6, '#ffffff', { align: 'center', bold: true, scale: 2 }); D.text(g, 'A KIND UNCLE BUYS YOUR TICKET', 320, tyy + 26, '#9fe0b0', { align: 'center', scale: 1 }); }
    if (I.card && t > 50) {
      var cy = 150 - Math.round(Math.max(0, 1 - (t - 50) / 10) * 8);
      g.fillStyle = 'rgba(8,5,16,0.86)'; g.fillRect(txx, cy, tw2, 30); g.fillStyle = '#e8dcc8'; g.fillRect(txx, cy, tw2, 2);
      g.drawImage(T.items.card, txx + 10, cy + 3); D.text(g, 'A POSTCARD WITH YOUR FIRST TICKET', txx + 44, cy + 7, '#fff3c4', { scale: 1 }); D.text(g, 'SEE THE ALBUM', txx + 44, cy + 18, '#c8b8e0', { scale: 1 });
    }
    g.fillStyle = 'rgba(8,5,16,0.88)'; g.fillRect(x0, 296, ww, 64 + R.oy);
    D.text(g, 'AGLA STATION: ' + I.to, 320, 302, D.GRAD.gold, { align: 'center', bold: true, scale: 2 });
    fit(g, R.rideSays(I), 320, 322, 620, '#ffffff', { align: 'center' });
    D.text(g, 'DARWAZE BAAYIN TARAF KHULENGE', 320, 344, '#9fe0b0', { align: 'center', scale: 1 });
  }, true); };

  // ---------- the tally ----------
  // The plan of the level (LVL-4): three pixels a tile, with a mark on everything left behind.
  var MISS = { goods: ['#f2f2f2', 'GOODS LEFT'], token: ['#ffd23f', 'TOKENS'], zombie: ['#ff5a4a', 'TO CURE'], tub: ['#5ac8ff', 'TUBS'], kulhad: ['#ffb000', 'THE KULHAD'], card: ['#ff9ad8', 'THE POSTCARD'] };
  var planCache = { L: null, c: null, S: 3 };
  function planOf(L, maxW, maxH) {
    var S = 3; while (S < 5 && L.w * (S + 1) <= maxW && L.h * (S + 1) <= maxH) S++;
    if (planCache.L === L && planCache.S === S) return planCache.c;
    var c = D.makeCanvas(L.w * S, L.h * S), g = D.ctx(c), x, y;
    g.fillStyle = '#17132a'; g.fillRect(0, 0, c.width, c.height);
    for (y = 0; y < L.h; y++) for (x = 0; x < L.w; x++) {
      var tl = L.fg[y][x]; if (!tl) continue; var k = E.kind(tl);
      if (k === 'solid') { g.fillStyle = '#5a5078'; g.fillRect(x * S, y * S, S, S); }
      else if (k === 'stairs') { g.fillStyle = '#4a4266'; g.fillRect(x * S, y * S + 1, S, S - 1); }
      else if (k === 'oneway') { g.fillStyle = '#7a6f9a'; g.fillRect(x * S, y * S, S, 1); }
      else if (k === 'hazard') { g.fillStyle = '#7a2a4a'; g.fillRect(x * S, y * S + 1, S, S - 1); }
    }
    L.doors.forEach(function (o) { g.fillStyle = o.exit ? '#3ad04a' : '#c8a878'; var dx = Math.floor(o.x / 32) * S, dy = (Math.round(o.y / 32) - 2) * S; g.fillRect(dx, dy, S, S * 2); });
    g.fillStyle = '#ffffff'; g.fillRect(Math.floor(L.start.x / 32) * S, (Math.round(L.start.y / 32) - 2) * S + 2, S, S * 2 - 2);
    planCache.L = L; planCache.c = c; planCache.S = S; c.S = S;
    return c;
  }
  R.drawTally = function (g, TL, t) { menu(g, function () {
    var x0 = -R.ox, y0 = -R.oy, ww = R.VW, hh = R.VH, tt = TL.t, n = TL.rows.length, rowAt = function (i) { return 20 + i * 12; }, done = tt >= TL.len;
    g.fillStyle = INK; g.fillRect(x0, y0, ww, hh);
    g.fillStyle = '#17112a'; g.fillRect(x0, y0, ww, 40 - y0); g.fillStyle = '#ff9933'; g.fillRect(x0, 39, ww, 1);
    D.text(g, 'LEVEL ' + (TL.idx + 1) + ' CLEAR!', 16, 7, D.GRAD.gold, { bold: true, scale: 2 });
    D.text(g, TL.name, 16, 27, '#c8b8e0', { scale: 1 });
    // the stars and the medal: the ones won on this visit pop in when the rows are done
    var st = rowAt(n) + 8, marks = [['done', 'CLEAR'], ['cured', 'CURED'], ['kulhad', 'KULHAD'], ['tez', 'TEZ']];
    marks.forEach(function (m, k) {
      var cx = 458 + k * 46, now = TL.stars[m[0]] && !TL.had[m[0]], on = TL.had[m[0]] || (now && tt >= st + k * 6), hot = now && tt >= st + k * 6 && tt < st + k * 6 + 10;
      (k === 3 ? bolt : star)(g, cx - 9, 5, 2, on, hot);
      D.text(g, m[1], cx, 27, on ? '#ffe9c0' : '#6a5f86', { align: 'center', scale: 1 });
    });
    // the rows
    TL.rows.forEach(function (r, i) {
      if (tt < rowAt(i)) return;
      var y = 46 + i * 22, k = Math.min(1, (tt - rowAt(i)) / 10), pay = Math.round(r.pay * k), got = r.bonus > 0;
      D.text(g, r.label, 24, y, '#c8b8e0', { bold: true, scale: 2 }); D.text(g, r.val, 138, y, '#ffffff', { bold: true, scale: 2 });
      if (r.tag && (got || r.show)) D.text(g, r.tag, 284, y, '#9fe0b0', { scale: 2 });
      D.text(g, got ? '+' + pay : '-', 616, y, got ? D.GRAD.gold : '#6a5f7a', { align: 'right', bold: true, scale: 2 });
    });
    var ty = 46 + n * 22 + 2;
    if (tt >= rowAt(n)) {
      g.fillStyle = '#4a3d66'; g.fillRect(24, ty - 3, 592, 1);
      D.text(g, 'BONUS +' + TL.bonus, 24, ty + 2, D.GRAD.gold, { bold: true, scale: 2 });
      var wl = (TL.tokens ? '+' + TL.tokens + '  ' : '') + 'WALLET ' + TL.wallet, wlw = D.textW(wl, { bold: true, scale: 2 });
      D.text(g, wl, 616 - wlw, ty + 2, TL.tokens ? D.GRAD.gold : '#c8b8e0', { bold: true, scale: 2 }); g.drawImage(T.items.token, 616 - wlw - 28, ty - 3);
    }
    // the plan
    var py0 = ty + 24, ph = 356 - (R.touch ? rowPitch() - 4 : 32) - 8 - py0, pc = planOf(TL.L, 330, ph), PS = pc.S, pxx = 24, pyy = py0 + Math.max(0, Math.floor((ph - pc.height) / 2));
    g.fillStyle = '#4a3d66'; g.fillRect(pxx - 2, pyy - 2, pc.width + 4, pc.height + 4); g.drawImage(pc, pxx, pyy);
    var blink = Math.floor(t / 10) % 2, counts = {}, order = ['kulhad', 'card', 'token', 'zombie', 'tub', 'goods'];
    TL.miss.forEach(function (m) { counts[m.k] = (counts[m.k] || 0) + 1; });
    order.slice().reverse().forEach(function (kind) {
      TL.miss.forEach(function (m) {
        if (m.k !== kind) return;
        var mx = pxx + Math.round(m.x * PS) - 1, my = pyy + Math.round(m.y * PS) - 1, big = kind === 'kulhad' || kind === 'card';
        g.fillStyle = '#05040c'; g.fillRect(mx - 1, my - 1, big ? 6 : 5, big ? 6 : 5);
        g.fillStyle = big && blink ? '#ffffff' : MISS[kind][0]; g.fillRect(mx, my, big ? 4 : 3, big ? 4 : 3);
      });
    });
    var lx = pxx + pc.width + 16, ly = pyy, any = false;
    D.text(g, 'LEFT BEHIND', lx, ly, '#8f84a8', { scale: 1 }); ly += 12;
    order.forEach(function (kind) {
      if (!counts[kind]) return; any = true;
      g.fillStyle = MISS[kind][0]; g.fillRect(lx, ly + 1, 5, 5);
      D.text(g, MISS[kind][1] + (kind === 'kulhad' || kind === 'card' ? '' : ' ' + counts[kind]), lx + 10, ly, '#e6dcf5', { scale: 1 }); ly += 11;
    });
    if (!any) D.text(g, 'NOTHING. SAB KUCH MIL GAYA!', lx, ly, '#9fe0b0', { scale: 1 });
    if (TL.kept) D.text(g, 'AN EARLIER VISIT SCORED MORE. IT STANDS.', lx, pyy + pc.height - 8, '#ffb8a0', { scale: 1 });
    else if (TL.best && TL.had.done) D.text(g, 'YOUR BEST VISIT HERE: ' + TL.lvl, lx, pyy + pc.height - 8, '#9fe0b0', { scale: 1 });
    // the buttons, once everything is counted
    var pp = R.touch ? rowPitch() : 36, bh = pp - 4, by = 356 - bh, W2 = TL.menu.length === 1 ? [300] : [200, 240], total = W2.reduce(function (a, b) { return a + b; }, 0) + (W2.length - 1) * 12, bx = 320 - total / 2;
    TL.menu.forEach(function (it, k) { if (done) it.rect = button(g, it.label, bx, by, W2[k], bh, k === TL.sel, t); else it.rect = null; bx += W2[k] + 12; });
    R.tallyLaid = { plan: [pxx, pyy, pc.width, pc.height], rows: [24, 46, 592, n * 22], buttons: [320 - total / 2, by, total, bh], legend: [lx, pyy, 640 - lx, ly - pyy] };
  }, true); };

  // ---------- the bazaar ----------
  // What each thing looks like on its row: 40 by 40.
  var WARES = {
    nozzle: function (g, x, y) { RG.poly(g, [[x + 4, y + 16], [x + 20, y + 14], [x + 20, y + 26], [x + 4, y + 24]], '#e8402a'); g.fillStyle = '#ffd23f'; g.fillRect(x + 18, y + 12, 5, 16); for (var k = -2; k <= 2; k++) RG.limb(g, [x + 24, y + 20], [x + 38, y + 20 + k * 6], 2, 1, k % 2 ? '#7fd0ff' : '#2a8ae0', false); },
    jet: function (g, x, y) { RG.poly(g, [[x + 2, y + 16], [x + 12, y + 15], [x + 12, y + 25], [x + 2, y + 24]], '#e8402a'); g.fillStyle = '#ffd23f'; g.fillRect(x + 11, y + 14, 3, 12); g.fillStyle = '#2a8ae0'; g.fillRect(x + 14, y + 18, 26, 4); g.fillStyle = '#7fd0ff'; g.fillRect(x + 14, y + 19, 26, 2); g.fillStyle = '#ffffff'; g.fillRect(x + 36, y + 14, 2, 2); g.fillRect(x + 38, y + 25, 2, 2); },
    belt: function (g, x, y) { g.fillStyle = '#6a3a1a'; g.fillRect(x + 2, y + 14, 36, 6); g.fillStyle = '#ffd23f'; g.fillRect(x + 17, y + 13, 6, 8); [8, 28].forEach(function (bx) { g.fillStyle = '#2a8a5a'; g.fillRect(x + bx - 3, y + 18, 8, 18); g.fillRect(x + bx - 1, y + 10, 4, 8); g.fillStyle = '#7fe0b0'; g.fillRect(x + bx - 2, y + 20, 2, 12); g.fillStyle = '#e8f8ff'; g.fillRect(x + bx - 1, y + 8, 4, 3); }); },
    chai: function (g, x, y, t) { RG.poly(g, [[x + 10, y + 12], [x + 30, y + 12], [x + 27, y + 36], [x + 13, y + 36]], '#e8dcc8'); RG.poly(g, [[x + 12, y + 16], [x + 28, y + 16], [x + 26, y + 34], [x + 14, y + 34]], '#b86a2a'); g.fillStyle = '#d88a4a'; g.fillRect(x + 13, y + 16, 14, 2); var f = Math.floor((t || 0) / 10) % 3; g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(x + 15 + f, y + 4, 2, 5); g.fillRect(x + 22 - f, y + 2, 2, 6); }
  };
  R.drawBazaar = function (g, BZ, G, store, GOODS, t) { menu(g, function () {
    var x0 = -R.ox, y0 = -R.oy, ww = R.VW, hh = R.VH, touch = R.touch, sel = GOODS[BZ.sel];
    g.fillStyle = INK; g.fillRect(x0, y0, ww, hh);
    // an awning over the row of stalls, in the colours of a cloth market
    for (var ax = x0 - (x0 % 32 + 32) % 32; ax < x0 + ww; ax += 32) { g.fillStyle = (Math.round(ax / 32) % 2) ? '#c8322a' : '#f4ecd8'; g.fillRect(ax, 24, 32, 18); RG.poly(g, [[ax, 42], [ax + 32, 42], [ax + 16, 50]], (Math.round(ax / 32) % 2) ? '#a8221a' : '#d8ccb0'); }
    runBar(g, 'BAZAAR', G, store, t);
    BZ.rects = [];
    GOODS.forEach(function (it, i) {
      var x = 28, y = 56 + i * 56, w = 584, h = 52, on = i === BZ.sel, own = !it.life && store.up[it.id];
      g.fillStyle = on ? 'rgba(46,26,10,0.95)' : 'rgba(18,14,34,0.95)'; g.fillRect(x, y, w, h);
      g.fillStyle = on ? '#ff9933' : '#4a3d66'; g.fillRect(x, y, w, 2); g.fillRect(x, y + h - 2, w, 2); g.fillRect(x, y, 2, h); g.fillRect(x + w - 2, y, 2, h);
      g.fillStyle = '#0b0918'; g.fillRect(x + 6, y + 6, 40, 40); WARES[it.id](g, x + 6, y + 6, t);
      D.text(g, it.name, x + 56, y + 8, on ? D.GRAD.gold : '#e0d4f2', { bold: true, scale: 2 });
      D.text(g, it.stall, x + 56 + D.textW(it.name, { bold: true, scale: 2 }) + 12, y + 12, '#8f84a8', { scale: 1 });
      fit(g, it.says, x + 56, y + 29, 420, on ? '#ffe9c0' : '#a89cc0');
      if (own) D.text(g, 'YOURS', x + w - 12, y + 8, '#9fe0b0', { align: 'right', bold: true, scale: 2 });
      else { var pr = String(it.price), pw = D.textW(pr, { bold: true, scale: 2 }); D.text(g, pr, x + w - 12 - pw, y + 8, store.tokens >= it.price ? D.GRAD.gold : '#ff9a8a', { bold: true, scale: 2 }); g.drawImage(T.items.token, x + w - 12 - pw - 27, y + 3); }
      BZ.rects[i] = [x + R.ox, y - 2 + R.oy, w, 56];
    });
    // what the stallholder says
    var ny = 56 + GOODS.length * 56 + 2;
    D.text(g, BZ.note || '', 320, ny, BZ.good ? '#9fe0b0' : '#ffb8a0', { align: 'center', bold: true, scale: 2 });
    var pp = touch ? rowPitch() : 36, bh = pp - 4, by = 356 - bh, own2 = !sel.life && store.up[sel.id];
    BZ.back = button(g, '{ MAP', 28, by, 140, bh, false, t);
    BZ.buy = button(g, own2 ? 'YOURS ALREADY' : 'BUY: ' + sel.price + (sel.price === 1 ? ' TOKEN' : ' TOKENS'), 340, by, 272, bh, true, t, own2 || store.tokens < sel.price);
    if (!touch) D.text(g, '^ |  ENTER BUYS  ESC BACK', 254, by + 12, '#6a5f86', { align: 'center', scale: 1 });
    R.bazaarLaid = { note: [0, ny, 640, 14], buttons: [28, by, 584, bh], rows: [28, 56, 584, GOODS.length * 56 - 4] };
  }, true); };

  // ---------- the album ----------
  // Nine postcards (SCO-8). Each is the far view of its level, at half size, with a few lines on the back. What the
  // lines say was checked against the pages listed with the plan; the ninth tells what became of the Metro token (DEL-3).
  R.CARDS = [
    { key: 'c1', level: 1, bg: 'oldDelhi', title: 'CHANDNI CHOWK', lines: ['LAID OUT IN 1650 BY PRINCESS JAHANARA,', 'DAUGHTER OF SHAH JAHAN. A CHANNEL FROM', 'THE YAMUNA RAN DOWN IT, AND A POOL THAT', 'SHONE UNDER THE MOON GAVE IT ITS NAME.'] },
    { key: 'c2', level: 2, bg: 'cp', title: 'CONNAUGHT PLACE', lines: ['BUILT FROM 1929 TO 1933 TO A DESIGN BY', 'ROBERT TOR RUSSELL. PALIKA BAZAAR, DUG', 'BENEATH IT IN THE LATE 1970S, WAS THE', 'FIRST UNDERGROUND MARKET IN DELHI.'] },
    { key: 'c3', level: 3, bg: 'baoli', title: 'AGRASEN KI BAOLI', lines: ['A STEPWELL 60 METRES LONG AND 15 WIDE,', 'WITH 108 STEPS, ON HAILEY ROAD. NOBODY', 'KNOWS WHO FIRST DUG IT. WHAT STANDS NOW', 'IS THOUGHT TO BE 14TH-CENTURY WORK.'] },
    { key: 'c4', level: 4, bg: 'lodhi', title: 'LODHI GARDEN', lines: ['NINETY ACRES OF GARDEN AROUND THE TOMBS', 'OF MUHAMMAD SHAH AND SIKANDAR LODI, THE', 'BARA GUMBAD AND THE SHISHA GUMBAD. THE', 'MOSQUITOES ARE NOT USUALLY THIS BIG.'] },
    { key: 'c5', level: 5, bg: 'dwarka', title: 'DWARKA', lines: ['A SUB-CITY PLANNED BY THE DDA, AMONG THE', 'LARGEST IN ASIA: SECTORS 1 TO 29 AND', 'EIGHT METRO STATIONS. AT SECTOR 21 THE', 'BLUE LINE MEETS THE AIRPORT EXPRESS.'] },
    { key: 'c6', level: 6, bg: 'ridge', title: 'MALCHA MAHAL', lines: ['A HUNTING LODGE OF THE TUGHLAQ SULTANS', 'FROM THE 14TH CENTURY, NOW MOSTLY RUINS,', 'ON THE RIDGE AT CHANAKYAPURI. ITS NEXT', 'NEIGHBOUR IS ISRO\'S DELHI EARTH STATION.'] },
    { key: 'c7', level: 7, bg: 'yamuna', title: 'MOUNT GHAZIPUR', lines: ['THE LANDFILL AT GHAZIPUR DATES FROM 1984', 'AND COVERS ABOUT 70 ACRES. AT THE LAST', 'COUNT, IN 2019, IT STOOD 65 METRES HIGH:', 'TALLER THAN INDIA GATE, WHICH IS 42.'] },
    { key: 'c8', level: 8, bg: 'indiagate', title: 'INDIA GATE', lines: ['THE ALL INDIA WAR MEMORIAL, 42 METRES', 'HIGH, DESIGNED BY EDWIN LUTYENS. ITS', 'FIRST STONE WAS LAID IN 1921 AND IT WAS', 'OPENED TEN YEARS ON, IN FEBRUARY 1931.'] },
    { key: 'token', level: 0, bg: null, title: 'THE LAST TOKEN', lines: ['FOR YEARS A PLASTIC TOKEN OPENED THE', 'GATES OF THE DELHI METRO. QR PAPER', 'TICKETS CAME TO EVERY LINE ON 8 MAY 2023', 'AND THE TOKEN RETIRED. HERE IT IS MONEY.'] }
  ];
  var pics = {};
  // A card's picture, 320 by 168: the level's far and middle layers at half size. The ninth is drawn here: a platform, the token, the ticket.
  R.cardPic = function (card) {
    if (pics[card.key]) return pics[card.key];
    var c = D.makeCanvas(320, 168), g = c.getContext('2d');
    if (card.bg) {
      g.imageSmoothingEnabled = true; try { g.imageSmoothingQuality = 'high'; } catch (e) { }
      g.drawImage((T.bg[card.bg] || T.bg.oldDelhi)(640, 336), 0, 0, 320, 168);
      if (T.mid && T.mid[card.bg]) g.drawImage(T.mid[card.bg](640, 336), 0, 0, 320, 168);
    } else {
      g.imageSmoothingEnabled = false;
      R.sky(g, 320, 168, [[0, '#101a3a'], [0.6, '#1f3a78'], [1, '#2a4a98']]);
      g.fillStyle = '#c9ced6'; g.fillRect(0, 122, 320, 46); g.fillStyle = '#ffcc00'; g.fillRect(0, 126, 320, 4); g.fillStyle = '#9aa1ac'; for (var x = 0; x < 320; x += 24) g.fillRect(x, 134, 1, 34);
      // the token, large
      RG.ell(g, 104, 82, 54, 54, '#0a1430'); RG.ell(g, 104, 80, 52, 52, '#f2c230'); RG.ell(g, 100, 76, 44, 44, '#ffe27a'); RG.ell(g, 104, 80, 42, 42, '#f2c230'); RG.ell(g, 104, 80, 36, 36, '#1c4aa8'); RG.ell(g, 104, 78, 33, 31, '#2f68dc');
      [[82, 58, 9, 44], [117, 58, 9, 44], [91, 62, 6, 10], [111, 62, 6, 10], [97, 70, 14, 12]].forEach(function (r) { g.fillStyle = '#ffffff'; g.fillRect(r[0], r[1], r[2], r[3]); });
      RG.ell(g, 76, 46, 9, 5, '#fff8d8');
      // the ticket that took its place
      g.fillStyle = '#0a1430'; g.fillRect(206, 30, 84, 112); g.fillStyle = '#f8f8f4'; g.fillRect(202, 26, 84, 112);
      var q = D.rng(78); for (var yy = 0; yy < 12; yy++) for (var xx = 0; xx < 12; xx++) if (q() < 0.5) { g.fillStyle = '#1a1a1a'; g.fillRect(214 + xx * 5, 38 + yy * 5, 5, 5); }
      [[214, 38], [254, 38], [214, 78]].forEach(function (p) { g.fillStyle = '#1a1a1a'; g.fillRect(p[0], p[1], 20, 20); g.fillStyle = '#f8f8f4'; g.fillRect(p[0] + 5, p[1] + 5, 10, 10); g.fillStyle = '#1a1a1a'; g.fillRect(p[0] + 8, p[1] + 8, 4, 4); });
      g.fillStyle = '#3f86f4'; g.fillRect(212, 108, 64, 4); g.fillStyle = '#9aa1ac'; g.fillRect(212, 118, 48, 3); g.fillRect(212, 126, 56, 3);
    }
    return (pics[card.key] = c);
  };
  R.drawAlbum = function (g, AB, store, t) { menu(g, function () {
    UI.panel(g, 'DILLI DARSHAN');
    var have = 0; R.CARDS.forEach(function (c) { if (store.cards[c.key]) have++; });
    D.text(g, have + '/' + R.CARDS.length, 604, 28, '#c8b8e0', { align: 'right', scale: 2 });
    g.fillStyle = 'rgba(8,5,16,0.7)'; g.fillRect(30, 22, 92, 24); g.fillStyle = '#4a3d66'; g.fillRect(30, 22, 92, 2); g.fillRect(30, 44, 92, 2); g.fillRect(30, 22, 2, 24); g.fillRect(120, 22, 2, 24);
    D.text(g, '{ BACK', 76, 27, '#c8b8e0', { align: 'center', scale: 2 }); AB.back = [22 + R.ox, 8 + R.oy, 110, 42];
    AB.rects = [];
    R.CARDS.forEach(function (c, i) {
      var x = 74 + (i % 3) * 176, y = 56 + Math.floor(i / 3) * 96, on = i === AB.sel, got = !!store.cards[c.key];
      if (on) { g.fillStyle = Math.floor(t / 8) % 2 ? '#ffd23f' : '#ff9933'; g.fillRect(x - 5, y - 5, 150, 84); }
      g.fillStyle = got ? '#f4ecd8' : '#2a2438'; g.fillRect(x - 3, y - 3, 146, 80);
      if (got) { g.imageSmoothingEnabled = true; g.drawImage(R.cardPic(c), x, y, 140, 74); g.imageSmoothingEnabled = false; }
      else { g.fillStyle = '#17132a'; g.fillRect(x, y, 140, 74); D.text(g, '?', x + 70, y + 20, '#4a4266', { align: 'center', bold: true, scale: 5 }); }
      D.text(g, got ? c.title : c.level ? 'HIDDEN IN LEVEL ' + c.level : 'RIDE THE METRO', x + 70, y + 82, got ? (on ? '#ffffff' : '#e6dcf5') : '#8f84a8', { align: 'center', scale: 1 });
      AB.rects[i] = [x - 12 + R.ox, y - 6 + R.oy, 164, 94];
    });
    if (AB.view) {
      // the card picked, turned to be read
      var c2 = R.CARDS[AB.sel], k = Math.min(1, (AB.t - (AB.vt || 0)) / 8);
      g.fillStyle = 'rgba(5,3,10,' + (0.8 * k).toFixed(2) + ')'; g.fillRect(-R.ox, -R.oy, R.VW, R.VH);
      var cw = 520, ch = 332, cx = 60, cy = 14 + Math.round((1 - k) * 16);
      g.fillStyle = '#1a1020'; g.fillRect(cx + 4, cy + 4, cw, ch); g.fillStyle = '#f4ecd8'; g.fillRect(cx, cy, cw, ch); g.fillStyle = '#d8ccb0'; g.fillRect(cx, cy + ch - 3, cw, 3);
      g.fillStyle = '#2a1a20'; g.fillRect(158, cy + 10, 324, 172); g.drawImage(R.cardPic(c2), 160, cy + 12);
      g.fillStyle = '#d8483a'; g.fillRect(cx + cw - 50, cy + 12, 36, 44); g.fillStyle = '#f4ecd8'; g.fillRect(cx + cw - 46, cy + 16, 28, 36); star(g, cx + cw - 41, cy + 25, 2, true);
      D.text(g, 'DILLI', cx + 14, cy + 14, '#8a7a68', { bold: true, scale: 2 }); D.text(g, 'DARSHAN', cx + 14, cy + 32, '#8a7a68', { bold: true, scale: 1 });
      D.text(g, c2.title, 320, cy + 192, '#2a1a20', { align: 'center', bold: true, scale: 2 });
      c2.lines.forEach(function (ln, q) { D.text(g, ln, 320, cy + 214 + q * 20, '#3a2a30', { align: 'center', scale: 2 }); });
      D.text(g, c2.level ? 'FOUND IN LEVEL ' + c2.level + ': ' + D.LEVELS2[c2.level - 1].name : 'CAME WITH YOUR FIRST METRO TICKET', 320, cy + ch - 26, '#8a7a68', { align: 'center', scale: 1 });
      D.text(g, R.touch ? 'TAP TO PUT IT BACK' : 'ENTER PUTS IT BACK', 320, cy + ch - 14, '#a89888', { align: 'center', scale: 1 });
      R.albumLaid = { card: [cx, cy, cw, ch], text: [cx + 10, cy + 192, cw - 20, 100] };
    }
  }); };

  // ---------- the end, with every kulhad found ----------
  // Chai on the lawns of India Gate (SCO-8): the eight golden kulhads in a row on a durrie, steam rising, Dave with
  // his own, and the people of the city he squirted the smog out of.
  R.drawChai = function (g, V, A) { menu(g, function () {
    var t = V.t, x0 = -R.ox, y0 = -R.oy, ww = R.VW, hh = R.VH, EN = RG.enemies, H = RG.hero.R;
    g.save(); g.translate(x0, y0); R.sky(g, ww, hh, [[0, '#ffb86a'], [0.35, '#ffd89a'], [0.62, '#bfe2ff'], [1, '#e8f6ff']]); g.restore();
    RG.ell(g, 130, 156, 30, 30, '#fff3b0'); RG.ell(g, 130, 156, 24, 24, '#ffffff');
    var ix = 400, ib = 246;
    g.fillStyle = '#d8b088'; g.fillRect(ix - 54, ib - 128, 108, 128); g.fillStyle = '#a87858'; g.fillRect(ix - 22, ib - 90, 44, 90); RG.ell(g, ix, ib - 90, 22, 22, '#a87858');
    g.fillStyle = '#e4c09a'; g.fillRect(ix - 60, ib - 140, 120, 14); g.fillRect(ix - 43, ib - 156, 86, 16); g.fillRect(ix - 29, ib - 167, 58, 11); RG.ell(g, ix, ib - 170, 19, 8, '#e4c09a');
    D.text(g, 'INDIA', ix, ib - 122, '#8a5a3a', { align: 'center', scale: 1 });
    for (var tx = x0 - 20; tx < x0 + ww + 40; tx += 46) { if (Math.abs(tx - ix) < 90) continue; var th = 40 + ((tx * 7) % 19 + 19) % 19; g.fillStyle = '#5a3a2a'; g.fillRect(tx + 8, ib - th + 14, 3, th - 14); RG.ell(g, tx + 9, ib - th, 20, 16, '#2e7a3a'); RG.ell(g, tx + 3, ib - th - 4, 12, 10, '#3e9a4a'); }
    g.fillStyle = '#4aa84a'; g.fillRect(x0, ib, ww, hh - ib + R.oy); g.fillStyle = '#3e9a40'; for (var gy = ib + 6; gy < 360 + R.oy; gy += 9) for (var gx = x0 + (gy % 18); gx < x0 + ww; gx += 23) g.fillRect(gx, gy, 5, 1);
    // the durrie, and the row of kulhads on it
    RG.poly(g, [[150, 292], [490, 292], [520, 334], [120, 334]], '#c8322a'); RG.poly(g, [[158, 297], [482, 297], [506, 329], [134, 329]], '#e8a030');
    for (var s2 = 0; s2 < 9; s2++) { g.fillStyle = s2 % 2 ? '#1c4aa8' : '#f4ecd8'; g.fillRect(146 + s2 * 40, 310, 28, 3); }
    for (var k = 0; k < V.kulhads; k++) {
      var kx = 172 + k * 38, ky = 288 + (k % 2) * 4, up = Math.min(1, Math.max(0, (t - 20 - k * 8) / 12));
      if (up <= 0) continue;
      g.globalAlpha = up; g.drawImage(T.items.kulhad[(Math.floor(t / 8) + k) % 5], kx, ky + Math.round((1 - up) * 10)); g.globalAlpha = 1;
      var f = (t + k * 9) % 40; g.fillStyle = 'rgba(255,255,255,' + (0.6 * (1 - f / 40)).toFixed(2) + ')'; g.fillRect(kx + 8 + Math.round(Math.sin((t + k * 13) / 9) * 2), ky - 4 - Math.floor(f / 3), 2, 4); g.fillRect(kx + 14 - Math.round(Math.sin((t + k * 7) / 11) * 2), ky - 8 - Math.floor(f / 4), 2, 3);
    }
    // the people of the city, and Dave with his chai
    [[84, 'citizenM', 'R'], [556, 'citizenF', 'L'], [28, 'citizenF', 'R'], [606, 'citizenM', 'L']].forEach(function (p, q) {
      var C = EN[p[1]], fr = (Math.floor(t / 20) + q) % 4 < 2 ? C.wave[p[2]][(t >> 3) % 2] : C.stand[p[2]][0];
      R.drawT(g, fr, p[0], 294 + (q > 1 ? 8 : 0));
    });
    var ph = t % 150, sip = ph < 12 ? H.sip[0] : ph < 70 ? H.sip[1] : ph < 82 ? H.sip[2] : H.idle[Math.floor(t / 40) % 2];
    R.drawT(g, sip, 320, 294);
    if (t > 30) { D.text(g, 'CHAI ON THE LAWNS', 320, 10, D.GRAD.gold, { align: 'center', bold: true, scale: 4, outline: '#1a0a06' }); D.text(g, 'ALL ' + V.kulhads + ' GOLDEN KULHADS FOUND. SHUKRIYA, DILLI!', 320, 48, '#3a1a10', { align: 'center', bold: true, scale: 2 }); }
    if (t > 200) D.text(g, V.touch ? 'TAP TO CONTINUE' : 'PRESS ENTER', 320, 341, (Math.floor(t / 10) % 2) ? '#ffffff' : '#fff3a0', { align: 'center', scale: 2, shadow: '#1a3a1a' });
  }, true); };
})(DDD);
