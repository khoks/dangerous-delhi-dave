// The phone screen (pass 8). On a phone held sideways, at the size in the recording (883 by 360 at 3 device pixels):
// the HUD's labels, hearts and drops are big enough to read; nothing in the strip overlaps, even with every life and
// every label showing; the last life is a steady head on a red pulse; a reward has its own toast that a boss's name
// cannot overwrite; the level's name plate stays in the top third; the buttons are dark discs with thick rings; and
// neither Dave nor a door, tub, tap, checkpoint or trunk he stands at is ever under the pad or a button. A door that is
// under one all the same (on another floor, off to one side) has a small plate by that control: its number and an arrow.
// A smaller phone and a phone held upright get the same large strip, shedding labels where it is too narrow.
// On a desktop the strip is drawn exactly as Version 15 drew it, but for the wallet that pass 10 put in it. Last, the
// pacing of frames and its meter.
const H = require('./harness'), REACH = require('./reach'), RUN = require('./runner');
const PHONE = { viewport: { width: 883, height: 360 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true };
const SMALL = { viewport: { width: 667, height: 375 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };
const TALL = { viewport: { width: 915, height: 412 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true };
const UPRIGHT = { viewport: { width: 412, height: 915 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true };
const DESK = { viewport: { width: 1000, height: 620 }, deviceScaleFactor: 1 };
// A game pixel on the phone of the recording: 3 device pixels, on a 6.7-inch screen 1,344 by 2,992.
const MM = 6.7 * 25.4 * (1344 / Math.sqrt(1344 * 1344 + 2992 * 2992)) / 1344 * 3;

// ---- in the page: the HUD strip, measured off the canvas
const HUDSTATE = (opt) => {
  const T = window.T, D = window.DDD, R = D.R2; opt = opt || {};
  T.seed(1); const G = T.play(opt.level == null ? 1 : opt.level, opt.mode == null ? 1 : opt.mode); T.dbg.layout(); T.step(2, {});
  const d = G.dave; d.ammo = opt.ammo == null ? 5 : opt.ammo; d.hp = opt.hp == null ? 1 : opt.hp; G.lives = opt.lives == null ? 3 : opt.lives; G.gotKulhad = !!opt.kulhad; G.score = G.shown = 14050; G.banner = 0;
  if (opt.muted != null) D.AUDIO.muted = !!opt.muted;
  T.dbg.draw();
  const c = document.getElementById('screen'), g = c.getContext('2d'), W = c.width, px = g.getImageData(0, 0, W, 24).data;
  const at = (x, y) => { const i = (y * W + x) * 4; return [px[i], px[i + 1], px[i + 2]]; };
  const box = (test, x0, x1) => { let a = 1e9, b = -1, l = 1e9, r = -1, n = 0; for (let y = 0; y < 22; y++) for (let x = x0 == null ? 0 : x0; x < (x1 == null ? W : x1); x++) if (test(at(x, y), x, y)) { n++; a = Math.min(a, y); b = Math.max(b, y); l = Math.min(l, x); r = Math.max(r, x); } return n ? { h: b - a + 1, w: r - l + 1, x0: l, y0: a, n } : { h: 0, w: 0, n: 0 }; };
  const is = (r, g2, b) => (p) => p[0] === r && p[1] === g2 && p[2] === b;
  const L = R.hudLaid || {}, bgAt = (y) => at(2, y), ink = (p, x, y) => { const q = bgAt(y); return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) > 24; };
  let hash = 0; for (let i = 0; i < px.length; i++) hash = (hash * 31 + px[i]) >>> 0;
  // the strip again without the columns in opt.mask: the same checksum on a build that differs only there
  let hashM = 0; if (opt.mask) for (let i = 0; i < px.length; i++) { const x = (i >> 2) % W; if (x >= opt.mask[0] && x < opt.mask[1]) continue; hashM = (hashM * 31 + px[i]) >>> 0; }
  return { W, laid: L, heart: box(is(255, 74, 90)), drop: L.tx ? box(ink, L.tx, L.tankEnd) : { h: 0 }, label: L.label ? box(ink, L.labelX, L.tx - 2) : { h: 0 }, level: L.level ? box(ink, L.lvX != null ? L.lvX : L.lx + 4, L.lvEnd) : { h: 0 },
    pads: T.dbg.view().pads, hash, hashM, big: R.hudBig ? R.hudBig() : false, said: T.dbg.said() };      // (Version 15, read for comparison, has neither hudLaid nor hudBig)
};

module.exports = {
  name: 'the phone screen',
  async run() {
    const res = [], ok = (name, cond, info) => res.push({ name, ok: !!cond, info: info == null ? '' : String(info) });
    const mm = (px) => (px * MM).toFixed(1) + ' mm';

    // ================= the phone of the recording
    let h = await H.open('dist/published.html', { context: PHONE }), p = h.page;
    let m = await p.evaluate(HUDSTATE, {});
    ok('HUD: on the phone the strip is in its large form', m.big && m.laid.big, 'picture ' + m.W + ' game pixels wide');
    ok('HUD: labels are 14 game pixels tall, about 2 mm (they were 7)', m.label.h === 14 && m.level.h === 14 && m.label.h * MM >= 2, 'PICHKARI ' + m.label.h + ' px = ' + mm(m.label.h) + ', LEVEL ' + m.level.h + ' px');
    ok('HUD: a heart is 18 by 16 (it was 9 by 8)', m.heart.h === 16 && m.heart.w === 18 && m.heart.h * MM >= 2, m.heart.w + ' by ' + m.heart.h + ' px = ' + mm(m.heart.h) + ' tall');
    ok('HUD: a drop is 20 game pixels tall (it was 12)', m.drop.h === 20 && m.drop.h * MM >= 2.9, m.drop.h + ' px = ' + mm(m.drop.h));
    ok('HUD: the lives, hearts and LEVEL end before the kulhad, the word PICHKARI and the tank begin', m.laid.lvEnd <= m.laid.rx && m.laid.label && m.laid.level, 'left group ends at ' + m.laid.lvEnd + ', right group starts at ' + m.laid.rx);
    ok('HUD: the tank stops short of the pause button', m.laid.tankEnd <= m.W - m.pads.padR - 6, 'tank ends at ' + m.laid.tankEnd + ', pause button from ' + (m.W - m.pads.padR + 8));
    // the fullest strip there can be: nine lives, three hearts, the kulhad, MUTE, LEVEL 8
    m = await p.evaluate(HUDSTATE, { lives: 8, mode: 0, hp: 3, kulhad: true, muted: true, level: 7 });
    ok('HUD: with nine lives, three hearts, the kulhad and MUTE nothing overlaps', m.laid.lvEnd <= m.laid.rx && m.laid.label, 'left group ends at ' + m.laid.lvEnd + ', right group starts at ' + m.laid.rx + ', LEVEL shown ' + m.laid.level);
    m = await p.evaluate(HUDSTATE, { ammo: 0, lives: 8, mode: 0, hp: 3, kulhad: true, muted: false });
    ok('HUD: KHAALI! shows when the tank is empty, whatever else is in the strip', m.laid.label && m.laid.lvEnd <= m.laid.rx, 'left ' + m.laid.lvEnd + ', right ' + m.laid.rx);
    await p.evaluate(() => { window.DDD.AUDIO.muted = false; });

    // ---- the last life
    const last = await p.evaluate(() => {
      const T = window.T, D = window.DDD, R = D.R2, RG = D.RIG; T.seed(1); const G = T.play(1, 1); T.dbg.layout(); T.step(2, {}); G.lives = 0; G.banner = 0; G.calm = 99999;
      const ic = RG.heroIcon, ig = ic.getContext('2d').getImageData(0, 0, ic.width, ic.height).data, c = document.getElementById('screen'), g = c.getContext('2d');
      let present = 0, frames = 0; const reds = [];
      for (let t = 0; t < 120; t++) {
        T.step(1, {}); T.dbg.draw(); const hx = R.hudLaid.hx, px = g.getImageData(hx - 4, 0, 30, 24).data; let same = 0, opaque = 0;
        for (let y = 0; y < ic.height; y++) for (let x = 0; x < ic.width; x++) { const a = ig[(y * ic.width + x) * 4 + 3]; if (a < 255) continue; opaque++; const i = ((y + 3) * 30 + x + 4) * 4, j = (y * ic.width + x) * 4; if (px[i] === ig[j] && px[i + 1] === ig[j + 1] && px[i + 2] === ig[j + 2]) same++; }
        frames++; if (same === opaque) present++;
        reds.push(px[(11 * 30 + 1) * 4]);            // a pixel of the plate just left of the head
      }
      return { present, frames, lo: Math.min(...reds), hi: Math.max(...reds), again: Math.abs(reds[10] - reds[70]), said: T.dbg.said() };
    });
    ok('last life: the head is there in every frame (it used to blink off half the time)', last.present === last.frames && last.frames === 120, last.present + ' of ' + last.frames + ' frames');
    ok('last life: red swells and fades behind it once a second', last.hi - last.lo >= 80 && last.again <= 2, 'red ' + last.lo + ' to ' + last.hi + ', the same a second apart (difference ' + last.again + ')');

    // ---- a reward's toast
    const toast = await p.evaluate(() => {
      const T = window.T, D = window.DDD, R = D.R2; T.seed(1); const G = T.play(3, 1); T.dbg.layout(); T.step(2, {}); G.banner = 0; G.calm = 99999;
      const B = G.boss; B.seen = true; B.state = 'float'; B.st = 0;
      G.events.push({ type: 'bossintro', name: B.boss }); G.events.push({ type: 'extralife' }); T.step(1, {});
      const out = { saidWith: T.dbg.said(), first: T.dbg.toasts().map(t => t.text) };
      T.step(20, {}); T.dbg.draw(); out.rect = R.toastRect.slice(); out.boss = R.bossRect ? R.bossRect.slice() : null; out.W = R.VW;
      // a second reward while the first is up: it waits its turn, and both get at least a second
      G.events.push({ type: 'kulhad', pts: 1500 }); T.step(1, {}); out.queue = T.dbg.toasts().map(t => t.text);
      let a = 21, b = 0; while (T.dbg.toasts().length === 2 && a < 400) { T.step(1, {}); a++; }
      out.firstFor = a; while (T.dbg.toasts().length === 1 && b < 400) { T.step(1, {}); b++; if (b === 20) { T.dbg.draw(); out.rect2 = R.toastRect.slice(); } }
      out.secondFor = b; out.after = T.dbg.toasts().length;
      // and a third kind
      G.events.push({ type: 'wavedone', pts: 500 }); T.step(1, {}); out.wave = T.dbg.toasts().map(t => t.text);
      return out;
    });
    const apart = (a, b) => !a || !b || a[0] + a[2] <= b[0] || b[0] + b[2] <= a[0] || a[1] + a[3] <= b[1] || b[1] + b[3] <= a[1];
    ok('toast: an extra life that arrives with the boss\'s name still shows', /MACHHAR/.test(toast.saidWith) && toast.first[0] === 'EXTRA DAVE!', 'caption "' + toast.saidWith + '", toast "' + toast.first[0] + '"');
    ok('toast: it hangs under the strip, at the left, clear of the boss\'s bar', toast.rect[1] >= 24 && toast.rect[1] <= 34 && toast.boss && apart(toast.rect, toast.boss) && apart(toast.rect2, toast.boss), 'toast ' + JSON.stringify(toast.rect) + ', the widest ' + JSON.stringify(toast.rect2) + ', bar ' + JSON.stringify(toast.boss));
    ok('toast: a second reward waits its turn, and each is up for a second or more', toast.queue.length === 2 && toast.queue[1] === 'KULHAD +1500' && toast.firstFor >= 60 && toast.secondFor >= 60 && toast.after === 0, 'first ' + toast.firstFor + ' ticks, second ' + toast.secondFor);
    ok('toast: a wave cleared is told there too', toast.wave[0] === 'ALL CLEAR +500', toast.wave[0]);

    // ---- the level's name plate
    const BANNER = () => {
      const T = window.T, D = window.DDD, R = D.R2, out = [];
      for (let lv = 0; lv < D.LEVELS2.length; lv++) { T.seed(1); const G = T.play(lv, 1); T.dbg.layout(); G.banner = 140; T.step(1, {}); T.dbg.draw(); const b = R.bannerRect, d = G.dave; out.push({ lv: lv + 1, bottom: b[1] + b[3], top: b[1], w: b[2], VH: R.VH, VW: R.VW, head: Math.round(24 + d.y - d.h - G.cam.y) }); }
      return out;
    };
    let bn = await p.evaluate(BANNER);
    ok('banner: on the phone it is in the top third of the picture in all 8 levels', bn.every(b => b.bottom <= b.VH / 3 && b.top >= 24 && b.w <= b.VW - 16), 'lowest edge ' + Math.max(...bn.map(b => b.bottom)) + ' of ' + bn[0].VH + ' px');
    ok('banner: on the phone it ends well above Dave\'s head', bn.every(b => b.bottom <= b.head - 24), 'gap ' + Math.min(...bn.map(b => b.head - b.bottom)) + ' px at the least');

    // ---- the buttons
    const btn = await p.evaluate(() => {
      const T = window.T; T.seed(1); T.play(1, 1); T.dbg.layout(); T.step(2, {});
      const look = (sel) => { const el = document.querySelector(sel), cs = getComputedStyle(el), r = el.getBoundingClientRect(); const a = (cs.backgroundColor.match(/rgba?\(([^)]+)\)/) || [0, ''])[1].split(',').map(Number); return { alpha: a.length > 3 ? a[3] : 1, rgb: a.slice(0, 3), shadow: cs.boxShadow, font: parseFloat(cs.fontSize), color: cs.color, tshadow: cs.textShadow, rect: [r.left, r.top, r.width, r.height].map(v => Math.round(v * 10) / 10), transform: cs.transform }; };
      const out = { jump: look('#tbtns .jump'), fire: look('#tbtns .fire'), pad: look('#dpad') };
      document.querySelector('#tbtns .jump').classList.add('on'); document.querySelector('#tbtns .fire').classList.add('on');
      out.jumpOn = look('#tbtns .jump'); out.fireOn = look('#tbtns .fire');
      document.querySelector('#tbtns .jump').classList.remove('on'); document.querySelector('#tbtns .fire').classList.remove('on');
      return out;
    });
    const ring = (s) => { const mt = /(\d+)px inset/.exec(s) || /inset[^,]*?(\d+)px(?!.*px)/.exec(s); const all = (s.match(/rgba?\([^)]*\)\s+0px\s+0px\s+0px\s+(\d+)px\s+inset/) || []); return all[1] ? +all[1] : (mt ? +mt[1] : 0); };
    const lum = (c) => (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]);
    ok('buttons: JUMP and FIRE are dark discs', btn.jump.alpha >= 0.6 && btn.fire.alpha >= 0.6 && lum(btn.jump.rgb) < 40 && lum(btn.fire.rgb) < 60, 'JUMP ' + btn.jump.rgb.join(',') + ' at ' + btn.jump.alpha + ', FIRE ' + btn.fire.rgb.join(',') + ' at ' + btn.fire.alpha + ' (they were 0.36 and 0.4)');
    ok('buttons: each has a ring 4 px thick (it was 2)', ring(btn.jump.shadow) === 4 && ring(btn.fire.shadow) === 4, 'JUMP ' + ring(btn.jump.shadow) + ' px, FIRE ' + ring(btn.fire.shadow) + ' px');
    ok('buttons: the labels are 15 px with a black edge (they were 11 and 12)', btn.jump.font >= 15 && btn.fire.font >= 15 && btn.jump.tshadow !== 'none' && btn.fire.tshadow !== 'none', 'JUMP ' + btn.jump.font + ' px, FIRE ' + btn.fire.font + ' px');
    ok('buttons: a pressed button fills with its colour and its label turns dark', btn.jumpOn.alpha >= 0.9 && btn.fireOn.alpha >= 0.9 && lum(btn.jumpOn.rgb) > 120 && lum(btn.fireOn.rgb) > 120 && btn.jumpOn.color !== btn.jump.color && btn.fireOn.color !== btn.fire.color, 'JUMP ' + btn.jumpOn.rgb.join(',') + ' at ' + btn.jumpOn.alpha + ', FIRE ' + btn.fireOn.rgb.join(',') + ' at ' + btn.fireOn.alpha);
    ok('buttons: pressing one does not move or resize it', JSON.stringify(btn.jump.rect) === JSON.stringify(btn.jumpOn.rect) && JSON.stringify(btn.fire.rect) === JSON.stringify(btn.fireOn.rect) && btn.jumpOn.transform === 'none' && btn.fireOn.transform === 'none', JSON.stringify(btn.jumpOn.rect));
    ok('buttons: the pad is a dark disc too, with a 3 px ring', btn.pad.shadow.indexOf('3px inset') >= 0 || ring(btn.pad.shadow) === 3, btn.pad.shadow.slice(0, 70));
    await h.close();

    // ================= under the thumbs, at three phone sizes
    const THUMBS = () => {
      const T = window.T, D = window.DDD, E = T.E, R = D.R2, out = { levels: [] };
      const rect = (sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { cx: (r.left + r.right) / 2, cy: (r.top + r.bottom) / 2, r: r.width / 2, x0: r.left, x1: r.right, y0: r.top }; };
      T.seed(1); T.play(0, 1); T.dbg.layout(); T.step(2, {}); T.dbg.draw();      // (drawing is what puts the controls on screen for play)
      const v = T.dbg.view(), g = v.game, C = [['the pad', rect('#dpad')], ['JUMP', rect('#tbtns .jump')], ['FIRE', rect('#tbtns .fire')]];
      out.pads = v.pads; out.game = g; out.radii = C.map(c => Math.round(c[1].r)); out.ctl = C.map(c => c[0] + ' ' + Math.round(c[1].x0) + '-' + Math.round(c[1].x1) + ' from y ' + Math.round(c[1].y0));
      // which control, if any, a screen rectangle lies under (any of 100 points inside it)
      const under = (x0, y0, x1, y1) => { for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) { const x = x0 + (x1 - x0) * (i + 0.5) / 10, y = y0 + (y1 - y0) * (j + 0.5) / 10; for (const [nm, c] of C) if ((x - c.cx) ** 2 + (y - c.cy) ** 2 < c.r * c.r) return nm; } return ''; };
      const scr = (G, x, y, w, hh) => { const sx = g.left + (x - G.cam.x) * g.k, sy = g.top + (24 + y - G.cam.y) * g.k; return under(sx - w / 2 * g.k, sy - hh * g.k, sx + w / 2 * g.k, sy); };
      for (let lv = 0; lv < D.LEVELS2.length; lv++) {
        const G = T.play(lv, 1); T.dbg.layout(); T.step(2, {});
        const L = G.L, d = G.dave, def = D.LEVELS2[lv], TD = D.T2.def, kind = (tx, ty) => { const t = ty >= 0 && ty < L.h && tx >= 0 && tx < L.w ? L.fg[ty][tx] : 0; return t ? TD[t].kind : ''; };
        const stand = (x, y, face, lift, peek) => { d.x = x; d.y = y; d.vx = 0; d.vy = 0; d.onGround = true; d.face = face; d.state = 'play'; G.camLift = lift ? E.CAM.BOSS : 0; E.snapCam(G); if (peek) G.cam.y = Math.max(0, G.cam.y - E.CAM.PEEK); };
        // 1. Dave, on every tile he can stand on, facing each way; in a boss's level also with the view lifted for the boss
        let spots = 0, badDave = [], minX = 1e9, maxX = -1e9;
        for (let ty = 1; ty < L.h - 1; ty++) for (let tx = 0; tx < L.w; tx++) {
          const below = kind(tx, ty + 1); if (!(below === 'solid' || below === 'oneway' || below === 'stairs') || kind(tx, ty) === 'solid' || kind(tx, ty - 1) === 'solid') continue;
          spots++;
          for (const face of [1, -1]) for (const lift of (def.arena ? [0, 1] : [0])) for (const peek of [0, 1]) {
            stand(tx * 32 + 16, (ty + 1) * 32, face, lift, peek);
            const sx = g.left + (d.x - G.cam.x) * g.k; minX = Math.min(minX, sx); maxX = Math.max(maxX, sx);
            const u = scr(G, d.x, d.y, d.w + 6, d.h); if (u && badDave.length < 6) badDave.push('tile ' + tx + ',' + ty + ' under ' + u);
          }
        }
        // 2. everything he stops at: doors, tubs, taps and piaos, checkpoints, trunks and crates
        const things = [];
        L.doors.forEach(o => things.push({ what: o.exit ? 'the EXIT door' : 'door ' + o.id, x: o.x, y: o.y, w: 32, h: 64, ax: o.x }));
        (L.props || []).forEach(q => { if (q.cp || (E.WATER && E.WATER[q.name])) things.push({ what: q.name, x: q.x, y: q.y, w: 32, h: 40, ax: q.x }); });
        // (a tub or a trunk he squirts from a step and a half away, facing it, from either side)
        G.enemies.forEach(e => { if (e.type === 'tub' || e.type === 'chest') { things.push({ what: e.type, x: e.x, y: e.y, w: e.w, h: e.h, ax: e.x - 44, face: [1] }); things.push({ what: e.type, x: e.x, y: e.y, w: e.w, h: e.h, ax: e.x + 44, face: [-1] }); } });
        const badThing = [];
        for (const t of things) for (const face of (t.face || [1, -1])) for (const lift of (def.arena ? [0, 1] : [0])) for (const peek of [0, 1]) {
          stand(t.ax, t.y, face, lift, peek);
          const u = scr(G, t.x, t.y, t.w, t.h); if (u && badThing.length < 6) badThing.push(t.what + ' at tile ' + Math.floor(t.x / 32) + ',' + (Math.round(t.y / 32) - 1) + ' under ' + u);
        }
        // 3. the strip beyond each end of the level is painted, not left black
        const c = document.getElementById('screen'), cg = c.getContext('2d'), black = [];
        for (const end of [0, 1]) {
          const y0 = (L.h - 2) * 32; let fy = y0; for (let ty = 1; ty < L.h - 1; ty++) { const tx = end ? L.w - 1 : 0, b = kind(tx, ty + 1); if ((b === 'solid' || b === 'oneway') && kind(tx, ty) !== 'solid' && kind(tx, ty - 1) !== 'solid') { fy = (ty + 1) * 32; } }
          stand(end ? L.w * 32 - 12 : 12, fy, end ? 1 : -1, 0, 0); G.banner = 0; T.dbg.draw();
          const wide = end ? v.pads.sideR : v.pads.sideL; if (!wide) { black.push(-1); continue; }
          const px = cg.getImageData(end ? c.width - wide + 8 : 0, 26, wide - 8, 160).data; let n = 0, k = 0; for (let i = 0; i < px.length; i += 4) { n++; if (px[i] + px[i + 1] + px[i + 2] === 0) k++; }
          black.push(Math.round(1000 * k / n) / 10);
        }
        out.levels.push({ lv: lv + 1, spots, badDave, things: things.length, badThing, minX: Math.round(minX), maxX: Math.round(maxX), black });
      }
      return out;
    };
    for (const [nm, ctx] of [['the recording\'s phone, 883 by 360', PHONE], ['a small phone, 667 by 375', SMALL], ['a phone full screen, 915 by 412', TALL]]) {
      h = await H.open('dist/published.html', { context: ctx }); const t = await h.page.evaluate(THUMBS); const errs = h.errors.slice(); await h.close();
      const spots = t.levels.reduce((a, l) => a + l.spots, 0), things = t.levels.reduce((a, l) => a + l.things, 0), bd = t.levels.filter(l => l.badDave.length), bt = t.levels.filter(l => l.badThing.length);
      const padEdge = +/the pad \d+-(\d+)/.exec(t.ctl[0])[1], fireEdge = +/FIRE (\d+)-/.exec(t.ctl[2])[1];
      ok('thumbs, ' + nm + ': the pad and the buttons are on screen to be measured', t.radii.every(r => r >= 38), 'radii ' + t.radii.join(', ') + ' px');
      ok('thumbs, ' + nm + ': the view runs past each end of a level by the width of the pad and of the buttons', t.pads.sideL >= (padEdge - t.game.left) / t.game.k - 1 && t.pads.sideR >= (t.game.left + t.game.w * t.game.k - fireEdge) / t.game.k - 1, 'left ' + t.pads.sideL + ', right ' + t.pads.sideR + ' game pixels; ' + t.ctl.join(', '));
      ok('thumbs, ' + nm + ': Dave is never under the pad or a button, on any tile he can stand on', bd.length === 0, bd.length ? 'Level ' + bd[0].lv + ': ' + bd[0].badDave.join('; ') : spots + ' standing tiles in 8 levels, each way, with the view lifted for a boss and peeking up; he stays between x ' + Math.min(...t.levels.map(l => l.minX)) + ' and ' + Math.max(...t.levels.map(l => l.maxX)));
      ok('thumbs, ' + nm + ': no door, tap, checkpoint, tub or trunk is under one when he stands at it or squirts it', bt.length === 0, bt.length ? 'Level ' + bt[0].lv + ': ' + bt[0].badThing.join('; ') : things + ' cases');
      ok('thumbs, ' + nm + ': the strip beyond each end of a level is painted', t.levels.every(l => l.black.every(b => b >= 0 && b < 3)), 'black pixels there, per level, left and right: ' + t.levels.map(l => l.black.join('/')).join(' ') + ' %');
      ok('thumbs, ' + nm + ': no errors on the page', errs.length === 0, errs.join(' | ').slice(0, 200));
    }

    // ================= a door under a thumb gets a plate by that control (the view cannot clear every door: one on
    // another floor, off to one side, can still be underneath)
    const MARKS = () => {
      const T = window.T, D = window.DDD, E = T.E, R = D.R2, out = { levels: [], cases: 0, marked: 0, plates: 0, two: 0, left: 0, wrong: [], bad: [], atDoor: 0 };
      const rect = (sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { cx: (r.left + r.right) / 2, cy: (r.top + r.bottom) / 2, r: r.width / 2, x0: r.left, x1: r.right, y0: r.top, y1: r.bottom }; };
      T.seed(1); T.play(0, 1); T.dbg.layout(); T.step(2, {}); T.dbg.draw();
      const v = T.dbg.view(), g = v.game;
      document.body.classList.add('at-door'); const pill = rect('#tbtns .enter'); document.body.classList.remove('at-door');
      const C = [['the pad', rect('#dpad')], ['JUMP', rect('#tbtns .jump')], ['FIRE', rect('#tbtns .fire')]];
      // 1. the circles the renderer was given, against the controls as the page laid them out
      out.off = Math.max(...C.map((c, i) => { const t = (R.thumbs || [])[i] || { x: -99, y: -99, r: 0 }; return Math.max(Math.abs(g.left + t.x * g.k - c[1].cx), Math.abs(g.top + t.y * g.k - c[1].cy), Math.abs(t.r * g.k - c[1].r)); }));
      out.pillH = pill.y1 - pill.y0;
      const css = (r) => [g.left + r[0] * g.k, g.top + r[1] * g.k, g.left + (r[0] + r[2]) * g.k, g.top + (r[1] + r[3]) * g.k];
      const onCircle = (q, c) => { const nx = Math.max(q[0], Math.min(q[2], c.cx)), ny = Math.max(q[1], Math.min(q[3], c.cy)); return (nx - c.cx) ** 2 + (ny - c.cy) ** 2 < c.r * c.r; };
      const meet = (p, q) => p[0] < q[2] && p[2] > q[0] && p[1] < q[3] && p[3] > q[1];
      // how much of a door the controls hide, point by point on a 1 px grid (the renderer samples every 4 px, from its own circles)
      const share = (G, o) => { const bw = o.grand ? 64 : 32, bh = o.grand ? 110 : 64; let n = 0, k = 0; for (let i = 0.5; i < bw; i++) for (let j = 0.5; j < bh; j++) { n++; const x = g.left + (o.x - bw / 2 + i - Math.round(G.cam.x)) * g.k, y = g.top + (24 + o.y - bh + j - Math.round(G.cam.y)) * g.k; if (C.some(c => (x - c[1].cx) ** 2 + (y - c[1].cy) ** 2 < c[1].r ** 2)) k++; } return k / n; };
      for (let lv = 0; lv < D.LEVELS2.length; lv++) {
        const G = T.play(lv, 1); T.dbg.layout(); T.step(2, {});
        const L = G.L, d = G.dave, def = D.LEVELS2[lv], TD = D.T2.def, kind = (tx, ty) => { const t = ty >= 0 && ty < L.h && tx >= 0 && tx < L.w ? L.fg[ty][tx] : 0; return t ? TD[t].kind : ''; };
        const stand = (x, y, face, lift, peek) => { d.x = x; d.y = y; d.vx = 0; d.vy = 0; d.onGround = true; d.face = face; d.state = 'play'; G.camLift = lift ? E.CAM.BOSS : 0; E.snapCam(G); if (peek) G.cam.y = Math.max(0, G.cam.y - E.CAM.PEEK); };
        let cases = 0, marked = 0;
        for (let ty = 1; ty < L.h - 1; ty++) for (let tx = 0; tx < L.w; tx++) {
          const below = kind(tx, ty + 1); if (!(below === 'solid' || below === 'oneway' || below === 'stairs') || kind(tx, ty) === 'solid' || kind(tx, ty - 1) === 'solid') continue;
          for (const face of [1, -1]) for (const lift of (def.arena ? [0, 1] : [0])) for (const peek of [0, 1]) {
            stand(tx * 32 + 16, (ty + 1) * 32, face, lift, peek); cases++;
            const ms = R.doorMarksFor(G), at = E.usableDoor(G), where = 'Level ' + (lv + 1) + ' tile ' + tx + ',' + ty;
            if (ms.length) marked++; if (ms.length > 1) out.two++; out.plates += ms.length;
            for (const o of L.doors) {
              const sh = share(G, o), m = ms.find(m => m.at[0] === o.x && m.at[1] === o.y), nm = o.exit ? 'EXIT' : 'door ' + o.id;
              if (sh >= 0.3 && !m && out.wrong.length < 4) out.wrong.push(nm + ' ' + Math.round(sh * 100) + '% hidden and no plate, ' + where);
              if (sh <= 0.2 && m && out.wrong.length < 4) out.wrong.push(nm + ' ' + Math.round(sh * 100) + '% hidden and a plate, ' + where);
            }
            const dv = [d.x - 14 - Math.round(G.cam.x), 24 + d.y - d.h - Math.round(G.cam.y), d.x + 14 - Math.round(G.cam.x), 24 + d.y - Math.round(G.cam.y)];
            ms.forEach((m, i) => {
              const q = css(m.rect), r = [m.rect[0], m.rect[1], m.rect[0] + m.rect[2], m.rect[1] + m.rect[3]], no = (why) => { if (out.bad.length < 4) out.bad.push('the plate for ' + m.id + ' ' + why + ', ' + where); };
              if (at && m.at[0] === at.x && m.at[1] === at.y) out.atDoor++;
              if (m.side === 'left') out.left++;
              C.forEach(c => { if (onCircle(q, c[1])) no('is under ' + c[0]); });
              if (at && meet(q, [pill.x0, pill.y0, pill.x1, pill.y1])) no('is under the ENTER button');
              if (r[0] < 0 || r[1] < 24 || r[2] > R.VW || r[3] > R.VH) no('is off the picture');
              if (meet(r, dv)) no('covers Dave');
              for (let j = i + 1; j < ms.length; j++) { const p = ms[j].rect; if (meet(r, [p[0], p[1], p[0] + p[2], p[1] + p[3]])) no('overlaps another'); }
            });
          }
        }
        out.cases += cases; out.marked += marked; out.levels.push(Math.round(1000 * marked / cases) / 10);
      }
      return out;
    };
    for (const [nm, ctx] of [['the recording\'s phone', PHONE], ['a small phone', SMALL], ['a phone full screen', TALL]]) {
      h = await H.open('dist/published.html', { context: ctx }); const t = await h.page.evaluate(MARKS); await h.close();
      ok('door plates, ' + nm + ': the renderer has the pad and the buttons where the page put them', t.off <= 1, 'furthest out ' + t.off.toFixed(2) + ' px');
      ok('door plates, ' + nm + ': every door a quarter or more under a control has one, and no door clear of them does', t.wrong.length === 0 && t.marked > 0, t.wrong.length ? t.wrong.join('; ') : 'a plate in ' + t.marked + ' of ' + t.cases + ' standing cases (' + (100 * t.marked / t.cases).toFixed(1) + '%); by level ' + t.levels.join(' ') + ' %; two at once in ' + t.two);
      ok('door plates, ' + nm + ': a plate is on the picture, clear of the pad, the buttons, the ENTER button, Dave and other plates', t.bad.length === 0 && t.pillH > 20, t.bad.length ? t.bad.join('; ') : t.plates + ' plates checked; beside FIRE, for the ENTER button, in ' + t.left);
      ok('door plates, ' + nm + ': the door Dave is at never has one', t.atDoor === 0, t.atDoor + ' cases');
    }
    // the case in the recording (frame g084): Level 2, Dave on the podium facing right, door 2 on the lawn under JUMP
    h = await H.open('dist/published.html', { context: PHONE });
    const dm = await h.page.evaluate(() => {
      const T = window.T, E = T.E, R = window.DDD.R2, out = {}; T.seed(4); let G = T.play(1, 1); T.dbg.layout(); G.banner = 0; G.calm = 99999;
      const d = T.place(64, 7); d.face = 1; T.step(2, {}); E.snapCam(G); T.dbg.draw();
      const c = document.getElementById('screen'), cg = c.getContext('2d'), m = R.doorMarks[0], J = R.thumbs[1];
      out.m = m; out.n = R.doorMarks.length; out.jump = [J.x, J.y, J.r];
      if (m) { const px = (x, y) => Array.from(cg.getImageData(x, y, 1, 1).data.slice(0, 3)); out.plate = px(m.rect[0] + 1, m.rect[1] + 1); out.line = px(m.rect[0] + 3, m.rect[1] + m.rect[3] - 1); let ink = 0; const im = cg.getImageData(m.rect[0], m.rect[1], m.rect[2], m.rect[3] - 2).data; for (let i = 0; i < im.length; i += 4) if (im[i] + im[i + 1] + im[i + 2] > 420) ink++; out.ink = ink; }
      // paused, the controls are away and so are the plates
      T.step(1, {}, { pause: true }); T.dbg.draw(); out.paused = R.doorMarks.length; out.mode = T.dbg.state ? T.dbg.state().mode : ''; T.step(1, {}, { pause: true }); T.dbg.draw(); out.back = R.doorMarks.length;
      // a door moved under FIRE: its plate goes above FIRE; with Dave at another door, so that the ENTER button is up, to the left of FIRE
      G = T.play(0, 1); T.dbg.layout(); G.banner = 0; G.calm = 99999; const L = G.L, F = R.thumbs[2], pair = L.doors.filter(o => o.pair && !o.shut)[0], other = L.doors.filter(o => o !== pair && o !== pair.pair && !o.exit)[0];
      const dd = G.dave; dd.x = pair.x; dd.y = pair.y; dd.vx = dd.vy = 0; dd.onGround = true; dd.state = 'play'; E.snapCam(G);
      const keep = [other.x, other.y]; other.x = Math.round(G.cam.x) + Math.round(F.x); other.y = Math.round(G.cam.y) + Math.round(F.y) + 32 - 24;
      out.pillUp = !!E.usableDoor(G); out.left = R.doorMarksFor(G).filter(m => m.at[0] === other.x)[0];
      dd.x = pair.x + 60; out.pillDown = !E.usableDoor(G); out.above = R.doorMarksFor(G).filter(m => m.at[0] === other.x)[0]; out.fire = [F.x, F.y, F.r];
      other.x = keep[0]; other.y = keep[1];
      return out;
    });
    await h.close();
    ok('door plates: Level 2\'s door 2 on the lawn, seen from the podium as in the recording, has its plate above JUMP', dm.n === 1 && dm.m.id === '2' && dm.m.under === 'JUMP' && dm.m.side === 'above' && dm.m.rect[1] + dm.m.rect[3] <= dm.jump[1] - dm.jump[2] && dm.m.rect[0] >= dm.jump[0] - dm.jump[2] - 1, dm.m ? Math.round(dm.m.share * 100) + '% of the door is under JUMP; plate at ' + dm.m.rect.join(', ') : 'no plate');
    ok('door plates: the plate is painted: a dark plate, a gold line under it, the number and an arrow in light ink', dm.plate && dm.plate[0] + dm.plate[1] + dm.plate[2] < 120 && dm.line[0] > 230 && dm.line[1] > 190 && dm.line[2] < 90 && dm.ink > 60, 'plate ' + dm.plate + ', line ' + dm.line + ', ' + dm.ink + ' light pixels');
    ok('door plates: with the game paused the controls are away, and so are the plates', dm.paused === 0 && dm.back === 1, 'paused ' + dm.paused + ', back in play ' + dm.back);
    ok('door plates: for FIRE the plate is above the button, or to its left while the ENTER button is up', dm.pillUp && dm.pillDown && dm.left && dm.left.side === 'left' && dm.left.rect[0] + dm.left.rect[2] <= dm.fire[0] - dm.fire[2] && dm.above && dm.above.side === 'above' && dm.above.rect[1] + dm.above.rect[3] <= dm.fire[1] - dm.fire[2], 'left: ' + (dm.left && dm.left.rect.join(', ')) + '; above: ' + (dm.above && dm.above.rect.join(', ')));
    for (const [nm, ctx] of [['on a desktop', DESK], ['with the phone upright', UPRIGHT]]) {
      h = await H.open('dist/published.html', { context: ctx });
      const none = await h.page.evaluate(() => { const T = window.T, R = window.DDD.R2; T.seed(4); const G = T.play(1, 1); T.dbg.layout(); const d = T.place(64, 7); d.face = 1; T.step(2, {}); T.E.snapCam(G); T.dbg.draw(); return { thumbs: R.thumbs ? R.thumbs.length : 0, marks: R.doorMarks.length }; });
      await h.close();
      ok('door plates: none ' + nm + ', where nothing lies over the picture', none.thumbs === 0 && none.marks === 0, JSON.stringify(none));
    }

    // ================= play itself, at the phone's view: the scripted player still gets through every level
    h = await H.open('dist/published.html', { context: PHONE }); await h.page.evaluate(REACH.INSTALL); await h.page.evaluate(RUN.INSTALL);
    const runs = [];
    for (let lv = 0; lv < 8; lv++) runs.push(await h.page.evaluate((lv) => { const T = window.T; T.dbg.layout(); let fin = 0, deaths = 0; for (let s = 1; s <= 3; s++) { const st = T.runLevel(lv, 1, 300 + s * 7, {}); if (st.finished) fin++; deaths += st.deaths; } const G = T.G(); return { fin, deaths, vw: G.vw, padL: G.camPadL, padR: G.camPadR }; }, lv));
    await h.close();
    ok('play at the phone\'s view: the scripted player finishes all 8 levels, 3 runs each on DILLIWALA', runs.every(r => r.fin === 3 && r.vw === 883 && r.padL > 0 && r.padR > 0), 'finished ' + runs.map(r => r.fin).join(' ') + ' of 3; lives lost ' + runs.map(r => r.deaths).join(' ') + '; view ' + runs[0].vw + ' wide, running ' + runs[0].padL + ' and ' + runs[0].padR + ' past the ends');

    // ================= a small phone: the strip sheds labels rather than overlap
    h = await H.open('dist/published.html', { context: SMALL });
    m = await h.page.evaluate(HUDSTATE, { lives: 3, mode: 1, kulhad: true });
    ok('HUD, small phone: the large form, with LEVEL dropped to make room', m.big && !m.laid.level && m.laid.label && m.laid.lvEnd <= m.laid.rx && m.drop.h === 20, 'picture ' + m.W + ' wide: left group ends at ' + m.laid.lvEnd + ', right starts at ' + m.laid.rx);
    m = await h.page.evaluate(HUDSTATE, { lives: 8, mode: 0, hp: 3, kulhad: true });
    ok('HUD, small phone: with nine lives and three hearts the word PICHKARI goes too, and nothing overlaps', m.laid.lvEnd <= m.laid.rx && !m.laid.level, 'left ' + m.laid.lvEnd + ', right ' + m.laid.rx + ', PICHKARI shown ' + m.laid.label);
    await h.close();

    // ================= a phone held upright: the picture is 640 game pixels across, and the large strip still fits
    h = await H.open('dist/published.html', { context: UPRIGHT });
    m = await h.page.evaluate(HUDSTATE, {});
    ok('HUD, phone upright: the large form fits across 640 game pixels', m.big && m.W === 640 && m.laid.label && m.laid.lvEnd <= m.laid.rx && m.drop.h === 20 && m.heart.h === 16, 'left group ends at ' + m.laid.lvEnd + ', right starts at ' + m.laid.rx + ', LEVEL shown ' + m.laid.level);
    m = await h.page.evaluate(HUDSTATE, { lives: 8, mode: 0, hp: 3, kulhad: true, muted: true });
    ok('HUD, phone upright: at its fullest it sheds labels and nothing overlaps', m.laid.lvEnd <= m.laid.rx && m.laid.tankEnd <= m.W - 6, 'left ' + m.laid.lvEnd + ', right ' + m.laid.rx + ', PICHKARI shown ' + m.laid.label + ', LEVEL shown ' + m.laid.level);
    await h.page.evaluate(() => { window.DDD.AUDIO.muted = false; });
    await h.close();

    // ================= a desktop: the strip is as Version 15 drew it
    h = await H.open('dist/dangerous-delhi-dave.html', { context: DESK });
    const now = [await h.page.evaluate(HUDSTATE, {}), await h.page.evaluate(HUDSTATE, { lives: 6, mode: 0, hp: 2, kulhad: true, ammo: 2 }), await h.page.evaluate(HUDSTATE, { ammo: 0, mode: 2, lives: 1 })];
    // Pass 10 put the wallet into the strip, after the hearts, and LEVEL moved right to make room. Everything outside
    // those columns is still compared with Version 15, pixel for pixel.
    const masks = [now[0], now[1]].map(m => [m.laid.lx, m.laid.lvEnd + 2]);
    const nowM = [await h.page.evaluate(HUDSTATE, { mask: masks[0] }), await h.page.evaluate(HUDSTATE, { lives: 6, mode: 0, hp: 2, kulhad: true, ammo: 2, mask: masks[1] })];
    const bnd = await h.page.evaluate(BANNER);
    // pacing and the meter are plain arithmetic: test them here
    const pace = await h.page.evaluate(() => {
      const T = window.T, dbg = T.dbg; let a = 12345; const rnd = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; };
      const run = (hz, n, jit, late) => { const g = []; for (let i = 0; i < n; i++) g.push(1000 / hz + (rnd() * 2 - 1) * jit); (late || []).forEach(([i, ms]) => { g[i] = ms; }); return g; };
      const old = (gaps) => { let acc = 0; const s = []; for (const dt of gaps) { acc += Math.min(250, dt); let n = 0; while (acc >= 1000 / 60 && n < 5) { acc -= 1000 / 60; n++; } if (n >= 5) acc = 0; s.push(n); } return s; };
      const cnt = (s, from) => { const c = {}; s.slice(from || 0).forEach(v => { c[v] = (c[v] || 0) + 1; }); return c; };
      const out = {};
      const g60 = run(60, 1200, 1.5); out.g60 = dbg.pace(g60); out.c60 = cnt(out.g60.steps, 31); out.old60 = cnt(old(g60), 31);
      const gl = run(60, 600, 1.0, [[300, 33.4], [400, 50.2], [500, 100]]); const pl = dbg.pace(gl); out.late = [pl.steps[300], pl.steps[400], pl.steps[500]]; out.lateRest = cnt(pl.steps.filter((v, i) => i > 31 && i !== 300 && i !== 400 && i !== 500));
      const g120 = run(120, 1200, 0.7); out.g120 = dbg.pace(g120); const s120 = out.g120.steps.slice(40); out.alt120 = s120.every((v, i) => i === 0 || v + s120[i - 1] === 1); out.sum120 = s120.reduce((x, y) => x + y, 0); out.n120 = s120.length;
      for (const hz of [90, 144, 75, 57, 63]) { const g = run(hz, hz * 10, 0.5), r = dbg.pace(g); out['hz' + hz] = { div: r.div, steps: r.steps.reduce((x, y) => x + y, 0) }; }
      for (const hz of [58.4, 61.6]) { const g = run(hz, 600, 0.5), r = dbg.pace(g); out['near' + hz] = { div: r.div, c: cnt(r.steps, 31) }; }
      // the meter: late frames are gaps of 29 ms or more in the last ten seconds
      const gm = run(60, 1500, 0.8, [[200, 31], [950, 45], [1000, 29.0], [1400, 70]]); const works = gm.map((v, i) => i === 1400 ? 20 : 2); const M = dbg.meter(gm, works);
      out.meter = { late: M.late, maxGap: Math.round(M.maxGap), work: +M.work.toFixed(2), maxWork: M.maxWork, hz: +M.hz.toFixed(1), div: M.div, bars: M.bars.length };
      // the switch in the pause menu
      T.seed(1); T.play(0, 1); T.step(2, {}); T.step(1, {}, { pause: true }); out.menu = dbg.pauseMenu().map(i => i.label); const k = out.menu.findIndex(l => /FRAME METER/.test(l));
      for (let i = 0; i < k; i++) T.step(1, {}, { menuDown: true }); T.step(1, {}, { confirm: true }); out.menuOn = dbg.pauseMenu().map(i => i.label)[k]; T.step(1, {}, { pause: true });
      window.DDD.R2.meterRect = null; T.G().events.push({ type: 'extralife' }); T.step(12, {}); dbg.draw(); out.meterRect = window.DDD.R2.meterRect; out.toastRect = window.DDD.R2.toastRect; dbg.setMeter(false);
      window.DDD.R2.meterRect = null; dbg.draw(); out.offRect = window.DDD.R2.meterRect;
      return out;
    });
    await h.close();
    h = await H.open('dist/v15.html', { context: DESK });
    const was = [await h.page.evaluate(HUDSTATE, { mask: masks[0] }), await h.page.evaluate(HUDSTATE, { lives: 6, mode: 0, hp: 2, kulhad: true, ammo: 2, mask: masks[1] })];
    await h.close();
    ok('HUD, desktop: the strip keeps its old sizes', !now[0].big && now[0].heart.h === 8 && now[0].drop.h === 12, 'heart ' + now[0].heart.h + ' px, drop ' + now[0].drop.h + ' px');
    ok('HUD, desktop: outside the wallet and the LEVEL label that moved for it, pixel for pixel what Version 15 drew, in two states', nowM[0].hashM > 0 && nowM[0].hashM === was[0].hashM && nowM[1].hashM === was[1].hashM && now[0].laid.tok && now[0].laid.level, 'strip checksums ' + nowM[0].hashM + ' and ' + nowM[1].hashM + ' on both versions, leaving out columns ' + masks[0].join(' to ') + ' and ' + masks[1].join(' to '));
    ok('HUD, desktop: the last life is the one change, a steady head', now[2].laid.lvEnd <= now[2].laid.rx, 'left ' + now[2].laid.lvEnd + ', right ' + now[2].laid.rx);
    ok('banner: on a desktop it is in the top third too, above Dave', bnd.every(b => b.bottom <= b.VH / 3 && b.bottom <= b.head - 24), 'lowest edge ' + Math.max(...bnd.map(b => b.bottom)) + ' of ' + bnd[0].VH + ' px, ' + Math.min(...bnd.map(b => b.head - b.bottom)) + ' px above his head at the least');

    // ---- pacing
    ok('pacing: on a 60 Hz screen with 1.5 ms of jitter, every frame gets exactly one step', pace.g60.div === 1 && Object.keys(pace.c60).join() === '1', 'steps a frame, new rule: ' + JSON.stringify(pace.c60) + '; by the clock, as before: ' + JSON.stringify(pace.old60));
    ok('pacing: the old rule, on the same frames, doubled up or skipped', (pace.old60[0] || 0) + (pace.old60[2] || 0) > 0, ((pace.old60[0] || 0) + (pace.old60[2] || 0)) + ' of ' + (pace.old60[0] + pace.old60[1] + pace.old60[2]) + ' frames got none or two');
    ok('pacing: a frame that comes late is made up for', pace.late[0] === 2 && pace.late[1] === 3 && pace.late[2] === 5 && Object.keys(pace.lateRest).join() === '1', 'gaps of 33, 50 and 100 ms got ' + pace.late.join(', ') + ' steps (5 is the most in one frame)');
    ok('pacing: on a 120 Hz screen a step every second frame, exactly', pace.g120.div === 2 && pace.alt120 && Math.abs(pace.sum120 * 2 - pace.n120) <= 1, pace.sum120 + ' steps in ' + pace.n120 + ' frames');
    ok('pacing: 58.4 and 61.6 Hz count as 60 (within 3%)', pace['near58.4'].div === 1 && pace['near61.6'].div === 1 && Object.keys(pace['near58.4'].c).join() === '1', JSON.stringify(pace['near58.4'].c));
    ok('pacing: other screens are paced by the clock, at the right speed', [90, 144, 75, 57, 63].every(hz => pace['hz' + hz].div === 0 && Math.abs(pace['hz' + hz].steps - 600) <= 2), [90, 144, 75, 57, 63].map(hz => hz + ' Hz: ' + pace['hz' + hz].steps + ' steps in 10 s').join(', '));
    ok('meter: it counts the frames that came 29 ms or more late in the last ten seconds', pace.meter.late === 3 && pace.meter.maxGap === 70 && pace.meter.div === 1 && Math.abs(pace.meter.hz - 60) < 1.5, JSON.stringify(pace.meter) + ' (a fourth late frame, 21 s back, has dropped out)');
    ok('meter: it reports the game\'s own work per frame, and the worst', pace.meter.maxWork === 20 && pace.meter.work > 2 && pace.meter.work < 2.2, 'average ' + pace.meter.work + ' ms, worst ' + pace.meter.maxWork);
    ok('meter: the pause menu has its switch, off until asked for', pace.menu.some(l => l === 'FRAME METER: OFF') && pace.menuOn === 'FRAME METER: ON', pace.menu.join(' | '));
    ok('meter: switched on it is drawn under the strip, and a toast moves below it', pace.meterRect && pace.meterRect[1] >= 24 && pace.toastRect[1] >= pace.meterRect[1] + pace.meterRect[3] && !pace.offRect, 'meter ' + JSON.stringify(pace.meterRect) + ', toast ' + JSON.stringify(pace.toastRect));
    return res;
  }
};
