// Test harness (rebuilt in pass 6). Loads a built page in headless Chromium and runs test code inside it, against
// the real game: the engine (DDD.E2), the main loop (DDD.MAIN.debug) and the input module (DDD.INPUT).
// A test file exports { name, run(page, h) } and returns a list of { name, ok, info }.
const { chromium } = require('playwright');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

// Helpers that live inside the page as window.T.
const INPAGE = () => {
  const D = window.DDD, E = D.E2, IN = D.INPUT, dbg = D.MAIN.debug;
  const T = window.T = { E, IN, dbg, log: [] };
  // a seeded Math.random, so a run can be repeated exactly
  T.seed = (s) => { let a = (s >>> 0) || 1; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  T.G = () => dbg.state().G;
  T.play = (idx, mode) => { dbg.play(idx, mode == null ? 1 : mode); return T.G(); };
  // run n ticks of the whole game (engine + messages + sounds off) with these buttons held; edges apply on the first tick
  T.step = (n, held, edges) => { for (let i = 0; i < n; i++) { IN.held = Object.assign({}, held || {}); IN.edges = i === 0 ? Object.assign({}, edges || {}) : {}; dbg.update(); } return T.G(); };
  // engine only: no main loop, so the test sees every event itself
  T.tick = (G, I) => { const J = Object.assign({ left: false, right: false, up: false, down: false, jump: false, fire: false, jumpPress: false, firePress: false, upPress: false }, I || {}); G.stop = 0; E.tick(G, J); const ev = G.events; G.events = []; return ev; };
  T.place = (tx, ty) => { const d = T.G().dave; d.x = tx * 32 + 16; d.y = (ty + 1) * 32; d.vx = 0; d.vy = 0; d.onGround = true; E.snapCam(T.G()); return d; };
  T.find = (type) => T.G().enemies.filter(e => e.type === type && !e.dead);
  T.results = []; T.ok = (name, cond, info) => { T.results.push({ name, ok: !!cond, info: info == null ? '' : String(info) }); return !!cond; };
};

async function open(file, opts) {
  opts = opts || {};
  const browser = await chromium.launch();
  const ctx = await browser.newContext(Object.assign({ viewport: { width: 1000, height: 620 }, deviceScaleFactor: 1 }, opts.context || {}));
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('file://' + path.resolve(ROOT, file || 'dist/dangerous-delhi-dave.html'));
  await page.waitForFunction(() => window.DDD && DDD.MAIN && DDD.MAIN.debug && DDD.MAIN.debug.state().mode);
  await page.evaluate(INPAGE);
  return { browser, page, errors, close: () => browser.close() };
}

async function runFile(testPath, file) {
  const t = require(path.resolve(testPath)); const h = await open(file || t.file, t.open);
  let res = [];
  try { res = await t.run(h.page, h); } catch (e) { res = [{ name: 'test threw', ok: false, info: String(e).slice(0, 400) }]; }
  if (h.errors.length) res.push({ name: 'no page errors', ok: false, info: h.errors.slice(0, 3).join(' | ').slice(0, 400) });
  await h.close();
  const bad = res.filter(r => !r.ok);
  console.log(`${bad.length ? 'FAIL' : 'ok  '} ${t.name}: ${res.length - bad.length} of ${res.length} checks` + (t.note ? '  (' + t.note + ')' : ''));
  bad.slice(0, 12).forEach(r => console.log('   x ' + r.name + (r.info ? ' -- ' + r.info : '')));
  if (process.env.VERBOSE) res.filter(r => r.ok && r.info).forEach(r => console.log('     ' + r.name + ': ' + r.info));
  return bad.length;
}

module.exports = { open, runFile, ROOT, INPAGE };
if (require.main === module) {
  (async () => { let bad = 0; for (const f of process.argv.slice(2)) bad += await runFile(f, process.env.PAGE); process.exit(bad ? 1 : 0); })();
}
