// The picture and the controls fit the screen, at the sizes the game is played on. The first size is the one in the
// second recording: a phone on its side inside the Claude app, 883 by 360 CSS pixels at 3 device pixels each.
// For every size: the picture is inside the screen and its pixels are sharp, nothing scrolls sideways, the pad and the
// buttons are on screen and clear of each other and of the pause button, and the floor line sits clear of the thumbs.
const H = require('./harness');
const SIZES = [
  { name: 'phone in the Claude app, sideways (the recording)', w: 883, h: 360, dpr: 3, touch: true, kind: 'wide', px: 3 },
  { name: 'phone full screen, sideways', w: 915, h: 412, dpr: 3, touch: true, kind: 'wide' },
  { name: 'small phone, sideways', w: 667, h: 375, dpr: 2, touch: true, kind: 'wide' },
  { name: 'phone upright', w: 412, h: 915, dpr: 3, touch: true, kind: 'portrait' },
  { name: 'tablet, sideways', w: 1180, h: 820, dpr: 2, touch: true, kind: 'wide' },
  { name: 'laptop window', w: 1280, h: 800, dpr: 1, touch: false, kind: 'desk' },
  { name: 'small desktop window', w: 720, h: 480, dpr: 1, touch: false, kind: 'desk' }
];
const MEASURE = () => {
  const T = window.T, rect = (id) => { const el = document.getElementById(id); if (!el) return null; const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom, w: r.width, h: r.height, shown: cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && !el.hidden }; };
  const out = {};
  T.dbg.title(); T.dbg.layout(); T.dbg.draw(); out.menuView = T.dbg.view().now; out.menuStage = rect('stage');
  T.seed(1); T.play(0, 1); T.dbg.layout(); T.step(3, {}); T.dbg.draw();
  const v = T.dbg.view(), c = document.getElementById('screen');
  out.kind = v.kind; out.game = v.game; out.pads = v.pads; out.stage = rect('stage'); out.dpad = rect('dpad'); out.btns = rect('tbtns'); out.pause = rect('b-pause');
  out.canvas = c ? { w: c.width, h: c.height } : null; out.vw = window.innerWidth; out.vh = window.innerHeight; out.dpr = window.devicePixelRatio;
  out.scrollW = document.documentElement.scrollWidth; out.scrollH = document.documentElement.scrollHeight;
  // is anything painted? count distinct colours along the middle row of the picture
  try { const g = c.getContext('2d'), row = g.getImageData(0, Math.floor(c.height / 2), c.width, 1).data, seen = {}; for (let i = 0; i < row.length; i += 16) seen[row[i] + ',' + row[i + 1] + ',' + row[i + 2]] = 1; out.colours = Object.keys(seen).length; } catch (e) { out.colours = -1; }
  return out;
};
const inside = (r, W, Hh, tol) => r && r.x0 >= -tol && r.y0 >= -tol && r.x1 <= W + tol && r.y1 <= Hh + tol;
const apart = (a, b) => a && b && (a.x1 <= b.x0 || b.x1 <= a.x0 || a.y1 <= b.y0 || b.y1 <= a.y0);

module.exports = {
  name: 'screen layout',
  async run() {
    const res = [], ok = (name, cond, info) => res.push({ name, ok: !!cond, info: info == null ? '' : String(info) });
    for (const s of SIZES) {
      const h = await H.open(process.env.PAGE || 'dist/published.html', { context: { viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.dpr, hasTouch: s.touch, isMobile: s.touch } });
      const m = await h.page.evaluate(MEASURE); const errs = h.errors.slice(); await h.close();
      const n = s.name + ' (' + s.w + ' by ' + s.h + ' at ' + s.dpr + 'x): ', g = m.game, dev = g.k * m.dpr;
      ok(n + 'the right layout is chosen', m.kind === s.kind, m.kind);
      ok(n + 'the picture is inside the screen', inside(m.stage, m.vw, m.vh, 1) && inside(m.menuStage, m.vw, m.vh, 1), JSON.stringify([m.stage.x0, m.stage.y0, m.stage.x1, m.stage.y1].map(Math.round)));
      ok(n + 'nothing scrolls sideways', m.scrollW <= m.vw + 1, m.scrollW + ' of ' + m.vw);
      ok(n + 'the picture is drawn', m.canvas && m.canvas.w === g.w && m.canvas.h === g.h && m.colours >= 4, m.canvas.w + ' by ' + m.canvas.h + ' game pixels, ' + m.colours + ' colours on the middle row');
      if (s.kind === 'wide') {
        ok(n + 'whole device pixels for each game pixel', Math.abs(dev - Math.round(dev)) < 0.01 && dev >= 2, dev.toFixed(2) + ' device pixels each');
        ok(n + 'at least 336 game pixels of height', g.h >= 336 && g.w >= 480, g.w + ' by ' + g.h);
        if (s.px) ok(n + 'this is the size in the recording: 3 device pixels each', Math.round(dev) === s.px, dev.toFixed(2));
        const ctlTop = Math.min(m.dpad.y0, m.btns.y0), feet = g.top + (24 + m.pads.feet) * g.k;
        ok(n + 'the floor line is no more than half a tile below the top of the controls', feet <= ctlTop + 17 * g.k && feet >= m.vh * 0.4 && feet <= m.vh * 0.72, 'floor at ' + Math.round(feet) + ' of ' + m.vh + ' px (' + Math.round(100 * feet / m.vh) + '%), controls from ' + Math.round(ctlTop));
      } else if (s.kind === 'portrait') ok(n + 'the picture is 640 by 360 across the width between the side gutters', g.w === 640 && g.h === 360 && Math.abs(g.k * 640 - m.stage.w) < 2 && m.stage.w >= m.vw - 40, g.w + ' by ' + g.h + ', ' + Math.round(m.stage.w) + ' of ' + m.vw + ' px wide');
      else ok(n + 'the picture is 640 by 360', g.w === 640 && g.h === 360 && g.k >= 1, g.w + ' by ' + g.h + ' at ' + g.k);
      if (s.touch) {
        ok(n + 'the pad and the buttons are shown and on the screen', m.dpad.shown && m.btns.shown && inside(m.dpad, m.vw, m.vh, 1) && inside(m.btns, m.vw, m.vh, 1), 'pad ' + Math.round(m.dpad.w) + ' px, buttons ' + Math.round(m.btns.w) + ' by ' + Math.round(m.btns.h));
        ok(n + 'the pad, the buttons and pause are clear of each other', apart(m.dpad, m.btns) && apart(m.pause, m.btns) && apart(m.pause, m.dpad) && m.pause.shown && inside(m.pause, m.vw, m.vh, 1), 'pause ' + JSON.stringify([m.pause.x0, m.pause.y0, m.pause.x1, m.pause.y1].map(Math.round)));
        ok(n + 'the pad is big enough for a thumb', m.dpad.w >= 130 && m.btns.h >= 120, Math.round(m.dpad.w) + ' px');
      } else ok(n + 'no touch controls on a desktop', !m.dpad.shown && !m.btns.shown);
      ok(n + 'no errors on the page', errs.length === 0, errs.join(' | ').slice(0, 200));
    }
    return res;
  }
};
