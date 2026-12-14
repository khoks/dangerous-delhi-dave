// Pass 7 creatures: the bat's warning and its longer waits, the mosquito that lives in a level, and the wave of foam
// at the baoli landing.
module.exports = {
  name: 'bats, mosquitoes and the wave',
  run: async (page) => page.evaluate(() => {
    const T = window.T, E = T.E, D = DDD, K = E.K, B = E.BAT; T.results = [];
    const flat = (put) => {
      const W = 60, H = 14, rows = []; for (let y = 0; y < H; y++) rows.push('.'.repeat(W).split(''));
      for (let x = 0; x < W; x++) { rows[H - 1][x] = '#'; rows[H - 2][x] = '#'; }
      rows[H - 3][20] = 'P'; put(rows, H);
      const def = { id: 96, par: 60, dark: 0, name: 'TEST', station: 'TEST', line: ['YELLOW LINE', '#ffcc00'], backdrop: D.LEVELS2[1].backdrop, tip: '', legend: { '#': 'cpfloor' }, bgLegend: {}, map: rows.map(r => r.join('')), bgmap: rows.map(() => '.'.repeat(W)), props: [] };
      const G = E.newGame(1); E.startLevel(G, def); G.vw = 640; G.vh = 336; E.snapCam(G); return G;
    };
    const count = (evs, t) => evs.filter(e => e.type === t).length;
    const run = (G, n, I, first) => { let all = []; for (let i = 0; i < n; i++) all = all.concat(T.tick(G, Object.assign({}, I, i === 0 ? first : null))); return all; };

    // ---- bats
    const batLevel = () => { const G = flat((rows, H) => { rows[H - 8][23] = 'V'; }); const b = G.enemies.filter(e => e.type === 'chamgadad')[0]; b.cool = 0; b.x = b.home.x; b.y = b.home.y; return G; };
    let G = batLevel(), d = G.dave, b = G.enemies[0], ev = [], n = 0;
    while (b.state === 'fly' && n++ < 200) ev = ev.concat(run(G, 1, {}));
    T.ok('a bat that sees Dave warns first', b.state === 'tell' && count(ev, 'squeak') === 1, b.state + ' after ' + n + ' ticks');
    const bx = b.x, by = b.y; run(G, B.TELL - 2, {});
    T.ok('it hangs where it is for the 0.4 s of the warning', b.state === 'tell' && Math.abs(b.x - bx) < 0.01 && Math.abs(b.y - by) < 0.01);
    d.x += 60; run(G, 2, {}); T.ok('then it swoops at where Dave is at that moment', b.state === 'swoop' && Math.abs(b.tx - d.x) < 1, 'target ' + Math.round(b.tx) + ', Dave ' + Math.round(d.x));
    n = 0; d.x -= 130; d.inv = 0; d.hp = 2; while (b.state !== 'fly' && n++ < 400) run(G, 1, {});
    T.ok('a Dave who has moved on is not hit, and the bat then waits three seconds', d.hp === 2 && b.cool >= B.COOL - 2 && B.COOL === 180, 'wait ' + b.cool + ' ticks');
    let again = 0; for (let i = 0; i < B.COOL - 10; i++) { run(G, 1, {}); if (b.state !== 'fly') again++; }
    T.ok('no second swoop inside those three seconds', again === 0);
    G = batLevel(); d = G.dave; b = G.enemies[0]; d.inv = 0; d.hp = 2; n = 0; let hurt = false;
    while (n++ < 600 && !(hurt && b.state === 'fly')) { ev = run(G, 1, {}); if (count(ev, 'hurt')) hurt = true; }
    T.ok('a swoop that connected is followed by six seconds', hurt && b.cool >= B.COOL_HIT - 2 && B.COOL_HIT === 360, 'hit ' + hurt + ', wait ' + b.cool);
    const bright = (c) => { const im = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < im.length; i += 4) if (im[i + 3] > 200 && im[i] + im[i + 1] + im[i + 2] > 480) k++; return k; };
    const lit = bright(D.RIG.enemies.chamgadad.R[0]);
    T.ok('the bat is drawn with pale edges and bright eyes', lit >= 60, lit + ' pale pixels in one frame');

    // ---- the mosquito that lives in a level
    const moz = () => { const G = flat((rows, H) => { rows[H - 6][36] = 'q'; }); return G; };
    G = moz(); d = G.dave; let m = G.enemies.filter(e => e.type === 'mini')[0]; G.calm = 0;
    const hx = m.home.x, hy = m.home.y; let farthest = 0; for (let i = 0; i < 400; i++) { d.inv = 5; T.tick(G, {}); farthest = Math.max(farthest, Math.hypot(m.x - hx, m.y - hy)); }
    T.ok('with Dave far off, the mosquito keeps to its own patch', !!m && m.wild === true && farthest < 70, 'strayed ' + Math.round(farthest) + ' px; Dave ' + Math.round(Math.hypot(d.x - hx, d.y - 30 - hy)) + ' px away');
    d.x = hx - 120; let near = 1e9; for (let i = 0; i < 300; i++) { d.inv = 5; T.tick(G, {}); near = Math.min(near, Math.hypot(m.x - d.x, m.y - (d.y - 30))); }
    T.ok('once he is near, it comes for him', near < 40, 'got within ' + Math.round(near) + ' px');
    m.x = d.x + 70; m.y = d.y - 30; m.vx = 0; m.vy = 0; m.stun = 30; d.face = 1; d.ammo = 5; d.fireCd = 0; const sc = G.score; run(G, 2, { fire: true }, { firePress: true });
    T.ok('one squirt swats it, for 50 points and no water', m.dead === true && d.ammo === 5 && G.score - sc === 50 * G.mult, 'dead ' + m.dead + ', ammo ' + d.ammo + ', score +' + (G.score - sc) + ' (50 x' + G.mult + ')');
    G = moz(); d = G.dave; m = G.enemies.filter(e => e.type === 'mini')[0]; m.x = d.x + 30; m.y = d.y - 30; G.respawn = { x: d.x, y: d.y }; E.respawn(G);
    T.ok('a new life sends it home', m.x === m.home.x && m.y === m.home.y);
    const L2 = E.load(D.LEVELS2[1]); T.ok('Level 2 has two mosquitoes over the lawn', L2.spawns.filter(s => s.ch === 'q').length === 2 && L2.spawns.filter(s => s.ch === 'q').every(s => s.x > 41 * 32 && s.x < 56 * 32 && s.y < 11 * 32));

    // ---- the wave at the baoli landing (Level 3)
    const baoli = () => { const G = E.newGame(1); E.startLevel(G, D.LEVELS2[2]); G.vw = 640; G.vh = 336; G.enemies = G.enemies.filter(e => e.type === 'jhaag'); return G; };
    G = baoli(); d = G.dave; const w = G.L.waves[0];
    T.ok('Level 3 has one wave: twelve foam slimes, two at a time', G.L.waves.length === 1 && w.n === 12 && w.pair === 2 && w.kind === 'L');
    run(G, 300, {}); T.ok('nothing comes while Dave is elsewhere', w.state === 'wait' && G.enemies.length === 0);
    d.x = 46 * 32; d.y = 21 * 32; d.onGround = true; d.inv = 99999; ev = run(G, 3, {});
    T.ok('standing on the landing starts it, with a line that names the piao', w.state === 'on' && count(ev, 'wave') === 1 && /PIAO/.test(ev.filter(e => e.type === 'wave')[0].name));
    run(G, w.first + E.WAVE.WARN - 6, {}); const before = G.enemies.length; run(G, 10, {});
    T.ok('the water bubbles for ' + E.WAVE.WARN + ' frames before the first two come out', before === 0 && G.enemies.length === 2, before + ' then ' + G.enemies.length);
    let sunk = 0; for (let i = 0; i < 90; i++) { run(G, 1, {}); if (G.enemies.some(e => e.y > 21 * 32 + 1 || e.x >= 51 * 32)) sunk++; }
    T.ok('they land on the landing, not in the water', sunk === 0 && G.enemies.length >= 2 && G.enemies.every(e => e.x > 42 * 32), G.enemies.map(e => Math.round(e.x) + ',' + Math.round(e.y)).join(' '));
    T.ok('and make for Dave', G.enemies.every(e => e.face === -1 && e.wave === w));
    // standing on the spot they come out of holds the next lot back
    d.x = w.fx - 20; G.enemies.forEach(e => { e.dead = true; }); const sent0 = w.sent; run(G, 200, {});
    T.ok('nothing comes out on top of Dave: the next two wait while he stands there', w.sent === sent0 && w.due === 0, 'sent ' + w.sent);
    d.x = 45 * 32; run(G, 3, {}); T.ok('and come as soon as he steps away', w.sent === sent0 + 2);
    // a new life pauses it
    G.calm = 200; const s1 = w.sent; run(G, 150, {}); T.ok('the wave holds off while a new life is being left alone', w.sent === s1);
    // seeing it through
    G.calm = 0; n = 0; let done = 0; const score0 = G.score;
    while (w.state === 'on' && n++ < 3000) { G.enemies.forEach(e => { if (e.onGround && e.t % 40 === 0) e.dead = true; }); done += count(run(G, 1, {}), 'wavedone'); }
    T.ok('all twelve come, and clearing them ends it with 500 points', w.sent === 12 && w.state === 'done' && done === 1 && G.score - score0 === 500 * G.mult, 'sent ' + w.sent + ', state ' + w.state + ', score +' + (G.score - score0) + ' (500 x' + G.mult + ')');
    run(G, 600, {}); T.ok('it does not start again', w.state === 'done' && G.enemies.filter(e => !e.dead).length === 0);
    // leaving the landing holds the rest back; a new life sends back what is out, to come again
    G = baoli(); d = G.dave; const w2 = G.L.waves[0]; d.x = 46 * 32; d.y = 21 * 32; d.onGround = true; d.inv = 99999; run(G, w2.first + E.WAVE.WARN + 100, {});
    const out0 = w2.sent; d.x = 60 * 32; d.y = 14 * 32; d.vy = 0; for (let i = 0; i < 400; i++) { d.x = 60 * 32; d.y = 14 * 32; d.vy = 0; T.tick(G, {}); }
    T.ok('if Dave leaves the landing, the rest of the wave waits for him', out0 >= 2 && w2.sent <= out0 + 2 && w2.sent < 12, 'out before he left ' + out0 + ', after 6.7 s away ' + w2.sent);
    const alive = G.enemies.filter(e => e.wave === w2 && !e.dead).length, sentB = w2.sent; G.respawn = { x: 43 * 32 + 16, y: 21 * 32 }; E.respawn(G);
    T.ok('a new life finds the landing empty, and what was out will come again', G.enemies.filter(e => e.wave === w2 && !e.dead).length === 0 && w2.sent === sentB - alive && w2.state === 'on', alive + ' sent back, ' + w2.sent + ' counted as come');
    // the reachability check must be able to switch the wave off
    T.ok('the landing has no chappal thrower any more, and the mirror is in the side room', !E.load(D.LEVELS2[2]).spawns.some(s => s.ch === 'C') && E.load(D.LEVELS2[2]).spawns.filter(s => s.ch === 'G').every(s => s.x < 13 * 32));
    return T.results;
  })
};
