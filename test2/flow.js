// The way through the game: every level can be left through its exit, a boss level keeps the exit sealed until the boss
// is beaten, the exit leads to the tally, the tally to the map, the map to a ride and the ride to the next level; the
// last level's tally leads to the ending. (Since pass 10 the levels are joined by the Metro map; until then the tally
// led straight to the next level.)
// (This walks Dave to the door by hand. Whether a player can reach the door is the job of test2/reach.js.)
module.exports = {
  name: 'levels end and lead on',
  async run(page) {
    return await page.evaluate(() => {
      const T = window.T, E = T.E, n = DDD.LEVELS2.length;
      const mode = () => T.dbg.state().mode;
      const atExit = () => { const G = T.G(), d = G.dave, o = G.L.doors.filter(q => q.exit)[0]; d.x = o.x; d.y = o.y; d.vx = 0; d.vy = 0; d.onGround = true; d.state = 'play'; d.inv = 200; return o; };
      for (let i = 0; i < n; i++) {
        T.seed(10 + i); let G = T.play(i, 1); const name = 'Level ' + (i + 1);
        G.enemies.forEach(e => { if (!e.boss) e.dead = true; });
        const B = G.boss;
        if (B) {
          atExit(); T.step(2, {}, { up: true }); T.step(30, {});
          T.ok(name + ': the exit is sealed while the boss lives', mode() === 'play' && T.G().dave.state === 'play' && /SEALED/.test(T.dbg.said()), T.dbg.said());
          // beat the boss the way the game does it: walk into his room, then squirts take him to nothing
          const d = G.dave, floor = d.y, sx = B.home.x - 200; let guard = 0;                 // near enough for him to notice Dave
          while (!B.dead && guard++ < 3000) {
            d.inv = 200; d.ammo = 8; d.x = sx; d.y = floor; d.vx = 0; d.vy = 0; d.onGround = true; d.face = 1; d.aim = 0;
            if (B.seen && !B.dying) { B.hp = 1; B.vuln = true; B.x = d.x + 90; B.y = floor; d.fireCd = 0; T.step(1, { fire: true }, { fire: true }); } else T.step(1, {});
          }
          T.ok(name + ': the boss can be beaten and the exit opens', B.dead && !G.L.doors.filter(q => q.exit)[0].locked, 'after ' + guard + ' ticks');
        }
        atExit(); T.step(2, {}, { up: true }); let k = 0; while (mode() === 'play' && k++ < 400) T.step(1, {});
        T.ok(name + ': UP at the exit ends the level', mode() === 'tally', mode() + ' after ' + k + ' ticks');
        // the tally: one press shows it all, the next takes its first button
        T.dbg.draw(); T.step(20, {}); T.step(1, {}, { confirm: true }); T.dbg.draw(); T.step(2, {}); T.step(1, {}, { confirm: true }); T.step(2, {}); T.dbg.draw();
        if (i < n - 1) {
          const S0 = T.dbg.state(), onMap = S0.mode === 'map' && S0.MP.sel === i + 1;
          // the map: the next station is the one picked; ENTER rides there, and the ride ends in the level
          T.step(1, {}, { confirm: true }); T.dbg.draw(); const rode = mode() === 'ride';
          let q = 0; while (mode() === 'ride' && q++ < 400) T.step(1, {});
          const S = T.dbg.state(); T.ok(name + ': the tally leads to the map, and the map to the next level', onMap && rode && S.mode === 'play' && S.G.levelIdx === i + 1 && S.G.dave.hp > 0, (onMap ? 'map' : S0.mode) + ', ' + (rode ? 'ride ' + q + ' ticks' : 'no ride') + ', ' + S.mode + ' level ' + (S.G.levelIdx + 1));
        } else { T.ok(name + ': its tally leads to the ending', mode() === 'victory', mode()); T.step(30, {}); T.dbg.draw(); T.ok(name + ': the ending draws', true); }
      }
      // Game Over, then QUIT: back to the title (or to the initials when the score earns a place)
      T.seed(5); const G = T.play(0, 1); G.lives = 0; G.dave.inv = 0; E.killDave(G, 'fall'); let k = 0; while (T.dbg.state().mode === 'play' && k++ < 600) T.step(1, {});
      T.ok('the last life lost is Game Over', T.dbg.state().mode === 'gameover', T.dbg.state().mode);
      T.step(60, {}); T.dbg.draw(); const O = T.dbg.gameOver(), qi = O.menu.findIndex(m => m.act === 'quit');
      for (let j = 0; j < qi; j++) T.step(1, {}, { menuDown: true });
      T.step(1, {}, { confirm: true }); T.step(2, {}); T.dbg.draw();
      T.ok('QUIT leaves Game Over', /^(title|name)$/.test(T.dbg.state().mode), T.dbg.state().mode);
      return T.results;
    });
  }
};
