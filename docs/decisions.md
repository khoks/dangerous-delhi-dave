# Decisions

Each decision with who made it, when, and why. **Rahul** means Rahul answered it; **default** means Claude
chose it and Rahul has not overruled it. Newest last.

| # | Date | Decision | By | Why / what follows |
|---|---|---|---|---|
| 1 | ~20 Nov 2026 | Build in HTML, one page, Level 1 first as a milestone. | Rahul | Asked for in the first message. |
| 2 | ~20 Nov 2026 | Story: *Kulhad Ki Khoj*. The Smog Rakshas has stolen the Golden Kulhads; Diwali week, AQI 999. | default | Creative work done up front, as asked. |
| 3 | ~21 Nov 2026 | Follow *Dangerous Dave in the Haunted Mansion* (1991), not the 1990 game. | Rahul | "i originally meant dangerous dave 2". Brought the weapon in hand, doors and floors, no jetpack. |
| 4 | ~21 Nov 2026 | Weapon is a Holi pichkari: 8 shots, aimed, reloads. | default | Stands in for the original's shotgun, and suits a game about curing, not killing. |
| 5 | ~21 Nov 2026 | 640×360, 32-px tiles, a ~60 px hero. | default | Rahul could hardly make out the player. |
| 6 | ~22 Nov 2026 | Stay a web game, not a native Android app. | default, after Rahul asked | The feel is in the physics and the art. An app would win on touch latency, sound latency, full screen and offline play, but cost iPhone and desktop and weeks of rewrite. A WebView or Capacitor wrapper stays an option. |
| 7 | 24 Nov 2026 | Aim the jet at the nearest enemy (up to 30°) instead of widening it. | default | A wider jet still missed low enemies up close. |
| 8 | 24 Nov 2026 | Keep the monkey at three hits in Level 1, not two. | default | Three squirts fit before its first leap now. Rahul can ask for two. |
| 9 | 12 Dec 2026 | **Fixes first**, new Delhi stages after. | Rahul | Order of work: passes 6 to 8 fixes, then sound, map and engine, then stages. |
| 10 | 12 Dec 2026 | **"The party" is the baraat on the Ring Road.** The wedding level is dropped; fest night stays a part of North Campus. | Rahul | |
| 11 | 12 Dec 2026 | **Real names** for places, colleges, markets; well-known old shop names in the game's own lettering, no logos. | Rahul | Tracked as DEL-5: each stage's names are listed for Rahul to strike before it is built. |
| 12 | 12 Dec 2026 | **No bigger picture** and no status bar at the bottom. | Rahul | SCR-1 and SCR-2 closed. The HUD grew inside the top strip instead (pass 8). |
| 13 | 13 Dec 2026 | Rajiv Chowk is the first new stage. | default | It builds crowds and moving platforms that other stages reuse. |
| 14 | 13 Dec 2026 | Water gets both the walking trickle and taps. | default | Both in since Version 14. The trickle is one number (1.5 s a drop). |
| 15 | 13 Dec 2026 | Boss health 24 → 32 when squirts at a stuck boss count double. | default | Keeps the fight's length. |
| 16 | 13 Dec 2026 | Pars are four times the scripted player's median, not 1.3 times. | default | 1.3 would be a speed-runner's par. |
| 17 | 13 Dec 2026 | Doors under a thumb get a small plate by the control, rather than moving doors. | default | Mid-level doors cannot be cleared by a camera rule. Threshold is one number. |
| 18 | 14 Dec 2026 | Level 6 retitled Malcha Mahal on the Ridge, station Dhaula Kuan, moved forward into pass 10. | default | The map shows real lines and cannot carry a stop known to be wrong. |
| 19 | 14 Dec 2026 | Upgrades are bought at stalls, not found; tokens bank once per level; replays cannot farm score. | default | Otherwise Level 1 becomes a token farm. |
| 20 | 14 Dec 2026 | Challans and the ticket gate wait for the Metro and road stages. | default | They need a gate to jump or a policeman to squirt. |
| 21 | 14 Dec 2026 | Repository `khoks/dangerous-delhi-dave`, **public**, portrait kept. | Rahul | Free GitHub Pages needs a public repository. |
| 22 | 14 Dec 2026 | The tally's plan keeps showing a missed kulhad and postcard. | Rahul | "keep showing". No change to the game. |
| 23 | 14 Dec 2026 | The save should follow Rahul's Claude account between devices. | Rahul | "yes". To build: the page asks permission once, then keeps the save record with the account; the browser copy stays as a fallback. Not scheduled yet. |
| 24 | 14 Dec 2026 | The water trickle (a drop every 1.5 s on the move) is too kind. | Rahul | "its too kind". To tune down, by how much to be set from Rahul's next recording of Version 18, which will also show whether the first boss is now too easy. |

## Open questions for Rahul

- Are the bazaar prices right? Tokens start at 0 and are earned in levels: 49 in the whole game (14, 11, 4, 2,
  7, 4, 5 and 2 in Levels 1 to 8), each banked once. A Metro ride costs 1; the wider nozzle 8, the longer jet 8,
  the ten-drop banta belt 12, a cutting chai (one extra life this run) 5. The scripted player ends the game with
  18 tokens. Waiting on play. (Rahul asked what this means on 14 Dec; explained in the project thread.)
- Do any Hindi boards read wrong? Rahul will check.
- How much should the trickle be slowed, and is the boss too easy? Waiting on Rahul's next recording.
