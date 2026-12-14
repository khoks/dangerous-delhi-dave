// Screenshots of the parts of the plan page that changed for Version 2 (pass 6 and the decisions), plus the same sanity checks.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const out = process.argv[2] || 'shots4';
  require('fs').mkdirSync(out, { recursive: true });
  for (const [name, w, h, scheme] of [['desk', 1280, 900, 'light'], ['phone', 400, 800, 'dark']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: scheme });
    const p = await ctx.newPage(); const errs = [];
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(String(e)));
    await p.goto('file://' + path.resolve('site/index.html'));
    await p.addStyleTag({ content: 'html{scroll-behavior:auto!important} img{content-visibility:visible}' });
    await p.evaluate(async () => { document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager'); document.querySelectorAll('details').forEach(d => d.open = true); await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))); });
    const info = await p.evaluate(() => {
      const de = document.documentElement; const bad = [...document.images].filter(i => !i.naturalWidth).map(i => i.getAttribute('src'));
      const wide = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.right > de.clientWidth + 1 && !e.closest('.scroll, dialog, .lb-scroll, svg'); }).slice(0, 8).map(e => e.tagName + '.' + e.className + ' ' + Math.round(e.getBoundingClientRect().right));
      const hrefs = [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href').slice(1)); const missing = [...new Set(hrefs.filter(h => !document.getElementById(h)))];
      const ids = [...document.querySelectorAll('[id]')].map(e => e.id); const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
      const st = {}; document.querySelectorAll('.item').forEach(i => { const k = i.getAttribute('data-status'); st[k] = (st[k] || 0) + 1; });
      return { scrollW: de.scrollWidth, clientW: de.clientWidth, height: de.scrollHeight, imgs: document.images.length, bad, wide, missing, dup, items: document.querySelectorAll('.item').length, status: st, frames: document.querySelectorAll('.frame').length };
    });
    console.log(name, JSON.stringify(info), 'errors:', JSON.stringify(errs));
    // the status filter works
    const filt = await p.evaluate(() => { const r = {}; for (const k of ['fixed', 'part', 'declined', 'open', '']) { const c = document.querySelector('.chip[data-status="' + k + '"]'); c.click(); r[k || 'all'] = document.querySelectorAll('.item:not([hidden])').length + ' / ' + document.getElementById('fcount').textContent; } return r; });
    console.log(name, 'filters', JSON.stringify(filt));
    const sels = ['header.top', '#findings .finding:nth-of-type(2)', '.filters', '#tnk-1', '#boss-6', '#scr-1', '#scr-3', '#eng-1', '#del-5', '.mapwrap', '#stage-d', '#pass6', '#decisions'];
    for (const [i, s] of sels.entries()) {
      const el = await p.$(s); if (!el) { console.log('missing', s); continue; }
      await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: `${out}/${name}-${String(i).padStart(2, '0')}.png` });
    }
    await ctx.close();
  }
  await b.close();
})();
