#!/usr/bin/env node
// The synthesizer's bench. The music, the place sound and the sound marks are worked out in plain JavaScript
// (src2/synth.js, songs.js, place.js), so they can be rendered here with no browser, written out as WAV files, and
// measured. Nobody at this end can listen: this is how the sound is checked.
//   node tools/snd.js mix [theme]      each theme's voices: level, A-weighted level (how loud it sounds), against the lead
//   node tools/snd.js music [theme]    write every theme, its layers and its voices to shots/snd/music/
//   node tools/snd.js marks [name]     write every sound mark to shots/snd/marks/, with its levels
//   node tools/snd.js beds [name]      write every bed (one loop, played twice so the seam can be seen) to shots/snd/beds/
//   node tools/snd.js place <level>    60 seconds of a level's place sound: its bed with its marks at their own odds
//   node tools/snd.js heard [level]    can each place's sound marks be heard over its music? (band by band)
//   node tools/snd.js info             every theme, bed and mark as facts (JSON)
//   node tools/snd.js notes <theme>    the theme's notes as text, for drawing (tools/sndstat.py roll)
// tools/sndstat.py reads the files: levels, spectrograms, pitch.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'shots', 'snd');
const DDD = {}; global.DDD = DDD;
for (const f of ['synth.js', 'songs.js', 'place.js']) (0, eval)(fs.readFileSync(path.join(ROOT, 'src2', f), 'utf8'));
const SY = DDD.SYNTH, RATE = SY.RATE;

function wav(samples, rate) {
  const n = samples.length, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767))), 44 + i * 2);
  return b;
}
const db = (x) => 20 * Math.log10(Math.max(1e-9, x)), f1 = (x) => x.toFixed(1).padStart(6);
const save = (dir, name, d) => { fs.mkdirSync(path.join(OUT, dir), { recursive: true }); fs.writeFileSync(path.join(OUT, dir, name + '.wav'), wav(d, RATE)); };
// the loudest 50 ms, A-weighted: what a short sound amounts to
function a50(d) { return SY.a50(d, RATE); }
// Can one sound be heard over another? Nobody here can listen, so: split both into third-octave bands (which is roughly
// how the ear splits sound), and in each band set the sound at its loudest eighth of a second against what covers it
// at a typical moment and at a busy one (the median and the 90th percentile of that band over the whole of the cover).
// A sound is heard when it is about as strong as what covers it in at least one band; the figures are by how many dB
// it clears that, in its best band.
const BN = 4096, BHOP = 2048, BWIN = new Float64Array(BN); for (let i = 0; i < BN; i++) BWIN[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / BN);
const CENT = []; for (let f = 200; f < 9000; f *= Math.pow(2, 1 / 3)) CENT.push(f);
function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } for (let len = 2; len <= n; len <<= 1) { const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const a = i + k, b = a + len / 2, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } } }
// per window of an eighth of a second: the power in each band (200 Hz to 8 kHz)
function bandsOf(d, rate) {
  const out = [];
  for (let at = 0; at + BN <= d.length; at += BHOP) {
    const re = new Float64Array(BN), im = new Float64Array(BN); for (let i = 0; i < BN; i++) re[i] = d[at + i] * BWIN[i]; fft(re, im);
    const row = new Float64Array(CENT.length);
    for (let k = 1; k < BN / 2; k++) { const f = k * rate / BN, b = Math.round(Math.log2(f / 200) * 3); if (b >= 0 && b < CENT.length) row[b] += re[k] * re[k] + im[k] * im[k]; }
    out.push(row);
  }
  return out;
}
const pct = (rows, b, p) => { const v = rows.map(r => r[b]).sort((x, y) => x - y); return v[Math.min(v.length - 1, Math.floor(v.length * p))]; };
// d: the sound (a little silence is put round it); covers: lists of band rows that sound at once (a theme, a bed)
function clearance(d, rate, covers) {
  const pad = new Float32Array(d.length + BN); pad.set(d, BN / 2);
  const mk = bandsOf(pad, rate); let best = [-99, 0], busy = [-99, 0];
  for (let b = 0; b < CENT.length; b++) {
    const top = Math.max(...mk.map(r => r[b])); let c5 = 0, c9 = 0;
    covers.forEach((rows, i) => { c5 += pct(rows, b, 0.5); c9 += pct(rows, b, i === 0 ? 0.9 : 0.5); });
    const s = 10 * Math.log10(top / c5), s9 = 10 * Math.log10(top / c9); if (s > best[0]) best = [s, CENT[b]]; if (s9 > busy[0]) busy = [s9, CENT[b]];
  }
  return { typical: best[0], typicalHz: Math.round(best[1]), busy: busy[0], busyHz: Math.round(busy[1]) };
}
// Each place's sound marks against its music (with the place's bed under it). S: a synthesizer (this one, or a page's).
function heard(S, only) {
  const rate = S.RATE, cache = {}, song = (n) => cache['s' + n] || (cache['s' + n] = bandsOf(S.renderSong(n, rate).layers.base, rate)), bed = (n) => cache['b' + n] || (cache['b' + n] = bandsOf(S.renderBed(n, rate).data, rate));
  const rows = [];
  for (const id of Object.keys(S.places)) {
    if (only && String(only) !== id) continue;
    const P = S.places[id], th = P.theme || null;
    for (const m of P.marks) {
      const d = Float32Array.from(S.renderMark(m[0], rate)); for (let i = 0; i < d.length; i++) d[i] *= m[3] * 0.9;   // 0.9: the middle of the levels it is played at
      const up = S.BED_ALONE || 1, alone = bed(P.bed).map(r => r.map(x => x * up * up));          // with no theme the bed is brought up
      const c = th ? clearance(d, rate, [song(th), bed(P.bed)]) : { typical: null, busy: null }, a = clearance(d, rate, [alone]);
      rows.push({ level: id, mark: m[0], at: m[3], theme: th, bed: P.bed, typical: c.typical, typicalHz: c.typicalHz, busy: c.busy, busyHz: c.busyHz, alone: a.typical, aloneHz: a.typicalHz });
    }
  }
  return rows;
}
module.exports = { SY, RATE, wav, db, a50, save, OUT, heard, bandsOf, clearance };
if (require.main !== module) return;

const cmd = process.argv[2] || 'mix', arg = process.argv[3];
if (cmd === 'mix' || cmd === 'music') {
  for (const name of Object.keys(SY.songs)) {
    if (arg && arg !== name) continue;
    const t0 = Date.now(), R = SY.renderSong(name, RATE), ms = Date.now() - t0, S = SY.songs[name], base = R.layers.base;
    console.log(name.padEnd(8), R.len.toFixed(1) + ' s  in ' + ms + ' ms  gain ' + R.gain.toFixed(2) + '   mix: peak' + f1(db(SY.peak(base))) + '  raw' + f1(db(SY.rms(base))) + '  A' + f1(db(SY.aRms(base, RATE))));
    const vs = Object.keys(S.voices).map(v => { const d = SY.renderVoice(name, v, RATE); for (let i = 0; i < d.length; i++) d[i] *= R.gain; return { v, d, raw: db(SY.rms(d)), a: db(SY.aRms(d, RATE)), peak: db(SY.peak(d)) }; });
    const lead = vs.find(v => v.v === 'lead') || vs[0];
    for (const v of vs) console.log('   ' + v.v.padEnd(8) + S.voices[v.v][0].padEnd(7) + String(S.voices[v.v][1]).padEnd(6) + 'peak' + f1(v.peak) + '  raw' + f1(v.raw) + ' (' + (v.raw - lead.raw >= 0 ? '+' : '') + (v.raw - lead.raw).toFixed(1) + ')  A' + f1(v.a) + ' (' + (v.a - lead.a >= 0 ? '+' : '') + (v.a - lead.a).toFixed(1) + ')');
    if (cmd === 'music') {
      let sum = null;
      for (const l in R.layers) { save('music', name + (l === 'base' ? '' : '-' + l), R.layers[l]); if (!sum) sum = Float32Array.from(R.layers[l]); else for (let i = 0; i < sum.length; i++) sum[i] += R.layers[l][i]; }
      if (Object.keys(R.layers).length > 1) save('music', name + '-all', sum);
      for (const v of vs) save('music', name + '.' + v.v, v.d);
    }
  }
} else if (cmd === 'marks') {
  const rows = [];
  for (const name of Object.keys(SY.marks)) {
    if (arg && arg !== name) continue;
    const t0 = Date.now(), d = SY.renderMark(name, RATE), ms = Date.now() - t0; save('marks', name, d);
    let last = 0; for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > 2e-4) last = i;
    rows.push({ name, len: d.length / RATE, used: last / RATE, peak: db(SY.peak(d)), a50: db(a50(d)), ms });
  }
  console.log('mark       seconds  sounding   peak  A 50ms   made in');
  for (const r of rows) console.log(r.name.padEnd(10), r.len.toFixed(2).padStart(6), r.used.toFixed(2).padStart(9), f1(r.peak), f1(r.a50), String(r.ms).padStart(6) + ' ms');
} else if (cmd === 'beds') {
  console.log('bed       seconds   peak    raw      A   seam   made in');
  for (const name of Object.keys(SY.beds)) {
    if (arg && arg !== name) continue;
    const t0 = Date.now(), R = SY.renderBed(name, RATE), ms = Date.now() - t0, d = R.data, twice = new Float32Array(d.length * 2); twice.set(d); twice.set(d, d.length);
    save('beds', name, twice);
    // the seam: the jump from the last sample to the first, against the largest jump between neighbours anywhere else
    let big = 0; for (let i = 1; i < d.length; i++) big = Math.max(big, Math.abs(d[i] - d[i - 1]));
    console.log(name.padEnd(8), R.len.toFixed(1).padStart(7), f1(db(SY.peak(d))), f1(db(SY.rms(d))), f1(db(SY.aRms(d, RATE))), (Math.abs(d[0] - d[d.length - 1]) / big).toFixed(2).padStart(6), String(ms).padStart(6) + ' ms');
  }
} else if (cmd === 'place') {
  const P = SY.places[arg || '1'], secs = 60, under = process.argv[4] === 'under' && P.under, bedName = under ? P.under.bed : P.bed, marks = under ? P.under.marks : P.marks;
  const bed = SY.renderBed(bedName, RATE).data, out = new Float32Array(secs * RATE), r = SY.rng(1234 + (+arg || 1));
  for (let i = 0; i < out.length; i++) out[i] = bed[i % bed.length];
  const log = [];
  for (const m of marks) {
    const d = SY.renderMark(m[0], RATE); let t = m[1] * 0.5 * r();
    for (;;) { t += m[1] + (m[2] - m[1]) * r(); if (t > secs - 4) break; const at = Math.round(t * RATE); for (let i = 0; i < d.length && at + i < out.length; i++) out[at + i] += m[3] * d[i]; log.push(t.toFixed(1) + ' ' + m[0]); }
  }
  save('place', 'level' + (arg || '1') + (under ? '-under' : ''), out);
  console.log('level', arg || '1', under ? '(underground)' : '', 'bed', bedName, '| peak', f1(db(SY.peak(out))), ' A', f1(db(SY.aRms(out, RATE))), '| marks at', log.sort((a, b) => parseFloat(a) - parseFloat(b)).join(', '));
} else if (cmd === 'heard') {
  const sg = (x) => (x >= 0 ? '+' : '') + x.toFixed(1);
  if (process.argv.includes('json')) { console.log(JSON.stringify(heard(SY, arg === 'json' ? null : arg))); return; }
  console.log('level  mark      at     over the music: typical / busy moment (best band)      over the place sound alone');
  for (const r of heard(SY, arg)) console.log(('  ' + r.level).padEnd(7) + r.mark.padEnd(10) + String(r.at).padEnd(6) + (r.theme ? (sg(r.typical) + ' dB at ' + r.typicalHz + ' Hz / ' + sg(r.busy) + ' dB at ' + r.busyHz + ' Hz  (' + r.theme + ')').padEnd(56) : '(no theme in this place)'.padEnd(56)) + sg(r.alone) + ' dB at ' + r.aloneHz + ' Hz');
} else if (cmd === 'info') {
  // every theme, bed and mark as facts, for the plan page
  const out = { rate: RATE, themes: [], beds: [], marks: [] };
  for (const name of Object.keys(SY.songs)) { const S = SY.songs[name], C = SY.compile(name), t0 = Date.now(), R = SY.renderSong(name, RATE), ms = Date.now() - t0; out.themes.push({ name, title: S.title, bpm: S.bpm, swing: S.swing || 0, bars: C.steps / (S.bar || 16), seconds: C.len, notes: C.events.length, voices: Object.keys(S.voices).map(v => [v, S.voices[v][0], S.voices[v][2] || 'base']), layers: Object.keys(R.layers), a: db(SY.aRms(R.layers.base, RATE)), peak: db(SY.peak(R.layers.base)), ms }); }
  for (const name of Object.keys(SY.beds)) { const R = SY.renderBed(name, RATE); out.beds.push({ name, seconds: R.len, a: db(SY.aRms(R.data, RATE)), peak: db(SY.peak(R.data)) }); }
  for (const name of Object.keys(SY.marks)) { const d = SY.renderMark(name, RATE); let last = 0; for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > 2e-4) last = i; out.marks.push({ name, seconds: last / RATE, peak: db(SY.peak(d)), a50: db(a50(d)), lvl: SY.marks[name].lvl }); }
  out.places = SY.places; out.bedAlone = SY.BED_ALONE; out.level = SY.LEVEL;
  console.log(JSON.stringify(out));
} else if (cmd === 'notes') {
  const C = SY.compile(arg), S = SY.songs[arg];
  console.log(JSON.stringify({ name: arg, title: S.title, bpm: S.bpm, steps: C.steps, bar: S.bar || 16, len: C.len, voices: S.voices, events: C.events.map(e => ({ s: e.step, l: e.len, v: e.voice, n: e.notes ? e.notes.map(n => n + (S.voices[e.voice][3] || 0)) : null, d: e.drum || null, f: e.from })) }));
}
