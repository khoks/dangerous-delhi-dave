/* ===== Dangerous Delhi Dave v2 — sprites for bats, rats, mosquitoes and the two bosses ===== */
(function (D) {
  'use strict';
  var RG = D.RIG, poly = RG.poly, ell = RG.ell, limb = RG.limb, polyR = RG.polyR;
  function cv(w, h, fn) { var c = D.makeCanvas(w, h); fn(D.ctx(c)); return c; }
  function out(c, col) { return RG.rim(RG.outline(c, col || '#0c0810', 0, true), col || '#0c0810', '#ffdca6', 0.5, 0.2); }      // outlined, then rim-lit like every other enemy
  function both(frames) { return { R: frames, L: frames.map(D.flipH) }; }

  // ---------- chamgadad (bat) ----------
  function bat(g, f) {
    var up = [-1, 0, 1, 0][f];
    var wy = 8 - up * 6;
    poly(g, [[16, 11], [3, wy], [0, wy + 3], [4, wy + 5], [7, 13]], '#3a2a40');
    poly(g, [[16, 11], [29, wy], [32, wy + 3], [28, wy + 5], [25, 13]], '#3a2a40');
    poly(g, [[16, 12], [5, wy + 2], [7, 13]], '#5a4060'); poly(g, [[16, 12], [27, wy + 2], [25, 13]], '#5a4060');
    ell(g, 16, 12, 5, 4.5, '#4a3450'); ell(g, 16, 9, 3.4, 3, '#4a3450');
    poly(g, [[13, 7], [14, 3], [15.5, 7]], '#4a3450'); poly(g, [[16.5, 7], [18, 3], [19, 7]], '#4a3450');
    // pale leading edges and finger bones on the wings, and two bright eyes: it has to read against dark brick
    limb(g, [15, 10], [3, wy], 1, 1, '#d8c4ec', false); limb(g, [17, 10], [29, wy], 1, 1, '#d8c4ec', false);
    limb(g, [3, wy], [0, wy + 3], 1, 1, '#d8c4ec', false); limb(g, [29, wy], [32, wy + 3], 1, 1, '#d8c4ec', false);
    limb(g, [14, 11], [5, wy + 5], 1, 1, '#8a6a9a', false); limb(g, [18, 11], [27, wy + 5], 1, 1, '#8a6a9a', false);
    g.fillStyle = '#fff0a0'; g.fillRect(13, 8, 2, 2); g.fillRect(17, 8, 2, 2);
    g.fillStyle = '#ff9a20'; g.fillRect(14, 9, 1, 1); g.fillRect(17, 9, 1, 1);
    g.fillStyle = '#f0f0f0'; g.fillRect(15, 11, 1, 1); g.fillRect(17, 11, 1, 1);
  }
  // ---------- chuha (rat) ----------
  function rat(g, f) {
    var s = [0, 1, 0, -1][f];
    limb(g, [3, 12], [-2, 9 + s], 1.4, 1, '#c89a8a', false); limb(g, [-2, 9 + s], [-6, 11], 1, 1, '#c89a8a', false);
    ell(g, 11, 10, 9, 5, '#6a6068'); ell(g, 11, 8, 7, 3, '#7e7480');
    ell(g, 20, 9, 5, 3.6, '#7e7480'); poly(g, [[23, 7], [27, 9.5], [23, 11]], '#7e7480');
    ell(g, 18, 5.5, 2.2, 2.2, '#6a6068'); ell(g, 18, 5.5, 1.2, 1.2, '#d8a0a0');
    g.fillStyle = '#e83030'; g.fillRect(22, 8, 1, 1); g.fillStyle = '#f0a0a0'; g.fillRect(27, 9, 1, 1);
    g.fillStyle = '#4a4048'; g.fillRect(6 + s, 14, 2, 2); g.fillRect(16 - s, 14, 2, 2);
  }
  // ---------- small mosquito ----------
  function mini(g, f) {
    var w = f ? -2 : 2;
    ell(g, 8, 5 + w * 0.5, 6, 3, 'rgba(230,240,255,0.55)'); ell(g, 12, 4 - w * 0.5, 5, 2.4, 'rgba(230,240,255,0.45)');
    ell(g, 6, 10, 5, 2.4, '#2a2a30'); g.fillStyle = '#e8e8e8'; for (var x = 3; x < 10; x += 3) g.fillRect(x, 9, 1, 3);
    ell(g, 12, 9, 3, 2.6, '#3a3a44'); ell(g, 14, 8, 2, 2, '#c82a2a');
    limb(g, [15, 9], [19, 11], 1, 1, '#2a2a30', false);
    for (var k = 0; k < 3; k++) limb(g, [10 + k, 11], [8 + k * 3, 15], 1, 1, k % 2 ? '#e8e8e8' : '#2a2a30', false);
  }

  // ---------- MACHHAR MAHARAJ (110x84, facing right, feet/bottom at y=83) ----------
  function machhar(g, f, pose) {
    var flap = [-1, 0, 1, 0][f], ox = 50, oy = 44;
    // wings (behind)
    var wa = -0.5 + flap * 0.35;
    polyR(g, [[ox - 6, oy - 14], [ox - 52, oy - 40], [ox - 60, oy - 30], [ox - 40, oy - 12]], [ox - 6, oy - 14], wa, 'rgba(210,230,255,0.42)');
    polyR(g, [[ox + 2, oy - 16], [ox - 40, oy - 52], [ox - 52, oy - 46], [ox - 30, oy - 18]], [ox + 2, oy - 16], wa * 0.8, 'rgba(230,240,255,0.5)');
    // legs: black with white bands (Aedes!)
    for (var k = 0; k < 3; k++) {
      var hx = ox - 4 + k * 8, ky = oy + 8, kn = [hx - 10 + k * 6, ky + 16], ft = [hx - 16 + k * 14, ky + 34 + (pose === 'stuck' ? 2 : 0)];
      limb(g, [hx, ky], kn, 3, 2.4, '#1e1e24'); limb(g, kn, ft, 2.4, 1.6, '#1e1e24');
      for (var b = 0.25; b < 1; b += 0.33) { var px = kn[0] + (ft[0] - kn[0]) * b, py = kn[1] + (ft[1] - kn[1]) * b; ell(g, px, py, 1.6, 1.6, '#f2f2f2'); }
    }
    // abdomen (striped), thorax, head
    polyR(g, [[ox - 4, oy - 4], [ox - 44, oy + 6], [ox - 48, oy + 14], [ox - 40, oy + 16], [ox - 2, oy + 10]], [ox - 4, oy], pose === 'dive' ? 0.25 : 0, '#26262e');
    for (var s = 0; s < 4; s++) polyR(g, [[ox - 12 - s * 9, oy - 1 + s * 1.5], [ox - 16 - s * 9, oy + 1 + s * 1.5], [ox - 15 - s * 9, oy + 13], [ox - 11 - s * 9, oy + 12]], [ox - 4, oy], pose === 'dive' ? 0.25 : 0, '#e8e8ee');
    ell(g, ox + 4, oy, 13, 12, '#3a3442'); ell(g, ox + 2, oy - 4, 9, 6, '#4e4658');
    for (var w = -6; w <= 10; w += 5) ell(g, ox + w, oy + 4, 1.6, 1.6, '#f2f2f2');
    ell(g, ox + 20, oy - 6, 9, 8.5, '#2e2a36');
    ell(g, ox + 23, oy - 8, 5.5, 5.5, '#c8102e'); ell(g, ox + 24, oy - 9, 3, 3, '#ff5a5a'); g.fillStyle = '#ffffff'; g.fillRect(ox + 24, oy - 11, 2, 2);
    // proboscis — the royal syringe
    var pa = pose === 'dive' ? 0.75 : pose === 'stuck' ? 1.15 : 0.32;
    polyR(g, [[ox + 27, oy - 3], [ox + 64, oy - 1], [ox + 64, oy + 0.5], [ox + 27, oy + 1]], [ox + 27, oy - 1], pa, '#1a1a20');
    polyR(g, [[ox + 27, oy - 2], [ox + 48, oy - 1], [ox + 48, oy], [ox + 27, oy]], [ox + 27, oy - 1], pa, '#6a6a7a');
    // antennae + crown
    limb(g, [ox + 22, oy - 13], [ox + 34, oy - 26], 1, 1, '#1e1e24', false); limb(g, [ox + 18, oy - 13], [ox + 26, oy - 30], 1, 1, '#1e1e24', false);
    poly(g, [[ox + 10, oy - 14], [ox + 12, oy - 26], [ox + 16, oy - 19], [ox + 20, oy - 28], [ox + 24, oy - 19], [ox + 28, oy - 25], [ox + 29, oy - 13]], '#ffcc33');
    poly(g, [[ox + 10, oy - 14], [ox + 29, oy - 13], [ox + 29, oy - 11], [ox + 10, oy - 12]], '#c89400');
    ell(g, ox + 20, oy - 18, 1.8, 1.8, '#e0204a'); ell(g, ox + 14, oy - 17, 1.3, 1.3, '#20a0e0'); ell(g, ox + 26, oy - 17, 1.3, 1.3, '#20c060');
  }

  // ---------- SMOG RAKSHAS (176x150, bottom = wisps) ----------
  function rakshas(g, f, open) {
    var w = [0, 1, 0, -1][f], cx = 88, cy = 78;
    // smoke arms
    limb(g, [cx - 50, cy + 10], [cx - 78, cy + 36 + w * 3], 26, 16, '#4a3e58'); limb(g, [cx + 50, cy + 10], [cx + 78, cy + 36 - w * 3], 26, 16, '#4a3e58');
    for (var c = 0; c < 4; c++) { ell(g, cx - 84 + c * 4, cy + 44 + w * 3 + (c % 2) * 3, 4, 6, '#3a3048'); ell(g, cx + 72 + c * 4, cy + 44 - w * 3 + (c % 2) * 3, 4, 6, '#3a3048'); }
    // body clouds
    ell(g, cx, cy + 20, 66, 46, '#3e3450'); ell(g, cx - 34, cy - 4 + w, 40, 36, '#4e4462'); ell(g, cx + 34, cy - 4 - w, 40, 36, '#4e4462');
    ell(g, cx, cy - 22, 50, 40, '#5a5070'); ell(g, cx - 20, cy - 40, 24, 18, '#6a6082'); ell(g, cx + 24, cy - 38, 22, 16, '#6a6082');
    for (var i = 0; i < 9; i++) ell(g, cx - 64 + i * 16, cy + 62 + ((i + f) % 3) * 3, 9, 7, '#342a44');
    // horns
    poly(g, [[cx - 36, cy - 46], [cx - 58, cy - 86], [cx - 46, cy - 82], [cx - 24, cy - 52]], '#20182a'); poly(g, [[cx + 36, cy - 46], [cx + 58, cy - 86], [cx + 46, cy - 82], [cx + 24, cy - 52]], '#20182a');
    poly(g, [[cx - 52, cy - 80], [cx - 58, cy - 86], [cx - 48, cy - 83]], '#8a7aa0'); poly(g, [[cx + 52, cy - 80], [cx + 58, cy - 86], [cx + 48, cy - 83]], '#8a7aa0');
    // brows + eyes
    poly(g, [[cx - 40, cy - 26], [cx - 10, cy - 16], [cx - 12, cy - 11], [cx - 40, cy - 20]], '#241c30'); poly(g, [[cx + 40, cy - 26], [cx + 10, cy - 16], [cx + 12, cy - 11], [cx + 40, cy - 20]], '#241c30');
    ell(g, cx - 24, cy - 6, 11, 7, open ? '#ffdd66' : '#ff7a1a'); ell(g, cx + 24, cy - 6, 11, 7, open ? '#ffdd66' : '#ff7a1a');
    ell(g, cx - 22, cy - 6, 4, 4, '#8a0a0a'); ell(g, cx + 22, cy - 6, 4, 4, '#8a0a0a');
    // mouth
    if (open) {
      ell(g, cx, cy + 26, 30, 20, '#1a0a10'); ell(g, cx, cy + 30, 22, 13, '#e8501a'); ell(g, cx, cy + 32, 14, 8, '#ffc040');
      for (var t = -24; t <= 24; t += 12) { poly(g, [[cx + t - 4, cy + 10], [cx + t + 4, cy + 10], [cx + t, cy + 19]], '#e8e0d0'); poly(g, [[cx + t - 3, cy + 44], [cx + t + 3, cy + 44], [cx + t, cy + 37]], '#e8e0d0'); }
    } else {
      poly(g, [[cx - 28, cy + 22], [cx + 28, cy + 22], [cx + 22, cy + 30], [cx - 22, cy + 30]], '#1a0a10');
      for (var t2 = -20; t2 <= 20; t2 += 10) poly(g, [[cx + t2 - 3, cy + 22], [cx + t2 + 3, cy + 22], [cx + t2, cy + 28]], '#d8d0c0');
    }
    // AQI crown
    g.fillStyle = '#20182a'; g.fillRect(cx - 22, cy - 74, 44, 14);
    D.text(g, 'AQI 999', cx, cy - 71, open ? '#ffdd66' : '#ff5a2a', { align: 'center' });
  }

  RG.buildBosses = function () {
    var EN = RG.enemies, f4 = [0, 1, 2, 3];
    EN.chamgadad = both(f4.map(function (f) { return RG.outline(cv(32, 22, function (g) { bat(g, f); }), '#b8a2d4', 0, true); }));      // a pale outline: dark wings on dark walls were all but invisible
    EN.chuha = both(f4.map(function (f) { return out(cv(30, 18, function (g) { g.translate(2, 1); rat(g, f); }), '#140c10'); }));
    EN.mini = both([0, 1].map(function (f) { return out(cv(22, 18, function (g) { g.translate(1, 1); mini(g, f); }), '#100810'); }));
    var B = RG.boss = {};
    B.machhar = {
      fly: both(f4.map(function (f) { return out(cv(112, 86, function (g) { g.translate(1, 1); machhar(g, f, 'fly'); }), '#0c0810'); })),
      dive: both([0, 2].map(function (f) { return out(cv(112, 86, function (g) { g.translate(1, 1); machhar(g, f, 'dive'); }), '#0c0810'); })),
      stuck: both([0, 1].map(function (f) { return out(cv(112, 86, function (g) { g.translate(1, 1); machhar(g, f * 2, 'stuck'); }), '#0c0810'); }))
    };
    B.rakshas = {
      idle: f4.map(function (f) { return cv(176, 150, function (g) { rakshas(g, f, false); }); }),
      open: f4.map(function (f) { return cv(176, 150, function (g) { rakshas(g, f, true); }); })
    };
    RG.fx2 = {
      dengue: [0, 1].map(function (f) { return out(cv(24, 24, function (g) { ell(g, 12, 12, 9 + f, 9 - f, '#58c838'); ell(g, 10, 10, 4, 3.2, '#b8f088'); ell(g, 15, 15, 2.2, 2.2, '#2a7a1a'); ell(g, 8, 15, 1.4, 1.4, '#2a7a1a'); }), '#143a0a'); }),      // drawn twice the size it hits at, so it can be seen
      patakha: [0, 1].map(function (f) {
        return out(cv(16, 18, function (g) {
          g.fillStyle = '#c81e1e'; g.fillRect(4, 6, 8, 11); g.fillStyle = '#ff5a3a'; g.fillRect(4, 6, 2, 11); g.fillStyle = '#ffd23f'; g.fillRect(4, 9, 8, 2); g.fillRect(4, 14, 8, 1);
          g.fillStyle = '#6a5a3a'; g.fillRect(8, 2, 1, 4); g.fillStyle = f ? '#ffffff' : '#ffd23f'; g.fillRect(7 + f, 0, 2, 2); g.fillStyle = '#ff9a1a'; g.fillRect(9 - f * 2, 1, 1, 1);
        }), '#2a0606');
      })
    };
  };
})(DDD);
