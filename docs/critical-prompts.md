# Critical prompts

The prompts that changed the direction of the game, why each mattered, and a reusable version for the next
round of work. Rahul's full words are in [input requirements](input-requirements.md).

## 1. Research first, milestone first, keep going

*"Do your full research first and finish the creative work first. Plan the whole thing out, keep tracks of
work. Build the game with at least one stage/level in one go … Keep working on the game till its done."*

**Why it mattered.** It set the working method that every pass since has followed: research and a written plan
before code, a playable build at the end of each step, and a record of what was done.

## 2. Name the exact reference

*"please pardon my mistake i originally meant dangerous dave 2 which is 1991 dos game."*

**Why it mattered.** The first Level 1 was built on the wrong game's rules (jetpack, flip-screen, one bullet).
Naming the right game rebuilt everything: weapon in hand, doors and floors, enemies with health.
**Lesson:** name the reference game, version and year in the first prompt.

## 3. Say what feels wrong, concretely

*"I dont see a weapon in hand … the jumps are too monotonous or robotic … the fire and jet buttons dont do
anything yet … the player is hardly figurable … there are no enemies."*

**Why it mattered.** Five concrete complaints became five concrete fixes in one pass. Concrete beats general.

## 4. Analyse a real playtest, frame by frame

*"take various screenshots from it at 2 second intervals and analyze them one by one (skip a screenshot if
duplicate …) and figure out what can be improved in each aspect. Do deep analysis and cataloging."*

**Why it mattered.** This is the most productive prompt in the chat. The first recording showed that the
pichkari could not hit half of Level 1's enemies, a fault every automated check had missed because none fired
at an enemy. The second showed that water, not enemies, decided the boss fight. Every pass since is driven by
the catalog this method produced ([todo](todo.md)).

**Reusable prompt:**

> I'm attaching a recording of me playing the latest build (Version N). Take a frame every 2 seconds, skip
> near-duplicates, take close-ups around every death, and analyse each frame. Catalogue every improvement by
> aspect with priority, effort, the frame that shows it, the problem and the change. Mark what earlier passes
> fixed, and update the plan.

## 5. Make it more Delhi

*"be more creative, include more Delhi relevant things and levels and themes … the rickshaw and the auto
rickshaw … the party … Delhi University colleges … the ring roads … the bus system … the Delhi metro and its
stations and shops and entry and crowds … INA haat … Sarojini nagar market … different Delhi sounds and music"*

**Why it mattered.** It turned a reskinned platformer into a game about the city: five new stages, rides
between stations, the Metro map as the hub, place sound and Delhi sound marks.

## 6. Answer the few questions that block the plan

*"The fixes should come first / Barat on the road / Real / No"*

**Why it mattered.** Four words settled the order of work, the Ring Road stage, the naming rule and the screen
layout for every pass that followed ([decisions](decisions.md)).

## 7. "Next"

**Why it mattered.** Each pass ends by naming the next one; one word starts it. It keeps passes small, each
published and checked, and lets Rahul redirect at any point.

## Prompts to use next

- **Start pass 11:** "Next" (moving platforms, belts, crowds, the self-scrolling camera, the first ride).
- **Playtest Version 18:** the reusable prompt under 4, with FRAME METER switched on in the pause menu and a
  recording of over two minutes, ideally covering Levels 5 to 8, which have never been played by a person.
- **Names for a new stage:** "List the real names you plan for <stage> so I can strike any" (DEL-5).
