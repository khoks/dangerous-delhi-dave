# Dangerous Delhi Dave

[![Build and test](https://github.com/khoks/dangerous-delhi-dave/actions/workflows/ci.yml/badge.svg)](https://github.com/khoks/dangerous-delhi-dave/actions/workflows/ci.yml)
[![Publish site](https://github.com/khoks/dangerous-delhi-dave/actions/workflows/pages.yml/badge.svg)](https://github.com/khoks/dangerous-delhi-dave/actions/workflows/pages.yml)

**[Play it in your browser](https://khoks.github.io/dangerous-delhi-dave/play/)** · [Website](https://khoks.github.io/dangerous-delhi-dave/) · [Docs](https://khoks.github.io/dangerous-delhi-dave/docs/) · [Banner & flyer](https://khoks.github.io/dangerous-delhi-dave/media.html)

![Dangerous Delhi Dave in Kulhad ki Khoj](site/assets/art/banner.png)

A side-scrolling platform game set in Delhi, in one HTML page. Dave, armed with a Holi pichkari, squirts the
smog out of Delhi's zombies from Chandni Chowk to India Gate, riding the Metro between stages. It follows the
rules of the 1991 DOS game *Dangerous Dave in the Haunted Mansion*, with all-new art, levels and sound, every
bit of it drawn and synthesised by the page itself.

**Version 18** (pass 10, 14 December 2026): 8 levels, 2 bosses, the Delhi Metro map as the hub, tokens and a
bazaar, five music themes and Delhi place sound. 608 automated checks pass.

## Play

Build it (below) and open `dist/dangerous-delhi-dave.html` in a browser. On a phone, turn it sideways.

| | Desktop | Phone |
|---|---|---|
| Move | ← → | D-pad |
| Aim | hold ↑ or ↓ | D-pad up / down |
| Jump (hold for higher) | Space or Z | JUMP |
| Squirt | X | FIRE |
| Go through a door | ↑ at the door | ENTER |
| Pause / mute | P / M | pause button |

## Build, test and run

You need Python 3 and Node 22 (or newer).

```sh
npm ci                                   # installs Playwright (pinned)
npx playwright install chromium          # one time: the headless browser the checks use
npm run build                            # joins src/, src2/ and levels/ into dist/dangerous-delhi-dave.html
npm test                                 # all 608 checks in 16 sets, about 3 minutes
npm run test:quick                       # the 10 fast sets (173 checks, about 15 seconds)
npm start                                # builds, then serves the game at http://localhost:8080/dangerous-delhi-dave.html
```

You can also just open `dist/dangerous-delhi-dave.html` in a browser after a build: the page has no other files.

`VERBOSE=1 npm test` prints what each check measured. To run one set: `node test2/harness.js test2/city.js`.

Without npm: `python3 build2.py` builds, and `node test2/harness.js test2/<set>.js` runs a set once
`playwright@1.63.0` is installed.

### Continuous integration

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push to main and every pull request, and again every night
(03:00 IST). It checks that `docs/plan.md`, `todo.md` and `analysis.md` still match `review2/` data, builds the page,
installs Chromium and runs all 608 checks. The built page is kept as a download on each run.

## What is where

| Path | What |
|---|---|
| `build2.py` | Joins the sources into `dist/dangerous-delhi-dave.html` and `dist/published.html` (the page as hosted in Claude) |
| `src/`, `src2/` | The game: 25 JavaScript modules and the page shell. `src/portrait.js` is the hero's portrait. |
| `levels/` | The eight levels as text: `NN.map.txt` layout, `NN.bg.txt` back wall, `NN.json` the rest. `src2/levels.js` is generated from them. |
| `tools/` | Level export/build/check, checked map edits, the sound bench, the archive bundler, the docs generator |
| `test2/` | The checks (Playwright, headless Chromium) and the scripted players |
| `dist/v13.html` … `v17.html` | Earlier builds that some checks compare against |
| `review2/`, `review-old/` | Builder and data for the playtest review and plan pages |
| `docs/` | Vision, requirements, decisions, plan, todo, analysis and more: see [docs/README.md](docs/README.md) |
| `site/`, `tools/make_site.py` | The GitHub Pages site: landing page, flyer and the art drawn from the game by `tools/site_art.js`. `npm run site` builds it into `_site/`; `.github/workflows/pages.yml` publishes it from `main`. |
| `README.txt` | The detailed developer guide that came with the source |

## Docs

[Vision](docs/vision.md) · [Requirements](docs/requirements.md) · [Input requirements](docs/input-requirements.md) ·
[Critical prompts](docs/critical-prompts.md) · [Decisions](docs/decisions.md) · [Plan](docs/plan.md) ·
[To do](docs/todo.md) · [Analysis](docs/analysis.md) · [History](docs/history.md)

**Next:** pass 11, "Things that move, and crowds", then the first new stage, Rajiv Chowk at rush hour.

## About

Made by Rahul with Claude, starting November 2026. The hero's portrait is a pixel image made from Rahul's own
photo. The game borrows the genre and mechanics of *Dangerous Dave in the Haunted Mansion*; it uses none of
that game's art, levels, characters or music.
