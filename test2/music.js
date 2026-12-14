// Music, place sound, sound marks and the mix (pass 9). Nobody at this end can listen, so everything here is read as
// numbers: a theme's notation adds up; its lead plays the pitches that were written; every theme, bed and mark
// renders, the same every time, at its own level, and a loop comes round without a click; every level has its
// sound; each sound mark stands out of its place's music in at least one band of the ear; the effects are louder than
// Version 16's by a measured amount and their loudness no longer spans 34 dB; nothing the game
// can do pushes the output past full level; each of the three levels moves only its own bus; a hidden page is
// silent; and the game asks for the right scene and the right cue at each turn.
// (It cannot tell whether a tune is any good, or whether the koel sounds like a koel.)
const H = require('./harness');

module.exports = {
  name: 'music, place sound and the mix',
  async run(page) {
    const res = [], ok = (name, cond, info) => { res.push({ name, ok: !!cond, info: info == null ? '' : String(info) }); return !!cond; };

    // ================= the themes
    const th = await page.evaluate(() => {
      const SY = window.DDD.SYNTH, db = (x) => 20 * Math.log10(Math.max(1e-9, x)), out = { songs: [], bad: '', pitch: [] };
      const sum = (d) => { let s = 0, ok = true; for (let i = 0; i < d.length; i += 97) { s = (s * 31 + Math.round(d[i] * 1e6)) | 0; if (!isFinite(d[i])) ok = false; } return ok ? s : NaN; };
      for (const name of Object.keys(SY.songs)) {
        const row = { name };
        try {
          const C = SY.compile(name), S = SY.songs[name], t0 = performance.now(), R = SY.renderSong(name, SY.RATE), ms = performance.now() - t0, d = R.layers.base;
          let big = 0; for (let i = 1; i < d.length; i++) big = Math.max(big, Math.abs(d[i] - d[i - 1]));
          Object.assign(row, { len: C.len, bars: C.steps / (S.bar || 16), notes: C.events.length, ms, a: db(SY.aRms(d, SY.RATE)), peak: db(SY.peak(d)), seam: Math.abs(d[0] - d[d.length - 1]) / big, n: d.length, want: Math.round(C.len * SY.RATE), layers: Object.keys(R.layers), sum: sum(d), again: sum(SY.renderSong(name, SY.RATE).layers.base) });
          // the lead alone: the pitch of up to ten of its longer notes, by autocorrelation
          const lead = SY.renderVoice(name, 'lead', SY.RATE), sh = S.voices.lead[3] || 0, notes = C.events.filter(e => e.voice === 'lead' && e.notes && e.from == null && e.dur >= 0.2), pick = notes.filter((e, i) => i % Math.max(1, Math.floor(notes.length / 10)) === 0).slice(0, 10);
          for (const e of pick) {
            const f = SY.hz(e.notes[0] + sh), per = SY.RATE / f, i0 = Math.round((e.t + Math.min(0.09, e.dur * 0.4)) * SY.RATE), W = Math.round(0.045 * SY.RATE);
            let best = -2, bl = 0; const c = [];
            for (let l = Math.floor(per * 0.6); l <= Math.ceil(per * 1.7); l++) { let s = 0, ea = 0, eb = 0; for (let k = 0; k < W; k++) { const a = lead[i0 + k], b = lead[i0 + k + l]; s += a * b; ea += a * a; eb += b * b; } const v = s / Math.sqrt(ea * eb + 1e-20); c[l] = v; if (v > best) { best = v; bl = l; } }
            const y0 = c[bl - 1], y1 = c[bl], y2 = c[bl + 1], lag = y0 != null && y2 != null ? bl + 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2) : bl;
            out.pitch.push({ name, cents: 1200 * Math.log2((SY.RATE / lag) / f), r: best });
          }
        } catch (e) { row.err = String(e && e.message || e); }
        out.songs.push(row);
      }
      // a bar that is one step short must be refused
      SY.songs.__bad = { bpm: 100, voices: { lead: ['sq', 1] }, order: ['A'], parts: { A: { lead: ['c5:4 d5:4 e5:4 f5:3'] } } };
      try { SY.compile('__bad'); out.bad = 'compiled'; } catch (e) { out.bad = String(e.message); }
      delete SY.songs.__bad;
      return out;
    });
    const names = th.songs.map(s => s.name), fx1 = (x, d) => typeof x === 'number' && isFinite(x) ? x.toFixed(d == null ? 1 : d) : '?';      // (a theme that would not compile has no numbers)
    ok('the themes are there: the title, Purani Dilli, Connaught Place, the baoli and the bosses', ['title', 'purani', 'cp', 'baoli', 'boss'].every(n => names.includes(n)), names.join(', '));
    ok('every theme\'s notation adds up: each bar of each voice is a whole bar', th.songs.every(s => !s.err), th.songs.filter(s => s.err).map(s => s.name + ': ' + s.err).join(' | ') || th.songs.map(s => s.name + ' ' + s.bars + ' bars, ' + s.notes + ' notes').join('; '));
    ok('the check can tell: a bar one step short is refused', /steps long/.test(th.bad), th.bad);
    ok('every theme renders, the same every time, with no bad numbers in it', th.songs.every(s => !s.err && s.n === s.want && isFinite(s.sum) && s.sum === s.again), th.songs.map(s => s.name + ' ' + Math.round(s.ms) + ' ms').join(', '));
    ok('every theme comes out at one loudness: 26 dB under full level, A-weighted, give or take 1.5', th.songs.every(s => s.a > -27.6 && s.a < -25.4), th.songs.map(s => s.name + ' ' + fx1(s.a)).join(', '));
    ok('no theme peaks within 8 dB of full level: clear of the limiter on its own', th.songs.every(s => s.peak <= -7.9), th.songs.map(s => s.name + ' ' + fx1(s.peak)).join(', '));
    ok('every theme loops without a click: the jump across the seam is smaller than the jumps inside it', th.songs.every(s => s.seam < 1), th.songs.map(s => s.name + ' ' + fx1(s.seam, 2)).join(', '));
    ok('Connaught Place has its Palika layer, rendered beside the rest', (th.songs.find(s => s.name === 'cp') || {}).layers && th.songs.find(s => s.name === 'cp').layers.join(',') === 'base,palika', JSON.stringify((th.songs.find(s => s.name === 'cp') || {}).layers));
    const worst = th.pitch.reduce((a, p) => Math.max(a, Math.abs(p.cents)), 0);
    ok('each lead plays the pitches that were written: ' + th.pitch.length + ' notes, each within 30 cents', th.pitch.length >= 30 && worst < 30 && th.pitch.every(p => p.r > 0.8), 'furthest out ' + worst.toFixed(1) + ' cents');

    // ================= marks, beds and the table of places
    const pl = await page.evaluate(() => {
      const D = window.DDD, SY = D.SYNTH, db = (x) => 20 * Math.log10(Math.max(1e-9, x)), out = { marks: [], beds: [], places: [], total: 0 };
      for (const name of Object.keys(SY.marks)) {
        const d = SY.renderMark(name, SY.RATE), pk = SY.peak(d); let fin = true, last = 0, first = -1;
        for (let i = 0; i < d.length; i++) { if (!isFinite(d[i])) fin = false; if (Math.abs(d[i]) > pk * 0.02) { last = i; if (first < 0) first = i; } }
        out.marks.push({ name, fin, off: db(pk / SY.marks[name].lvl), head: Math.abs(d[0]) / pk, tail: Math.abs(d[d.length - 1]) / pk, sec: (last - first) / SY.RATE, len: d.length / SY.RATE });
      }
      for (const name of Object.keys(SY.beds)) {
        const R = SY.renderBed(name, SY.RATE), d = R.data; let big = 0, fin = true; for (let i = 1; i < d.length; i++) { big = Math.max(big, Math.abs(d[i] - d[i - 1])); if (!isFinite(d[i])) fin = false; }
        out.beds.push({ name, fin, off: db(SY.aRms(d, SY.RATE) / SY.beds[name].lvl), a: db(SY.aRms(d, SY.RATE)), peak: db(SY.peak(d)), seam: Math.abs(d[0] - d[d.length - 1]) / big, len: R.len }); out.total += d.length * 4;
      }
      for (const L of D.LEVELS2) {
        const P = SY.places[L.id], bad = [];
        if (!P) { out.places.push({ id: L.id, bad: ['no entry'] }); continue; }
        if (P.theme && !SY.songs[P.theme]) bad.push('theme ' + P.theme); if (P.bossTheme && !SY.songs[P.bossTheme]) bad.push('boss theme ' + P.bossTheme);
        if (!P.theme && !P.bossTheme) bad.push('no theme'); if (L.arena && !P.bossTheme) bad.push('an arena with no boss theme');
        if (!SY.beds[P.bed]) bad.push('bed ' + P.bed);
        const lists = [P.marks].concat(P.under ? [P.under.marks] : []);
        lists.forEach(l => (l || []).forEach(m => { if (!SY.marks[m[0]] || !(m[1] > 0 && m[2] > m[1] && m[3] > 0 && m[3] <= 1.5 && SY.marks[m[0]].lvl * m[3] <= 0.2)) bad.push('mark ' + m.join('/')); }));
        if (P.under) { if (!SY.beds[P.under.bed]) bad.push('bed ' + P.under.bed); if (SY.layers(P.theme).indexOf(P.under.layer) < 0) bad.push('layer ' + P.under.layer); if (!(P.under.row > 0 && P.under.row < L.map.length)) bad.push('row ' + P.under.row); }
        out.places.push({ id: L.id, theme: P.theme || '(' + P.bossTheme + ')', bed: P.bed, marks: (P.marks || []).map(m => m[0]).join('+'), bad });
      }
      return out;
    });
    ok('every sound mark renders at its own level, starting and ending in silence', pl.marks.length >= 18 && pl.marks.every(m => m.fin && Math.abs(m.off) < 0.3 && m.head < 0.05 && m.tail < 0.02 && m.sec > 0.03), pl.marks.length + ' marks: ' + pl.marks.map(m => m.name).join(', '));
    ok('the fourteen sound marks of the plan are all there', ['horn', 'auto', 'bell', 'bus', 'metro', 'cooker', 'dhol', 'band', 'chai', 'coin', 'koel', 'crow', 'kite', 'growl', 'crackers'].every(n => pl.marks.some(m => m.name === n)), '');
    ok('every bed renders at its own level and loops without a click', pl.beds.length >= 6 && pl.beds.every(b => b.fin && Math.abs(b.off) < 0.3 && b.seam < 1 && b.peak < -15), pl.beds.map(b => b.name + ' ' + b.a.toFixed(1) + ' dB, seam ' + b.seam.toFixed(2)).join('; '));
    ok('a bed is a quiet thing: each sits 11 dB or more under the music', pl.beds.every(b => b.a < -37), pl.beds.map(b => b.a.toFixed(1)).join(', '));
    ok('every level has a theme (or a boss\'s), a bed and marks that exist', pl.places.length === 8 && pl.places.every(p => p.bad.length === 0), pl.places.map(p => p.id + ': ' + (p.bad.length ? p.bad.join(', ') : p.theme + ' / ' + p.bed + ' / ' + p.marks)).join('; '));

    // ================= the effects, against Version 16
    const FXM = async (pg, isNew) => pg.evaluate(async (isNew) => {
      const AU = window.DDD.AUDIO, db = (x) => 20 * Math.log10(Math.max(1e-9, x));
      // A-weighting, written out here so that Version 16's page can be measured the same way
      const aWeigh = (d, rate) => { const TAU = Math.PI * 2, hp = [20.6, 20.6, 107.7, 737.9].map(f => Math.exp(-TAU * f / rate)), lp = [12194, 12194].map(f => Math.exp(-TAU * f / rate)), w = TAU * 1000 / rate, cr = Math.cos(w), ci = Math.sin(w); let g = 1; hp.forEach(c => { g *= c * Math.sqrt((1 - cr) ** 2 + ci * ci) / Math.sqrt((1 - c * cr) ** 2 + (c * ci) ** 2); }); lp.forEach(a => { g *= (1 - a) / Math.sqrt((1 - a * cr) ** 2 + (a * ci) ** 2); }); const x1 = [0, 0, 0, 0], y1 = [0, 0, 0, 0], l1 = [0, 0], out = new Float32Array(d.length); for (let i = 0; i < d.length; i++) { let x = d[i]; for (let k = 0; k < 4; k++) { const y = hp[k] * (y1[k] + x - x1[k]); x1[k] = x; y1[k] = y; x = y; } for (let k = 0; k < 2; k++) { l1[k] += (1 - lp[k]) * (x - l1[k]); x = l1[k]; } out[i] = x / g; } return out; };
      const a50 = (d, rate) => { const w = aWeigh(d, rate), n = Math.round(0.05 * rate); let best = 0; for (let i = 0; i + n <= w.length; i += n >> 1) { let s = 0; for (let k = i; k < i + n; k++) s += w[k] * w[k]; best = Math.max(best, Math.sqrt(s / n)); } return best; };
      const NAMES = ['jump', 'land', 'pickup', 'kulhad', 'shoot', 'empty', 'refill', 'full', 'tink', 'drip', 'low', 'dry', 'water', 'hit', 'mkill', 'absorb', 'settle', 'groan', 'throw', 'hiss', 'die', 'hurt', 'doorin', 'doorout', 'door', 'extralife', 'menu', 'select', 'start', 'gameover', 'victory', 'boss', 'bossdown', 'unlock', 'locked', 'spit', 'buzz', 'dive', 'thud', 'boom', 'rumble', 'cough', 'cure', 'chatter', 'wail', 'splat', 'combo', 'cheer', 'flutter', 'moo', 'shatter', 'checkpoint', 'screech', 'leap', 'squeak'];
      const rows = [], rate = 44100;
      if (isNew) await AU.PLACE.loadBank();
      for (const name of NAMES) {
        let d;
        // (half a second in: the browser's limiter takes a few milliseconds to come up to its gain at the very start of a
        // rendering, and a tick that sounded there would read 3 dB low. In play the limiter has long been running.)
        let raw = null;
        if (isNew) { d = (await AU.offline(3.1, rate, function () { AU.shift = 0.5; AU.play(name, 3); AU.shift = 0; })).getChannelData(0); raw = (await AU.offline(3.1, rate, function () { AU.shift = 0.5; AU.play(name, 3); AU.shift = 0; }, true)).getChannelData(0); }
        else {                      // Version 16: its own chain, built by hand on an offline context (0.11, a 4.2 kHz low-pass, out)
          const ctx = new OfflineAudioContext(1, rate * 2.6, rate), keep = [AU.ctx, AU.master, AU.noise, AU.muted];
          AU.ctx = ctx; AU.muted = false; AU.master = ctx.createGain(); AU.master.gain.value = 0.11;
          const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200; AU.master.connect(lp); lp.connect(ctx.destination);
          const buf = ctx.createBuffer(1, rate * 0.5, rate), ch = buf.getChannelData(0); let s = 12345; for (let i = 0; i < ch.length; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; ch[i] = (s >>> 0) / 2147483648 - 1; } AU.noise = buf;
          AU.play(name, 3); d = (await ctx.startRendering()).getChannelData(0); AU.ctx = keep[0]; AU.master = keep[1]; AU.noise = keep[2]; AU.muted = keep[3];
        }
        let pk = 0, rp = 0; for (let i = 0; i < d.length; i++) pk = Math.max(pk, Math.abs(d[i])); if (raw) for (let i = 0; i < raw.length; i++) rp = Math.max(rp, Math.abs(raw[i]));
        rows.push({ name, peak: db(pk), a: db(a50(d, rate)), raw: raw ? db(rp) : db(pk) });
      }
      return rows;
    }, isNew);
    const fxNew = await FXM(page, true);
    const old = await H.open('dist/v16.html', {}); const fxOld = await FXM(old.page, false); await old.close();
    const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1], rng = (a) => Math.max(...a) - Math.min(...a);
    const pN = fxNew.map(r => r.peak), pO = fxOld.map(r => r.peak), aN = fxNew.map(r => r.a), aO = fxOld.map(r => r.a);
    const rN = fxNew.map(r => r.raw), byName = (rows, n) => rows.find(r => r.name === n);
    ok('the effects are louder: a typical one by 15 to 19 dB', med(pN) - med(pO) > 15 && med(pN) - med(pO) < 19 && med(aN) - med(aO) > 15 && med(aN) - med(aO) < 21, 'typical peak ' + med(pO).toFixed(1) + ' dB under full level on Version 16, ' + med(pN).toFixed(1) + ' now; as loudness ' + med(aO).toFixed(1) + ' and ' + med(aN).toFixed(1));
    ok('an effect that was already heard is up by the plain 15.5 dB: four times the level, and the limiter\'s 3.4 dB', ['pickup', 'jump', 'select', 'kulhad', 'victory', 'die', 'unlock'].every(n => Math.abs(byName(fxNew, n).a - byName(fxOld, n).a - 15.5) < 0.4), ['pickup', 'jump', 'die'].map(n => n + ' +' + (byName(fxNew, n).a - byName(fxOld, n).a).toFixed(1)).join(', '));
    ok('no effect alone reaches the limiter (its threshold is 6 dB under full level), so none comes out above 3 dB under', Math.max(...rN) < -6.5 && Math.max(...pN) < -3.1 && Math.max(...pN) > -9, 'the strongest goes in at ' + Math.max(...rN).toFixed(1) + ' dB and comes out at ' + Math.max(...pN).toFixed(1) + ' (' + fxNew.find(r => r.peak === Math.max(...pN)).name + '); on Version 16 the strongest came out at ' + Math.max(...pO).toFixed(1));
    const srt = (a) => a.slice().sort((x, y) => x - y), mid80 = (a) => srt(a)[Math.round((a.length - 1) * 0.9)] - srt(a)[Math.round((a.length - 1) * 0.1)];
    ok('the quiet ones are heard: 55 effects spanned ' + rng(aO).toFixed(0) + ' dB of loudness on Version 16 and span under 27 now', rng(aN) < 27 && rng(aO) > 32 && rng(aO) - rng(aN) > 8 && mid80(aN) < 14 && mid80(aO) > 22, 'now ' + rng(aN).toFixed(1) + ' dB, from ' + fxNew.find(r => r.a === Math.min(...aN)).name + ' at ' + Math.min(...aN).toFixed(1) + ' to ' + fxNew.find(r => r.a === Math.max(...aN)).name + ' at ' + Math.max(...aN).toFixed(1) + '; leaving out the five loudest and the five quietest, ' + mid80(aO).toFixed(1) + ' dB then and ' + mid80(aN).toFixed(1) + ' now');
    const warn = ['spit', 'throw', 'hiss', 'flutter', 'buzz', 'dive', 'screech', 'cough', 'rumble', 'groan', 'wail', 'low', 'dry'];
    ok('every warning sound is within 12 dB of a pickup\'s loudness (on Version 16 the spit was 29 dB under it)', warn.every(n => byName(fxNew, n).a > byName(fxNew, 'pickup').a - 12) && byName(fxOld, 'spit').a < byName(fxOld, 'pickup').a - 26, warn.map(n => n + ' ' + fxNew.find(r => r.name === n).a.toFixed(0) + ' (was ' + fxOld.find(r => r.name === n).a.toFixed(0) + ')').join(', '));

    // the sound marks that stand in for an effect: each as loud as its job needs (through the whole chain, as the effects above)
    const mfx = await page.evaluate(async () => {
      const AU = window.DDD.AUDIO, SY = window.DDD.SYNTH, db = (x) => 20 * Math.log10(Math.max(1e-9, x)), rate = 44100, out = {};
      await AU.PLACE.loadBank();
      for (const name of ['pickup', 'token', 'extralife', 'checkpoint', 'bhoot', 'smognear', 'lesson', 'metro', 'crackers', 'door']) { const go = function () { AU.shift = 0.5; AU.play(name, 3); AU.shift = 0; }, d = (await AU.offline(3.7, rate, go)).getChannelData(0), r = (await AU.offline(3.7, rate, go, true)).getChannelData(0); out[name] = { peak: db(SY.peak(d)), a: db(SY.a50(d, rate)), raw: db(SY.peak(r)) }; }
      const dgo = function () { AU.shift = 0.5; AU.mark('dhol', 'fx', 1.2); AU.shift = 0; }, dh = (await AU.offline(3.7, rate, dgo)).getChannelData(0), dr = (await AU.offline(3.7, rate, dgo, true)).getChannelData(0); out.dhol = { peak: db(SY.peak(dh)), a: db(SY.a50(dh, rate)), raw: db(SY.peak(dr)) };
      return out;
    });
    const near = (n, lo, hi) => mfx[n].a >= lo && mfx[n].a <= hi, lst = (ns) => ns.map(n => n + ' ' + mfx[n].a.toFixed(1)).join(', ');
    ok('a token\'s coin and an extra life\'s band are as loud as a pickup (within 3 dB)', Math.abs(mfx.token.a - mfx.pickup.a) < 3 && Math.abs(mfx.extralife.a - mfx.pickup.a) < 3, lst(['pickup', 'token', 'extralife']));
    ok('the chai glasses, the Metro\'s chime and the dhol sit a step under the rewards; the growl, the smog and the crackers with the warnings; the lesson\'s tap under those', near('checkpoint', -19.5, -15.5) && near('metro', -19.5, -15.5) && near('dhol', -21, -16) && near('bhoot', -22, -17) && near('smognear', -22, -17) && near('crackers', -22, -17) && near('lesson', -25, -20), lst(['checkpoint', 'metro', 'dhol', 'bhoot', 'smognear', 'crackers', 'lesson']));
    ok('none of them alone reaches the limiter either', Object.keys(mfx).every(n => mfx[n].raw < -6.5), Object.keys(mfx).map(n => n + ' ' + mfx[n].raw.toFixed(1)).join(', '));

    // Can a place's marks be heard over its music? The page's own synthesizer is run here, outside the browser, and each
    // mark is set against its place's theme band by band (tools/snd.js says how).
    const mods = await page.evaluate(() => [window.DDD.SYNTH_MOD, window.DDD.SONGS_MOD, window.DDD.PLACE_MOD].map(String));
    const X = {}; mods.forEach(src => (0, eval)('(' + src + ')')(X));
    const hd = require('../tools/snd.js').heard(X.SYNTH), withTheme = hd.filter(r => r.theme), sg = (x) => (x >= 0 ? '+' : '') + x.toFixed(1);
    ok('every sound mark of a place stands out of that place\'s music: by 5 dB or more at a typical moment, and never more than 3 dB under it at a busy one', hd.length >= 14 && withTheme.length >= 10 && withTheme.every(r => r.typical >= 5 && r.busy >= -3), withTheme.map(r => r.level + ' ' + r.mark + ' ' + sg(r.typical) + '/' + sg(r.busy)).join(', '));
    ok('and out of the place sound where that is all there is (brought up, as it is with no theme): by 5 dB or more', hd.every(r => r.alone >= 5), hd.map(r => r.level + ' ' + r.mark + ' ' + sg(r.alone)).join(', '));

    // ================= the mix: nothing clips, and ordinary play is left alone by the limiter
    const mix = await page.evaluate(async () => {
      const AU = window.DDD.AUDIO, SY = window.DDD.SYNTH, db = (x) => 20 * Math.log10(Math.max(1e-9, x)), rate = 44100, out = {};
      await AU.PLACE.loadBank();
      const song = SY.renderSong('boss', SY.RATE), bed = SY.renderBed('lodhi', SY.RATE);
      const scene = (raw, fx) => AU.offline(5, rate, function (g) {
        [[song.layers.base, g.mus], [bed.data, g.amb]].forEach(function (p) { const b = g.ctx.createBuffer(1, p[0].length, SY.RATE); b.getChannelData(0).set(p[0]); const s = g.ctx.createBufferSource(); s.buffer = b; s.loop = true; s.connect(p[1]); s.start(0); });
        AU.shift = 2.5; fx.forEach(function (n) { AU.play(n, 3); }); AU.shift = 0;
      }, raw).then(b => b.getChannelData(0));
      const pk = (d, t0, t1) => { let p = 0; for (let i = Math.round(t0 * rate); i < Math.round(t1 * rate); i++) p = Math.max(p, Math.abs(d[i])); return p; };
      const loud = ['boom', 'bossdown', 'die', 'kulhad', 'extralife', 'door', 'mkill', 'hurt', 'boss', 'rumble'];
      const a = await scene(false, loud), b = await scene(true, loud), c = await scene(false, ['jump', 'shoot']), d = await scene(true, ['jump', 'shoot']);
      out.worst = pk(a, 0, 5); out.worstRaw = pk(b, 0, 5); out.quiet = pk(a, 0.5, 2.4); out.play = pk(c, 2.5, 2.8); out.playRaw = pk(d, 2.5, 2.8);
      // the same pile-up with all three levels at their top step
      const mk0 = Object.assign({}, AU.MIX); AU.MIX = { fx: mk0.fx * 1.6, mus: mk0.mus * 1.6, amb: mk0.amb * 1.6 }; const e = await scene(false, loud), f = await scene(true, loud); AU.MIX = mk0; out.loud = pk(e, 0, 5); out.loudRaw = pk(f, 0, 5);
      out.musicA = db(SY.aRms(a.subarray(Math.round(0.5 * rate), Math.round(2.4 * rate)), rate));
      // each level control moves only its own bus
      // (the effect by itself: the same scene with it and without it, with no limiter, so that the difference is the effect and nothing else)
      const solo = async (bus, pos) => { const mixKeep = Object.assign({}, AU.MIX), STEP = AU.STEP; AU.MIX = { fx: mixKeep.fx * STEP[bus === 'fx' ? pos : 3], mus: mixKeep.mus * STEP[bus === 'mus' ? pos : 3], amb: mixKeep.amb * STEP[bus === 'amb' ? pos : 3] }; const x = await scene(true, ['pickup']), x0 = await scene(true, []); AU.MIX = mixKeep; const dif = new Float32Array(x.length); for (let i = 0; i < x.length; i++) dif[i] = x[i] - x0[i]; return { music: pk(x0, 0.5, 2.4), fx: pk(dif, 2.5, 2.7) }; };
      out.base = await solo('mus', 3); out.musOff = await solo('mus', 0); out.musHalf = await solo('mus', 2); out.fxOff = await solo('fx', 0); out.fxUp = await solo('fx', 4); out.ambOff = await solo('amb', 0);
      // the place sound by itself: the bed with no music and no effect
      const bedOnly = async (pos) => { const mixKeep = Object.assign({}, AU.MIX); AU.MIX = { fx: mixKeep.fx, mus: 0, amb: mixKeep.amb * AU.STEP[pos] }; const x = await scene(true, []); AU.MIX = mixKeep; return pk(x, 0.5, 4.5); };
      out.ambOnly = { base: await bedOnly(3), off: await bedOnly(0), up: await bedOnly(4) };
      return out;
    });
    const dB = (x) => 20 * Math.log10(Math.max(1e-9, x));
    ok('nothing clips: a boss\'s theme, the garden and ten of the loudest effects at one instant stay under full level', mix.worst < 0.98 && mix.worstRaw > 1.5, 'the output peaks at ' + mix.worst.toFixed(2) + ' of full level; with no limiter it would be ' + mix.worstRaw.toFixed(2));
    ok('nor with all three levels turned to their top step', mix.loud < 0.99 && mix.loudRaw > 2.2, 'the output peaks at ' + mix.loud.toFixed(2) + ' of full level; with no limiter it would be ' + mix.loudRaw.toFixed(2));
    ok('ordinary play is left alone: with a jump and a squirt over the music the limiter only adds its 3.4 dB', Math.abs(dB(mix.play / mix.playRaw) - 3.4) < 1.2, (dB(mix.play / mix.playRaw)).toFixed(1) + ' dB');
    ok('music with place sound under it comes out about 22 dB under full level, A-weighted', mix.musicA > -24.5 && mix.musicA < -20.5, mix.musicA.toFixed(1) + ' dB; its peaks at ' + dB(mix.quiet).toFixed(1));
    ok('the MUSIC level moves the music and not the effects', mix.musOff.music < mix.base.music * 0.25 && Math.abs(dB(mix.musHalf.music / mix.base.music) + 6) < 1.5 && Math.abs(dB(mix.musOff.fx / mix.base.fx)) < 0.1 && Math.abs(dB(mix.musHalf.fx / mix.base.fx)) < 0.1, 'music at half: ' + dB(mix.musHalf.music / mix.base.music).toFixed(1) + ' dB; off: ' + dB(mix.musOff.music / mix.base.music).toFixed(0) + ' dB (the place sound is what is left); a pickup over it: ' + dB(mix.musOff.fx / mix.base.fx).toFixed(2) + ' dB');
    ok('the EFFECTS level moves the effects and not the music', mix.fxOff.fx < mix.base.fx * 0.001 && Math.abs(dB(mix.fxUp.fx / mix.base.fx) - 4.1) < 0.2 && Math.abs(dB(mix.fxOff.music / mix.base.music)) < 0.1 && Math.abs(dB(mix.fxUp.music / mix.base.music)) < 0.1, 'effects up a step: ' + dB(mix.fxUp.fx / mix.base.fx).toFixed(1) + ' dB; off: ' + (mix.fxOff.fx < 1e-6 ? 'silence' : dB(mix.fxOff.fx / mix.base.fx).toFixed(0) + ' dB'));
    ok('the PLACE SOUND level moves the place sound and nothing else', mix.ambOff.music < mix.base.music && Math.abs(dB(mix.ambOff.fx / mix.base.fx)) < 0.1 && mix.ambOnly.off < mix.ambOnly.base * 0.001 && Math.abs(dB(mix.ambOnly.up / mix.ambOnly.base) - 4.1) < 0.2, 'the garden alone, up a step: ' + dB(mix.ambOnly.up / mix.ambOnly.base).toFixed(1) + ' dB; off: ' + (mix.ambOnly.off < 1e-6 ? 'silence' : dB(mix.ambOnly.off / mix.ambOnly.base).toFixed(0) + ' dB'));

    // ================= the live graph: levels, mute, sleep, the worker
    await page.keyboard.press('Shift');                       // a key, so that sound may start
    const live = await page.evaluate(async () => {
      const AU = window.DDD.AUDIO, MU = AU.MUSIC, PL = AU.PLACE, out = {}, wait = (ms) => new Promise(r => setTimeout(r, ms));
      AU.init(); out.ctx = AU.ctx ? AU.ctx.state : 'none'; if (!AU.ctx) return out;
      const g = AU.g; out.worker = MU.worker; out.graph = !!(g.lim && g.ceil && g.fx && g.fxhi && g.mus && g.amb);
      out.limiter = [g.lim.threshold.value, g.lim.ratio.value];
      AU.setVol('mus', 0); AU.setVol('fx', 2); AU.setVol('amb', 4); await wait(400);
      out.gains = [g.mus.gain.value, g.fx.gain.value, g.fxhi.gain.value, g.amb.gain.value].map(x => Math.round(x * 1000) / 1000);
      AU.setVol('mus', 3); AU.setVol('fx', 3); AU.setVol('amb', 3); await wait(400);
      out.back = [g.mus.gain.value, g.fx.gain.value, g.amb.gain.value].map(x => Math.round(x * 1000) / 1000);
      AU.setMuted(true); await wait(250); out.muted = g.out.gain.value; AU.setMuted(false); await wait(250); out.unmuted = g.out.gain.value;
      AU.sleep(true); await wait(300); out.asleep = AU.ctx.state; AU.sleep(false); await wait(300); out.awake = AU.ctx.state;
      // without a worker, the page does the same job itself
      MU.noWorker = true; delete MU.cache.baoli; const R = await MU.load('baoli'); MU.noWorker = false; out.here = !!(R && R.layers && R.layers.base && R.layers.base.length > 1000);
      // with one
      delete MU.cache.baoli; const t0 = performance.now(), R2 = await MU.load('baoli'); out.there = !!(R2 && R2.layers.base.length === R.layers.base.length); out.workMs = performance.now() - t0;
      let same = true; for (let i = 0; i < R.layers.base.length; i += 53) if (R.layers.base[i] !== R2.layers.base[i]) { same = false; break; } out.same = same;
      out.bank = PL.bank ? Object.keys(PL.bank.marks).length : 0;
      return out;
    });
    ok('sound starts: three buses into a limiter set at -6 dB, 20 to 1, and a ceiling', live.ctx === 'running' && live.graph && live.limiter && live.limiter[0] === -6 && live.limiter[1] === 20, JSON.stringify(live.limiter));
    ok('the three levels: off, half and loud land on their own buses', live.gains && live.gains[0] < 0.01 && Math.abs(live.gains[1] - 0.22) < 0.01 && Math.abs(live.gains[2] - 0.22) < 0.01 && Math.abs(live.gains[3] - 1.6) < 0.02 && Math.abs(live.back[0] - 1) < 0.02 && Math.abs(live.back[1] - 0.44) < 0.01, 'music, effects, effects (bright), place: ' + (live.gains || []).join(', '));
    ok('ALL SOUND: OFF silences everything, and ON brings it back', live.muted < 0.01 && live.unmuted > 0.98, live.muted + ' / ' + live.unmuted);
    ok('a hidden page is put to sleep and wakes again', live.asleep === 'suspended' && live.awake === 'running', live.asleep + ' / ' + live.awake);
    ok('themes are made in a worker, away from the game\'s frames', live.worker === 'yes' && live.there && live.bank >= 18, 'worker: ' + live.worker + '; a theme in ' + Math.round(live.workMs) + ' ms; ' + live.bank + ' marks ready');
    ok('with no worker the page makes the same theme itself, sample for sample', live.here && live.same, '');

    // ================= the game asks for the right scene
    const sc = await page.evaluate(() => {
      const T = window.T, D = window.DDD, AU = D.AUDIO, dbg = D.MAIN.debug, out = {}, S = () => { const s = dbg.scene(); return { theme: s.theme, on: s.on ? Object.keys(s.on).join('+') : '', bed: s.bed, up: s.up, marks: (s.marks || []).map(m => m[0]).join('+'), duck: s.duck }; };
      dbg.title(); out.title = S();
      T.seed(3); let G = T.play(0, 1); out.l1 = S();
      G = T.play(1, 1); out.l2 = S(); T.place(50, 19); out.palika = S(); T.place(10, 10); out.street = S();
      G = T.play(2, 1); out.l3 = S();
      G = T.play(3, 1); G.calm = 99999; out.l4 = S(); G.events.push({ type: 'bossintro', name: 'MACHHAR MAHARAJ' }); T.step(1, {}); out.boss = S();
      T.step(1, {}, { pause: true }); out.paused = S(); T.step(1, {}, { pause: true }); out.resumed = S();
      G.events.push({ type: 'die', cause: 'fall' }); T.step(1, {}); out.died = S(); T.step(130, {}); out.later = S();
      G.events.push({ type: 'bossdown', name: 'MACHHAR MAHARAJ' }); T.step(1, {}); out.bossdown = S();
      G.events.push({ type: 'exitstart' }); T.step(1, {}); out.leaving = S();
      G.events.push({ type: 'exit' }); T.step(1, {}); out.mode = dbg.state().mode; out.ride = S();
      // (pass 10) on from the tally to the map, and from the map onto a train
      T.step(16, {}); T.step(1, {}, { confirm: true }); T.step(2, {}); T.step(1, {}, { confirm: true }); T.step(1, {}); out.mapMode = dbg.state().mode; out.map = S();
      T.step(1, {}, { confirm: true }); T.step(1, {}); out.rideMode = dbg.state().mode; out.rideCard = S();
      out.rest = [4, 5, 6, 7].map(i => { T.play(i, 1); const s = S(); return (i + 1) + ': ' + (s.theme || 'none yet') + ' / ' + s.bed; });
      T.play(0, 1); const vk = AU.vol.mus; AU.vol.mus = 0; out.musOff = S().up; AU.vol.mus = vk; out.musOn = S().up;
      T.play(0, 1); const O = dbg.state(); out.over = null; O.G.lives = 0; O.G.events.push({ type: 'dead' }); T.step(1, {}); out.overMode = dbg.state().mode; out.over = S();
      // the scene costs nothing when nothing changes
      T.play(0, 1); dbg.scene(); const ctx = AU.ctx; let made = 0; const cg = ctx.createGain.bind(ctx), cs = ctx.createBufferSource.bind(ctx); ctx.createGain = function () { made++; return cg(); }; ctx.createBufferSource = function () { made++; return cs(); };
      const t0 = performance.now(); for (let i = 0; i < 600; i++) dbg.scene(); out.ms = performance.now() - t0; out.made = made; ctx.createGain = cg; ctx.createBufferSource = cs;
      return out;
    });
    ok('the title plays the march', sc.title.theme === 'title' && !sc.title.bed, JSON.stringify(sc.title));
    ok('Level 1: Purani Dilli over the lane, with a bell, a pressure cooker and an auto', sc.l1.theme === 'purani' && sc.l1.bed === 'lane' && sc.l1.marks === 'bell+cooker+auto', JSON.stringify(sc.l1));
    ok('Level 2: Connaught Place on the street; down in Palika the arcade layer and the bazaar', sc.l2.theme === 'cp' && sc.l2.bed === 'cp' && !sc.l2.on && sc.palika.on === 'palika' && sc.palika.bed === 'palika' && sc.street.bed === 'cp' && !sc.street.on, JSON.stringify(sc.palika));
    ok('Level 3: the baoli\'s plucked theme over its drip', sc.l3.theme === 'baoli' && sc.l3.bed === 'baoli', JSON.stringify(sc.l3));
    ok('Level 4: the garden alone until the boss shows himself, then his theme, and quiet again when he falls', !sc.l4.theme && sc.l4.bed === 'lodhi' && sc.boss.theme === 'boss' && !sc.bossdown.theme && sc.bossdown.bed === 'lodhi', JSON.stringify(sc.boss));
    ok('place sound sits under a theme and is brought up where it is alone: the garden before the boss, the ride, and with MUSIC turned off', sc.l1.up === 1 && sc.l4.up === 2.2 && sc.boss.up === 1 && sc.bossdown.up === 2.2 && sc.ride.up === 2.2 && sc.musOff === 2.2 && sc.musOn === 1, 'Level 1 ' + sc.l1.up + ', the garden ' + sc.l4.up + ', with the boss ' + sc.boss.up + ', the ride ' + sc.ride.up + ', Level 1 with MUSIC off ' + sc.musOff);
    ok('paused, the music is held down and the marks stop; back in play it returns', sc.paused.duck === 0.35 && !sc.paused.marks && sc.resumed.duck === 1 && sc.resumed.marks === 'koel+owl', JSON.stringify(sc.paused));
    ok('a death holds the music down for a couple of seconds', sc.died.duck === 0.4 && sc.later.duck === 1, sc.died.duck + ' then ' + sc.later.duck);
    ok('the theme fades as Dave leaves; the tally and the ride to the next station are the Metro\'s hum', !sc.leaving.theme && sc.mode === 'tally' && sc.ride.bed === 'metro' && !sc.ride.theme && sc.rideMode === 'ride' && sc.rideCard.bed === 'metro' && !sc.rideCard.theme, sc.mode + ' ' + JSON.stringify(sc.ride) + ' then ' + sc.rideMode + ' ' + JSON.stringify(sc.rideCard));
    ok('the map between them plays the title\'s march, held back a little', sc.mapMode === 'map' && sc.map.theme === 'title' && sc.map.duck === 0.7 && !sc.map.bed, sc.mapMode + ' ' + JSON.stringify(sc.map));
    ok('Levels 5 to 8 borrow a theme and a bed each', sc.rest.join('; ') === '5: cp / cp; 6: baoli / lodhi; 7: purani / open; 8: none yet / open', sc.rest.join('; '));
    ok('Game Over is silence', sc.overMode === 'gameover' && !sc.over.theme && !sc.over.bed, JSON.stringify(sc.over));
    ok('saying the scene every frame costs nothing when nothing has changed', sc.made === 0 && sc.ms < 30, '600 times in ' + sc.ms.toFixed(1) + ' ms, ' + sc.made + ' nodes made');

    // ================= cues
    const cue = await page.evaluate(() => {
      const T = window.T, D = window.DDD, AU = D.AUDIO, E = T.E, dbg = D.MAIN.debug, out = {}, heard = []; const play = AU.play; AU.play = function (n, a) { heard.push(n); return play.call(AU, n, a); };
      const marks = []; const mk = AU.mark; AU.mark = function (n, bus, v) { marks.push(n + '>' + bus); return mk.apply(AU, arguments); };
      const said = (evs) => { heard.length = 0; const G = T.G(); evs.forEach(e => G.events.push(e)); T.step(1, {}); return heard.join('+'); };
      T.seed(5); let G = T.play(0, 1); G.calm = 99999;
      out.token = said([{ type: 'pickup', what: 'token' }]); out.jalebi = said([{ type: 'pickup', what: 'jalebi' }]);
      marks.length = 0; out.life = said([{ type: 'extralife' }]); out.lifeMark = marks.join(',');
      marks.length = 0; out.cp = said([{ type: 'checkpoint', name: 'CHAI STALL', what: 'chai' }]); out.cpMark = marks.join(',');
      marks.length = 0; out.bhoot = said([{ type: 'bhoot' }]); out.bhootMark = marks.join(',');
      out.smog = said([{ type: 'smognear' }]);
      marks.length = 0; out.exit = said([{ type: 'exitstart' }]); out.exitMark = marks.join(',');
      G = T.play(3, 1); G.calm = 99999; marks.length = 0; out.down = said([{ type: 'bossdown', name: 'X' }]); out.downMark = marks.join(',');
      const t = dbg.taught(); Object.keys(t).forEach(k => delete t[k]); G = T.play(0, 1); out.lesson = said([{ type: 'wake' }]);
      // the ride: from the tally to the map, and ENTER on the station it suggests
      T.play(0, 1); T.G().events.push({ type: 'exit' }); T.step(17, {}); T.step(1, {}, { confirm: true }); T.step(2, {}); T.step(1, {}, { confirm: true }); T.step(2, {}); heard.length = 0; T.step(1, {}, { confirm: true }); out.ride = heard.join('+') + ' (' + dbg.state().mode + ')';
      AU.play = play; AU.mark = mk;
      // the engine: a token says it is a token
      G = T.play(0, 1); const tok = G.L.items.find(i => i.key === 'token' && !i.taken), d = G.dave; d.x = tok.x + 16; d.y = tok.y + 30; d.vx = d.vy = 0; G.events = []; out.tokEv = JSON.stringify(T.tick(G, {}).filter(e => e.type === 'pickup'));
      // the engine: a smog cloud says when it has come close, once each time
      G = T.play(1, 1); const c = G.enemies.find(e => e.type === 'smogcloud'); out.cloud = !!c;
      if (c) {
        const near = () => { G.events = []; return T.tick(G, {}).filter(e => e.type === 'smognear').length; };
        const put = (dx) => { const d2 = G.dave; d2.x = c.x + dx; d2.y = c.y + 18; d2.vx = d2.vy = 0; d2.onGround = true; d2.state = 'play'; };
        c.settled = 0; c.rise = 0; c.harmless = false; G.calm = 0;
        put(400); const far = near(); put(120); const n1 = near(), n2 = near() + near(); put(400); near(); put(120); const n3 = near();
        out.smogEv = [far, n1, n2, n3];
      }
      return out;
    });
    ok('a Metro token rings like a coin; a jalebi keeps the old blip', cue.token === 'token' && cue.jalebi === 'pickup' && /"what":"token"/.test(cue.tokEv), cue.token + ' / ' + cue.jalebi + ' / ' + cue.tokEv);
    ok('an extra life is a band-baaja stab, a checkpoint two glasses of chai', cue.life === 'extralife' && cue.lifeMark === 'band>fx' && cue.cp === 'checkpoint' && cue.cpMark === 'chai>fx', cue.lifeMark + ' / ' + cue.cpMark);
    ok('a bhoot is told by a street dog\'s growl, and then wails', cue.bhoot.split('+')[0] === 'bhoot' && cue.bhootMark.split(',')[0] === 'growl>fx', cue.bhoot + ' / ' + cue.bhootMark);
    ok('a level cleared has a dhol roll under its jingle, and a boss down a string of crackers', cue.exit === 'door' && cue.exitMark === 'dhol>fx' && cue.down === 'bossdown' && cue.downMark === 'crackers>fx', cue.exitMark + ' / ' + cue.downMark);
    ok('a lesson coming up has its tap, and smog closing in its swell', /lesson/.test(cue.lesson) && cue.smog === 'smognear', cue.lesson + ' / ' + cue.smog);
    ok('the ride between stations opens with the Metro\'s chime', /metro/.test(cue.ride) && /\(ride\)/.test(cue.ride), cue.ride);
    ok('the engine tells a cloud coming close: once as it arrives, not again while it stays, again after it has gone and come back', cue.cloud && cue.smogEv && cue.smogEv.join(',') === '0,1,0,1', JSON.stringify(cue.smogEv));

    // ================= the pause menu's SOUND page, and the marks of a place over two minutes
    const menu = await page.evaluate(() => {
      const T = window.T, D = window.DDD, AU = D.AUDIO, dbg = D.MAIN.debug, out = {}, L = () => dbg.pauseMenu().map(m => m.label);
      T.play(0, 1); T.step(1, {}, { pause: true }); out.main = L();
      T.step(1, {}, { menuDown: true }); T.step(1, {}, { confirm: true }); out.page = dbg.pausePage(); out.sound = L();
      T.step(1, {}, { right: true }); out.up = L()[1]; out.volUp = AU.vol.mus; out.saved = (dbg.state().store.vol || {}).mus;
      T.step(1, {}, { confirm: true }); out.wrap = L()[1]; T.step(1, {}, { confirm: true }); out.one = L()[1];
      T.step(1, {}, { left: true }); T.step(1, {}, { left: true }); out.floor = L()[1];
      T.step(1, {}, { right: true }); T.step(1, {}, { right: true }); T.step(1, {}, { right: true }); out.three = L()[1];
      T.step(1, {}, { back: true }); out.backPage = dbg.pausePage(); out.backMode = dbg.state().mode; T.step(1, {}, { back: true }); out.outMode = dbg.state().mode;
      // two minutes of Level 1's marks
      const PL = AU.PLACE, got = {}, mk = AU.mark; AU.mark = function (n, bus, v) { got[n] = (got[n] || 0) + 1; if (bus !== 'amb' || !(v > 0 && v <= 1.5)) got.bad = (got.bad || 0) + 1; return true; };
      PL.seed(11); PL.marks(null); PL.marks(D.SYNTH.places[1].marks); for (let i = 0; i < 7200; i++) PL.tick(1 / 60); AU.mark = mk; PL.marks(null);
      out.marks = got;
      return out;
    });
    ok('the pause menu has a SOUND page: all sound, then music, effects and place sound each with a level', menu.main[1] === 'SOUND' && menu.page === 'sound' && menu.sound.join('|') === 'ALL SOUND: ON|MUSIC: $$$`|EFFECTS: $$$`|PLACE SOUND: $$$`|BACK', menu.sound.join(' | '));
    ok('right and left move a level, choosing it steps it round through OFF, and it is saved', menu.up === 'MUSIC: $$$$' && menu.volUp === 4 && menu.saved === 4 && menu.wrap === 'MUSIC: OFF' && menu.one === 'MUSIC: $```' && menu.floor === 'MUSIC: OFF' && menu.three === 'MUSIC: $$$`', [menu.up, menu.wrap, menu.one, menu.floor, menu.three].join(' > '));
    ok('BACK returns to the pause menu, and BACK again to the game', menu.backPage === 'main' && menu.backMode === 'pause' && menu.outMode === 'play', menu.backPage + ' / ' + menu.outMode);
    const mm = menu.marks;
    ok('a place\'s marks come at their own odds: in two minutes of Level 1, each a handful of times, none at a fixed beat', mm.bell >= 4 && mm.bell <= 13 && mm.cooker >= 2 && mm.cooker <= 8 && mm.auto >= 2 && mm.auto <= 9 && !mm.bad, 'bell ' + mm.bell + ', cooker ' + mm.cooker + ', auto ' + mm.auto);
    return res;
  }
};
