// Screenshots of the parts of the plan page that changed for Version 3 (pass 7), plus the same sanity checks as shot4.js.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const out = process.argv[2] || 'shots5';
  require('fs').mkdirSync(out, { recursive: true });
  for (const [name, w, h, scheme] of [['desk', 1280, 900, 'light'], ['phone', 400, 800, 'dark'], ['phonelight', 400, 800, 'light'], ['deskdark', 1280, 900, 'dark']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: scheme });
    const p = await ctx.newPage(); const errs = [];
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(String(e)));
    await p.goto('file://' + path.resolve('site/index.html'));
    await p.addStyleTag({ content: 'html{scroll-behavior:auto!important} img{content-visibility:visible}' });
    await p.evaluate(async () => { document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager'); document.querySelectorAll('details').forEach(d => d.open = true); await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))); });
    const info = await p.evaluate(() => {
      const de = document.documentElement; const bad = [...document.images].filter(i => !i.naturalWidth).map(i => i.getAttribute('src'));
      const wide = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.right > de.clientWidth + 1 && !e.closest('.scroll, dialog, .lb-scroll, svg'); }).slice(0, 8).map(e => e.tagName + '.' + e.className + ' ' + Math.round(e.getBoundingClientRect().right));
      // a table or other block inside a .scroll box that is wider than the box (so it scrolls sideways there)
      const scrolls = [...document.querySelectorAll('.scroll')].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map(e => (e.querySelector('table') || e).className + ' ' + e.scrollWidth + '>' + e.clientWidth);
      const hrefs = [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href').slice(1)); const missing = [...new Set(hrefs.filter(h => !document.getElementById(h)))];
      const ids = [...document.querySelectorAll('[id]')].map(e => e.id); const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
      const st = {}; document.querySelectorAll('.item').forEach(i => { const k = i.getAttribute('data-status'); st[k] = (st[k] || 0) + 1; });
      return { scrollW: de.scrollWidth, clientW: de.clientWidth, height: de.scrollHeight, imgs: document.images.length, bad, wide, scrolls, missing, dup, items: document.querySelectorAll('.item').length, status: st, frames: document.querySelectorAll('.frame').length, done: [...document.querySelectorAll('.plan > li.done')].map(e => e.id) };
    });
    console.log(name, JSON.stringify(info), 'errors:', JSON.stringify(errs));
    if (name === 'desk' || name === 'phone') {
      const filt = await p.evaluate(() => { const r = {}; for (const k of ['fixed', 'part', 'declined', 'open', '']) { const c = document.querySelector('.chip[data-status="' + k + '"]'); c.click(); r[k || 'all'] = document.querySelectorAll('.item:not([hidden])').length + ' / ' + document.getElementById('fcount').textContent; } return r; });
      console.log(name, 'filters', JSON.stringify(filt));
    }
    const sels = name.startsWith('phonel') || name === 'deskdark' ? ['#pass7'] : ['header.top', '#findings .finding:nth-of-type(4)', '#findings .finding:nth-of-type(6)', '#fair-1', '#lvl-2', '#lvl-5', '#eng-1', '#pass7', '#old', '#catalog > .intro'];
    for (const [i, s] of sels.entries()) {
      const el = await p.$(s); if (!el) { console.log('missing', s); continue; }
      await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: `${out}/${name}-${String(i).padStart(2, '0')}.png` });
    }
    await ctx.close();
  }
  await b.close();
})();
