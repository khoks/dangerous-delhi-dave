// Screenshots of the parts of the plan page that changed for Version 6 (pass 10), and the same sanity checks as
// shot7.js without its sound tests: every picture loads, nothing runs off the side of the page at 1280 or at 400
// pixels, every link inside the page lands somewhere, no id is used twice, and the catalog's counts and filters agree.
//   node review2/shot8.js [out dir] [page URL, to check a published copy instead of review2/site]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http');
const SITE = path.resolve(__dirname, 'site');
const TYPES = { '.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json' };
(async () => {
  const out = process.argv[2] || path.resolve(__dirname, 'shots8'), remote = process.argv[3] || null;
  fs.mkdirSync(out, { recursive: true });
  const srv = http.createServer((q, r) => { const f = path.join(SITE, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!f.startsWith(SITE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end('no'); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const base = remote || ('http://127.0.0.1:' + srv.address().port + '/index.html');
  const b = await chromium.launch();
  let bad = 0;
  for (const [name, w, h, scheme] of [['desk', 1280, 900, 'light'], ['phone', 400, 800, 'dark'], ['phonelight', 400, 800, 'light'], ['deskdark', 1280, 900, 'dark']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: scheme });
    const p = await ctx.newPage(); const errs = [];
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(String(e)));
    await p.goto(base);
    await p.addStyleTag({ content: 'html{scroll-behavior:auto!important} img{content-visibility:visible}' });
    await p.evaluate(async () => { document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager'); document.querySelectorAll('details').forEach(d => d.open = true); await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))); });
    const info = await p.evaluate(() => {
      const de = document.documentElement; const badImg = [...document.images].filter(i => i.getAttribute('src') && !i.naturalWidth).map(i => i.getAttribute('src'));      // (the full-size viewer's own picture has no source until one is opened)
      // a picture whose stated size is not the file's own would be drawn squashed
      const squashed = [...document.images].filter(i => i.naturalWidth && i.getAttribute('width') && (Math.abs(+i.getAttribute('width') - i.naturalWidth) > 1 || Math.abs(+i.getAttribute('height') - i.naturalHeight) > 1)).map(i => i.getAttribute('src'));
      const wide = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.right > de.clientWidth + 1 && !e.closest('.scroll, dialog, .lb-scroll, svg'); }).slice(0, 8).map(e => e.tagName + '.' + e.className + ' ' + Math.round(e.getBoundingClientRect().right));
      const scrolls = [...document.querySelectorAll('.scroll')].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map(e => (e.querySelector('table') || e).className + ' ' + e.scrollWidth + '>' + e.clientWidth);
      const hrefs = [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href').slice(1)); const missing = [...new Set(hrefs.filter(h => !document.getElementById(h)))];
      const ids = [...document.querySelectorAll('[id]')].map(e => e.id); const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
      const st = {}; document.querySelectorAll('.item').forEach(i => { const k = i.getAttribute('data-status'); st[k] = (st[k] || 0) + 1; });
      const p10 = document.getElementById('pass10');
      return { scrollW: de.scrollWidth, clientW: de.clientWidth, height: de.scrollHeight, imgs: document.images.length, badImg, squashed, wide, scrolls, missing, dup, items: document.querySelectorAll('.item').length, status: st,
        done: [...document.querySelectorAll('.plan > li.done')].map(e => e.id), p10: p10 ? { pictures: p10.querySelectorAll('img').length, rows: p10.querySelectorAll('.stn10 tbody tr').length, checks: [...p10.querySelectorAll('table.chk:not(.stn10) tbody td.num')].reduce((a, e) => a + (+e.textContent), 0) } : null };
    });
    const fail = info.scrollW > info.clientW + 1 || info.badImg.length || info.squashed.length || info.wide.length || info.missing.length || info.dup.length || errs.length || !info.p10;
    if (fail) bad++;
    console.log(name, fail ? 'FAIL' : 'ok', JSON.stringify(info), 'errors:', JSON.stringify(errs));
    if (name === 'desk' || name === 'phone') {
      const filt = await p.evaluate(() => { const r = {}; for (const k of ['fixed', 'part', 'declined', 'open', '']) { const c = document.querySelector('.chip[data-status="' + k + '"]'); c.click(); r[k || 'all'] = document.querySelectorAll('.item:not([hidden])').length + ' / ' + document.getElementById('fcount').textContent; } return r; });
      console.log(name, 'filters', JSON.stringify(filt));
      // a picture opens full size, and shuts
      const lb = await p.evaluate(async () => { const s = document.querySelector('#pass10 .shot'); s.scrollIntoView(); s.click(); await new Promise(r => setTimeout(r, 300)); const d = document.querySelector('dialog[open]'); const open = !!d, src = d && d.querySelector('img') ? d.querySelector('img').getAttribute('src') : null; if (d) d.close(); return { open, src }; });
      console.log(name, 'a pass 10 picture opened full size:', JSON.stringify(lb));
    }
    const sels = name.startsWith('phonel') || name === 'deskdark' ? ['#pass10'] : ['header.top', '#pass10', '#sco-3', '#del-1', '#eng-4', '#scoring', '#order > .intro'];
    for (const [i, s] of sels.entries()) {
      const el = await p.$(s); if (!el) { console.log('missing', s); bad++; continue; }
      await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: `${out}/${name}-${String(i).padStart(2, '0')}.png` });
    }
    await ctx.close();
  }
  await b.close(); srv.close();
  process.exit(bad ? 1 : 0);
})();
