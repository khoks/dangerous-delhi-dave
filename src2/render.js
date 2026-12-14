/* ===== Dangerous Delhi Dave v2 — rendering ===== */
(function (D) {
  'use strict';
  var R = D.R2 = {}, RG = D.RIG, T = D.T2, E = D.E2, TS = 32, HUD = 24;
  // The canvas is R.VW by R.VH game pixels: 640 by 360 on a desktop, wider on a phone held sideways (the layout sets it).
  // The level shows through everything below the HUD. R.padL / R.padR keep HUD text clear of the screen's corners and the
  // pause button, R.capInset keeps captions clear of the thumbs, and R.TXT doubles hints and speech on small screens.
  // Menus are composed for 640 by 360 and drawn in the middle of whatever the canvas is (R.ox, R.oy).
  R.VW = 640; R.VH = 360; R.padL = 0; R.padR = 0; R.capInset = 0; R.TXT = 1; R.ox = 0; R.oy = 0; R.sideL = 0; R.sideR = 0;
  var VW = 640, WH = 336;                // view width, and the height of the part that shows the level
  var bgCache = {};
  R.setView = function (w, h, o) {
    o = o || {};
    if (w !== R.VW || h !== R.VH || (o.sideL || 0) !== R.sideL || (o.sideR || 0) !== R.sideR) { bgCache = {}; midCache = {}; vigCache = {}; }
    R.VW = VW = w; R.VH = h; WH = h - HUD;
    R.sideL = o.sideL || 0; R.sideR = o.sideR || 0;      // how far the view may run past the level's left and right ends (a phone held sideways)
    R.thumbs = o.thumbs || null;                         // the pad and the two buttons as circles on the canvas, where they lie over the picture
    R.padL = o.padL || 0; R.padR = o.padR || 0; R.capInset = o.capInset || 0; R.TXT = o.txt || 1; R.touch = !!o.touch;
    R.cssk = o.k || 1; R.wide = !!o.wide;          // screen px per game px, and whether this is a phone held sideways (menus worked by tapping)
    R.ox = Math.floor((w - 640) / 2); R.oy = Math.floor((h - 360) / 2);
    R.menuRight = o.right == null ? 640 : Math.min(640, o.right - R.ox);      // menus keep their top-right text left of the corner button
  };
  function grad(w, h, stops, horiz) {
    var c = D.makeCanvas(w, h), g = c.getContext('2d'), gr = horiz ? g.createLinearGradient(0, 0, w, 0) : g.createLinearGradient(0, 0, 0, h);
    stops.forEach(function (s) { gr.addColorStop(s[0], s[1]); }); g.fillStyle = gr; g.fillRect(0, 0, w, h); return c;
  }
  var SH = null, ED = null, glowCache = {}, vigCache = {};
  function shadeKit() {
    if (SH) return;
    SH = { top: grad(32, 14, [[0, 'rgba(8,4,16,0.55)'], [1, 'rgba(8,4,16,0)']]), beam: grad(32, 9, [[0, 'rgba(8,4,16,0.35)'], [1, 'rgba(8,4,16,0)']]),
      left: grad(12, 32, [[0, 'rgba(8,4,16,0.42)'], [1, 'rgba(8,4,16,0)']], true), right: grad(6, 32, [[0, 'rgba(8,4,16,0)'], [1, 'rgba(8,4,16,0.22)']], true),
      floor: grad(32, 8, [[0, 'rgba(8,4,16,0)'], [1, 'rgba(8,4,16,0.32)']]) };
    ED = { left: grad(2, 32, [[0, 'rgba(255,255,255,0.20)'], [1, 'rgba(255,255,255,0.06)']], true), right: grad(3, 32, [[0, 'rgba(0,0,0,0.10)'], [1, 'rgba(0,0,0,0.35)']], true),
      bottom: grad(32, 5, [[0, 'rgba(0,0,0,0.0)'], [0.6, 'rgba(0,0,0,0.30)'], [1, 'rgba(0,0,0,0.55)']]) };
  }
  function glowOf(c) {
    var key = c.join(','); if (glowCache[key]) return glowCache[key];
    var cv = D.makeCanvas(128, 128), g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 2, 64, 64, 64);
    gr.addColorStop(0, 'rgba(' + key + ',0.55)'); gr.addColorStop(0.35, 'rgba(' + key + ',0.22)'); gr.addColorStop(1, 'rgba(' + key + ',0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return (glowCache[key] = cv);
  }
  function vignette(a) {
    if (vigCache[a]) return vigCache[a];
    var k = VW / 640, cv = D.makeCanvas(VW, WH), g = cv.getContext('2d'), gr = g.createRadialGradient(VW / 2, WH / 2, 120 * k, VW / 2, WH / 2, 420 * k);
    gr.addColorStop(0, 'rgba(6,3,12,0)'); gr.addColorStop(1, 'rgba(6,3,12,' + a + ')'); g.fillStyle = gr; g.fillRect(0, 0, VW, WH);
    return (vigCache[a] = cv);
  }

  function bgFor(L) {
    var key = L.def.id + ':' + L.def.backdrop;
    if (!bgCache[key]) {
      var w = Math.ceil(VW + Math.max(0, L.w * TS + R.sideL + R.sideR - VW) * 0.35), h = Math.ceil(WH + Math.max(0, L.h * TS - WH) * 0.18);
      bgCache[key] = (T.bg[L.def.backdrop] || T.bg.oldDelhi)(w, h);
    }
    return bgCache[key];
  }

  R.SHAKE = (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches) ? 0.35 : 1;
  var midCache = {};
  function midFor(L) {
    var key = L.def.id + ':' + L.def.backdrop, fn = T.mid && T.mid[L.def.backdrop]; if (!fn) return null;
    if (!midCache[key]) midCache[key] = fn(Math.ceil(VW + Math.max(0, L.w * TS + R.sideL + R.sideR - VW) * 0.6), Math.ceil(WH + Math.max(0, L.h * TS - WH) * 0.4));
    return midCache[key];
  }
  function heroFrame(G) {
    var d = G.dave, H = d.face < 0 ? RG.hero.L : RG.hero.R;
    if (d.state === 'dead') return H.die[d.deadT > 86 ? 0 : d.deadT > 70 ? 1 : 2];
    if (d.state === 'exit') return H.cheer[Math.floor(d.exitT / 5) % 2];
    if (d.fireCd > E.K.FIRE_CD - 14) {
      var k = d.fireCd > E.K.FIRE_CD - 4 ? 0 : (d.fireCd > E.K.FIRE_CD - 10 ? 1 : 2);
      var qi = Math.round(((d.shotA || 0) + RG.AIM.MAX) / RG.AIM.STEP);      // the angle this squirt actually went at
      return H.shootA[Math.max(0, Math.min(H.shootA.length - 1, qi))][k];
    }
    if (!d.onGround) {
      if (d.vy < 0 && d.jumpT < 5) return H.takeoff;
      if (d.vy < -1.4) return H.rise;
      if (d.vy < 1.4) return H.apex;
      return d.vy > 6.5 ? H.fallFast : H.fall;
    }
    if (d.landT > 3) return H.land;
    if (d.skid) return H.skid;
    if (d.refillT > 0) return H.refill[Math.floor(d.refillT / 4) % 4];
    if (Math.abs(d.vx) > 0.35) return H.run[Math.floor(d.anim) % 8];
    if (d.aim < 0) return H.aimUp;
    if (d.aim > 0) return H.aimDown;
    if (d.calm > 300 && d.ammo >= d.cap) { var ph = (d.calm - 300) % 260; if (ph < 12) return H.sip[0]; if (ph < 64) return H.sip[1]; if (ph < 76) return H.sip[2]; }
    if (G.tick % 190 < 6) return H.blink;
    return H.idle[Math.floor(G.tick / 40) % 2];
  }
  // draw a sprite anchored at its bottom-centre (x,y) with optional rotation / scale / alpha / flash
  function drawT(g, spr, x, y, o) {
    var w = spr.width, h = spr.height; o = o || {};
    if (o.flash) spr = flashOf(spr);
    g.save(); if (o.alpha != null) g.globalAlpha = Math.max(0, Math.min(1, o.alpha));
    if (o.rot) { g.translate(Math.round(x), Math.round(y - h / 2)); g.rotate(o.rot); g.drawImage(spr, -w / 2, -h / 2); }
    else if (o.center) { g.translate(Math.round(x), Math.round(y - h / 2)); g.scale(o.sx || 1, o.sy || 1); g.drawImage(spr, -w / 2, -h / 2); }
    else if (o.sx || o.sy) { g.translate(Math.round(x), Math.round(y)); g.scale(o.sx || 1, o.sy || 1); g.drawImage(spr, -w / 2, -h); }
    else g.drawImage(spr, Math.round(x - w / 2), Math.round(y - h));
    g.restore();
  }
  R.drawT = drawT;
  var said = [];                         // speech bubbles waiting to be drawn this frame
  function bubble(g, text, x, y) {
    var sc = R.TXT, w = D.textW(text, { scale: sc }) + 10 * sc, h = 7 * sc + 6, bx = Math.round(x - w / 2), by = Math.round(y - h);
    bx = Math.max(2, Math.min(VW - 2 - w, bx)); by = Math.max(HUD + 2, by);
    g.fillStyle = '#1a1020'; g.fillRect(bx - 1, by - 1, w + 2, h + 2);
    g.fillStyle = '#fffaf0'; g.fillRect(bx, by, w, h); g.fillRect(Math.round(x) - 2, by + h, 4, 2); g.fillRect(Math.round(x) - 1, by + h + 2, 2, 2);
    D.text(g, text, bx + w / 2, by + 3, '#2a1a20', { align: 'center', scale: sc });
  }
  // what's left of an enemy after the pichkari wins
  function drawCorpse(g, G, c, cx, cy) {
    var EN = RG.enemies, x = c.x - cx, y = HUD + c.y - cy, t = c.t, L = c.face < 0 ? 'L' : 'R';
    if (x < -80 || x > VW + 80 || y < -80 || y > R.VH + 80) return;
    switch (c.k) {
      case 'cure':
        if (t < 24) { var zs = EN[c.fem ? 'chappal' : 'zombie'][L][0]; drawT(g, zs, x + (t % 2 ? 1 : -1), y, { flash: (t < 8 || t > 16) && t % 2 === 1 }); return; }
        var C = c.fem ? EN.citizenF : EN.citizenM, spr;
        if (t < 40) spr = C.stand[L][t % 30 < 3 ? 1 : 0];
        else if (t < 70) spr = C.scratch[L][(t >> 3) % 2];
        else if (t < 95) spr = C.wave[L][(t >> 3) % 2];
        else spr = C.walk[L][Math.floor(t / 7) % 4];
        drawT(g, spr, x, y, { alpha: t > 160 ? 1 - (t - 160) / 30 : 1, flash: t < 27 });
        if (t > 30 && t < 104) said.push([c.line, x, y - 64]);          // drawn last, over Dave and his tank read-out
        return;
      case 'flee':
        drawT(g, c.body.onGround ? EN.bandar[L][(t >> 2) % 4] : EN.bandarJump[L][0], x, y, { rot: c.rot, alpha: t > 80 ? 1 - (t - 80) / 20 : 1 });
        return;
      case 'freed':
        var sc = Math.max(0.15, 1 - t / 60);
        drawT(g, EN.bhoot[L][(t >> 3) % 4], x, y, { center: true, sx: sc, sy: sc, alpha: 1 - t / 56 });
        return;
      case 'flip':
        drawT(g, (c.e === 'makdi' ? EN.makdi : EN.chuha)[L][0], x, y, { rot: c.rot || 0.001, alpha: t > 35 ? 1 - (t - 35) / 25 : 1 });
        return;
      case 'spin':
        var ss = c.e === 'mini' ? EN.mini[L] : EN.chamgadad[L];
        drawT(g, ss[(t >> 1) % ss.length], x, y, { rot: c.rot || 0.001, alpha: t > 28 ? 1 - (t - 28) / 14 : 1 });
        return;
      case 'splat':
        var q = Math.min(1, t / 9);
        drawT(g, EN.jhaag[L][0], x, y, { sx: 1 + q * 0.8, sy: 1 - q * 0.75, alpha: t > 20 ? 1 - (t - 20) / 30 : 1 });
        return;
    }
  }
  var gunL = null;
  function drawParts(g, G, cx, cy) {
    if (!gunL) gunL = D.flipH(RG.gunSprite);
    G.parts.forEach(function (p) {
      var sx = Math.round(p.x - cx), sy = Math.round(HUD + p.y - cy), k = p.t / p.life;
      if (sx < -30 || sx > VW + 30 || sy < -30 || sy > R.VH + 30) return;
      switch (p.k) {
        case 'drop': g.fillStyle = p.c; g.fillRect(sx, sy, p.s || 1, (p.s || 1) + (p.vy > 2.5 ? 1 : 0)); break;
        case 'smog': case 'dust':
          var r = p.r0 + (p.r1 - p.r0) * k; g.globalAlpha = (1 - k) * (p.k === 'smog' ? 0.55 : 0.7); g.fillStyle = p.c;
          g.beginPath(); g.arc(sx, sy, r, 0, 6.283); g.fill(); g.globalAlpha = 1; break;
        case 'star': g.globalAlpha = 1 - k; g.fillStyle = p.c; g.fillRect(sx - 1, sy, 3, 1); g.fillRect(sx, sy - 1, 1, 3); if (k < 0.3) g.fillRect(sx - 2, sy, 5, 1); g.globalAlpha = 1; break;
        case 'confetti': var fl = Math.sin(p.t * 0.45 + p.ph) > 0; g.globalAlpha = k > 0.8 ? (1 - k) * 5 : 1; g.fillStyle = p.c; g.fillRect(sx, sy, fl ? 3 : 1, fl ? 2 : 3); g.globalAlpha = 1; break;
        case 'chunk': g.fillStyle = p.c; g.fillRect(sx, sy, p.s, Math.max(1, Math.round(p.s * Math.abs(Math.cos(p.rot))))); break;
        case 'bird': var bf = RG.birdFly[Math.floor(p.t / 4 + p.ph) % 2]; g.save(); g.translate(sx, sy); if (p.vx < 0) g.scale(-1, 1); g.drawImage(bf, -7, -5); g.restore(); break;
        case 'gun': var gs = p.face < 0 ? gunL : RG.gunSprite; g.save(); g.translate(sx, sy); g.rotate(p.rot); g.drawImage(gs, -gs.width / 2, -gs.height / 2); g.restore(); break;
      }
    });
  }

  function enemyFrame(G, e) {
    var EN = RG.enemies, side = function (set) { return e.face < 0 ? set.L : set.R; }, f4 = Math.floor(e.t / 8) % 4;
    switch (e.type) {
      // a walker held up at an obstacle while it can see Dave shuffles on the spot, reaching for him
      case 'zombie':
        if (e.state === 'doze') return side(EN.zombie)[0];           // asleep on its feet
        return e.state === 'punch' ? side(EN.zombiePunch)[e.st < E.PUNCH.WIND ? 0 : 1] : side(EN.zombie)[e.held ? Math.floor(e.t / 22) % 2 : Math.floor(e.t / 10) % 4];
      case 'chappal': return e.state === 'throw' ? side(EN.chappalThrow)[e.st < 16 ? 0 : 1] : side(EN.chappal)[e.held ? Math.floor(e.t / 22) % 2 : Math.floor(e.t / 11) % 4];
      case 'bandar':
        if (e.state === 'crouch') return side(EN.bandarCrouch)[0];
        if (!e.onGround) return side(EN.bandarJump)[0];
        return side(EN.bandar)[Math.abs(e.vx) > 0.3 ? Math.floor(e.t / 4) % 4 : 0];
      case 'bhoot': return side(EN.bhoot)[f4];
      case 'makdi':
        if (e.state === 'tell') return side(EN.makdiTell)[Math.floor(e.t / 3) % 2];
        if (e.state === 'hang' || e.state === 'drop' || e.state === 'climb') return side(EN.makdiHang)[0];
        return side(EN.makdi)[e.state === 'land' || Math.abs(e.vx) < 0.2 ? 0 : Math.floor(e.t / 4) % 4];
      case 'jhaag': return side(EN.jhaag)[f4];
      case 'smogcloud': return side(EN.smogcloud)[f4];
      case 'chamgadad': return side(EN.chamgadad)[e.state === 'tell' ? 2 : Math.floor(e.t / (e.state === 'swoop' ? 3 : 5)) % 4];      // the warning: wings held up and open
      case 'chuha': return side(EN.chuha)[Math.floor(e.t / 3) % 4];
      case 'mini': return side(EN.mini)[Math.floor(e.t / 2) % 2];
      case 'pot': return EN.pot.R[0];
      case 'crate': return EN.crate.R[0];
      case 'tub': return EN.tub.R[e.flushed ? 2 : Math.floor(e.t / 22) % 2];
    }
    return null;
  }
  // The smog cloud. Whole, it reads AQI 999. Each squirt shrinks it and the number falls. Settled, it is a grey puddle
  // with a few wisps, which bubbles in its last second and a half; rising, it fades back in.
  var AQI = ['999', '640', '310'];
  function drawSmog(g, e, spr, cx, cy, tick) {
    var x = Math.round(e.x - cx), y = Math.round(HUD + e.y - cy);
    if (e.settled > 0 || e.rise > 0) {
      var late = e.settled > 0 && e.settled < 90, wob = late ? Math.sin(tick / 3) * 1.5 : 0, k = e.rise > 0 ? 1 - e.rise / E.SMOG.RISE : 0;
      g.fillStyle = 'rgba(58,52,70,0.85)'; g.beginPath(); g.ellipse(x, y - 2, 19 + wob, 4, 0, 0, 6.3); g.fill();
      g.fillStyle = 'rgba(126,116,144,0.9)'; g.beginPath(); g.ellipse(x - 3, y - 3, 11 + wob, 2, 0, 0, 6.3); g.fill();
      for (var i = 0; i < 3; i++) { var ph = (tick / (late ? 14 : 30) + i * 0.37) % 1; g.fillStyle = 'rgba(150,142,170,' + (0.5 * (1 - ph)).toFixed(2) + ')'; g.beginPath(); g.arc(x - 10 + i * 10 + Math.sin(tick / 17 + i * 2) * 2, y - 5 - ph * (late ? 26 : 14), 2 + ph * 3, 0, 6.3); g.fill(); }
      if (e.rise > 0) { g.globalAlpha = k; g.drawImage(spr, Math.round(x - spr.width * (0.5 + k * 0.5) / 2), Math.round(y - spr.height * (0.5 + k * 0.5)), Math.round(spr.width * (0.5 + k * 0.5)), Math.round(spr.height * (0.5 + k * 0.5))); g.globalAlpha = 1; }
      else if (e.settled < 150) D.text(g, String(Math.ceil(e.settled / 60)), x, y - 24, late && Math.floor(tick / 6) % 2 ? '#ffffff' : '#c8c0dc', { align: 'center', bold: true, outline: '#1a1030' });      // seconds until it rises
      return;
    }
    var sc = E.SMOG.SIZE[e.soak || 0], w = Math.round(spr.width * sc), h = Math.round(spr.height * sc), src = e.flash > 0 && (e.flash % 2) ? flashOf(spr) : spr;
    g.drawImage(src, Math.round(x - w / 2), y - h, w, h);
    var a = AQI[e.soak || 0], aw = D.textW(a, { bold: true });
    g.fillStyle = 'rgba(16,10,24,0.8)'; g.fillRect(Math.round(x - aw / 2) - 3, y - h - 11, aw + 6, 11);
    D.text(g, a, x, y - h - 9, e.soak ? '#9fe0ff' : '#ffd23f', { align: 'center', bold: true });
  }
  // bosses draw themselves (big multi-state sprites)
  function drawBoss(g, G, e, cx, cy) {
    var B = RG.boss, spr, x, y, fl = e.flash > 0 && (e.flash % 2);
    if (e.type === 'machhar') {
      var set = e.state === 'dive' || e.state === 'aim' ? B.machhar.dive : e.state === 'stuck' ? B.machhar.stuck : B.machhar.fly;
      var fr = (e.face < 0 ? set.L : set.R); spr = fr[Math.floor(e.t / 2) % fr.length];
      x = Math.round(e.x - spr.width / 2 - cx); y = Math.round(HUD + e.y - spr.height + 10 - cy);
      if (e.dying) { g.save(); g.translate(x + spr.width / 2, y + spr.height / 2); g.rotate(e.st * 0.08); g.drawImage(spr, -spr.width / 2, -spr.height / 2); g.restore(); return; }
      g.drawImage(fl ? flashOf(spr) : spr, x, y);
      if (e.state === 'stuck') { var sb = Math.floor(e.t / 6) % 2; D.text(g, 'SOAK HIM!', Math.round(e.x - cx), y - 18 - sb, sb ? '#ffffff' : D.GRAD.cyan, { align: 'center', bold: true, scale: 2, outline: '#06202e' }); }
    } else if (e.type === 'rakshas') {
      var arr = e.vuln || e.state === 'intro' ? B.rakshas.open : B.rakshas.idle; spr = arr[Math.floor(e.t / 8) % 4];
      x = Math.round(e.x - spr.width / 2 - cx); y = Math.round(HUD + e.y - spr.height + 20 - cy);
      if (e.dying) g.globalAlpha = Math.max(0, 1 - e.st / 170);
      if (e.state === 'intro' && e.st < 140) g.globalAlpha = Math.min(1, e.st / 80);
      g.drawImage(fl ? flashOf(spr) : spr, x + (e.dying ? Math.round(Math.sin(e.st) * 3) : 0), y);
      g.globalAlpha = 1;
    }
  }

  // Soft shadows on the floor under whoever stands on it or hangs over it: they tie figures to the ground, and a
  // shadow under a spider on the ceiling shows where it will land. (A bhoot casts none.)
  var shadowCache = {};
  function shadowSpr(w) {
    if (!shadowCache[w]) { var c = D.makeCanvas(w, 6), gg = D.ctx(c); RG.ell(gg, w / 2, 3, w / 2, 3, 'rgba(6,3,12,0.24)'); RG.ell(gg, w / 2, 3, Math.max(2, w / 2 - 3), 2, 'rgba(6,3,12,0.24)'); shadowCache[w] = c; }
    return shadowCache[w];
  }
  function floorUnder(L, x, y, max) {            // the first floor at or below (x, y), no further down than max pixels: its y, or -1
    x = Math.round(x); y = Math.round(y);
    for (var k = 0; k <= max; k++) {
      var py = y + k;
      if (E.solidPx(L, x, py)) return py;
      if (py % TS === 0 && py >= 0 && py < L.h * TS) { var t = L.fg[py / TS][Math.floor(x / TS)]; if (t && (T.def[t].kind === 'oneway' || T.def[t].lid)) return py; }
    }
    return -1;
  }
  function shadow(g, L, x, y, w, cx, cy, max) {
    if (x < cx - 40 || x > cx + VW + 40) return;
    var fy = floorUnder(L, x, y - 2, max); if (fy < 0) return;
    var k = 1 - Math.min(1, Math.max(0, fy - y) / 130) * 0.6, sw = Math.max(6, Math.round(w * k / 2) * 2);
    g.globalAlpha = k; g.drawImage(shadowSpr(sw), Math.round(x - sw / 2 - cx), Math.round(HUD + fy - 3 - cy)); g.globalAlpha = 1;
  }
  function drawShadows(g, G, cx, cy) {
    var L = G.L, d = G.dave;
    L.items.forEach(function (it) { if (!it.taken) shadow(g, L, it.x + 16, it.y + 28, 18, cx, cy, 12); });
    G.enemies.forEach(function (e) {
      if (e.dead || e.dying || e.boss || e.type === 'bhoot' || e.type === 'bhootSpawner' || e.type === 'smogcloud' || e.type === 'chest') return;
      shadow(g, L, e.x, e.y, (e.w || 20) + 10, cx, cy, 150);
    });
    if (d.state !== 'dead') shadow(g, L, d.x, d.y, 28, cx, cy, 170);
  }
  // Painted set pieces (scenery.js). The first time a level is drawn, the lamps and windows among them are added to
  // its lights and every piece is painted.
  function drawScenery(g, L, cx, cy, front) {
    var list = L.scenery; if (!list || !T.SC) return;
    if (!L.sceneryLit) {
      L.sceneryLit = true;
      list.forEach(function (s) { var d = T.SC[s[0]]; if (d && d.lights) d.lights.forEach(function (l) { L.lights.push({ x: s[1] + l[0], y: s[2] - d.h + l[1], c: l[2], r: l[3], fl: l[4] || 0 }); }); T.scenery(s[0]); });      // (and each piece is painted now, under the level's title, not when it first scrolls into view)
    }
    for (var i = 0; i < list.length; i++) {
      var s = list[i], d = T.SC[s[0]]; if (!d || !!d.front !== front) continue;
      var x = s[1] - cx, y = HUD + s[2] - d.h - cy;
      if (x > VW || x + d.w < 0 || y > R.VH || y + d.h < 0) continue;
      g.drawImage(T.scenery(s[0]), x, y);
    }
  }
  // A door under a thumb (pass 8, SCR-5). On a phone the pad and the buttons cover the picture's two bottom corners.
  // The view keeps Dave, and whatever he stands at, clear of them; but a door on another floor, off to one side, can
  // still be underneath. A door that is a quarter or more hidden gets a small plate just above the control that hides
  // it: a little door, its number and an arrow down (EXIT in green for the way out). Above FIRE is where the ENTER
  // button comes up, so while Dave is at some other door the plate goes to the left of FIRE instead, arrow to the
  // right. The plates keep still when the picture shakes: they belong to the controls. Returns
  // [{ id, exit, shut, at: [the door's x, y], rect: [x, y, w, h], under, share, side }], rect in canvas pixels.
  R.doorMarksFor = function (G) {
    var out = [], th = R.thumbs; if (!th || !th.length || !G || !G.L) return out;
    var cx = Math.round(G.cam.x), cy = Math.round(G.cam.y), pill = E.usableDoor ? E.usableDoor(G) : null;
    G.L.doors.forEach(function (o) {
      var bw = o.grand ? 64 : 32, bh = o.grand ? 110 : 64, bx = o.x - bw / 2 - cx, by = HUD + o.y - bh - cy;
      if (bx + bw <= 0 || bx >= VW || by + bh <= HUD || by >= R.VH) return;
      var per = [], n = 0, k = 0, hit = -1, i, j, c;
      for (i = 2; i < bw; i += 4) for (j = 2; j < bh; j += 4) {
        n++;
        for (c = 0; c < th.length; c++) { var ex = bx + i - th[c].x, ey = by + j - th[c].y; if (ex * ex + ey * ey < th[c].r * th[c].r) { k++; per[c] = (per[c] || 0) + 1; break; } }
      }
      if (k * 4 < n) return;
      for (c = 0; c < th.length; c++) if (per[c] && (hit < 0 || per[c] > per[hit])) hit = c;
      var C = th[hit], left = C.name === 'FIRE' && !!pill, word = o.exit ? 'EXIT' : String(o.id);
      var pw = 6 + (o.exit ? 0 : 15) + D.textW(word, { bold: true, scale: 2 }) + 6 + 10 + 6, ph = 22, px, py;
      // (clear of the control, and of whatever of the door and of the number over it still shows)
      if (left) { px = Math.round(Math.min(C.x - C.r - 6, bx - 2) - pw); py = Math.round(C.y - ph / 2); }
      else { px = pw > C.r * 2 ? Math.round(C.x - pw / 2) : Math.round(Math.max(C.x - C.r, Math.min(C.x + C.r - pw, bx + bw / 2 - pw / 2))); py = Math.round(Math.min(C.y - C.r - 4, by - (o.grand ? 0 : 20)) - ph); }
      py = Math.max(HUD + 2, py);
      px = Math.max(2, Math.min(VW - pw - 2, px));
      // two doors under one control: the second plate goes above the first
      while (out.some(function (m) { return px < m.rect[0] + m.rect[2] + 2 && px + pw + 2 > m.rect[0] && py < m.rect[1] + m.rect[3] && py + ph > m.rect[1]; })) py -= ph + 2;
      out.push({ id: word, exit: !!o.exit, shut: !!o.shut, at: [o.x, o.y], rect: [px, py, pw, ph], under: C.name, share: Math.round(100 * k / n) / 100, side: left ? 'left' : 'above' });
    });
    return out;
  };
  R.drawWorld = function (g, G) {
    var shk = (G.shake || 0) * R.SHAKE, ox = (G.kx || 0) + (shk ? (Math.random() * 2 - 1) * shk : 0), oy = (G.ky || 0) + (shk ? (Math.random() * 2 - 1) * shk : 0);
    var L = G.L, cx = Math.round(G.cam.x - ox), cy = Math.round(G.cam.y - oy), tick = G.tick;
    g.save(); g.beginPath(); g.rect(0, HUD, VW, WH); g.clip();
    var bg = bgFor(L); L.bgH = bg.height;
    g.drawImage(bg, -Math.round(Math.max(0, cx + R.sideL) * 0.35), HUD - Math.round(Math.max(0, cy) * 0.18));
    if (R.W) R.W.drawSky(g, G, cx);
    var mid = midFor(L);
    if (mid) g.drawImage(mid, -Math.round(Math.max(0, cx + R.sideL) * 0.6), HUD - Math.round(Math.max(0, cy) * 0.4));
    var tx0 = Math.max(0, Math.floor(cx / TS)), tx1 = Math.min(L.w - 1, Math.floor((cx + VW) / TS));
    var ty0 = Math.max(0, Math.floor(cy / TS)), ty1 = Math.min(L.h - 1, Math.floor((cy + WH) / TS));
    var tx, ty, t, d, c;
    // background layer: the wall tiles, then the painted set pieces that stand against them, then whatever hangs
    // in front of both (lanterns, cobwebs)
    for (ty = ty0; ty <= ty1; ty++) for (tx = tx0; tx <= tx1; tx++) {
      t = L.bgl[ty][tx]; if (!t) continue;
      d = T.def[t];
      if (d.over) { if (L.bgBase[ty][tx]) g.drawImage(T.get(L.bgBase[ty][tx], 0, L.seed[ty][tx], 0), tx * TS - cx, HUD + ty * TS - cy); continue; }
      g.drawImage(T.get(t, 0, L.seed[ty][tx], d.frames > 1 ? (Math.floor(tick / 8) + L.seed[ty][tx]) % d.frames : 0), tx * TS - cx, HUD + ty * TS - cy);
    }
    drawScenery(g, L, cx, cy, false);
    for (ty = ty0; ty <= ty1; ty++) for (tx = tx0; tx <= tx1; tx++) {
      t = L.bgl[ty][tx]; if (!t) continue;
      d = T.def[t]; if (!d.over) continue;
      g.drawImage(T.get(t, 0, L.seed[ty][tx], d.frames > 1 ? (Math.floor(tick / 8) + L.seed[ty][tx]) % d.frames : 0), tx * TS - cx, HUD + ty * TS - cy);
    }
    // soft shadows cast by solid tiles onto the wall behind them
    shadeKit();
    for (ty = ty0; ty <= ty1; ty++) for (tx = tx0; tx <= tx1; tx++) {
      var sm = L.shade[ty][tx]; if (!sm || !L.bgl[ty][tx]) continue;
      var px = tx * TS - cx, py = HUD + ty * TS - cy;
      if (sm & 1) g.drawImage(SH.top, px, py); else if (sm & 8) g.drawImage(SH.beam, px, py - 25);      // under the shelf in the tile above (it was drawn a tile too low)
      if (sm & 2) g.drawImage(SH.left, px, py);
      if (sm & 16) g.drawImage(SH.right, px + 26, py);
      if (sm & 4) g.drawImage(SH.floor, px, py + 24);
    }
    // doors
    L.doors.forEach(function (o) {
      var sx = o.x - 16 - cx, sy = HUD + o.y - 64 - cy; if (sx < -40 || sx > VW + 40 || sy < -80 || sy > R.VH + 40) return;
      var dvv = G.dave, open = (dvv.state === 'door' && ((o === dvv.doorFrom && dvv.doorT > 18) || (o === dvv.doorTo && dvv.doorT <= 18))) || (dvv.state === 'exit' && o === dvv.exitDoor && dvv.exitT >= 44);
      if (o.grand) { g.drawImage(T.doors.grand, sx - 16, sy - 46); sy -= 46; }      // the gateway into the building: 64 wide, 110 high
      else g.drawImage(open ? T.doors.open : (o.exit ? T.doors.exit : T.doors.door), sx, sy);
      if (o.shut) {                                   // a shortcut not yet opened from its other end: boarded up, with a padlock
        RG.limb(g, [sx + 3, sy + 24], [sx + 29, sy + 38], 5, 5, '#8a5a30', false); RG.limb(g, [sx + 3, sy + 50], [sx + 29, sy + 36], 5, 5, '#7a4a26', false);
        g.fillStyle = '#2a1a10'; [[5, 24], [26, 37], [5, 49], [26, 37]].forEach(function (n) { g.fillRect(sx + n[0], sy + n[1], 2, 2); });
        g.fillStyle = '#d8b040'; g.fillRect(sx + 12, sy + 35, 8, 7); g.fillStyle = '#fff0a0'; g.fillRect(sx + 12, sy + 35, 8, 1);
        g.fillStyle = '#9a9aa2'; g.fillRect(sx + 13, sy + 31, 1, 4); g.fillRect(sx + 18, sy + 31, 1, 4); g.fillRect(sx + 13, sy + 30, 6, 1);
      }
      if (o.exit) { g.drawImage(T.exitSign, sx - 4, sy - 18); }
      else { D.text(g, o.id, sx + 16, o.grand ? sy + 35 : sy - 17, o.shut ? '#9a8fb0' : '#ffe9b8', { align: 'center', bold: true, scale: 2, outline: '#1a0a06' }); }      // (the gateway carries its number in the arch)
    });
    // foreground tiles
    for (ty = ty0; ty <= ty1; ty++) for (tx = tx0; tx <= tx1; tx++) {
      t = L.fg[ty][tx]; if (!t) continue;
      d = T.def[t]; c = T.get(t, L.variant[ty][tx], L.seed[ty][tx], d.frames > 1 ? (Math.floor(tick / 8) + L.seed[ty][tx]) % d.frames : 0);
      g.drawImage(c, tx * TS - cx, HUD + ty * TS - cy);
      var em = L.edge[ty][tx];
      if (em) { var ex = tx * TS - cx, ey = HUD + ty * TS - cy; if (em & 4) g.drawImage(ED.left, ex, ey); if (em & 8) g.drawImage(ED.right, ex + 29, ey); if (em & 2) g.drawImage(ED.bottom, ex, ey + 27); }
    }
    // Below the level: on a phone the view may run past the bottom row so the lowest floor clears the thumbs. Every
    // level's bottom row is solid ground, so more of it is drawn, darker with depth.
    var tyB = Math.floor((cy + WH - 1) / TS);
    if (tyB >= L.h) {
      var by = L.h - 1;
      for (ty = L.h; ty <= tyB; ty++) for (tx = tx0; tx <= tx1; tx++) {
        t = L.fg[by][tx] || L.fg[by][Math.max(0, tx - 1)]; if (!t) continue;
        g.drawImage(T.get(t, 0, L.seed[by][tx] + ty * 5 + tx, 0), tx * TS - cx, HUD + ty * TS - cy);
      }
      var gy = HUD + L.h * TS - cy, gh = HUD + WH - gy, dg = g.createLinearGradient(0, gy, 0, gy + Math.max(gh, 96));
      dg.addColorStop(0, 'rgba(8,4,16,0.12)'); dg.addColorStop(1, 'rgba(8,4,16,0.6)'); g.fillStyle = dg; g.fillRect(0, gy, VW, gh);
    }
    // Beyond the two ends of the level: on a phone the view runs on past each end until the level's edge has cleared
    // the pad or the buttons (pass 8). Out there the end column carries on, plain wall and ground only, and dims with
    // distance. It is scenery: Dave cannot go there, and nothing is ever put there.
    var sx0 = Math.floor(cx / TS), sx1 = Math.floor((cx + VW - 1) / TS);
    if (sx0 < 0 || sx1 >= L.w) {
      var syB = Math.max(ty1, Math.floor((cy + WH - 1) / TS));
      for (tx = sx0; tx <= sx1; tx++) {
        if (tx >= 0 && tx < L.w) continue;
        var ec = tx < 0 ? 0 : L.w - 1, far = Math.abs(tx - ec);
        for (ty = ty0; ty <= syB; ty++) {
          var ry = Math.min(ty, L.h - 1), px2 = tx * TS - cx, py2 = HUD + ty * TS - cy;
          t = ty < L.h ? L.bgl[ry][ec] : 0; if (t && !T.def[t].over && !(T.def[t].frames > 1)) g.drawImage(T.get(t, 0, L.seed[ry][ec] + far * 7, 0), px2, py2);
          t = L.fg[ry][ec]; if (t && T.def[t].kind === 'solid') g.drawImage(T.get(t, ty < L.h ? L.variant[ry][ec] : 0, L.seed[ry][ec] + far * 7 + (ty - ry) * 5, 0), px2, py2);
        }
      }
      var dim = function (x0, x1, out) {
        if (x1 <= x0) return; var dg2 = out > 0 ? g.createLinearGradient(x0, 0, x0 + Math.max(x1 - x0, 96), 0) : g.createLinearGradient(x1, 0, x1 - Math.max(x1 - x0, 96), 0);
        dg2.addColorStop(0, 'rgba(8,4,16,0.16)'); dg2.addColorStop(1, 'rgba(8,4,16,0.66)'); g.fillStyle = dg2; g.fillRect(x0, HUD, x1 - x0, WH);
      };
      dim(0, Math.min(VW, -cx), -1); dim(Math.max(0, L.w * TS - cx), VW, 1);
    }
    drawScenery(g, L, cx, cy, true);
    if (R.W) { R.W.drawAmbient(g, G, cx, cy); R.W.drawProps(g, G, cx, cy); }
    drawShadows(g, G, cx, cy);
    // items
    L.items.forEach(function (it, i) {
      if (it.taken) return;
      if (it.pop != null && it.pop < 12) it.pop++;
      var sx = it.x - cx + 4, sy = HUD + it.y - cy + 4 + Math.round(Math.sin((tick + i * 7) / 14) * 2) - (it.pop != null && it.pop < 12 ? Math.round(Math.sin(it.pop / 12 * Math.PI) * 14) : 0);
      if (sx < -32 || sx > VW + 10 || sy < -32 || sy > R.VH + 10) return;
      var spr = it.key === 'kulhad' ? T.items.kulhad[Math.floor(tick / 8) % 5] : T.items[it.key];
      if (it.key === 'kulhad') { g.fillStyle = 'rgba(255,210,80,0.18)'; g.beginPath(); g.arc(sx + 12, sy + 12, 16 + Math.sin(tick / 10) * 2, 0, 6.3); g.fill(); }
      if (it.key === 'potli') { g.fillStyle = 'rgba(255,90,70,' + (0.14 + 0.1 * Math.sin(tick / 7)).toFixed(3) + ')'; g.beginPath(); g.arc(sx + 12, sy + 13, 17, 0, 6.3); g.fill(); }
      // a token banked on an earlier visit is a ghost of itself: there for its points, not for the wallet
      if (it.ghost) g.globalAlpha = 0.4;
      g.drawImage(spr, sx, sy); g.globalAlpha = 1;
      if (it.key === 'card') { var cp = (tick + i * 5) % 80; if (cp < 14) { var cs2 = (cp < 7 ? cp : 13 - cp) >> 1; g.fillStyle = '#ffffff'; g.fillRect(sx + 4 - cs2, sy + 6, cs2 * 2 + 1, 1); g.fillRect(sx + 4, sy + 6 - cs2, 1, cs2 * 2 + 1); } }
      if (it.key === 'kulhad') {                                  // and it glints: a four-point star every second or so
        var kp = (tick + i * 11) % 66;
        if (kp < 18) { var ks = (kp < 9 ? kp : 17 - kp) >> 1, kx = sx + 17, ky = sy + 6; g.fillStyle = '#ffffff'; g.fillRect(kx - ks - 1, ky, ks * 2 + 3, 1); g.fillRect(kx, ky - ks - 1, 1, ks * 2 + 3); if (ks > 1) g.fillRect(kx - 1, ky - 1, 3, 3); }
      }
    });
    // enemies
    var dv0 = G.dave;
    G.enemies.forEach(function (e) {
      if (e.type === 'bhootSpawner') {
        var mf = e.left <= 0 ? 2 : (e.cool > 250 ? 1 : e.hp === 2 ? 3 : e.hp === 1 ? 4 : 0), ms = RG.enemies.mirror[mf];      // spent or broken; glowing; cracked once, twice; whole
        g.drawImage(e.flash > 0 && (e.flash % 2) ? flashOf(ms) : ms, Math.round(e.x - 15 - cx), Math.round(HUD + e.y - 34 - cy));
        return;
      }
      if (e.dead) return;
      if (e.boss) { drawBoss(g, G, e, cx, cy); return; }
      var spr = enemyFrame(G, e); if (!spr) return;
      var sx = Math.round(e.x - spr.width / 2 - cx), sy = Math.round(HUD + e.y - spr.height - cy);
      if (e.type === 'makdi') { drawSpiderRig(g, e, cx, cy, tick); if (e.state === 'tell' && e.st > 10) sx += Math.floor(tick / 2) % 2 ? 1 : -1; }
      if (e.type === 'smogcloud') { drawSmog(g, e, spr, cx, cy, tick); return; }
      if (e.type === 'bhoot' && e.state === 'blink' && Math.floor(e.t / 3) % 2) return;
      if (e.type === 'bhoot' && e.state === 'fade') { g.globalAlpha = Math.max(0, 1 - e.st / E.BHOOT.FADE); g.drawImage(spr, sx, sy); g.globalAlpha = 1; return; }
      if (e.type === 'zombie' && e.state === 'doze') {
        var zp = (tick + Math.round(e.x)) % 90, zx = Math.round(e.x - cx) + 8 + Math.round(zp / 6), zy = sy - 4 - Math.round(zp / 4);
        g.globalAlpha = zp < 70 ? 1 : (90 - zp) / 20;
        D.text(g, 'Z', zx, zy, '#cfe6ff', { bold: true, scale: zp > 40 ? 2 : 1, outline: '#1a1030' }); g.globalAlpha = 1;
      }
      // the monkey's warnings: a mark when it spots Dave, a brighter one while it winds up to pounce
      if (e.type === 'bandar' && (e.state === 'alert' || e.state === 'crouch')) {
        var hot = e.state === 'crouch';
        D.text(g, hot ? '!!' : '!', Math.round(e.x - cx), Math.round(HUD + e.y - e.h - 20 - cy), hot ? (Math.floor(tick / 4) % 2 ? '#ff5a3a' : '#ffffff') : '#ffd23f', { align: 'center', bold: true, scale: 2, outline: '#1a0a06' });
        if (hot) sx += Math.floor(tick / 2) % 2 ? 1 : 0;
      }
      // the bat's warning: it shakes where it hangs, under a mark, for the 0.4 s before it swoops
      if (e.type === 'chamgadad' && e.state === 'tell') {
        D.text(g, '!', Math.round(e.x - cx), sy - 16, Math.floor(tick / 3) % 2 ? '#ff5a3a' : '#ffffff', { align: 'center', bold: true, scale: 2, outline: '#1a0a06' });
        sx += Math.floor(tick / 2) % 2 ? 1 : -1;
      }
      if (e.wob > 0) { drawT(g, spr, e.x - cx, HUD + e.y - cy, { rot: Math.sin(e.wob * 1.3) * 0.12, flash: e.flash > 0 && (e.flash % 2) }); return; }
      g.drawImage(e.flash > 0 && (e.flash % 2) ? flashOf(spr) : spr, sx, sy);
      // a matka or crate glints now and then while Dave is near: it is worth a squirt
      if (E.BREAKABLE[e.type] && Math.abs(dv0.x - e.x) < 150 && Math.abs(dv0.y - e.y) < 70) {
        var gp = (tick + Math.round(e.x) * 3) % 84;
        if (gp < 16) { var gs = (gp < 8 ? gp >> 1 : (15 - gp) >> 1) + 1, gx = sx + Math.round(spr.width * 0.3), gy = sy + Math.round(spr.height * 0.3); g.fillStyle = '#ffffff'; g.fillRect(gx - gs, gy, gs * 2 + 1, 1); g.fillRect(gx, gy - gs, 1, gs * 2 + 1); if (gs > 2) g.fillRect(gx - 1, gy - 1, 3, 3); }
      }
    });
    (G.corpses || []).forEach(function (c) { drawCorpse(g, G, c, cx, cy); });
    // Dave
    var dv = G.dave;
    if (dv.state === 'door') {
      g.globalAlpha = Math.max(0, Math.min(1, dv.doorT > 18 ? (dv.doorT - 18) / 18 : 1 - dv.doorT / 18));
      var di = dv.face < 0 ? RG.hero.L.idle[0] : RG.hero.R.idle[0];
      g.drawImage(di, Math.round(dv.x - (dv.face < 0 ? 34 : 22) - cx), Math.round(HUD + dv.y - 63 - cy)); g.globalAlpha = 1;
    } else if (dv.state === 'exit') {
      g.globalAlpha = dv.exitT < 50 ? 1 : Math.max(0, 1 - (dv.exitT - 50) / 24);
      g.drawImage(heroFrame(G), Math.round(dv.x - (dv.face < 0 ? 34 : 22) - cx), Math.round(HUD + dv.y - 63 - cy)); g.globalAlpha = 1;
    } else {
      // while nothing can touch him he blinks between solid and see-through: never out of sight
      var hf = heroFrame(G), ax = dv.face < 0 ? 34 : 22, sq = 0;
      if (dv.hurtT > 10 && dv.state === 'play') hf = flashOf(hf);
      if (dv.inv > 0 && dv.state === 'play' && Math.floor(dv.inv / 3) % 2) g.globalAlpha = 0.4;
      if (dv.state === 'play') { if (dv.landT > 0 && dv.onGround) sq = dv.landT / 8 * 0.07; else if (!dv.onGround && dv.vy < -3.5) sq = -0.04; }
      if (sq) { var wS = Math.round(56 * (1 + sq * 0.8)), hS = Math.round(64 * (1 - sq)); g.drawImage(hf, Math.round(dv.x - ax * wS / 56 - cx), Math.round(HUD + dv.y - 63 * hS / 64 - cy), wS, hS); }
      else g.drawImage(hf, Math.round(dv.x - ax - cx), Math.round(HUD + dv.y - 63 - cy));
      g.globalAlpha = 1;
    }
    if (dv.state === 'play') { drawTank(g, G, cx, cy); drawDoorPrompt(g, G, cx, cy); }
    said.forEach(function (b) { bubble(g, b[0], b[1], b[2]); }); said.length = 0;
    // water jets
    G.jets.forEach(function (j) {
      var a = 1 - j.t / 10, x0 = j.x0 - cx, y0 = HUD + j.y0 - cy, x1 = j.x1 - cx, y1 = HUD + j.y1 - cy;
      g.globalAlpha = a; g.lineCap = 'round';
      var jw = j.wide ? 3 : 0;                    // (the wide nozzle from the bazaar)
      g.strokeStyle = '#2a8ae0'; g.lineWidth = 5 + jw; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      g.strokeStyle = '#7fd0ff'; g.lineWidth = 3 + jw; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 1 + (jw ? 1 : 0); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      var n = Math.floor(Math.hypot(x1 - x0, y1 - y0) / 18);
      for (var i = 0; i < n; i++) { var f = (i + 0.5) / n; g.fillStyle = '#bfe6ff'; g.fillRect(Math.round(x0 + (x1 - x0) * f), Math.round(y0 + (y1 - y0) * f + j.t * 1.5 + (i % 3)), 2, 2); }
      g.globalAlpha = 1;
    });
    // smog hands erupting from the ground
    (G.hands || []).forEach(function (h) {
      var sx = Math.round(h.x - cx), sy = Math.round(HUD + h.y - cy);
      if (h.t < 0) return;
      if (h.t <= h.warn) { var a = h.t / h.warn; g.fillStyle = 'rgba(60,40,80,' + (0.25 + a * 0.5) + ')'; g.beginPath(); g.ellipse(sx, sy - 2, 10 + a * 12, 3 + a * 2, 0, 0, 6.3); g.fill();
        if (h.t % 6 < 3) { g.fillStyle = '#8a7aa0'; g.fillRect(sx - 12 + (h.t * 7) % 24, sy - 4 - (h.t % 5), 2, 2); } return; }
      var k = h.t - h.warn, up = Math.min(1, k / 8) * (k > 40 ? (50 - k) / 10 : 1), hh = Math.round(70 * up);
      if (hh <= 0) return;
      g.fillStyle = '#3e3450'; g.fillRect(sx - 9, sy - hh, 18, hh); g.fillStyle = '#5a5070'; g.fillRect(sx - 9, sy - hh, 5, hh);
      for (var fi = 0; fi < 4; fi++) { var fx0 = sx - 12 + fi * 7, fy0 = sy - hh - 4 - (fi === 1 || fi === 2 ? 6 : 0); g.fillStyle = '#4a3e5e'; g.fillRect(fx0, fy0, 5, 12); g.fillStyle = '#e8e0d0'; g.fillRect(fx0 + 1, fy0 - 3, 3, 3); }
      g.fillStyle = 'rgba(60,48,80,0.6)'; g.beginPath(); g.ellipse(sx, sy - 2, 22, 5, 0, 0, 6.3); g.fill();
    });
    // enemy shots
    G.shots.forEach(function (s) {
      var spr;
      if (s.lx != null && (s.k === 'dengue' || s.k === 'patakha')) {
        var lk = Math.max(0, Math.min(1, s.t / Math.max(1, s.life))), rr = 18 - 9 * lk, mx2 = Math.round(s.lx - cx), my2 = Math.round(HUD + s.ly - cy);
        g.strokeStyle = (s.k === 'dengue' ? 'rgba(130,240,90,' : 'rgba(255,200,70,') + (0.35 + 0.55 * lk) + ')'; g.lineWidth = 2;
        g.fillStyle = (s.k === 'dengue' ? 'rgba(130,240,90,' : 'rgba(255,200,70,') + (0.10 + 0.22 * lk) + ')';
        g.beginPath(); g.ellipse(mx2, my2 - 1, rr, Math.max(2, rr / 3.2), 0, 0, 6.3); g.fill(); g.stroke();
      }
      if (s.k === 'dengue') {
        for (var tq = 3; tq >= 1; tq--) { g.fillStyle = 'rgba(110,220,70,' + (0.42 - tq * 0.1) + ')'; g.beginPath(); g.arc(Math.round(s.x - s.vx * tq * 3 - cx), Math.round(HUD + s.y - s.vy * tq * 3 - cy), 7 - tq * 1.5, 0, 6.3); g.fill(); }
      }
      if (s.k === 'dengue') spr = RG.fx2.dengue[Math.floor(s.t / 5) % 2];
      else if (s.k === 'patakha') spr = RG.fx2.patakha[Math.floor(s.t / 3) % 2];
      else spr = RG.enemies.chappalShot[Math.floor(s.t / 4) % 4];
      g.drawImage(spr, Math.round(s.x - spr.width / 2 - cx), Math.round(HUD + s.y - spr.height / 2 - cy));
    });
    // cracker blasts
    (G.blasts || []).forEach(function (b) {
      var sx = Math.round(b.x - cx), sy = Math.round(HUD + b.y - cy), r = 10 + b.t * 1.6;
      if (b.t < 14) { g.fillStyle = b.t < 4 ? '#ffffff' : '#ffd23f'; g.beginPath(); g.arc(sx, sy, r * 0.7, 0, 6.3); g.fill(); g.fillStyle = '#ff7a1a'; g.beginPath(); g.arc(sx, sy, r * 0.45, 0, 6.3); g.fill(); }
      g.globalAlpha = Math.max(0, 1 - b.t / 30); g.fillStyle = '#6a6070';
      for (var q = 0; q < 6; q++) { var an = q * 1.05 + b.t * 0.05; g.beginPath(); g.arc(sx + Math.cos(an) * r, sy + Math.sin(an) * r * 0.6 - b.t * 0.6, 4 + b.t * 0.25, 0, 6.3); g.fill(); }
      for (var p = 0; p < 10; p++) { var ap = p * 0.628; g.fillStyle = ['#ff3b5c', '#ffd23f', '#3ad04a', '#2e8bff'][p % 4]; g.fillRect(Math.round(sx + Math.cos(ap) * r * 1.3), Math.round(sy + Math.sin(ap) * r * 1.3), 2, 2); }
      g.globalAlpha = 1;
    });
    // fx
    G.fx.forEach(function (f) {
      var sx = Math.round(f.x - cx), sy = Math.round(HUD + f.y - cy);
      if (f.k === 'puff') g.drawImage(RG.enemies.puff[Math.min(3, Math.floor(f.t / 5))], sx - 20, sy - 20);
      else if (f.k === 'splash') g.drawImage(RG.enemies.splash[Math.min(3, Math.floor(f.t / 5))], sx - 20, sy - 20);
      else if (f.k === 'kick') { var kk = f.t / 16, ks = f.s || 1; g.globalAlpha = Math.max(0, 0.85 - kk * 0.85); g.fillStyle = '#e8dcc8';
        for (var q = 0; q < 3; q++) { var off = (4 + f.t * 1.6) * ks * (0.6 + q * 0.3), rr = Math.max(1, Math.round((3 - kk * 2) * ks + q * 0.5)); g.fillRect(Math.round(sx - off - rr), Math.round(sy - 2 - q * 2 - f.t * 0.3) , rr * 2, rr * 2); g.fillRect(Math.round(sx + off - rr), Math.round(sy - 2 - q * 2 - f.t * 0.3), rr * 2, rr * 2); }
        g.globalAlpha = 1; }
      else if (f.k === 'goo') { g.fillStyle = '#58c838'; for (var gq = 0; gq < 5; gq++) g.fillRect(Math.round(sx + Math.cos(gq * 1.3) * f.t * 1.2), Math.round(sy - Math.abs(Math.sin(gq * 1.3)) * f.t * 0.8), 3, 3); }
      else if (f.k === 'big') { var br = f.t * 3; g.globalAlpha = Math.max(0, 1 - f.t / 40); for (var bq = 0; bq < 14; bq++) { var ba = bq * 0.449; g.fillStyle = ['#ffffff', '#ffd23f', '#ff9933', '#bfe6ff'][bq % 4]; g.fillRect(Math.round(sx + Math.cos(ba) * br), Math.round(sy + Math.sin(ba) * br), 3, 3); } g.globalAlpha = 1; }
      else if (f.k === 'dust') { g.fillStyle = '#c8b8a0'; for (var k = 0; k < 4; k++) g.fillRect(sx + Math.cos(k * 1.7) * f.t, sy + Math.sin(k * 1.7) * f.t * 0.5, 2, 2); }
      else if (f.k === 'sparkle') { var r = f.t * 1.2; g.fillStyle = f.t < 9 ? '#ffffff' : '#ffd23f'; for (var a = 0; a < 8; a++) g.fillRect(Math.round(sx + Math.cos(a * 0.785) * r), Math.round(sy + Math.sin(a * 0.785) * r), 2, 2); }
      else if (f.k === 'score') { D.text(g, f.text, sx, sy - Math.min(f.t, 18) - (f.t > 18 ? (f.t - 18) * 0.4 : 0), f.t < 30 ? '#ffffff' : '#ffd23f', { align: 'center', bold: true, outline: '#1a0a06', scale: f.t < 5 ? 2 : 1 }); }
    });
    drawParts(g, G, cx, cy);
    if (G.shout) {
      var so = G.shout, shx = Math.round(so.x - cx), shy = Math.round(HUD + so.y - cy - Math.min(24, so.t * 0.8));
      g.globalAlpha = so.t > 55 ? Math.max(0, 1 - (so.t - 55) / 15) : 1;
      D.text(g, so.text, shx, shy, D.GRAD.gold, { align: 'center', bold: true, scale: so.t < 5 ? 3 : 2, outline: '#1a0a06' });
      D.text(g, so.sub || '', shx, shy + 22, '#ffffff', { align: 'center', bold: true, outline: '#1a0a06' });
      g.globalAlpha = 1;
    }
    // light: lanterns, street lamps, neon, fires, the exit sign
    g.globalCompositeOperation = 'lighter';
    for (var li = 0; li < L.lights.length; li++) {
      var lg = L.lights[li], lx = lg.x - cx, ly = HUD + lg.y - cy;
      if (lx < -lg.r || lx > VW + lg.r || ly < -lg.r || ly > R.VH + lg.r) continue;
      if (lg.exit && G.L.doors.some(function (o) { return o.exit && o.locked; })) continue;
      if (lg.item && lg.item.taken) continue;
      var fl = lg.fl === 1 ? 0.85 + Math.sin(tick * 0.31 + li) * 0.08 + Math.sin(tick * 0.77 + li * 3) * 0.06 : lg.fl === 2 ? (Math.floor((tick + li * 37) / 8) % 11 === 0 ? 0.35 : 1) : 1;
      var rr = lg.r * (0.92 + fl * 0.08);
      g.globalAlpha = fl; g.drawImage(glowOf(lg.c), Math.round(lx - rr), Math.round(ly - rr), Math.round(rr * 2), Math.round(rr * 2));
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (L.def.dark) g.drawImage(vignette(L.def.dark), 0, HUD);
    var hz = (L.def.haze || 0) * (1 - (G.clear || 0));
    if (hz > 0) {
      for (var hb = 0; hb < 4; hb++) { var hy0 = HUD + ((hb * 97 + tick * 0.2) % (WH + 64)) - 40; g.fillStyle = 'rgba(150,130,120,' + (hz * 0.10) + ')'; g.fillRect(0, Math.round(hy0), VW, 60); }
      g.fillStyle = 'rgba(120,100,90,' + (hz * 0.16) + ')'; g.fillRect(0, HUD, VW, WH);
    }
    if (G.flash > 0) { g.fillStyle = 'rgba(255,255,255,' + Math.min(0.8, G.flash / 6) + ')'; g.fillRect(0, HUD, VW, WH); }
    // a door under a thumb: a small plate by the control that hides it (see R.doorMarksFor)
    R.doorMarks = R.doorMarksFor(G);
    R.doorMarks.forEach(function (m) {
      var px2 = m.rect[0], py2 = m.rect[1], pw = m.rect[2], ph = m.rect[3], tx2 = px2 + 6, tw2 = D.textW(m.id, { bold: true, scale: 2 });
      g.fillStyle = m.exit ? '#0a2a12' : 'rgba(10,6,16,0.88)'; g.fillRect(px2, py2, pw, ph);
      if (m.exit) { g.fillStyle = '#1a8a3a'; g.fillRect(px2 + 1, py2 + 1, pw - 2, ph - 2); }
      else { g.fillStyle = m.shut ? '#6a607a' : '#ffd23f'; g.fillRect(px2, py2 + ph - 2, pw, 2); }
      if (!m.exit) {                                    // a little door: cream frame, arched leaves, two knobs
        g.fillStyle = '#d8c09a'; g.fillRect(tx2, py2 + 3, 10, 15);
        g.fillStyle = '#8a4522'; g.fillRect(tx2 + 2, py2 + 7, 6, 11); g.fillRect(tx2 + 3, py2 + 5, 4, 2);
        g.fillStyle = '#7b3c1c'; g.fillRect(tx2 + 5, py2 + 5, 2, 2); g.fillRect(tx2 + 5, py2 + 7, 3, 11);
        g.fillStyle = '#ffd75a'; g.fillRect(tx2 + 3, py2 + 12, 1, 2); g.fillRect(tx2 + 6, py2 + 12, 1, 2);
        tx2 += 15;
      }
      D.text(g, m.id, tx2, py2 + 4, m.exit ? '#e8ffe8' : (m.shut ? '#9a8fb0' : '#ffe9b8'), { bold: true, scale: 2 });
      D.text(g, m.side === 'left' ? '}' : '|', tx2 + tw2 + 6, py2 + 4, m.exit ? '#e8ffe8' : '#ffffff', { scale: 2 });
    });
    g.restore();
  };
  var flashCache = new Map();
  function flashOf(spr) { var c = flashCache.get(spr); if (!c) { c = RG.flash(spr, '#ffffff'); flashCache.set(spr, c); } return c; }

  // The spider's thread, the mark on the floor below it, and its warning before it drops.
  function drawSpiderRig(g, e, cx, cy, tick) {
    var ceil = e.hangY - 18, x = Math.round(e.x - cx), onThread = e.state === 'hang' || e.state === 'tell' || e.state === 'drop' || e.state === 'climb';
    var th = Math.max(0, Math.round(e.y - e.h - ceil) + 2), ty0 = HUD + ceil - cy;
    if (onThread) {
      // a silk thread two pixels wide with a dark edge, so it shows on neon and on shadow alike; a glint runs down it
      g.fillStyle = 'rgba(20,14,30,0.45)'; g.fillRect(x - 1, ty0, 3, th);
      g.fillStyle = 'rgba(240,240,252,0.92)'; g.fillRect(x, ty0, 1, th);
      if (th > 12) { var gl = (tick * 1.2 + e.home.x) % (th + 60); if (gl < th - 4) { g.fillStyle = '#ffffff'; g.fillRect(x - 1, ty0 + Math.round(gl), 3, 4); } }
      if (e.state === 'hang') { g.fillStyle = 'rgba(235,225,255,0.16)'; g.beginPath(); g.ellipse(x, Math.round(HUD + e.y - e.h / 2 - cy), 15, 11, 0, 0, 6.3); g.fill(); }      // a faint halo lifts it off the ceiling
    } else { g.fillStyle = 'rgba(240,240,252,0.8)'; g.fillRect(Math.round(e.home.x - cx), ty0, 1, 10); }                 // the loose end it left behind
    if (!onThread) return;
    // In a tall room the spider hangs above the top of the picture. Then a mark at the top edge says it is up there:
    // a small spider on a stub of thread, bobbing, with its eyes lit.
    var sTop = HUD + e.y - cy;
    if (sTop < HUD + 12 && (e.state === 'hang' || e.state === 'tell')) {
      var by = HUD + 9 + Math.round(Math.sin(tick / 9) * 2), hot = e.state === 'tell' && Math.floor(tick / 3) % 2;
      g.fillStyle = 'rgba(240,240,252,0.92)'; g.fillRect(x, HUD, 1, by - HUD - 3);
      g.fillStyle = hot ? '#ff5a3a' : '#1c1420'; g.beginPath(); g.ellipse(x, by, 6, 4.5, 0, 0, 6.3); g.fill();
      g.strokeStyle = hot ? '#ffffff' : '#d8c8e8'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, by, 6.5, 5, 0, 0, 6.3); g.stroke();
      for (var lg2 = -1; lg2 <= 1; lg2 += 2) { g.beginPath(); g.moveTo(x + lg2 * 5, by - 1); g.lineTo(x + lg2 * 10, by - 4); g.moveTo(x + lg2 * 6, by + 1); g.lineTo(x + lg2 * 11, by + 3); g.moveTo(x + lg2 * 4, by + 3); g.lineTo(x + lg2 * 8, by + 7); g.stroke(); }
      g.fillStyle = '#ff3b3b'; g.fillRect(x - 3, by, 2, 2); g.fillRect(x + 1, by, 2, 2);
    }
    var fy = HUD + e.floorY - cy, warn = e.state === 'tell' || e.state === 'drop', k = 0.5 + 0.5 * Math.sin(tick / 2.2);
    if (warn) {                                                                          // where it will land
      for (var q = -20, off = Math.floor(tick / 3) % 2; q < 20; q += 4) { g.fillStyle = ((q + 20) / 4 + off) % 2 ? '#ffd23f' : '#e0321e'; g.fillRect(x + q, fy - 3, 4, 3); }     // hazard stripes, as wide as the spot that kills
      g.fillStyle = 'rgba(255,80,50,' + (0.10 + 0.10 * k).toFixed(2) + ')'; g.fillRect(x - 20, fy - 9, 40, 6);
      g.fillStyle = 'rgba(255,90,60,' + (0.16 + 0.12 * k).toFixed(2) + ')'; g.beginPath(); g.arc(x, HUD + e.y - 7 - cy, 14 + k * 3, 0, 6.3); g.fill();
      if (e.state === 'tell') D.text(g, '!', x, Math.round(HUD + e.y + 5 - cy), Math.floor(tick / 4) % 2 ? '#ffd23f' : '#ffffff', { align: 'center', bold: true, scale: 2, outline: '#1a0a06' });
    } else {                                                                             // its shadow on the floor below: dark with a pale rim, so it shows on light tiles and dark ones
      g.fillStyle = 'rgba(240,236,250,0.5)'; g.beginPath(); g.ellipse(x, fy - 2, 13, 3.5, 0, 0, 6.3); g.fill();
      g.fillStyle = 'rgba(8,4,14,0.62)'; g.beginPath(); g.ellipse(x, fy - 2, 11, 2.5, 0, 0, 6.3); g.fill();
    }
  }

  // 0..1: how far the next drop is from landing in the tank
  R.pumpProgress = function (d) {
    var K = E.K; if (d.ammo >= d.cap) return 0;
    if (!(d.refillT > 0)) return Math.min(1, (d.trickleT || 0) / K.TRICKLE);      // on the move: the slow trickle
    return d.refillT < K.REFILL_WAIT ? d.refillT / K.REFILL_WAIT : ((d.refillT - K.REFILL_WAIT) % K.REFILL_EACH) / K.REFILL_EACH;
  };
  // Over Dave's head: eight pips that fill while he pumps, and a prompt while he carries an empty tank about.
  function drawTank(g, G, cx, cy) {
    var d = G.dave, AM = d.cap, pumping = d.refillT > 0 && d.ammo < AM, dry = d.ammo === 0, low = d.ammo > 0 && d.ammo <= 2;
    if (!pumping && !dry && !low && !(d.fullT > 0)) return;      // (it also rides over his head while he is down to two drops)
    var mx = Math.round(d.x - cx), x0 = Math.max(4, Math.min(VW - 46, mx - 21)), y0 = Math.max(HUD + 22, Math.round(HUD + d.y - cy) - 76);
    var blink = Math.floor(G.tick / 8) % 2, prog = R.pumpProgress(d), done = !pumping && !dry && !low;
    g.globalAlpha = done ? Math.min(1, d.fullT / 12) : 1;
    g.fillStyle = 'rgba(10,6,16,0.8)'; g.fillRect(x0 - 2, y0 - 2, 43, 10);
    for (var k = 0; k < AM; k++) {
      var x = x0 + k * 5;
      g.fillStyle = dry && !pumping && blink ? '#5a1a24' : '#2a2438'; g.fillRect(x, y0, 4, 6);
      if (k < d.ammo) { g.fillStyle = done ? '#e8f8ff' : low && !pumping ? '#ff5a4a' : '#5ac8ff'; g.fillRect(x, y0, 4, 6); }
      else if (k === d.ammo && prog > 0) { var hh = Math.max(1, Math.round(6 * prog)); g.fillStyle = '#2a8ae0'; g.fillRect(x, y0 + 6 - hh, 4, hh); }
    }
    g.globalAlpha = 1;
    if (dry && !pumping && d.emptyT > 18) {
      var wp = null, near = 900;
      G.L.props.forEach(function (p) { if (E.WATER[p.name] && !(p.cool > 0) && (!p.cp || p.active)) { var q = Math.abs(p.x - d.x) + Math.abs(p.y - d.y) * 2; if (q < near) { near = q; wp = p; } } });
      var msg = wp ? (wp.x < d.x ? '< PAANI' : 'PAANI >') : 'STOP TO REFILL', w = D.textW(msg, { bold: true, scale: 2 });
      D.text(g, msg, Math.max(w / 2 + 4, Math.min(VW - w / 2 - 4, mx)), y0 - 22, blink ? D.GRAD.gold : '#ffffff', { align: 'center', bold: true, scale: 2, outline: '#1a0a06' });
    }
  }
  // Standing at a door he can use: an arrow and a word over it (the same moment the ENTER button appears on a touch screen).
  function drawDoorPrompt(g, G, cx, cy) {
    var o = E.usableDoor(G);
    if (!o) {
      var sd = G.dave.onGround ? E.doorAt(G) : null; if (!sd || !sd.shut) return;
      var tw = D.textW('OPENS FROM UPSTAIRS', { scale: R.TXT }), tx = Math.max(tw / 2 + 4, Math.min(VW - tw / 2 - 4, Math.round(sd.x - cx)));
      var hy = Math.max(HUD + 4, Math.round(HUD + sd.y - 64 - cy) - 26 - 7 * R.TXT);
      g.fillStyle = 'rgba(8,4,14,0.62)'; g.fillRect(Math.round(tx - tw / 2) - 5, hy - 4, tw + 10, 7 * R.TXT + 8);      // on a dark plate: there may be a chandelier behind it
      D.text(g, 'OPENS FROM UPSTAIRS', tx, hy, '#e8dcc8', { align: 'center', scale: R.TXT, outline: '#1a0a06' });
      return;
    }
    var x = Math.round(o.x - cx), y = Math.round(HUD + o.y - 64 - cy) - (o.exit ? 46 : 40) - Math.round(Math.abs(Math.sin(G.tick / 9)) * 4);
    // a short-cut door says so on a plate, here and nowhere else: down from its upper end, up from its lower
    if (!o.exit && o.pair && (o.key || o.pair.key)) {
      var pl = o.key ? 'SHORT CUT UP' : 'SHORT CUT DOWN TO THE ENTRANCE', pw = D.textW(pl, { scale: R.TXT }), px = Math.max(pw / 2 + 6, Math.min(VW - pw / 2 - 6, x)), py = Math.max(HUD + 4, y - 14 - 7 * R.TXT);
      g.fillStyle = 'rgba(8,4,14,0.72)'; g.fillRect(Math.round(px - pw / 2) - 5, py - 4, pw + 10, 7 * R.TXT + 8);
      g.fillStyle = '#3ad04a'; g.fillRect(Math.round(px - pw / 2) - 5, py - 4, pw + 10, 1);
      D.text(g, pl, px, py, '#c8f0c8', { align: 'center', scale: R.TXT, outline: '#06140a' });
    }
    var word = o.exit ? '^ EXIT' : '^ ENTER', w = D.textW(word, { bold: true, scale: 2 });
    D.text(g, word, Math.max(w / 2 + 4, Math.min(VW - w / 2 - 4, x)), Math.max(HUD + 4, y), Math.floor(G.tick / 10) % 2 ? D.GRAD.gold : '#ffffff', { align: 'center', bold: true, scale: 2, outline: '#1a0a06' });
  }

  // a 9 by 8 heart: one hit Dave can still take; an outline once it is spent. (sc 2 draws it 18 by 16.)
  var HEART = ['.XX...XX.', 'XXXX.XXXX', 'XXXXXXXXX', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '...XXX...', '....X....'];
  function heart(g, x, y, full, flash, sc) {
    sc = sc || 1;
    for (var r = 0; r < 8; r++) for (var c = 0; c < 9; c++) {
      if (HEART[r][c] !== 'X') continue;
      var edge = r === 0 || r === 7 || c === 0 || c === 8 || HEART[r - 1][c] !== 'X' || HEART[r + 1][c] !== 'X' || HEART[r][c - 1] !== 'X' || HEART[r][c + 1] !== 'X';
      g.fillStyle = flash ? '#ffffff' : full ? (r < 2 && c < 4 ? '#ff9aa6' : '#ff4a5a') : (edge ? '#6a5f86' : '#1c1528');
      g.fillRect(x + c * sc, y + r * sc, sc, sc);
    }
  }
  R.heart = heart;
  // ---------- status bar ----------
  // Left to right: score, one head for each life (the one in play included), the hearts, the level; then, from the
  // right, the tank. The strip is 24 pixels high whatever the screen.
  // On a touch screen (pass 8) the labels, the hearts and the drops are drawn at about twice the size, because
  // at the old size they were a millimetre tall: labels and hearts double exactly, and a drop goes from 8 by 12 to
  // 14 by 20, which is all the strip has room for. Where the strip is too narrow for everything, the LEVEL label goes
  // first, then MUTE, then the word PICHKARI (KHAALI! always shows).
  var HUDS = { s: 1, ty: 8, heartP: 12, heartY: 8, dw: 8, dh: 12, dp: 12, dy: 5, pop: 3, gap: 8 };
  var HUDB = { s: 2, ty: 4, heartP: 21, heartY: 4, dw: 14, dh: 20, dp: 17, dy: 1, pop: 1, gap: 10 };
  R.hudBig = function () { return !!R.touch; };      // any touch screen: sideways, or upright with the picture across the top
  R.drawHUD = function (g, G, msg, muted, toast, meter) {
    var W = VW, L0 = 8 + R.padL, R0 = W - 8 - R.padR, t3 = Math.round(W / 3), tick = G.tick, big = R.hudBig(), Z = big ? HUDB : HUDS, s = Z.s;
    // a reward's toast hangs under the strip, so it is drawn first and slides out from behind it
    var my = meter ? R.drawMeter(g, meter, L0, HUD + 4) : HUD + 4;
    my = drawJosh(g, G, L0, my);
    // (where the picture is only 640 wide a boss's bar reaches into the toast's place: the toast goes under it)
    var B0 = G.boss, bb = B0 && !B0.dead && B0.seen && B0.state !== 'intro' ? { x: Math.round(W / 2) - (big ? 300 : 240) / 2 - 4, bottom: HUD + 4 + (big ? 34 : 22) } : null;
    R.toastRect = null; if (toast) drawToast(g, G, toast, L0, my, bb);
    for (var y = 0; y < HUD; y++) { g.fillStyle = D.mix('#140e20', '#251a36', y / HUD); g.fillRect(0, y, W, 1); }
    g.fillStyle = '#ff9933'; g.fillRect(0, HUD - 2, t3, 1); g.fillStyle = '#f2f2f2'; g.fillRect(t3, HUD - 2, W - 2 * t3, 1); g.fillStyle = '#138808'; g.fillRect(W - t3, HUD - 2, t3, 1);
    g.fillStyle = '#0a0610'; g.fillRect(0, HUD - 1, W, 1);
    // score, in digits big enough to read on a phone
    var shown = Math.floor(G.shown == null ? G.score : G.shown);
    D.text(g, ('000000' + shown).slice(-6), L0, 4, shown < G.score ? '#ffe08a' : '#ffffff', { bold: true, scale: 2 });
    // lives: the head on the left is the life in play. On the last life the one head stays put, with a red pulse
    // behind it once a second (it used to blink, and was off the screen half the time).
    var heads = G.lives + 1, hx = L0 + 94, last = G.lives === 0, nh = Math.min(heads, 5);
    if (last) {
      // a plate a little wider than the head, so the red shows either side of it; it swells and fades once a second
      var pa = 0.5 + 0.5 * Math.sin(tick / 60 * Math.PI * 2), px0 = hx - 4, pw = 28;
      g.fillStyle = 'rgba(255,44,36,' + (0.3 + 0.55 * pa).toFixed(3) + ')';
      g.fillRect(px0 + 2, 1, pw - 4, 21); g.fillRect(px0, 3, pw, 17);
      g.fillStyle = 'rgba(255,170,160,' + (0.25 + 0.6 * pa).toFixed(3) + ')'; g.fillRect(px0 + 2, 1, pw - 4, 1); g.fillRect(px0 + 2, 21, pw - 4, 1);
    }
    for (var i = 0; i < nh; i++) {
      // a life just won: a gold ring closes on the new head for a second
      if (toast && toast.kind === 'life' && toast.t < 60 && i === nh - 1) {
        var rr = 10 + Math.round(8 * Math.max(0, 1 - toast.t / 24));
        g.strokeStyle = Math.floor(toast.t / 4) % 2 ? '#ffffff' : '#ffd23f'; g.lineWidth = 2; g.beginPath(); g.arc(hx + i * 21 + 10, 11, rr, 0, 6.3); g.stroke();
      }
      g.drawImage(RG.heroIcon, hx + i * 21, 3);
    }
    if (heads > 5) D.text(g, '+' + (heads - 5), hx + 5 * 21 + 2, 5, '#ffffff', { bold: true, scale: 2 });
    var lx = hx + nh * 21 + (heads > 5 ? 34 : last ? 9 : 6);
    // the hits this life can still take (in the modes with more than one): hearts; the one just lost flashes
    if (G.hits > 1) {
      for (var hi = 0; hi < G.hits; hi++) heart(g, lx + hi * Z.heartP, Z.heartY, hi < G.dave.hp, hi === G.dave.hp && G.dave.hurtT > 0 && Math.floor(tick / 3) % 2, s);
      lx += G.hits * Z.heartP + (big ? 6 : 4);
    }
    // the tank, from the right: full drops are solid, empty ones are outlines, the next one fills as Dave pumps; the last two turn red
    var d = G.dave, AM = d.cap, dry = d.ammo === 0, blink = Math.floor(tick / 8) % 2, lowT = d.ammo > 0 && d.ammo <= 2;
    var dw = Z.dw, dh = Z.dh, half = dw / 2, tx = R0 - (AM - 1) * Z.dp - dw, label = dry ? 'KHAALI!' : 'PICHKARI', lo = { bold: true, scale: s }, lw = D.textW(label, lo);
    // (on the narrowest strip, with every life and heart showing and the tank dry, the kulhad's picture gives way to KHAALI!)
    var lvl = 'LEVEL ' + (G.levelIdx + 1), lvW = D.textW(lvl, lo), showKul = !!G.gotKulhad && !(dry && tx - Z.gap - lx - (lw + 8) < 26), kw = showKul ? 26 : 0;
    // The wallet (pass 10): a token and how many he has, banked ones and the ones found on this visit together.
    var tokN = (G.wallet || 0) + (G.purse ? G.purse.length : 0), tokS = String(tokN), tokW = 26 + D.textW(tokS, { bold: true, scale: 2 });
    // what fits: everything; without LEVEL (and MUTE); without the word PICHKARI as well. The tokens stay to the last
    // (only KHAALI! outranks them, on the narrowest strip with the longest tank).
    var mw = D.textW('MUTE', { scale: s }), muteW = big ? mw + 8 : 30;
    var room = tx - Z.gap - lx - kw, tokNeed = tokW + 8, showLabel = dry || room >= lw + 8 + tokNeed, showTok = G.wallet != null && room >= (showLabel ? lw + 8 : 0) + tokNeed;
    var used = (showLabel ? lw + 8 : 0) + (showTok ? tokNeed : 0), showLvl = room >= used + lvW + 14; used += showLvl ? lvW + 14 : 0;
    var showMute = !!muted && room >= used + muteW + 8;
    if (showLabel) D.text(g, label, tx - Z.gap - lw, Z.ty, dry ? (blink ? '#ff5a4a' : '#ffffff') : D.GRAD.cyan, lo);
    var prog = R.pumpProgress(d);
    var dropPath = function (x, y, o) { g.beginPath(); g.moveTo(x + half, y + o); g.lineTo(x + dw - o, y + dh - half - 1); g.arc(x + half, y + dh - half, half - o, 0, Math.PI); g.lineTo(x + half, y + o); };
    for (var k = 0; k < AM; k++) {
      var x = tx + k * Z.dp, full = k < d.ammo, pop = d.refillPop > 0 && k === d.ammo - 1, y0 = Z.dy + (pop ? -Math.round(Math.sin(d.refillPop / 12 * Math.PI) * Z.pop) : 0);
      if (full) {
        g.fillStyle = pop ? '#7fd0ff' : lowT ? '#ff5a4a' : '#2a8ae0'; dropPath(x, y0, 0); g.fill();
        g.fillStyle = lowT ? '#ffd0c0' : '#bfe6ff'; if (big) g.fillRect(x + 3, y0 + 10, 3, 4); else g.fillRect(x + 2, y0 + 6, 2, 2);
      } else {
        g.fillStyle = '#17111f'; dropPath(x, y0, 0); g.fill();
        if (k === d.ammo && prog > 0) { g.save(); g.beginPath(); g.rect(x, y0 + dh - Math.round(dh * prog), dw, dh); g.clip(); g.fillStyle = '#2a8ae0'; dropPath(x, y0, 0); g.fill(); g.restore(); }
        g.strokeStyle = dry && blink ? '#ff5a4a' : (big ? '#8a7fa8' : '#6a5f86'); g.lineWidth = big ? 1.5 : 1; dropPath(x, y0, big ? 0.75 : 0.5); g.stroke();
      }
    }
    var rx = tx - Z.gap - (showLabel ? lw + 8 : 0);               // what is left between the lives and the tank
    if (showKul) { rx -= 26; g.drawImage(T.items.kulhad[Math.floor(tick / 8) % 5], rx, 0); }
    if (showMute) { rx -= muteW; D.text(g, 'MUTE', rx, Z.ty, '#7a6f86', { scale: s }); }
    var tokX = lx + 2, lvX = lx + 4 + (showTok ? tokW + 10 : 0);
    if (showTok) {
      if (tokN !== hudTok.n) { if (hudTok.n != null && tokN > hudTok.n) hudTok.t = tick; hudTok.n = tokN; }
      var tp = tick - hudTok.t, pop = tp >= 0 && tp < 14;
      g.drawImage(T.items.token, tokX, pop ? -Math.round(Math.sin(tp / 14 * Math.PI) * 2) : 0);
      D.text(g, tokS, tokX + 26, 4, pop && tp % 4 < 2 ? '#ffffff' : D.GRAD.gold, { bold: true, scale: 2 });
    }
    if (showLvl) D.text(g, lvl, lvX, Z.ty, D.GRAD.gold, lo);
    R.hudLaid = { big: big, label: showLabel, level: showLvl, mute: showMute, kul: showKul, tok: showTok, tokX: tokX, tokEnd: showTok ? tokX + tokW : lx, tokN: tokN, lvX: lvX, hx: hx, lx: lx, lvEnd: showLvl ? lvX + lvW : (showTok ? tokX + tokW : lx), rx: rx, tx: tx, tankEnd: tx + (AM - 1) * Z.dp + dw, labelX: tx - Z.gap - lw, dropH: dh, heartH: 8 * s, textH: 7 * s };      // (for the checks)
    R.bossRect = null;
    // pickups flying up into the score
    (G.flyers || []).forEach(function (f) {
      var k2 = f.t / 26, e2 = k2 * k2, fx = f.sx + (L0 + 34 - f.sx) * e2, fy = f.sy + (4 - f.sy) * e2, sc = 1 - 0.6 * k2;
      var spr = f.key === 'kulhad' ? T.items.kulhad[0] : T.items[f.key];
      if (spr) g.drawImage(spr, Math.round(fx), Math.round(fy), Math.round(24 * sc), Math.round(24 * sc));
    });
    // boss health: his name over a bar, under the middle of the strip (name and words at double size on a phone)
    var B = G.boss;
    if (B && !B.dead && B.seen && B.state !== 'intro') {
      var bw = big ? 300 : 240, mid = Math.round(W / 2), bx = mid - bw / 2, by = HUD + 6, fr = B.hp / B.maxHp, bary = by + (big ? 20 : 11), barh = big ? 8 : 6;
      g.fillStyle = 'rgba(10,6,16,0.85)'; g.fillRect(bx - 4, by - 2, bw + 8, big ? 34 : 22); R.bossRect = [bx - 4, by - 2, bw + 8, big ? 34 : 22];
      D.text(g, B.boss, mid, by + (big ? 2 : 1), '#ffb8a0', { align: 'center', scale: s });
      g.fillStyle = '#2a1f3a'; g.fillRect(bx, bary, bw, barh); g.fillStyle = fr > 0.5 ? '#ff9933' : '#e8402a'; g.fillRect(bx, bary, Math.round(bw * fr), barh);
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(bx, bary, Math.round(bw * fr), 1);
      g.fillStyle = '#ffffff'; g.fillRect(bx + bw / 2, bary - 2, 1, barh + 4);                            // half: below this he is angry
      if (fr <= 0.5 && !B.dying) D.text(g, 'ANGRY', bx + bw + 10, big ? by + 9 : by + 10, blink ? '#ff5a4a' : '#ffb8a0', { bold: true, scale: s, outline: big ? '#1a0a06' : null });
      if (B.hp > 0 && B.hp <= 3 && !B.dying) D.text(g, B.hp + ' MORE!', mid, by + (big ? 38 : 26), blink ? '#ffffff' : D.GRAD.gold, { align: 'center', bold: true, scale: 2, outline: '#1a0a06' });
    }
    drawTez(g, G, R0);
    if (msg && msg.text) drawCaption(g, G, msg);
  };
  var hudTok = { n: null, t: -99 };
  // Josh (SCO-3), on a plate under the strip at the left: the multiplier pickups are paid at, and a bar that fills
  // toward the next step. It shows from the first pickup; a hit empties it, and the plate says so for a second.
  var JOSHC = ['#e8dcc8', '#ffe08a', '#ffb030', '#ff7a2a', '#ff4a3a'];
  function drawJosh(g, G, x, y) {
    var j = G.josh || 0, gone = G.joshGone || 0; R.joshRect = null;
    if (!j && !gone) return y;
    var big = R.hudBig(), s = big ? 2 : 1, o = { bold: true, scale: s }, X = E.joshX(G), J = E.JOSH, lab = j ? 'JOSH X' + X : 'JOSH GAYA!', h = big ? 24 : 16;
    var w = D.textW(j ? 'JOSH X5' : lab, o) + 14, col = j ? JOSHC[X - 1] : '#8a7fa8', full = j >= J.MAX;
    g.globalAlpha = j ? 1 : Math.min(1, gone / 20);
    g.fillStyle = 'rgba(10,6,16,0.9)'; g.fillRect(x, y, w, h);
    if (j) {
      g.fillStyle = '#2a2438'; g.fillRect(x, y + h - 3, w, 3);
      g.fillStyle = col; g.fillRect(x, y + h - 3, full ? w : Math.round(w * (j % J.STEP) / J.STEP), 3);
    }
    D.text(g, lab, x + 7, y + Math.floor((h - 3 - 7 * s) / 2) + 1, full && Math.floor(G.tick / 6) % 2 ? '#ffffff' : col, o);
    g.globalAlpha = 1;
    R.joshRect = [x, y, w, h];
    return y + h + 4;
  }
  // The TEZ clock (SCO-5), under the strip at the right: the last 20 seconds before the level's par, counted down.
  // Out of the exit before it reaches nothing and the time bonus is paid, with a medal for the map.
  function drawTez(g, G, R0) {
    R.tezRect = null;
    var S = G.stats, par = G.L.def.par || 150; if (!S) return;
    var left = par - Math.floor(S.ticks / 60); if (left <= 0 || left > 20) return;
    var big = R.hudBig(), s = big ? 2 : 1, o = { bold: true, scale: s }, txt = 'TEZ ' + left, h = big ? 24 : 16, w = D.textW('TEZ 20', o) + 14, x = R0 - w, y = HUD + 4;
    if (R.bossRect && x < R.bossRect[0] + R.bossRect[2] + (big ? 84 : 48)) y = R.bossRect[1] + R.bossRect[3] + 4;      // a boss's bar and its ANGRY are in the way: go under them
    var hot = left <= 5 && Math.floor(G.tick / 8) % 2;
    g.fillStyle = 'rgba(10,6,16,0.9)'; g.fillRect(x, y, w, h);
    g.fillStyle = left <= 5 ? '#e0321e' : '#3ad04a'; g.fillRect(x, y + h - 2, Math.round(w * left / 20), 2);
    D.text(g, txt, x + 7, y + Math.floor((h - 2 - 7 * s) / 2), hot ? '#ffffff' : left <= 5 ? '#ffb8a0' : '#c8f0c8', o);
    R.tezRect = [x, y, w, h];
  }
  // A reward's toast: a small plate that drops out from under the strip below the lives, holds, and slides back.
  // It has its own place, so a boss's name or a lesson on the caption line cannot push it off (pass 8, SCR-6).
  function drawToast(g, G, toast, L0, y0, bar) {
    var big = R.hudBig(), s = big ? 2 : 1, o = { bold: true, scale: s }, tw = D.textW(toast.text, o), ic = toast.kind === 'life' ? RG.heroIcon : toast.kind === 'kulhad' ? T.items.kulhad[Math.floor(G.tick / 8) % 5] : toast.kind === 'card' || toast.kind === 'potli' ? T.items[toast.kind] : null;
    var iw = ic ? (toast.kind === 'life' ? 24 : 26) : 0, h = big ? 24 : 18, w = tw + iw + 16, x = L0;      // under the score and the lives, clear of a boss's bar in the middle
    if (bar && x + w > bar.x && y0 < bar.bottom + 4) y0 = bar.bottom + 4;
    var inn = Math.min(1, toast.t / 8), out = Math.min(1, (toast.life - toast.t) / 10), k = Math.max(0, Math.min(inn, out)), y = Math.round(y0 - (1 - k) * (h + 8));
    g.save(); g.beginPath(); g.rect(0, HUD, VW, R.VH - HUD); g.clip();
    g.fillStyle = 'rgba(10,6,16,0.9)'; g.fillRect(x, y, w, h);
    g.fillStyle = toast.line || '#ffd23f'; g.fillRect(x, y + h - 2, w, 2); g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(x, y, w, 1);
    if (ic) g.drawImage(ic, x + 4, y + Math.floor((h - (toast.kind === 'life' ? 18 : 24)) / 2));
    D.text(g, toast.text, x + 8 + iw, y + Math.floor((h - 7 * s) / 2), toast.color || D.GRAD.gold, o);
    g.restore();
    R.toastRect = [x, y, w, h];
  }
  // The frame-time meter (pause menu: FRAME METER), under the left of the strip. Four lines and a strip of bars, made
  // to be read off a screen recording: how fast the screen refreshes and how the game is paced on it; how many frames
  // in the last ten seconds came 29 ms or more after the one before, and the longest gap; how long the game's own work
  // took a frame, on average and at worst; and the last 120 gaps as bars, with lines at one frame and at 29 ms.
  R.drawMeter = function (g, m, x, y) {
    var big = R.hudBig(), s = big ? 2 : 1, lh = 8 * s + 2, bw = big ? 2 : 1, bh = big ? 28 : 18, w = 120 * bw + 8, h = 4 * lh + bh + 10;
    w = Math.max(w, 20 * 6 * s + 8);
    g.fillStyle = 'rgba(6,4,12,0.9)'; g.fillRect(x, y, w, h); g.fillStyle = '#5ac8ff'; g.fillRect(x, y, w, 1);
    var pace = m.div === 1 ? 'ONE STEP A FRAME' : m.div === 2 ? 'ONE STEP IN 2 FRAMES' : 'STEPS BY THE CLOCK';
    D.text(g, 'SCREEN ' + m.hz.toFixed(1) + ' HZ', x + 4, y + 4, '#ffffff', { scale: s });
    D.text(g, pace, x + 4, y + 4 + lh, '#c8b8e0', { scale: s });
    D.text(g, 'LATE ' + m.late + '/10S MAX ' + Math.round(m.maxGap), x + 4, y + 4 + 2 * lh, m.late > 4 ? '#ffb8a0' : '#c8f0c8', { scale: s });
    D.text(g, 'GAME ' + m.work.toFixed(1) + ' MS MAX ' + m.maxWork.toFixed(0), x + 4, y + 4 + 3 * lh, m.maxWork > 12 ? '#ffb8a0' : '#c8e8ff', { scale: s });
    var by = y + 4 + 4 * lh + 2, k = bh / 50;                       // the bars: 50 ms is the full height
    g.fillStyle = '#17111f'; g.fillRect(x + 4, by, 120 * bw, bh);
    for (var i = 0; i < m.bars.length; i++) { var v = Math.min(50, m.bars[i]), hh = Math.max(1, Math.round(v * k)); g.fillStyle = m.bars[i] >= 29 ? '#ff5a4a' : '#5ac8ff'; g.fillRect(x + 4 + i * bw, by + bh - hh, bw, hh); }
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x + 4, by + bh - Math.round(16.7 * k), 120 * bw, 1);
    g.fillStyle = 'rgba(255,90,74,0.7)'; g.fillRect(x + 4, by + bh - Math.round(29 * k), 120 * bw, 1);
    R.meterRect = [x, y, w, h];
    return y + h + 4;
  };
  // Hints, warnings and boss lines: a line or two at double size at the bottom centre, between the thumbs.
  function drawCaption(g, G, msg) {
    var o = { scale: 2 }, maxW = VW - 2 * Math.max(12, R.capInset) - 20, words = String(msg.text).split(' '), lines = [''], i, w = 0;
    for (i = 0; i < words.length; i++) {
      var cur = lines[lines.length - 1], next = cur ? cur + ' ' + words[i] : words[i];
      if (cur && D.textW(next, o) > maxW) lines.push(words[i]); else lines[lines.length - 1] = next;
    }
    lines.forEach(function (l) { w = Math.max(w, D.textW(l, o)); });
    var lh = 18, h = lines.length * lh + 4, x = Math.round(VW / 2 - w / 2) - 10, y = R.VH - h - 8;
    g.fillStyle = 'rgba(10,6,16,0.84)'; g.fillRect(x, y, w + 20, h);
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x, y, w + 20, 1);
    var col = msg.color || ((Math.floor(G.tick / 8) % 2) ? D.GRAD.gold : '#ffffff');
    lines.forEach(function (l, k) { D.text(g, l, Math.round(VW / 2), y + 5 + k * lh, col, { align: 'center', scale: 2 }); });
  }
  // The level's name plate, for its first seconds. It hangs in the top third of the picture, well above Dave's head
  // and whatever is coming at him: it used to sit over the middle while play ran (pass 8, SCR-7).
  R.drawBanner = function (g, G, t) {
    var def = G.L.def, a = Math.min(1, t / 12), tsc = R.TXT, mid = Math.round(VW / 2);
    var title = 'LEVEL ' + (G.levelIdx + 1), w = Math.min(VW - 16, Math.max(D.textW(def.name, { bold: true, scale: 2 }), D.textW(def.tip || '', { scale: tsc }), 220) + 40);
    var x = Math.round(mid - w / 2), y = HUD + 8, h = (def.tip ? 52 + 10 * tsc : 50);
    g.globalAlpha = 0.88 * a; g.fillStyle = '#0b0912'; g.fillRect(x, y, w, h); g.globalAlpha = a;
    g.fillStyle = '#ff9933'; g.fillRect(x, y, w, 3); g.fillStyle = '#138808'; g.fillRect(x, y + h - 3, w, 3);
    D.text(g, title, mid, y + 8, D.GRAD.gold, { align: 'center', bold: true, scale: 2 });
    D.text(g, def.name, mid, y + 26, '#ffffff', { align: 'center', bold: true, scale: 2 });
    if (def.tip) D.text(g, def.tip, mid, y + 46, '#c8b8e0', { align: 'center', scale: tsc });
    g.globalAlpha = 1;
    R.bannerRect = [x, y, w, h];
  };

  // ---------- screens ----------
  // Every menu is composed for 640 by 360. On a larger canvas it sits in the middle (R.ox, R.oy) and the scene behind it
  // is carried out to the edges: the title skyline is mirrored outwards, with sky above and ground below.
  function wideBackdrop(g) {
    var b = R.titleBackdrop(), ox = R.ox, oy = R.oy;
    if (ox <= 0 && oy <= 0) return;
    g.fillStyle = '#06051a'; g.fillRect(0, 0, VW, R.VH);
    g.fillStyle = '#0c0614'; g.fillRect(0, oy + 346, VW, R.VH - oy - 346);
    if (ox > 0) {
      g.save(); g.translate(ox, oy); g.scale(-1, 1); g.drawImage(b, 0, 0); g.restore();
      g.save(); g.translate(ox + 1280, oy); g.scale(-1, 1); g.drawImage(b, 0, 0); g.restore();
    }
  }
  function menu(g, body, plain) {
    if (!plain) wideBackdrop(g);
    g.save(); g.translate(R.ox, R.oy); body(); g.restore();
  }
  function sky(g, w, h, stops) {
    for (var y = 0; y < h; y++) {
      var t = y / (h - 1), i = 0; while (i < stops.length - 2 && t > stops[i + 1][0]) i++;
      var a = stops[i], b = stops[i + 1]; g.fillStyle = D.mix(a[1], b[1], Math.max(0, Math.min(1, (t - a[0]) / Math.max(0.0001, b[0] - a[0])))); g.fillRect(0, y, w, 1);
    }
  }
  R.sky = sky;
  var titleBg = null;
  // The title skyline (redrawn in pass 10b): Delhi at dusk in four layers. Far back, through the haze, the towers of the
  // new city and the Lotus Temple; then the monuments, lit from the sun behind India Gate (Jama Masjid, Qutub Minar,
  // Humayun's Tomb, India Gate, the Red Fort's Lahori Gate); then the Metro on its viaduct; and in front the rooftops of
  // Old Delhi with their water tanks, dish antennas, wires and pigeons. The kites stay where they were.
  R.titleBackdrop = function () {
    if (titleBg) return titleBg;
    titleBg = D.makeCanvas(640, 360);
    var g = D.ctx(titleBg), rnd = D.rng(7), ell = RG.ell, poly = RG.poly;
    var F = function (x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); };
    var SUNX = 430, SUNY = 300;
    sky(g, 640, 360, [[0, '#06051a'], [0.3, '#1a1040'], [0.55, '#3d1a4a'], [0.72, '#8a3a3a'], [0.84, '#e07a3a'], [1, '#ffb05a']]);
    for (var i = 0; i < 140; i++) { var sy = Math.floor(rnd() * 180); g.fillStyle = ['#3a3560', '#6a66a0', '#a8a4d8', '#d8d4ff'][i % 4]; g.fillRect(Math.floor(rnd() * 640), sy, 1 + (i % 9 === 0), 1); }
    // the sun, low and big behind India Gate, banded as it sinks into the smog
    ell(g, SUNX, SUNY, 74, 74, 'rgba(255,150,80,0.16)'); ell(g, SUNX, SUNY, 62, 62, '#ff8a3a'); ell(g, SUNX, SUNY, 54, 54, '#ffa850'); ell(g, SUNX, SUNY, 44, 44, '#ffc472');
    for (var by = 262, k = 1; by < 330; by += 6 + Math.floor(k / 2), k++) F(SUNX - 80, by, 160, Math.min(4, 1 + Math.floor(k / 3)), 'rgba(170,60,80,0.45)');
    // smog: long soft bands of haze over the horizon
    [[214, 0.10, 12], [236, 0.12, 10], [252, 0.10, 14], [270, 0.08, 18]].forEach(function (h) {
      for (var x = 0; x < 680; x += 50) { var w = 50 + Math.floor(rnd() * 70); ell(g, x, h[0] + Math.floor(rnd() * 6), w, h[2] / 3, 'rgba(255,190,150,' + (h[1] * 0.7).toFixed(3) + ')'); }
    });

    // ---- far: the new city and the Lotus Temple, pale in the haze ----
    var far = '#6a3050', far2 = '#5a2848', fwin = 'rgba(255,200,140,0.55)';
    var tower = function (x, w, h, col, base) {
      F(x, base - h, w, h, col); F(x + 1, base - h - 2, w - 2, 2, col);
      if (h > 50 && w > 9) { F(x + Math.floor(w / 2), base - h - 8, 1, 6, col); }       // a mast
      for (var wy = base - h + 4; wy < base - 4; wy += 4) for (var wx = x + 2; wx < x + w - 2; wx += 3) if (rnd() < 0.18) F(wx, wy, 1, 2, fwin);
    };
    for (var x = 0; x < 640; x += 8 + Math.floor(rnd() * 12)) {
      if (x > 300 && x < 390) continue;                                       // a clear patch for the Lotus Temple
      var hh = 26 + Math.floor(rnd() * 46); if (x > 380 && x < 480) hh = 10 + Math.floor(rnd() * 16);
      tower(x, 8 + Math.floor(rnd() * 10), hh, rnd() < 0.5 ? far : far2, 300);
    }
    // Lotus Temple: three rings of white-ish petals on a terrace
    var LX = 344, LB = 300, petal = function (cx, w, h, col) { poly(g, [[cx - w / 2, LB], [cx - w / 2 + 1, LB - h * 0.55], [cx, LB - h], [cx + w / 2 - 1, LB - h * 0.55], [cx + w / 2, LB]], col); };
    F(LX - 44, LB - 3, 88, 3, '#7a3a58');
    [-30, 30].forEach(function (o) { petal(LX + o, 22, 16, '#a85a70'); });
    [-19, 19].forEach(function (o) { petal(LX + o, 24, 24, '#b86a7c'); });
    [-9, 9].forEach(function (o) { petal(LX + o, 20, 30, '#c87a88'); });
    petal(LX, 18, 34, '#d88c94'); F(LX, LB - 33, 1, 30, '#b06878');

    // ---- the monuments, rim-lit by the sun ----
    var M = '#2c1434', Md = '#22102c', Ml = '#4a2240', rim = '#c8603a', win = '#ffb85a';
    // Jama Masjid: a raised court, the great arch, three striped onion domes, two minarets
    var JX = 96, JB = 312;
    F(JX - 64, JB - 22, 128, 22, M); for (var a = JX - 60; a < JX + 60; a += 10) { F(a + 2, JB - 16, 6, 12, Md); ell(g, a + 5, JB - 16, 3, 3, Md); }
    F(JX - 24, JB - 46, 48, 26, M); F(JX - 12, JB - 40, 24, 22, Md); ell(g, JX, JB - 40, 12, 9, Md); F(JX - 26, JB - 48, 52, 3, Ml);
    var onion = function (cx, base, r, h) {
      ell(g, cx, base - r, r, r, M);
      poly(g, [[cx - r * 0.8, base - r * 1.4], [cx, base - h], [cx + r * 0.8, base - r * 1.4]], M);
      for (var s = -r + 2; s < r - 1; s += 3) F(cx + s, base - r * 1.7, 1, r * 1.6, Md);   // the white-and-red marble stripes
      F(cx, base - h - 5, 1, 6, M); F(cx - 1, base - h - 3, 3, 1, M);
      F(cx + Math.round(r * 0.55), base - r * 1.5, 1, r * 1.2, rim);                        // the sun on its right side
    };
    onion(JX, JB - 46, 14, 40); onion(JX - 34, JB - 22, 10, 28); onion(JX + 34, JB - 22, 10, 28);
    var minar = function (cx, base, h, w) {
      for (var y = 0; y < h; y++) { var ww = Math.max(3, Math.round(w - y * 2.5 / h)); F(cx - Math.floor(ww / 2), base - y, ww, 1, M); }
      for (var b = 0.35; b < 1; b += 0.3) { F(cx - w / 2 - 2, base - Math.round(h * b), w + 4, 2, Ml); }
      chhatri(cx, base - h, w + 2);
      F(cx + Math.floor(w / 2) - 1, base - h, 1, h, rim);
    };
    var chhatri = function (cx, base, w) {
      F(cx - w / 2 - 1, base - 1, w + 2, 2, M); F(cx - w / 2, base - 6, 1, 5, M); F(cx + w / 2 - 1, base - 6, 1, 5, M);
      F(cx - w / 2 - 1, base - 7, w + 2, 2, M); ell(g, cx, base - 9, w / 2, 3, M); F(cx, base - 14, 1, 3, M);
    };
    minar(JX - 58, JB - 20, 70, 6); minar(JX + 58, JB - 20, 70, 6);

    // Qutub Minar: five fluted storeys, each with its balcony, narrowing as it climbs
    var qx = 214, qb = 336, qh = 178, Q = '#3a1838', Qd = '#2a1230', Ql = '#5a2a44';
    for (var y = 0; y < qh; y++) {
      var w = Math.round(26 - y * 0.1), x0 = qx - Math.floor(w / 2);
      F(x0, qb - y, w, 1, Q);
      for (var fl = x0 + 1; fl < x0 + w - 1; fl += 3) F(fl, qb - y, 1, 1, (y > 140) ? Ql : Qd);   // the flutes
      F(x0 + w - 2, qb - y, 2, 1, (y % 6 < 3) ? rim : '#a84a34');
    }
    [40, 76, 106, 132, 154].forEach(function (b) {
      var w = Math.round(26 - b * 0.1) + 6; F(qx - Math.floor(w / 2), qb - b - 1, w, 3, Ql); F(qx - Math.floor(w / 2), qb - b + 2, w, 1, Qd);
      for (var s = qx - Math.floor(w / 2) + 1; s < qx + w / 2 - 1; s += 3) F(s, qb - b + 3, 1, 2, Qd);     // the brackets under it
      for (var s2 = qx - Math.floor(w / 2); s2 < qx + w / 2; s2 += 2) F(s2, qb - b - 3, 1, 2, Ql);           // its railing
    });
    F(qx - 6, qb - qh - 6, 12, 6, Q); ell(g, qx, qb - qh - 8, 6, 4, Q); F(qx, qb - qh - 15, 1, 6, Q);

    // Humayun's Tomb: arched plinth, the double dome on its drum, chhatris at the corners
    var HX = 284, HB = 318;
    F(HX - 46, HB - 14, 92, 14, M); for (var a2 = HX - 42; a2 < HX + 40; a2 += 9) { F(a2 + 2, HB - 11, 5, 9, Md); ell(g, a2 + 4.5, HB - 11, 2.5, 2.5, Md); }
    F(HX - 32, HB - 36, 64, 22, M); F(HX - 8, HB - 34, 16, 20, Md); ell(g, HX, HB - 34, 8, 6, Md);
    [-22, 22].forEach(function (o) { F(HX + o - 4, HB - 30, 8, 14, Md); ell(g, HX + o, HB - 30, 4, 3, Md); });
    F(HX - 16, HB - 46, 32, 10, M); ell(g, HX, HB - 56, 19, 17, M); F(HX, HB - 80, 1, 8, M); F(HX - 1, HB - 76, 3, 1, M);
    F(HX + 12, HB - 66, 1, 14, rim); [-28, 28].forEach(function (o) { chhatri(HX + o, HB - 36, 8); });

    // India Gate: the arch, its cornices, the bowl on top; the sun shows through the arch
    var ix = 430, ib = 332, IG = '#2e1630', IGd = '#24102a';
    F(ix - 40, ib - 92, 80, 92, IG);
    F(ix - 16, ib - 64, 32, 64, '#ff9a4a'); ell(g, ix, ib - 64, 16, 16, '#ff9a4a');          // sunlight through the arch
    F(ix - 14, ib - 64, 28, 64, '#ffb860'); ell(g, ix, ib - 64, 14, 14, '#ffb860');
    for (var sb = ib - 60; sb < ib; sb += 6) F(ix - 16, sb, 32, 2, 'rgba(170,60,80,0.45)');
    F(ix - 40, ib - 70, 6, 2, IGd); F(ix + 34, ib - 70, 6, 2, IGd);
    for (var r1 = 0; r1 < 4; r1++) F(ix - 36 + r1 * 22, ib - 40, 6, 30, IGd);                // the side bays
    F(ix - 44, ib - 98, 88, 7, IG); F(ix - 44, ib - 91, 88, 1, IGd);
    F(ix - 30, ib - 96, 60, 3, '#4a2440');                                                   // INDIA inscription band
    F(ix - 34, ib - 108, 68, 10, IG); F(ix - 24, ib - 116, 48, 8, IG); F(ix - 16, ib - 121, 32, 5, IG);
    ell(g, ix, ib - 123, 14, 4, IG); F(ix - 10, ib - 127, 20, 3, IG);
    F(ix - 40, ib - 92, 1, 92, rim); F(ix + 39, ib - 92, 1, 92, '#a84a34');

    // the Red Fort's Lahori Gate: sandstone walls with merlons, two octagonal towers, a row of little domes
    var RX = 574, RB = 306, RF = '#3a1424', RFd = '#2c0e1c', RFl = '#5a2030';
    F(RX - 70, RB - 34, 140, 34, RF); for (var mx = RX - 70; mx < RX + 70; mx += 5) { F(mx, RB - 37, 3, 3, RF); }
    F(RX - 18, RB - 52, 36, 52, RF); F(RX - 7, RB - 34, 14, 34, RFd); ell(g, RX, RB - 34, 7, 6, RFd);
    for (var c = 0; c < 5; c++) chhatri(RX - 14 + c * 7, RB - 52, 5);
    [-24, 24].forEach(function (o) { F(RX + o - 6, RB - 62, 12, 62, RF); F(RX + o - 6, RB - 48, 12, 1, RFl); F(RX + o - 6, RB - 30, 12, 1, RFl); chhatri(RX + o, RB - 62, 12); });
    g.fillStyle = '#ff9933'; g.fillRect(RX, RB - 92, 1, 18); g.fillRect(RX + 1, RB - 92, 8, 2);          // the flag
    g.fillStyle = '#ffffff'; g.fillRect(RX + 1, RB - 90, 8, 2); g.fillStyle = '#138808'; g.fillRect(RX + 1, RB - 88, 8, 2);
    F(RX - 70, RB - 34, 1, 34, rim);

    // ---- the Metro: the viaduct across the city, a Yellow Line train on the right ----
    var VI = '#1c0f2a', VIl = '#34204a';
    F(0, 304, 640, 7, VI); F(0, 304, 640, 1, VIl); F(0, 311, 640, 2, '#140a20');
    for (var p = 24; p < 640; p += 76) { F(p, 313, 10, 40, VI); F(p - 4, 311, 18, 3, VI); F(p + 8, 313, 1, 40, VIl); }
    var TX = 470;
    for (var car = 0; car < 3; car++) {
      var cx0 = TX + car * 58; F(cx0, 284, 56, 20, '#2a1f3a'); F(cx0, 284, 56, 1, '#4a3a60'); F(cx0, 300, 56, 2, '#ffcc00');
      for (var wx = cx0 + 4; wx < cx0 + 52; wx += 8) { F(wx, 288, 6, 6, '#ffd88a'); F(wx, 288, 6, 1, '#fff0c0'); }
      F(cx0 + 24, 288, 4, 12, '#1a1428');                                                    // a door
      F(cx0 + 56, 288, 2, 12, '#120a1c');
    }
    F(TX - 4, 286, 6, 18, '#2a1f3a'); F(TX - 4, 290, 3, 5, '#ffeeaa');                    // the cab and its headlight
    g.fillStyle = 'rgba(255,220,140,0.18)'; g.fillRect(TX - 30, 289, 26, 4);

    // ---- in front: the rooftops of Old Delhi ----
    var RO = '#120a1e', RO2 = '#0c0614', lit = '#ffb85a';
    for (x = -6; x < 646;) {
      var w2 = 20 + Math.floor(rnd() * 24), h2 = 22 + Math.floor(rnd() * 24), top = 360 - h2, col = rnd() < 0.5 ? RO : RO2;
      F(x, top, w2, h2, col); F(x - 1, top - 2, w2 + 2, 2, col);                              // parapet
      for (var pp = x; pp < x + w2; pp += 4) F(pp, top - 4, 2, 2, col);
      if (rnd() < 0.5) { F(x + 3, top + 6, 3, 4, lit); F(x + 3, top + 6, 3, 1, '#ffe0a0'); }  // a lit window
      if (rnd() < 0.4) F(x + w2 - 8, top + 8, 3, 4, '#ff9a4a');
      var r = rnd();
      if (r < 0.35) { F(x + 4, top - 12, 10, 8, col); F(x + 4, top - 13, 10, 1, '#2a1f3a'); F(x + 5, top - 14, 8, 1, col); }     // a water tank
      else if (r < 0.6) { ell(g, x + w2 - 7, top - 8, 4, 3, '#2a1f3a'); F(x + w2 - 7, top - 6, 1, 4, col); }                      // a dish
      else if (r < 0.8) { F(x + 6, top - 18, 1, 14, col); F(x + 2, top - 16, 9, 1, col); F(x + 3, top - 12, 7, 1, col); }        // a TV aerial
      x += w2 + Math.floor(rnd() * 3);
    }
    // a little temple shikhara among the roofs, with its flag
    var SX = 250, SB = 336;
    poly(g, [[SX - 9, SB], [SX - 7, SB - 18], [SX - 3, SB - 28], [SX, SB - 31], [SX + 3, SB - 28], [SX + 7, SB - 18], [SX + 9, SB]], RO2);
    F(SX, SB - 38, 1, 8, RO2); F(SX + 1, SB - 38, 6, 3, '#ff9933');
    // wires sagging between poles, with pigeons on them
    var poles = [8, 120, 196, 330, 456, 632];
    poles.forEach(function (px2) { F(px2, 300, 2, 60, RO2); F(px2 - 5, 302, 12, 1, RO2); });
    for (var q = 0; q < poles.length - 1; q++) for (var wire = 0; wire < 2; wire++) {
      var xa = poles[q] + 1, xb = poles[q + 1] + 1, sag = 10 + wire * 6 + (q % 2) * 4;
      for (var xx = xa; xx <= xb; xx++) { var t = (xx - xa) / (xb - xa); F(xx, Math.round(302 + wire * 3 + sag * 4 * t * (1 - t)), 1, 1, RO2); }
      if (wire === 0 && q % 2 === 0) for (var b2 = 0; b2 < 3; b2++) { var bx = xa + 18 + b2 * 9, bt = (bx - xa) / (xb - xa), byy = Math.round(302 + sag * 4 * bt * (1 - bt)); F(bx, byy - 3, 3, 3, RO2); F(bx + 2, byy - 4, 1, 1, RO2); }
    }
    F(0, 352, 640, 8, RO2);

    // the kites over the city, as before
    [[28, 150, '#ff3b5c'], [262, 120, '#ffd23f'], [600, 100, '#2e8bff'], [520, 240, '#22b14c']].forEach(function (k) {
      RG.poly(g, [[k[0], k[1]], [k[0] + 7, k[1] + 8], [k[0], k[1] + 16], [k[0] - 7, k[1] + 8]], k[2]);
      RG.poly(g, [[k[0], k[1] + 2], [k[0] + 4, k[1] + 8], [k[0], k[1] + 14], [k[0] - 4, k[1] + 8]], 'rgba(255,255,255,0.22)');
      F(k[0], k[1] + 16, 1, 4, k[2]);
      RG.limb(g, [k[0], k[1] + 16], [k[0] + 24, 340], 1, 1, 'rgba(255,255,255,0.10)', false);
    });
    return titleBg;
  };
  R.VERSION = 18;      // the published version, shown small in a corner of the title screen. Raise it with every pass.
  R.drawLogo = function (g, y) {
    D.text(g, 'DANGEROUS', 320, y, D.GRAD.gold, { align: 'center', bold: true, scale: 4, outline: '#1a0a06' });
    var w1 = D.textW('DELHI', { bold: true, scale: 6 }), w2 = D.textW('DAVE', { bold: true, scale: 6 }), gap = 24, x0 = 320 - (w1 + gap + w2) / 2;
    D.text(g, 'DELHI', x0, y + 36, D.GRAD.tricolor, { bold: true, scale: 6, outline: '#120806' });
    D.text(g, 'DAVE', x0 + w1 + gap, y + 36, D.GRAD.gold, { bold: true, scale: 6, outline: '#1a0a06' });
  };
  R.drawHeroCard = function (g, x, y, t, A) {
    g.fillStyle = '#05030a'; g.fillRect(x - 2, y - 2, 140, 196);
    g.fillStyle = '#eef3f8'; g.fillRect(x, y, 136, 192);
    g.fillStyle = '#1d4fb8'; g.fillRect(x, y, 136, 22);
    D.text(g, 'DILLI HERO', x + 68, y + 4, '#ffffff', { align: 'center', bold: true, scale: 2 });
    g.fillStyle = '#9aa6b8'; g.fillRect(x + 10, y + 26, 116, 140);
    if (A && A.portraitReady) { g.imageSmoothingEnabled = false; g.drawImage(A.portrait, x + 12, y + 28); }      // 112 x 138, pixel for pixel
    else g.drawImage(RG.hero.R.idle[0], x + 44, y + 60);
    D.text(g, 'DAVE', x + 68, y + 170, '#1a2440', { align: 'center', bold: true, scale: 2 });
    g.fillStyle = '#ff9933'; g.fillRect(x, y + 186, 136, 2); g.fillStyle = '#ffffff'; g.fillRect(x, y + 188, 136, 2); g.fillStyle = '#138808'; g.fillRect(x, y + 190, 136, 2);
    var gx = ((t * 5) % 520) - 80;
    if (gx > -20 && gx < 160) { g.fillStyle = 'rgba(255,255,255,0.18)'; for (var i = 0; i < 192; i++) { var xx = gx + Math.floor(i * 0.3); if (xx >= 0 && xx < 136) g.fillRect(x + xx, y + i, 6, 1); } }
  };
  R.drawTitle = function (g, Tt, A, have) { menu(g, function () {
    g.drawImage(R.titleBackdrop(), 0, 0);
    R.drawLogo(g, 12);
    D.text(g, 'IN  KULHAD KI KHOJ', 320, 100, '#ffe9c0', { align: 'center', shadow: '#000000', scale: 2 });
    R.drawHeroCard(g, 34, 124, Tt.t, A);
    var items = Tt.menu, mx = 438, ph = 22 + items.length * 26;
    if (Tt.touch) {
      // on a touch screen each choice is a button a thumb can hit: 38 rows apart, the whole row takes the tap
      var tp = rowPitch(), ty0 = tp > 38 ? 116 : 124;
      items.forEach(function (it, i) { it.rect = tapRow(g, it.label, 264, ty0 + i * tp, 348, tp, i === Tt.sel, Tt.t); });
    } else {
      g.fillStyle = 'rgba(8,5,16,0.8)'; g.fillRect(260, 128, 356, ph);
      g.fillStyle = '#ff9933'; g.fillRect(260, 128, 356, 2); g.fillStyle = '#138808'; g.fillRect(260, 128 + ph - 2, 356, 2);
      items.forEach(function (it, i) {
        var y = 142 + i * 26, sel = i === Tt.sel, col = sel ? ((Math.floor(Tt.t / 8) % 2) ? D.GRAD.gold : '#ffffff') : '#c8b8e0';
        var w = D.textW(it.label, { bold: true, scale: 2 });
        if (sel) { D.text(g, '}', mx - w / 2 - 22, y, '#ff9933', { scale: 2 }); D.text(g, '{', mx + w / 2 + 10, y, '#ff9933', { scale: 2 }); }
        D.text(g, it.label, mx, y, col, { align: 'center', bold: true, scale: 2 });
        it.rect = [264 + R.ox, y - 6 + R.oy, 348, 26];
      });
      D.text(g, 'ARROWS + ENTER', mx, 140 + ph, '#e8d8ff', { align: 'center', shadow: '#000000', scale: 2 });
    }
    var dx = ((Tt.t * 1.6) % (VW + 120)) - 60 - R.ox, H = RG.hero.R;
    g.drawImage(H.run[Math.floor(Tt.t / 5) % 8], Math.round(dx), 290);
    D.text(g, 'TRIBUTE TO THE 1991 DOS CLASSIC', 320, 344, '#ffd9b0', { align: 'center', shadow: '#2a0a10', scale: 1 });
    var vt = 'V' + R.VERSION; D.text(g, vt, 634 - D.textW(vt, { scale: 1 }), 348, '#9a8eb4', { shadow: '#000000', scale: 1 });      // which build this is: readable off a recording
    // what the record holds, once it holds anything
    if (have && (have.stars || have.cards)) D.text(g, 'STARS ' + have.stars + '/' + have.max + '  KULHADS ' + have.kulhads + '/' + have.levels + '  CARDS ' + have.cards + '/' + R.CARDS.length, 6, 348, '#c8b8e0', { shadow: '#000000', scale: 1 });
  }); };
  // A menu choice drawn as a button, for touch screens. Returns the area that takes the tap, in canvas coordinates.
  // How far apart the choices sit: 38 game px, or more where that would come out under 44 px on the screen.
  function rowPitch() { return R.wide ? Math.max(38, Math.min(44, Math.ceil(44 / R.cssk))) : 38; }
  function tapRow(g, label, x, y, w, pitch, sel, t) {
    var h = pitch - 4;
    g.fillStyle = sel ? 'rgba(46,26,10,0.9)' : 'rgba(8,5,16,0.84)'; g.fillRect(x, y, w, h);
    g.fillStyle = sel ? '#ff9933' : '#4a3d66'; g.fillRect(x, y, w, 2); g.fillRect(x, y + h - 2, w, 2); g.fillRect(x, y, 2, h); g.fillRect(x + w - 2, y, 2, h);
    D.text(g, label, x + w / 2, y + Math.floor((h - 14) / 2), sel ? ((Math.floor(t / 8) % 2) ? D.GRAD.gold : '#ffffff') : '#e0d4f2', { align: 'center', bold: true, scale: 2 });
    return [x + R.ox, y - 2 + R.oy, w, pitch];
  }
  function panel(g, title) {
    g.drawImage(R.titleBackdrop(), 0, 0);
    g.fillStyle = 'rgba(8,5,16,0.84)'; g.fillRect(20, 14, 600, 332);
    g.fillStyle = '#ff9933'; g.fillRect(20, 14, 600, 3); g.fillStyle = '#138808'; g.fillRect(20, 343, 600, 3);
    D.text(g, title, 320, 28, D.GRAD.gold, { align: 'center', bold: true, scale: 2 });
  }
  R.STORY = [
    'DIWALI WEEK IN DELHI. THE AQI HITS 999.',
    'OUT OF THE HAZE RISES THE SMOG RAKSHAS.',
    'HIS SMOG TURNS THE CITY\'S SHADOWS INTO',
    'ZOMBIES, BHOOTS AND WORSE, AND HE HIDES',
    'DILLI\'S GOLDEN KULHADS IN THE MESS.',
    '',
    'DAVE IS HOME FOR THE HOLIDAYS. ARMED',
    'WITH A HOLI PICHKARI THAT SQUIRTS THE',
    'SMOG RIGHT OUT OF THEM, HE GOES IN -',
    'HAVELI BY HAVELI, ROOFTOP BY ROOFTOP.',
    '',
    'REACH THE EXIT DOOR ON EVERY LEVEL.',
    'DILLI IS COUNTING ON YOU, DAVE!'
  ];
  R.drawStory = function (g) { menu(g, function () {
    panel(g, 'THE STORY SO FAR');
    R.STORY.forEach(function (l, i) { D.text(g, l, 56, 58 + i * 21, i >= 11 ? D.GRAD.saffron : '#e6dcf5', { scale: 2 }); });
  }); };
  // On a touch screen How to Play is two pages at double size: the controls and rules, then the goods and the enemies.
  R.HELP_TOUCH = ['PAD: RUN. PUSH IT UP OR DOWN TO AIM.', 'JUMP: HOLD IT TO JUMP HIGHER.', 'FIRE: SQUIRT. THE TANK HOLDS 8.', 'STAND STILL TO REFILL. TAPS FILL IT AT ONCE.',
    'AT A DOOR, TAP ENTER.', '! ON AN ENEMY: IT IS ABOUT TO ATTACK.', 'LIT DIYAS AND CHAI STALLS: CHECKPOINTS.', 'SQUIRT MATKAS FOR LOOT.', 'DOWN + JUMP DROPS THROUGH A BEAM.', 'HOLD DOWN ON BOARDS TO TAKE THE STAIRS.'];
  function helpTouch(g, Tt) {
    var I = T.items, EN = RG.enemies, f = Math.floor(Tt.t / 10) % 4;
    if (!Tt.sub) {
      panel(g, 'HOW TO PLAY  1/2');
      R.HELP_TOUCH.forEach(function (l, i) { D.text(g, l, 52, 54 + i * 25, i > 4 ? '#ffe08a' : '#bfe6ff', { scale: 2 }); });
      D.text(g, 'TAP FOR MORE', 320, 314, Math.floor(Tt.t / 24) % 2 ? '#ffffff' : D.GRAD.gold, { align: 'center', bold: true, scale: 2 });
      return;
    }
    panel(g, 'HOW TO PLAY  2/2');
    [[I.golgappa, 'GOL GAPPA 50'], [I.token, 'TOKEN 100: MONEY'], [I.jalebi, 'JALEBI 150'], [I.samosa, 'SAMOSA 200'], [I.kulfi, 'KULFI 300'], [I.mithai, 'MITHAI 500'], [I.kulhad[Math.floor(Tt.t / 8) % 5], 'GOLDEN KULHAD 1000']]
      .forEach(function (r, i) { var x = 44 + (i % 2) * 286, y = 48 + Math.floor(i / 2) * 25; g.drawImage(r[0], x, y); D.text(g, r[1], x + 32, y + 5, i === 6 ? D.GRAD.gold : '#ffffff', { scale: 2 }); });
    D.text(g, 'NO HITS: JOSH, UP TO X5', 330, 128, '#ffb030', { scale: 2 });
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(36, 150, 568, 1);
    D.text(g, 'SQUIRTS TO BEAT EACH ONE', 320, 156, '#c8b8e0', { align: 'center', scale: 2 });
    [[EN.zombie.R[f], 'ZOMBIE x2'], [EN.chappal.R[f], 'CHAPPAL x2'], [EN.bandar.R[f], 'BANDAR x3'], [EN.bhoot.R[f], 'BHOOT x1'], [EN.makdi.R[f], 'MAKDI x1'], [EN.jhaag.R[f], 'JHAAG x1'], [EN.smogcloud.R[f], 'SMOG x3: SETTLES']]
      .forEach(function (r, i) {
        var row = i < 4 ? 0 : 1, cx = row ? [160, 304, 482][i - 4] : 107 + i * 142, base = 234 + row * 84, spr = r[0];      // (the last name is a long one: until pass 10 it ran into the one before it)
        g.drawImage(spr, Math.round(cx - spr.width / 2), base - spr.height);
        D.text(g, r[1], cx, base + 4, i === 6 ? D.GRAD.saffron : '#ffb8a0', { align: 'center', scale: 2 });
      });
  }
  R.drawHelp = function (g, Tt) { menu(g, function () {
    if (Tt.touch) { helpTouch(g, Tt); return; }
    panel(g, 'HOW TO PLAY');
    var I = T.items, EN = RG.enemies, f = Math.floor(Tt.t / 10) % 4;
    var rows = [[I.golgappa, 'GOL GAPPA 50'], [I.token, 'TOKEN 100: MONEY'], [I.jalebi, 'JALEBI 150'], [I.samosa, 'SAMOSA 200'], [I.kulfi, 'KULFI 300'], [I.mithai, 'MITHAI 500'], [I.kulhad[Math.floor(Tt.t / 8) % 5], 'GOLDEN KULHAD 1000']];
    rows.forEach(function (r, i) { var x = 40 + (i % 2) * 150, y = 48 + Math.floor(i / 2) * 27; g.drawImage(r[0], x, y); D.text(g, r[1], x + 28, y + 8, i === 6 ? D.GRAD.gold : '#ffffff'); });
    g.drawImage(RG.hero.R.shoot[1], 352, 52);
    ['8 SHOTS. STOP, OR FIND A TAP.', 'HOLD UP/DOWN TO AIM.', 'HOLD JUMP = JUMP HIGHER.', 'UP AT A DOOR = GO IN.', '! = AN ATTACK IS COMING. MOVE!', 'DIYA, CHAI STALL = CHECKPOINT.', 'SQUIRT MATKAS FOR LOOT.', 'NO HITS = JOSH. SNACKS PAY UP TO X5.'].forEach(function (l, i) { D.text(g, l, 404, 50 + i * 13, i > 3 ? '#ffe08a' : '#bfe6ff'); });
    g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(36, 158, 568, 1);
    var ens = [[EN.zombie.R[f], 'ZOMBIE', '2 HITS'], [EN.chappal.R[f], 'CHAPPAL', '2 HITS'], [EN.bandar.R[f], 'BANDAR', '3 HITS'], [EN.bhoot.R[f], 'BHOOT', '1 HIT'],
      [EN.makdi.R[f], 'MAKDI', '1 HIT'], [EN.jhaag.R[f], 'JHAAG', '1 HIT'], [EN.smogcloud.R[f], 'SMOG', '3: SETTLES']];
    ens.forEach(function (r, i) {
      var cx = 64 + i * 85, spr = r[0];
      g.drawImage(spr, Math.round(cx - spr.width / 2), 224 - spr.height);
      D.text(g, r[1], cx, 230, '#ffb8a0', { align: 'center' }); D.text(g, r[2], cx, 242, i === 6 ? D.GRAD.saffron : '#8f84a8', { align: 'center' });
    });
    D.text(g, '{ } MOVE   ^ | AIM   ^ DOOR', 320, 266, '#c8b8e0', { align: 'center', scale: 2 });
    D.text(g, 'SPACE/Z JUMP   X/C FIRE', 320, 292, '#c8b8e0', { align: 'center', scale: 2 });
    D.text(g, 'DOWN+JUMP: THRU A BEAM   HOLD DOWN: THRU BOARDS, TO THE STAIRS   P PAUSE   M SOUND', 320, 320, '#8f84a8', { align: 'center', scale: 1 });
  }); };
  // The score tables: one for each way to play, since each multiplies the score differently (SCO-7). The three names
  // across the top are tabs: left and right, or a tap, turn to another.
  R.drawScores = function (g, Tt, tables, hiIdx) { menu(g, function () {
    panel(g, 'DILLI KE DIGGAJ');
    var tab = Tt.tab === 0 || Tt.tab === 2 ? Tt.tab : 1, scores = tables[tab] || [];
    Tt.tabs = [];
    E.MODES.forEach(function (m, i) {
      var w = 176, x = 46 + i * 186, y = 50, sel = i === tab, lab = m.name + ' X' + m.mult;
      g.fillStyle = sel ? 'rgba(46,26,10,0.92)' : 'rgba(8,5,16,0.6)'; g.fillRect(x, y, w, 22);
      g.fillStyle = sel ? '#ff9933' : '#4a3d66'; g.fillRect(x, y + 20, w, 2); if (sel) { g.fillRect(x, y, w, 2); g.fillRect(x, y, 2, 22); g.fillRect(x + w - 2, y, 2, 22); }
      D.text(g, lab, x + w / 2, y + 7, sel ? '#ffe9c0' : '#a89cc0', { align: 'center', bold: sel, scale: 1 });
      Tt.tabs[i] = [x + R.ox, y - 8 + R.oy, w, 38];
    });
    scores.forEach(function (sc, i) {
      var y = 82 + i * 24, hi = i === hiIdx && tab === Tt.hiTab && (Math.floor(Tt.t / 6) % 2), col = hi ? D.GRAD.gold : (i < 3 ? '#ffe9c0' : '#d8cce8');
      D.text(g, (i + 1 < 10 ? ' ' : '') + (i + 1) + '.', 150, y, col, { scale: 2 });
      D.text(g, sc.name, 210, y, col, { bold: true, scale: 2 });
      D.text(g, ('      ' + sc.score).slice(-6), 300, y, col, { bold: true, scale: 2 });
      D.text(g, sc.level + (sc.level === 1 ? ' STATION' : ' STATIONS'), 420, y + 4, '#8f84a8', { scale: 1 });
    });
    D.text(g, Tt.touch ? 'TAP A NAME ABOVE FOR ITS TABLE' : '{ } THE OTHER TABLES', 320, 330, '#8f84a8', { align: 'center', scale: 1 });
  }); };
  // Game Over offers the level again at once; initials are only asked for on quitting. At a boss it also offers the
  // level AARAAM SE, and there is always the way back to the map (pass 10).
  R.drawGameOver = function (g, O, G, t) { menu(g, function () {
    var pp = R.touch ? rowPitch() : 28, n = O.menu.length, hh = 120 + n * pp, top = Math.max(8, Math.min(86, Math.round((360 - hh) / 2)));
    g.fillStyle = 'rgba(5,3,10,0.86)'; g.fillRect(-R.ox, top, VW, hh + 6);
    D.text(g, 'GAME OVER', 320, top + 14, D.GRAD.saffron, { align: 'center', bold: true, scale: 6, outline: '#000000' });
    D.text(g, 'KOI BAAT NAHI!  SCORE ' + G.score, 320, top + 70, '#ffffff', { align: 'center', scale: 2 });
    O.menu.forEach(function (it, i) {
      var y = top + 98 + i * pp, sel = i === O.sel;
      if (R.touch) { it.rect = tapRow(g, it.label, 130, y, 380, pp, sel, t || 0); return; }
      D.text(g, it.label, 320, y + 6, sel ? D.GRAD.gold : '#d8cce8', { align: 'center', bold: true, scale: 2 });
      if (sel) D.text(g, '}', 320 - D.textW(it.label, { bold: true, scale: 2 }) / 2 - 22, y + 6, '#ff9933', { scale: 2 });
      it.rect = [130 + R.ox, y - 1 + R.oy, 380, pp];
    });
    var note = O.menu[O.sel] && O.menu[O.sel].note;
    if (note) D.text(g, note, 320, top + 100 + n * pp, '#9fe0b0', { align: 'center', scale: R.TXT });
    R.overLaid = { top: top, bottom: top + hh + 6, note: note ? [320 - D.textW(note, { scale: R.TXT }) / 2, top + 100 + n * pp, D.textW(note, { scale: R.TXT }), 7 * R.TXT] : null };
  }, true); };
  // How tough? Three ways to play, chosen at PLAY: how many hits a life takes, and what the points are multiplied by.
  R.PICK = ['TAKE IT EASY. 3 HITS A LIFE', 'STREET SMART. 2 HITS A LIFE', 'ONE HIT AND YOU ARE OUT'];
  R.pickX = function (m) { return 'POINTS X' + m.mult; };
  R.drawPick = function (g, Pk, touch) { menu(g, function () {
    panel(g, 'HOW TOUGH?'); var laid = [];
    E.MODES.forEach(function (m, i) {
      var y = 56 + i * 78, sel = i === Pk.sel, x = 60, w = 520, h = 70;
      g.fillStyle = sel ? 'rgba(46,26,10,0.92)' : 'rgba(8,5,16,0.7)'; g.fillRect(x, y, w, h);
      g.fillStyle = sel ? '#ff9933' : '#4a3d66'; g.fillRect(x, y, w, 2); g.fillRect(x, y + h - 2, w, 2); g.fillRect(x, y, 2, h); g.fillRect(x + w - 2, y, 2, h);
      D.text(g, m.name, x + 20, y + 14, sel ? ((Math.floor(Pk.t / 8) % 2) ? D.GRAD.gold : '#ffffff') : '#e0d4f2', { bold: true, scale: 2 });
      for (var k = 0; k < m.hits; k++) { g.save(); g.translate(x + w - 26 - (m.hits - 1 - k) * 26, y + 12); g.scale(2, 2); heart(g, 0, 0, true, false); g.restore(); }
      D.text(g, R.PICK[i], x + 20, y + 42, sel ? '#ffe9c0' : '#a89cc0', { scale: 2 });
      var px = R.pickX(m), pw = D.textW(px, { scale: 2 });
      D.text(g, px, x + w - 18, y + 42, sel ? '#ffd23f' : '#a89cc0', { align: 'right', scale: 2 });
      laid.push({ says: px, gap: (x + w - 18 - pw) - (x + 20 + D.textW(R.PICK[i], { scale: 2 })) });
      Pk.rects[i] = [x + R.ox, y - 4 + R.oy, w, 78];
    });
    R.pickLaid = laid;
    g.fillStyle = 'rgba(8,5,16,0.7)'; g.fillRect(60, 296, 110, 34); g.fillStyle = '#4a3d66'; g.fillRect(60, 296, 110, 2); g.fillRect(60, 328, 110, 2); g.fillRect(60, 296, 2, 34); g.fillRect(168, 296, 2, 34);
    D.text(g, '{ BACK', 115, 306, '#c8b8e0', { align: 'center', scale: 2 });
    Pk.back = [60 + R.ox, 292 + R.oy, 110, 42];
    D.text(g, touch ? 'TAP ONE' : '^ | THEN ENTER', 580, 306, '#8f84a8', { align: 'right', scale: 2 });
  }); };
  R.drawNameEntry = function (g, N) { menu(g, function () {
    panel(g, 'NAYA DILLI KA DIGGAJ!');
    D.text(g, 'YOUR SCORE: ' + N.score, 320, 70, '#ffffff', { align: 'center', scale: 2 });
    D.text(g, 'ENTER YOUR INITIALS', 320, 100, '#b8a8d0', { align: 'center', scale: 2 });
    for (var i = 0; i < 3; i++) {
      var x = 320 - 84 + i * 60, sel = i === N.pos;
      g.fillStyle = sel ? '#2a1f3a' : '#15101f'; g.fillRect(x - 6, 134, 48, 56);
      if (sel) { g.fillStyle = '#ff9933'; g.fillRect(x - 6, 190, 48, 4); D.text(g, '^', x + 12, 118, '#8f84a8', { scale: 2 }); D.text(g, '|', x + 12, 198, '#8f84a8', { scale: 2 }); }
      D.text(g, N.name[i], x + 4, 142, sel ? D.GRAD.gold : '#ffffff', { bold: true, scale: 5 });
    }
    D.text(g, N.touch ? 'PAD: ^| LETTER  {} MOVE' : 'ARROWS: ^| LETTER  {} MOVE', 320, 240, '#c8b8e0', { align: 'center', scale: 2 });
    D.text(g, N.touch ? 'OK TO SAVE' : 'ENTER TO SAVE', 320, 266, '#c8b8e0', { align: 'center', scale: 2 });
  }); };
  R.drawPause = function (g, P, t) { menu(g, function () {
    // The panel stays under the HUD's strip and inside the picture. With six rows at a finger's height it is taller
    // than a phone's picture allows, so the space under the title gives way first (pass 10 added BACK TO THE MAP).
    var n = P.menu.length, big = R.touch, pp = rowPitch(), head = 58, h = big ? head + 12 + n * pp : 86 + n * 28;
    var lo = 26 - R.oy, hi = R.VH - R.oy - 2;
    if (big && h > hi - lo) { head = Math.max(46, head - (h - (hi - lo))); h = head + 12 + n * pp; }
    var top = Math.max(lo, Math.min(hi - h, Math.round(185 - h / 2)));
    g.fillStyle = 'rgba(5,3,10,0.86)'; g.fillRect(150, top, 340, h);
    g.fillStyle = '#ff9933'; g.fillRect(150, top, 340, 3); g.fillStyle = '#138808'; g.fillRect(150, top + h - 3, 340, 3);
    D.text(g, P.title || 'PAUSED', 320, top + 16, D.GRAD.gold, { align: 'center', bold: true, scale: 4 });
    R.pauseLaid = { top: top, bottom: top + h, rows: n, strip: 24 - R.oy, floor: R.VH - R.oy };
    if (big) { P.menu.forEach(function (it, i) { it.rect = tapRow(g, it.label, 162, top + head + i * pp, 316, pp, i === P.sel, t || 0); }); return; }
    P.menu.forEach(function (it, i) {
      var y = top + 68 + i * 28, sel = i === P.sel;
      D.text(g, it.label, 320, y, sel ? D.GRAD.gold : '#d8cce8', { align: 'center', bold: true, scale: 2 });
      if (sel) D.text(g, '}', 320 - D.textW(it.label, { bold: true, scale: 2 }) / 2 - 22, y, '#ff9933', { scale: 2 });
      it.rect = [154 + R.ox, y - 7 + R.oy, 332, 28];
    });
  }, true); };
  R.ui = { menu: menu, panel: panel, tapRow: tapRow, rowPitch: rowPitch, wideBackdrop: wideBackdrop };      // for screens.js
  R.drawVictory = function (g, V, G, A) { menu(g, function () {
    var t = V.t, k = Math.min(1, t / 120);
    g.save(); g.translate(-R.ox, -R.oy); sky(g, VW, R.VH, [[0, D.mix('#3a2a4a', '#1a6fd8', k)], [0.6, D.mix('#6a4a5a', '#7fc4ff', k)], [1, D.mix('#8a6a5a', '#d8f0ff', k)]]); g.restore();
    RG.ell(g, 584, 150, 26, 26, D.mix('#c08a5a', '#fff3a0', k));
    var ix = 400, ib = 320;
    g.fillStyle = '#c99a6a'; g.fillRect(ix - 68, ib - 160, 136, 160); g.fillStyle = '#8a5a3a'; g.fillRect(ix - 28, ib - 112, 56, 112); RG.ell(g, ix, ib - 112, 28, 28, '#8a5a3a');
    g.fillStyle = '#d8aa7a'; g.fillRect(ix - 76, ib - 176, 152, 18); g.fillRect(ix - 54, ib - 196, 108, 20); g.fillRect(ix - 36, ib - 210, 72, 14); RG.ell(g, ix, ib - 214, 24, 10, '#d8aa7a');
    D.text(g, 'INDIA', ix, ib - 150, '#7a4a2a', { align: 'center', scale: 2 });
    g.fillStyle = '#3a8a3a'; g.fillRect(-R.ox, 320, VW, 40 + R.oy); g.fillStyle = '#c87a5a'; g.fillRect(320, 320, 160, 40 + R.oy);
    g.drawImage(RG.hero.R.idle[Math.floor(t / 40) % 2], 378, 258);
    for (var i = 0; i < V.kulhads; i++) g.drawImage(T.items.kulhad[(Math.floor(t / 8) + i) % 5], 300 + i * 30, 330);
    if (t > 60) R.drawHeroCard(g, 28, 120, t, A);
    if (t > 40) {
      D.text(g, 'SHUKRIYA, DAVE!', 320, 14, D.GRAD.gold, { align: 'center', bold: true, scale: 4, outline: '#1a0a06' });
      // every golden kulhad found: there is chai to come (the scene after this one). Otherwise, how many are still out there.
      D.text(g, V.kulhads >= V.of ? 'THE SMOG HAS LIFTED. CHAI FOR EVERYONE!' : 'THE SMOG HAS LIFTED OVER DILLI!', 320, 56, '#ffffff', { align: 'center', shadow: '#1a2a4a', scale: 2 });
    }
    if (t > 90) D.text(g, 'FINAL SCORE ' + V.score + '   KULHADS ' + V.kulhads + '/' + V.of, 320, 82, D.GRAD.saffron, { align: 'center', bold: true, shadow: '#1a2a4a', scale: 2 });
    if (t > 120 && V.kulhads < V.of) D.text(g, 'FIND ALL ' + V.of + ' AND THERE IS CHAI ON THE LAWNS', 320, 103, '#fff3c4', { align: 'center', shadow: '#1a2a4a', scale: 1 });
    if (t > 150) D.text(g, V.touch ? 'TAP TO CONTINUE' : 'PRESS ENTER', 320, V.kulhads < V.of ? 118 : 108, (Math.floor(t / 10) % 2) ? '#ffffff' : '#ffe080', { align: 'center', shadow: '#1a2a4a', scale: 2 });
  }, true); };
})(DDD);
