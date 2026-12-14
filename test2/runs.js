// The scripted player (test2/runner.js) finishes every level, with every enemy alive, on the middle toughness setting.
// And each level's par is four times that player's median time, to the nearest five seconds (pass 7, LVL-5), so a
// level that changes shape has to have its par looked at again. The pars were set from 10 runs a level (30 for the
// two boss levels, whose times depend on how the fight goes); this check plays 5 and allows 15 seconds or 12% of
// the par, whichever is more.
const REACH = require('./reach'), RUN = require('./runner');
const RUNS = 5, FACTOR = 4;
module.exports = {
  name: 'the scripted player finishes every level',
  async run(page) {
    await page.evaluate(REACH.INSTALL); await page.evaluate(RUN.INSTALL);
    const res = [], n = await page.evaluate(() => DDD.LEVELS2.length);
    for (let i = 0; i < n; i++) {
      const r = await page.evaluate(([i, runs]) => { const T = window.T, a = []; for (let s = 1; s <= runs; s++) a.push(T.runLevel(i, 1, 300 + s * 7)); return { rs: a.map(x => ({ fin: x.finished, sec: x.sec, deaths: x.deaths, why: x.why, over: x.over })), par: DDD.LEVELS2[i].par, name: DDD.LEVELS2[i].name }; }, [i, RUNS]);
      const fin = r.rs.filter(x => x.fin), secs = fin.map(x => x.sec).sort((a, b) => a - b), med = secs.length ? secs[Math.floor(secs.length / 2)] : null, deaths = r.rs.reduce((a, x) => a + x.deaths, 0) / r.rs.length;
      res.push({ name: 'Level ' + (i + 1) + ': finished in every run', ok: fin.length === RUNS, info: fin.length + ' of ' + RUNS + ', median ' + med + ' s, ' + deaths.toFixed(1) + ' lives lost a run' + (fin.length < RUNS ? '; ' + r.rs.filter(x => !x.fin).map(x => (x.over ? 'game over ' : '') + x.why).slice(0, 2).join('; ') : '') });
      res.push({ name: 'Level ' + (i + 1) + ': par is about four times the scripted run', ok: med != null && Math.abs(r.par - med * FACTOR) <= Math.max(15, r.par * 0.12), info: 'par ' + r.par + ' s, scripted run ' + med + ' s (x' + (med ? (r.par / med).toFixed(1) : '?') + ')' });
    }
    return res;
  }
};
