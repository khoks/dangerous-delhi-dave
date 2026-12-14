const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch();
  for (const [name, w, scheme, sels] of [['d', 1280, 'dark', ['.mapfig', '#run .tl', '#findings .finding:nth-of-type(1) .plot']], ['p', 400, 'light', ['.mapfig', '#run .tl', '#run .scroll', '#findings .finding:nth-of-type(1) .chart', '#findings .finding:nth-of-type(7) .chart', '#g084', '#tnk-1', '#stage-d']]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: name === 'p' ? 2 : 1, colorScheme: scheme });
    const p = await ctx.newPage(); const errs = []; p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(String(e)));
    await p.goto('file://' + path.resolve('site/index.html'));
    await p.evaluate(async () => { document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager'); await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))); });
    const de = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    console.log(name, de, JSON.stringify(errs));
    for (const [i, s] of sels.entries()) { const el = await p.$(s); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: `shots/${name}2-${i}.png` }); }
    await ctx.close();
  }
  await b.close();
})();
