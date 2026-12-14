/* ===== Dangerous Delhi Dave v2 — place sound and Delhi's sound marks =====
   Each place has a quiet bed that loops (a lane's murmur, a road's wash, a stepwell's drip) and a few sound marks that
   come and go at no fixed time: an auto's horn, a cycle-rickshaw's bell, a pressure cooker from a window, a koel.
   All of it is worked out by the synthesizer in synth.js. Nothing here is a recording, and nothing is copied from
   one: each is built from a description of the sound. The Metro chime is three notes of our own.

   Like synth.js, this file is one function whose text can be handed to a worker.
*/
DDD.PLACE_MOD = function (D) {
  'use strict';
  var SY = D.SYNTH, tone = SY.tone, thump = SY.thump, hiss = SY.hiss, air = SY.air, ring = SY.ring, rng = SY.rng, Buf = SY.Buf, KIT = SY.KIT, INST = SY.INST;
  var M = SY.marks, BED = SY.beds;

  // ---------- sound marks ----------
  // each: { len: seconds, lvl: the peak it is brought to, make: function (B, t) } where t is where in B it starts

  // An auto-rickshaw's horn: two short nasal toots.
  M.horn = { len: 0.6, lvl: 0.1, make: function (B, t, f) {
    var P = { w1: 3, w2: 2, duty: 0.3, d2: 28, m2: 0.6, a: 0.008, d: 0.05, s: 1, r: 0.03, fa: 2900, q: 1.3, pk: 1100, pq: 2, pg: 6 };
    tone(B, t, f || 466, 0.11, 1, P); tone(B, t + 0.19, f || 466, 0.21, 1, P);
  } };
  // The auto itself going by: the putter of a small engine, coming and going, with one toot as it passes.
  // (Over a tune it is the toot that carries; the putter is heard in the gaps: node tools/snd.js heard.)
  M.auto = { len: 3.2, lvl: 0.13, make: function (B, t) {
    var x = 0, T = 2.9;
    while (x < T) {
      var k = Math.sin(Math.PI * x / T), v = 0.15 + 0.85 * k * k, rate = 13 + 11 * k;
      thump(B, t + x, v * 0.35, 190, 95, 0.018, 0.045); thump(B, t + x, v * 0.6, 380, 240, 0.014, 0.03, true); hiss(B, t + x, v * 1.4, 1, 760, 1.3, 0.04); hiss(B, t + x, v * 1.6, 1, 1800, 2.2, 0.03);
      x += 1 / rate;
    }
    var H = Buf(0.6, B.rate, false); M.horn.make(H, 0, 440);
    for (var i = 0, j = Math.round((t + 1.25) * B.rate); i < H.n && j < B.n; i++, j++) B.d[j] += 0.4 * H.d[i];
  } };
  // A cycle-rickshaw's bell: the thumb lever spins a striker round the inside of the dome. Twice.
  M.bell = { len: 1.3, lvl: 0.09, make: function (B, t) {
    var parts = [[2040, 1], [3225, 0.6], [4610, 0.35, 0.8], [6020, 0.2, 0.6]], i;
    for (i = 0; i < 6; i++) ring(B, t + i * 0.052, 0.55 + 0.45 * (i === 0 || i === 5), parts, 0.16);
    for (i = 0; i < 5; i++) ring(B, t + 0.55 + i * 0.052, 0.5 + 0.5 * (i === 4), parts, 0.2);
  } };
  // A bus pulling in: the brakes sing, the air lets go, the door folds open.
  M.bus = { len: 1.7, lvl: 0.1, make: function (B, t) {
    tone(B, t, 1880, 0.42, 0.16, { w1: 0, w2: 1, m2: 0.3, d2: 9, a: 0.08, s: 1, r: 0.08, bend: 0.86, tr: 31, td: 0.35 });
    air(B, t + 0.45, 0.5, 0.9, { kind: 2, f0: 3400, f1: 1500, q: 0.7, a: 0.02, r: 0.35, seed: 5 });
    thump(B, t + 1.12, 0.8, 170, 85, 0.03, 0.09); hiss(B, t + 1.12, 0.6, 1, 900, 2, 0.05); hiss(B, t + 1.2, 0.35, 1, 1400, 2, 0.03);
  } };
  // The Metro's door chime: three notes of our own (D, the A above, the F sharp between).
  M.metro = { len: 1.7, lvl: 0.45, make: function (B, t) {
    var P = { w1: 0, w2: 1, m2: 0.22, a: 0.004, d: 1.1, s: 0, r: 0.25, fa: 5000 };
    tone(B, t, 587.33, 0.6, 1, P); tone(B, t + 0.3, 880, 0.6, 1, P); tone(B, t + 0.6, 739.99, 0.9, 1, P);
  } };
  // A pressure cooker in somebody's kitchen: the whistle climbs, the weight starts to dance, and it is cut off.
  M.cooker = { len: 2.0, lvl: 0.07, make: function (B, t) {
    air(B, t, 1.3, 1, { kind: 1, f0: 2300, f1: 3350, q: 11, a: 0.85, r: 0.03, tr: 17, td: 0.75, tg: 1, seed: 9 });
    tone(B, t + 0.15, 2300, 1.15, 0.05, { w1: 0, a: 0.7, s: 1, r: 0.03, bend: 1.42, tr: 17, td: 0.6 });
    air(B, t + 1.33, 0.12, 0.1, { kind: 2, f0: 3000, q: 0.7, a: 0.01, r: 0.25, seed: 11 });
  } };
  // A dhol roll, for a level cleared: the two sticks faster and faster, and one stroke with both to end.
  // (A phone's speaker gives nothing below about 300 Hz, so the bass side is drawn mostly by its skin and its overtone.)
  M.dhol = { len: 1.6, lvl: 0.6, sat: 2, make: function (B, t) {
    var at = [0, 0.13, 0.26, 0.36, 0.46, 0.54, 0.62, 0.69, 0.76, 0.82, 0.88, 0.93, 0.98, 1.03], i;
    var dagga = function (x, v) { thump(B, x, v * 0.3, 150, 86, 0.05, 0.2); thump(B, x, v * 0.75, 340, 190, 0.05, 0.15, true); hiss(B, x, v * 1.5, 1, 760, 1.1, 0.07); hiss(B, x, v * 0.6, 1, 1500, 1.4, 0.03); };
    var tili = function (x, v) { hiss(B, x, v * 1.6, 1, 2300, 2.2, 0.04); thump(B, x, v * 0.55, 620, 520, 0.01, 0.05); };
    for (i = 0; i < at.length; i++) { if (i % 3 === 0) dagga(t + at[i], 0.6 + 0.03 * i); else tili(t + at[i], 0.45 + 0.04 * i); }
    dagga(t + 1.12, 1.2); tili(t + 1.12, 1.1); hiss(B, t + 1.12, 0.35, 2, 4500, 0.7, 0.4, 0.004);
  } };
  // A band-baaja stab, for an extra life: ta-ta-TAA from the brass, with the drums.
  M.band = { len: 1.1, lvl: 0.6, sat: 2, make: function (B, t) {
    var ch = function (x, notes, dur, v) { notes.forEach(function (f) { INST.brass(B, x, f, dur, v / Math.sqrt(notes.length)); }); };
    ch(t, [392, 523.25, 659.26], 0.07, 0.8); ch(t + 0.115, [392, 523.25, 659.26], 0.07, 0.8); ch(t + 0.23, [261.63, 523.25, 659.26, 783.99, 1046.5], 0.42, 1.25);
    KIT.s(B, t, 0.25); KIT.s(B, t + 0.115, 0.25); KIT.k(B, t + 0.23, 0.4); KIT.y(B, t + 0.23, 0.3);
  } };
  // Two glasses of chai touched together, for a checkpoint; and the small "aah" after it, as two notes.
  M.chai = { len: 0.9, lvl: 0.6, make: function (B, t) {
    var g1 = [[2750, 1], [4390, 0.55, 0.8], [6240, 0.3, 0.6], [8100, 0.15, 0.5]], g2 = [[2930, 1], [4660, 0.55, 0.8], [6600, 0.3, 0.6], [8540, 0.15, 0.5]];
    ring(B, t, 1, g1, 0.14); ring(B, t + 0.085, 0.9, g2, 0.18);
    var P = { w1: 1, w2: 0, m2: 0.5, a: 0.006, d: 0.25, s: 0, r: 0.1 };
    tone(B, t + 0.24, 784, 0.14, 0.5, P); tone(B, t + 0.36, 1046.5, 0.3, 0.56, P);
  } };
  // A coin dropped on a steel plate, for a Metro token: it rings and bounces twice.
  M.coin = { len: 0.6, lvl: 0.6, sat: 1, make: function (B, t) {
    var p = [[3120, 1], [4480, 0.45, 0.8], [5970, 0.25, 0.7], [7800, 0.1, 0.5]];
    ring(B, t, 1, p, 0.26); ring(B, t + 0.085, 0.5, p, 0.16); ring(B, t + 0.14, 0.3, p, 0.12);
    hiss(B, t, 0.25, 1, 5200, 2, 0.006);
  } };
  // A koel: the two-note call, again and again, each time a little higher and more sure of itself.
  M.koel = { len: 3.6, lvl: 0.06, make: function (B, t) {
    for (var i = 0; i < 5; i++) {
      var x = t + i * 0.66, k = Math.pow(1.035, i), v = 0.55 + 0.11 * i, P = { w1: 0, w2: 1, m2: 0.12, a: 0.02, d: 0.1, s: 1, r: 0.05, vr: 26, vd: 9, vt: 0 };
      tone(B, x, 980 * k, 0.09, v * 0.7, P);
      P.bend = 1.36; P.bt = 0.2; P.a = 0.03; tone(B, x + 0.13, 1130 * k, 0.33, v, P);
    }
  } };
  // A house crow: three flat, hoarse calls.
  M.crow = { len: 1.3, lvl: 0.08, make: function (B, t) {
    for (var i = 0; i < 3; i++) tone(B, t + i * 0.36, 540 - i * 12, 0.2, 1, { w1: 2, w2: 3, duty: 0.35, d2: 17, m2: 0.7, a: 0.015, d: 0.08, s: 0.8, r: 0.05, bend: 0.84, tr: 78, td: 0.8, fa: 3400, pk: 1550, pq: 1.6, pg: 12 });
  } };
  // Kite paper in the wind: a dry flutter that comes in gusts.
  M.kite = { len: 1.6, lvl: 0.07, make: function (B, t) {
    air(B, t, 1.0, 1, { kind: 1, f0: 3200, f1: 2500, q: 0.8, a: 0.35, r: 0.5, tr: 19, td: 0.85, am: [[2.3, 0.4]], seed: 21 });
    air(B, t + 0.2, 0.6, 0.5, { kind: 2, f0: 5200, q: 0.7, a: 0.2, r: 0.3, tr: 27, td: 0.9, seed: 23 });
  } };
  // A street dog's growl: what you hear before a bhoot shows itself.
  M.growl = { len: 1.1, lvl: 0.5, sat: 2.5, make: function (B, t) {
    tone(B, t, 112, 0.8, 1, { w1: 2, w2: 3, duty: 0.4, d2: 31, m2: 0.8, a: 0.12, d: 0.2, s: 0.85, r: 0.12, bend: 1.22, bt: 0.5, tr: 29, td: 0.75, fa: 2400, q: 0.8, pk: 760, pq: 1.2, pg: 19 });
    air(B, t + 0.05, 0.7, 1.2, { kind: 1, f0: 1000, q: 0.9, a: 0.15, r: 0.15, tr: 29, td: 0.8, seed: 31 });
  } };
  // A string of crackers, for a boss brought down: pops thick and fast, thinning out, with three that are louder.
  M.crackers = { len: 2.3, lvl: 0.55, sat: 1.5, make: function (B, t) {
    var r = rng(77), x = 0;
    while (x < 1.7) {
      var v = 0.35 + 0.65 * r(), f = 1400 + 2800 * r();
      hiss(B, t + x, v * 1.5, 1, f, 0.8, 0.03 + 0.03 * r()); if (r() < 0.3) thump(B, t + x, v * 0.5, 520, 220, 0.01, 0.04);
      x += (0.012 + 0.03 * r()) * (1 + 1.3 * x);
    }
    [0.28, 0.9, 1.55].forEach(function (b) { thump(B, t + b, 0.7, 320, 90, 0.05, 0.14); hiss(B, t + b, 1.6, 0, 3000, 0.7, 0.1); });
  } };
  // A lesson appearing on the screen: one soft double tap, like a finger on a tabla's rim.
  M.lesson = { len: 0.5, lvl: 0.28, make: function (B, t) {
    KIT.na(B, t, 0.7, 880); KIT.tin(B, t + 0.11, 0.9, 1174.66);
  } };
  // Smog closing in: a low, breathy swell.
  M.smog = { len: 1.5, lvl: 0.5, sat: 1.2, make: function (B, t) {
    air(B, t, 0.9, 1, { kind: 1, f0: 420, f1: 780, q: 1.1, a: 0.55, r: 0.45, am: [[5.5, 0.25]], seed: 41 });
    tone(B, t, 196, 1.0, 0.16, { w1: 2, w2: 2, d1: -20, d2: 22, m2: 1, a: 0.5, s: 1, r: 0.35, fa: 900, bend: 0.94 });
  } };
  // --- marks that only ever sound far off, in a bed ---
  M.drip = { len: 0.4, lvl: 0.2, make: function (B, t, f) { tone(B, t, f || 1500, 0.035, 1, { w1: 0, a: 0.002, d: 0.06, s: 0, r: 0.03, bend: 1.4, bt: 0.03 }); tone(B, t + 0.004, (f || 1500) * 0.5, 0.02, 0.3, { w1: 0, a: 0.002, d: 0.04, s: 0, r: 0.02 }); } };
  M.owl = { len: 1.6, lvl: 0.07, make: function (B, t) {
    var P = { w1: 0, w2: 1, m2: 0.15, a: 0.05, d: 0.2, s: 0.8, r: 0.12, bend: 0.94, vr: 5, vd: 12, vt: 0 };
    tone(B, t, 410, 0.3, 1, P); tone(B, t + 0.62, 400, 0.17, 0.8, P); tone(B, t + 0.86, 395, 0.34, 0.9, P);
  } };
  M.bat = { len: 0.4, lvl: 0.12, make: function (B, t) { for (var i = 0; i < 4; i++) tone(B, t + i * 0.055, 5600 - i * 180, 0.022, 1 - i * 0.15, { w1: 0, a: 0.003, s: 1, r: 0.01, bend: 0.78 }); } };
  M.pigeon = { len: 1.2, lvl: 0.16, make: function (B, t) {
    var P = { w1: 0, w2: 1, m2: 0.2, a: 0.05, s: 1, r: 0.08, bend: 1.07, tr: 23, td: 0.55 };
    tone(B, t, 430, 0.28, 0.8, P); tone(B, t + 0.4, 445, 0.42, 1, P);
  } };

  // Every mark rendered once: { rate, marks: { name: samples } }, each brought to its own level.
  SY.renderMark = function (name, rate) {
    var m = M[name], B = Buf(m.len, rate, false); m.make(B, 0.005);
    var pk = SY.peak(B.d) || 1, n = B.n, d = B.d, f = Math.min(n, Math.round(0.02 * rate)), i;
    // sat: the tops of its spikes are pressed down (the more, the higher the number), which makes a sound of sharp
    // strokes as loud as its peak allows. A brass band blares and a cracker bangs: neither is hurt by it.
    if (m.sat) { var q = m.sat / pk, t1 = 1 / SY.tanh(m.sat); for (i = 0; i < n; i++) d[i] = SY.tanh(d[i] * q) * t1; pk = SY.peak(d) || 1; }
    var k = m.lvl / pk;
    for (i = 0; i < n; i++) d[i] *= k;
    for (i = 0; i < f; i++) d[n - 1 - i] *= i / f;          // nothing is cut off at the end of its buffer
    return d;
  };
  SY.renderMarks = function (rate) { rate = rate || SY.RATE; var out = { rate: rate, marks: {} }; Object.keys(M).forEach(function (k) { out.marks[k] = SY.renderMark(k, rate); }); return out; };

  // ---------- beds ----------
  // each: { len: seconds, lvl: the A-weighted level it is brought to, make: function (B) } where B is a loop
  function scatter(B, seed, n, fn) { var r = rng(seed), L = B.n / B.rate; for (var i = 0; i < n; i++) fn((i + 0.15 + 0.7 * r()) * L / n, r); }
  function far(B, name, t, v, arg) {           // a mark heard from a distance: quieter, its top taken off, a little of the street's own echo
    var m = M[name], T = Buf(m.len, B.rate, false), lp = 0, a = 1 - Math.exp(-2 * Math.PI * 1500 / B.rate), j = Math.round(t * B.rate) % B.n;
    m.make(T, 0.005, arg); var pk = SY.peak(T.d) || 1;
    for (var i = 0; i < T.n; i++) { lp += a * (T.d[i] / pk - lp); B.d[j] += v * lp; if (++j >= B.n) j = 0; }
  }
  var swell = function (L, k, depth) { return [k / L, depth]; };     // a slow rise and fall that comes round exactly with the loop

  // A lane in Chandni Chowk: voices from every doorway, pigeons under the eaves, a horn out on the main road.
  BED.lane = { len: 30, lvl: 0.0105, make: function (B) {
    var L = B.n / B.rate;
    air(B, 0, L, 1, { kind: 1, f0: 480, q: 0.6, loop: 1, am: [swell(L, 2, 0.25), swell(L, 7, 0.2), [3.1, 0.22], [4.7, 0.18]], fm: [3 / L, 0.2], seed: 101 });
    air(B, 0, L, 0.5, { kind: 1, f0: 1350, q: 0.9, loop: 1, am: [swell(L, 3, 0.3), [3.7, 0.3], [5.9, 0.25], [2.2, 0.2]], fm: [5 / L, 0.25], seed: 103 });
    scatter(B, 7, 3, function (t) { far(B, 'pigeon', t, 0.5); });
    scatter(B, 9, 3, function (t, r) { far(B, 'horn', t, 0.3, 392 + 180 * r()); });
  } };
  // Connaught Place: traffic going round the outer circle, horns far off.
  BED.cp = { len: 30, lvl: 0.0105, make: function (B) {
    var L = B.n / B.rate;
    air(B, 0, L, 1, { kind: 1, f0: 340, q: 0.5, loop: 1, am: [swell(L, 3, 0.35), swell(L, 5, 0.25), swell(L, 11, 0.15)], fm: [4 / L, 0.3], seed: 201 });
    air(B, 0, L, 0.3, { kind: 1, f0: 1100, q: 0.6, loop: 1, am: [swell(L, 4, 0.4), swell(L, 9, 0.3)], seed: 203 });
    tone(B, 0, 98, L, 0.07, { w1: 2, w2: 2, d1: -9, d2: 11, m2: 1, a: 0.3, s: 1, r: 0.3, fa: 700 });
    scatter(B, 11, 7, function (t, r) { far(B, 'horn', t, 0.32 + 0.2 * r(), [349, 392, 440, 466, 523][Math.floor(r() * 5)]); });
  } };
  // Palika Bazaar, underground: a hundred small speakers, each with its own tune, and the crowd.
  BED.palika = { len: 24, lvl: 0.012, make: function (B) {
    var L = B.n / B.rate, sets = [[1175, 1319, 1568, 1760, 2093], [988, 1109, 1319, 1480, 1661], [1397, 1568, 1865, 2093, 2349]];
    air(B, 0, L, 0.35, { kind: 1, f0: 620, q: 0.6, loop: 1, am: [swell(L, 2, 0.2), [3.3, 0.25], [5.1, 0.2]], seed: 301 });
    sets.forEach(function (set, si) {             // three stalls' toys: each a run of quick notes at its own speed
      var r = rng(310 + si), step = [0.13, 0.17, 0.11][si], x = r() * step, n = 0;
      while (x < L) { if (r() < 0.62) INST.bleep(B, x, set[(n + Math.floor(r() * 2)) % 5] * (si === 1 ? 1 : 0.5 + 0.5 * (r() < 0.8)), 0.06, 0.5 + 0.3 * r()); n++; x += step * (r() < 0.12 ? 3 : 1); }
    });
    scatter(B, 13, 5, function (t) { far(B, 'coin', t, 0.5); });
  } };
  // Agrasen ki Baoli: water somewhere below, wind in the arches, a bat.
  BED.baoli = { len: 30, lvl: 0.0085, make: function (B) {
    var L = B.n / B.rate, W = Buf(L, B.rate, true);
    air(B, 0, L, 1, { kind: 1, f0: 420, q: 1.6, loop: 1, am: [swell(L, 2, 0.5), swell(L, 5, 0.3)], fm: [3 / L, 0.5], seed: 401 });
    scatter(W, 15, 11, function (t, r) { M.drip.make(W, t, 1200 + 900 * r()); });
    SY.echo(W, 0.41, 0.5, 0.8, 2600);
    for (var i = 0; i < B.n; i++) B.d[i] += 0.5 * W.d[i];
    scatter(B, 17, 3, function (t) { far(B, 'bat', t, 0.2); });
  } };
  // Lodhi Garden at night: crickets, a breath of wind, an owl.
  BED.lodhi = { len: 30, lvl: 0.0085, make: function (B) {
    var L = B.n / B.rate;
    [[4300, 0.33, 0.9], [4720, 0.41, 0.6], [3950, 0.29, 0.5]].forEach(function (c, ci) {       // three crickets: a chirp is three quick pulses
      var r = rng(500 + ci), x = r() * c[1];
      while (x < L - 0.1) { for (var k = 0; k < 3; k++) tone(B, x + k * 0.017, c[0], 0.011, c[2] * (0.7 + 0.3 * r()), { w1: 0, a: 0.003, s: 1, r: 0.006 }); x += c[1] * (0.94 + 0.12 * r()) * (r() < 0.06 ? 4 : 1); }
    });
    air(B, 0, L, 0.9, { kind: 1, f0: 500, q: 0.9, loop: 1, am: [swell(L, 2, 0.5), swell(L, 3, 0.3)], fm: [2 / L, 0.4], seed: 501 });
    scatter(B, 19, 2, function (t) { far(B, 'owl', t, 0.55); });
  } };
  // Open ground at night (the river, the lawns at India Gate): wind, and the city a long way off.
  BED.open = { len: 30, lvl: 0.0085, make: function (B) {
    var L = B.n / B.rate;
    air(B, 0, L, 1, { kind: 1, f0: 380, q: 1.2, loop: 1, am: [swell(L, 2, 0.5), swell(L, 5, 0.3), swell(L, 9, 0.2)], fm: [3 / L, 0.5], seed: 601 });
    air(B, 0, L, 0.4, { kind: 1, f0: 300, q: 0.5, loop: 1, am: [swell(L, 4, 0.4)], seed: 603 });
    scatter(B, 21, 3, function (t, r) { far(B, 'horn', t, 0.2, 392 + 130 * r()); });
  } };
  // The Metro between two stations: the hum of the car, and the wheels over the joints.
  BED.metro = { len: 16.2, lvl: 0.013, make: function (B) {
    var L = B.n / B.rate, x;
    tone(B, 0, 110, L, 0.2, { w1: 2, w2: 2, d1: -7, d2: 8, m2: 1, a: 0.2, s: 1, r: 0.2, fa: 900 });
    tone(B, 0, 330, L, 0.05, { w1: 1, a: 0.2, s: 1, r: 0.2, tr: 6 / L, td: 0.5 });
    air(B, 0, L, 1, { kind: 1, f0: 520, q: 0.5, loop: 1, am: [swell(L, 3, 0.2)], seed: 701 });
    for (x = 0.2; x < L - 0.3; x += 0.9) { thump(B, x, 0.5, 210, 120, 0.02, 0.05); hiss(B, x, 0.4, 1, 1300, 1.5, 0.02); thump(B, x + 0.13, 0.4, 200, 115, 0.02, 0.05); hiss(B, x + 0.13, 0.3, 1, 1300, 1.5, 0.02); }
  } };
  SY.renderBed = function (name, rate) {
    rate = rate || SY.RATE;
    var b = BED[name], B = Buf(b.len, rate, true); b.make(B);
    var k = b.lvl / Math.max(1e-7, SY.aRms(B.d, rate));
    for (var i = 0; i < B.n; i++) B.d[i] *= k;
    return { name: name, rate: rate, len: B.n / rate, data: B.d };
  };

  // A bed is mixed to sit under a theme. Where no theme is playing (a boss's garden before he shows himself, the ride
  // between levels, or the player has turned the music off) the bed is all there is, and it is brought up by this much.
  SY.BED_ALONE = 2.2;

  // ---------- which place sounds like what ----------
  // By level number. theme: the music; bossTheme: what takes over while a boss is up; bed: the place sound;
  // marks: [name, the shortest and longest wait between two of them in seconds, level (set so that the mark clears
  // this place's music: node tools/snd.js heard)]; under: below this row of the
  // map Dave is underground, where the theme gains a layer and the bed changes.
  // Levels 5 to 8 borrow from the first four until they get music and place sound of their own.
  SY.places = {
    1: { theme: 'purani', bed: 'lane', marks: [['bell', 9, 22, 0.8], ['cooker', 16, 40, 0.8], ['auto', 14, 34, 0.9]] },
    2: { theme: 'cp', bed: 'cp', marks: [['auto', 9, 22, 0.9], ['bus', 15, 36, 0.8], ['horn', 7, 16, 0.7]], under: { row: 12, layer: 'palika', bed: 'palika', marks: [] } },
    3: { theme: 'baoli', bed: 'baoli', marks: [['owl', 20, 45, 0.6]] },
    4: { theme: null, bossTheme: 'boss', bed: 'lodhi', marks: [['koel', 18, 40, 0.8], ['owl', 22, 50, 0.6]] },
    5: { theme: 'cp', bed: 'cp', marks: [['cooker', 14, 34, 1.1], ['kite', 8, 20, 1.3], ['crow', 12, 30, 1.2]] },
    6: { theme: 'baoli', bed: 'lodhi', marks: [['owl', 14, 34, 0.7]] },
    7: { theme: 'purani', bed: 'open', marks: [['crow', 10, 26, 1.2]] },
    8: { theme: null, bossTheme: 'boss', bed: 'open', marks: [['horn', 12, 30, 0.6]] }
  };
};
DDD.PLACE_MOD(DDD);
