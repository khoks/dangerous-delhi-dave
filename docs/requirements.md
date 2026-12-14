# Requirements

What the game must do, written from Rahul's requests ([input requirements](input-requirements.md)) and the
decisions made since ([decisions](decisions.md)). **Status** says whether Version 18 meets it; the checks that
cover it are named where there are some. Items marked *(inferred)* are not in Rahul's words; they follow from
how the work was asked for and accepted.

## Platform

| # | Requirement | Status |
|---|---|---|
| P-1 | The game is HTML: one page that runs in a browser, with nothing to install. | Met. `build2.py` makes one self-contained file. |
| P-2 | Plays on a phone held sideways, inside the Claude app, and on a desktop. | Met in emulation (`screen.js`, `layout.js`, `city.js`). Not tested on a real phone. |
| P-3 | Desktop keyboard: arrows move, up/down aim, up at a door enters; Space or Z jumps (hold for higher); X squirts; P pauses; M mutes. | Met (`smoke.js`, `flow.js`). |
| P-4 | Phone: see-through D-pad plus JUMP and FIRE, an ENTER button at doors, menus worked by taps. | Met (`screen.js`, `city.js`). |
| P-5 | Smooth play: one game step per frame at 60 Hz. *(inferred)* | Met on desktop (about 3 to 4 ms a frame). A FRAME METER switch exists for a phone recording. |
| P-6 | No external assets: art drawn, sound synthesised, by the page. *(inferred)* | Met. |

## Game rules (from *Dangerous Dave in the Haunted Mansion*, 1991)

| # | Requirement | Status |
|---|---|---|
| G-1 | A weapon always in hand: the pichkari, 8 shots, aimed straight or diagonally, refilling. | Met (`aim.js`, `water.js`). Refills on the move (a drop per 1.5 s), faster standing still, at once at taps. |
| G-2 | Gamey jumps: momentum, hold-to-jump-higher, smooth arcs, coyote time, jump buffering. | Met. |
| G-3 | Multi-floor levels with stairs and doors linking rooms; exit on the top floor; smooth scrolling. | Met (`reach.js`: every level reachable, no dead ends). |
| G-4 | Enemies from the first room, several kinds, and bosses. | Met: 8 levels, 2 bosses (Machhar Maharaj, Smog Rakshas). |
| G-5 | A trophy per level (a Golden Kulhad), counted at the end. | Met. |
| G-6 | Enemies warn before they attack and must see Dave to react. | Met (`fair.js`, `creatures.js`). |
| G-7 | Choice of toughness: AARAAM SE (3 hits a life), DILLIWALA (2), 1991 (1). | Met. |

## Delhi

| # | Requirement | Status |
|---|---|---|
| D-1 | Stages, story and setting from urban and suburban Delhi. | Met for 8 levels; 5 new stages planned. |
| D-2 | Real place, college and market names on boards. | Decided; tracked as DEL-5 for each new stage. |
| D-3 | Delhi things in play: rickshaws, autos, DTC buses, the Ring Road, DU colleges, the Metro (stations, shops, entry, crowds, tokens), INA / Dilli Haat, Sarojini Nagar. | Planned, passes 11 to 16. |
| D-4 | "The party": a baraat on the Ring Road. | Planned, stage D. |
| D-5 | Delhi sounds and music. | Met in part: 5 themes, 7 place beds, 15 sound marks (pass 9). More themes come with the new stages. |
| D-6 | Places shown where they really are (Malcha Mahal on the Ridge, Metro lines correct). | Met for the map (`city.js` checks the lines). |

## Hero

| # | Requirement | Status |
|---|---|---|
| H-1 | The hero is Rahul, from the photo: glasses, white colour-block polo, light jeans. | Met: pixel sprite plus a portrait made from the photo (`src/portrait.js`). |
| H-2 | Readable on a phone (the reason for 640×360 and a ~60 px tall sprite). | Met. |

## Quality and engagement

| # | Requirement | Status |
|---|---|---|
| Q-1 | Rich animation, hit feedback and enemy deaths. | Met (feel pass). |
| Q-2 | Better background art, textures and objects. | Met for Level 1; Levels 2 to 8 in passes 17 to 19. |
| Q-3 | Scoring, penalties and incentives that bring a player back. | Met in part (pass 10: map, stars, tokens, bazaar, josh). Challans wait for the Metro and road stages. |
| Q-4 | Each change checked by automated tests before it is published. *(inferred)* | Met: 608 checks in 16 sets. |

## Process

| # | Requirement | Status |
|---|---|---|
| W-1 | Research and creative work first, a plan, and a record of work. | Kept: the review pages and this repository. |
| W-2 | Ship a playable milestone first, then iterate in passes, each published. | Kept: 10 passes, Version 18. |
| W-3 | Analyse each playtest recording frame by frame (every 2 s, skip duplicates) and catalogue improvements. | Done twice. |
| W-4 | A proper codebase in a GitHub repository with build, tests and a Pages site (marketing, banner, flyer, docs). | This repository. |
