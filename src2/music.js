/* ===== Dangerous Delhi Dave v2 — music at play =====
   The synthesizer (synth.js) works a theme out as samples. This file asks for that to be done, in a worker where the
   browser allows one so that no frame of the game waits for it, keeps the last few results, and plays them as loops
   on the sound graph of audio.js. Nothing is scheduled note by note while the game runs.
*/
(function (D) {
  'use strict';
  var AU = D.AUDIO, SY = D.SYNTH, MU = AU.MUSIC = { cache: {}, lru: [], cur: null, want: null, keep: 4 };

  // ---------- the worker ----------
  var W = null, jobs = {}, seq = 0;
  MU.worker = 'none yet';                                   // 'yes', or why not: the checks and the frame meter can say
  function inWorker(ev) {                                   // this function's text is the worker's message handler
    var m = ev.data, SY = DDD.SYNTH, out, bufs = [], k;
    try {
      if (m.kind === 'song') { out = SY.renderSong(m.name, m.rate); for (k in out.layers) bufs.push(out.layers[k].buffer); }
      else if (m.kind === 'bed') { out = SY.renderBed(m.name, m.rate); bufs.push(out.data.buffer); }
      else if (m.kind === 'marks') { out = SY.renderMarks(m.rate); for (k in out.marks) bufs.push(out.marks[k].buffer); }
      else throw new Error('unknown job');
      postMessage({ id: m.id, ok: true, out: out }, bufs);
    } catch (e) { postMessage({ id: m.id, ok: false, err: String(e && e.message || e) }); }
  }
  function startWorker() {
    if (W || MU.worker !== 'none yet') return;
    try {
      var src = 'var DDD = {};\n(' + D.SYNTH_MOD.toString() + ')(DDD);\n(' + D.SONGS_MOD.toString() + ')(DDD);\n' + (D.PLACE_MOD ? '(' + D.PLACE_MOD.toString() + ')(DDD);\n' : '') + 'onmessage = ' + inWorker.toString() + ';\n';
      W = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
      W.onmessage = function (ev) { var m = ev.data, j = jobs[m.id]; if (!j) return; delete jobs[m.id]; if (m.ok) j.ok(m.out); else j.no(new Error(m.err)); };
      W.onerror = function (e) { MU.worker = 'failed: ' + (e && e.message || 'error'); W = null; var all = jobs; jobs = {}; Object.keys(all).forEach(function (id) { here(all[id].job).then(all[id].ok, all[id].no); }); if (e && e.preventDefault) e.preventDefault(); };
      MU.worker = 'yes';
    } catch (e) { W = null; MU.worker = 'no: ' + (e && e.message || e); }
  }
  // the same job done here, on the page's own thread, a moment later: only where no worker can be had
  function here(job) {
    return new Promise(function (ok, no) {
      setTimeout(function () {
        try { ok(job.kind === 'song' ? SY.renderSong(job.name, job.rate) : job.kind === 'bed' ? SY.renderBed(job.name, job.rate) : SY.renderMarks(job.rate)); } catch (e) { no(e); }
      }, 30);
    });
  }
  // Have the synthesizer do a job: { kind: 'song' | 'bed' | 'marks', name, rate }. Resolves with what it made.
  MU.ask = function (job) {
    if (MU.noWorker) return here(job);                      // (the checks switch the worker off to try the other way)
    startWorker();
    if (!W) return here(job);
    return new Promise(function (ok, no) { job.id = ++seq; jobs[job.id] = { ok: ok, no: no, job: job }; W.postMessage(job); });
  };

  // ---------- themes ----------
  // Make sure a theme is rendered, now or soon. Needs no sound yet: it can be done before the first tap.
  MU.load = function (name) {
    var c = MU.cache[name];
    if (!c) { c = MU.cache[name] = MU.ask({ kind: 'song', name: name, rate: SY.RATE }); c.catch(function () { delete MU.cache[name]; }); }
    MU.lru = MU.lru.filter(function (n) { return n !== name; }); MU.lru.push(name);
    for (var i = 0; MU.lru.length > MU.keep && i < MU.lru.length;) {      // forget the theme used longest ago, unless it is playing or wanted
      var old = MU.lru[i]; if ((MU.cur && MU.cur.name === old) || MU.want === old) i++; else { MU.lru.splice(i, 1); delete MU.cache[old]; }
    }
    return c;
  };
  MU.duckNode = function (g) { if (!g.duck) { g.duck = g.ctx.createGain(); g.duck.connect(g.mus); } return g.duck; };
  function stop(P, fade) {
    var g = AU.live(); if (!P || !g) return;
    var t = g.ctx.currentTime, f = fade || 0.5; P.gain.gain.cancelScheduledValues(t); P.gain.gain.setTargetAtTime(0, t, f / 4);
    P.srcs.forEach(function (s) { try { s.stop(t + f + 0.1); } catch (e) { } });
  }
  function start(R, on) {
    var g = AU.live(); if (!g) return null;
    var t = g.ctx.currentTime + 0.05, P = { name: R.name, srcs: [], lay: {}, on: {}, gain: g.ctx.createGain(), t0: t, len: R.len };
    P.gain.gain.setValueAtTime(0, t); P.gain.gain.linearRampToValueAtTime(1, t + 0.4); P.gain.connect(MU.duckNode(g));
    if (!R.ab || R.ab.ctx !== g.ctx) R.ab = { ctx: g.ctx, buf: {} };
    Object.keys(R.layers).forEach(function (l) {
      var b = R.ab.buf[l];
      // the samples are handed to the browser once and kept only there: half a minute of a theme is 4 MB, and a phone
      // should not hold it twice
      if (!b) { b = R.ab.buf[l] = g.ctx.createBuffer(1, R.layers[l].length, R.rate); b.getChannelData(0).set(R.layers[l]); R.layers[l] = b.getChannelData(0); }
      var s = g.ctx.createBufferSource(), n = g.ctx.createGain(); s.buffer = b; s.loop = true;
      P.on[l] = l === 'base' || !!(on && on[l]); n.gain.value = P.on[l] ? 1 : 0; s.connect(n); n.connect(P.gain); s.start(t);
      P.srcs.push(s); P.lay[l] = n;
    });
    return P;
  }
  // Play this theme (a name, or nothing for silence) with these extra layers sounding. Safe to call every frame.
  MU.play = function (name, on) {
    MU.want = name || null; MU.wantOn = on || null;
    var g = AU.live(); if (!g) return;
    if (MU.cur && MU.cur.name !== MU.want) { stop(MU.cur, 0.6); MU.cur = null; }
    if (!MU.want) return;
    if (MU.cur) {                                            // the same theme: only its layers may have changed
      Object.keys(MU.cur.lay).forEach(function (l) {
        var o = l === 'base' || !!(on && on[l]); if (MU.cur.on[l] === o) return;
        MU.cur.on[l] = o; MU.cur.lay[l].gain.setTargetAtTime(o ? 1 : 0, g.ctx.currentTime, 0.25);
      });
      return;
    }
    if (MU.loading === name) return;
    MU.loading = name;
    MU.load(name).then(function (R) {
      if (MU.loading === name) MU.loading = null;
      if (MU.want !== name || MU.cur || !AU.live()) return;
      MU.cur = start(R, MU.wantOn);
    }, function () { if (MU.loading === name) MU.loading = null; });
  };
  // Hold the music down (k below 1) or let it back up: under the pause menu, behind a jingle.
  MU.duck = function (k, tc) { var g = AU.live(); if (!g || MU.ducked === k) return; MU.ducked = k; MU.duckNode(g).gain.setTargetAtTime(k, g.ctx.currentTime, tc || 0.15); };

  // ---------- place sound ----------
  var PL = AU.PLACE = { cache: {}, lru: [], cur: null, want: null, bank: null, list: null, wait: {} };
  // Chance of its own. The game's own dice (Math.random) are left alone, so that what sounds when can never change
  // what happens in play, and a run that is replayed for a check stays the same run.
  var dice = (Date.now() ^ 0x5bd1e995) | 0 || 1;
  function chance() { dice ^= dice << 13; dice ^= dice >>> 17; dice ^= dice << 5; return (dice >>> 0) / 4294967296; }
  PL.seed = function (n) { dice = n | 0 || 1; };
  PL.load = function (name) {
    var c = PL.cache[name];
    if (!c) { c = PL.cache[name] = MU.ask({ kind: 'bed', name: name, rate: SY.RATE }); c.catch(function () { delete PL.cache[name]; }); }
    PL.lru = PL.lru.filter(function (n) { return n !== name; }); PL.lru.push(name);
    for (var i = 0; PL.lru.length > 5 && i < PL.lru.length;) { var old = PL.lru[i]; if ((PL.cur && PL.cur.name === old) || PL.want === old) i++; else { PL.lru.splice(i, 1); delete PL.cache[old]; } }
    return c;
  };
  // The bed of this place (a name, or nothing), faded in over the one before. up: how far it is brought up (1 under a
  // theme, more where it is alone). Safe to call every frame.
  PL.bed = function (name, up) {
    PL.want = name || null; PL.up = up || 1;
    var g = AU.live(); if (!g) return;
    if (PL.cur && PL.cur.name === PL.want && PL.cur.up !== PL.up) { PL.cur.up = PL.up; PL.cur.gain.gain.cancelScheduledValues(g.ctx.currentTime); PL.cur.gain.gain.setTargetAtTime(PL.up, g.ctx.currentTime, 0.5); }
    if (PL.cur && PL.cur.name !== PL.want) { var o = PL.cur, t = g.ctx.currentTime; o.gain.gain.cancelScheduledValues(t); o.gain.gain.setTargetAtTime(0, t, 0.3); try { o.src.stop(t + 1.6); } catch (e) { } PL.cur = null; }
    if (!PL.want || PL.cur || PL.loading === name) return;
    PL.loading = name;
    PL.load(name).then(function (R) {
      if (PL.loading === name) PL.loading = null;
      var g2 = AU.live(); if (PL.want !== name || PL.cur || !g2) return;
      var b = R.ab && R.ab.ctx === g2.ctx ? R.ab.buf : null;
      if (!b) { b = g2.ctx.createBuffer(1, R.data.length, R.rate); b.getChannelData(0).set(R.data); R.ab = { ctx: g2.ctx, buf: b }; R.data = b.getChannelData(0); }
      var src = g2.ctx.createBufferSource(), n = g2.ctx.createGain(), t = g2.ctx.currentTime + 0.05;
      src.buffer = b; src.loop = true; n.gain.setValueAtTime(0, t); n.gain.linearRampToValueAtTime(PL.up, t + 1.2); src.connect(n); n.connect(g2.amb); src.start(t);
      PL.cur = { name: name, src: src, gain: n, up: PL.up };
    }, function () { if (PL.loading === name) PL.loading = null; });
  };
  // The sound marks, rendered once and kept: { name: samples }.
  PL.loadBank = function () {
    if (!PL.bankP) PL.bankP = MU.ask({ kind: 'marks', rate: SY.RATE }).then(function (R) { PL.bank = R; PL.bufs = {}; return R; }, function () { PL.bankP = null; });
    return PL.bankP;
  };
  // Play one sound mark. bus: 'amb' (part of the place: far off, under the place sound's level) or 'fx' (an event of
  // the game, under the effects' level). Returns false if the marks are not ready yet.
  AU.mark = function (name, bus, vol, rate, later) {
    var g = AU.g; if (!g || AU.muted || !PL.bank || !PL.bank.marks[name]) return false;
    if (g === AU.live() && AU.vol[bus === 'amb' ? 'amb' : 'fx'] === 0) return true;
    var b = PL.bufs[name];
    if (!b || b.ctx !== g.ctx) { var d = PL.bank.marks[name], ab = g.ctx.createBuffer(1, d.length, PL.bank.rate); ab.getChannelData(0).set(d); b = PL.bufs[name] = { ctx: g.ctx, buf: ab }; }
    var src = g.ctx.createBufferSource(), n = g.ctx.createGain(), t = g.ctx.currentTime + 0.005 + (later || 0) + AU.shift;
    src.buffer = b.buf; if (rate) src.playbackRate.value = rate; n.gain.value = vol == null ? 1 : vol; src.connect(n); n.connect(bus === 'amb' ? g.amb : g.fxhi); src.start(t);
    return true;
  };
  // The marks of the place Dave is in: [[name, shortest wait, longest wait, level], ...] or nothing. Each comes round
  // at a time of its own choosing between its two waits. Called once a frame with the seconds gone by.
  PL.marks = function (list) {
    if (PL.list === list) return;
    PL.list = list || null; PL.wait = {};
    (list || []).forEach(function (m) { PL.wait[m[0]] = m[1] * (0.3 + 0.7 * chance()); });
  };
  PL.tick = function (dt) {
    if (!PL.list || !AU.live() || AU.asleep) return;
    for (var i = 0; i < PL.list.length; i++) {
      var m = PL.list[i];
      if ((PL.wait[m[0]] -= dt) > 0) continue;
      PL.wait[m[0]] = m[1] + (m[2] - m[1]) * chance();
      AU.mark(m[0], 'amb', m[3] * (0.8 + 0.2 * chance()), 0.97 + 0.06 * chance());
    }
  };

  // ---------- the whole scene ----------
  // What should be sounding now: { theme, on: { layer: true }, bed, up, marks, duck }. The game says this every frame;
  // only a change does anything.
  AU.scene = function (S) {
    MU.play(S.theme || null, S.on || null);
    PL.bed(S.bed || null, S.up || 1);
    PL.marks(S.marks || null);
    MU.duck(S.duck == null ? 1 : S.duck);
  };
  // Have these ready before they are asked for (a theme, a bed): rendering starts now, in the worker.
  AU.prepare = function (themes, beds) { (themes || []).forEach(function (n) { if (n) MU.load(n); }); (beds || []).forEach(function (n) { if (n) PL.load(n); }); PL.loadBank(); };
})(DDD);
