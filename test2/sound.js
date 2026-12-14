// Every sound the game asks for exists and plays without an error. The names come from the game's own code: each
// AU.play('name') call, and each event passed straight through as AU.play(ev.type). A name the sound code does not know
// is silently ignored in play, so this is the only place a missing one shows up. (It cannot tell how anything sounds.)
const fs = require('fs');
const path = require('path');
module.exports = {
  name: 'sounds',
  async run(page) {
    const js = fs.readFileSync(path.resolve(__dirname, '..', 'dist', 'game2.js'), 'utf8');
    const names = new Set();
    for (const m of js.matchAll(/AU\.play\(([^)]*)\)/g)) for (const q of m[1].matchAll(/'([a-z0-9]+)'/gi)) names.add(q[1]);      // also the names inside a choice: AU.play(x ? 'a' : 'b')
    for (const line of js.split('\n')) if (line.includes('AU.play(ev.type)')) for (const m of line.matchAll(/case '([a-z0-9]+)'/gi)) names.add(m[1]);
    const list = [...names].sort();
    const out = await page.evaluate((list) => {
      const AU = window.DDD.AUDIO, res = { made: !!AU, ctx: false, silent: [], threw: [] };
      AU.init(); res.ctx = !!AU.ctx; if (!AU.ctx) return res;
      const ctx = AU.ctx; let n = 0;
      const osc = ctx.createOscillator.bind(ctx), src = ctx.createBufferSource.bind(ctx);
      ctx.createOscillator = function () { n++; return osc(); }; ctx.createBufferSource = function () { n++; return src(); };
      for (const name of list) { n = 0; try { AU.play(name, 3); } catch (e) { res.threw.push(name + ': ' + e); } if (!n) res.silent.push(name); }
      n = 0; AU.play('no-such-sound'); res.unknownIsSilent = n === 0;
      return res;
    }, list);
    const res = [];
    res.push({ name: 'the sound code starts', ok: out.made && out.ctx, info: out.ctx ? '' : 'no AudioContext in this browser' });
    res.push({ name: 'the game asks for a known set of sounds', ok: list.length >= 50 && ['tink', 'low', 'dry', 'water', 'drip', 'refill', 'buzz', 'splat', 'doorout', 'hurt'].every(n => names.has(n)), info: list.length + ' names' });
    res.push({ name: 'every sound the game asks for exists', ok: out.ctx && out.silent.length === 0, info: out.silent.length ? 'unknown to the sound code: ' + out.silent.join(', ') : list.length + ' of ' + list.length });
    res.push({ name: 'none of them throws', ok: out.ctx && out.threw.length === 0, info: out.threw.join(' | ').slice(0, 300) });
    res.push({ name: 'the check can tell: an unknown name makes no sound', ok: out.unknownIsSilent === true });
    return res;
  }
};
