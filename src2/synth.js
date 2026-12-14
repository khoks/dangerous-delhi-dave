/* ===== Dangerous Delhi Dave v2 — the synthesizer =====
   Music, place sound and sound marks are worked out here as plain numbers: oscillators, filters and envelopes
   written in JavaScript, with no samples and no use of the browser's own sound nodes. That makes every theme sound the
   same on every browser, lets the work be done in a worker (away from the frames of the game), and lets the checks
   read the result as numbers. The game's short effects are not made here: they stay as they were, in audio.js.

   Notation. A theme is written as text, one line of notes per voice. A step is a sixteenth note.
       c5:4        a note and its length in steps (no length: one step)
       eb4  f#5    flats and sharps
       e4+g4:2     notes sounded together
       -:4         a rest
       ~d5:2       slide into this note from the one before (the whining lead)
       c5!  c5'  c5^  c5_      an accent, a short note, a soft one, one held to its very end
   A drum voice names its strokes instead of notes: k s h o y x for a kit (kick, snare, hat, open hat, cymbal, clap),
   and dha dhin tin na ge ke te for the tabla and the dholak. Each string is one bar, or a whole number of bars: a
   bar that is a step short or long is an error when the theme is compiled, not a wobble when it is heard.

   This whole file is one function, so that its text can be handed to a worker as it stands (see music.js).
*/
DDD.SYNTH_MOD = function (D) {
  'use strict';
  var SY = D.SYNTH = { songs: {}, marks: {}, beds: {}, RATE: 32000, LEVEL: 0.05 };
  // SY.LEVEL: the level a theme is brought to when it has been rendered: its A-weighted level, which is roughly how loud
  // it sounds, before the limiter (0.05 is 26 dB under full level).
  var TAU = Math.PI * 2;

  // ---------- notation ----------
  var SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  function midi(s) {
    var m = /^([a-g])([#b]?)(\d)$/.exec(s); if (!m) throw new Error('not a note: "' + s + '"');
    return SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (parseInt(m[3], 10) + 1) * 12;
  }
  function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  SY.midi = midi; SY.hz = hz;
  var DRUMS = { k: 1, s: 1, h: 1, o: 1, y: 1, x: 1, dha: 1, dhin: 1, tin: 1, na: 1, ge: 1, ke: 1, te: 1 };

  // one voice of one part: bars -> [{ step, len, notes | drum, vel, gate, slide }], and how many steps it runs
  function parseVoice(bars, barSteps, where) {
    var out = [], step = 0;
    (typeof bars === 'string' ? bars.split('|') : bars).forEach(function (bar, bi) {
      var used = 0;
      bar.trim().split(/\s+/).forEach(function (tok) {
        if (!tok) return;
        var m = /^(~?)([^:!'^_]+)([!'^_]*)(?::(\d+(?:\.\d+)?))?$/.exec(tok); if (!m) throw new Error(where + ' bar ' + (bi + 1) + ': cannot read "' + tok + '"');
        var len = m[4] ? parseFloat(m[4]) : 1, body = m[2], e = { step: step + used, len: len, vel: 1, gate: 0.9, slide: !!m[1] };
        if (m[3].indexOf('!') >= 0) e.vel = 1.3;
        if (m[3].indexOf('^') >= 0) e.vel = 0.5;
        if (m[3].indexOf("'") >= 0) e.gate = 0.5;
        if (m[3].indexOf('_') >= 0) e.gate = 1;
        if (body !== '-') {
          if (DRUMS[body]) e.drum = body; else e.notes = body.split('+').map(midi);
          out.push(e);
        }
        used += len;
      });
      if (used < barSteps - 1e-6 || Math.abs(used / barSteps - Math.round(used / barSteps)) > 1e-6) throw new Error(where + ' bar ' + (bi + 1) + ' is ' + used + ' steps long: not a whole number of bars of ' + barSteps);
      step += used;
    });
    return { events: out, steps: Math.round(step) };
  }
  // A song compiled: every note with its time in seconds. Throws if the notation does not add up.
  SY.compile = function (name) {
    var S = SY.songs[name]; if (!S) throw new Error('no theme called ' + name);
    if (S._c) return S._c;
    var sd = 60 / S.bpm / 4, sw = (S.swing || 0) * sd, evs = [], at = 0, parts = {};
    var tOf = function (s) { var w = Math.floor(s + 1e-9); return s * sd + (w % 2 === 1 ? sw : 0); };
    S.order.forEach(function (pn) {
      var P = S.parts[pn], len = -1; if (!P) throw new Error(name + ': no part ' + pn);
      Object.keys(P).forEach(function (vn) {
        var V = S.voices[vn]; if (!V) throw new Error(name + ' part ' + pn + ': no voice ' + vn);
        var pv = parts[pn + '/' + vn] || (parts[pn + '/' + vn] = parseVoice(P[vn], S.bar || 16, name + ' ' + pn + ' ' + vn));
        if (len < 0) len = pv.steps; else if (pv.steps !== len) throw new Error(name + ' part ' + pn + ': ' + vn + ' runs ' + pv.steps + ' steps, the others ' + len);
        var prev = null;
        pv.events.forEach(function (e) {
          var t0 = tOf(at + e.step), t1 = tOf(at + e.step + e.len);
          evs.push({ t: t0, dur: (t1 - t0) * (e.slide ? 1 : e.gate), step: at + e.step, len: e.len, voice: vn, notes: e.notes, drum: e.drum, vel: e.vel, from: e.slide && prev != null ? prev : null });
          if (e.notes) prev = e.notes[0];
        });
      });
      at += len;
    });
    evs.sort(function (a, b) { return a.t - b.t; });
    return (S._c = { name: name, events: evs, steps: at, len: at * sd, sd: sd });
  };
  SY.layers = function (name) { var S = SY.songs[name], out = ['base']; Object.keys(S.voices).forEach(function (v) { var l = S.voices[v][2]; if (l && out.indexOf(l) < 0) out.push(l); }); return out; };

  // ---------- sound ----------
  // A buffer to write into. wrap: it is a loop, and what is written past its end lands on its start.
  function Buf(seconds, rate, wrap) { var n = Math.max(1, Math.round(seconds * rate)); return { d: new Float32Array(n), n: n, rate: rate, wrap: !!wrap }; }
  SY.Buf = Buf;
  // the corner of a sawtooth or a square, rounded off so that it does not ring above the highest pitch the rate can hold
  function blep(p, dp) { if (p < dp) { p /= dp; return p + p - p * p - 1; } if (p > 1 - dp) { p = (p - 1) / dp; return p * p + p + p + 1; } return 0; }
  // wave: 0 sine, 1 triangle, 2 sawtooth, 3 pulse (of the given duty; 0.5 is a square)
  function wave(w, p, dp, duty) {
    if (w === 0) return Math.sin(TAU * p);
    if (w === 1) return p < 0.5 ? 4 * p - 1 : 3 - 4 * p;
    if (w === 2) return 2 * p - 1 - blep(p, dp);
    var q = p + 1 - duty; if (q >= 1) q -= 1;
    return (p < duty ? 1 : -1) + blep(p, dp) - blep(q, dp) - (2 * duty - 1);
  }
  // A filter that can be swept while it runs (a state-variable filter, in the form A. Simper gave it).
  function Svf() { this.a = 0; this.b = 0; this.g = 0; this.k = 1; this.a1 = 0; this.a2 = 0; this.a3 = 0; }
  Svf.prototype.set = function (fc, q, rate) {
    var g = Math.tan(Math.PI * Math.min(fc, rate * 0.45) / rate), k = 1 / q;
    this.g = g; this.k = k; this.a1 = 1 / (1 + g * (g + k)); this.a2 = g * this.a1; this.a3 = g * this.a2;
  };
  // returns the low-pass output; this.bp and this.hp hold the other two
  Svf.prototype.run = function (x) {
    var v3 = x - this.b, v1 = this.a1 * this.a + this.a2 * v3, v2 = this.b + this.a2 * this.a + this.a3 * v3;
    this.a = 2 * v1 - this.a; this.b = 2 * v2 - this.b; this.bp = v1; this.hp = x - this.k * v1 - v2;
    return v2;
  };
  SY.Svf = Svf;

  // A pitched note: one or two oscillators, an optional nasal peak, a low-pass that can open or close as the note
  // sounds, and an envelope that rises in a, settles to the level s over d, holds until the note ends and dies in r.
  //   P: w1 w2 (waves) d1 d2 (detune, cents) m2 (how much of the second) duty | a d s r | fa fb ft q (low-pass from
  //   fa to fb with time constant ft) | pk pq pg (peak: Hz, Q, dB) | vr vd vt (vibrato: Hz, cents, delay)
  //   | bend bt (the pitch ends at bend times where it began, reached in bt seconds) | tr td (a flutter of loudness: Hz, depth)
  function tone(B, t0, f, dur, v, P, from) {
    var rate = B.rate, d = B.d, N = B.n, r = P.r || 0.05, total = Math.round((dur + r * 2.6) * rate), j = Math.round(t0 * rate);
    if (j >= N) { if (!B.wrap) return; j %= N; }
    var a = P.a || 0.005, aN = Math.max(1, Math.round(a * rate)), durN = Math.max(aN + 1, Math.round(dur * rate));
    var dk = Math.exp(-1 / (rate * Math.max(0.002, (P.d || 0.1) / 3))), rk = Math.exp(-1 / (rate * Math.max(0.002, r / 3))), sus = v * (P.s == null ? 1 : P.s), e = 0;
    var w1 = P.w1, w2 = P.w2, two = P.m2 > 0, m2 = P.m2 || 0, duty = P.duty || 0.5, p1 = 0, p2 = 0.37;
    var c1 = Math.pow(2, (P.d1 || 0) / 1200) / rate, c2 = Math.pow(2, (P.d2 || 0) / 1200) / rate;
    var glN = from ? Math.round(Math.min(0.11, dur * 0.45) * rate) : 0, lr = from ? Math.log(from / f) : 0;
    var vib = (P.vd || 0) > 0 && dur > (P.vt || 0) + 0.08, vs = 0, vc = 1, ve = TAU * (P.vr || 0) / rate, vdep = (P.vd || 0) * 0.00057762, vdel = Math.round((P.vt || 0) * rate), vrampN = Math.round(0.12 * rate);
    var lp = new Svf(), fa = P.fa || 20000, fb = P.fb || fa, ft = P.ft || 0.05, fk = Math.exp(-32 / (rate * ft)), fc = fa, q = P.q || 0.7;
    var pk = P.pk ? new Svf() : null, pA = 0, pm = 0;
    var bN = P.bend ? Math.max(1, Math.round((P.bt || dur) * rate)) : 0, bl = P.bend ? Math.log(P.bend) : 0;
    var td = P.td || 0, ts = 0, tc = 1, te = TAU * (P.tr || 0) / rate;
    if (pk) { pA = Math.pow(10, (P.pg || 6) / 40); pk.set(P.pk, (P.pq || 1) * pA, rate); pm = pk.k * (pA * pA - 1); }
    lp.set(fc, q, rate);
    for (var i = 0; i < total; i++) {
      if (i < aN) e = v * i / aN; else if (i < durN) e = sus + (e - sus) * dk; else { e *= rk; if (e < 1e-5) break; }
      var fm = f;
      if (i < glN) fm = f * Math.exp(lr * (1 - i / glN));
      if (vib && i > vdel) { vs += vc * ve; vc -= vs * ve; fm *= 1 + vdep * vs * (i - vdel < vrampN ? (i - vdel) / vrampN : 1); }
      if (bN) fm *= Math.exp(bl * (i < bN ? i / bN : 1));
      var dp = fm * c1; p1 += dp; if (p1 >= 1) p1 -= 1;
      var x = wave(w1, p1, dp, duty);
      if (two) { var dq = fm * c2; p2 += dq; if (p2 >= 1) p2 -= 1; x += m2 * wave(w2, p2, dq, duty); }
      if (pk) { pk.run(x); x += pm * pk.bp; }
      if ((i & 31) === 0 && fa !== fb) { fc = fb + (fc - fb) * fk; lp.set(fc, q, rate); }
      x = e * lp.run(x);
      if (td) { ts += tc * te; tc -= ts * te; x *= 1 - td * (0.5 + 0.5 * ts); }
      d[j] += x;
      if (++j >= N) { if (!B.wrap) break; j = 0; }
    }
  }
  // A drum's body: a tone that falls (or rises, for the tabla's bass) and dies away.
  function thump(B, t0, v, f0, f1, bend, life, tri) {
    var rate = B.rate, d = B.d, N = B.n, j = Math.round(t0 * rate), total = Math.round((life * 1.7 + 0.02) * rate);
    if (j >= N) { if (!B.wrap) return; j %= N; }
    var k = Math.exp(-1 / (rate * life / 4)), aN = Math.max(1, Math.round(0.003 * rate)), e = 0, p = 0, lr = Math.log(f1 / f0), bN = Math.max(1, bend * rate);
    for (var i = 0; i < total; i++) {
      var f = i < bN ? f0 * Math.exp(lr * i / bN) : f1;
      p += f / rate; if (p >= 1) p -= 1;
      if (i < aN) e = v * i / aN; else e *= k;
      d[j] += e * (tri ? (p < 0.5 ? 4 * p - 1 : 3 - 4 * p) : Math.sin(TAU * p));
      if (++j >= N) { if (!B.wrap) break; j = 0; }
    }
  }
  // A drum's skin or wire, a hiss, a breath: filtered noise that dies away. kind: 0 low-pass, 1 band-pass, 2 high-pass.
  // f1: where the filter ends up (it glides there over the life of the sound).
  function hiss(B, t0, v, kind, fc, q, life, attack, f1) {
    var rate = B.rate, d = B.d, N = B.n, j = Math.round(t0 * rate), total = Math.round((life * 1.7 + 0.02) * rate);
    if (j >= N) { if (!B.wrap) return; j %= N; }
    var k = Math.exp(-1 / (rate * life / 4)), aN = Math.max(1, Math.round((attack || 0.002) * rate)), e = 0, s = (j * 2654435761 + 0x9e3779b9) | 0 || 1, F = new Svf(), lr = f1 ? Math.log(f1 / fc) : 0;
    F.set(fc, q, rate);
    for (var i = 0; i < total; i++) {
      s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
      if (f1 && (i & 31) === 0) F.set(fc * Math.exp(lr * i / total), q, rate);
      var lo = F.run((s >>> 0) / 2147483648 - 1), y = kind === 0 ? lo : kind === 1 ? F.k * F.bp : F.hp;
      if (i < aN) e = v * i / aN; else e *= k;
      d[j] += e * y;
      if (++j >= N) { if (!B.wrap) break; j = 0; }
    }
  }
  // An echo for a loop: a delay line that feeds itself, duller each time round. The echo of the end falls on the start.
  function echo(B, time, back, mix, toneHz) {
    var N = B.n, dl = Math.max(1, Math.round(time * B.rate)), wet = new Float32Array(N), lp = 0, a = 1 - Math.exp(-TAU * toneHz / B.rate), i, pass;
    for (pass = 0; pass < 4; pass++) for (i = 0; i < N; i++) { var j = i - dl; while (j < 0) j += N; lp += a * (B.d[j] + back * wet[j] - lp); wet[i] = lp; }
    for (i = 0; i < N; i++) B.d[i] += mix * wet[i];
  }
  // A stretch of filtered noise with a slow shape of its own: wind, a crowd, traffic, steam.
  //   P: kind (0 low, 1 band, 2 high) f0 f1 (the filter, gliding from one to the other) q | a r (fade in and out)
  //   | am: [[Hz, depth], ...] slow swells of loudness | fm: [Hz, depth] a slow wander of the filter
  //   | tr td tg (a fast flutter: Hz, depth, and whether it grows over the sound) | loop: fill the whole loop, with the
  //   seam crossfaded so that it cannot be heard
  function air(B, t0, dur, v, P) {
    var rate = B.rate, d = B.d, N = B.n, X = P.loop ? Math.round(0.3 * rate) : 0, durN = P.loop ? N : Math.round(dur * rate), j = P.loop ? 0 : Math.round(t0 * rate);
    if (j >= N) { if (!B.wrap) return; j %= N; }
    var aN = Math.max(1, Math.round((P.a || 0.01) * rate)), rN = Math.max(1, Math.round((P.r || 0.02) * rate)), total = P.loop ? N + X : durN + rN;
    var s = ((P.seed || 1) * 2654435761 + j * 40503 + 0x9e3779b9) | 0 || 1, F = new Svf(), f0 = P.f0, lr = P.f1 ? Math.log(P.f1 / f0) : 0, q = P.q || 0.7, kind = P.kind == null ? 1 : P.kind;
    var am = P.am || [], fm = P.fm, td = P.td || 0, ts = 0, tc = 1, te = TAU * (P.tr || 0) / rate, fc = f0;
    F.set(f0, q, rate);
    for (var i = 0; i < total; i++) {
      s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
      var tt = i / rate;
      if ((i & 63) === 0 && (lr || fm)) { fc = f0 * (lr ? Math.exp(lr * Math.min(1, i / durN)) : 1) * (fm ? Math.exp(fm[1] * Math.sin(TAU * fm[0] * tt + (fm[2] || 0))) : 1); F.set(fc, q, rate); }
      var lo = F.run((s >>> 0) / 2147483648 - 1), y = kind === 0 ? lo : kind === 1 ? F.k * F.bp : F.hp, e = v;
      if (P.loop) { if (i < X) e *= Math.sin(Math.PI / 2 * i / X); else if (i >= N) e *= Math.cos(Math.PI / 2 * (i - N) / X); }
      else { if (i < aN) e *= i / aN; if (i >= durN) e *= 1 - (i - durN) / rN; }
      for (var k = 0; k < am.length; k++) e *= 1 + am[k][1] * Math.sin(TAU * am[k][0] * tt + k * 1.7);
      if (td) { ts += tc * te; tc -= ts * te; e *= 1 - td * (P.tg ? Math.min(1, i / durN) : 1) * (0.5 + 0.5 * ts); }
      d[j] += e * y;
      if (++j >= N) { if (!B.wrap) break; j = 0; }
    }
  }
  // Struck metal or glass: a handful of pure tones that do not line up as a string's would, each dying away.
  function ring(B, t0, v, parts, decay) { parts.forEach(function (p) { tone(B, t0, p[0], decay * 1.3, v * p[1], { w1: 0, a: 0.001, d: decay * (p[2] || 1), s: 0, r: 0.02 }); }); }
  // numbers that look random and are the same every time
  function rng(seed) { var s = seed | 0 || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; }
  SY.tone = tone; SY.thump = thump; SY.hiss = hiss; SY.echo = echo; SY.air = air; SY.ring = ring; SY.rng = rng;
  SY.tanh = Math.tanh || function (x) { var e = Math.exp(2 * x); return (e - 1) / (e + 1); };

  // ---------- instruments ----------
  // every one: (B, t, freq, dur, vel, from) where from is the pitch to slide in from, if any
  var INST = SY.INST = {
    // a square lead, the plainest voice of a 1991 sound chip
    sq: function (B, t, f, dur, v, from) { tone(B, t, f, dur, v * 0.5, { w1: 3, a: 0.006, d: 0.09, s: 0.72, r: 0.05, fa: 5200, vr: 5.6, vd: 7, vt: 0.16 }, from); },
    // a thinner pulse: the chords
    pl: function (B, t, f, dur, v, from) { tone(B, t, f, dur, v * 0.5, { w1: 3, duty: 0.25, a: 0.004, d: 0.07, s: 0.6, r: 0.04, fa: 6000 }, from); },
    // an arcade machine: a blip
    bleep: function (B, t, f, dur, v) { tone(B, t, f, Math.min(dur, 0.05), v * 0.4, { w1: 3, a: 0.002, d: 0.09, s: 0, r: 0.03, fa: 7000 }); },
    // trumpet-like: a sawtooth whose filter opens as the note speaks, two players a shade apart
    brass: function (B, t, f, dur, v, from) { tone(B, t, f, dur, v * 0.36, { w1: 2, w2: 2, d1: -5, d2: 6, m2: 1, a: 0.022, d: 0.1, s: 0.85, r: 0.07, fa: Math.min(900, f * 1.2), fb: Math.min(3200, f * 3.6), ft: 0.035, q: 1.6, vr: 5.4, vd: 9, vt: 0.2 }, from); },
    // the "pah" of oom-pah: the same brass, short
    stab: function (B, t, f, dur, v) { tone(B, t, f, Math.min(dur, 0.1), v * 0.5, { w1: 2, a: 0.012, d: 0.12, s: 0.25, r: 0.06, fa: Math.min(2600, f * 4), q: 1.1 }); },
    // harmonium-like: a reed. A sawtooth and a thin pulse together, steady for as long as the key is down
    reed: function (B, t, f, dur, v, from) { tone(B, t, f, dur, v * 0.34, { w1: 2, w2: 3, duty: 0.3, d1: -4, d2: 5, m2: 0.6, a: 0.03, d: 0.2, s: 0.9, r: 0.09, fa: Math.min(3200, 900 + f * 2.2), q: 0.8 }, from); },
    // a bass that a phone can play: a filtered square for its overtones and a triangle for its body
    bass: function (B, t, f, dur, v) { tone(B, t, f, dur, v * 0.5, { w1: 3, w2: 1, m2: 0.6, a: 0.006, d: 0.16, s: 0.65, r: 0.05, fa: Math.max(800, f * 8), q: 0.9 }); },
    // shehnai-like: nasal, with a wide vibrato, sliding into its notes
    whine: function (B, t, f, dur, v, from) { tone(B, t, f, dur, v * 0.2, { w1: 2, w2: 3, duty: 0.2, d2: 4, m2: 0.7, a: from ? 0.012 : 0.03, d: 0.12, s: 0.88, r: 0.06, fa: 3800, pk: 1250, pq: 1.6, pg: 9, vr: 6.2, vd: 16, vt: 0.12 }, from); },
    // a plucked string: bright at the stroke, dull as it dies
    pluck: function (B, t, f, dur, v) { var life = Math.max(dur, 0.9); tone(B, t, f, life, v * 0.5, { w1: 1, w2: 2, d2: 3, m2: 0.35, a: 0.004, d: life * 0.6, s: 0, r: 0.1, fa: Math.min(5000, f * 7), fb: Math.max(400, f * 1.5), ft: 0.17, q: 1 }); },
    // a held note with no edge: the drone under a raga
    drone: function (B, t, f, dur, v) { tone(B, t, f, dur, v * 0.2, { w1: 2, w2: 2, d1: -6, d2: 6, m2: 1, a: 0.25, d: 0.1, s: 1, r: 0.5, fa: Math.min(2400, f * 6) }); }
  };
  // ---------- drums ----------
  // every stroke: (B, t, vel, sa) where sa is the pitch the tuned drums ring at
  var KIT = SY.KIT = {
    k: function (B, t, v) { thump(B, t, v * 0.9, 230, 62, 0.09, 0.16); thump(B, t, v * 0.35, 460, 120, 0.05, 0.07, true); hiss(B, t, v * 0.5, 1, 1700, 1, 0.012); },
    s: function (B, t, v) { hiss(B, t, v * 1.3, 1, 2100, 0.7, 0.13); thump(B, t, v * 0.35, 240, 170, 0.04, 0.06, true); },
    h: function (B, t, v) { hiss(B, t, v * 0.5, 2, 7200, 0.7, 0.035); },
    o: function (B, t, v) { hiss(B, t, v * 0.5, 2, 6500, 0.7, 0.2); },
    y: function (B, t, v) { hiss(B, t, v * 0.6, 2, 4300, 0.7, 0.75, 0.004); },
    x: function (B, t, v) { hiss(B, t, v * 0.9, 1, 1350, 1.3, 0.012); hiss(B, t + 0.011, v * 0.9, 1, 1350, 1.3, 0.012); hiss(B, t + 0.023, v * 1.3, 1, 1350, 1.3, 0.11); },
    // tabla and dholak. The bass drum's open stroke bends upward as the heel of the hand presses the skin.
    ge: function (B, t, v) { thump(B, t, v * 0.5, 105, 150, 0.07, 0.24); thump(B, t, v * 0.36, 210, 300, 0.07, 0.14, true); },
    ke: function (B, t, v) { hiss(B, t, v * 1.1, 1, 750, 1.6, 0.035); thump(B, t, v * 0.3, 190, 150, 0.02, 0.03); },
    na: function (B, t, v, sa) { thump(B, t, v * 0.5, sa * 1.01, sa, 0.01, 0.1); thump(B, t, v * 0.2, sa * 2.02, sa * 2, 0.01, 0.06); hiss(B, t, v * 0.7, 1, 3200, 1.5, 0.014); },
    tin: function (B, t, v, sa) { thump(B, t, v * 0.5, sa * 1.01, sa, 0.01, 0.26); thump(B, t, v * 0.16, sa * 2.01, sa * 2, 0.01, 0.16); hiss(B, t, v * 0.4, 1, 3000, 1.5, 0.012); },
    te: function (B, t, v) { hiss(B, t, v * 1.1, 1, 2600, 2.2, 0.022); },
    dha: function (B, t, v, sa) { KIT.ge(B, t, v); KIT.na(B, t, v, sa); },
    dhin: function (B, t, v, sa) { KIT.ge(B, t, v); KIT.tin(B, t, v, sa); }
  };

  // ---------- from notes to sound ----------
  function rms(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i] * a[i]; return Math.sqrt(s / Math.max(1, a.length)); }
  function peak(a) { var p = 0; for (var i = 0; i < a.length; i++) { var x = a[i] < 0 ? -a[i] : a[i]; if (x > p) p = x; } return p; }
  SY.rms = rms; SY.peak = peak;
  // The A-weighted level of some samples: the ear's own tilt applied first (little weight to the bass, most to the
  // middle), then the root-mean-square. Built from one-pole sections at the standard's corner frequencies.
  SY.aRms = function (d, rate) { return rms(SY.aWeigh(d, rate)); };
  // the same samples with the ear's tilt applied (a new array)
  SY.aWeigh = function (d, rate) {
    var hp = [20.6, 20.6, 107.7, 737.9].map(function (f) { return Math.exp(-TAU * f / rate); }), lp = [12194, 12194].map(function (f) { return Math.exp(-TAU * f / rate); });
    // what the chain does to 1 kHz, so that 1 kHz can be made to come out as it went in
    var w = TAU * 1000 / rate, cr = Math.cos(w), ci = Math.sin(w), g = 1;
    hp.forEach(function (c) { g *= c * Math.sqrt((1 - cr) * (1 - cr) + ci * ci) / Math.sqrt((1 - c * cr) * (1 - c * cr) + c * ci * c * ci); });
    lp.forEach(function (a) { g *= (1 - a) / Math.sqrt((1 - a * cr) * (1 - a * cr) + a * ci * a * ci); });
    var x1 = [0, 0, 0, 0], y1 = [0, 0, 0, 0], l1 = [0, 0], n = d.length, out = new Float32Array(n);
    for (var i = 0; i < n; i++) {
      var x = d[i], k;
      for (k = 0; k < 4; k++) { var y = hp[k] * (y1[k] + x - x1[k]); x1[k] = x; y1[k] = y; x = y; }
      for (k = 0; k < 2; k++) { l1[k] += (1 - lp[k]) * (x - l1[k]); x = l1[k]; }
      out[i] = x / g;
    }
    return out;
  };
  // how loud a short sound is: the loudest 50 ms of it, A-weighted
  SY.a50 = function (d, rate) { var w = SY.aWeigh(d, rate), n = Math.round(0.05 * rate), best = 0; for (var i = 0; i + n <= w.length; i += n >> 1) best = Math.max(best, rms(w.subarray(i, i + n))); return best; };
  // One voice of a theme as a loop of its own (for the echo, and for the checks, which listen to a voice alone).
  SY.renderVoice = function (name, vn, rate) {
    var S = SY.songs[name], C = SY.compile(name), V = S.voices[vn], B = Buf(C.len, rate, true), sa = hz(midi(S.tune || 'c5')), sh = V[3] || 0;
    C.events.forEach(function (e) {
      if (e.voice !== vn) return;
      if (e.drum) KIT[e.drum](B, e.t, e.vel, sa);
      else e.notes.forEach(function (n, i) { INST[V[0]](B, e.t, hz(n + sh), e.dur, e.vel / Math.sqrt(e.notes.length), i === 0 && e.from != null ? hz(e.from + sh) : 0); });
    });
    if (S.echo && S.echo.voices.indexOf(vn) >= 0) echo(B, S.echo.time, S.echo.back, S.echo.mix, S.echo.tone || 2200);
    for (var i = 0; i < B.n; i++) B.d[i] *= V[1];
    return B.d;
  };
  // A whole theme, ready to loop: { rate, len, gain, layers: { base: samples, ... } }. Every layer is brought to one
  // level by the same factor, so that every theme is as loud as every other and a layer keeps its place in it.
  SY.renderSong = function (name, rate) {
    rate = rate || SY.RATE;
    var S = SY.songs[name], C = SY.compile(name), names = SY.layers(name), out = { name: name, rate: rate, len: Math.round(C.len * rate) / rate, layers: {} }, n = Math.round(C.len * rate);
    names.forEach(function (l) { out.layers[l] = new Float32Array(n); });
    Object.keys(S.voices).forEach(function (vn) {
      var d = SY.renderVoice(name, vn, rate), o = out.layers[S.voices[vn][2] || 'base'];
      for (var i = 0; i < n; i++) o[i] += d[i];
    });
    var k = SY.LEVEL / Math.max(1e-6, SY.aRms(out.layers.base, rate)), pk = 0;
    names.forEach(function (l) { pk = Math.max(pk, peak(out.layers[l]) * k); });
    if (pk > 0.4) k *= 0.4 / pk;                            // a theme that is all spikes is held 8 dB under full level, clear of the limiter
    names.forEach(function (l) { var o = out.layers[l]; for (var i = 0; i < n; i++) o[i] *= k; });
    out.gain = k;
    return out;
  };
};
DDD.SYNTH_MOD(DDD);
