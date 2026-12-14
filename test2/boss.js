// Machhar Maharaj (pass 6): the stuck window, room after a new life, the arena as his limit, visible spit,
// tubs and the swarm, water from squirted mosquitoes, the second chance, and TRY AGAIN keeping half the damage.
module.exports = {
  name: 'boss',
  run: async (page) => page.evaluate(() => {
    const T = window.T, E = T.E, D = DDD, K = E.K, IN = T.IN; T.results = [];
    const tick = (G, n, I, first) => { let all = []; for (let i = 0; i < (n || 1); i++) all = all.concat(T.tick(G, Object.assign({}, I, i === 0 ? first : null))); return all; };
    const fresh = (hp) => {            // the fight under way: Dave in the tomb, the boss hovering
      T.seed(42); const G = E.newGame(1); E.startLevel(G, D.LEVELS2[3]); G.vw = 640; G.vh = 336;
      G.enemies = G.enemies.filter(e => e.type !== 'chuha');
      const d = G.dave, B = G.boss; d.x = 900; d.y = 416; tick(G, 1);
      for (let i = 0; i < 200 && B.state !== 'hover'; i++) { d.inv = 5; tick(G, 1); }
      G.shots = []; B.spit = 500; B.timer = 0; B.summon = 9999; if (hp) B.hp = hp; d.inv = 0; d.hp = 2;
      return G;
    };
    const A = { x0: 21 * 32, x1: 56 * 32 }, PIAO = 18 * 32 + 16;
    const stuckFor = (G, connect) => {
      const d = G.dave, B = G.boss; B.state = 'aim'; B.st = 0; let n = 0, seen = false, guard = 0;
      while (guard++ < 600) {
        if (B.state === 'dive' && !connect) { d.x = B.tx > 1232 ? 800 : 1650; d.inv = 3; }      // step well clear of the dive
        tick(G, 1); if (B.state === 'stuck') { seen = true; n++; } else if (seen) break;
      }
      return n;
    };
    // 1 the stuck window
    let G = fresh(); let n = stuckFor(G, false);
    T.ok('stuck for 1.5 s when the dive misses', n >= 90 && n <= 92, n + ' ticks');
    G = fresh(10); n = stuckFor(G, false);
    T.ok('and just as long once he is angry', n >= 90 && n <= 92, n + ' ticks');
    G = fresh(10); G.dave.x = 1232; n = stuckFor(G, true);
    T.ok('stuck for 2 s when the dive connected', G.dave.hp === 1 && n >= 120 && n <= 122, n + ' ticks, hp ' + G.dave.hp);
    // 2 stuck: no harm from touching him, and squirts count double
    G = fresh(); let d = G.dave, B = G.boss; B.state = 'stuck'; B.st = 0; B.harmless = true; B.y = 412; B.x = 1200; d.x = 1200; d.inv = 0; tick(G, 5);
    T.ok('touching the stuck boss does not hurt', d.hp === 2 && d.state === 'play');
    d.x = 1130; d.face = 1; d.ammo = 8; d.fireCd = 0; const hp0 = B.hp; tick(G, 2, { right: true, fire: true }, { firePress: true });
    T.ok('a squirt on the stuck boss takes two points', hp0 - B.hp === 2, 'took ' + (hp0 - B.hp));
    G = fresh(); d = G.dave; B = G.boss; d.x = B.x - 90; d.face = 1; d.aim = -1; const r0 = E.aimJet(G); const h1 = B.hp;
    tick(G, 2, { right: true, up: true, fire: true }, { firePress: true });
    T.ok('a squirt on the hovering boss takes one', r0.hit === B ? h1 - B.hp === 1 : true, r0.hit === B ? '' : 'not in the line of fire in this set-up');
    // 3 the doorway and the piao are shelter
    G = fresh(10); d = G.dave; B = G.boss; d.x = PIAO; B.spit = 5; let spat = 0, aimed = 0;
    for (let i = 0; i < 600; i++) { tick(G, 1); spat += G.shots.filter(s => s.k === 'dengue' && s.t === 1).length; if (B.state === 'aim') aimed++; }
    T.ok('with Dave outside the tomb the boss neither spits nor dives', spat === 0 && aimed === 0, 'spits ' + spat + ' aims ' + aimed);
    T.ok('and keeps out of the pichkari\'s reach of the door', B.x >= A.x0 + 400, 'boss x ' + Math.round(B.x));
    d.x = A.x0 - 8; d.face = 1; let reach = false; [0, -1, 1].forEach(a => { d.aim = a; if (E.aimJet(G).hit === B) reach = true; });
    T.ok('he cannot be hit from the doorway', !reach);
    B.state = 'aim'; B.st = 33; d.x = PIAO; tick(G, 1);
    T.ok('a dive never targets a spot outside the tomb', B.tx >= A.x0 + 40, 'target x ' + Math.round(B.tx));
    // 4 the spit is marked where it will land
    G = fresh(); d = G.dave; B = G.boss; B.spit = 1; tick(G, 1); const s = G.shots.filter(q => q.k === 'dengue')[0];
    let okLand = false, info = 'no shot';
    if (s) { const lx = s.lx, ly = s.ly; d.x = lx > 1232 ? 760 : 1700; let last = { x: s.x, y: s.y }; for (let i = 0; i < 300 && G.shots.indexOf(s) >= 0; i++) { last = { x: s.x, y: s.y }; B.spit = 500; tick(G, 1); } okLand = Math.abs(last.x - lx) < 10 && Math.abs(last.y - ly) < 10; info = 'landed ' + Math.round(last.x) + ',' + Math.round(last.y) + ' marked ' + Math.round(lx) + ',' + Math.round(ly); }
    T.ok('the spit lands on its mark', okLand, info);
    T.ok('the spit hits at 6 px and is drawn at 24', s && s.r === 6 && D.RIG.fx2.dengue[0].width >= 24);
    // 5 tubs and the swarm
    G = fresh(10); d = G.dave; B = G.boss; const tubs = G.enemies.filter(e => e.type === 'tub'); B.summon = 1; tick(G, 1);
    let minis = G.enemies.filter(e => e.type === 'mini');
    T.ok('angry: two mosquitoes hatch, each from a tub', minis.length === 2 && minis.every(m => tubs.some(t => Math.abs(t.x - m.home.x) < 4)), minis.length + ' hatched');
    G.enemies = G.enemies.filter(e => e.type !== 'mini'); tubs.forEach(t => { t.flushed = true; }); B.summon = 1; tick(G, 1);
    T.ok('with every tub squirted out, none hatch', G.enemies.filter(e => e.type === 'mini').length === 0);
    G = fresh(); d = G.dave; const tub = G.enemies.filter(e => e.type === 'tub')[1]; d.x = tub.x - 70; d.face = 1; d.ammo = 5; const sc0 = G.score; G.boss.x = 1700;
    tick(G, 2, { right: true, fire: true }, { firePress: true });
    T.ok('one squirt empties a tub', tub.flushed === true && G.score - sc0 === 100 * G.mult && d.ammo === 4, 'flushed ' + tub.flushed + ' ammo ' + d.ammo + ' score +' + (G.score - sc0) + ' (100 x' + G.mult + ')');
    T.ok('an emptied tub is no longer a target', (() => { d.fireCd = 0; d.x = tub.x - 70; d.face = 1; d.aim = 0; return E.aimJet(G).hit !== tub; })());
    // 6 a squirted mosquito gives a drop back
    G = fresh(); d = G.dave; G.boss.x = 1700; d.x = 900; d.face = 1; d.ammo = 3;
    const m = { type: 'mini', x: d.x + 70, y: d.y - 28, w: 18, h: 14, hp: 1, pts: 50, vx: 0, vy: 0, face: 1, t: 0, state: 'fly', flash: 0, home: { x: 0, y: 0 }, stun: 30 }; G.enemies.push(m);
    tick(G, 2, { right: true, fire: true }, { firePress: true });
    T.ok('a squirted mosquito costs no water', m.dead === true && d.ammo === 3, 'dead ' + m.dead + ' ammo ' + d.ammo);
    // 7 one more chance near the end
    G = fresh(5); d = G.dave; d.hp = 1; d.inv = 0; E.killDave(G, 'dengue');
    T.ok('boss below a quarter: the last hit leaves one heart, once', d.state === 'play' && d.hp === 1 && G.secondWind === true);
    d.inv = 0; E.killDave(G, 'dengue'); T.ok('the next one counts', d.state === 'dead');
    G = fresh(12); d = G.dave; d.hp = 1; d.inv = 0; E.killDave(G, 'dengue'); T.ok('no second chance while he has more than a quarter', d.state === 'dead');
    // 8 a new life: the boss gives room (through the whole game loop)
    T.seed(7); G = T.play(3, 1); G.enemies = G.enemies.filter(e => e.type !== 'chuha'); T.place(17, 12); T.step(30, { right: true });
    d = G.dave; B = G.boss; d.x = 900; for (let i = 0; i < 260 && B.state !== 'hover'; i++) { d.inv = 5; T.step(1, {}); }
    B.hp = 10; B.summon = 1; B.spit = 500; d.inv = 5; T.step(2, {}); const hatched = G.enemies.filter(e => e.type === 'mini').length;
    d.hp = 1; d.inv = 0; G.secondWind = true; E.killDave(G, 'dengue'); let guard = 0; while (T.G().dave.state !== 'play' && guard++ < 300) T.step(1, {});
    G = T.G(); d = G.dave; B = G.boss;
    T.ok('test set-up: a swarm was out and Dave is back at the piao', hatched === 2 && Math.abs(d.x - PIAO) < 4, 'hatched ' + hatched + ' x ' + d.x);
    T.ok('after a new life the boss is at the far end and the swarm is gone', Math.abs(B.x - (A.x1 - 110)) < 30 && B.rest > 200 && G.enemies.filter(e => e.type === 'mini' && !e.dead).length === 0, 'boss x ' + Math.round(B.x) + ' rest ' + B.rest);
    d.x = A.x0 + 60; let shots = 0, aims = 0; B.spit = 5;
    for (let i = 0; i < 230; i++) { T.step(1, {}); shots += T.G().shots.filter(q => q.k === 'dengue' && q.t === 1).length; if (T.G().boss.state !== 'hover') aims++; }
    T.ok('and stays quiet for four seconds even with Dave inside', shots === 0 && aims === 0, 'spits ' + shots + ' other states ' + aims);
    for (let i = 0; i < 200; i++) { T.step(1, {}); shots += T.G().shots.filter(q => q.k === 'dengue' && q.t === 1).length; }
    T.ok('then the fight is on again', shots > 0, 'spits ' + shots);
    // 9 TRY AGAIN keeps half the damage
    T.seed(9); G = T.play(3, 1); G.enemies = G.enemies.filter(e => e.type !== 'chuha'); d = G.dave; B = G.boss; d.x = 900; for (let i = 0; i < 260 && B.state !== 'hover'; i++) { d.inv = 5; T.step(1, {}); }
    B.hp = 4; G.lives = 0; G.secondWind = true; d.hp = 1; d.inv = 0; E.killDave(G, 'dengue'); guard = 0; while (T.dbg.state().mode !== 'gameover' && guard++ < 300) T.step(1, {});
    T.ok('test set-up: Game Over at the boss', T.dbg.state().mode === 'gameover');
    T.step(60, {}); T.step(1, {}, { confirm: true });
    G = T.G(); const mh = G.boss.maxHp, want = mh - Math.floor((mh - 4) / 2);
    T.ok('TRY AGAIN: the boss keeps half the damage done to him', T.dbg.state().mode === 'play' && G.boss.hp === want && G.lives === 3, 'mode ' + T.dbg.state().mode + ' boss ' + (G.boss && G.boss.hp));
    // 10 everything new draws
    let drew = true; try { G = T.G(); G.boss.seen = true; G.boss.state = 'stuck'; G.boss.hp = 2; G.dave.x = 1000; E.snapCam(G); G.shots.push({ k: 'dengue', x: 1000, y: 300, vx: 1, vy: 1, g: 0.13, r: 6, t: 3, lx: 1040, ly: 416, life: 40 }); G.enemies.filter(e => e.type === 'tub')[0].flushed = true; G.dave.ammo = 0; G.dave.emptyT = 60; T.dbg.draw(); } catch (e) { drew = String(e); }
    T.ok('the new pieces draw without error', drew === true, drew);
    // 11 the Smog Rakshas's crackers carry the same mark
    T.seed(11); G = E.newGame(1); E.startLevel(G, D.LEVELS2[7]); G.vw = 640; G.vh = 336; d = G.dave; B = G.boss;
    d.x = B.home.x - 220; d.y = 416; d.onGround = true; for (let i = 0; i < 400 && B.state !== 'float'; i++) { d.inv = 5; d.x = B.home.x - 220; tick(G, 1); }
    B.state = 'patakha'; B.st = 0; d.inv = 5; tick(G, 1); const pk = G.shots.filter(q => q.k === 'patakha')[0]; let okPk = false, infoPk = 'no cracker thrown (boss ' + B.state + ')';
    if (pk) { const lx = pk.lx, ly = pk.ly; let last = { x: pk.x, y: pk.y }, n = 0; while (n++ < 300 && G.shots.indexOf(pk) >= 0) { last = { x: pk.x, y: pk.y }; d.x = lx > B.home.x ? lx - 400 : lx + 400; d.inv = 5; B.st = 500; B.state = 'tired'; tick(G, 1); }
      const bl = G.blasts[G.blasts.length - 1];      // where it burst: the blast is drawn 4 px above the point of landing
      okPk = lx != null && !!bl && Math.abs(bl.x - lx) < 2 && Math.abs(bl.y + 4 - ly) < 2; infoPk = 'burst at ' + (bl ? Math.round(bl.x) + ',' + Math.round(bl.y + 4) : 'nowhere') + ', marked ' + Math.round(lx) + ',' + Math.round(ly) + ', last seen ' + Math.round(last.x) + ',' + Math.round(last.y); }
    T.ok('a cracker lands on its mark too', okPk, infoPk);
    // 12 the Smog Rakshas gives the same room (pass 7): nothing while Dave is off the lawns, and four quiet seconds after a new life
    const rk = () => { T.seed(12); const G = E.newGame(1); E.startLevel(G, D.LEVELS2[7]); G.vw = 640; G.vh = 336; G.enemies = G.enemies.filter(e => e.boss); const d = G.dave, B = G.boss;
      d.x = B.home.x - 220; d.y = 416; d.onGround = true; for (let i = 0; i < 400 && B.state !== 'float'; i++) { d.inv = 5; d.x = B.home.x - 220; tick(G, 1); } return G; };
    const attacks = (G, n, x) => { let k = 0; const B = G.boss; for (let i = 0; i < n; i++) { const d = G.dave; d.inv = 5; if (x != null) { d.x = x; d.y = 416; d.vy = 0; d.onGround = true; } const s0 = B.state; tick(G, 1); if (B.state !== s0 && /patakha|hands|summon/.test(B.state)) k++; } return k; };
    G = rk(); const A8 = D.LEVELS2[7].arena, cart = 22 * 32 + 16; let k1 = attacks(G, 900, null);
    T.ok('test set-up: inside the lawns the Rakshas attacks', k1 >= 2, k1 + ' attacks in 15 s');
    G = rk(); G.boss.state = 'float'; G.boss.timer = 0; G.shots = []; G.hands = []; const k2 = attacks(G, 900, cart);
    T.ok('with Dave at the kulfi cart, outside the lawns, the Rakshas starts nothing', k2 === 0 && cart < A8[0] * 32, k2 + ' attacks in 15 s');
    G = rk(); d = G.dave; G.respawn = { x: (A8[0] + 3) * 32, y: 416 }; E.respawn(G); const k3 = attacks(G, 230, (A8[0] + 3) * 32), k4 = attacks(G, 300, (A8[0] + 3) * 32);
    T.ok('after a new life he is quiet for four seconds even with Dave inside, then goes on', k3 === 0 && k4 >= 1, k3 + ' then ' + k4);
    return T.results;
  })
};
