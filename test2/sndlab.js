// The sound lab: renders the game's sounds in a browser, without playing them, and writes them out as WAV files with
// their levels. This is how sound is checked here, since nobody at this end can listen. (The music, the place sound
// and the sound marks need no browser: see tools/snd.js. The effects do, because they are made of the browser's own
// oscillators, and so does anything that goes through the limiter.)
//   node test2/sndlab.js fx [page]        every effect, through the whole chain: a WAV each, and a table of levels
//   node test2/sndlab.js fx16             the same for Version 16 (dist/v16.html), through the chain it had
//   node test2/sndlab.js over [page]      can each effect be heard over each theme? (band by band, as tools/snd.js heard)
//   node test2/sndlab.js scene <level|title|ride> [seconds] [under] [boss] [nomusic] [nobed] [nofx]
//                                         a stretch of a level as the game mixes it: its theme, its place sound, its
//                                         marks at their own odds and a handful of effects, through the limiter
//   node test2/sndlab.js tour             the scenes of the title and Levels 1 to 4, one after another
//   node test2/sndlab.js ab               the same twenty seconds of effects on Version 16 and on this build
// Files go to shots/snd/. tools/sndstat.py reads them.
//
// Every effect is sounded half a second into its rendering, never at the start: the browser's limiter comes up to its
// gain over the first few hundredths of a second of a context's life, and a burst that sounds there reads 10 dB low.
const H = require('./harness');
const fs = require('fs');
const path = require('path');
const OUT = path.resolve(__dirname, '..', 'shots', 'snd');
const LEAD = 0.5;

function wav(samples, rate) {            // Float32 samples (a plain array or typed array) -> a 16-bit mono WAV
  const n = samples.length, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767))), 44 + i * 2);
  return b;
}
const fromB64 = (s) => { const b = Buffer.from(s, 'base64'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const db = (x) => 20 * Math.log10(Math.max(1e-9, x));
const peakOf = (d) => { let p = 0; for (let i = 0; i < d.length; i++) p = Math.max(p, Math.abs(d[i])); return p; };
const lastOf = (d) => { let l = 0; for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > 1e-4) l = i; return l; };
// in the page: a Float32Array -> base64, in pieces (a single spread would overflow the stack); and Version 16's chain
const IN_PAGE = () => {
  window.__b64 = function (f) { var u = new Uint8Array(f.buffer, f.byteOffset, f.byteLength), s = ''; for (var i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  // Version 16 had no AU.offline: its chain (0.11, a 4.2 kHz low-pass, out) is built by hand on an offline context
  window.__old = async function (name, seconds, rate) {
    var AU = window.DDD.AUDIO, ctx = new OfflineAudioContext(1, rate * seconds, rate), keep = [AU.ctx, AU.master, AU.noise, AU.muted];
    AU.ctx = ctx; AU.muted = false; AU.master = ctx.createGain(); AU.master.gain.value = 0.11;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200; AU.master.connect(lp); lp.connect(ctx.destination);
    var buf = ctx.createBuffer(1, rate * 0.5, rate), ch = buf.getChannelData(0), s = 12345; for (var i = 0; i < ch.length; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; ch[i] = (s >>> 0) / 2147483648 - 1; } AU.noise = buf;
    AU.play(name, 3); var d = (await ctx.startRendering()).getChannelData(0); AU.ctx = keep[0]; AU.master = keep[1]; AU.noise = keep[2]; AU.muted = keep[3];
    return d;
  };
};
let SND = null; const snd = () => SND || (SND = require('../tools/snd.js'));

async function fx(page, old) {
  const dir = old ? 'fx16' : 'fx', rate = 44100;
  const names = await page.evaluate(() => { const AU = window.DDD.AUDIO; return (AU.FX ? Object.keys(AU.FX) : ['jump', 'land', 'pickup', 'kulhad', 'shoot', 'empty', 'refill', 'full', 'tink', 'drip', 'low', 'dry', 'water', 'hit', 'mkill', 'absorb', 'settle', 'groan', 'throw', 'hiss', 'die', 'hurt', 'doorin', 'doorout', 'door', 'extralife', 'menu', 'select', 'start', 'gameover', 'victory', 'boss', 'bossdown', 'unlock', 'locked', 'spit', 'buzz', 'dive', 'thud', 'boom', 'rumble', 'cough', 'cure', 'chatter', 'wail', 'splat', 'combo', 'cheer', 'flutter', 'moo', 'shatter', 'checkpoint', 'screech', 'leap', 'squeak', 'zap']).sort(); });
  if (!old) await page.evaluate(() => window.DDD.AUDIO.PLACE.loadBank());
  fs.mkdirSync(path.join(OUT, dir), { recursive: true });
  const rows = [], S = snd();
  for (const name of names) {
    const r = await page.evaluate(async (a) => {
      const AU = window.DDD.AUDIO, name = a[0], old = a[1], rate = a[2], lead = a[3];
      if (old) { const d = await window.__old(name, 3.4, rate); return { out: window.__b64(d), raw: null }; }
      const go = function () { AU.shift = lead; AU.play(name, 3); AU.shift = 0; };
      return { out: window.__b64((await AU.offline(3.4 + lead, rate, go)).getChannelData(0)), raw: window.__b64((await AU.offline(3.4 + lead, rate, go, true)).getChannelData(0)) };
    }, [name, !!old, rate, LEAD]);
    let d = fromB64(r.out); if (!old) d = d.subarray(Math.round((LEAD - 0.02) * rate));
    const raw = r.raw ? fromB64(r.raw) : d, end = Math.min(d.length, lastOf(d) + Math.round(0.25 * rate));
    fs.writeFileSync(path.join(OUT, dir, name + '.wav'), wav(d.subarray(0, end), rate));
    rows.push({ name, peak: db(peakOf(d)), raw: db(peakOf(raw)), a: db(S.SY.a50(d, rate)), dur: lastOf(d) / rate });
  }
  rows.sort((a, b) => b.a - a.a);
  console.log('effect        out peak   into the limiter   A 50 ms   seconds');
  for (const r of rows) console.log(r.name.padEnd(12), r.peak.toFixed(1).padStart(9), (old ? '-' : r.raw.toFixed(1)).padStart(13), r.a.toFixed(1).padStart(13), r.dur.toFixed(2).padStart(8));
  const pk = rows.map(r => r.peak).sort((a, b) => a - b), aa = rows.map(r => r.a).sort((a, b) => a - b);
  console.log(rows.length + ' effects; peaks: median ' + pk[pk.length >> 1].toFixed(1) + ', highest ' + pk[pk.length - 1].toFixed(1) + ', lowest ' + pk[0].toFixed(1) + '; loudness (A, loudest 50 ms): median ' + aa[aa.length >> 1].toFixed(1) + ', from ' + aa[0].toFixed(1) + ' to ' + aa[aa.length - 1].toFixed(1));
  fs.writeFileSync(path.join(OUT, dir + '.json'), JSON.stringify(rows));
  return rows;
}

// Each effect against each theme: by how much it clears the music in its best band, at a typical moment and a busy one.
async function over(page) {
  const S = snd(), SY = S.SY, rate = SY.RATE;
  const names = await page.evaluate(() => Object.keys(window.DDD.AUDIO.FX).sort());
  await page.evaluate(() => window.DDD.AUDIO.PLACE.loadBank());
  const themes = {}; for (const n of Object.keys(SY.songs)) { const R = SY.renderSong(n, rate); themes[n] = S.bandsOf(R.layers.base, rate); if (R.layers.palika) { const sum = Float32Array.from(R.layers.base); for (let i = 0; i < sum.length; i++) sum[i] += R.layers.palika[i]; themes[n + '+palika'] = S.bandsOf(sum, rate); } }
  const tn = Object.keys(themes).filter(n => n !== 'title'), rows = [], sg = (x) => (x >= 0 ? '+' : '') + x.toFixed(0);
  for (const name of names) {
    const b64 = await page.evaluate(async (a) => { const AU = window.DDD.AUDIO; return window.__b64((await AU.offline(3.4 + a[2], a[1], function () { AU.shift = a[2]; AU.play(a[0], 3); AU.shift = 0; }, true)).getChannelData(0)); }, [name, rate, LEAD]);
    const d = fromB64(b64), row = { name, by: {} }; let worst = 99, worstBusy = 99;
    for (const t of tn) { const c = S.clearance(d, rate, [themes[t]]); row.by[t] = c; worst = Math.min(worst, c.typical); worstBusy = Math.min(worstBusy, c.busy); }
    row.typical = worst; row.busy = worstBusy; rows.push(row);
  }
  rows.sort((a, b) => a.busy - b.busy);
  console.log('effect        ' + tn.map(t => t.padEnd(12)).join('') + '   (typical/busy moment of the theme, dB clear in the best band)');
  for (const r of rows) console.log(r.name.padEnd(12), tn.map(t => (sg(r.by[t].typical) + '/' + sg(r.by[t].busy)).padEnd(12)).join(''), r.busy < 0 ? '  <-- covered at a busy moment' : '');
  fs.writeFileSync(path.join(OUT, 'over.json'), JSON.stringify(rows));
  return rows;
}

// A stretch of a level as the game mixes it. what: 'title' or a level number.
// opts: { seconds, under, nomusic, nobed, boss, fx: [[seconds, name, arg], ...] }
async function scene(page, what, opts) {
  opts = opts || {};
  const b64 = await page.evaluate(async (a) => {
    const what = a[0], o = a[1], AU = window.DDD.AUDIO, SY = window.DDD.SYNTH, rate = 44100, secs = o.seconds || 24;
    await AU.PLACE.loadBank();
    const P = what === 'title' ? { theme: 'title', marks: [] } : what === 'ride' ? { theme: null, bed: 'metro', marks: [] } : SY.places[what], U = o.under && P.under;
    const theme = o.nomusic ? null : (o.boss ? P.bossTheme : P.theme), bedName = o.nobed ? null : U ? P.under.bed : P.bed, marks = o.nobed ? [] : U ? P.under.marks : P.marks;
    const song = theme ? SY.renderSong(theme, SY.RATE) : null, bed = bedName ? SY.renderBed(bedName, SY.RATE) : null, r = SY.rng(4321 + (+what || 0));
    const buf = await AU.offline(secs, rate, function (g) {
      const loop = function (d, to, lead, up) { const b = g.ctx.createBuffer(1, d.length, SY.RATE); b.getChannelData(0).set(d); const s = g.ctx.createBufferSource(), n = g.ctx.createGain(); s.buffer = b; s.loop = true; n.gain.setValueAtTime(0, 0); n.gain.linearRampToValueAtTime(up || 1, lead); n.gain.setValueAtTime(up || 1, secs - 0.6); n.gain.linearRampToValueAtTime(0, secs - 0.05); s.connect(n); n.connect(to); s.start(0); };
      if (song) { loop(song.layers.base, g.mus, 0.4); if (U && song.layers[P.under.layer]) loop(song.layers[P.under.layer], g.mus, 0.4); }
      if (bed) loop(bed.data, g.amb, 1.2, song ? 1 : SY.BED_ALONE);          // with no theme the place sound is brought up, as in the game
      // the place's marks, each at a time of its own choosing between its two waits (as AU.PLACE.tick does it, from fixed dice)
      (marks || []).forEach(function (m) { let t = 1 + m[1] * 0.35 * r(); while (t < secs - 3) { AU.shift = t; AU.mark(m[0], 'amb', m[3] * (0.8 + 0.2 * r()), 0.97 + 0.06 * r()); t += m[1] + (m[2] - m[1]) * r(); } });
      (o.fx || []).forEach(function (f) { if (f[0] < secs - 0.5) { AU.shift = f[0]; AU.play(f[1], f[2] == null ? 3 : f[2]); } });
      AU.shift = 0;
    });
    return window.__b64(buf.getChannelData(0));
  }, [String(what), opts]);
  return fromB64(b64);
}
// what a player does in half a minute, as sounds: [seconds, effect]
const PLAY = [[2.0, 'jump'], [2.5, 'land'], [3.4, 'shoot'], [3.75, 'hit'], [4.3, 'shoot'], [4.6, 'mkill'], [5.6, 'pickup'], [6.3, 'jump'], [6.8, 'land'], [7.4, 'pickup'], [8.6, 'hiss'], [9.4, 'shoot'], [9.8, 'hit'], [10.3, 'shoot'], [10.6, 'mkill'], [11.6, 'jump'], [12.1, 'land'],
  [13.0, 'refill', 2], [13.3, 'refill', 3], [13.6, 'refill', 4], [14.6, 'token'], [15.8, 'spit'], [16.5, 'hurt'], [17.8, 'jump'], [18.3, 'land'], [19.0, 'checkpoint'], [20.6, 'throw'], [21.4, 'shoot'], [21.8, 'splat'], [22.6, 'kulhad'], [24.5, 'jump'], [25.0, 'land'], [26.0, 'low'], [27.2, 'door']];

(async () => {
  const cmd = process.argv[2] || 'fx', args = process.argv.slice(3), file = cmd === 'fx16' ? 'dist/v16.html' : (args.find(a => a.endsWith('.html')) || 'dist/dangerous-delhi-dave.html');
  const h = await H.open(file, {});
  await h.page.evaluate(IN_PAGE);
  if (cmd === 'fx' || cmd === 'fx16') await fx(h.page, cmd === 'fx16');
  else if (cmd === 'over') await over(h.page);
  else if (cmd === 'scene' || cmd === 'tour') {
    const S = snd(), rate = 44100, say = (label, d) => console.log(label.padEnd(26), (d.length / rate).toFixed(0) + ' s', ' peak', db(peakOf(d)).toFixed(1).padStart(6), ' A', db(S.SY.aRms(d, rate)).toFixed(1).padStart(6));
    fs.mkdirSync(path.join(OUT, 'scene'), { recursive: true });
    if (cmd === 'scene') {
      const what = args[0] || '1', secs = parseFloat(args.slice(1).find(a => /^\d+(\.\d+)?$/.test(a))) || 30, o = { seconds: secs, under: args.includes('under'), nomusic: args.includes('nomusic'), nobed: args.includes('nobed'), boss: args.includes('boss'), fx: args.includes('nofx') ? [] : what === 'ride' ? [[0.6, 'metro']] : PLAY };
      const d = await scene(h.page, what, o), name = (/^\d+$/.test(what) ? 'level' + what : what) + (o.under ? '-under' : '') + (o.boss ? '-boss' : '') + (o.nomusic ? '-nomusic' : '') + (o.nobed ? '-nobed' : '') + (args.includes('nofx') ? '-nofx' : '');
      fs.writeFileSync(path.join(OUT, 'scene', name + '.wav'), wav(d, rate)); say(name, d);
    } else {
      const parts = [['title', { seconds: 12, fx: [[9.5, 'select'], [10.4, 'start']] }], ['1', { seconds: 22, fx: PLAY }], ['2', { seconds: 16, fx: PLAY }], ['2', { seconds: 12, under: true, fx: PLAY }], ['3', { seconds: 16, fx: PLAY }], ['4', { seconds: 12, fx: [[3, 'jump'], [3.5, 'land'], [8.5, 'boss']] }], ['4', { seconds: 16, boss: true, fx: [[2, 'shoot'], [2.4, 'hit'], [3.5, 'buzz'], [5, 'shoot'], [5.4, 'hit'], [6.6, 'dive'], [8, 'shoot'], [8.4, 'hit'], [12.2, 'bossdown']] }]];
      let all = [];
      for (const p of parts) { const d = await scene(h.page, p[0], p[1]); say((p[0] === 'title' ? 'title' : 'level ' + p[0]) + (p[1].under ? ' (Palika)' : '') + (p[1].boss ? ' (boss)' : ''), d); all.push(d); }
      const n = all.reduce((s, d) => s + d.length, 0), out = new Float32Array(n); let at = 0; for (const d of all) { out.set(d, at); at += d.length; }
      fs.writeFileSync(path.join(OUT, 'scene', 'tour.wav'), wav(out, rate)); say('tour', out);
    }
  }
  else if (cmd === 'ab') {
    // the same things happening, as Version 16 sounded them and as this build does. Effects only: no music, no place sound.
    const S = snd(), rate = 44100, secs = 21, evs = PLAY.filter(e => e[0] < 20).map(e => [e[0] - 1.2, e[1], e[2]]);
    fs.mkdirSync(path.join(OUT, 'scene'), { recursive: true });
    const now = await scene(h.page, '1', { seconds: secs, nomusic: true, nobed: true, fx: evs });
    fs.writeFileSync(path.join(OUT, 'scene', 'fx-v17.wav'), wav(now, rate));
    const o = await H.open('dist/v16.html', {}); await o.page.evaluate(IN_PAGE);
    const was = new Float32Array(secs * rate);
    for (const e of evs) {                     // Version 16's chain has no limiter, so its effects can be rendered one by one and added up
      const name = e[1] === 'token' ? 'pickup' : e[1];
      const d = fromB64(await o.page.evaluate(async (a) => window.__b64(await window.__old(a[0], 3, a[1])), [name, rate])), at = Math.round(e[0] * rate);
      for (let i = 0; i < d.length && at + i < was.length; i++) was[at + i] += d[i];
    }
    await o.close();
    fs.writeFileSync(path.join(OUT, 'scene', 'fx-v16.wav'), wav(was, rate));
    for (const [label, d] of [['Version 16', was], ['this build', now]]) console.log(label.padEnd(12), 'peak', db(peakOf(d)).toFixed(1).padStart(6), ' loudest 50 ms, A', db(S.SY.a50(d, rate)).toFixed(1).padStart(6));
  }
  if (h.errors.length) console.log('PAGE ERRORS', h.errors);
  await h.close();
})();
