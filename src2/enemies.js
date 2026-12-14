/* ===== Dangerous Delhi Dave v2 — enemy sprites (DD2's roster, Delhi style) ===== */
(function (D) {
  'use strict';
  var RG = D.RIG, poly = RG.poly, ell = RG.ell, limb = RG.limb, ik = RG.ik, polyR = RG.polyR;
  function cv(w, h, fn) { var c = D.makeCanvas(w, h); fn(D.ctx(c)); return c; }
  // every figure gets a dark outline and then a warm rim along its top, as if lamplit: they have to show on dark walls
  function out(c, col) { return RG.rim(RG.outline(c, col || '#0c0810', 0, true), col || '#0c0810', '#ffdca6', 0.5, 0.2); }

  // ---------- smog zombie (humanoid, hunched, arms forward) ----------
  var Z = { skin: '#86a070', skinSh: '#5f7a52', eye: '#ff3b2f', mouth: '#2a1218', hair: '#2c2a2a', kurta: '#5a4a6a', kurtaSh: '#3e3250', kurtaHi: '#6e5e80', paj: '#9a9282', pajSh: '#6e6858', feet: '#4a4038', smoke: 'rgba(150,140,160,0.45)' };
  function zombie(g, o) {
    // o: {legs:[[t,s],[t,s]], arm: 'reach'|'punch'|'throw', k (0..1), bob, pal}
    var p = o.pal || Z, bob = o.bob || 0, ox = 20, hipY = 36 + bob;
    function leg(i, back) {
      var th = o.legs[i][0], sh = o.legs[i][1], hip = [ox + (back ? -1 : 1), hipY];
      var knee = [hip[0] + Math.sin(th) * 12, hip[1] + Math.cos(th) * 12], ank = [knee[0] + Math.sin(sh) * 12, knee[1] + Math.cos(sh) * 12];
      limb(g, hip, knee, 8, 7, back ? p.pajSh : p.paj); limb(g, knee, ank, 6, 5, back ? p.pajSh : p.paj);
      poly(g, [[ank[0] - 3, ank[1] - 1], [ank[0] + 6, ank[1]], [ank[0] + 6, ank[1] + 3], [ank[0] - 3, ank[1] + 3]], p.feet);
    }
    leg(1, true);
    var sh = [ox + 6, 20 + bob], wa = [ox, hipY];
    // back arm
    var reachB = o.arm === 'throw' ? [sh[0] - 12 + o.k * 26, sh[1] - 10 + o.k * 10] : [sh[0] + 16, sh[1] + 4 + Math.sin((o.k || 0) * 6.28) * 2];
    var eb = ik([sh[0] - 3, sh[1] + 2], reachB, 9, 10, 1); limb(g, [sh[0] - 3, sh[1] + 2], eb, 6, 5, p.kurtaSh); limb(g, eb, reachB, 5, 4, p.skinSh);
    // kurta (long tunic, torn hem)
    poly(g, [[sh[0] - 8, sh[1]], [sh[0] + 7, sh[1] - 1], [wa[0] + 9, wa[1] + 6], [wa[0] + 5, wa[1] + 9], [wa[0] + 1, wa[1] + 6], [wa[0] - 3, wa[1] + 9], [wa[0] - 8, wa[1] + 6]], p.kurta);
    poly(g, [[sh[0] - 8, sh[1]], [sh[0] - 4, sh[1]], [wa[0] - 4, wa[1] + 8], [wa[0] - 8, wa[1] + 6]], p.kurtaSh);
    poly(g, [[sh[0] + 1, sh[1]], [sh[0] + 3, sh[1]], [wa[0] + 3, wa[1] + 2], [wa[0] + 1, wa[1] + 2]], p.kurtaHi);
    leg(0, false);
    // head (hunched forward)
    var hc = [sh[0] + 5, 12 + bob];
    limb(g, [sh[0] + 1, sh[1] + 1], [hc[0] - 2, hc[1] + 5], 5, 5, p.skinSh, false);
    ell(g, hc[0], hc[1], 6.5, 7, p.skin); ell(g, hc[0] - 1, hc[1] - 4, 6.5, 3.6, p.hair);
    for (var hx = -6; hx <= 5; hx += 2) g.fillRect(Math.round(hc[0] + hx), Math.round(hc[1] - 2 + (hx % 4 ? 1 : 0)), 1, 2);
    ell(g, hc[0] + 3.5, hc[1], 3.6, 2.6, 'rgba(255,70,40,0.38)');                                    // the eyes glow
    g.fillStyle = p.eye; g.fillRect(Math.round(hc[0] + 2), Math.round(hc[1] - 1), 2, 2); g.fillRect(Math.round(hc[0] + 5), Math.round(hc[1] - 1), 1, 2);
    g.fillStyle = '#ffd0c0'; g.fillRect(Math.round(hc[0] + 2), Math.round(hc[1] - 1), 1, 1);
    g.fillStyle = p.mouth; g.fillRect(Math.round(hc[0] + 1), Math.round(hc[1] + 3), 5, 2); g.fillStyle = '#d8d0b0'; g.fillRect(Math.round(hc[0] + 2), Math.round(hc[1] + 3), 1, 1); g.fillRect(Math.round(hc[0] + 4), Math.round(hc[1] + 3), 1, 1);
    // front arm
    var reachF = o.arm === 'punch' ? [sh[0] + 14 + o.k * 10, sh[1] + 4] : (o.arm === 'throw' ? [sh[0] + 8, sh[1] + 12] : [sh[0] + 17, sh[1] + 6 + Math.cos((o.k || 0) * 6.28) * 2]);
    var ef = ik([sh[0] + 2, sh[1] + 2], reachF, 9, 10, 1); limb(g, [sh[0] + 2, sh[1] + 2], ef, 6, 5, p.kurta); limb(g, ef, reachF, 5, 4, p.skin);
    ell(g, reachF[0] + 1, reachF[1], 2.4, 2.2, p.skin);
    if (o.chappal) { poly(g, [[reachB[0] - 4, reachB[1] - 6], [reachB[0] + 2, reachB[1] - 7], [reachB[0] + 3, reachB[1] + 1], [reachB[0] - 3, reachB[1] + 2]], '#3a6ad8'); poly(g, [[reachB[0] - 3, reachB[1] - 5], [reachB[0] + 1, reachB[1] - 6], [reachB[0] + 2, reachB[1]], [reachB[0] - 2, reachB[1] + 1]], '#e8e0c8'); }
    // smog wisps
    ell(g, 6 + (bob % 2), 24, 3, 2, p.smoke); ell(g, 9, 14, 2, 2, p.smoke);
  }
  var CZ = Object.assign({}, Z, { kurta: '#7a3a3a', kurtaSh: '#5a2828', kurtaHi: '#9a4e4e', paj: '#b8ae98', pajSh: '#8a8270', skin: '#8aa078' });

  // ---------- cured citizens: what a zombie turns back into once the smog is squirted out ----------
  var CM = { skin: '#b97a50', skinSh: '#8e5636', hair: '#1a1416', kurta: '#efe4c8', kurtaSh: '#cdbf9c', kurtaHi: '#fffaf0', paj: '#f4f2ea', pajSh: '#cfcabc', feet: '#6a4428' };
  var CF = { skin: '#c48a5e', skinSh: '#9a6640', hair: '#1a1416', kurta: '#c8306e', kurtaSh: '#9a2052', kurtaHi: '#e8508a', paj: '#f0c040', pajSh: '#c89a20', feet: '#d8a840', dupatta: '#f6d040', dupattaSh: '#d0a820' };
  function citizen(g, o) {
    var p = o.pal, fem = !!p.dupatta, bob = o.bob || 0, ox = 20, hipY = 36 + bob;
    function leg(i, back) {
      var th = o.legs[i][0], sh = o.legs[i][1], hip = [ox + (back ? -1 : 1), hipY];
      var knee = [hip[0] + Math.sin(th) * 12, hip[1] + Math.cos(th) * 12], ank = [knee[0] + Math.sin(sh) * 12, knee[1] + Math.cos(sh) * 12];
      limb(g, hip, knee, 7, 6, back ? p.pajSh : p.paj); limb(g, knee, ank, 6, 5, back ? p.pajSh : p.paj);
      poly(g, [[ank[0] - 3, ank[1] - 1], [ank[0] + 6, ank[1]], [ank[0] + 6, ank[1] + 3], [ank[0] - 3, ank[1] + 3]], p.feet);
    }
    leg(1, true);
    var sh = [ox + 2, 19 + bob], wa = [ox, hipY];
    var hb = [sh[0] - 4 - (o.swing || 0), sh[1] + 16];
    var eb = ik([sh[0] - 3, sh[1] + 2], hb, 8, 9, -1); limb(g, [sh[0] - 3, sh[1] + 2], eb, 6, 5, p.kurtaSh); limb(g, eb, hb, 5, 4, p.skinSh);
    poly(g, [[sh[0] - 7, sh[1]], [sh[0] + 7, sh[1] - 1], [wa[0] + 9, wa[1] + 9], [wa[0] - 8, wa[1] + 9]], p.kurta);
    poly(g, [[sh[0] - 7, sh[1]], [sh[0] - 4, sh[1]], [wa[0] - 5, wa[1] + 9], [wa[0] - 8, wa[1] + 9]], p.kurtaSh);
    poly(g, [[sh[0] + 2, sh[1]], [sh[0] + 4, sh[1]], [wa[0] + 4, wa[1] + 3], [wa[0] + 2, wa[1] + 3]], p.kurtaHi);
    if (fem) { poly(g, [[sh[0] - 7, sh[1] - 1], [sh[0] - 3, sh[1] - 2], [wa[0] + 8, wa[1] - 2], [wa[0] + 5, wa[1] + 2]], p.dupatta); poly(g, [[sh[0] - 8, sh[1]], [sh[0] - 5, sh[1]], [sh[0] - 9, sh[1] + 22], [sh[0] - 12, sh[1] + 20]], p.dupattaSh); }
    leg(0, false);
    var hc = [sh[0] + 2, 10 + bob];
    limb(g, [sh[0] + 1, sh[1] + 1], [hc[0] - 1, hc[1] + 5], 5, 5, p.skinSh, false);
    ell(g, hc[0], hc[1], 6.2, 6.8, p.skin);
    if (fem) { ell(g, hc[0] - 1, hc[1] - 3, 6.6, 4.4, p.hair); ell(g, hc[0] - 7, hc[1] - 1, 3.4, 3.4, p.hair); g.fillStyle = '#e0202a'; g.fillRect(Math.round(hc[0] + 3), Math.round(hc[1] - 3), 1, 1); }
    else { ell(g, hc[0] - 1, hc[1] - 4, 6.4, 3.4, p.hair); g.fillStyle = p.hair; g.fillRect(Math.round(hc[0] - 6), Math.round(hc[1] - 3), 3, 4); g.fillRect(Math.round(hc[0] + 2), Math.round(hc[1] + 3), 4, 1); }
    ell(g, hc[0] - 3, hc[1] + 1, 1.4, 2, p.skinSh);
    g.fillStyle = '#1a1010';
    if (o.blink) g.fillRect(Math.round(hc[0] + 2), Math.round(hc[1]), 3, 1); else { g.fillRect(Math.round(hc[0] + 3), Math.round(hc[1] - 1), 2, 2); g.fillStyle = '#ffffff'; g.fillRect(Math.round(hc[0] + 2), Math.round(hc[1] - 1), 1, 1); }
    g.fillStyle = '#5e2020';
    if (o.mouth === 'o') g.fillRect(Math.round(hc[0] + 3), Math.round(hc[1] + 4), 2, 2); else g.fillRect(Math.round(hc[0] + 2), Math.round(hc[1] + 4 + (fem ? 0 : 1)), 4, 1);
    var hf = o.arm === 'scratch' ? [hc[0] - 1 + (o.k || 0) * 2, hc[1] - 7] : o.arm === 'wave' ? [sh[0] + 9 + (o.k || 0) * 4, sh[1] - 14] : [sh[0] + 4 + (o.swing || 0), sh[1] + 16];
    var ef = ik([sh[0] + 2, sh[1] + 2], hf, 8, 9, o.arm === 'scratch' || o.arm === 'wave' ? 1 : -1);
    limb(g, [sh[0] + 2, sh[1] + 2], ef, 6, 5, p.kurta); limb(g, ef, hf, 5, 4, p.skin); ell(g, hf[0], hf[1], 2.2, 2.2, p.skin);
  }

  // ---------- bandar (rhesus monkey) — runs on all fours, leaps ----------
  var M = { fur: '#9a6a3c', furSh: '#6e4824', furHi: '#c08a52', face: '#eba596', faceSh: '#c87e6e', eye: '#1a1010' };
  function monkey(g, f, jump, crouch) {
    var t = f / 4 * Math.PI * 2, s = Math.sin(t), bob = jump ? 0 : Math.round(Math.abs(s) * -2);
    if (crouch) {          // the wind-up before a pounce: haunches down, head low, tail up, teeth bared
      var tc = [[7, 20], [3, 14], [4, 7], [8, 3]];
      for (var c = 0; c < tc.length - 1; c++) limb(g, tc[c], tc[c + 1], 3, 3, M.furSh);
      limb(g, [12, 22], [7, 26], 5, 4, M.furSh); limb(g, [7, 26], [11, 30], 4, 3, M.furSh);
      limb(g, [16, 23], [12, 27], 5, 4, M.furSh); limb(g, [12, 27], [16, 30], 4, 3, M.furSh);
      ell(g, 18, 21, 11, 6.5, M.fur); ell(g, 17, 19, 9, 3.5, M.furHi); ell(g, 20, 25, 8, 2.5, M.furSh);
      limb(g, [22, 23], [25, 28], 5, 4, M.fur); limb(g, [25, 28], [28, 30], 4, 3, M.fur);
      limb(g, [25, 22], [29, 27], 5, 4, M.fur); limb(g, [29, 27], [33, 30], 4, 3, M.fur);
      ell(g, 31, 17, 6.5, 6, M.fur); ell(g, 33, 18, 4.4, 4.2, M.face); ell(g, 35, 20, 2.6, 2.2, M.faceSh);
      g.fillStyle = '#fff6e0'; g.fillRect(31, 16, 1, 2); g.fillStyle = M.eye; g.fillRect(32, 16, 2, 2); g.fillRect(35, 16, 1, 2); g.fillStyle = '#ffffff'; g.fillRect(32, 16, 1, 1);
      ell(g, 27, 13, 2, 2, M.faceSh);
      g.fillStyle = '#ffffff'; g.fillRect(33, 21, 4, 1); g.fillStyle = '#5a1a1a'; g.fillRect(33, 22, 4, 1);
      return;
    }
    // tail
    var tp = [[6, 16 + bob], [2, 10 + bob], [1, 4 + bob], [4, 1 + bob]];
    for (var i = 0; i < tp.length - 1; i++) limb(g, tp[i], tp[i + 1], 3, 3, M.furSh);
    // back legs
    limb(g, [12, 18 + bob], [10 - s * 4, 26], 5, 4, M.furSh); limb(g, [10 - s * 4, 26], [8 - s * 6, 30], 4, 3, M.furSh);
    limb(g, [26, 18 + bob], [28 + s * 4, 26], 5, 4, M.furSh); limb(g, [28 + s * 4, 26], [30 + s * 6, 30], 4, 3, M.furSh);
    if (jump) { limb(g, [12, 18], [4, 24], 5, 4, M.furSh); limb(g, [26, 18], [36, 22], 5, 4, M.furSh); }
    // body
    ell(g, 19, 15 + bob, 11, 7, M.fur); ell(g, 18, 13 + bob, 9, 4, M.furHi); ell(g, 21, 19 + bob, 8, 3, M.furSh);
    // front legs
    limb(g, [14, 18 + bob], [14 + s * 5, 30], 5, 4, M.fur); limb(g, [24, 18 + bob], [24 - s * 5, 30], 5, 4, M.fur);
    // head + pink face
    ell(g, 31, 10 + bob, 6.5, 6, M.fur); ell(g, 33, 11 + bob, 4.4, 4.2, M.face); ell(g, 35, 13 + bob, 2.6, 2, M.faceSh);
    g.fillStyle = '#fff6e0'; g.fillRect(31, 9 + bob, 1, 2); g.fillStyle = M.eye; g.fillRect(32, 9 + bob, 2, 2); g.fillRect(35, 9 + bob, 1, 2); g.fillStyle = '#ffffff'; g.fillRect(32, 9 + bob, 1, 1);
    ell(g, 27, 7 + bob, 2, 2, M.faceSh);
    g.fillStyle = '#ffffff'; g.fillRect(34, 15 + bob, 2, 1);
  }

  // ---------- bhoot (ghost sheet) ----------
  function bhoot(g, f) {
    var w = Math.sin(f / 4 * Math.PI * 2);
    var pts = [[4, 18], [6, 8], [12, 3], [18, 1], [25, 3], [31, 9], [33, 18], [33, 34]];
    for (var x = 33; x >= 4; x -= 4) pts.push([x - 2, 34 + ((x / 4 + f) % 2 ? 4 : 0) + (x % 8 ? w : -w)]);
    pts.push([4, 34]);
    poly(g, pts, 'rgba(230,236,255,0.92)');
    ell(g, 15, 10, 6, 4, 'rgba(255,255,255,0.55)');
    ell(g, 13, 14, 2.6, 3.4, '#1a1428'); ell(g, 23, 14, 2.6, 3.4, '#1a1428'); ell(g, 18, 23, 3, 4 + w, '#1a1428');
    g.fillStyle = '#9ac8ff'; g.fillRect(12, 13, 1, 1); g.fillRect(22, 13, 1, 1);
    limb(g, [6, 18], [0, 24 + w * 2], 4, 3, 'rgba(230,236,255,0.92)'); limb(g, [31, 18], [36, 22 - w * 2], 4, 3, 'rgba(230,236,255,0.92)');
  }

  // ---------- makdi (spider) ----------
  function makdi(g, f, hang, tell) {
    var s = Math.sin(f / 4 * Math.PI * 2);
    for (var k = 0; k < 4; k++) {
      var y0 = 9 + k * 1.5, sp = (k - 1.5) * 3 + (k % 2 ? s : -s) * 2, up = tell && k < 2 ? -9 + (f % 2) * 3 : 0;      // warning: front legs raised
      limb(g, [12, y0], [3 + sp * 0.3, y0 - 5 + k * 2 + up * 0.3], 2, 2, '#6a4a5a', false); limb(g, [3 + sp * 0.3, y0 - 5 + k * 2 + up * 0.3], [1 + sp * 0.5 - (up ? 1 : 0), y0 + 6 + k + up], 2, 2, '#5a3a4a', false);
      limb(g, [16, y0], [25 - sp * 0.3, y0 - 5 + k * 2 + up * 0.3], 2, 2, '#6a4a5a', false); limb(g, [25 - sp * 0.3, y0 - 5 + k * 2 + up * 0.3], [27 - sp * 0.5 + (up ? 1 : 0), y0 + 6 + k + up], 2, 2, '#5a3a4a', false);
    }
    ell(g, 14, 9, 6, 5.5, '#3a2430'); ell(g, 14, 15, 4, 3.5, '#4a2e3a'); ell(g, 12, 7, 2, 1.6, '#8a6a7a');
    poly(g, [[13, 6], [15, 6], [14.5, 9], [15.5, 12], [12.5, 12], [13.5, 9]], '#d02a2a');
    g.fillStyle = '#ff5a3a'; g.fillRect(11, 15, 2, 1); g.fillRect(15, 15, 2, 1);
    if (tell) { g.fillStyle = '#ffe23a'; g.fillRect(11, 14, 2, 2); g.fillRect(15, 14, 2, 2); g.fillStyle = '#ffffff'; g.fillRect(12, 14, 1, 1); g.fillRect(15, 14, 1, 1); }
    if (hang) { g.fillStyle = 'rgba(220,220,230,0.8)'; g.fillRect(14, 0, 1, 4); }
  }

  // ---------- jhaag (toxic Yamuna foam slime) ----------
  function jhaag(g, f) {
    var sq = [0, 1.5, 3, 1.5][f];
    ell(g, 16, 17 + sq * 0.5, 14 + sq, 7 - sq * 0.5, '#9aa890');
    for (var i = 0; i < 9; i++) { var bx = 4 + i * 3, by = 12 + sq * 0.6 + ((i * 7 + f) % 4) - (i % 3 === 1 ? 3 : 0); ell(g, bx, by, 3, 2.6, '#f2f2e6'); }
    ell(g, 16, 8 + sq, 6, 4.5, '#ffffff'); ell(g, 11, 10 + sq, 4, 3, '#f8f8ee'); ell(g, 21, 10 + sq, 4, 3, '#f8f8ee');
    g.fillStyle = '#2a3a28'; g.fillRect(11, 15 + Math.round(sq * 0.4), 2, 2); g.fillRect(19, 15 + Math.round(sq * 0.4), 2, 2);
    g.fillStyle = '#6a7a62'; g.fillRect(4, 22, 24, 1);
  }

  // ---------- smog cloud (unkillable, slow homing) ----------
  function smogcloud(g, f) {
    var w = [0, 1, 0, -1][f];
    // a pale rim first, so the cloud stands out against night sky and dark walls
    ell(g, 20, 18, 18.5, 12.5, '#c4bcd8'); ell(g, 12, 12 + w * 0.5, 10.5, 8.5, '#c4bcd8'); ell(g, 26, 10 - w * 0.5, 10.5, 9.5, '#c4bcd8'); ell(g, 19, 8, 8.5, 7.5, '#c4bcd8');
    ell(g, 20, 18, 17, 11, '#6a6078'); ell(g, 12, 12 + w * 0.5, 9, 7, '#7e7490'); ell(g, 26, 10 - w * 0.5, 9, 8, '#7e7490'); ell(g, 19, 8, 7, 6, '#9088a4');
    for (var x = 5; x < 36; x += 5) ell(g, x, 27 + ((x + f) % 2), 3.4, 3, '#5e5470');
    g.fillStyle = '#ffffff'; g.fillRect(13, 15, 5, 4); g.fillRect(23, 15, 5, 4);
    g.fillStyle = '#e01818'; g.fillRect(15 + (f % 2), 16, 2, 2); g.fillRect(25 + (f % 2), 16, 2, 2);
    g.fillStyle = '#2a2236'; g.fillRect(11, 13, 6, 1); g.fillRect(24, 13, 6, 1); g.fillRect(16, 22, 9, 2);
  }

  // ---------- haunted mirror on the haveli wall (bhoot spawner) ----------
  function mirror(g, f) {
    ell(g, 14, 15, 13, 15, '#8a6a20'); ell(g, 14, 15, 12, 14, '#d8a838'); ell(g, 14, 15, 10, 12, '#6a4a10');
    ell(g, 14, 15, 9, 11, f === 1 ? '#7a8ac8' : '#2a3048');
    if (f === 1) { ell(g, 14, 15, 6, 8, '#b8c8ff'); ell(g, 14, 13, 3, 4, '#ffffff'); }
    else { RG.limb(g, [9, 7], [12, 12], 1, 1, '#4a5478', false); RG.limb(g, [16, 18], [19, 22], 1, 1, '#4a5478', false); }
    if (f === 2) { RG.limb(g, [10, 6], [16, 15], 1, 1, '#c8d0e8', false); RG.limb(g, [16, 15], [12, 25], 1, 1, '#c8d0e8', false); RG.limb(g, [16, 15], [22, 18], 1, 1, '#c8d0e8', false); }
    if (f >= 3) RG.limb(g, [10, 6], [16, 15], 1, 1, '#c8d0e8', false);                    // one squirt: a crack
    if (f >= 4) RG.limb(g, [16, 15], [12, 25], 1, 1, '#c8d0e8', false);                   // two: a longer one
    for (var a = 0; a < 8; a++) { var an = a / 8 * Math.PI * 2; ell(g, 14 + Math.cos(an) * 12.5, 15 + Math.sin(an) * 14.5, 1.6, 1.6, '#ffe08a'); }
    ell(g, 14, 1.5, 3, 2, '#d8a838');
  }

  // ---------- projectiles + puffs ----------
  function chappal(g, f) {
    var a = f / 4 * Math.PI * 2, o = [7, 6];
    polyR(g, [[1, 3], [13, 2], [14, 8], [2, 9]], o, a, '#2a5ac8'); polyR(g, [[2, 4], [12, 3], [13, 7], [3, 8]], o, a, '#e8dcc0');
    polyR(g, [[5, 3], [9, 3], [9, 4], [5, 4]], o, a, '#2a5ac8');
  }
  function puff(g, f, cols) {
    var rnd = D.rng(70 + f * 13), R = [6, 11, 15, 17][f];
    for (var i = 0; i < 26; i++) { var a = rnd() * 6.28, d = rnd() * R; ell(g, 20 + Math.cos(a) * d, 20 + Math.sin(a) * d * 0.8, 3 + rnd() * 3 * (1 - f / 5), 3 + rnd() * 2, cols[Math.min(cols.length - 1, Math.floor(f + rnd() * 1.5))]); }
  }

  RG.buildEnemies = function () {
    var E = RG.enemies = {}, f4 = [0, 1, 2, 3];
    function both(frames) { return { R: frames, L: frames.map(D.flipH) }; }
    var walk = function (pal, extra) {
      return f4.map(function (f) {
        var t = f / 4 * Math.PI * 2, s = Math.sin(t);
        return out(cv(44, 60, function (g) { zombie(g, Object.assign({ legs: [[s * 0.38, s * 0.38 - 0.25], [-s * 0.38, -s * 0.38 - 0.25]], arm: 'reach', k: f / 4, bob: Math.abs(s) > 0.7 ? 1 : 0, pal: pal }, extra || {})); }));
      });
    };
    E.zombie = both(walk(Z));
    E.zombiePunch = both([0, 1].map(function (k) { return out(cv(44, 60, function (g) { zombie(g, { legs: [[0.2, 0], [-0.25, -0.1]], arm: 'punch', k: k, pal: Z }); })); }));
    E.chappal = both(walk(CZ, { chappal: true }));
    E.chappalThrow = both([0, 1].map(function (k) { return out(cv(44, 60, function (g) { zombie(g, { legs: [[0.2, 0], [-0.25, -0.1]], arm: 'throw', k: k, pal: CZ, chappal: k === 0 }); })); }));
    E.bandar = both(f4.map(function (f) { return out(cv(40, 32, function (g) { monkey(g, f, false); })); }));
    E.bandarJump = both([out(cv(40, 32, function (g) { monkey(g, 1, true); }))]);
    E.bandarCrouch = both([out(cv(40, 32, function (g) { monkey(g, 0, false, true); }))]);
    E.bhoot = both(f4.map(function (f) { return out(cv(38, 40, function (g) { bhoot(g, f); }), '#3a3a6a'); }));
    // a pale rim, so the spider shows against the dark haveli walls it hangs in front of
    var RIM = '#d2a8bc';
    E.makdi = both(f4.map(function (f) { return out(cv(30, 22, function (g) { g.translate(1, 1); makdi(g, f, false); }), RIM); }));
    E.makdiHang = both([out(cv(30, 22, function (g) { g.translate(1, 1); makdi(g, 0, true); }), RIM)]);
    E.makdiTell = both([0, 1].map(function (f) { return out(cv(30, 22, function (g) { g.translate(1, 1); makdi(g, f, true, true); }), '#ffe9a8'); }));
    E.jhaag = both(f4.map(function (f) { return out(cv(32, 26, function (g) { jhaag(g, f); }), '#2a3a28'); }));
    var sc = f4.map(function (f) { return cv(40, 32, function (g) { smogcloud(g, f); }); }); E.smogcloud = { R: sc, L: sc };
    E.mirror = [0, 1, 2, 3, 4].map(function (f) { return out(cv(30, 32, function (g) { g.translate(1, 1); mirror(g, f); }), '#1a1006'); });
    // cured citizens (man from a smog zombie, aunty from a chappal zombie)
    var stand = [[0.08, 0.02], [-0.08, -0.02]];
    function cit(pal) {
      return {
        stand: both([0, 1].map(function (k) { return out(cv(44, 60, function (g) { citizen(g, { legs: stand, pal: pal, mouth: 'o', blink: k === 1 }); })); })),
        scratch: both([0, 1].map(function (k) { return out(cv(44, 60, function (g) { citizen(g, { legs: stand, pal: pal, arm: 'scratch', k: k }); })); })),
        wave: both([0, 1].map(function (k) { return out(cv(44, 60, function (g) { citizen(g, { legs: stand, pal: pal, arm: 'wave', k: k }); })); })),
        walk: both(f4.map(function (f) { var s = Math.sin(f / 4 * Math.PI * 2); return out(cv(44, 60, function (g) { citizen(g, { legs: [[s * 0.42, s * 0.42 - 0.12], [-s * 0.42, -s * 0.42 - 0.12]], pal: pal, bob: Math.abs(s) > 0.7 ? 1 : 0, swing: s * 3 }); })); }))
      };
    }
    E.citizenM = cit(CM); E.citizenF = cit(CF);
    E.chappalShot = f4.map(function (f) { return cv(15, 12, function (g) { chappal(g, f); }); });
    E.puff = f4.map(function (f) { return cv(40, 40, function (g) { puff(g, f, ['#ffffff', '#c8d8f0', '#9aa8c0', '#6a7890']); }); });
    E.splash = f4.map(function (f) { return cv(40, 40, function (g) { puff(g, f, ['#ffffff', '#bfe6ff', '#5ac8ff', '#2a8ae0']); }); });
  };
})(DDD);
