# Vision

**Dangerous Delhi Dave** is a side-scrolling platform game in one HTML page, played in a browser on a phone or a
desktop. It takes the rules and the feel of *Dangerous Dave in the Haunted Mansion* (1991, DOS) and sets them in
Delhi: its old city, its markets, its monuments, its Metro, its smog and its sound.

## The pitch

Diwali week, AQI 999. The Smog Rakshas has turned Dilliwalas into smog zombies. Dave, home for the holidays,
picks up an old Holi pichkari (a pump water gun) and goes house to house, market to market, Metro station to
Metro station, squirting the smog out of people and back into ordinary uncles and aunties who wonder what just
happened. He collects Golden Kulhads, rides the Metro between stages, and ends at India Gate against the Smog
Rakshas himself.

## What it should feel like

- **Tight and fair.** Momentum running, hold-to-jump-higher, coyote time and jump buffering. Enemies warn
  before they strike, and nothing kills from off screen. When Dave dies, one line says what did it.
- **Unmistakably Delhi.** Real places with their real names (Chandni Chowk, Connaught Place, Agrasen ki Baoli,
  Lodhi Garden, Dwarka, Malcha Mahal, Ghazipur, India Gate, and next Rajiv Chowk, Sarojini Nagar, Dilli Haat,
  the Ring Road, North Campus). Hindi and English on the boards, chai stalls as checkpoints, a baraat on the
  Ring Road, the Metro map as the hub, autos, rickshaws and DTC buses.
- **Funny, not grim.** Squirted zombies say "KYA HUA THA?" and wander off. Josh builds as you chain pickups.
- **Made for the phone first.** Played sideways in the Claude app, with see-through thumb controls that never
  cover what Dave stands at, and a HUD readable at a glance.
- **All of it in one file.** No images, no sound files, no libraries: every picture is drawn and every sound
  is synthesised by the page. The hero is a pixel portrait made from Rahul's photo.

## What it is not

- Not a remake of the original: no characters, art, levels or music from it. It borrows the genre and its
  mechanics (doors between rooms, a shotgun-style weapon that reloads, one-hit-or-few-hit deaths, a trophy per
  level), not its content.
- Not a native app. The question was asked and answered (see [decisions](decisions.md)): the feel comes from
  the physics numbers and the art, not the platform. A wrapped Android build stays an option for later.
- Not a bigger picture with a status bar at the bottom: Rahul said no.

## Where it is going

The game is at Version 18 after ten passes. The [plan](plan.md) runs to pass 19: engine work for things that
move and crowds (pass 11), five new Delhi stages one a pass (12 to 16), then repainting Levels 2 to 8 to the
standard of Level 1 (17 to 19). Long-term ideas from the plan, not yet scheduled: special days (smog day,
monsoon, Holi, Diwali night, power cut), rides between stations, and a save that follows Rahul between devices.
