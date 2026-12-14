// Sanity check and screenshots of the review page from the local file.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const out = process.argv[2] || 'shots';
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
      return { scrollW: de.scrollWidth, clientW: de.clientWidth, height: de.scrollHeight, imgs: document.images.length, bad, wide, missing, dup, items: document.querySelectorAll('.item').length, frames: document.querySelectorAll('.frame').length };
    });
    console.log(name, JSON.stringify(info), 'errors:', JSON.stringify(errs));
    const sels = name === 'desk' ? ['header.top', '#run', '#findings .finding:nth-of-type(1)', '#findings .finding:nth-of-type(2)', '#findings .finding:nth-of-type(7)', '#g006', '#g084', '#strip-last', '#aspect-tnk', '.mapwrap', '#stage-a', '#scoring', '#sound', '#order']
                                 : ['header.top', '#run', '#findings .finding:nth-of-type(1)', '#findings .finding:nth-of-type(7)', '#g203', '#tnk-1', '.mapwrap', '#stage-d', '#scoring', '#order'];
    for (const [i, s] of sels.entries()) {
      const el = await p.$(s); if (!el) { console.log('missing', s); continue; }
      await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: `${out}/${name}-${String(i).padStart(2, '0')}.png` });
    }
    await ctx.close();
  }
  await b.close();
})();
