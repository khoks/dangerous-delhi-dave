# Input requirements

What Rahul asked for, in Rahul's own words, in the order it was asked, taken from the original chat
(exported as *Dangerous Delhi Dave Game Claude Chat THread.docx*). Spelling is left as typed. Each request is
followed by what it led to. The short replies ("Go", "Next") that started each pass are listed together at
the end.

## 1. The first ask (start of the chat, about 20 November 2026)

> Lets create a game which is like Dangerous dave the old dos game , but this time its set in delhi urban and
> suburban area, and use the person from the attached photo instead of dave. the stages or levels of the game
> and its story line should be based on delhi urban and suburban setting. Look at the oroginal dangerous dave
> dos game videos and screenshots on the internet and learn how it works and progresses and its mechanics and
> dynamics and controls and actions and movements and quality, our dangerous delhi dave game should adopt all
> of that. The game should be in html . Build the game with at least one stage/level in one go, i.e., that
> should be its first deliverable mulestone before you build its iterative versions further to complete the
> whole game. Do your full reaearch first and finish the creative work first. Plan the whole thing out, keep
> tracks of work. Keep working on the game till its done.

Led to: the story (Kulhad Ki Khoj), ten planned Delhi levels, and a playable Level 1 on the 1990 game's rules.
The exact date is a guess; the export carries no dates before 24 November.

## 2. The switch to the 1991 game

> I dont see a weapon in hand of the player, and the jumps are too monotonous or robotic they dont feel gamey,
> and the fire and jet buttons dont do anything yet, and add more resolution to the game since the player is
> hardly figurable , and there are no enemies or other things. And please pardon my mistake i originally meant
> dangerous dave 2 which is 1991 dos game.

Led to: a rebuild on *Haunted Mansion* rules: the pichkari in hand (8 shots, aimed, reloads), gamey jumps,
640×360 with 32-pixel tiles, enemies from the first room, no jetpack. Then all 8 levels and 2 bosses.

## 3. Native app or web?

> Would the game dynamics and animation would have been better if we would have created it in android apk app
> format and not just a js css html based game?

Led to: an answer, mostly no (see [decisions](decisions.md)), and an offer of an animation and hit-feedback pass.

## 4. More quality, more engagement

> Yes to more animation, hit feedback and enemy deaths. Lets comu up with more such ways to make the game more
> interesting and high quality and engaging. Better background art and structural textures and objects could
> also be something to consider.

Led to: three passes in one go: feel (poses, hit freeze, shake, cures, combos), world (depth, light, sky,
props, checkpoints) and engagement (the end-of-level tally).

## 5. The first playtest (24 November 2026)

> I am attaching a video, take various screenshots from it at 2 second intervals and analyze them one by one
> (skip a screenshot if duplicate or not dofference from already analyzed ones) and fogure out what can be
> improved in each aspect. Do deep analysis and cataloging of the improvement items.

Led to: the *Delhi Dave Playtest Review* page: 35 frames analysed, 83 items in 14 aspects, five passes
(make the pichkari work, ambushes, fit the phone, a fair first level, art).

## 6. The second playtest and the Delhi expansion (12 December 2026)

> I'm not sure if there was any audio. I'm attaching another video which I just played, which I just recorded
> by playing the latest game after you had made all the passes recently. Again, follow the same methodology,
> same approach of analyzing the video, taking snapshots and figuring out where all the improvements have to
> be made then. And also be more creative, include more deli, relevant things and levels and themes and courts
> and objects and events into the game like the rickshaw and the auto rickshaw and like the party. And like the
> one of the del like the Delhi University colleges like the ring roads of Delhi and the bus system of the
> deli. All of these could be their separate levels or teams or sections within the levels or objects within
> the levels. So be more relevant to Delhi and look at the graphics of the recording which I just shared with
> you in the mechanics and the engaging and the game game mechanics in the game engine and the scoring and the
> penalties and the incentives and figure out what all needs to be done. Create a plan and then we will start
> making changes accordingly. I'm attaching the video in three segments since there was a single file upload
> size limit. You can also thibk of the delhi metro and its staions and shops and entey and crowds and its
> different grand metro station designs and its tickets tokens as a level. INA haat can be a level. Sarojini
> nagar market can be a level. Figure dofferent delhi sounds and music as well

Led to: the *Delhi Dave playtest two* page: 75 items to improve, five new stages, rides, scoring, sound, and
passes 6 to 20. This is the source of [plan](plan.md), [todo](todo.md) and [analysis](analysis.md).
(The chat is voice-typed here: "deli" is Delhi, "courts" is most likely "quirks" or "quarters", and "teams"
is most likely "themes". These readings are guesses.)

## 7. The four answers

Asked: fixes first or Delhi first; what "the party" means; real or invented names; the bigger picture.

> The fixes should come first
>
> Barat on the road
>
> Real
>
> No

See [decisions](decisions.md).

## 8. "Go" and "Next"

Each of these started one pass: "Go" (pass 1, the pichkari), then "Next" for the ambushes (2), the phone
layout (3), the fair first level (4), the art pass (5), and after the second review passes 7, 8, 9 and 10.
Pass 6 started from the four answers.

## The ask that started this repository (14 December 2026)

> I have created a dangerous Delhi dave game in one of the chat threads of this claude desktop app. I want you
> to import it here so that its proper codebase can be created including assets code scripts todos plan vision
> requirements critical-prompts decisions analysis tests etc. Then I want you to create a github repo for it in
> my git account and set it up for build and tests and execution and it shall also have github pages for its
> marketing its banner its flyer its todo decisions vision analysis input requirements etc.

Answered on 14 December: the repository is `khoks/dangerous-delhi-dave`, public, with the portrait kept.
