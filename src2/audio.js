/* ===== Dangerous Delhi Dave v2 — sound =====
   Effects in the style of a PC speaker (square waves and filtered noise), a small music player (music.js) and a quiet
   bed of place sound with Delhi's sound marks (place.js). Everything is made in the browser: there are no samples.

   Three buses, each with its own level (the pause menu sets them), into one limiter:

       effects -> 4.2 kHz low-pass --\
       music   -----------------------> mix -> limiter -> ceiling -> mute -> out
       place   ----------------------/

   The limiter is the browser's compressor set hard (threshold -6 dB, ratio 20). It looks 6 ms ahead, so a burst does
   not overshoot, and it lifts everything under the threshold by 3.4 dB: the levels below are chosen with that in mind.
   The ceiling is a wave shaper that is a straight line up to 0.9 and bends to 1.0 after it: it does nothing unless the
   limiter is beaten, and then nothing can leave above full level.

   The same graph can be built on an offline context. That is how a theme is rendered into a looping buffer, and how
   the checks measure levels without ears (AU.offline).
*/
(function (D) {
  'use strict';
  var AU = D.AUDIO = { muted: false, ctx: null, g: null, vol: { fx: 3, mus: 3, amb: 3 }, shift: 0 };
  // AU.shift: seconds from now at which the next effect asked for starts. Always 0 in play; the checks use it to lay
  // several effects out along one rendering.
  // the five positions of each level control: off, quiet, half, as mixed, loud
  AU.STEP = [0, 0.25, 0.5, 1, 1.6];
  // each bus's gain at "as mixed". Version 16 sent its effects out at 0.11 and nothing else.
  AU.MIX = { fx: 0.44, mus: 1, amb: 1 };
  AU.LIMIT = { threshold: -6, knee: 0, ratio: 20, attack: 0.001, release: 0.08 };

  // noise that is the same every time, so that a rendering can be measured twice and compared
  AU.noiseBuf = function (ctx, sec, seed) {
    var len = Math.floor(ctx.sampleRate * sec), buf = ctx.createBuffer(1, len, ctx.sampleRate), ch = buf.getChannelData(0), s = seed || 0x2545f491;
    for (var i = 0; i < len; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; ch[i] = (s >>> 0) / 2147483648 - 1; }
    return buf;
  };
  var CEIL = null;
  function ceiling() {
    if (CEIL) return CEIL;
    var n = 2049, c = new Float32Array(n);
    for (var i = 0; i < n; i++) { var x = (i / (n - 1)) * 4 - 2, a = Math.abs(x), y = a <= 0.9 ? a : 0.9 + 0.1 * (1 - Math.exp(-(a - 0.9) / 0.1)); c[i] = x < 0 ? -y : y; }
    return (CEIL = c);
  }
  // One sound graph on a context. raw: the buses go straight out, with no limiter (for rendering a theme, which meets
  // the limiter later, when it is played).
  AU.graph = function (ctx, raw) {
    var g = { ctx: ctx, raw: !!raw };
    g.out = ctx.createGain(); g.out.gain.value = 1; g.out.connect(ctx.destination);
    g.mix = ctx.createGain();
    if (raw) g.mix.connect(g.out);
    else {
      g.lim = ctx.createDynamicsCompressor();
      g.lim.threshold.value = AU.LIMIT.threshold; g.lim.knee.value = AU.LIMIT.knee; g.lim.ratio.value = AU.LIMIT.ratio; g.lim.attack.value = AU.LIMIT.attack; g.lim.release.value = AU.LIMIT.release;
      g.ceil = ctx.createWaveShaper(); g.ceil.curve = ceiling();
      var pre = ctx.createGain(); pre.gain.value = 0.5;                  // the shaper's curve spans -2 to 2
      var post = ctx.createGain(); post.gain.value = 1;
      g.mix.connect(g.lim); g.lim.connect(pre); pre.connect(g.ceil); g.ceil.connect(post); post.connect(g.out);
    }
    g.fx = ctx.createGain(); g.lp = ctx.createBiquadFilter(); g.lp.type = 'lowpass'; g.lp.frequency.value = 4200; g.fx.connect(g.lp); g.lp.connect(g.mix);
    g.fxhi = ctx.createGain(); g.fxhi.connect(g.mix);      // for effects that need their top (glass, coins, bells): the same level, no low-pass
    g.mus = ctx.createGain(); g.mus.connect(g.mix);
    g.amb = ctx.createGain(); g.amb.connect(g.mix);
    g.fx.gain.value = g.fxhi.gain.value = AU.MIX.fx; g.mus.gain.value = AU.MIX.mus; g.amb.gain.value = AU.MIX.amb;
    g.noise = AU.noiseBuf(ctx, 0.5);
    return g;
  };
  function busGain(bus) { return AU.MIX[bus] * AU.STEP[Math.max(0, Math.min(4, AU.vol[bus] | 0))]; }
  function applyVol(dt) {
    var g = AU.g; if (!g) return;
    ['fx', 'mus', 'amb'].forEach(function (b) { g[b].gain.setTargetAtTime(busGain(b), g.ctx.currentTime, dt || 0.03); });
    g.fxhi.gain.setTargetAtTime(busGain('fx'), g.ctx.currentTime, dt || 0.03);
  }

  AU.init = function () {
    try {
      if (AU.ctx) { if (AU.ctx.state === 'suspended' && !AU.asleep) AU.ctx.resume(); return; }
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      AU.ctx = new AC();
      AU.g = AU.graph(AU.ctx);
      AU.master = AU.g.out; AU.g.out.gain.value = AU.muted ? 0 : 1;
      applyVol(0.001);
      if (AU.onStart) AU.onStart();
    } catch (e) { AU.ctx = null; AU.g = null; }
  };
  AU.setMuted = function (m) {
    AU.muted = m;
    if (AU.g) AU.g.out.gain.setTargetAtTime(m ? 0 : 1, AU.ctx.currentTime, 0.02);
  };
  // bus: 'fx', 'mus' or 'amb'; pos: 0 (off) to 4
  AU.setVol = function (bus, pos) { AU.vol[bus] = Math.max(0, Math.min(4, pos | 0)); applyVol(); };
  // the page is hidden, or back: nothing should play in a tab or an app nobody is looking at
  AU.sleep = function (on) {
    AU.asleep = !!on;
    try { if (AU.ctx) { if (on) AU.ctx.suspend(); else AU.ctx.resume(); } } catch (e) { }
  };
  // Render what fn schedules, on a fresh graph, to a buffer. fn is given the graph. Resolves with an AudioBuffer.
  AU.offline = function (seconds, rate, fn, raw) {
    var OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OC) return Promise.reject(new Error('no offline audio here'));
    var ctx = new OC(1, Math.max(1, Math.ceil(seconds * rate)), rate), keep = AU.g, keepMuted = AU.muted;
    AU.g = AU.graph(ctx, raw); AU.muted = false;
    try { fn(AU.g); } finally { AU.g = keep; AU.muted = keepMuted; }
    return new Promise(function (ok, no) {
      var done = false;
      ctx.oncomplete = function (e) { if (!done) { done = true; ok(e.renderedBuffer); } };
      try { var p = ctx.startRendering(); if (p && p.then) p.then(function (b) { if (!done) { done = true; ok(b); } }, no); } catch (e) { no(e); }
    });
  };

  // ---------- effects ----------
  var K = 1;                                    // the trim of the effect being made (TRIM below)
  // notes: [freq, durSec, glideTo?] (freq 0 = rest)
  function seq(notes, vol, type, at) {
    var g = AU.g; if (!g || AU.muted) return;
    var t = g.ctx.currentTime + 0.005 + (at || 0) + AU.shift, v = (vol || 0.5) * K;
    notes.forEach(function (n) {
      if (n[0] > 0) {
        var o = g.ctx.createOscillator(), gn = g.ctx.createGain();
        o.type = type || 'square'; o.frequency.setValueAtTime(n[0], t);
        if (n[2]) o.frequency.exponentialRampToValueAtTime(n[2], t + n[1]);
        gn.gain.setValueAtTime(v, t); gn.gain.setValueAtTime(v, t + n[1] * 0.85); gn.gain.linearRampToValueAtTime(0, t + n[1]);
        o.connect(gn); gn.connect(g.fx); o.start(t); o.stop(t + n[1] + 0.01);
      }
      t += n[1];
    });
  }
  function noise(dur, vol, f0, f1, q, at) {
    var g = AU.g; if (!g || AU.muted || !g.noise) return;
    var t = g.ctx.currentTime + 0.005 + (at || 0) + AU.shift;
    var s = g.ctx.createBufferSource(); s.buffer = g.noise; s.loop = true;
    var bp = g.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur); bp.Q.value = q || 1.2;
    var gn = g.ctx.createGain(); gn.gain.setValueAtTime(vol * K, t); gn.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(bp); bp.connect(gn); gn.connect(g.fx); s.start(t); s.stop(t + dur + 0.02);
  }
  AU._seq = seq; AU._noise = noise;
  function mark(name, vol, later) { return !!(AU.mark && AU.mark(name, 'fx', vol == null ? 1 : vol, 0, later)); }
  // Raag Bhupali (S R G P D S') — the pentatonic used for every jingle
  var SA = 523.25, BH = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2, 3];
  function bh(i) { return SA * BH[i]; }

  // One level for all effects does not make them all heard: in Version 16 the loudest 50 ms of the quietest sat 34 dB
  // under that of the loudest. The ones made of filtered noise were weakest (a narrow band lets little of the noise
  // through, and a burst is over in a hundredth of a second), and they are the ones that warn: a spit, a throw, wings,
  // a cough. Each effect is lifted here by its own factor so that it lands in the band its job needs, measured as the
  // A-weighted level of its loudest 50 ms through the whole chain (node test2/sndlab.js fx prints the table):
  // rewards 12 to 14 dB under full level, the player's own squirt and hits 17 to 20, warnings 21 to 24, a refill's
  // glug 25, a single drop 30, a landing 32. No effect alone reaches the limiter's threshold.
  // (Measure half a second into a rendering, never at its start: the browser's limiter comes up to its gain over the
  // first few hundredths of a second of a context's life, and a burst that sounds there reads 10 dB low.)
  AU.TRIM = { land: 5.4, drip: 1.5, refill: 2.3, low: 1.8, dry: 1.2, shoot: 1.6, hit: 1.45, mkill: 1.4, splat: 5, absorb: 4, boom: 1.55, shatter: 1.6, thud: 4, rumble: 3.5,
    hiss: 1.95, buzz: 2.9, groan: 2.2, moo: 1.8, wail: 1.45, dive: 1.4, screech: 1.4, leap: 1.3, flutter: 5, spit: 12, 'throw': 7.5, cough: 12, boss: 1.4, menu: 1.15 };

  AU.FX = {
    jump: function () { seq([[300, 0.035, 560], [560, 0.05, 760]], 0.3); },
    land: function () { noise(0.06, 0.25, 500, 120, 0.8); },
    pickup: function () { seq([[bh(4) * 2, 0.035], [bh(5) * 2, 0.035], [bh(7) * 2, 0.05]], 0.35); },
    kulhad: function () { seq([[bh(0), 0.06], [bh(1), 0.06], [bh(2), 0.06], [bh(3), 0.06], [bh(4), 0.06], [bh(5), 0.06], [bh(7), 0.08], [bh(8), 0.18]], 0.4); },
    shoot: function () { noise(0.16, 0.5, 5200, 1400, 0.7); seq([[900, 0.05, 300]], 0.12); },   // pssshh of the pichkari
    empty: function () { seq([[1800, 0.012], [0, 0.03], [1600, 0.012]], 0.25); },                 // click-click
    refill: function (arg) { var rf = 230 * Math.pow(1.08, Math.max(1, Math.min(8, arg || 1))); seq([[rf, 0.05, rf * 1.6]], 0.14, 'triangle'); noise(0.07, 0.16, 700, 1600, 3); }, // glug, a little higher with each drop
    full: function () { seq([[bh(4), 0.05], [bh(5), 0.1]], 0.26, 'triangle'); },                  // the tank is full
    tink: function () { seq([[2200, 0.012], [0, 0.02], [1500, 0.02]], 0.18); },                    // dry tick: nothing there to squirt
    drip: function () { seq([[1400, 0.018, 1000]], 0.09, 'triangle'); },                            // one drop into the tank while he is on the move: far softer than the glug of pumping
    low: function () { seq([[620, 0.03], [0, 0.04], [620, 0.03]], 0.22, 'triangle'); },            // two soft ticks: two drops left
    dry: function () { seq([[180, 0.09, 110]], 0.3, 'triangle'); seq([[540, 0.07, 330]], 0.45, 'triangle'); noise(0.05, 0.6, 800, 400, 2); }, // a hollow knock: empty (with an octave and a half on top, for a small speaker)
    water: function () { noise(0.22, 0.3, 900, 2600, 1.5); seq([[bh(2), 0.05], [bh(4), 0.05], [bh(5), 0.12]], 0.26, 'triangle'); },      // a bucketful
    hit: function () { seq([[300, 0.04, 180]], 0.3); noise(0.05, 0.3, 2400, 800); },
    mkill: function () { noise(0.35, 0.55, 1800, 120); seq([[600, 0.25, 70]], 0.25); },
    absorb: function () { noise(0.3, 0.3, 700, 220, 0.6); },
    settle: function () { noise(0.5, 0.34, 700, 90, 0.7); seq([[bh(4), 0.06], [bh(2), 0.06], [bh(0), 0.16]], 0.24, 'triangle'); },      // the cloud comes down: a long falling hush
    groan: function () { seq([[140, 0.18, 95], [110, 0.2, 80]], 0.22, 'sawtooth'); },
    'throw': function () { noise(0.1, 0.3, 1200, 3000, 1.5); },
    hiss: function () { noise(0.45, 0.32, 7000, 3600, 2); seq([[2600, 0.05, 2200], [0, 0.05], [2600, 0.05, 2200]], 0.07); },   // the spider's warning: long enough to notice
    die: function () { seq([[880, 0.7, 55]], 0.4); noise(0.5, 0.35, 900, 90); },
    hurt: function () { seq([[520, 0.07, 300], [300, 0.1, 170]], 0.34); noise(0.09, 0.3, 1500, 500); },      // a hit that is not the last: short and lower than the death cry
    doorin: function () { seq([[bh(3), 0.05], [bh(1), 0.05], [bh(0) / 2, 0.08]], 0.3); noise(0.12, 0.2, 400, 200); },
    doorout: function () { seq([[bh(0) / 2, 0.05], [bh(2), 0.05], [bh(4), 0.08]], 0.3); },
    door: function () { seq([[bh(0), 0.08], [bh(1), 0.08], [bh(2), 0.08], [bh(3), 0.08], [bh(4), 0.08], [bh(5), 0.08], [0, 0.04], [bh(4), 0.08], [bh(5), 0.24]], 0.4); mark('dhol', 1.2, 0.05); },      // the level is cleared: the old run of notes, over a dhol roll
    // Sound marks (place.js): each is asked for from the bank the synthesizer made; until that is ready, the old jingle.
    extralife: function () { if (!mark('band', 1.2)) seq([[bh(5), 0.05], [bh(7), 0.05], [bh(5), 0.05], [bh(7), 0.05], [bh(8), 0.2]], 0.38); },       // a band-baaja stab
    checkpoint: function () { if (!mark('chai')) seq([[bh(0), 0.06], [bh(2), 0.06], [bh(4), 0.06], [bh(5), 0.14]], 0.3, 'triangle'); },  // two glasses of chai
    token: function () { if (!mark('coin', 1.1)) AU.FX.pickup(); },                // a coin on a steel plate
    bhoot: function () { mark('growl'); seq([[700, 0.35, 260]], 0.12 * 1.45, 'sine', 0.5); seq([[1400, 0.3, 900]], 0.05 * 1.45, 'sine', 0.5); },   // a street dog growls, and then the wail
    lesson: function () { if (!mark('lesson')) seq([[bh(4) * 2, 0.03], [0, 0.05], [bh(5) * 2, 0.05]], 0.12, 'triangle'); },       // a lesson has come up on the screen
    smognear: function () { if (!mark('smog')) noise(0.7, 0.9, 400, 800, 1); },                                                      // smog closing in
    metro: function () { if (!mark('metro')) seq([[587.33, 0.25], [880, 0.25], [739.99, 0.4]], 0.2, 'triangle'); },                // the doors of the ride between levels
    crackers: function () { mark('crackers', 1.2); },
    menu: function () { seq([[880, 0.025]], 0.25); },
    select: function () { seq([[660, 0.04], [990, 0.06]], 0.3); },
    start: function () { seq([[bh(0), 0.1], [bh(2), 0.1], [bh(3), 0.1], [bh(4), 0.1], [bh(5), 0.1], [bh(4), 0.1], [bh(3), 0.1], [bh(2), 0.1], [bh(3), 0.3]], 0.35); },
    gameover: function () { seq([[bh(3), 0.18], [bh(2), 0.18], [bh(1), 0.18], [bh(0), 0.5]], 0.35); },
    victory: function () { seq([[bh(0), 0.12], [bh(2), 0.12], [bh(3), 0.12], [bh(5), 0.24], [bh(4), 0.12], [bh(5), 0.12], [bh(7), 0.12], [bh(8), 0.5]], 0.38); },
    boss: function () { seq([[110, 0.12], [0, 0.04], [104, 0.12], [0, 0.04], [98, 0.3]], 0.35, 'sawtooth'); seq([[220, 0.12], [0, 0.04], [208, 0.12], [0, 0.04], [196, 0.3]], 0.2, 'sawtooth'); },
    bossdown: function () { seq([[bh(0), 0.08], [bh(2), 0.08], [bh(4), 0.08], [bh(5), 0.08], [bh(7), 0.08], [bh(8), 0.3]], 0.4); noise(0.6, 0.4, 1600, 100); mark('crackers', 1.2, 0.55); },      // and a string of crackers
    unlock: function () { seq([[bh(4), 0.06], [bh(5), 0.06], [bh(8), 0.2]], 0.35); },
    locked: function () { seq([[150, 0.08], [0, 0.03], [130, 0.12]], 0.3); },
    spit: function () { noise(0.12, 0.3, 900, 300, 2); },
    buzz: function () { seq([[220, 0.25, 240]], 0.12, 'sawtooth'); },
    dive: function () { seq([[300, 0.3, 900]], 0.18, 'sawtooth'); },
    thud: function () { noise(0.25, 0.5, 520, 110, 0.7); },
    boom: function () { noise(0.45, 0.6, 1400, 80, 0.6); seq([[90, 0.2, 40]], 0.3); },
    rumble: function () { noise(0.6, 0.35, 420, 110, 0.6); seq([[98, 0.5, 62]], 0.12, 'sawtooth'); },
    cough: function () { noise(0.12, 0.3, 600, 300, 1.5); },
    cure: function () { seq([[bh(2) * 2, 0.04], [bh(4) * 2, 0.04], [bh(5) * 2, 0.04], [bh(7) * 2, 0.04], [bh(8) * 2, 0.1]], 0.22, 'triangle'); noise(0.3, 0.16, 800, 3000, 0.8); },
    chatter: function () { seq([[900, 0.03], [0, 0.02], [1100, 0.03], [0, 0.02], [950, 0.03], [0, 0.02], [1200, 0.04]], 0.14); },
    wail: function () { seq([[700, 0.35, 260]], 0.12, 'sine'); seq([[1400, 0.3, 900]], 0.05, 'sine'); },
    splat: function () { noise(0.18, 0.4, 900, 200, 0.9); },
    combo: function (arg) { var n = Math.min(6, arg || 2); seq([[bh(n), 0.05], [bh(n + 1 > 8 ? 8 : n + 1), 0.05], [bh(Math.min(8, n + 2)) * 2, 0.09]], 0.3); },
    cheer: function () { seq([[bh(4), 0.07], [bh(5), 0.07], [bh(7), 0.07], [bh(8), 0.07], [bh(7), 0.07], [bh(8), 0.22]], 0.32); },
    flutter: function () { noise(0.35, 0.2, 2400, 900, 2.5); },
    moo: function () { seq([[150, 0.25, 120], [120, 0.4, 100]], 0.22, 'sawtooth'); },
    shatter: function () { noise(0.25, 0.45, 3000, 600, 1); seq([[2400, 0.03], [3000, 0.03], [2000, 0.04]], 0.1, 'triangle'); },
    screech: function () { seq([[1400, 0.06, 1900], [1700, 0.08, 1200]], 0.16, 'sawtooth'); },
    leap: function () { seq([[700, 0.05, 1500], [1500, 0.09, 900]], 0.14, 'sawtooth'); },      // the monkey leaves the ground
    squeak: function () { seq([[2200, 0.04, 2800], [2600, 0.03, 2000]], 0.12); },
    zap: function () { seq([[1800, 0.05, 600], [1200, 0.05, 400]], 0.18); }
  };

  AU.play = function (name, arg) {
    if (!AU.g || AU.muted) return;
    var f = AU.FX[name]; if (!f || !AU.FX.hasOwnProperty(name)) return;
    if (AU.g === AU.live() && AU.vol.fx === 0) return;
    K = AU.TRIM[name] || 1;
    try { f(arg); } finally { K = 1; }
  };
  AU.live = function () { return AU.ctx && AU.g && AU.g.ctx === AU.ctx ? AU.g : null; };
})(DDD);
