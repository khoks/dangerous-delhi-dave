/* ===== Dangerous Delhi Dave v2 — main loop, game flow, persistence, layout ===== */
(function (D) {
  'use strict';
  var IN = D.INPUT, AU = D.AUDIO, E = D.E2, R = D.R2, RG = D.RIG, T = D.T2, SV = D.SAVE, MT = D.METRO;
  var M = D.MAIN = {};
  var STEP = 1000 / 60;
  var canvas, g, mode = 'title';
  var Tt = { t: 0, page: 0, sel: 0, menu: [], idle: 0, touch: false, tab: 1 };
  // one object for each screen that is not the game itself: pause, the ride, Game Over, initials, victory, how tough,
  // the map, the tally, the bazaar, the album
  var G = null, P = null, I = null, O = null, N = null, V = null, Pk = null, MP = null, TL = null, BZ = null, AB = null, msg = null, queued = null;
  var A = { portrait: null, portraitReady: false };
  // The save record (save.js): scores, settings, the wallet, the stars. One object, written whole.
  var store = SV.fresh();
  function modeNow() { return store.mode; }      // how tough: DILLIWALA until told otherwise
  var LV = function () { return D.LEVELS2; };
  function loadStore() { store = SV.load(); }
  function saveStore() { SV.write(); }
  function idxOf(id) { for (var i = 0; i < LV().length; i++) if (LV()[i].id === id) return i; return 0; }
  // the three sound levels (music, effects, place sound), each 0 to 4: 3 is the mix as made
  function volOf(b) { var v = store.vol && store.vol[b]; return v === 0 || v === 1 || v === 2 || v === 4 ? v : 3; }
  function applyVol() { ['mus', 'fx', 'amb'].forEach(function (b) { AU.setVol(b, volOf(b)); }); }
  function bar(b) { var v = volOf(b); return v ? '$$$$'.slice(0, v) + '````'.slice(0, 4 - v) : 'OFF'; }
  function say(text, ticks, color) { msg = { text: text, t: ticks || 120, color: color }; }
  function sayNext(text, ticks, color) {            // after the line that is showing now, cut to a few seconds
    if (msg && msg.t > 20) { msg.t = Math.min(msg.t, 130); queued = { text: text, t: ticks || 120, color: color }; } else say(text, ticks, color);
  }
  // Rewards (an extra life, the golden kulhad, a wave cleared) are told on their own small plate under the lives, one
  // after another, each with its jingle. They used to share the caption line, where a boss's name or a lesson could
  // overwrite them: the second extra life of the recorded run arrived with no message at all (pass 8, SCR-6).
  var toasts = [];
  function toast(text, o) {
    o = o || {};
    if (toasts.length) toasts[0].life = Math.min(toasts[0].life, Math.max(toasts[0].t + 12, 70));      // the one showing makes way
    toasts.push({ text: text, kind: o.kind || '', color: o.color, line: o.line, t: 0, life: o.life || 140 });
    if (toasts.length > 4) toasts.splice(1, toasts.length - 4);
  }
  function tickToasts() { var t = toasts[0]; if (t && ++t.t >= t.life) toasts.shift(); }
  M.isTouch = function () { return IN.touch || Tt.touch; };

  // ---------- title ----------
  function buildTitleMenu() {
    // (CONTINUE went in pass 10: PLAY opens the map, and every station reached is on it)
    Tt.menu = [{ label: 'PLAY', act: 'new' }, { label: 'ALBUM', act: 'album' }];
    Tt.menu.push({ label: 'HOW TO PLAY', act: 'help' });
    Tt.menu.push({ label: 'SOUND: ' + (AU.muted ? 'OFF' : 'ON'), act: 'sound' });
    if (Tt.sel >= Tt.menu.length) Tt.sel = 0;
  }
  function toTitle(page) { mode = 'title'; Tt.page = page || 0; Tt.sub = 0; Tt.idle = 0; Tt.sel = 0; if (Tt.page !== 3) Tt.tab = modeNow(); buildTitleMenu(); }
  function titleAct(act) {
    if (act === 'new') { mode = 'pick'; Pk = { act: act, sel: modeNow(), t: 0, rects: [], back: null }; AU.play('select'); }
    else if (act === 'album') { openAlbum('title'); AU.play('select'); }
    else if (act === 'sound') { toggleMute(); buildTitleMenu(); AU.play('select'); }
    else if (act === 'help') { Tt.page = 2; Tt.sub = 0; Tt.idle = 0; AU.play('select'); }
  }
  function hitMenu(menu, taps) {
    for (var i = 0; i < taps.length; i++) for (var k = 0; k < menu.length; k++) {
      var r = menu[k].rect; if (r && taps[i].x >= r[0] && taps[i].x <= r[0] + r[2] && taps[i].y >= r[1] && taps[i].y <= r[1] + r[3]) return k;
    }
    return -1;
  }
  function updateTitle(e, taps) {
    Tt.t++; Tt.idle++; Tt.touch = M.isTouch();
    if (e.mute) { toggleMute(); buildTitleMenu(); }
    if (Tt.page === 0) {
      if (e.menuUp) { Tt.sel = (Tt.sel + Tt.menu.length - 1) % Tt.menu.length; Tt.idle = 0; AU.play('menu'); }
      if (e.menuDown) { Tt.sel = (Tt.sel + 1) % Tt.menu.length; Tt.idle = 0; AU.play('menu'); }
      var k = hitMenu(Tt.menu, taps);
      if (k >= 0) { Tt.sel = k; titleAct(Tt.menu[k].act); return; }
      if (e.confirm) { titleAct(Tt.menu[Tt.sel].act); return; }
      if (Tt.idle > 660) { Tt.page = 1; Tt.idle = 0; }
    } else {
      // the score tables, one for each way to play: left and right (or a tap on a name) turn to another
      if (Tt.page === 3) {
        var tb = -1; taps.forEach(function (t) { (Tt.tabs || []).forEach(function (r, i) { if (inRect(r, t)) tb = i; }); });
        if (e.left || e.right || tb >= 0) { Tt.tab = tb >= 0 ? tb : (Tt.tab + (e.left ? 2 : 1)) % 3; Tt.idle = 0; AU.play('menu'); return; }
      }
      var more = Tt.page === 2 && Tt.touch && !Tt.sub;       // on touch, How to Play has a second page
      if (Tt.idle > 600) { if (more) Tt.sub = 1; else { Tt.page = Tt.page >= 3 ? 0 : Tt.page + 1; Tt.sub = 0; if (!Tt.page) Tt.sel = 0; } Tt.idle = 0; }
      // back on the title the selection is on PLAY again, not on whatever opened the page
      if (e.confirm || e.back || e.menuUp || e.menuDown || e.fire || e.jump || taps.length) { if (more && !e.back) Tt.sub = 1; else { Tt.page = 0; Tt.sub = 0; Tt.sel = 0; } Tt.idle = 0; AU.play('menu'); }
    }
  }

  // How tough? Three modes: 3, 2 or 1 hits a life. The choice is remembered.
  function inRect(r, t) { return !!r && t.x >= r[0] && t.x <= r[0] + r[2] && t.y >= r[1] && t.y <= r[1] + r[3]; }
  function updatePick(e, taps) {
    Pk.t++; Tt.touch = M.isTouch();
    if (e.back || (taps.length && inRect(Pk.back, taps[0]))) { AU.play('menu'); toTitle(0); return; }
    if (e.menuUp) { Pk.sel = (Pk.sel + 2) % 3; AU.play('menu'); }
    if (e.menuDown) { Pk.sel = (Pk.sel + 1) % 3; AU.play('menu'); }
    var k = -1; taps.forEach(function (t) { Pk.rects.forEach(function (r, i) { if (inRect(r, t)) k = i; }); });
    if (k >= 0 || (e.confirm && Pk.t > 6)) {
      if (k >= 0) Pk.sel = k;
      store.mode = Pk.sel; saveStore(); AU.play('start'); startRun();
    }
  }

  // ---------- game flow ----------
  // A run: three lives and a score of nothing, from the map. It lasts until Game Over is answered with QUIT, the last
  // boss falls, or END RUN on the map; its score then goes for the table of the toughness it was played at. What the
  // record keeps (stars, tokens, postcards, what has been bought) outlives it.
  // Inside a run each station's points are banked on their own (G.bank, by level id). Playing a station again takes
  // its banked points off the score while it is played and puts back the better of the two at the end, so a level
  // cannot be farmed. Lives are counted on plain points (E.addScore), which a replay does add to.
  function startRun() { G = E.newGame(modeNow()); G.bank = {}; G.held = 0; G.score0 = 0; G.merit0 = 0; openMap(); }
  function enterLevel(idx) {            // a visit to a station begins: from the map, or REPLAY on the tally
    G.levelIdx = idx; G.easy = false;
    G.held = (G.bank && G.bank[LV()[idx].id]) || 0; G.score -= G.held; G.shown = G.score;
    G.score0 = G.score; G.merit0 = G.merit;        // TRY AGAIN goes back to these
    beginLevel();
  }
  function leaveLevel() {               // a visit given up: whatever the station had banked before stands
    // (the plain points it made stay counted toward the next extra life: taking them back would let the same life be earned twice)
    G.score = (G.score0 || 0) + (G.held || 0); G.shown = G.score; G.held = 0; G.easy = false;
  }
  // The engine needs to know how much of the level the picture shows (enemies do not start attacks off screen, and the
  // camera frames Dave inside it), where his floor is drawn, and how far the view may run below the level.
  function tellView() {
    var v = LAY.game; if (!v || !G) return;
    G.vw = v.w; G.vh = v.h - 24; G.camFeet = LAY.pads.feet; G.camPadB = LAY.pads.padB || 0; G.camPadL = LAY.pads.sideL || 0; G.camPadR = LAY.pads.sideR || 0;
  }
  function beginLevel() {
    tellView();
    var def = LV()[G.levelIdx], rec = SV.rec(def.id);
    G.bossCarry = 0;
    // AARAAM SE for this level only (offered after a Game Over at a boss): three hits a life, and its points at x1
    G.hits = G.easy ? E.MODES[0].hits : E.MODES[G.mode].hits; G.mult = G.easy ? E.MODES[0].mult : E.MODES[G.mode].mult;
    // what the record says about this place: what he owns, which tokens are banked already, whether its postcard is in the album
    G.up = store.up; G.banked = rec.tok; G.hasCard = !!store.cards['c' + def.id]; G.wallet = store.tokens;
    E.startLevel(G, def);
    G.banner = 150; msg = null; queued = null; toasts = []; taughtAt = {}; mode = 'play'; bossUp = false; leaving = false; hush = 0;
    var here = PLACES[LV()[G.levelIdx].id], next = LV()[G.levelIdx + 1] && PLACES[LV()[G.levelIdx + 1].id];      // have this level's sound ready, and the next one's
    if (next) AU.prepare([next.theme], [next.bed]);
    if (here) AU.prepare([here.theme, here.bossTheme], ['metro', here.under && here.under.bed, here.bed]);
  }
  function toggleMute() { AU.setMuted(!AU.muted); store.muted = AU.muted; saveStore(); syncMute(); }
  function syncMute() { document.body.classList.toggle('muted', !!AU.muted); var b = document.getElementById('b-mute'); if (b) b.setAttribute('aria-pressed', AU.muted ? 'true' : 'false'); }
  M.toggleMute = function () { AU.init(); toggleMute(); if (mode === 'title') buildTitleMenu(); if (P) buildPauseMenu(); };
  function openPause() { if (mode !== 'play') return; mode = 'pause'; P = { sel: 0, menu: [], page: 'main', title: 'PAUSED' }; buildPauseMenu(); AU.play('menu'); }
  // The pause menu has two pages: the menu itself, and SOUND, where music, effects and place sound each have a level
  // (pass 9, AUD-5). A level is four boxes; choosing the row steps it up and round to OFF, and left and right move it.
  function buildPauseMenu() {
    if (!P) return;
    if (P.page === 'sound') { P.title = 'SOUND'; P.menu = [{ label: 'ALL SOUND: ' + (AU.muted ? 'OFF' : 'ON'), act: 'sound' }, { label: 'MUSIC: ' + bar('mus'), act: 'vol', bus: 'mus' }, { label: 'EFFECTS: ' + bar('fx'), act: 'vol', bus: 'fx' }, { label: 'PLACE SOUND: ' + bar('amb'), act: 'vol', bus: 'amb' }, { label: 'BACK', act: 'back' }]; }
    else { P.title = 'PAUSED'; P.menu = [{ label: 'RESUME', act: 'resume' }, { label: 'SOUND', act: 'soundpage' }, { label: 'SCANLINES: ' + (scanOn() ? 'ON' : 'OFF'), act: 'scan' }, { label: 'FRAME METER: ' + (meterOn() ? 'ON' : 'OFF'), act: 'meter' }, { label: 'BACK TO THE MAP', act: 'map' }, { label: 'QUIT TO TITLE', act: 'quit' }]; }
  }
  function stepVol(bus, by) {
    var v = volOf(bus); v = by ? Math.max(0, Math.min(4, v + by)) : (v + 1) % 5;
    store.vol = store.vol || {}; store.vol[bus] = v; saveStore(); applyVol(); buildPauseMenu();
    if (bus === 'fx') AU.play('pickup'); else AU.play('select');          // the effects row answers with an effect, so the level can be heard
  }
  // Scanlines suit a monitor and only blur a phone, so they start off on touch screens. The pause menu switches them.
  function scanOn() { return store.scan == null ? !M.isTouch() : !!store.scan; }
  function applyScan() { document.body.classList.toggle('scan', scanOn()); }
  M.togglePause = function () { if (mode === 'play') openPause(); else if (mode === 'pause') { mode = 'play'; P = null; } };
  function updatePause(e, taps) {
    Tt.t++;
    var k = hitMenu(P.menu, taps);
    if (e.menuUp) { P.sel = (P.sel + P.menu.length - 1) % P.menu.length; AU.play('menu'); }
    if (e.menuDown) { P.sel = (P.sel + 1) % P.menu.length; AU.play('menu'); }
    if (e.pause || (e.back && P.page === 'main')) { mode = 'play'; P = null; return; }
    if (e.back) { P.page = 'main'; P.sel = 1; buildPauseMenu(); AU.play('menu'); return; }
    if (k >= 0) P.sel = k;
    if ((e.left || e.right) && P.menu[P.sel].act === 'vol') { stepVol(P.menu[P.sel].bus, e.left ? -1 : 1); return; }
    if (k >= 0 || e.confirm) {
      var act = P.menu[P.sel].act;
      if (act === 'resume') { mode = 'play'; P = null; }
      else if (act === 'sound') { toggleMute(); buildPauseMenu(); AU.play('select'); }
      else if (act === 'soundpage') { P.page = 'sound'; P.sel = 1; buildPauseMenu(); AU.play('select'); }
      else if (act === 'back') { P.page = 'main'; P.sel = 1; buildPauseMenu(); AU.play('menu'); }
      else if (act === 'vol') stepVol(P.menu[P.sel].bus, 0);
      else if (act === 'scan') { store.scan = !scanOn(); saveStore(); applyScan(); buildPauseMenu(); AU.play('select'); }
      else if (act === 'meter') { store.meter = !meterOn(); saveStore(); MET = newMeter(); buildPauseMenu(); AU.play('select'); }
      else if (act === 'map') { P = null; leaveLevel(); AU.play('select'); openMap(G.levelIdx); }      // the visit is given up; the run goes on
      else if (act === 'quit') { P = null; toTitle(0); }
    }
  }
  function updatePlay(e) {
    if (e.pause || e.back) { openPause(); return; }
    if (e.mute) toggleMute();
    var h = IN.held;
    var inp = { left: !!h.left, right: !!h.right, up: !!h.up, down: !!h.down, jump: !!h.jump, fire: !!h.fire, jumpPress: !!e.jump, firePress: !!e.fire, upPress: !!e.up };
    if (G.banner > 0) { G.banner--; if (G.banner > 100 && (inp.left || inp.right || inp.jumpPress || inp.firePress)) G.banner = 100; }
    tellView();
    E.tick(G, inp);
    if (msg && --msg.t <= 0) { msg = queued; queued = null; }
    tickToasts(); if (hush > 0) hush--;
    var evs = G.events; G.events = [];
    for (var i = 0; i < evs.length; i++) {
      var ev = evs[i];
      switch (ev.type) {
        case 'jump': AU.play('jump'); break;
        case 'land': AU.play('land'); break;
        case 'shoot': AU.play('shoot'); break;
        case 'empty': AU.play('empty'); break;      // the prompt is drawn over Dave for as long as the tank stays empty
        case 'refill': AU.play(ev.trickle ? 'drip' : 'refill', ev.n); if (ev.full) AU.play('full'); break;      // the trickle on the move only drips
        case 'kill': AU.play('mkill'); if (ev.what === 'bhoot' && ev.mirror) teach('mirror', 'THREE SQUIRTS BREAK THE MIRROR FOR GOOD', 'THREE SQUIRTS BREAK THE MIRROR FOR GOOD', 220); break;
        case 'mirror':
          if (ev.broken) { AU.play('shatter'); say('THE MIRROR IS BROKEN. NO MORE BHOOTS FROM IT', 180, D.GRAD.green); }
          else { AU.play('hit'); taught.mirror = true; say('THE MIRROR CRACKS! ' + (ev.left === 1 ? 'ONE MORE SQUIRT' : ev.left + ' MORE SQUIRTS'), 120, '#fff3c4'); }
          break;
        case 'hit': AU.play('hit'); break;
        case 'absorb': AU.play('absorb');
          if (ev.boss) say(G.boss && G.boss.type === 'rakshas' ? 'WAIT TILL HE COUGHS - THEN SOAK HIM!' : 'NO EFFECT!', 90, '#c8b8e0');
          else say(ev.left === 1 ? 'THE SMOG SHRINKS. ONE MORE SQUIRT!' : 'WATER SETTLES SMOG. ' + ev.left + ' MORE SQUIRTS', 110, '#c8e8ff');      // the anti-smog gun at work
          break;
        case 'settle': AU.play('settle'); say('SMOG SETTLED! IT RISES AGAIN IN 8 SECONDS', 170, D.GRAD.green); break;
        case 'smogup': AU.play('hiss'); break;
        case 'groan': AU.play('groan'); break;
        case 'wake': AU.play('groan'); teach('zombie', 'A ZOMBIE! TWO SQUIRTS CURE IT', 'A ZOMBIE! TWO SQUIRTS CURE IT'); break;
        case 'bhoot': AU.play('bhoot'); teach('bhoot', 'A BHOOT FROM THE MIRROR! ONE SQUIRT FREES IT', 'A BHOOT FROM THE MIRROR! ONE SQUIRT FREES IT'); break;
        case 'hurt': AU.play('hurt'); say(why(ev.cause), 190, '#ffb8a0'); break;
        case 'shut': AU.play('locked'); say('DOOR ' + ev.id + ' OPENS FROM UPSTAIRS FIRST', 150, '#e8dcc8'); break;
        case 'dooropen': AU.play('unlock'); break;      // (the plate over the door says what it is, while Dave stands at it)
        case 'throw': AU.play('throw'); break;
        case 'hiss': AU.play('hiss'); break;
        case 'pickup': AU.play(ev.what === 'token' ? 'token' : 'pickup'); break;      // a Metro token rings like a coin on a steel plate
        case 'smognear': AU.play('smognear'); break;         // a cloud has come close
        case 'kulhad': AU.play('kulhad'); toast('KULHAD +' + ev.pts, { kind: 'kulhad' }); break;
        // the level's postcard: it is in the album from this moment, whatever happens to the rest of the visit
        case 'card': AU.play('kulhad'); store.cards['c' + G.L.def.id] = 1; saveStore(); toast('POSTCARD!', { kind: 'card', color: '#fff3c4', line: '#e8dcc8', life: 170 }); break;
        case 'potlidrop': toast('DROPPED ' + ev.n + '!', { kind: 'potli', color: '#ffb8a0', line: '#e0321e', life: 200 }); break;       // (short: it has to fit beside a boss's bar)
        case 'potli': AU.play('token'); toast('POTLI BACK +' + ev.n, { kind: 'potli', color: D.GRAD.green, line: '#3ad04a' }); break;
        case 'extralife': AU.play('extralife'); toast('EXTRA DAVE!', { kind: 'life', color: D.GRAD.green, line: '#3ad04a' }); break;
        case 'tink': AU.play('tink'); break;                 // a squirt at bare wall or floor: no drop spent
        case 'low': AU.play('low'); break;                   // two drops left
        case 'dry': AU.play('dry'); break;                   // empty
        case 'water': AU.play('water'); say('PAANI! TANK FULL', 70, D.GRAD.cyan); break;
        case 'bead': AU.play('refill', 8); break;            // a squirted mosquito gives its drop back
        case 'saved': AU.play('doorout'); say('BACK ON THE LEDGE. THAT HIT STILL COVERS YOU', 110, '#fff3c4'); break;
        case 'secondwind': AU.play('hurt'); say('EK AUR MAUKA! ONE MORE CHANCE', 150, D.GRAD.gold); break;
        case 'flush': AU.play('splat'); say(ev.left ? 'TUB SQUIRTED OUT. ' + ev.left + ' MORE' : 'NO STANDING WATER LEFT: NO MORE MOSQUITOES', 150, D.GRAD.green); break;
        case 'hatch': AU.play('buzz'); if (!taught.hatch) { taught.hatch = true; say('MOSQUITOES HATCH IN STANDING WATER. SQUIRT OUT THE TUBS', 220, '#fff3c4'); } break;
        case 'doorin': AU.play('doorin'); taught.doorUsed = true; break;
        case 'doorout': AU.play('doorout'); break;
        case 'die': AU.play('die'); hush = 110; say(why(ev.cause), 260, '#ffb8a0'); break;      // what got him, and the answer to it
        case 'dead':
          if (G.lives > 0) { G.lives--; E.respawn(G); if (G.lives === 0) sayNext('LAST LIFE!', 150, '#ff9a8a'); }
          else { gameOver(); return; }
          break;
        case 'exit': levelDone(); return;
        case 'exitstart': AU.play('door'); leaving = true; say(['SHABAASH!', 'BADHIYA, DAVE!', 'ZABARDAST!'][G.levelIdx % 3], 80, D.GRAD.gold); break;
        case 'josh': AU.play('combo', ev.n); break;                  // a step up in josh
        case 'cure': case 'chatter': case 'wail': case 'splat': case 'flutter': case 'moo': AU.play(ev.type); break;
        case 'shatter': AU.play('shatter'); if (G.L.def.lessons) teach('loot', 'MATKAS, CRATES AND TRUNKS HOLD LOOT', 'MATKAS, CRATES AND TRUNKS HOLD LOOT', 150); break;
        case 'chest': if (ev.open) { AU.play('unlock'); say('IT SPRINGS OPEN!', 90, D.GRAD.gold); } else { AU.play('locked'); say('IT RATTLES. ONE MORE SQUIRT', 100, '#fff3c4'); } break;
        case 'wave': AU.play('rumble'); say(ev.name || 'THEY ARE COMING!', 220, '#ffb8a0'); break;
        case 'wavedone': AU.play('cheer'); toast('ALL CLEAR +' + ev.pts, { color: D.GRAD.green, line: '#3ad04a' }); break;
        case 'checkpoint':
          AU.play('checkpoint');
          if (ev.what === 'diya') { if (!taught.diya) { taught.diya = true; say('DIYA LIT. YOUR NEXT LIFE STARTS HERE', 220, D.GRAD.gold); } else say('DIYA LIT', 80, D.GRAD.gold); }
          else say(ev.name + '! CHECKPOINT + REFILL', 120, D.GRAD.green);
          break;
        case 'locked': AU.play('locked'); say('SEALED! DEFEAT ' + (G.boss ? G.boss.boss : 'THE BOSS') + ' FIRST', 120, '#ffb8a0'); break;
        case 'bossintro': AU.play('boss'); bossUp = true; say(ev.name + (G.bossCarry ? '! STILL SORE FROM LAST TIME' : '!'), G.bossCarry ? 190 : 150, D.GRAD.saffron); break;
        case 'bossdown': AU.play('bossdown'); bossUp = false; say(ev.name + ' DEFEATED!', 160, D.GRAD.gold); break;
        case 'unlock': AU.play('unlock'); say('THE EXIT IS OPEN!', 140, D.GRAD.green); break;
        case 'spit': case 'buzz': case 'dive': case 'thud': case 'boom': case 'rumble': case 'cough': case 'squeak': case 'screech': case 'leap': AU.play(ev.type); break;
      }
    }
    tutor();
  }
  // ---------- lessons ----------
  // Level 1 teaches one thing at a time, where and when it matters: each line is tied to a spot in the level
  // (def.lessons) or to something happening. A line shows once a session; the three that ask for an action come back
  // every few seconds until it is done.
  // A lesson about something that has just happened stays two and a half seconds. One tied to a spot stays while Dave
  // is there with the thing still to do, four seconds at most, and leaves at once when he does it or walks on.
  var taught = {}, taughtAt = {}, LESSON_MAX = 150, SPOT_MAX = 240;
  function teach(id, key, touch, ticks, again) {
    if (taught[id] && !(again && G.tick - (taughtAt[id] || 0) > again)) return false;
    taught[id] = true; taughtAt[id] = G.tick; say(M.isTouch() ? touch : key, ticks || LESSON_MAX, '#fff3c4'); msg.lesson = id; AU.play('lesson'); return true;
  }
  function tutor() {
    var LS = G.L.def.lessons, d = G.dave; if (!LS || d.state !== 'play') return;
    var cx = function (t) { return t[0] * 32 + 16; }, fy = function (t) { return (t[1] + 1) * 32; };
    var pot = function (t) { return G.enemies.some(function (e) { return e.type === 'pot' && !e.dead && Math.abs(e.x - cx(t)) < 6 && Math.abs(e.y - fy(t)) < 6; }); };
    var ground = d.onGround, stallX0 = LS.stall[0] * 32, stallX1 = (LS.stall[1] + 1) * 32, street = fy([0, LS.stall[2]]);
    var sp = null; G.enemies.forEach(function (e) { if (e.type === 'makdi' && !e.dead && e.state === 'hang' && Math.abs(e.home.x - cx(LS.spider)) < 6) sp = e; });
    var quiet = !G.enemies.some(function (e) { return !e.dead && !e.harmless && e.type !== 'bhootSpawner' && e.state !== 'doze' && e.state !== 'hang' && Math.abs(e.x - d.x) < 260 && Math.abs(e.y - d.y) < 110; });
    // Each lesson: its name; whether this is its moment (the spot, and the thing still to be done); its wording for keys
    // and for touch; how soon it may come back (0: once a session); and, where that differs from "its moment has
    // passed", when it is over.
    var LES = [
      ['matka', ground && d.y === street && pot(LS.matka) && d.x > cx(LS.matka) - 170 && d.x < cx(LS.matka) - 8, 'PRESS X TO SQUIRT THE MATKA', 'TAP FIRE TO SQUIRT THE MATKA', 420],
      ['low', ground && d.y === street - 32 && d.x > stallX0 && d.x < stallX1 && pot(LS.low), 'HOLD DOWN AND PRESS X: THE MATKA BELOW', 'PUSH THE PAD DOWN AND FIRE: THE MATKA BELOW', 420],
      ['stall', ground && d.y === street && d.x > stallX0 - 120 && d.x < stallX0 - 4, 'JUMP ONTO THE STALL. HOLD JUMP TO GO HIGHER', 'JUMP ONTO THE STALL. HOLD JUMP TO GO HIGHER', 0],
      // (never again once he has been through a door: he knows what doors are for)
      ['door', !taught.doorUsed && ground && d.y === fy(LS.door) && Math.abs(d.x - cx(LS.door)) < 70 && d.x < (LS.door[0] + 1) * 32 + 16, 'THE GATE IS SHUT. PRESS UP AT DOOR 1', 'THE GATE IS SHUT. TAP ENTER AT DOOR 1', 420],
      // carried by the boards over a stairwell (not standing on the top stair itself)
      ['hatch', ground && E.onHatch(G.L, d) && !E.boxSolid(G.L, d.x - d.w / 2, d.y, d.w, 1), 'BOARDS OVER THE STAIRS. HOLD DOWN TO GO DOWN', 'BOARDS OVER THE STAIRS. PUSH THE PAD DOWN TO GO DOWN', 0],
      // (only from where UP is the right aim: with the spider at least 10 degrees above the gun, not from the shelf beside it)
      ['spider', !!sp && ground && Math.abs(d.x - sp.x) < 250 && Math.abs(d.x - sp.x) > 96 && (d.y - E.GUN.PY) - (sp.y - 7) > Math.abs(d.x - sp.x) * 0.18 && d.y - sp.y < 200 && E.clearLine(G.L, sp.x, sp.y + 2, d.x, d.y - 46), 'A SPIDER UP THERE! HOLD UP AND PRESS X', 'A SPIDER UP THERE! PUSH THE PAD UP AND FIRE', 0, !sp],
      ['refill', ground && d.ammo <= 5 && d.ammo > 0 && quiet, 'STAND STILL AND THE TANK REFILLS', 'STAND STILL AND THE TANK REFILLS', 0, d.ammo > 5 || d.refillT > 24]
    ], i;
    // A lesson on screen leaves the moment it has been followed, or Dave has moved on from its spot.
    if (msg && msg.lesson && msg.t > 10) for (i = 0; i < LES.length; i++) if (LES[i][0] === msg.lesson && (LES[i][5] != null ? LES[i][5] : !LES[i][1])) msg.t = 10;
    if (G.banner > 40 || (msg && msg.t > 40)) return;      // (a line that has had its turn does not hold up the ones after it)
    for (i = 0; i < LES.length; i++) if (LES[i][1] && teach(LES[i][0], LES[i][2], LES[i][3], SPOT_MAX, LES[i][4])) return;
  }
  // What got Dave, and what to do about it: one line after every hit and every death.
  var WHY = {
    zombie: 'A ZOMBIE GRABBED YOU. TWO SQUIRTS CURE IT', punch: 'THE ZOMBIE PUNCHED. KEEP BACK AND SQUIRT TWICE',
    makdi: 'THE SPIDER GOT YOU. SQUIRT IT WHILE IT HANGS', bandar: 'THE MONKEY POUNCED. WALK AWAY WHEN IT CROUCHES',
    chappal: 'A FLYING CHAPPAL. JUMP IT AND SQUIRT THE THROWER', bhoot: 'THE BHOOT TOUCHED YOU. ONE SQUIRT FREES IT',
    jhaag: 'A FOAM SLIME. ONE SQUIRT POPS IT', smogcloud: 'SMOG. THREE SQUIRTS SETTLE IT FOR A WHILE',
    chamgadad: 'A BAT SWOOPED. SQUIRT IT OR KEEP MOVING', chuha: 'A RAT. AIM DOWN AT IT OR JUMP OVER', mini: 'A MOSQUITO. ONE SQUIRT SWATS IT',
    machhar: 'MACHHAR MAHARAJ DIVED. MOVE WHEN HE TAKES AIM', dengue: 'DENGUE SPIT. KEEP MOVING UNDER HIM', rakshas: 'DO NOT TOUCH THE RAKSHAS',
    patakha: 'A PATAKHA. WATCH WHERE THEY LAND', blast: 'A PATAKHA BLAST. WATCH WHERE THEY LAND', hand: 'A SMOG HAND. STEP OFF THE DARK PATCH',
    water: 'THE BLACK WATER. JUMP FROM LEDGE TO LEDGE', foam: 'TOXIC FOAM. KEEP TO THE PIPES AND LEDGES', fire: 'FIRE. JUMP OVER IT', fall: 'A LONG WAY DOWN'
  };
  function why(cause) { return WHY[cause] || 'OUCH!'; }
  // TRY AGAIN on Game Over: the same level from its start, three lives, the score as it was when the level began.
  // At a boss, half the damage already done carries over: the next attempt starts with him that much weaker.
  // With easy, the level is played AARAAM SE from here on (FLOW-2).
  function retry(easy) {
    var B = G.boss, carry = B && !B.dead ? Math.floor((B.maxHp - B.hp) / 2) : 0;
    G.lives = 3; G.score = G.score0 || 0; G.merit = G.merit0 || 0; G.shown = G.score; if (easy) G.easy = true; AU.play('start'); beginLevel();
    if (carry > 0 && G.boss) { G.boss.hp = G.boss.maxHp - carry; G.bossCarry = carry; }
  }
  // Game Over waits for a choice. TRY AGAIN is the default. At a boss, in the two harder modes, the level can be taken
  // AARAAM SE instead. BACK TO THE MAP keeps the run going somewhere else; QUIT ends it, and asks for initials.
  function gameOver() {
    var B = G.boss, menu = [{ label: 'TRY AGAIN', act: 'retry' }];
    if (B && B.seen && !B.dead && G.mode > 0 && !G.easy) menu.push({ label: 'AARAAM SE HERE: 3 HITS', act: 'easy', note: '3 HITS A LIFE HERE. ITS POINTS COUNT X1' });
    menu.push({ label: 'BACK TO THE MAP', act: 'map' }, { label: 'QUIT', act: 'quit' });
    mode = 'gameover'; O = { t: 0, sel: 0, menu: menu }; AU.play('gameover');
  }
  function updateGameOver(e, taps) {
    O.t++; Tt.t++;
    if (O.t < 50) return;                           // a beat first, so a button still held from play does not choose
    var n = O.menu.length;
    if (e.menuUp) { O.sel = (O.sel + n - 1) % n; AU.play('menu'); }
    if (e.menuDown) { O.sel = (O.sel + 1) % n; AU.play('menu'); }
    var k = hitMenu(O.menu, taps); if (k >= 0) O.sel = k;
    var act = k >= 0 || e.confirm ? O.menu[O.sel].act : e.back ? 'quit' : '';
    if (act === 'retry') retry(false);
    else if (act === 'easy') retry(true);
    else if (act === 'map') { leaveLevel(); G.lives = 3; AU.play('select'); openMap(G.levelIdx); }
    else if (act === 'quit') { G.score = (G.score0 || 0) + Math.max(G.held || 0, G.score - (G.score0 || 0)); G.held = 0; afterRun(); }      // what this last visit made still counts
  }

  // ---------- the end of a level ----------
  // The tally: what was found, who was cured, how fast, how clean, how well the water was used. Each row's bonus is
  // shown as it is paid, with the mode's multiplier in it.
  function tally() {
    var S = G.stats, def = LV()[G.levelIdx], rows = [], m = G.mult || 1;
    var sec = Math.floor(S.ticks / 60), par = def.par || 150, mm = Math.floor(sec / 60), ss = ('0' + (sec % 60)).slice(-2);
    rows.push({ label: 'CLEAR', val: '', bonus: 2000, tag: '' });
    rows.push({ label: 'GOODS', val: S.got + '/' + S.items, bonus: S.items > 0 && S.got === S.items ? 1000 : 0, tag: 'SAARA MAAL!' });
    if (S.zombies > 0 || !S.tubs) rows.push({ label: 'CURED', val: S.cured + '/' + S.zombies, bonus: S.zombies > 0 && S.cured === S.zombies ? 1000 : 0, tag: 'SAB THEEK!' });
    else rows.push({ label: 'TUBS', val: S.flushed + '/' + S.tubs, bonus: S.flushed === S.tubs ? 1000 : 0, tag: 'SAB SAAF!' });      // a level with nobody to cure: every tub of standing water squirted out
    rows.push({ label: 'KULHAD', val: G.gotKulhad ? 'MILA!' : 'NAHI MILA', bonus: 0, tag: '' });
    rows.push({ label: 'TIME', val: mm + ':' + ss, bonus: Math.max(0, par - sec) * 10, tag: sec <= par ? 'TEZ!' : '', show: true });
    rows.push({ label: 'DEATHS', val: String(S.deaths), bonus: S.deaths === 0 ? 1500 : 0, tag: 'BEDAAG!' });
    // seven squirts in ten that landed, over at least ten
    rows.push({ label: 'PAANI', val: S.wet + '/' + S.squirts, bonus: S.squirts >= 10 && S.wet * 10 >= S.squirts * 7 ? 500 : 0, tag: 'PAANI BACHAO!' });
    var base = rows.reduce(function (a, r) { return a + r.bonus; }, 0);
    rows.forEach(function (r) { r.pay = Math.round(r.bonus * m); });
    return { rows: rows, total: E.addScore(G, base) };
  }
  // What was left behind, for the plan on the tally (LVL-4): each thing by its tile. A token still inside a matka, a
  // crate or a trunk is marked where that stands.
  function missed() {
    var out = [], TS = 32;
    G.L.items.forEach(function (it) {
      if (it.taken || it.key === 'potli') return;
      out.push({ x: it.x / TS + 0.5, y: it.y / TS + 0.5, k: it.key === 'card' ? 'card' : it.key === 'kulhad' ? 'kulhad' : it.key === 'token' && !it.ghost ? 'token' : 'goods' });
    });
    G.enemies.forEach(function (en) {
      if (en.dead || en.dying) return;
      if (en.type === 'zombie' || en.type === 'chappal') out.push({ x: en.x / TS, y: en.y / TS - 0.8, k: 'zombie' });
      else if (en.type === 'tub' && !en.flushed) out.push({ x: en.x / TS, y: en.y / TS - 0.3, k: 'tub' });
      else { var lo = E.lootOf(G, en); if (lo && lo.key === 'token' && !(G.banked && G.banked[lo.id])) out.push({ x: en.x / TS, y: en.y / TS - 0.5, k: 'token' }); }
    });
    return out;
  }
  function levelDone() {
    var def = LV()[G.levelIdx], S = G.stats, rec = SV.rec(def.id), had = { done: rec.done, cured: rec.cured, kulhad: rec.kulhad, tez: rec.tez };
    var tl = tally(), sec = Math.floor(S.ticks / 60);
    // the three stars, and the medal: once earned they stay
    var all = S.zombies > 0 ? S.cured === S.zombies : S.tubs > 0 && S.flushed === S.tubs;
    var now = { done: 1, cured: all ? 1 : 0, kulhad: G.gotKulhad ? 1 : 0, tez: sec <= (def.par || 150) ? 1 : 0 };
    Object.keys(now).forEach(function (k) { if (now[k]) rec[k] = 1; });
    // the purse goes into the wallet: each token counts once, ever
    var banked = G.purse.length; G.purse.forEach(function (id) { rec.tok[id] = 1; }); G.purse = []; store.tokens += banked; G.wallet = store.tokens;
    // this station's points in this run: the better of this visit and an earlier one
    var lvl = G.score - G.score0, kept = lvl < (G.held || 0);
    if (kept) { G.score = G.score0 + G.held; G.shown = G.score; }
    G.bank[def.id] = Math.max(lvl, G.held || 0); G.held = 0; G.easy = false;
    var best = lvl > rec.best; if (best) rec.best = lvl;
    store.at = def.id; saveStore();
    var last = G.levelIdx === LV().length - 1, C = E.census(def);
    TL = { t: 0, idx: G.levelIdx, id: def.id, name: def.name, rows: tl.rows, bonus: tl.total, score: G.score, lvl: lvl, kept: kept, best: best, stars: now, had: had, got: rec,
      tokens: banked, wallet: store.tokens, tokHave: Object.keys(rec.tok).length, tokAll: C.tokens.length, L: G.L, miss: missed(), mult: G.mult, last: last, sel: 0, touch: M.isTouch(),
      menu: last ? [{ label: 'ON TO INDIA GATE', act: 'victory' }] : [{ label: 'THE MAP', act: 'map' }, { label: 'PLAY IT AGAIN', act: 'replay' }] };
    TL.len = 20 + TL.rows.length * TL_ROW + 40;      // every row counted up, and the stars set
    mode = 'tally';
  }
  var TL_ROW = 12;
  function updateTally(e, taps) {
    TL.t++; Tt.t++; TL.touch = M.isTouch();
    if (TL.t < TL.len) {
      var k = (TL.t - 20) / TL_ROW; if (k >= 0 && k < TL.rows.length && k === Math.floor(k)) AU.play('menu');
      if (TL.t === 20 + TL.rows.length * TL_ROW + 8) AU.play(TL.stars.cured || TL.stars.kulhad ? 'checkpoint' : 'select');
      if (TL.t > 14 && (e.confirm || e.fire || e.jump || taps.length)) TL.t = TL.len;      // any press shows it all at once
      return;
    }
    var n = TL.menu.length;
    if (e.left || e.menuUp) { TL.sel = (TL.sel + n - 1) % n; AU.play('menu'); }
    if (e.right || e.menuDown) { TL.sel = (TL.sel + 1) % n; AU.play('menu'); }
    var hit = hitMenu(TL.menu, taps); if (hit >= 0) TL.sel = hit;
    var act = hit >= 0 || e.confirm ? TL.menu[TL.sel].act : e.back ? TL.menu[0].act : '';
    if (act === 'map') { AU.play('select'); openMap(); }
    else if (act === 'replay') { AU.play('start'); enterLevel(TL.idx); }
    else if (act === 'victory') { var c = SV.count(); mode = 'victory'; V = { t: 0, page: 0, touch: M.isTouch(), kulhads: c.kulhads, of: c.levels, score: G.score }; AU.play('victory'); }
  }

  // ---------- the map ----------
  // The hub (FLOW-1): the Metro diagram, with a panel for the station picked and four buttons. Left and right pick a
  // station, up and down a button, ENTER presses it; on a touch screen everything is tapped. Riding to another
  // station costs a token when there is one in the wallet. A station that is not open yet can be looked at.
  function openMap(sel) {
    mode = 'map'; var n = LV().length;
    MP = { t: 0, sel: sel == null ? SV.nextUp() : Math.max(0, Math.min(n - 1, sel)), btn: 0, rects: [], names: [], menu: [], note: '', noteT: 0, arm: 0 };
    buildMap();
    try { AU.prepare(['title'], ['metro']); } catch (err) { }
  }
  function buildMap() {
    var idx = MP.sel, def = LV()[idx], here = def.id === store.at, open = SV.isOpen(idx);
    MP.id = def.id; MP.here = here; MP.open = open;
    MP.legs = here ? [] : MT.route(MT.STOP[store.at], MT.STOP[def.id]);
    MP.fare = here || store.tokens < 1 ? 0 : 1;
    MP.menu = [{ label: !open ? 'NOT OPEN YET' : here ? 'PLAY' : MP.fare ? 'RIDE: 1 TOKEN' : 'RIDE: FREE', act: 'go', off: !open },
      { label: 'BAZAAR', act: 'bazaar' }, { label: 'ALBUM', act: 'album' }, { label: MP.arm > 0 ? 'SURE?' : 'END RUN', act: 'end' }];
    var pl = PLACES[def.id]; if (open && pl) { try { AU.prepare([pl.theme], [pl.bed]); } catch (err) { } }      // have its music ready by the time he gets there
  }
  // Why a station is shut, in a line.
  function whyShut(idx) {
    var n = LV().length, first = LV()[0];
    if (idx === n - 1) return 'CLEAR THE OTHER SEVEN STATIONS FIRST';
    if (!SV.rec(first.id).done) return 'CLEAR ' + MT.of(first.id).name + ' FIRST';
    return 'CLEAR AN EARLIER STATION FIRST';
  }
  function updateMap(e, taps) {
    MP.t++; Tt.t++; Tt.touch = M.isTouch(); if (MP.noteT > 0) MP.noteT--;
    if (MP.arm > 0 && --MP.arm === 0) buildMap();
    if (e.mute) toggleMute();
    var n = LV().length, act = '';
    if (e.left) { MP.sel = (MP.sel + n - 1) % n; buildMap(); AU.play('menu'); }
    if (e.right) { MP.sel = (MP.sel + 1) % n; buildMap(); AU.play('menu'); }
    if (e.menuUp) { MP.btn = (MP.btn + MP.menu.length - 1) % MP.menu.length; AU.play('menu'); }
    if (e.menuDown) { MP.btn = (MP.btn + 1) % MP.menu.length; AU.play('menu'); }
    // A tap on a station picks it; a tap on the one already picked goes there. Its name counts as the station: where
    // the room round two names overlaps, the name the finger is nearer to in height has it. A disc comes before any name.
    var st = -1;
    taps.forEach(function (t) {
      MP.rects.forEach(function (r, i) { if (inRect(r, t)) st = i; });
      if (st >= 0) return;
      var near = 1e9; MP.names.forEach(function (rs, i) { rs.forEach(function (r) { var d = Math.abs(t.y - (r[1] + r[3] / 2)); if (inRect(r, t) && d < near) { near = d; st = i; } }); });
    });
    if (st >= 0) { if (st === MP.sel) act = 'go'; else { MP.sel = st; MP.btn = 0; buildMap(); AU.play('menu'); } }
    var k = hitMenu(MP.menu, taps); if (k >= 0) { MP.btn = k; act = MP.menu[k].act; }
    if (e.confirm) act = MP.menu[MP.btn].act;
    if (e.back) act = 'end';
    if (act === 'go') {
      if (!MP.open) { AU.play('locked'); MP.note = whyShut(MP.sel); MP.noteT = 150; }
      else ride(MP.sel);
    }
    else if (act === 'bazaar') { AU.play('select'); openBazaar(); }
    else if (act === 'album') { AU.play('select'); openAlbum('map'); }
    else if (act === 'end') {
      // with a score to lose, END RUN has to be pressed twice
      if (G.score > 0 && MP.arm <= 0) { MP.arm = 240; MP.btn = 3; MP.note = 'END THE RUN WITH ' + G.score + ' POINTS? PRESS AGAIN'; MP.noteT = 240; buildMap(); AU.play('menu'); }
      else if (G.score > 0) { AU.play('select'); afterRun(); }
      else { AU.play('menu'); toTitle(0); }
    }
    if (act && act !== 'end' && MP && MP.arm > 0) { MP.arm = 0; MP.noteT = 0; if (mode === 'map') buildMap(); }
  }
  // Off to a station. Where Dave already stands there is nothing to ride. Anywhere else is a ride, and a QR ticket
  // bought with a token; with an empty wallet he is waved through. The first ticket ever bought comes with the
  // postcard that tells what became of the Metro's tokens (DEL-3).
  function ride(idx) {
    var def = LV()[idx];
    if (def.id === store.at) { AU.play('start'); enterLevel(idx); return; }
    var from = MT.of(store.at), to = MT.of(def.id), legs = MT.route(from.id, to.id), paid = store.tokens > 0, card = false;
    if (paid) { store.tokens--; store.fares = (store.fares || 0) + 1; if (!store.cards.token) { store.cards.token = 1; card = true; } }
    store.at = def.id; saveStore();
    mode = 'ride'; AU.play('metro');
    I = { t: 0, idx: idx, legs: legs, from: from.name, to: to.name, paid: paid, card: card, says: MT.say(legs), len: 190 + 50 * Math.max(0, legs.length - 1), touch: M.isTouch() };
  }
  function updateRide(e, taps) {
    I.t++; Tt.t++;
    if (I.t > I.len || (I.t > 40 && (e.confirm || e.fire || e.jump || taps.length))) enterLevel(I.idx);
  }

  // ---------- the bazaar ----------
  // Three stalls and what they sell (SCO-1, TNK-5). The three things for the pichkari are bought once and kept. The
  // chai is one more Dave for the run in hand.
  var GOODS = M.GOODS = [
    { id: 'nozzle', stall: 'PICHKARI WALA', name: 'CHAUDI NOZZLE', says: 'WIDER NOZZLE: THE JET CATCHES MORE', price: 8 },
    { id: 'jet', stall: 'PICHKARI WALA', name: 'LAMBI DHAAR', says: 'LONGER JET: A QUARTER MORE REACH', price: 8 },
    { id: 'belt', stall: 'BANTA WALA', name: 'BANTA BELT', says: 'TWO BOTTLES ON A BELT: 10 DROPS', price: 12 },
    { id: 'chai', stall: 'CHAI WALA', name: 'CUTTING CHAI', says: 'ONE MORE DAVE, FOR THIS RUN', price: 5, life: true }
  ];
  function openBazaar() { mode = 'stall'; BZ = { t: 0, sel: 0, note: 'LE LO, LE LO! WHAT WILL IT BE?', good: true, rects: [], back: null, buy: null }; }
  function buy(k) {
    var it = GOODS[k];
    if (!it.life && store.up[it.id]) { BZ.note = 'THAT ONE IS YOURS ALREADY'; BZ.good = false; AU.play('locked'); return false; }
    if (it.life && G.lives >= 8) { BZ.note = 'NINE DAVES ARE PLENTY, BHAIYA'; BZ.good = false; AU.play('locked'); return false; }
    if (store.tokens < it.price) { var sh = it.price - store.tokens; BZ.note = sh === 1 ? 'ONE TOKEN SHORT' : sh + ' TOKENS SHORT'; BZ.good = false; AU.play('locked'); return false; }
    store.tokens -= it.price; BZ.good = true;
    if (it.life) { G.lives++; AU.play('extralife'); BZ.note = 'EK CUTTING! ONE MORE DAVE'; }
    else { store.up[it.id] = 1; AU.play('unlock'); BZ.note = it.name + ' FITTED. SHUKRIYA!'; }
    saveStore(); BZ.bought = BZ.t;
    return true;
  }
  function updateBazaar(e, taps) {
    BZ.t++; Tt.t++; Tt.touch = M.isTouch();
    if (e.back || (taps.length && inRect(BZ.back, taps[0]))) { AU.play('menu'); mode = 'map'; buildMap(); return; }
    var n = GOODS.length;
    if (e.menuUp) { BZ.sel = (BZ.sel + n - 1) % n; AU.play('menu'); }
    if (e.menuDown) { BZ.sel = (BZ.sel + 1) % n; AU.play('menu'); }
    var k = -1; taps.forEach(function (t) { BZ.rects.forEach(function (r, i) { if (inRect(r, t)) k = i; }); });
    // A tap on a row picks it and does no more, however often: tokens are spent on the BUY button alone, which names
    // the price. (The first row is picked when the bazaar opens, so a tap that bought would buy at the first touch.)
    if (k >= 0) { if (k !== BZ.sel) { BZ.sel = k; AU.play('menu'); } return; }
    if (e.confirm || (taps.length && inRect(BZ.buy, taps[0]))) buy(BZ.sel);
  }

  // ---------- the album ----------
  // Dilli Darshan (SCO-8): nine postcards, one hidden in each level and one that comes with the first Metro ticket.
  // The arrows move over the sheet; ENTER or a tap turns a card over to read it.
  function openAlbum(from) { mode = 'album'; AB = { t: 0, sel: 0, view: false, from: from, rects: [], back: null }; }
  function updateAlbum(e, taps) {
    AB.t++; Tt.t++; Tt.touch = M.isTouch();
    var n = R.CARDS.length, any = e.confirm || e.fire || e.jump || taps.length;
    if (AB.view) { if (any || e.back) { AB.view = false; AU.play('menu'); } return; }
    if (e.back || (taps.length && inRect(AB.back, taps[0]))) { AU.play('menu'); if (AB.from === 'map') { mode = 'map'; buildMap(); } else toTitle(0); return; }
    var c = AB.sel % 3, r = Math.floor(AB.sel / 3);
    if (e.left) c = (c + 2) % 3; if (e.right) c = (c + 1) % 3; if (e.menuUp) r = (r + 2) % 3; if (e.menuDown) r = (r + 1) % 3;
    if (r * 3 + c !== AB.sel) { AB.sel = Math.min(n - 1, r * 3 + c); AU.play('menu'); }
    var k = -1; taps.forEach(function (t) { AB.rects.forEach(function (q, i) { if (inRect(q, t)) k = i; }); });
    if (k >= 0) AB.sel = k;
    if (k >= 0 || e.confirm) { if (store.cards[R.CARDS[AB.sel].key]) { AB.view = true; AB.vt = AB.t; AU.play('select'); } else AU.play('locked'); }
  }

  function afterRun() {
    Tt.tab = G.mode;
    if (SV.qualifies(G.score, G.mode)) { mode = 'name'; N = { name: ['D', 'A', 'V'], pos: 0, score: G.score, level: Object.keys(G.bank || {}).length, gmode: G.mode, t: 0, touch: M.isTouch() }; }      // (level: how many stations this run cleared)
    else toTitle(3);
  }
  var LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ';
  function updateName(e, taps) {
    N.t++; N.touch = M.isTouch();
    var cur = LETTERS.indexOf(N.name[N.pos]);
    if (e.menuUp) { N.name[N.pos] = LETTERS[(cur + 1) % LETTERS.length]; AU.play('menu'); }
    if (e.menuDown) { N.name[N.pos] = LETTERS[(cur + LETTERS.length - 1) % LETTERS.length]; AU.play('menu'); }
    if (e.right) { N.pos = Math.min(2, N.pos + 1); AU.play('menu'); }
    if (e.left || e.erase) { N.pos = Math.max(0, N.pos - 1); AU.play('menu'); }
    Object.keys(e).forEach(function (k) { if (k.indexOf('char:') === 0) { var c = k.slice(5); if (LETTERS.indexOf(c) >= 0) { N.name[N.pos] = c; N.pos = Math.min(2, N.pos + 1); AU.play('menu'); } } });
    if (((e.confirm || e.jump) && N.t > 20) || (taps.length && N.t > 40 && taps[0].y - R.oy > 220)) {
      var entry = { name: N.name.join(''), score: N.score, level: Math.max(1, N.level) };
      Tt.hiIdx = SV.addScore(entry, N.gmode); Tt.hiTab = N.gmode; Tt.tab = N.gmode; AU.play('select'); toTitle(3);
    }
  }
  // The end. With every golden kulhad found, a second scene follows the first: chai on the lawns of India Gate (SCO-8).
  function updateVictory(e, taps) {
    V.t++;
    if (V.t > (V.page ? 200 : 300) && (e.confirm || e.fire || e.jump || taps.length)) {
      if (!V.page && V.kulhads >= V.of) { V.page = 1; V.t = 0; AU.play('kulhad'); } else afterRun();
    }
  }

  // ---------- what should be sounding ----------
  // Said to the sound code once a frame; only a change does anything there. A level's theme and place sound come
  // from the table in place.js. A boss's theme starts when he shows himself and stops when he falls; the theme fades
  // as Dave walks out of the exit; a death holds the music down for a couple of seconds; the ride between levels is
  // the Metro's hum, and so is the tally; the map plays the title's tune; Game Over is silence.
  // Place sound sits under a theme; where there is none (or the player has turned the music off) it is brought up.
  var PLACES = D.SYNTH.places, bossUp = false, leaving = false, hush = 0, SCN = { theme: null, on: null, bed: null, up: 1, marks: null, duck: 1 }, UNDER = { palika: true }, NONE = {};
  function soundScene() {
    var S = SCN; S.theme = null; S.on = null; S.bed = null; S.up = 1; S.marks = null; S.duck = 1;
    if (mode === 'title' || mode === 'pick' || mode === 'name' || mode === 'victory' || mode === 'album') S.theme = 'title';
    else if (mode === 'map' || mode === 'stall') { S.theme = 'title'; S.duck = 0.7; }      // the hub: the title's tune, held back a little
    else if (mode === 'ride' || mode === 'tally') S.bed = 'metro';
    else if ((mode === 'play' || mode === 'pause') && G && G.L) {
      var P0 = PLACES[G.L.def.id] || NONE, under = !!(P0.under && G.dave.y > P0.under.row * 32 + 16);
      S.theme = leaving ? null : bossUp && P0.bossTheme ? P0.bossTheme : P0.theme || null;
      if (under) { S.on = UNDER; S.bed = P0.under.bed; S.marks = P0.under.marks; } else { S.bed = P0.bed || null; S.marks = P0.marks || null; }
      if (mode === 'pause') { S.duck = 0.35; S.marks = null; } else if (hush > 0) S.duck = 0.4;
    }
    if (S.bed && (!S.theme || AU.vol.mus === 0)) S.up = D.SYNTH.BED_ALONE;
    AU.scene(S);
  }

  // ---------- loop ----------
  function update() {
    var e = IN.takeEdges(), taps = IN.takeTaps();
    switch (mode) {
      case 'title': updateTitle(e, taps); break;
      case 'play': updatePlay(e); break;
      case 'pause': updatePause(e, taps); break;
      case 'map': updateMap(e, taps); break;
      case 'ride': updateRide(e, taps); break;
      case 'tally': updateTally(e, taps); break;
      case 'stall': updateBazaar(e, taps); break;
      case 'album': updateAlbum(e, taps); break;
      case 'gameover': updateGameOver(e, taps); break;
      case 'pick': updatePick(e, taps); break;
      case 'name': updateName(e, taps); break;
      case 'victory': updateVictory(e, taps); break;
    }
  }
  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
    switch (mode) {
      case 'title':
        if (Tt.page === 0) R.drawTitle(g, Tt, A, SV.count()); else if (Tt.page === 1) R.drawStory(g, Tt); else if (Tt.page === 2) R.drawHelp(g, Tt); else R.drawScores(g, Tt, store.scores, Tt.hiIdx);
        break;
      case 'play': case 'pause': case 'gameover':
        g.fillStyle = '#000'; g.fillRect(0, 0, R.VW, R.VH);
        // with the pad and buttons away (pause, game over) a caption may use the whole width
        var ci = R.capInset, th = R.thumbs; if (mode !== 'play') { R.capInset = 0; R.thumbs = null; }
        R.drawWorld(g, G);
        if (mode === 'play' && G.banner > 0) R.drawBanner(g, G, Math.min(G.banner, 40));      // (under the HUD: a toast or the meter goes over it)
        R.drawHUD(g, G, msg, AU.muted, toasts[0] || null, meterOn() ? MET : null);
        R.capInset = ci; R.thumbs = th;
        if (mode === 'pause') R.drawPause(g, P, Tt.t);
        if (mode === 'gameover') R.drawGameOver(g, O, G, Tt.t);
        break;
      case 'pick': R.drawPick(g, Pk, Tt.touch); break;
      case 'map': R.drawMap(g, MP, G, store, Tt.t); break;
      case 'ride': R.drawRide(g, I, A); break;
      case 'tally': R.drawTally(g, TL, Tt.t); break;
      case 'stall': R.drawBazaar(g, BZ, G, store, GOODS, Tt.t); break;
      case 'album': R.drawAlbum(g, AB, store, Tt.t); break;
      case 'name': R.drawNameEntry(g, N); break;
      case 'victory': if (V.page) R.drawChai(g, V, A); else R.drawVictory(g, V, G, A); break;
    }
  }
  // ---------- pacing, and the frame-time meter ----------
  // A step of the game is a sixtieth of a second. Counting steps off the clock (so many milliseconds have passed, so
  // run so many steps) is right on any screen, but on a screen that itself refreshes 60 times a second the two clocks
  // drift past each other, and every so often a frame gets two steps and the next one none: a stutter with nothing
  // behind it. So the screen is measured (the median of the last 31 gaps between frames), and while it refreshes
  // within 3% of 60 times a second, or of 120, the game runs exactly one step a frame (every second frame at 120).
  // A frame that really is late is made up for with the steps it missed. Any other screen is paced by the clock.
  function newPace() { return { ring: [], i: 0, med: STEP, div: 0, acc: 0, fr: 0 }; }
  function stepsFor(P, raw) {
    var dt = Math.min(250, Math.max(0, raw)), n = 0;
    if (raw > 0) { P.ring[P.i % 31] = raw; P.i++; }
    if (P.ring.length >= 31) {
      P.med = P.ring.slice().sort(function (a, b) { return a - b; })[15];
      // within 3% to start counting frames; once it is, the median has to wander past 5% before the clock takes over
      // again (the median of 31 jittery gaps moves a little, and flipping between the two rules is its own stutter)
      var was = P.div; P.div = 0;
      for (var k = 1; k <= 2; k++) if (Math.abs(P.med * k - STEP) <= STEP * (was === k ? 0.05 : 0.03)) P.div = k;
    } else P.div = 0;
    if (P.div) {
      P.fr += Math.max(1, Math.round(dt / P.med));          // screen frames gone by: one, or more if this one was late
      n = Math.min(5, Math.floor(P.fr / P.div)); P.fr -= n * P.div; if (n >= 5) P.fr = 0;
      P.acc = 0;
    } else {
      P.acc += dt; while (P.acc >= STEP && n < 5) { P.acc -= STEP; n++; }
      if (n >= 5) P.acc = 0;
      P.fr = 0;
    }
    return n;
  }
  // The meter (pause menu, FRAME METER) is for reading off a screen recording. It counts what the review counted in
  // the recording, frames that came 29 ms or more after the one before, over the last ten seconds, beside the longest
  // gap and how long the game's own work took. Few late frames here and many in a recording: the recorder. Many here
  // with little work: the phone or the browser. Many here with a lot of work: the game.
  function meterOn() { return !!store.meter; }
  function newMeter() { return { f: [], hz: 60, div: 0, late: 0, maxGap: 0, work: 0, maxWork: 0, steps: 0, bars: [] }; }
  var MET = newMeter();
  function meterAdd(M0, ts, raw, n, work, P) {
    var f = M0.f; f.push([ts, raw, n, work]);
    while (f.length && ts - f[0][0] > 10000) f.shift();
    var late = 0, mg = 0, mw = 0, sw = 0, nw = 0, odd = 0, i;
    for (i = 0; i < f.length; i++) { var r = f[i]; if (r[1] >= 29) late++; if (r[1] > mg) mg = r[1]; if (r[2] > 0) { sw += r[3]; nw++; if (r[3] > mw) mw = r[3]; } if (r[2] > 1) odd++; }
    M0.late = late; M0.maxGap = mg; M0.maxWork = mw; M0.work = nw ? sw / nw : 0; M0.steps = odd; M0.hz = 1000 / P.med; M0.div = P.div;
    M0.bars.push(raw); if (M0.bars.length > 120) M0.bars.shift();
    return M0;
  }
  var last = 0, PACE = newPace(), shownMode = null, atDoor = '', enterBtn = null, ready = false;
  function frame(ts) {
    if (!last) last = ts;
    var raw = ts - last; last = ts;
    IN.pollPad();
    var w0 = meterOn() && typeof performance !== 'undefined' ? performance.now() : 0;
    var n = stepsFor(PACE, raw), k;
    for (k = 0; k < n; k++) update();
    var changed = mode !== shownMode;
    if (changed) onMode();
    var o = mode === 'play' && G ? E.usableDoor(G) : null, door = o ? (o.exit ? 'EXIT' : 'ENTER') : '';
    if (door !== atDoor) {
      atDoor = door; document.body.classList.toggle('at-door', !!door);
      if (door && enterBtn) enterBtn.textContent = door;
    }
    if (n || changed) draw();
    soundScene(); if (mode === 'play' && n) AU.PLACE.tick(n / 60);
    if (w0 && raw > 0) meterAdd(MET, ts, raw, n, performance.now() - w0, PACE);
    requestAnimationFrame(frame);
  }

  // ---------- layout ----------
  // Works out how big the picture is and where the controls go.
  //  - Mouse and keyboard: 640 by 360, scaled to the window in quarter steps, with the key legend under it.
  //  - Touch, upright: 640 by 360 across the top, the pad and buttons below it.
  //  - Touch, sideways: the picture fills the screen at a whole number of screen pixels per game pixel, so it shows a
  //    wider slice of the level than 640 by 360 (and a slightly shorter or taller one); the pad and buttons sit on top.
  //    Menus are composed for 640 by 360 and are mostly words, so they fill the screen's height at whatever scale that takes.
  var LAY = { game: null, menu: null, kind: '' };      // each view: {w, h: canvas size in game pixels, k: CSS px per game pixel, left, top}
  function fitWhole(cssW, cssH, dpr, minH) {           // the largest whole scale that still shows 640 by minH game pixels
    var PW = Math.round(cssW * dpr), PH = Math.round(cssH * dpr);
    for (var S = 16; S >= 1; S--) {
      var w = Math.floor(PW / S), h = Math.floor(PH / S);
      if (w >= 640 && h >= minH) return { w: Math.min(960, w), h: Math.min(432, h), k: S / dpr };
    }
    return null;
  }
  function fitAny(cssW, cssH) {                        // any scale: fill the height, show as much width as there is
    var k = Math.min(cssH / 360, cssW / 640);
    return { w: Math.max(640, Math.min(880, Math.floor(cssW / k))), h: 360, k: k };
  }
  function fit(cssW, cssH, dpr, minH) {                // whole pixels, unless that leaves the picture clearly smaller
    var a = fitWhole(cssW, cssH, dpr, minH), b = fitAny(cssW, cssH);
    return a && a.h * a.k >= b.h * b.k * 0.9 ? a : b;
  }
  function centre(v, W, H, dpr) {                      // put a view in the middle of the screen, on whole screen pixels
    v.left = Math.round((W - v.w * v.k) / 2 * dpr) / dpr; v.top = Math.round((H - v.h * v.k) / 2 * dpr) / dpr; return v;
  }
  function layout() {
    var app = document.getElementById('app'), inner = document.getElementById('inner');
    // sizes in CSS pixels, with their fractions: a phone screen is often a fraction wide (2992 device px at 3 = 997.33)
    var ar = app.getBoundingClientRect(), ir = inner.getBoundingClientRect(), W = ar.width, H = ar.height;
    var cs = getComputedStyle(app), gutL = parseFloat(cs.paddingLeft) || 0, gutR = parseFloat(cs.paddingRight) || 0;
    var W0 = ir.width, H0 = ir.height, dpr = window.devicePixelRatio || 1;
    var touch = M.isTouch() || (window.matchMedia && matchMedia('(pointer: coarse)').matches);
    if (touch) Tt.touch = true;
    var body = document.body.classList;
    body.toggle('is-touch', !!touch); body.remove('overlay', 'portrait');
    var ctl = document.getElementById('touch'), zone = document.getElementById('padzone'), dp = document.getElementById('dpad'), tb = document.getElementById('tbtns');
    var sys = document.getElementById('sys'), leg = document.getElementById('legend'), hint = document.getElementById('hint');
    if (hint) hint.hidden = true;
    LAY.gutL = gutL; LAY.sysLeft = null; LAY.pads = { padL: 0, padR: 0, capInset: 0, txt: touch ? 2 : 1, touch: !!touch };
    if (!touch) {
      LAY.kind = 'desk';
      var legend = 40, s = Math.min(W0 / 640, (H0 - legend - 8) / 360);
      if (s >= 1) s = Math.max(1, Math.floor(s * 4) / 4);
      var cw = Math.floor(640 * s), ch = Math.floor(360 * s), cx = Math.floor((W0 - cw) / 2), cy = Math.max(0, Math.floor((H0 - legend - ch) / 2));
      LAY.game = LAY.menu = { w: 640, h: 360, k: s, left: gutL + cx, top: cy };
      if (sys) sys.style.cssText = 'right:' + Math.max(0, Math.round(W0 - (cx + cw))) + 'px;top:' + Math.round(cy + ch + 8) + 'px';
      if (leg) { leg.style.cssText = 'left:' + Math.round(cx) + 'px;right:auto;text-align:left;top:' + Math.round(cy + ch + 14) + 'px;bottom:auto'; leg.hidden = cw < 600; }
    } else if (H0 >= W0 * 1.05) {
      LAY.kind = 'portrait'; body.add('portrait');
      var k = W0 / 640, top = 6 + 360 * k + 12, avail = H0 - top - 8;
      LAY.game = LAY.menu = { w: 640, h: 360, k: k, left: gutL, top: 6 };
      var dsz = Math.max(130, Math.min(avail * 0.9, W0 * 0.46, 220)), mb = Math.max(10, Math.min(avail * 0.12, 60)), bs = Math.max(64, Math.min(dsz * 0.48, 96));
      var px = Math.max(4, W0 * 0.02);
      ctl.style.cssText = 'left:0;top:' + top + 'px;width:' + W0 + 'px;height:' + avail + 'px';
      zone.style.cssText = 'left:' + (-gutL) + 'px;top:0;width:' + Math.round(gutL + W0 * 0.5) + 'px;height:' + (avail + 8) + 'px';
      dp.style.cssText = 'width:' + dsz + 'px;height:' + dsz + 'px;left:' + (gutL + px) + 'px;top:' + Math.max(0, avail - dsz - mb) + 'px;--d:' + dsz + 'px';
      tb.style.cssText = 'width:' + (bs * 2.25) + 'px;height:' + (bs * 2.0) + 'px;right:' + px + 'px;top:' + Math.max(bs * 0.7, avail - bs * 2.0 - mb) + 'px;--b:' + bs + 'px;--ex-r:' + (px + gutR) + 'px;--ex-b:' + Math.min(mb + 8, 40) + 'px';
      if (hint) { hint.hidden = false; hint.style.cssText = 'left:0;right:0;top:' + Math.round(top + 4) + 'px'; }
      if (sys) sys.style.cssText = 'right:0;top:' + Math.round(top) + 'px';
    } else {
      LAY.kind = 'wide'; body.add('overlay');
      LAY.game = centre(fit(W, H, dpr, 336), W, H, dpr);      // sharp, even pixels for the game
      LAY.menu = centre(fitAny(W, H), W, H, dpr);              // menus are mostly words: as large as the screen allows
      // Pad 150 to 172 px across, JUMP 87 to 94 px, FIRE 84 to 91 px. A touch counts from a little outside each one, and out to the screen edges.
      var D2 = Math.max(150, Math.min(172, Math.round(H * 0.38))), b2 = Math.max(78, Math.min(84, H * 0.183)), m2 = Math.max(10, Math.round(H * 0.04));
      var out = Math.round(D2 * 0.4), bw = b2 * 2.25, bh = b2 * 2.0, padTop = H0 - D2 - m2;
      ctl.style.cssText = 'left:0;top:0;width:' + W0 + 'px;height:' + H0 + 'px';
      zone.style.cssText = 'left:' + (-gutL) + 'px;top:' + (padTop - out) + 'px;width:' + (gutL + 6 + D2 + out) + 'px;height:' + (H0 - padTop + out) + 'px';
      dp.style.cssText = 'width:' + D2 + 'px;height:' + D2 + 'px;left:' + (gutL + 6) + 'px;top:' + out + 'px;--d:' + D2 + 'px';
      tb.style.cssText = 'width:' + bw + 'px;height:' + bh + 'px;right:4px;top:' + (H0 - bh - m2) + 'px;--b:' + b2 + 'px;--ex-r:' + (4 + gutR) + 'px;--ex-b:' + m2 + 'px';
      if (sys) sys.style.cssText = 'right:0;top:4px';
      var bfull = document.getElementById('b-full');
      LAY.sysLeft = W - gutR - (bfull && !bfull.hidden ? 50 : 0);           // on menus the corner holds the full-screen button, where there is one
      // keep the HUD clear of the screen's corners and the pause button, and captions clear of the thumbs
      var gv = LAY.game, gx1 = gv.left + gv.w * gv.k, vh = gv.h - 24;
      LAY.pads = { txt: 2, touch: true, padL: Math.ceil(Math.max(0, gutL - gv.left) / gv.k), padR: gv.top > 50 ? 0 : Math.ceil(Math.max(0, gx1 - (W - gutR - 52)) / gv.k),
        capInset: Math.ceil(Math.max(gutL + 6 + D2 - gv.left, gx1 - (W - gutR - 4 - bw)) / gv.k) + 6 };
      // The floor Dave stands on is drawn no lower than just under the top of the controls, and the view may run below
      // the level by enough for the lowest floor to sit there too (the renderer fills that strip with ground).
      var ctlTop = Math.min(padTop, H0 - bh - m2), over = (gv.top + gv.h * gv.k - ctlTop) / gv.k;      // how much of the picture the controls cover, in game pixels
      LAY.pads.feet = Math.max(Math.round(vh * 0.5), Math.min(Math.round(vh * 0.63), Math.floor(vh - over) + 16));
      LAY.pads.padB = Math.max(0, Math.round(Math.min(vh - LAY.pads.feet, over) - 32));
      // And the two ends of a level stop short of the thumbs: the view may run on past the level's left end by the
      // width the pad covers, and past its right end by the width the buttons cover (pass 8, SCR-5).
      LAY.pads.sideL = Math.max(0, Math.ceil((gutL + 6 + D2 - gv.left) / gv.k));
      LAY.pads.sideR = Math.max(0, Math.ceil((gx1 - (W - gutR - 4 - bw)) / gv.k));
      // Where the pad and the two round buttons lie on the picture, as circles in game pixels: the renderer marks a
      // door that one of them hides.
      var jr = b2 * 0.56, fr = b2 * 0.54, bx1 = W - gutR - 4, onPic = function (x, y, r, nm) { return { x: (x - gv.left) / gv.k, y: (y - gv.top) / gv.k, r: r / gv.k, name: nm }; };
      LAY.pads.thumbs = [onPic(gutL + 6 + D2 / 2, padTop + D2 / 2, D2 / 2, 'the pad'), onPic(bx1 - jr, H0 - bh - m2 + b2 * 0.1 + jr, jr, 'JUMP'), onPic(bx1 - bw + fr, H0 - m2 - fr, fr, 'FIRE')];
    }
    applyScan(); applyView();
    if (ready) draw();
  }
  // Size and place the canvas for what is on screen now: the game picture, or a menu.
  function applyView() {
    var menuish = !(mode === 'play' || mode === 'pause' || mode === 'gameover'), v = menuish ? LAY.menu : LAY.game; if (!v || !canvas) return;
    if (canvas.width !== v.w || canvas.height !== v.h) { canvas.width = v.w; canvas.height = v.h; }
    document.getElementById('stage').style.cssText = 'left:' + (v.left - LAY.gutL) + 'px;top:' + v.top + 'px;width:' + (v.w * v.k) + 'px;height:' + (v.h * v.k) + 'px;--sl:' + (v.k * Math.ceil(2 / v.k)) + 'px';
    var o = menuish ? { txt: LAY.pads.txt, touch: LAY.pads.touch, right: LAY.sysLeft == null ? null : (LAY.sysLeft - v.left) / v.k } : Object.assign({}, LAY.pads);
    o.k = v.k; o.wide = LAY.kind === 'wide';
    R.setView(v.w, v.h, o);
    LAY.now = v;
  }
  // Menus are worked by tapping them, so the pad and buttons show only in play (and the pad and OK while entering initials).
  function onMode() {
    shownMode = mode;
    var b = document.body.classList;
    b.toggle('m-play', mode === 'play'); b.toggle('m-name', mode === 'name'); b.toggle('m-menu', mode !== 'play' && mode !== 'name');
    b.toggle('m-hud', mode === 'play' || mode === 'pause' || mode === 'gameover');      // the game picture, with its HUD, is on screen
    IN.dropTouches();
    applyView();
  }

  // The run in hand, for the host to give back if the page is swapped under the player (the record itself is in the
  // browser's storage and needs no help).
  function snapshot() {
    var inLevel = mode === 'play' || mode === 'pause' || mode === 'gameover';      // a visit under way is not kept: the level starts again
    return { v: SV.VERSION, mode: mode, levelIdx: G ? G.levelIdx : 0, score: !G ? 0 : inLevel ? (G.score0 || 0) + (G.held || 0) : G.score, merit: G ? G.merit : 0, lives: G ? G.lives : 3, bank: G ? G.bank : {}, tough: G ? G.mode : modeNow() };
  }
  function start(data) {
    canvas = document.getElementById('screen'); g = D.ctx(canvas); enterBtn = document.querySelector('#tbtns .enter');
    RG.buildHero(); RG.buildEnemies(); RG.buildBosses(); T.buildItems(); T.buildDoors(); T.buildProps();
    if (D.PORTRAIT_URI && typeof Image !== 'undefined') { A.portrait = new Image(); A.portrait.onload = function () { A.portraitReady = true; }; A.portrait.src = D.PORTRAIT_URI; }
    loadStore(); AU.muted = !!store.muted; syncMute(); buildTitleMenu(); onMode();
    ['mus', 'fx', 'amb'].forEach(function (b) { AU.vol[b] = volOf(b); });
    try { AU.prepare(['title'], []); } catch (e) { }       // the worker starts on the title theme while the title screen is up
    IN.bindKeys(); IN.bindCanvas(canvas); IN.bindTouch(document.getElementById('touch'));
    IN.onActivity = function () { AU.init(); };
    document.addEventListener('pointerdown', function (e) { AU.init(); if (e.pointerType === 'touch' && !IN.touch) { IN.touch = true; layout(); } }, true);
    window.addEventListener('resize', layout);
    window.addEventListener('orientationchange', function () { setTimeout(layout, 120); });
    document.addEventListener('contextmenu', function (e) { if (e.target.closest && (e.target.closest('#touch') || e.target.closest('#stage'))) e.preventDefault(); });
    var bp = document.getElementById('b-pause'), bm = document.getElementById('b-mute'), bf = document.getElementById('b-full');
    if (bp) bp.addEventListener('click', function () { M.togglePause(); });
    if (bm) bm.addEventListener('click', function () { M.toggleMute(); });
    if (bf) {
      if (!document.fullscreenEnabled) bf.hidden = true;
      bf.addEventListener('click', function () { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(function () { }); } catch (e) { } });
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden && mode === 'play') openPause(); AU.sleep(document.hidden); });      // and nothing plays in a tab or an app nobody is looking at
    layout();
    // a run that was under way when the page was swapped: back on the map, at the station it had reached
    if (data && data.mode && G0(data)) { G = G0(data); if (['play', 'pause', 'gameover', 'ride'].indexOf(data.mode) >= 0 && SV.isOpen(data.levelIdx)) enterLevel(data.levelIdx); else openMap(); }
    try { if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(snapshot); } catch (e) { }
    ready = true;
    requestAnimationFrame(frame);
  }
  function G0(data) {
    if (['play', 'pause', 'gameover', 'ride', 'map', 'tally', 'stall'].indexOf(data.mode) < 0 || !LV()[data.levelIdx || 0]) return null;
    var g0 = E.newGame(data.tough === 0 || data.tough === 1 || data.tough === 2 ? data.tough : modeNow());
    g0.score = Math.max(0, Math.floor(data.score) || 0); g0.merit = Math.max(0, Math.floor(data.merit) || 0); g0.lives = data.lives >= 0 && data.lives < 20 ? Math.floor(data.lives) : 3;
    g0.bank = {}; if (data.bank && typeof data.bank === 'object') Object.keys(data.bank).forEach(function (k) { if (data.bank[k] > 0) g0.bank[k] = Math.floor(data.bank[k]); });
    g0.held = 0; g0.score0 = g0.score; g0.merit0 = g0.merit;
    return g0;
  }
  M.debug = {
    state: function () { return { mode: mode, G: G, T: Tt, I: I, store: store, MP: MP, TL: TL, BZ: BZ, AB: AB, V: V, O: O, Pk: Pk }; },
    // straight into a level, as a run of its own (tests ask for a mode; the default is one hit)
    play: function (idx, tough) { G = E.newGame(tough == null ? 2 : tough); G.bank = {}; G.held = 0; enterLevel(idx || 0); G.banner = 0; },
    run: function (tough) { if (tough != null) store.mode = tough; startRun(); }, map: function (sel) { openMap(sel); }, ride: function (idx) { ride(idx); },
    reload: function () { loadStore(); AU.muted = !!store.muted; }, save: function () { saveStore(); }, buy: function (k) { if (mode !== 'stall') openBazaar(); return buy(k); }, snapshot: snapshot, restore: G0,
    pick: function () { return Pk; }, gameOver: function () { return O; }, taught: function () { return taught; }, said: function () { return msg ? msg.text : ''; },
    setMode: function (m) { mode = m; onMode(); }, draw: function () { if (mode !== shownMode) onMode(); draw(); }, update: function () { update(); }, layout: layout,
    view: function () { return { kind: LAY.kind, game: LAY.game, menu: LAY.menu, now: LAY.now, pads: LAY.pads }; },
    pauseMenu: function () { return P ? P.menu : []; }, pausePage: function () { return P ? P.page : ''; }, scene: function () { soundScene(); return SCN; }, title: function () { toTitle(0); }, nameEntry: function () { return N ? N.name.join('') : ''; },
    exit: function () { levelDone(); },
    toasts: function () { return toasts; }, toast: toast,
    // the pacing rule on a made-up run of frame gaps (ms): how many steps each frame gets, and what it settled on
    pace: function (gaps) { var P = newPace(), out = gaps.map(function (g0) { return stepsFor(P, g0); }); return { steps: out, div: P.div, med: P.med }; },
    meter: function (gaps, works) { var P = newPace(), M0 = newMeter(), ts = 0; gaps.forEach(function (g0, i) { ts += g0; var n = stepsFor(P, g0); meterAdd(M0, ts, g0, n, works ? works[i] : 1, P); }); return M0; },
    setMeter: function (on) { store.meter = !!on; MET = newMeter(); }
  };
  M.boot = function () {
    var hot = window.claude && window.claude.hot;
    try { if (hot && hot.ready) { hot.ready(start); return; } start((hot && hot.data) || {}); } catch (e) { start({}); }
  };
})(DDD);

DDD.MAIN.boot();
