// Screenshots of the parts of the plan page that changed for Version 5 (pass 9), the same sanity checks as shot6.js,
// and a try of the sound clips: the page is served over HTTP from a small server here, a clip is pressed, and the
// script checks that it was fetched, decoded and is playing; then the same from a file:// page, where fetch is refused
// and the plain audio element has to take over.
//   node review2/shot7.js [out dir] [page URL, to check a published copy instead of review2/site]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http');
const SITE = path.resolve(__dirname, 'site');
const TYPES = { '.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json' };
(async () => {
  const out = process.argv[2] || path.resolve(__dirname, 'shots7'), remote = process.argv[3] || null;
  fs.mkdirSync(out, { recursive: true });
  const srv = http.createServer((q, r) => { const f = path.join(SITE, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!f.startsWith(SITE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end('no'); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const base = remote || ('http://127.0.0.1:' + srv.address().port + '/index.html');
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const [name, w, h, scheme] of [['desk', 1280, 900, 'light'], ['phone', 400, 800, 'dark'], ['phonelight', 400, 800, 'light'], ['deskdark', 1280, 900, 'dark']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: scheme });
    const p = await ctx.newPage(); const errs = [];
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(String(e)));
    await p.goto(base);
    await p.addStyleTag({ content: 'html{scroll-behavior:auto!important} img{content-visibility:visible}' });
    await p.evaluate(async () => { document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager'); document.querySelectorAll('details').forEach(d => d.open = true); await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))); });
    const info = await p.evaluate(() => {
      const de = document.documentElement; const bad = [...document.images].filter(i => !i.naturalWidth).map(i => i.getAttribute('src'));
      const wide = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.right > de.clientWidth + 1 && !e.closest('.scroll, dialog, .lb-scroll, svg'); }).slice(0, 8).map(e => e.tagName + '.' + e.className + ' ' + Math.round(e.getBoundingClientRect().right));
      const scrolls = [...document.querySelectorAll('.scroll')].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map(e => (e.querySelector('table') || e).className + ' ' + e.scrollWidth + '>' + e.clientWidth);
      const hrefs = [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href').slice(1)); const missing = [...new Set(hrefs.filter(h => !document.getElementById(h)))];
      const ids = [...document.querySelectorAll('[id]')].map(e => e.id); const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
      const st = {}; document.querySelectorAll('.item').forEach(i => { const k = i.getAttribute('data-status'); st[k] = (st[k] || 0) + 1; });
      // text cut off inside a clip button, or a clip with no room for its name
      const cut = [...document.querySelectorAll('.clip')].filter(c => c.offsetParent && (c.scrollWidth > c.clientWidth + 1 || c.querySelector('.clip-t').getBoundingClientRect().width < 60)).map(c => c.getAttribute('data-src'));
      return { scrollW: de.scrollWidth, clientW: de.clientWidth, height: de.scrollHeight, imgs: document.images.length, bad, wide, scrolls, missing, dup, items: document.querySelectorAll('.item').length, status: st, frames: document.querySelectorAll('.frame').length, done: [...document.querySelectorAll('.plan > li.done')].map(e => e.id), clips: document.querySelectorAll('.clip').length, cut };
    });
    console.log(name, JSON.stringify(info), 'errors:', JSON.stringify(errs));
    if (name === 'desk' || name === 'phone') {
      const filt = await p.evaluate(() => { const r = {}; for (const k of ['fixed', 'part', 'declined', 'open', '']) { const c = document.querySelector('.chip[data-status="' + k + '"]'); c.click(); r[k || 'all'] = document.querySelectorAll('.item:not([hidden])').length + ' / ' + document.getElementById('fcount').textContent; } return r; });
      console.log(name, 'filters', JSON.stringify(filt));
      // every clip's file is there, and is sound of the length the button says
      const clips = await p.evaluate(async () => {
        const AC = window.AudioContext || window.webkitAudioContext, ctx = new AC(), outc = { n: 0, bad: [], bytes: 0, secs: 0 };
        for (const c of document.querySelectorAll('.clip')) {
          const src = c.getAttribute('data-src'), dl = c.getAttribute('data-len'), len = dl.split(':'), want = / s$/.test(dl) ? parseFloat(dl) : (+len[0]) * 60 + (+len[1]);
          try { const r = await fetch(src); if (!r.ok) throw new Error('status ' + r.status); const ab = await r.arrayBuffer(); outc.bytes += ab.byteLength; const buf = await ctx.decodeAudioData(ab); outc.secs += buf.duration; outc.n++; if (Math.abs(buf.duration - want) > 1.2) outc.bad.push(src + ' is ' + buf.duration.toFixed(1) + ' s, the button says ' + want); let pk = 0; const d = buf.getChannelData(0); for (let i = 0; i < d.length; i += 7) pk = Math.max(pk, Math.abs(d[i])); if (pk < 0.003) outc.bad.push(src + ' is silent'); }
          catch (e) { outc.bad.push(src + ': ' + e.message); }
        }
        ctx.close(); return outc;
      });
      console.log(name, 'clips fetched and decoded:', clips.n, 'of', info.clips, '|', Math.round(clips.secs), 's,', clips.bytes, 'bytes | bad:', JSON.stringify(clips.bad));
      // press the tour, wait, look, press again
      const tour = p.locator('.clip[data-src="snd/tour.mp3"]'); await tour.scrollIntoViewIfNeeded(); await tour.click(); await p.waitForTimeout(2500);
      const on = await p.evaluate(() => { const c = document.querySelector('.clip[data-src="snd/tour.mp3"]'); return { cls: c.className, pressed: c.getAttribute('aria-pressed'), time: c.querySelector('.clip-d').textContent, bar: c.querySelector('.clip-bar i').style.width, live: document.getElementById('clip-live').textContent }; });
      await p.locator('.clips.one').screenshot({ path: `${out}/${name}-playing.png` });
      // another clip takes over; then stop
      const other = p.locator('.clip[data-src="snd/mark-koel.mp3"]'); await other.scrollIntoViewIfNeeded(); await other.click(); await p.waitForTimeout(900);
      const two = await p.evaluate(() => [...document.querySelectorAll('.clip.on')].map(c => c.getAttribute('data-src')));
      await other.click(); await p.waitForTimeout(200);
      const off = await p.evaluate(() => ({ on: document.querySelectorAll('.clip.on, .clip.wait').length, time: document.querySelector('.clip[data-src="snd/tour.mp3"] .clip-d').textContent }));
      console.log(name, 'pressing the tour:', JSON.stringify(on), '| then the koel:', JSON.stringify(two), '| then stop:', JSON.stringify(off));
    }
    const sels = name.startsWith('phonel') || name === 'deskdark' ? ['#pass9'] : ['header.top', '#aud-1', '#aud-2', '#aud-6', '#pass9', '#sound', '#order > .intro'];
    for (const [i, s] of sels.entries()) {
      const el = await p.$(s); if (!el) { console.log('missing', s); continue; }
      await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: `${out}/${name}-${String(i).padStart(2, '0')}.png` });
    }
    await ctx.close();
  }
  // from a file:// page the browser refuses fetch, and the audio element takes over
  if (!remote) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); const p = await ctx.newPage();
    await p.goto('file://' + path.join(SITE, 'index.html'));
    const c = p.locator('.clip[data-src="snd/theme-baoli.mp3"]'); await c.scrollIntoViewIfNeeded(); await c.click(); await p.waitForTimeout(2500);
    const st = await p.evaluate(() => { const c = document.querySelector('.clip[data-src="snd/theme-baoli.mp3"]'); return { cls: c.className, time: c.querySelector('.clip-d').textContent, live: document.getElementById('clip-live').textContent }; });
    console.log('file:// page, a clip pressed:', JSON.stringify(st));
    await ctx.close();
  }
  await b.close(); srv.close();
})();
