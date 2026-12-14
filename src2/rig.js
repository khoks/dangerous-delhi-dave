/* ===== Dangerous Delhi Dave v2 — pixel rig: crisp polygon rasterizer + posed hero sprite ===== */
(function (D) {
  'use strict';
  var RG = D.RIG = {};

  // ---------- crisp rasterizer (no anti-aliasing) ----------
  function poly(g, pts, col) {
    var minY = 1e9, maxY = -1e9, n = pts.length;
    for (var i = 0; i < n; i++) { minY = Math.min(minY, pts[i][1]); maxY = Math.max(maxY, pts[i][1]); }
    g.fillStyle = col;
    for (var y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      var cy = y + 0.5, xs = [];
      for (var k = 0; k < n; k++) {
        var a = pts[k], b = pts[(k + 1) % n];
        if ((a[1] <= cy && b[1] > cy) || (b[1] <= cy && a[1] > cy)) xs.push(a[0] + (cy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort(function (p, q) { return p - q; });
      for (var j = 0; j + 1 < xs.length; j += 2) {
        var x0 = Math.ceil(xs[j] - 0.5), x1 = Math.floor(xs[j + 1] - 0.5);
        if (x1 >= x0) g.fillRect(x0, y, x1 - x0 + 1, 1);
      }
    }
  }
  function ell(g, cx, cy, rx, ry, col) {
    g.fillStyle = col;
    for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      var dy = (y + 0.5 - cy) / ry; if (Math.abs(dy) > 1) continue;
      var w = rx * Math.sqrt(1 - dy * dy), x0 = Math.ceil(cx - w - 0.5), x1 = Math.floor(cx + w - 0.5);
      if (x1 >= x0) g.fillRect(x0, y, x1 - x0 + 1, 1);
    }
  }
  // thick segment (capsule-ish) from p to q with widths w0 -> w1
  function limb(g, p, q, w0, w1, col, round) {
    var dx = q[0] - p[0], dy = q[1] - p[1], L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L, ny = dx / L;
    poly(g, [[p[0] + nx * w0 / 2, p[1] + ny * w0 / 2], [q[0] + nx * w1 / 2, q[1] + ny * w1 / 2], [q[0] - nx * w1 / 2, q[1] - ny * w1 / 2], [p[0] - nx * w0 / 2, p[1] - ny * w0 / 2]], col);
    if (round !== false) { ell(g, p[0], p[1], w0 / 2, w0 / 2, col); ell(g, q[0], q[1], w1 / 2, w1 / 2, col); }
  }
  function rot(p, o, a) { var c = Math.cos(a), s = Math.sin(a), x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + x * c - y * s, o[1] + x * s + y * c]; }
  function polyR(g, pts, o, a, col) { poly(g, pts.map(function (p) { return rot(p, o, a); }), col); }
  RG.poly = poly; RG.ell = ell; RG.limb = limb; RG.rot = rot; RG.polyR = polyR;

  // 1px dark outline around every opaque silhouette (classic sprite readability)
  RG.outline = function (c, col, alphaCut, keep) {
    var g = c.getContext('2d'), w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), d = im.data;
    var cut = alphaCut || 40, out = new Uint8Array(w * h);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] >= cut) continue;
      var n = (x > 0 && d[(y * w + x - 1) * 4 + 3] >= cut) || (x < w - 1 && d[(y * w + x + 1) * 4 + 3] >= cut) ||
        (y > 0 && d[((y - 1) * w + x) * 4 + 3] >= cut) || (y < h - 1 && d[((y + 1) * w + x) * 4 + 3] >= cut);
      if (n) out[y * w + x] = 1;
    }
    var r = parseInt(col.slice(1, 3), 16), gg = parseInt(col.slice(3, 5), 16), b = parseInt(col.slice(5, 7), 16);
    for (var i = 0; i < w * h; i++) if (out[i]) { d[i * 4] = r; d[i * 4 + 1] = gg; d[i * 4 + 2] = b; d[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
    if (keep) c._im = im;                         // kept for rim(), which would otherwise read the canvas back a second time
    return c;
  };
  // A rim of light along a sprite's top edge (and a fainter one down its sides): run after outline(). It lifts dark
  // figures off dark walls without changing their colours. oc is the outline colour, so the outline is left alone.
  RG.rim = function (c, oc, col, top, side) {
    var g = c.getContext('2d'), w = c.width, h = c.height, im = c._im || g.getImageData(0, 0, w, h), d = im.data;
    var or = parseInt(oc.slice(1, 3), 16), og = parseInt(oc.slice(3, 5), 16), ob = parseInt(oc.slice(5, 7), 16), r = parseInt(col.slice(1, 3), 16), gg = parseInt(col.slice(3, 5), 16), b = parseInt(col.slice(5, 7), 16);
    function isOut(x, y) { if (x < 0 || y < 0 || x >= w || y >= h) return false; var i = (y * w + x) * 4; return d[i + 3] > 200 && d[i] === or && d[i + 1] === og && d[i + 2] === ob; }
    function clear(x, y) { return x < 0 || y < 0 || x >= w || y >= h || d[(y * w + x) * 4 + 3] < 40; }
    var todo = [];
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var i = (y * w + x) * 4; if (d[i + 3] < 200 || isOut(x, y)) continue;
      var k = (isOut(x, y - 1) && clear(x, y - 2)) ? top : ((isOut(x - 1, y) && clear(x - 2, y)) || (isOut(x + 1, y) && clear(x + 2, y))) ? side : 0;
      if (k) todo.push([i, k]);
    }
    todo.forEach(function (q) { var i = q[0], k = q[1]; d[i] = Math.round(d[i] + (r - d[i]) * k); d[i + 1] = Math.round(d[i + 1] + (gg - d[i + 1]) * k); d[i + 2] = Math.round(d[i + 2] + (b - d[i + 2]) * k); });
    g.putImageData(im, 0, 0); c._im = null;
    return c;
  };
  // flash copy (white silhouette) for hit feedback
  RG.flash = function (src, col) {
    var c = D.makeCanvas(src.width, src.height), g = c.getContext('2d');
    g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col || '#ffffff'; g.fillRect(0, 0, c.width, c.height);
    return c;
  };

  // ---------- hero palette (from the photo) ----------
  var P = RG.HERO_PAL = {
    hair: '#151012', hairHi: '#3b2c28', skin: '#b9784f', skinSh: '#8e5636', skinHi: '#d29468',
    glass: '#e8eef6', glassD: '#9aa8b8', frame: '#70798a', frameHi: '#e4ecf4', lensLo: '#d0a488', eye: '#16131c', mouth: '#5e2020', teeth: '#f8f4ee',
    shirt: '#f7f8fa', shirtSh: '#c8cdd8', shirtD: '#a8aebb', panel: '#13a374', panelSh: '#0c7653',
    sleeve: '#2685e3', sleeveSh: '#1a62b2', lime: '#cde83b', limeSh: '#a5bf28', navy: '#1a2549',
    jeans: '#a9caeb', jeansSh: '#7fa4ce', jeansD: '#6488b6', shoe: '#f3f3f3', shoeSh: '#b9c1cc', sole: '#7f8794',
    gun: '#ff8a1a', gunHi: '#ffc070', gunSh: '#c85f00', tank: '#2bb34a', tankHi: '#86e89a', water: '#5ac8ff', pump: '#5a6270', pumpHi: '#9aa2ae', nozzle: '#1f8f3a',
    outline: '#120c14'
  };

  // two-bone IK: from shoulder s to target t with bone lengths a, b; bend: +1 / -1
  function ik(s, t, a, b, bend) {
    var dx = t[0] - s[0], dy = t[1] - s[1], d = Math.min(Math.sqrt(dx * dx + dy * dy), a + b - 0.01);
    var ang = Math.atan2(dy, dx), cosA = (a * a + d * d - b * b) / (2 * a * d);
    var A = Math.acos(Math.max(-1, Math.min(1, cosA)));
    var e = ang + bend * A;
    return [s[0] + Math.cos(e) * a, s[1] + Math.sin(e) * a];
  }
  RG.ik = ik;

  // ---------- the pichkari (pump water gun), drawn along direction a from pivot o ----------
  function pichkari(g, o, a, pump, water) {
    // local coords: x forward along barrel, y down
    var L = function (pts, col) { polyR(g, pts.map(function (p) { return [o[0] + p[0], o[1] + p[1]]; }), o, a, col); };
    L([[-7, -1], [-2, -1], [-2, 6], [-6, 6]], P.pumpHi);                 // rear grip
    L([[-6, 0], [-3, 0], [-3, 5], [-6, 5]], P.pump);
    L([[-8, -3], [20, -3], [20, 2], [-8, 2]], P.gunSh);                  // barrel shadow
    L([[-8, -4], [20, -4], [20, 1], [-8, 1]], P.gun);                    // barrel
    L([[-6, -4], [18, -4], [18, -3], [-6, -3]], P.gunHi);
    L([[20, -3], [24, -2], [24, 0], [20, 1]], P.nozzle);                 // nozzle
    L([[5, -9], [13, -9], [13, -4], [5, -4]], P.tank);                   // reservoir
    var lvl = Math.max(0, Math.min(1, water == null ? 1 : water));
    if (lvl > 0) L([[5.5, -4 - 4.5 * lvl], [12.5, -4 - 4.5 * lvl], [12.5, -4], [5.5, -4]], P.water);
    L([[6, -8], [7, -8], [7, -5], [6, -5]], P.tankHi);
    var pp = 11 + (pump || 0);
    L([[pp, 1], [pp + 7, 1], [pp + 7, 4], [pp, 4]], P.pump);             // pump slide
    L([[pp, 1], [pp + 7, 1], [pp + 7, 2], [pp, 2]], P.pumpHi);
  }
  RG.pichkari = pichkari;

  // ---------- hero pose drawing (48x64, facing right, feet at y=63) ----------
  // pose: {bob, lean, aim (rad), gunY (raise the pichkari: -6 is the firing height), gunX (push it forward), legs:[[thigh,shin],[thigh,shin]], pump, water, recoil, armsUp, noGun}
  RG.drawHero = function (g, pose) {
    var bob = pose.bob || 0, lean = pose.lean || 0, ox = 22 + (pose.recoil || 0), hipY = 36 + bob;
    var legs = pose.legs || [[0.05, 0.05], [-0.05, -0.05]];
    function leg(i, back) {
      var th = legs[i][0], sh = legs[i][1];
      var hip = [ox + (back ? -1 : 1), hipY];
      var knee = [hip[0] + Math.sin(th) * 13, hip[1] + Math.cos(th) * 13];
      var ank = [knee[0] + Math.sin(sh) * 13, knee[1] + Math.cos(sh) * 13];
      limb(g, hip, knee, 8, 7, back ? P.jeansSh : P.jeans);
      limb(g, knee, ank, 7, 6, back ? P.jeansD : P.jeansSh);
      if (!back) limb(g, [hip[0] + 2, hip[1] + 1], [knee[0] + 2, knee[1]], 2, 2, P.jeans, false);
      var fa = sh * 0.6;   // shoe follows the shin a little
      polyR(g, [[ank[0] - 3, ank[1] - 2], [ank[0] + 7, ank[1] - 1], [ank[0] + 8, ank[1] + 2], [ank[0] - 3, ank[1] + 2]], ank, -fa * 0.4, back ? P.shoeSh : P.shoe);
      polyR(g, [[ank[0] - 3, ank[1] + 2], [ank[0] + 8, ank[1] + 2], [ank[0] + 8, ank[1] + 3], [ank[0] - 3, ank[1] + 3]], ank, -fa * 0.4, P.sole);
    }
    leg(1, true);
    // torso (leans with lean)
    var sh = [ox + 2 + lean * 4, 19 + bob], wa = [ox, hipY];
    var tor = [[sh[0] - 9, sh[1] + 1], [sh[0] - 6, sh[1] - 1], [sh[0] + 7, sh[1] - 1], [sh[0] + 10, sh[1] + 1], [wa[0] + 8, wa[1] + 1], [wa[0] - 7, wa[1] + 1]];
    // back arm (far side, white sleeve) — goes behind the torso
    var aim = pose.aim || 0, piv = [sh[0] + 4 + (pose.gunX || 0), sh[1] + 15 + (pose.gunY || 0)], dirx = Math.cos(aim), diry = Math.sin(aim);
    var rearGrip = [piv[0] - 3 * dirx - 2 * -diry, piv[1] - 3 * diry + 2 * dirx];
    var frontGrip = [piv[0] + 14 * dirx + 3 * -diry + (pose.pump || 0) * dirx, piv[1] + 14 * diry + 3 * dirx + (pose.pump || 0) * diry];
    var sBack = [sh[0] - 4, sh[1] + 2];
    if (pose.gunDown) {                      // pichkari hangs from the back hand, nozzle down
      var gp = [sh[0] - 1, sh[1] + 19];
      pichkari(g, gp, 1.15, 0, 1);
      var eG = ik(sBack, [gp[0] - 1, gp[1] - 2], 9, 9, -1);
      limb(g, sBack, eG, 6, 5, P.shirtD); limb(g, eG, [gp[0] - 1, gp[1] - 2], 5, 4, P.skinSh);
    } else if (!pose.noGun) {
      var eB = ik(sBack, rearGrip, 9, 9, 1);
      limb(g, sBack, eB, 6, 5, P.shirtD); limb(g, eB, rearGrip, 5, 4, P.skinSh);
    } else {
      var hb = [sBack[0] - 2, sBack[1] + 15 - (pose.armsUp ? 26 : 0)];
      var eb2 = ik(sBack, hb, 9, 9, -1); limb(g, sBack, eb2, 6, 5, P.shirtD); limb(g, eb2, hb, 5, 4, P.skinSh);
    }
    poly(g, tor, P.shirt);
    poly(g, [[sh[0] - 8, sh[1]], [sh[0] - 5, sh[1]], [wa[0] - 4, wa[1] + 1], [wa[0] - 7, wa[1] + 1]], P.shirtSh);
    // colour-block panel on the front (emerald, lime base, navy piping) — as in the photo
    var px0 = sh[0] + 1, px1 = sh[0] + 9, bx0 = wa[0] + 1, bx1 = wa[0] + 8;
    poly(g, [[px0, sh[1] + 3], [px1, sh[1] + 2], [bx1, wa[1] + 1], [bx0, wa[1] + 1]], P.panel);
    poly(g, [[px1 - 2, sh[1] + 2], [px1, sh[1] + 2], [bx1, wa[1] + 1], [bx1 - 2, wa[1] + 1]], P.panelSh);
    var ly = wa[1] - 6;
    poly(g, [[bx0 + (px0 - bx0) * 0.3, ly], [bx1 + (px1 - bx1) * 0.3, ly], [bx1, wa[1] + 1], [bx0, wa[1] + 1]], P.lime);
    limb(g, [px0, sh[1] + 3], [bx0, wa[1] + 1], 1.2, 1.2, P.navy, false);
    // collar + placket
    poly(g, [[sh[0] - 3, sh[1] - 1], [sh[0] + 4, sh[1] - 1], [sh[0] + 3, sh[1] + 3], [sh[0], sh[1] + 1], [sh[0] - 2, sh[1] + 3]], P.shirt);
    limb(g, [sh[0] - 2, sh[1] + 3], [sh[0], sh[1] + 1], 1, 1, P.shirtD, false); limb(g, [sh[0], sh[1] + 1], [sh[0] + 3, sh[1] + 3], 1, 1, P.shirtD, false);
    g.fillStyle = P.shirtD; g.fillRect(Math.round(sh[0]), Math.round(sh[1] + 3), 1, 5);
    leg(0, false);
    // neck + head
    var hc = [sh[0] + 1 + lean * 2, 9 + bob];
    limb(g, [sh[0] + 0.5, sh[1] + 1], [hc[0] - 0.5, hc[1] + 5], 5, 5, P.skinSh, false);
    ell(g, hc[0] - 0.5, hc[1] - 1.5, 7.6, 6.6, P.hair);                       // hair mass
    ell(g, hc[0] + 1.2, hc[1] + 1.2, 6.2, 6.9, P.skin);                        // face
    ell(g, hc[0] + 3.2, hc[1] + 3.5, 2.6, 2.4, P.skinHi);
    poly(g, [[hc[0] - 7.5, hc[1] - 2], [hc[0] - 3, hc[1] - 8.5], [hc[0] + 5, hc[1] - 8], [hc[0] + 8.2, hc[1] - 4], [hc[0] + 6.6, hc[1] - 2.6], [hc[0] + 1, hc[1] - 4], [hc[0] - 4, hc[1] - 1], [hc[0] - 6, hc[1] + 3]], P.hair); // fringe swept forward
    poly(g, [[hc[0] - 1, hc[1] - 8], [hc[0] + 4, hc[1] - 7.5], [hc[0] + 2, hc[1] - 6.6]], P.hairHi);
    ell(g, hc[0] - 4, hc[1] + 1.2, 1.6, 2.2, P.skinSh);                        // ear
    // Glasses: thin, nearly rimless frames, as in the photo. A grey line along the top of the near lens, a fainter one
    // under it, the temple arm back to the ear; the skin shows through. (They were solid white frames: two white
    // patches on his face.)
    var gy = hc[1] - 0.2, fx = Math.round(hc[0] + 1), fy = Math.round(gy - 1);
    g.fillStyle = P.frame; g.fillRect(Math.round(hc[0] - 3), Math.round(gy), 4, 1);                  // temple arm to the ear
    g.fillRect(fx, fy, 5, 1); g.fillRect(fx, fy + 1, 1, 2); g.fillRect(fx + 5, fy, 1, 1); g.fillRect(fx + 6, fy, 1, 2);      // top rim, hinge, bridge, the far lens
    g.fillStyle = P.lensLo; g.fillRect(fx + 1, fy + 3, 4, 1); g.fillRect(fx + 4, fy + 1, 1, 2);       // the lower edge of the glass, catching the light
    g.fillStyle = P.frameHi; g.fillRect(fx + 3, fy, 1, 1);
    if (pose.blink) { g.fillStyle = P.eye; g.fillRect(Math.round(hc[0] + 2), Math.round(gy + 1), 3, 1); }
    else if (pose.shock) { g.fillStyle = '#ffffff'; g.fillRect(Math.round(hc[0] + 2), Math.round(gy - 0.5), 3, 3); g.fillStyle = P.eye; g.fillRect(Math.round(hc[0] + 3), Math.round(gy + 0.5), 1, 1); }
    else { g.fillStyle = P.eye; g.fillRect(Math.round(hc[0] + 3), Math.round(gy), 2, 2); g.fillStyle = '#f6f2ea'; g.fillRect(Math.round(hc[0] + 2), Math.round(gy), 1, 1); }
    // nose + smile
    g.fillStyle = P.skinSh; g.fillRect(Math.round(hc[0] + 7), Math.round(hc[1] + 2), 1, 2);
    if (pose.shock) { g.fillStyle = P.mouth; g.fillRect(Math.round(hc[0] + 3), Math.round(hc[1] + 3), 3, 3); g.fillStyle = '#2a0a0a'; g.fillRect(Math.round(hc[0] + 4), Math.round(hc[1] + 4), 1, 1); }
    else if (pose.sip === 1) { g.fillStyle = P.mouth; g.fillRect(Math.round(hc[0] + 4), Math.round(hc[1] + 4), 2, 1); }
    else { g.fillStyle = P.mouth; g.fillRect(Math.round(hc[0] + 2), Math.round(hc[1] + 5), 5, 1); g.fillRect(Math.round(hc[0] + 1), Math.round(hc[1] + 4), 1, 1);
      g.fillStyle = P.teeth; g.fillRect(Math.round(hc[0] + 3), Math.round(hc[1] + 4), 3, 1); }
    // front arm (blue sleeve) + the pichkari
    var sF = [sh[0] + 3, sh[1] + 2];
    if (pose.sip != null) {
      var cup = [[sh[0] + 9, sh[1] + 7], [hc[0] + 7, hc[1] + 4], [hc[0] + 8, hc[1] + 8]][pose.sip];
      var eS = ik(sF, [cup[0] - 2, cup[1] + 2], 9, 9, 1);
      limb(g, sF, [sF[0] + (eS[0] - sF[0]) * 0.55, sF[1] + (eS[1] - sF[1]) * 0.55], 7, 6, P.sleeve);
      limb(g, [sF[0] + (eS[0] - sF[0]) * 0.55, sF[1] + (eS[1] - sF[1]) * 0.55], eS, 5, 5, P.skin); limb(g, eS, [cup[0] - 2, cup[1] + 2], 5, 4, P.skin);
      var tilt = pose.sip === 1 ? -0.5 : 0;
      polyR(g, [[cup[0] - 3, cup[1] - 3], [cup[0] + 3, cup[1] - 3], [cup[0] + 2, cup[1] + 3], [cup[0] - 2, cup[1] + 3]], cup, tilt, '#b5562e');
      polyR(g, [[cup[0] - 3, cup[1] - 3], [cup[0] + 3, cup[1] - 3], [cup[0] + 3, cup[1] - 2], [cup[0] - 3, cup[1] - 2]], cup, tilt, '#e08a5a');
      ell(g, cup[0] - 2, cup[1] + 1, 1.8, 1.8, P.skinSh);
      if (pose.sip === 0) { g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(Math.round(cup[0]), Math.round(cup[1] - 6), 1, 2); g.fillRect(Math.round(cup[0] + 1), Math.round(cup[1] - 8), 1, 2); }
    } else if (pose.cheer) {
      var fist = [sh[0] + 7, sh[1] - 15 + (pose.cheerK ? 3 : 0)];
      var eC = ik(sF, fist, 9, 9, -1);
      limb(g, sF, [sF[0] + (eC[0] - sF[0]) * 0.55, sF[1] + (eC[1] - sF[1]) * 0.55], 7, 6, P.sleeve);
      limb(g, [sF[0] + (eC[0] - sF[0]) * 0.55, sF[1] + (eC[1] - sF[1]) * 0.55], eC, 5, 5, P.skin); limb(g, eC, fist, 5, 4, P.skin);
      ell(g, fist[0], fist[1] - 1, 3, 3, P.skin); ell(g, fist[0] + 1, fist[1] - 2, 1.5, 1.2, P.skinHi);
    } else if (!pose.noGun) {
      pichkari(g, piv, aim, pose.pump || 0, pose.water);
      var eF = ik(sF, frontGrip, 9, 9, 1);
      limb(g, sF, [sF[0] + (eF[0] - sF[0]) * 0.55, sF[1] + (eF[1] - sF[1]) * 0.55], 7, 6, P.sleeve);
      limb(g, [sF[0] + (eF[0] - sF[0]) * 0.55, sF[1] + (eF[1] - sF[1]) * 0.55], eF, 5, 5, P.skin);
      limb(g, eF, frontGrip, 5, 4, P.skin);
      ell(g, frontGrip[0], frontGrip[1], 2.3, 2.3, P.skinSh);
    } else {
      var hf = [sF[0] + 6, sF[1] + 14 - (pose.armsUp ? 28 : 0)];
      var ef = ik(sF, hf, 9, 9, pose.armsUp ? 1 : -1);
      limb(g, sF, [sF[0] + (ef[0] - sF[0]) * 0.55, sF[1] + (ef[1] - sF[1]) * 0.55], 7, 6, P.sleeve);
      limb(g, [sF[0] + (ef[0] - sF[0]) * 0.55, sF[1] + (ef[1] - sF[1]) * 0.55], ef, 5, 5, P.skin); limb(g, ef, hf, 5, 4, P.skin);
    }
  };

  // ---------- hero animation set ----------
  // Squirt poses are drawn every STEP degrees from -MAX (up) to +MAX (down). Pointing steeply up, the pichkari is held
  // FWD pixels further forward so it does not cover Dave's face. The engine reads this to start the jet at the nozzle.
  RG.AIM = { STEP: 15, MAX: 75, FWD: { '-75': 6, '-60': 3 } };
  function frame(pose) { var c = D.makeCanvas(56, 64); RG.drawHero(D.ctx(c), pose); return RG.outline(c, P.outline); }
  RG.buildHero = function () {
    var H = {}, deg = Math.PI / 180;
    H.idle = [0, 1].map(function (b) { return frame({ bob: b, legs: [[0.10, 0.02], [-0.10, -0.02]] }); });
    H.run = [];
    for (var i = 0; i < 8; i++) {
      var t = i / 8 * Math.PI * 2, s = Math.sin(t), c = Math.cos(t);
      var th0 = s * 0.62, th1 = -s * 0.62;
      var sh0 = th0 - (c > 0 ? 0.15 : 0.95) * (0.5 + 0.5 * Math.abs(c)), sh1 = th1 - (c < 0 ? 0.15 : 0.95) * (0.5 + 0.5 * Math.abs(c));
      H.run.push(frame({ bob: Math.round(Math.abs(Math.sin(t)) * -2 + 1), lean: 0.6, legs: [[th0, sh0], [th1, sh1]] }));
    }
    H.jump = frame({ bob: -1, lean: 0.3, legs: [[0.75, -0.25], [-0.35, 0.25]], aim: -6 * deg });
    H.fall = frame({ bob: 0, legs: [[0.35, -0.35], [-0.15, -0.55]], aim: 6 * deg });
    H.aimUp = frame({ legs: [[0.10, 0.02], [-0.10, -0.02]], aim: -42 * deg, gunY: -6 });
    H.aimDown = frame({ legs: [[0.10, 0.02], [-0.10, -0.02]], aim: 40 * deg, gunY: -6 });
    // squirting: one set of three frames for each angle the jet can bend to (RG.AIM), the pichkari at firing height
    var SH = [];
    for (var qa = -RG.AIM.MAX; qa <= RG.AIM.MAX; qa += RG.AIM.STEP) SH.push([0, 1, 2].map(function (k) { return frame({ legs: [[0.12, 0.02], [-0.12, -0.02]], aim: (qa - [6, 3, 0][k]) * deg, gunY: -6, gunX: RG.AIM.FWD[qa] || 0, recoil: -[3, 2, 0][k], pump: [0, -5, 0][k] }); }));
    H.shoot = SH[5]; H.shootUp = SH[2]; H.shootDown = SH[8];      // level, 45 up, 45 down
    H.refill = [0, 1, 2, 3].map(function (k) { return frame({ legs: [[0.10, 0.02], [-0.10, -0.02]], aim: -62 * deg, gunX: 5, gunY: -1, bob: k === 2 ? 1 : 0, pump: [0, -3, -6, -3][k], water: (k + 1) / 4 }); });
    H.die = [
      frame({ noGun: true, armsUp: true, shock: true, legs: [[0.2, 0.1], [-0.2, -0.1]], lean: -0.3 }),
      frame({ noGun: true, armsUp: true, shock: true, legs: [[0.2, 0.1], [-0.2, -0.1]], lean: -0.6 }),
      frame({ noGun: true, armsUp: true, legs: [[0.5, 0.6], [-0.3, 0.2]], lean: -1.4, bob: 4 })
    ];
    var stand = [[0.10, 0.02], [-0.10, -0.02]];
    H.blink = frame({ legs: stand, blink: true });
    H.takeoff = frame({ bob: -2, lean: 0.4, legs: [[0.22, 0.12], [-0.12, 0.05]], aim: -10 * deg });
    H.rise = frame({ bob: -1, lean: 0.25, legs: [[1.05, -0.35], [0.5, -0.8]], aim: -6 * deg });
    H.apex = frame({ bob: 0, lean: 0.1, legs: [[0.9, 0.15], [-0.55, 0.2]], aim: 0 });
    H.fallFast = frame({ bob: 1, lean: -0.2, legs: [[0.18, 0.3], [-0.22, -0.12]], aim: 16 * deg });
    H.land = frame({ bob: 5, lean: 0.5, legs: [[0.8, -0.75], [0.35, -1.0]], aim: 8 * deg });
    H.skid = frame({ bob: 1, lean: -0.7, legs: [[0.75, 0.35], [-0.35, -0.7]], aim: -4 * deg });
    H.sip = [0, 1, 2].map(function (k) { return frame({ legs: stand, gunDown: true, sip: k, lean: k === 1 ? -0.35 : 0, blink: k === 1 }); });
    H.cheer = [0, 1].map(function (k) { return frame({ bob: k ? -1 : 0, legs: stand, aim: (-78 - k * 4) * deg, pump: k ? -4 : 0 }); });   // victory fountain: squirting straight up
    var R = {}, Lf = {};
    Object.keys(H).forEach(function (k) {
      R[k] = H[k]; Lf[k] = Array.isArray(H[k]) ? H[k].map(D.flipH) : D.flipH(H[k]);
    });
    R.shootA = SH; Lf.shootA = SH.map(function (set) { return set.map(D.flipH); });      // [angle index][frame]
    RG.hero = { R: R, L: Lf };
    var gc = D.makeCanvas(36, 18); pichkari(D.ctx(gc), [9, 10], 0, 0, 1); RG.gunSprite = RG.outline(gc, P.outline);
    // HUD head icon (scaled crop)
    var ic = D.makeCanvas(20, 18), ig = D.ctx(ic); ig.drawImage(R.idle[0], 13, 0, 20, 18, 0, 0, 20, 18);
    RG.heroIcon = ic;
  };
})(DDD);
