# -*- coding: utf-8 -*-
# Second playtest (recording of 12 December 2026): the run, the close-ups and the annotated frames.
# Pin positions are percentages of the full phone screen as recorded; the builder converts them for cropped pictures.

TOTAL = 413.7   # seconds of recording

KPIS = [
    ('Levels cleared', '3 of 8', '4:26 on the game clock, then Game Over at the first boss'),
    ('Boss health at Game Over', '2 of 24', 'two squirts short, with one drop in the tank'),
    ('Lives lost', '6', 'one in Connaught Place, one in the baoli, four at the boss'),
    ('Tank red or empty at the boss', '41%', '19 of 46 sampled frames. Level 1: 5%'),
    ('Picture scale on the phone', '3&times;', 'pass 3 was built for 4&times;. The app&rsquo;s title bar takes a fifth of the height'),
    ('Sound', '482 effects', 'short and quiet, with no music and no place sound'),
]

# (kind, start, end, wide label, narrow label, tip)
SEGS = [
    ('idle', 0, 10, '', '', 'Title and HOW TOUGH?, 0:00 to 0:10. He chose PLAY, then DILLIWALA: two hits a life'),
    ('life', 10, 136, 'Level 1 &middot; 2:01', '1', 'Level 1, Purani Haveli, 0:10 to 2:16. No deaths. 31 of 40 goods, 5 of 6 cured, kulhad not found'),
    ('idle', 136, 145, '', '', 'Tally, 2:16 to 2:25'),
    ('life', 145, 240, 'Level 2 &middot; 1:31', '2', 'Level 2, Connaught Place, 2:25 to 4:00. One death, to the smog cloud in Palika Bazaar'),
    ('idle', 240, 250, '', '', 'Tally, 4:00 to 4:10'),
    ('life', 250, 309, 'Level 3 &middot; 0:54', '3', 'Level 3, Agrasen ki Baoli, 4:10 to 5:09. One death: a bat, then the black water. Everything found'),
    ('idle', 309, 316, '', '', 'Tally, 5:09 to 5:16'),
    ('life', 316, 406.5, 'Boss &middot; 1:30', '4', 'Level 4, Lodhi Garden, 5:16 to 6:46. Four deaths. Boss left with 2 of 24 health'),
    ('idle', 406.5, 413.7, '', '', 'Game Over, 6:46 to 6:54. Score 41,330'),
]
DEATHS = [(209, 'Death 1 at 3:29: smog cloud, with one heart left'), (288, 'Death 2 at 4:48: knocked into the black water by a bat'),
          (356, 'Death 3 at 5:56: dengue spit'), (382.6, 'Death 4 at 6:22: dengue spit'),
          (388.8, 'Death 5 at 6:28: boss dive, four seconds into the new life'), (406.4, 'Death 6 at 6:46: touched the boss. Game Over')]
# spans of consecutive samples with the tank at two drops or fewer
DRY = [(41, 47), (162, 174), (200, 208), (264, 268), (274, 276), (334, 344), (354, 358), (364, 380), (400, 407)]
EXTRA = [(225, 'EXTRA DAVE! at 3:45 (20,000 points)'), (328, 'A second extra life at 5:28 (40,000 points). No message was shown')]

LEVELS = [
    # level, time, par, goods, cured, kulhad, deaths, bonus, note
    ('1 &middot; Purani Haveli, Chandni Chowk', '2:01', '2:00', '31 / 40', '5 / 6', 'not found', '0', '+1,500', 'One second over par, so no TEZ bonus'),
    ('2 &middot; Connaught Place', '1:31', '2:40', '38 / 42', '4 / 5', 'found', '1', '+690', 'Smog cloud in Palika Bazaar'),
    ('3 &middot; Agrasen ki Baoli', '0:54', '2:20', '25 / 25', '3 / 3', 'found', '1', '+2,860', 'A bat, then the black water'),
    ('4 &middot; Lodhi Garden: Machhar Maharaj', '1:30', '1:50', '&ndash;', '&ndash;', 'found', '4', '&ndash;', 'Game Over with the boss at 2 of 24'),
]

# boss health read from the bar in each sample (15 px of bar per point), and the tank state read by eye
BOSS = [(330.9, 22), (332.9, 22), (334.9, 21), (336.9, 20), (338.9, 17), (340.9, 17), (342.9, 17), (344.9, 17), (346.9, 17), (348.9, 16), (350.9, 15), (352.9, 14),
        (354.9, 10), (356.9, 10), (358.9, 10), (360.9, 10), (362.9, 9), (364.9, 8), (366.9, 6), (368.9, 6), (370.9, 6), (372.9, 6), (374.9, 6), (376.9, 6), (378.9, 6),
        (380.9, 6), (382.9, 6), (384.9, 6), (386.9, 5), (388.9, 5), (390.9, 5), (392.9, 5), (394.9, 5), (396.9, 5), (398.9, 4), (400.9, 2), (402.9, 2), (404.9, 2), (406.9, 2)]
BOSS_DRY = [(334, 344), (354, 358), (364, 380), (400, 407)]
BOSS_DEATHS = [(356.0, '3'), (382.6, '4'), (388.8, '5'), (406.4, '6')]
TANK_SHARE = [('Level 1', 3, 63), ('Level 2', 10, 48), ('Level 3', 3, 30), ('Level 4: boss', 19, 46)]

STRIPS = [
    dict(id='tank', title='Three drops into a trunk', when='0:37 to 0:44, one frame a second',
         alt='Eight frames: Dave squirts along and then down at an iron-bound trunk in the haveli hall, then stands on it',
         text='Frames 1 to 4: &lsquo;STAND STILL AND THE TANK REFILLS&rsquo; is on screen and the gauge shows five, then four drops. Frame 5: a level shot to the left passes over the sandook and splashes by door 1. Frame 6: he pushes the pad down and squirts the sandook at his feet. Two red drops are left. Frame 8: he is standing on it while the tank refills. An earlier lesson said that matkas and crates hold loot, and the sandook looks like the best chest in the room.',
         refs=['LSN-3', 'TNK-3']),
    dict(id='roof', title='Off the roof', when='1:57 to 2:01, two frames a second',
         alt='Eight frames: Dave walks to the west corner of the haveli roof, jumps the corner pillar and lands in the lane',
         text='Frames 1 to 4: he walks to the west end of the roof and stops at the corner pillar. Frame 5: JUMP. Frame 6: he clears it. Frame 7: falling past the first floor. Frame 8: on the street by the steel stall, unhurt. Nothing is down there. Getting back to the roof took 13 seconds, and the level ended one second over par.',
         refs=['LVL-2', 'LVL-5', 'SCO-5']),
    dict(id='smog', title='Smog in the way', when='3:24 to 3:29, every 0.6 s',
         alt='Eight frames in Palika Bazaar: Dave keeps away from a smog cloud, stands still to refill, then steps toward it',
         text='Frame 1: tank empty, the smog cloud one stall behind him, a ghost and its mirror ahead. Frames 2 to 5: he hops between awnings to stay clear and picks up a gift box. Frames 6 and 7: he stands still, as taught, and the tank comes back to three drops while the cloud closes in. Frame 8: he steps toward it; the way out of the hall is on that side. The next sample is the death. The cloud has 999 health and a squirt moves it 10 pixels, which it makes up in a third of a second.',
         refs=['FAIR-1', 'FAIR-2', 'TNK-1']),
    dict(id='bat', title='One bat, one life', when='4:43 to 4:47, every 0.6 s',
         alt='Eight frames in the stepwell: Dave jumps to a ledge over dark water, a bat hits him in mid-air and he lands in the water',
         text='Frame 1: leaving the piao with a full tank and both hearts. Frame 3: on the first ledge; the bat is the dark mark above his head. Frames 4 and 5: it circles at head height, dark purple on dark brick. Frame 6: he jumps for the next ledge. Frame 7: hit in mid-air; one heart gone and he is thrown sideways. Frame 8: in the black water. The hit protects him for 1.7 seconds. When that ends he is still in the water with one heart, and the water takes it.',
         refs=['FAIR-3', 'FAIR-4', 'ART-4']),
    dict(id='respawn', title='A four-second life', when='6:22 to 6:29, every 0.9 s',
         alt='Eight frames at the tomb door: Dave is killed by spit, reappears at the water stand, is hit again and the boss dives onto him',
         text='Frame 1: spit about to land on a Dave with one heart. Frame 2: fourth death. Frame 4, 6:25.0: the new life appears at the piao with two hearts. Frames 5 and 6: he walks in, clears two small mosquitoes and lands a shot on the boss. Frame 7, 6:27.7: a heart is gone. Frame 8: the boss dives into the piao. He is dead in the next sample, 6:28.9, about four seconds after reappearing. A new life is protected for 2.5 seconds and a hit for 1.7; the boss used the first moment after each.',
         refs=['BOSS-2', 'BOSS-3', 'BOSS-7']),
    dict(id='last', title='Two squirts short', when='6:40 to 6:47, one frame a second',
         alt='Eight frames of the end of the boss fight: a hit, the boss dives onto Dave and sticks in the floor beside him, Dave fires late, then jumps at the boss',
         text='Frame 1: a hit; boss at 4. Frame 2, 6:40.9: the boss dives onto him; one heart left. Frame 3, 6:41.9: the boss is down on the floor at arm&rsquo;s length with 2 health, and Dave has 2 drops. Frame 4, 6:42.9: he fires, but the boss has lifted and the jet passes under it. Frames 5 to 7: one drop left; he runs to the exit ledge and jumps at the boss. Frame 8: sixth death, Game Over. Below half health the boss stays stuck for 0.83 seconds, down from 1.17, and the dive that puts him there had just knocked Dave over.',
         refs=['BOSS-1', 'TNK-6', 'BOSS-5']),
]

def N(n, x, y, text, refs=(), works=False): return dict(n=n, x=x, y=y, text=text, refs=list(refs), works=works)
def W(text, n=None, x=0, y=0): return dict(n=n, x=x, y=y, text=text, refs=[], works=True)
def T(text, refs=()): return dict(n=None, x=0, y=0, text=text, refs=list(refs), works=False)

FRAME_GROUPS = [
    ('Level 1: Purani Haveli, Chandni Chowk', 'Repainted in pass 5. Finished without a death.'),
    ('Level 2: Connaught Place and Palika Bazaar', 'First meeting with the smog cloud, the ghost and its mirror.'),
    ('Level 3: Agrasen ki Baoli', 'Fifty-four seconds, everything found, one death.'),
    ('Level 4: Lodhi Garden, Machhar Maharaj', 'Ninety seconds, four deaths, the boss left with 2 of 24.'),
]

FRAMES = [
  # ---------------- Level 1 ----------------
  dict(g='g006', t='0:10', group=0, title='Level 1 opens', alt='The whole phone screen: the Claude app title bar, then the game showing the Chandni Chowk lane with the level banner', notes=[
      N(1, 30, 10, 'The Claude app&rsquo;s title bar takes the top fifth of the screen. The game gets about 2,600 by 1,070 of the phone&rsquo;s 2,992 by 1,344 pixels, and draws at 3 screen pixels per game pixel.', ['SCR-1']),
      N(2, 13, 22, 'The labels LEVEL and PICHKARI come out about 1 mm high on the phone, the hearts 1.1 mm and the drops 1.5 mm. Only the score, at 2 mm, is easy to read.', ['SCR-3']),
      N(3, 51, 86, 'Everything below the lane is footing: over 40% of the picture, under the thumbs.', ['SCR-2']),
      N(4, 51, 44, 'The banner holds the middle while the first zombie is already walking.', ['SCR-7']),
      W('The repainted lane reads clearly even at this size: three shop boards, the cow, the stalls.')]),
  dict(g='g011', t='0:20', group=0, title='The lesson is behind him', alt='Dave at door 1 with the ENTER plate; a caption about jumping onto the stall is still on screen', notes=[
      N(1, 51, 93, 'The stall lesson is still up. He passed the stall two seconds ago.', ['LSN-1']),
      W('The plate over the door and the yellow ENTER button. He used them at every door in the recording.', 2, 80, 69)]),
  dict(g='g013', t='0:24', group=0, title='Inside, and the gate line is still up', alt='Dave inside the haveli hall at door 1; the caption says the gate is shut', notes=[
      N(1, 51, 96, '&lsquo;THE GATE IS SHUT. TAP ENTER AT DOOR 1&rsquo; stays for four seconds whether or not he has gone in. He is inside.', ['LSN-1']),
      N(2, 66, 61, 'The sandook he will soon take for a loot chest.', ['LSN-3'])]),
  dict(g='g021', t='0:40', group=0, title='Aiming at the trunk', alt='Dave beside an iron-bound trunk, pichkari pointed down at it, three drops left', notes=[
      N(1, 58.5, 62, 'He turns the pichkari on the sandook. An earlier lesson said that matkas and crates hold loot, and this looks like a chest. It is furniture: solid, with nothing inside.', ['LSN-3']),
      N(2, 79, 22, 'Three drops left.', ['TNK-3'])]),
  dict(g='g022', t='0:42', group=0, title='Two red drops', alt='Dave walking away from the trunk with two red drops in the gauge', notes=[
      N(1, 79.5, 22, 'Down to two. The rest went into wood. A squirt at something water cannot change should cost nothing.', ['TNK-3']),
      T('He climbs on the sandook next and waits there for the refill.')]),
  dict(g='g060', t='1:58', group=0, title='At the roof&rsquo;s west corner', alt='Dave on the haveli roof at its west corner, with the Old Delhi skyline beyond', notes=[
      N(1, 64, 37, 'The corner pillar is one jump high. Beyond it is a two-floor drop to the lane.', ['LVL-2']),
      W('The roof at night: domes, kites, the water tank. Worth the climb.', 2, 22, 55)]),
  dict(g='g061', t='2:01', group=0, title='Back on the street', alt='Dave in the lane at door 1 again; the gate caption has returned', notes=[
      N(1, 60, 59, 'He jumped and landed unhurt. Nothing is down here, and the way back is door 1, door 3 and two flights of stairs: 13 seconds.', ['LVL-2']),
      N(2, 51, 96, 'The gate lesson again, though he used door 1 at 0:22.', ['LSN-2'])]),
  dict(g='g068', t='2:15', group=0, title='Exit, one second over par', alt='Dave at the EXIT door on the roof; a zombie walks on the floor below', notes=[
      W('EXIT plate and button.', 1, 80, 69),
      N(2, 44, 75, 'A zombie left uncured one floor down. The tally will say 5/6 and not where.', ['LVL-4', 'SCO-6']),
      T('Level time 2:01 against a par of 2:00. Nothing on screen had told him a par existed.', ['SCO-5', 'LVL-5'])]),
  dict(g='g070', t='2:19', group=0, title='The tally', alt='The Delhi Metro tally screen for Level 1 with the header BLUE LINE', notes=[
      N(1, 75, 24, 'Chandni Chowk to Rajiv Chowk is the Yellow Line. The header shows the next level&rsquo;s line instead.', ['DEL-2']),
      N(2, 40, 57.5, '&lsquo;NAHI MILA&rsquo;, 31/40, 5/6: what was missed, with no word on where and no reason to go back for it.', ['LVL-4', 'SCO-2', 'LVL-3']),
      N(3, 51, 93, 'The next station&rsquo;s name is the smallest type on the screen.', ['ART-6']),
      N(4, 68, 78, 'Ten seconds of watching Dave jog. This could be a short ride he plays.', ['FLOW-3'])]),
  # ---------------- Level 2 ----------------
  dict(g='g073', t='2:25', group=1, title='Connaught Place', alt='Level 2 start: a white colonnade covered in small identical shop-window tiles', notes=[
      N(1, 27, 55, 'One shop-window tile and one chart tile, repeated across every wall. More than twenty are in this frame.', ['ART-2', 'ART-1']),
      N(2, 51, 86, 'Flat grey footing fills the bottom third again.', ['SCR-2'])]),
  dict(g='g076', t='2:31', group=1, title='CHAI PIYOGE?', alt='A cured shopkeeper in a sari offers chai in a speech bubble', notes=[
      W('A cured shopkeeper offers chai. These lines are the most Delhi thing in the level.', 1, 41, 47),
      N(2, 20, 50, 'The same two tiles on both floors. Nothing says Connaught Place except the white columns.', ['ART-2', 'ART-9'])]),
  dict(g='g084', t='2:47', group=1, title='Smog arrives', alt='A purple smog cloud beside the flag; Dave on white steps squirting at it with two red drops left', notes=[
      N(1, 26, 56, 'The smog cloud has 999 health and a squirt moves it 10 pixels. He squirts it anyway: it looks like any other enemy.', ['FAIR-1', 'ART-7']),
      N(2, 79.5, 22, 'Two drops left.', ['TNK-3']),
      N(3, 86, 78, '&lsquo;RUN!&rsquo; The way on is door 2, which sits under the JUMP button.', ['FAIR-2', 'SCR-5'])]),
  dict(g='g086', t='2:51', group=1, title='KHAALI', alt='The gauge reads KHAALI; Dave faces the smog cloud on the steps', notes=[
      N(1, 75, 22, 'Empty for the second sample running. All of it went into the cloud.', ['TNK-3', 'FAIR-1']),
      N(2, 51, 57.5, 'It drifts toward him at half a pixel a tick and never gives up. Delhi itself fights smog with water mist; in the game, water should do something to it too.', ['FAIR-1'])]),
  dict(g='g089', t='2:57', group=1, title='Palika Bazaar', alt='Underground market stalls above a black-and-white checkerboard floor that fills the bottom of the screen', notes=[
      N(1, 51, 86, 'The checkerboard fills the bottom 43% of the picture at full contrast, under both thumbs.', ['ART-3']),
      N(2, 89, 73, 'JUMP and FIRE are thin outlines over it.', ['SCR-4']),
      W('Neon SALE and 50% signs, awnings, cartons: the right idea for Palika.', 3, 60, 33)]),
  dict(g='g098', t='3:15', group=1, title='A clean cure', alt='A long water jet from Dave to a zombie, which flashes white', notes=[
      W('A full-width jet, a white flash, a cure. Hits read well.', 1, 49, 58),
      N(2, 80, 87, 'The pressed FIRE button: a blue disc over black and white squares.', ['SCR-4']),
      N(3, 22, 41, 'The smog cloud is back and following.', ['FAIR-1'])]),
  dict(g='g100', t='3:19', group=1, title='Four threats on one screen', alt='Palika hall with a spider, a ghost, a mirror and the smog cloud all in view', notes=[
      N(1, 35.5, 63, 'The spider dropped out of the ceiling clutter and took a heart.', ['FAIR-7']),
      N(2, 53, 40, 'A ghost from the mirror.', ['FAIR-6']),
      N(3, 61, 33, 'The mirror that keeps making them.', ['FAIR-6']),
      N(4, 15, 46, 'And the smog cloud. All four are in play at once.', ['FAIR-6'])]),
  dict(g='g102', t='3:23', group=1, title='Empty again', alt='KHAALI in the gauge; Dave on an awning with smog behind and a ghost ahead', notes=[
      N(1, 75, 22, 'Second empty tank of the level.', ['TNK-1']),
      N(2, 44, 59, 'Smog one stall behind.', ['FAIR-1']),
      N(3, 59, 46, 'COMBO &times;2. No combo in the recording goes higher.', ['SCO-3'])]),
  dict(g='g104', t='3:27', group=1, title='Standing still to refill', alt='Dave standing still with a refill bar over his head; smog and a ghost to the right', notes=[
      N(1, 63, 57, 'He does what the game taught: stand still and the tank fills. Two drops are back.', ['TNK-1']),
      N(2, 82, 44, 'The cloud is two tiles away and closing. The stairs out are behind it.', ['FAIR-2'])]),
  dict(g='g105', t='3:29', group=1, title='First death', alt='Dave thrown into the air above the smog cloud; both hearts empty', notes=[
      N(1, 48.5, 46, 'He tried to get past and touched the cloud with one heart left.', ['FAIR-2']),
      N(2, 51, 95, 'The hint says to run from it. It does not say where to.', ['FAIR-1', 'FAIR-2'])]),
  dict(g='g124', t='4:07', group=1, title='Level 2 tally', alt='Level 2 tally: goods 38 of 42, cured 4 of 5, kulhad found, time 1:31, deaths 1', notes=[
      N(1, 45, 62.6, 'Par is 2:40. He beat it by 69 seconds with a death on the way. Level 1&rsquo;s par he missed by one second.', ['LVL-5']),
      N(2, 51, 75.6, 'A bonus of 690 on a score of 20,930.', ['SCO-5']),
      W('The kulhad he found rides along on the platform.', 3, 21.5, 75.5)]),
  # ---------------- Level 3 ----------------
  dict(g='g126', t='4:11', group=2, title='Level 3, and the volume panel', alt='The whole phone screen at the start of Level 3 with the Android volume panel open at the right edge', notes=[
      N(1, 96, 55, 'The phone&rsquo;s volume panel is open. The recording carries the game&rsquo;s sound whatever the volume: 482 effects and no music.', ['AUD-1', 'AUD-2']),
      N(2, 14, 52, 'Dave is already firing under the banner.', ['SCR-7'])]),
  dict(g='g131', t='4:21', group=2, title='SHUKRIYA DAVE!', alt='A cured man thanks Dave on the stepwell stairs; a bat is a small dark shape above', notes=[
      W('Another good line.', 1, 49.5, 60),
      N(2, 36, 42, 'A bat: a few dark pixels on dark brick.', ['FAIR-4']),
      N(3, 25, 75, 'Steps, walls and floor are one brick texture.', ['ART-4'])]),
  dict(g='g143', t='4:45', group=2, title='On a ledge over the water', alt='Dave on a small ledge above dark water with a bat just above him', notes=[
      N(1, 45.5, 43, 'The bat that is about to swoop.', ['FAIR-4']),
      N(2, 41, 58, 'Both hearts, a full tank, a one-tile ledge.', ['FAIR-3']),
      N(3, 62, 90, 'The black water: a dark green panel with a thin line on top. It could be a wall.', ['ART-4'])]),
  dict(g='g144', t='4:47', group=2, title='Knocked in', alt='Dave standing in the dark water; the caption says a bat swooped', notes=[
      N(1, 38, 59, 'The bat&rsquo;s hit threw him sideways off the ledge. He is in the water, protected for 1.7 seconds by the hit he just took.', ['FAIR-3']),
      N(2, 28.5, 22, 'One heart left. When the protection ends, the water takes it.', ['FAIR-3'])]),
  dict(g='g145', t='4:49', group=2, title='Second death', alt='The pichkari floats on the water; both hearts are empty', notes=[
      N(1, 52, 65, 'One bat touch cost both hearts. With a spare heart the game puts Dave back on the last ledge. The bat had just taken the spare.', ['FAIR-3'])]),
  dict(g='g157', t='5:13', group=2, title='A perfect Level 3', alt='Level 3 tally with bonuses for all goods, all cured and time, total 2,860', notes=[
      W('Everything found, everyone cured, kulhad, fast: +2,860. The tally can reward.', 1, 62, 47),
      N(2, 40, 62.6, 'The whole level took 54 seconds.', ['LVL-1']),
      N(3, 74, 24, 'Barakhamba Road to Jor Bagh means a change at Rajiv Chowk. The strip shows one line.', ['DEL-2'])]),
  # ---------------- Level 4 ----------------
  dict(g='g165', t='5:29', group=3, title='Machhar Maharaj', alt='The mosquito boss with a crown appears inside a grey tomb hall', notes=[
      W('The boss reads at once: crown, stripes, wings.', 1, 69, 50),
      N(2, 43, 36, 'The tomb is a flat grey wall with three grilles.', ['ART-5']),
      N(3, 13, 22, 'The score has just passed 40,000. A second extra life was added without a word, because the boss&rsquo;s name has the message slot.', ['SCR-6'])]),
  dict(g='g170', t='5:39', group=3, title='First empty tank of the fight', alt='KHAALI in the gauge ten seconds into the fight; a green spit ball in the air', notes=[
      N(1, 75, 22, 'Empty ten seconds after the boss appeared. Seven hits have landed.', ['TNK-6']),
      N(2, 51, 49, 'The spit: a green ball 6 game pixels across, about 1 mm on the phone.', ['BOSS-4']),
      N(3, 66, 71.5, 'The piao stands at the tomb door. It filled the tank once, on becoming the checkpoint, and there is no other water here.', ['BOSS-6'])]),
  dict(g='g172', t='5:43', group=3, title='STOP TO REFILL', alt='The words STOP TO REFILL over Dave in mid-jump with the boss hovering', notes=[
      N(1, 37.5, 50, 'The advice is to stop. The boss aims each spit at the spot where Dave is standing.', ['TNK-1', 'TNK-2'])]),
  dict(g='g175', t='5:49', group=3, title='An aimed shot', alt='A water jet bends up from Dave to the boss in flight', notes=[
      W('Aiming up on the move works: the jet reaches the boss in flight. Pass 1 is holding up under pressure.', 1, 54, 56)]),
  dict(g='g178', t='5:55', group=3, title='Soaked while stuck', alt='The boss bar has dropped below half and turned red; two red drops in the gauge', notes=[
      N(1, 44, 29, 'The bar fell from 14 to 10 in two seconds: he caught the boss stuck in the floor, as the level banner told him to.', ['BOSS-1']),
      N(2, 79.5, 22, 'It took the rest of the tank.', ['TNK-6']),
      N(3, 41, 56, 'The next spit is already on its way to where he stands.', ['BOSS-4'])]),
  dict(g='g179', t='5:57', group=3, title='Third death', alt='The pichkari lies on the floor beside the boss; both hearts empty', notes=[
      N(1, 52, 72, 'Spit, with one heart and two drops left.', ['TNK-1'])]),
  dict(g='g186', t='6:11', group=3, title='Nowhere to stop', alt='Dave on the exit ledge with STOP TO REFILL over him and KHAALI in the gauge', notes=[
      N(1, 75, 22, 'The tank has been empty for five seconds and will be for five more.', ['TNK-1']),
      N(2, 77.5, 75, 'He is on the exit ledge. The exit door is under the FIRE button.', ['SCR-5']),
      N(3, 41, 46, 'Boss at 6 of 24.')]),
  dict(g='g188', t='6:15', group=3, title='Still running, still empty', alt='Dave running left with STOP TO REFILL over his head', notes=[
      N(1, 64, 53, 'Fourth sample in a row with this over a running Dave.', ['TNK-2'])]),
  dict(g='g192', t='6:23', group=3, title='Fourth death', alt='The pichkari falls in the tomb; the boss holds a green spit ball; small mosquitoes at the right', notes=[
      N(1, 68, 72, 'Spit again.', ['BOSS-4']),
      N(2, 89, 57, 'Below half health the boss is angry: a spit every second and two small mosquitoes every seven. Each of them costs a drop.', ['BOSS-7'])]),
  dict(g='g195', t='6:29', group=3, title='Fifth death, at the piao', alt='The boss has dived onto the water stand outside the tomb; both hearts empty', notes=[
      N(1, 59, 57, 'Six seconds after the fourth death. He backed off to the checkpoint and the boss dived into it.', ['BOSS-2', 'BOSS-3'])]),
  dict(g='g200', t='6:39', group=3, title='Last life, landing hits', alt='A jet from Dave hits the boss, which flashes white; the boss bar is nearly empty', notes=[
      W('Another aimed hit. Boss at 4.', 1, 51, 52),
      N(2, 22, 22, 'No heads in the lives display. On the last life the one head blinks, and half the time it is off.', ['SCR-8'])]),
  dict(g='g203', t='6:45', group=3, title='One drop, two needed', alt='Dave jumps up at the boss with one red drop in the gauge and a sliver of boss bar left', notes=[
      N(1, 79.5, 22, 'One drop.', ['TNK-6']),
      N(2, 40, 29, 'Boss at 2 of 24.', ['BOSS-1']),
      N(3, 62.5, 49.5, 'He jumps at it. Touching the boss is the sixth death.')]),
  dict(g='g204', t='6:47', group=3, title='Game Over', alt='GAME OVER, KOI BAAT NAHI, score 41,330, with TRY AGAIN and QUIT', notes=[
      N(1, 51, 65, 'TRY AGAIN starts Level 4 over with the boss back at 24.', ['BOSS-5', 'FLOW-2']),
      N(2, 40, 29, 'The bar still shows the sliver that was left.'),
      W('&lsquo;KOI BAAT NAHI!&rsquo; is the right tone.', 3, 43, 56)]),
]
