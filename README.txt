DANGEROUS DELHI DAVE - source archive, Version 18 (pass 10, 14 December 2026)

The game is one HTML page, dist/dangerous-delhi-dave.html. Open it in a browser to play.
Everything else here is what that page is built from, and what checks it.

  build2.py     joins the sources into dist/dangerous-delhi-dave.html (needs Python 3 and Node, for a syntax check)
  src/, src2/   the game's code, as 25 JavaScript files, and the page shell (src2/shell.html)
                The map and the money (pass 10) are three of them, and a good part of main.js:
                    save.js    the save record: one object under one key in the browser, with a version number;
                               how the record of before pass 10 is carried over; which stations are open
                    metro.js   the Metro map: the lines as they are drawn, the stations, the quickest ride
                    screens.js the map, the ride, the tally, the bazaar, the album and the second ending
                Sound (pass 9) is five of them:
                    audio.js   the effects, the three buses (effects, music, place sound), the limiter
                    synth.js   a synthesizer in plain JavaScript: the notation, oscillators, filters, drums
                    songs.js   the five themes, written as notes
                    place.js   the sound marks, the beds of place sound, and which level sounds like what
                    music.js   plays all of that: a worker makes each theme once, the game loops it
                There are no sound files anywhere: every sound is worked out by the page.
  levels/       the eight levels: NN.map.txt is the layout, NN.bg.txt the wall behind it, NN.json everything else
                (name, par, props such as taps and tubs, lessons, waves). src2/levels.js is generated from these by the build.
  tools/        levels.py: export / build / check for the level files
                ledit.py:  small checked edits to a level's map (each edit names what is there now and what goes there)
                bundle.py: makes this archive
                snd.js:    the synthesizer's bench. It needs only Node: it renders themes, beds and marks to WAV files
                           under shots/snd/ and measures them (node tools/snd.js with no arguments lists what it does;
                           "heard" says whether each place's marks stand out of its music)
                sndstat.py: reads those WAV files: levels, spectrograms, the pitch of a voice, a theme drawn as notes
  test2/        the checks. They run the built page in a headless browser (needs Node and Playwright):
                    node test2/harness.js test2/smoke.js test2/water.js test2/fair.js test2/boss.js test2/aim.js test2/flow.js test2/layout.js test2/sound.js test2/reach.js test2/smog.js test2/creatures.js test2/lessons.js test2/runs.js test2/screen.js test2/music.js test2/city.js
                608 checks in 16 sets; all pass on this build. VERBOSE=1 in front prints what each check measured.
                city.js     the map and the money (pass 10): the save record (new, carried over, damaged, from a
                            later version, across a reload); the map's lines and stations against the real ones
                            and the ride between every two; which stations are open; fares, tokens, ghosts and the
                            potli; stars, the TEZ clock, josh, the multipliers, extra lives; the tally and its
                            plan; AARAAM SE at a boss; the bazaar and what each thing does; postcards, the album
                            and the two endings; every new screen worked by taps alone; the scripted player
                            through the whole game by way of the map; and that every new screen fits on a desktop
                            and three phones, with one real press through the page on each. (PHONE_PAGE=<file> in
                            front makes the phone checks open that copy in place of dist/published.html.)
                same.js     not a check: the scripted player on two builds, to see that play has not changed
                                node test2/same.js dist/v17.html dist/dangerous-delhi-dave.html
                            (MODE=0 or MODE=2 in front for AARAAM SE or 1991; DILLIWALA without)
                music.js    sound (pass 9), read as numbers because nobody at this end can listen: every theme's
                            notation adds up and its lead plays the pitches written; themes, beds and marks render the
                            same every time at their own levels and loop without a click; the effects against
                            Version 16's; nothing clips; each of the three levels moves only its own bus; each place's
                            marks stand out of its music; the game asks for the right scene and the right cue.
                sndlab.js   not a check: renders the effects and whole scenes through the limiter to WAV files
                                node test2/sndlab.js fx | fx16 | over | scene <level> [seconds] | tour
                screen.js   the phone screen (pass 8): the size of the HUD, the buttons, what lies under the thumbs at
                            three phone sizes, the plates for doors that do lie under one, the reward toast, the level
                            banner, the pacing of frames and its meter.
                reach.js    plays the real engine to find every place Dave can stand and every move between them, then
                            reports pickups out of reach and dead ends. On its own it prints the full report:
                                node test2/reach.js dist/dangerous-delhi-dave.html [level]
                runner.js   the scripted player that walks whole levels with every enemy alive:
                                node test2/runner.js dist/dangerous-delhi-dave.html [runs] [toughness 0-2] [level]
                runs.js     the check built on it: every level finished, and each par about four times its median time
                bossbot.js  the scripted player for the first boss:
                                node test2/bossbot.js dist/dangerous-delhi-dave.html 30
                look*.js    take the screenshots used on the plan page (look8c.js: the same scenes on two builds;
                            look10.js [page] desk|phone|tall: every screen of pass 10).
  dist/v13.html Version 13, rebuilt from the published page. The aiming check compares against it.
  dist/v15.html Version 15. The phone-screen check compares the desktop HUD against it, pixel for pixel.
  dist/v16.html Version 16. The sound check measures its effects beside this build's.
  dist/v17.html Version 17. test2/same.js plays it beside this build.
  review2/      the builder and data for the review-and-plan page (its pictures and sound clips are on the published
                page, not here; sound9.py makes the clips and charts again from this archive)
  review-old/   the stylesheet and script that page reuses from the first review

To change a level: edit levels/NN.map.txt or NN.json (or use tools/ledit.py), then run  python3 build2.py  and the checks.
A level whose shape changes needs reach.js and runs.js looked at: the second will say if the par no longer fits.
A door, tub or tap near either end of a level is checked by screen.js: nothing Dave stands at may lie under a thumb.
A door that lies under the pad or a button from somewhere else (another floor, off to one side) needs no care in the
level: the renderer puts a small plate by that control (R.doorMarksFor in src2/render.js).

The map (src2/metro.js) is a diagram of the real Delhi Metro. A new level needs its station there: a name in NAMES,
its level in STOP, a point on the line it is on in PATHS (with about how many stops it is from the station before
it), and a place for its name in LABEL. test2/city.js then checks that every stretch still runs level, upright or
at 45 degrees, that no name is written across a line or a station, and that there is a ride to it from everywhere.
Its postcard is the '@' in its map, and its words are in R.CARDS (src2/screens.js): four lines of 40 letters.
The house scores (DEFAULTS in src2/save.js) are what the scripted player has after one station, two, and so on,
at x1. A new stage adds to every run's score, so they want measuring again: play the game through the map with
the scripted player, as the journey in test2/city.js does, and read its score after each station. The house's
rows are never kept in a saved record, so a change to them reaches every table.
What the record keeps is listed at the top of src2/save.js. A new field needs a default in S.fresh and a line in
S.tidy; a change to what an old field means needs S.VERSION raised and the old form carried over, as S.migrate
does for the record of before pass 10.

To change a theme: edit its notes in src2/songs.js (the notation is explained at the top of src2/synth.js), run
python3 build2.py, then  node tools/snd.js music <theme>  to hear it as a WAV file and  node test2/harness.js
test2/music.js  to check it. A bar that is a step short or long is refused when the theme is compiled.
To change how loud something is: an effect's lift is in AU.TRIM (src2/audio.js), a mark's level in its entry in
src2/place.js, a place's marks and their levels in the table at the foot of that file, the three buses in AU.MIX.
Measure an effect half a second into a rendering, never at its start (test2/sndlab.js does): the browser's limiter
comes up to its gain over the first hundredths of a second of a context's life, and a burst sounded there reads low.
