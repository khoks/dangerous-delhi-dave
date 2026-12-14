# -*- coding: utf-8 -*-
# The plan: new Delhi stages, rides, objects, days, scoring, sound, order of work, decisions, method and sources.

# ---- stages on the map: key, kind (old / new / opt), name, place, map x, y, label dx, dy, anchor
MAP_STAGES = [
    ('1', 'old', 'Purani Haveli', 'Chandni Chowk', 300, 160, 34, -1, 'start'),
    ('2', 'old', 'Connaught Place', 'Rajiv Chowk', 262, 232, -10, -32, 'end'),
    ('3', 'old', 'Agrasen ki Baoli', 'Barakhamba Road', 296, 246, 40, -14, 'start'),
    ('4', 'old', 'Lodhi Garden', 'Jor Bagh', 274, 326, -16, 4, 'end'),
    ('5', 'old', 'Dwarka', 'DDA Flats', 52, 392, -44, 30, 'start'),
    ('6', 'old', 'Malcha Mahal', 'the Ridge', 152, 296, 16, 4, 'start'),
    ('7', 'old', 'Ghazipur', 'and the Yamuna', 468, 270, 46, 28, 'end'),
    ('8', 'old', 'India Gate', 'Kartavya Path', 314, 286, 16, 2, 'start'),
    ('A', 'new', 'Rush Hour', 'Rajiv Chowk station', 236, 258, -16, 2, 'end'),
    ('B', 'new', 'Sarojini Nagar', 'market', 182, 386, -6, 40, 'end'),
    ('C', 'new', 'Dilli Haat', 'INA', 250, 404, 12, 32, 'start'),
    ('D', 'new', 'Mudrika Run', 'Ring Road', 340, 398, 38, 26, 'start'),
    ('E', 'new', 'North Campus', 'Delhi University', 270, 70, 16, 0, 'start'),
]

STAGE_TABLE = [
    # key, stage, the one new thing to play, status
    ('1', 'Purani Haveli, Chandni Chowk', 'Doors, stairs and the roof', 'Built. Repainted in pass 5; roof secret in pass 7'),
    ('2', 'Connaught Place and Palika Bazaar', 'Smog, ghost and mirror', 'Built. Smog and Palika reworked in pass 7. Needs the repaint'),
    ('A', 'Rajiv Chowk: Rush Hour', 'Crowds, gates and a moving train', 'New'),
    ('3', 'Agrasen ki Baoli', 'Ledges over black water', 'Built. Foam wave added in pass 7. Needs the repaint'),
    ('4', 'Lodhi Garden: Machhar Maharaj', 'First boss', 'Built. Fight rebalanced in pass 6'),
    ('B', 'Sarojini Nagar: Sale! Sale! Sale!', 'Bargaining and soft platforms', 'New'),
    ('C', 'Dilli Haat, INA', 'A new toy at every craft stall; second boss', 'New'),
    ('D', 'Ring Road: Mudrika Run', 'Riding the traffic, and the baraat: the party', 'New'),
    ('E', 'North Campus: Delhi University', 'Rickshaws, the library, fest night; third boss', 'New'),
    ('5', 'Dwarka DDA Flats', 'Not seen in this recording', 'Built'),
    ('6', 'The Ridge: Malcha Mahal', 'Not seen in this recording', 'Built. Retitled, and moved to Dhaula Kuan, in pass 10'),
    ('7', 'Yamuna and Mount Ghazipur', 'Not seen in this recording', 'Built'),
    ('8', 'India Gate: Smog Rakshas', 'Final boss', 'Built'),
]

NEW_STAGES = [
  dict(key='A', name='RAJIV CHOWK: RUSH HOUR', place='Under Connaught Place, where the Yellow and Blue lines cross.',
       asked='You asked for the Metro: stations, shops, entry, crowds, station designs, tickets and tokens.',
       idea='Get from the street to the right train through the evening crowd.',
       new=['<b>Crowds with a current.</b> Commuters stream along set lanes. Walk with them and Dave flies; walk against them and he crawls. An arriving train sends a surge across the platform.',
            '<b>A ticket to get in.</b> One token at the counter or the machine buys a QR ticket for the gate. Jump the gate and a whistle blows: CHALLAN, two tokens.',
            '<b>The security check.</b> The pichkari rides the X-ray belt and comes out eight seconds later. That stretch is crossed unarmed.',
            '<b>Things that carry Dave.</b> Escalators, a travelator, a lift. The long escalator shaft is the level&rsquo;s way down.',
            '<b>Doors that close.</b> The train stands for six seconds. Miss it and wait for the next while smog creeps out of the tunnel.'],
       cast='Office-goers, students, an aunty with shopping bags, a tourist with a map, a guard with a whistle. A pickpocket lifts three tokens and gives them back when squirted. Zombies sleep on the platform seats. The first coach is the women&rsquo;s coach, as on the real Metro since 2010, and Dave is waved back with &lsquo;BHAIYA, LADIES COACH!&rsquo; Concourse shops sell a chai for a heart and a banta for the tank.',
       look='Three station looks in one level, taken from the real network: an escalator shaft as deep as Hauz Khas, 29 metres down; stacked platforms like Kashmere Gate, where the Red, Yellow and Violet lines meet; and an old-city station on the Heritage Line with painted wall panels of our own. Station name boards carry the real names, in a board design of our own.',
       end='The ride: run forward through eight coaches of the moving train, braced against its braking, and reach the front before the smog fills the rear.',
       sound='Station hum, a three-note door chime of our own, the beep of closing doors, wheels in rhythm under a steady synth pulse.',
       needs='Crowds, moving platforms and belts, tokens as money.', size='L'),
  dict(key='B', name='SAROJINI NAGAR: SALE! SALE! SALE!', place='South Delhi&rsquo;s bargain clothes market, with the Pink Line station under it.',
       asked='You asked for Sarojini Nagar market.',
       idea='Shop your way down the lanes, and bargain.',
       new=['<b>Bargaining.</b> A stall shows its price in tokens. Walk away and the seller calls a lower one, twice at most. ENTER buys.',
            '<b>Things worth buying.</b> A banta belt for two more drops, jootis for a higher jump, sunglasses that show hidden pickups, a raincoat that takes one hit.',
            '<b>Soft platforms.</b> Clothes racks sag and spring, awnings bounce, a tempo&rsquo;s tarpaulin is a trampoline. Hanging kurtas hide tokens, and zombies.',
            '<b>The rush.</b> A hawker shouts a price, a bell rings, and a wave of shoppers pours down the lane. Climb, or be carried back two screens.'],
       cast='Hawkers with handcarts, shoppers behind towers of bags, a tailor at his machine, a mehndi artist, the chaat and ram laddoo carts. There are mannequins along the lane. A few are zombies standing very still, and they move once Dave has passed. The lanes are the market&rsquo;s own and carry their real names: the rows of Babu Market, the export lane, the footwear side.',
       look='Tin awnings, bulbs on wires, hand-painted FIXED PRICE and SALE boards in Hindi and English, clothes on every surface.',
       end='Closing time. The shutters come down one after another toward the exit, and Dave runs under them.',
       sound='A dhol groove with a plucked riff, hawkers&rsquo; calls as pitched blips in speech rhythm, the bell.',
       needs='Crowds, money and a shop panel, soft platforms.', size='L'),
  dict(key='C', name='DILLI HAAT, INA', place='The open-air crafts and food bazaar opposite INA Market, where the Yellow and Pink lines meet.',
       asked='You asked for INA&rsquo;s Dilli Haat.',
       idea='A walk across India in one bazaar. Each run of stalls is one region&rsquo;s craft, and each craft is a different toy.',
       new=['<b>A ticket at the window.</b> Dilli Haat charges entry. Here it is one token.',
            '<b>Rajasthan.</b> Kathputli puppets hang on strings and swing at Dave. Aim up and cut the string with water.',
            '<b>Kashmir.</b> A carpet the seller swears can fly. It can, along a set path.',
            '<b>The North-East.</b> Bamboo bridges that bend under Dave and throw him upward.',
            '<b>The food court.</b> Momo steamers puff, and the steam lifts Dave. The tandoor is to be stepped around.',
            '<b>The stage.</b> A folk-dance programme. Everything on the stage moves on the dhol&rsquo;s beat, so the drum says when to go.'],
       cast='Weavers, potters, a puppeteer, a family arguing over a durrie, school groups walking in pairs. Stalls change hands every fortnight at the real Haat, so the level can change its stalls from one visit to the next.',
       look='Brick paths, thatched stall roofs, strings of flags, and a painted backdrop that changes with each region.',
       end='Bada Kathputli: a giant puppet that the smog has taken over. Cut its four strings, then soak it.',
       sound='The music changes with the stalls: a desert rhythm with wooden clicks, a flute tune for the hills, then the stage&rsquo;s dhol.',
       needs='Moving platforms, and one beat clock shared by the music and the enemies.', size='L'),
  dict(key='D', name='RING ROAD: MUDRIKA RUN', place='The Inner Ring Road by night. DTC&rsquo;s Mudrika ring service has run on it since 1974.',
       asked='You asked for the ring roads, the bus system, the auto-rickshaw and the party. On 12 December you chose the baraat on the road as the party.',
       idea='Cross the city on the roofs of its traffic, and get through the baraat that has taken the left lane. The baraat is the party.',
       new=['<b>Everything Dave stands on is moving.</b> DTC&rsquo;s green and red low-floor buses and the newer electric ones, autos with bouncy canopies, a truck that says HORN OK PLEASE, a tempo carrying a sofa, a Jal Board tanker whose roof fills the tank.',
            '<b>Traffic lights.</b> Red bunches the convoy and closes the gaps. Green pulls it apart.',
            '<b>Flyovers.</b> Duck the girders at AIIMS and at Ashram. At Dhaula Kuan the Pink Line crosses 23.6 metres overhead, with a train racing the buses.',
            '<b>The baraat, the middle third of the level.</b> A wedding procession has the left lane and moves at walking pace: a brass band, dhols, the groom on a mare, light-bearers with a generator cart, a DJ truck. The traffic slows to a crawl beside it, so the bus roofs become a slow, crowded stretch. Dancers pull Dave into the circle, where steps on the beat fill the josh meter, and a garland of notes bursts into tokens. Two of the bandsmen are zombies: cure them and the band plays the level&rsquo;s tune properly.',
            '<b>Inside a bus.</b> ENTER at a bus stop. The conductor, the straps, &lsquo;AAGE BADHO&rsquo;, and by the door the reader for the Pink Saheli card, which women have needed for their free ride since August 2026.'],
       cast='Bus drivers who never look in the mirror, an auto driver who will not go by the meter, a traffic policeman with a challan book, cows that have right of way.',
       look='Sodium lamps, flyover pillars, hoardings, the road sliding past in three layers.',
       end='A wall of smog rolls down the road from behind, and the convoy speeds up.',
       sound='A night-drive bass line with horns in rhythm, turning into brass band and dhol as the baraat comes up.',
       needs='A road that scrolls by itself, with moving platforms on it.', size='L'),
  dict(key='E', name='NORTH CAMPUS: DELHI UNIVERSITY', place='From Vishwavidyalaya station down Chhatra Marg, past the red-brick colleges, with Kamla Nagar on one side and the Ridge on the other.',
       asked='You asked for the Delhi University colleges, and the rickshaw.',
       idea='One day on campus, from the first lecture to fest night.',
       new=['<b>Cycle rickshaws</b> are the moving platforms of Chhatra Marg. ENTER rides one.',
            '<b>Election week.</b> Pamphlets fall like snow, hide the floor and make it slippery. A loudspeaker auto pushes Dave back with every slogan.',
            '<b>The library.</b> Run, and the librarian shushes Dave still for a second. Walk, and squirt only while she is looking down.',
            '<b>The canteen.</b> Samosa and chai put hearts back. The queue is a puzzle.',
            '<b>Fest night.</b> A stage, strings of lights, bass that shoves, and a crowd that passes Dave overhead on its hands.'],
       cast='Students with tote bags and guitars, a professor who cannot be passed until he finishes his sentence, hostel cooks, photocopy-shop men, and monkeys from the Ridge who steal pickups.',
       look='Red brick arches, notice boards, bicycles, fairy lights after dark. The colleges along the road carry their real names on their gates.',
       end='CUT-OFF 100%. The admission list climbs the notice board and Dave climbs faster. Cut-offs did touch 100% at several colleges in 2021, before the university moved to a common entrance test.',
       sound='Strummed arpeggios by day, a four-on-the-floor fest theme by night.',
       needs='Moving platforms, crowds, a camera that climbs.', size='L'),
]

RIDES = [
    ('Metro', 'Between any two stations', 'Run forward through the coaches of a moving train.'),
    ('Cycle rickshaw', 'Chandni Chowk and North Campus', 'Slow and narrow: weave past handcarts and cows, and ring the bell to clear the way.'),
    ('Auto-rickshaw', 'Short hops in South Delhi', 'Three lanes, speed breakers to jump, and a meter the driver will not use.'),
    ('DTC bus', 'Along the Ring Road', 'On the roof of a Mudrika bus, ducking signboards.'),
]

OLD_GAINS = [
    ('1 &middot; Purani Haveli', 'In since pass 7: a secret roof next door under a kite, the kulhad glowing behind a grille, and trunks that open. In since pass 10: a postcard on that roof. Still to come: the slide down the kite string, parantha and daulat ki chaat as pickups, and a cycle-rickshaw ride out.'),
    ('2 &middot; Connaught Place', 'In since pass 7: smog that water settles, a calmer Palika floor with its threats spaced out, and mosquitoes over the lawn. Still to come: the colonnade at its real scale.'),
    ('3 &middot; Agrasen ki Baoli', 'In since pass 7: bats that can be seen and that warn, and a wave of foam at the landing. Still to come: sandstone steps and real water, and a longer way down.'),
    ('4 &middot; Lodhi Garden', 'In since pass 6: taps that fill the tank, tubs that breed mosquitoes until they are squirted out, and a boss that gives a new life room. Still to come: the domed tomb.'),
    ('5 to 8', 'Not played in either recording. Level 6 was retitled in pass 10, and its sky no longer shows the Qutab Minar. Repaint, and review each after a recording of it. The scripted player marks one place to start: a drop in Level 6 that lands on three enemies at once.'),
]

THINGS = [
    ('Cycle rickshaw', 'A moving platform with a bouncy canopy. ENTER rides it.'),
    ('Auto-rickshaw', 'A fast platform. Its horn makes zombies jump.'),
    ('E-rickshaw', 'Slow and silent, with a long flat roof.'),
    ('DTC bus', 'The longest roof on the road. At a stop, ENTER goes inside.'),
    ('Tap and bucket', 'In since pass 6. Fills the tank at once; the bucket then takes five seconds to fill again.'),
    ('Tub of standing water', 'In since pass 6. Mosquitoes hatch from it until one squirt empties it.'),
    ('Jal Board tanker', 'Its roof or its tap fills the tank at once.'),
    ('Hand pump', 'FIRE pumps it. Two strokes a drop.'),
    ('Desert cooler', 'For the Dwarka flats. Drips, so Dave can fill up under it. A stagnant tray breeds mosquitoes until it is tipped.'),
    ('Banta bottle', 'Two more drops for the rest of the level.'),
    ('Cow', 'Solid, unhurried and in the way. Moves for a roti.'),
    ('Street dog', 'Follows Dave and growls a second before a ghost appears.'),
    ('Langur cut-out', 'Stand one up and the monkeys leave the screen.'),
    ('Black kite', 'Circles overhead and takes any food Dave leaves too long.'),
    ('Kite and string', 'A line to slide down between roofs. A kite has flown over the Level 1 roof since pass 7, as a lure; riding its string waits for pass 11.'),
    ('Nimbu-mirchi', 'Hung at shop doors. Carry one and ghosts keep off for ten seconds.'),
    ('Police barricade', 'Yellow and pushable. Blocks a lane or makes a step.'),
    ('Pressure cooker', 'Whistles three times, then its lid flies.'),
    ('Charpai', 'Bounces.'),
    ('Golgappa cart', 'Six in a row without a miss for a josh bonus.'),
]

DAYS = [
    ('Smog day', 'Haze, and twice the clouds. Water settles them.'),
    ('Monsoon', 'Rain fills the tank outdoors. Underpasses flood and have to be swum.'),
    ('Loo', 'In the sun the tank loses a drop every 20 seconds. Shade and matkas matter.'),
    ('Winter fog', 'Dave sees four tiles ahead. Trains run late.'),
    ('Holi', 'The pichkari shoots colour, everyone shoots back, and nobody is hurt. Score by colour.'),
    ('Diwali night', 'Diyas light the dark rooms. Crackers scatter zombies.'),
    ('15 August', 'Kites over every roof, and strings to ride.'),
    ('Election week', 'Pamphlets and loudspeaker autos in every street.'),
    ('Shaadi season', 'A baraat in every street level.'),
    ('Power cut', '&lsquo;LIGHT CHALI GAYI!&rsquo; Dark, with a torch cone, until the cheer when it comes back.'),
    ('Match day', 'Zombies gather at the TV shops and can be cured in a crowd.'),
]

SCORE_ROWS = [
    ('What is earned', 'Points. Two extra lives in 41,330.', 'Points, tokens as money, and stars on the map. In since pass 10.', 'SCO-1'),
    ('Tokens', '100 points each, then gone.', 'Counted apart from the score and kept between levels and between runs. They pay Metro fares and buy from the bazaar: in since pass 10. Still to come: bargaining, at Sarojini Nagar.', 'SCO-1'),
    ('Cures', '200 points, less than a box of sweets.', '500, and a rise in josh. Everyone cured is a star. In since pass 10.', 'SCO-6'),
    ('Combos', '&times;2 inside 2.5 seconds, +100. Never higher in the recording.', 'A josh meter that climbs to &times;5 on pickups and empties on any hit. In since pass 10.', 'SCO-3'),
    ('Time', 'Ten points for each second under a par that is never shown.', 'A TEZ clock for the last 20 seconds, and a medal on the map: in since pass 10. The pars themselves were reset by one rule in pass 7.', 'SCO-5'),
    ('Kulhads', '1,000 points, and a ride on the platform.', 'A star each. All of them open the last scene. In since pass 10.', 'SCO-8'),
    ('Dying', 'A life, and the 1,500 no-deaths bonus.', 'Also a third of the tokens found on that visit, dropped in a bundle on the last safe ground. The next life can take it back. In since pass 10.', 'SCO-4'),
    ('Wasted water', 'Costs a drop even when it could never have worked.', 'Free when it could not have worked: in since pass 6. PAANI BACHAO, +500 for seven squirts in ten that land: in since pass 10.', 'TNK-3'),
    ('Breaking the rules', 'Nothing happens.', 'Challans. Jumping a Metro gate or squirting a traffic policeman or a cow costs two tokens and prints a receipt. Still to come, with the stages that have gates, policemen and cows.', 'SCO-4'),
    ('Going back', 'Not possible.', 'Any open station from the map. The tally shows what was missed and where. In since pass 10.', 'SCO-2'),
    ('Collecting', 'Nothing is kept.', 'A Dilli Darshan postcard hidden in every level, and an album on the title screen and the map. In since pass 10.', 'SCO-8'),
    ('Toughness', 'Changes hits a life and nothing else.', 'Also &times;1, &times;1.5 and &times;2 on the score, and a table for each. In since pass 10.', 'SCO-7'),
    ('Extra lives', 'One every 20,000 points, sometimes with no message.', 'The same, always announced: in since pass 8, on a plate of its own. Also sold as a cutting chai at the bazaar, 5 tokens: in since pass 10.', 'SCR-6'),
]
SCORE_MADE = [('Pickups, cures and kulhads', 30280), ('Level awards, 3 at 2,000', 6000), ('Tally bonuses', 5050)]

SOUND_STATS = [
    ('Effects in 6:54', '482', 'median length 0.15 s'),
    ('Time with any sound', '23.5%', '71 to 81% of the track is digital silence'),
    ('Typical effect', '&minus;33 dB', 'against full level. Loudest peak &minus;15.5 dB'),
    ('Music and place sound', 'none', 'the longest silences run 4 to 7 s'),
]
MUSIC = [
    ('Title', 'A baraat march', 'Oom-pah bass, a trumpet-like lead, snare rolls. About 120 beats a minute.'),
    ('Purani Dilli', 'Old-city evening', 'A dholak-and-clap pattern under a harmonium-like drone and lead.'),
    ('Connaught Place, Palika', 'Nineties pop shuffle', 'Bright square-wave leads. Arcade bleeps join in underground.'),
    ('Agrasen ki Baoli', 'Still and echoing', 'Plucked notes with a long echo, on a slow scale with a raised fourth.'),
    ('Bosses', 'A tabla sprint', 'A sixteen-beat cycle on noise drums with a whining, bending lead.'),
    ('Metro', 'A steady pulse', 'Built on a three-note chime figure of our own.'),
    ('Markets', 'A dhol groove', 'A dhol pattern and a plucked one-string riff.'),
    ('Dilli Haat', 'A folk medley', 'It changes as Dave passes from one region&rsquo;s stalls to the next.'),
    ('Ring Road', 'Night drive', 'Driving bass with horns as percussion. Brass band for the baraat.'),
    ('North Campus', 'Day and night', 'Strummed arpeggios by day, four-on-the-floor at the fest.'),
    ('India Gate', 'The march again', 'The title tune, slow and heavy.'),
]
BEDS = [
    ('Chandni Chowk lane', 'A murmur, a bicycle bell now and then, a pressure cooker from a window, pigeons.'),
    ('Connaught Place', 'Traffic and horns far off. In Palika, a hundred small speakers.'),
    ('The baoli', 'A drip, wind in the arches, bats.'),
    ('Lodhi Garden', 'Crickets, an owl, a koel toward dawn.'),
    ('Metro', 'The hum of the hall, a chime, wheels.'),
    ('Markets', 'Hawkers&rsquo; calls and the murmur of bargaining.'),
    ('Ring Road', 'Engines, horns, a truck&rsquo;s musical horn.'),
    ('The baraat', 'The generator&rsquo;s drone under the band.'),
]
MARKS = ['An auto&rsquo;s horn and putter', 'A cycle-rickshaw bell', 'A bus door and air brake', 'A Metro door chime', 'A pressure-cooker whistle', 'A dhol roll for a cleared level',
         'A band-baaja stab for an extra life', 'A chai glass clinking at a checkpoint', 'A coin on a steel plate for a token', 'A koel', 'A crow', 'Kite paper in the wind',
         'A street dog&rsquo;s growl before a ghost', 'Crackers when a boss falls']

PASSES = [
    dict(n='6', title='Workshop, water and the boss', size='L', done=True, items=['ENG-1', 'TNK-1', 'TNK-2', 'TNK-3', 'TNK-4', 'TNK-6', 'BOSS-1', 'BOSS-2', 'BOSS-3', 'BOSS-4', 'BOSS-5', 'BOSS-6', 'BOSS-7', 'BOSS-8', 'FAIR-3'],
         text='Rebuild the level designer and the tests. Then the trickle refill, water points, and a first boss that gives a new life room and a fair opening. The four P0 items are all here.',
         after='A run like this one should end with Machhar Maharaj beaten.'),
    dict(n='7', title='Smog, bats and lessons', size='M', done=True, items=['FAIR-1', 'FAIR-2', 'FAIR-4', 'FAIR-5', 'FAIR-6', 'FAIR-7', 'LSN-1', 'LSN-2', 'LSN-3', 'LSN-4', 'LVL-2', 'LVL-3', 'LVL-5', 'LVL-6', 'ENG-1'],
         text='Smog that water settles, bats that can be seen, Palika&rsquo;s threats spaced out, lessons that leave when they are done, the roof secret and the kulhad tease. This pass moves walls, so it starts with the rest of the workshop: the scripted players that walk whole levels, and the dead-end check.',
         after='Levels 1 to 3 teach what the boss will ask for.'),
    dict(n='8', title='The phone screen', size='S', done=True, items=['SCR-3', 'SCR-4', 'SCR-5', 'SCR-6', 'SCR-7', 'SCR-8', 'ENG-5'],
         text='Labels, hearts and drops at twice the size inside the top strip, clearer buttons, doors and tubs kept out from under the thumbs, the reward toast, and the frame-time meter. The 4&times; picture and the status bar at the bottom are not being built.',
         after='The HUD reads at a glance. The picture itself stays as it is.'),
    dict(n='9', title='Sound', size='L', done=True, items=['AUD-1', 'AUD-2', 'AUD-3', 'AUD-4', 'AUD-5', 'AUD-6'],
         text='A louder mix, the music player, the first four themes (title, Purani Dilli, Connaught Place, boss), place sound for Levels 1 to 4 and the Delhi sound marks.',
         after='The game is no longer silent between blips.'),
    dict(n='10', title='The map and the money', size='L', done=True, items=['FLOW-1', 'FLOW-2', 'SCO-1', 'SCO-2', 'SCO-3', 'SCO-4', 'SCO-5', 'SCO-6', 'SCO-7', 'SCO-8', 'ENG-4', 'LVL-4', 'TNK-5', 'DEL-1', 'DEL-2', 'DEL-3'],
         text='The Metro map as the hub, stars, tokens as money, the first stalls, the josh meter, the new tally, postcards and a real save. The Malcha Mahal retitle came forward into this pass, because the map needed Level 6 at its real station.',
         after='There is a reason to replay a level and something to spend tokens on.'),
    dict(n='11', title='Things that move, and crowds', size='L', items=['ENG-2', 'ENG-3', 'ENG-6', 'FLOW-3', 'LVL-2'],
         text='Moving platforms, belts, crowds and the self-scrolling camera, shown off in the first ride between stations. The slide down the kite string in Level 1 comes with them.',
         after='The tally becomes a train ride. The engine is ready for the new stages.'),
    dict(n='12&ndash;16', title='New stages, one a pass', size='L each', items=['LVL-1', 'DEL-5'],
         text='Five passes: Rajiv Chowk, Sarojini Nagar, Dilli Haat, the Ring Road with the baraat, North Campus. Each arrives painted to the Level 1 standard, with real names on its boards, its own music, three stars, a postcard and scripted test players.',
         after='A new Delhi stage each time.'),
    dict(n='17&ndash;19', title='Repaint the old levels', size='L, three passes', items=['ART-1', 'ART-2', 'ART-3', 'ART-4', 'ART-5', 'ART-6', 'ART-7', 'ART-8', 'ART-9', 'DEL-4'],
         text='Levels 2, 3 and 4 first, then 5 to 8. Local snacks, more citizens, real names and boards in four languages go in along the way.',
         after='Every level looks like it belongs with Level 1.'),
]

# ---- pass 6, as delivered (13 December). Scripted fights: 30 at each setting, the same 30 random seeds on both versions.
P6_CHANGES = [
    ('Water', 'A drop every 1.5 seconds while Dave is on the move. Taps that fill the tank at once: two in the tomb, two at India Gate, two on the Central Park lawn; the piao works the same way. Squirts into bare wall, floor or smog cost nothing. A tick at two drops, a knock at none, and a red meter over Dave&rsquo;s head.'),
    ('Machhar Maharaj', 'Stuck for 1.5 seconds, or 2 when the dive hit Dave, and harmless while he is; squirts count double then, and his health is 32 where it was 24. Four quiet seconds and a cleared swarm after a new life. He stays in the tomb and cannot be sniped from the door. The spit is larger, trails, and marks where it will land. Mosquitoes hatch from three tubs until they are squirted out, and give their drop back.'),
    ('Second chances', 'TRY AGAIN keeps half the damage done to a boss. Near the end of a boss fight, one hit that would end a life leaves a heart. A hit in the air drops Dave straight down, and a hazard touched while that hit still protects him puts him back on the last ledge.'),
]
# toughness, hits a life; then (won of 30, mean lives lost, mean seconds, % of the fight at two drops or fewer) for Version 13 and Version 14
P6_FIGHTS = [
    ('Plays like the recording', 'Decides about four times a second, sees the boss as he was 0.4 seconds ago, does not see seven spits in ten coming, sends four squirts in ten the wrong way, squirts a flying boss at one chance in five, and runs about with an empty tank for seven seconds before thinking of water.', [
        ('AARAAM SE', 3, (16, 3.33, 87, 60), (30, 0.53, 35, 5)),
        ('DILLIWALA', 2, (6, 3.80, 69, 48), (30, 0.80, 37, 5)),
        ('1991', 1, (0, 4.00, 50, 41), (29, 1.93, 42, 1)),
    ]),
    ('Careful', 'A little quicker, sees more than half the spits coming, sends three squirts in ten the wrong way, takes every chance to squirt, and goes for water at two drops.', [
        ('AARAAM SE', 3, (30, 1.03, 30, 54), (30, 0.20, 24, 27)),
        ('DILLIWALA', 2, (30, 1.53, 31, 45), (30, 0.50, 25, 27)),
        ('1991', 1, (11, 3.50, 29, 27), (25, 2.17, 31, 12)),
    ]),
]
P6_TESTS = [
    ('Every level runs', 8, 'All eight levels load, run four seconds idle and ten with the buttons mashed, and draw.'),
    ('Water', 17, 'The trickle, the fast refill, taps and their five-second wait, the piao, free squirts, squirts that still cost, the two low-water cues.'),
    ('Hurt', 6, 'Knock-back on the ground, the straight drop in the air, the return to the ledge, and the cases that must still cost a life.'),
    ('Boss', 28, 'The stuck window in both halves, double damage, the doorway, the landing marks, tubs and hatching, the drop back, the second chance, the quiet after a new life, TRY AGAIN.'),
    ('Aiming', 8, 'The aiming code gives the same answer as Version 13 in all 1,674 cases tried: ten kinds of target in three places at nine distances, three aims, facing each way, and nine two-target arrangements.'),
    ('The way through', 22, 'Every level&rsquo;s exit ends it, a boss level&rsquo;s exit stays sealed until the boss is beaten, each tally leads to the next level, the last leads to the ending, and QUIT leaves Game Over.'),
    ('Screen layout', 68, 'Seven screen sizes, the first being the 883 by 360 of your recording: the picture inside the screen with sharp pixels, nothing scrolling sideways, pad and buttons on screen and clear of each other.'),
    ('Sounds', 5, 'Each of the 53 sounds the game asks for exists in the sound code and plays without an error. This cannot judge how anything sounds.'),
]
P6_SHOTS = [
    ('v14-soak', 'The opening', 'Machhar Maharaj stuck in the floor with SOAK HIM! over him, ANGRY and 3 MORE! at the bar. A spit is in the air on the left, with its green mark on the floor under the pad. The tap on the right has a drop over it: ready. The one on the left is still filling its bucket.'),
    ('v14-paani', 'An empty tank', 'KHAALI! in the corner, and PAANI with an arrow toward the nearest ready tap. A mosquito has just hatched from the tub on the left. The tub on the right has been squirted out.'),
    ('v14-lawn', 'Central Park', 'One of the two taps on the Level 2 lawn, beside the flag.'),
]
P6_LIMITS = [
    ('The scripted players are yardsticks, not people.', 'The first was adjusted until it lost Version 13&rsquo;s fight about the way the recording did, with the boss left on about 4 of his 24 on the DILLIWALA setting. It shows what the rule changes do to one fixed way of playing. It cannot say how the fight will feel in your hands.'),
    ('The fight may now be too easy.', 'That scripted player now wins all 30 fights on DILLIWALA and loses 0.8 lives a fight on average, where it lost 3.8 and won 6. I would rather the first boss erred on this side. Your next recording will show whether to take some of it back: his health, the double damage and the trickle are each one number.'),
    ('Not rebuilt yet.', 'The scripted players that walk whole levels, and the dead-end check. No wall or platform moved in this pass; the only changes to the levels are the six taps and three tubs. Both tools come back at the start of pass 7, which does move walls. <i>Both are back: see pass 7.</i>'),
    ('Not tested on a phone.', 'Everything ran in a desktop browser set to your phone&rsquo;s screen size with touch on. The pictures here are from that browser.'),
    ('Sound.', 'The five new sounds (dry tick, low water, empty, tap, and a drip for the trickle) are at the game&rsquo;s present level, which the recording showed is too quiet. I have not heard them: I can check that they play, not how they sound. Pass 9 fixes the mix.'),
]

# ---- pass 7, as delivered (13 December)
P7_CHANGES = [
    ('Smog', 'Three squirts settle a cloud into a puddle for eight seconds. Each squirt shrinks it and pushes it back a tile, and its plate counts down 999, 640, 310. Walls stop it, and it stays within 11 tiles of where it started. The Level 2 cloud can no longer come down into Palika.'),
    ('Bats and the spider', 'Bats have pale wing edges and bright eyes, and spread their wings under a ! for 0.4 seconds before a swoop. Three seconds between swoops, six after one that took a heart. The spider&rsquo;s thread and floor shadow are bolder, and a mark at the top edge of the picture shows where one hangs out of view.'),
    ('Palika and the lawn', 'Five enemies in Palika where there were seven, and never more than three on one screen. Two mosquitoes over the lawn give Level 2 something to aim up at.'),
    ('The baoli', 'Twelve foam slimes come out of the black water at the landing by the piao, two at a time. That is more than a tank holds, with the refill beside it.'),
    ('Lessons', 'A lesson leaves as soon as it has been followed. The gate lesson stops for good after the first door. The short-cut line is now a plate at the door.'),
    ('Trunks', 'Two squirts spring a trunk or a packing crate, and a token, a snack or a box of mithai pops out.'),
    ('Level 1', 'The jump off the roof&rsquo;s west corner lands on the roof next door: mithai, two tokens and a door back up, under a kite. The kulhad glows behind a window grille.'),
    ('Par times', 'All eight reset by one rule: four times the scripted player&rsquo;s run.'),
    ('Two things not in the catalog', 'A checkpoint now counts when Dave jumps over it, though never through a floor: the scripted player hopped clean over the kulfi cart before the last boss and was sent back to the start of the level. And the Smog Rakshas, like Machhar Maharaj in pass 6, starts nothing while Dave is outside his lawns and gives a new life four quiet seconds.'),
]
P7_SHOTS = [
    ('v15-smog', 'Smog, two squirts in', 'The cloud on the Level 2 lawn has shrunk twice and its plate reads 310. The line at the bottom is the new lesson. Two mosquitoes hang over the flag on the left.'),
    ('v15-settled', 'Settled', 'The third squirt. The cloud is a grey puddle on the step, 50 points float up, and the line says when it will rise.'),
    ('v15-bat', 'A bat&rsquo;s warning', 'In the baoli: wings spread and a ! over it, 0.4 seconds before the swoop. The pale edges show against the dark brick.'),
    ('v15-wave', 'Foam at the landing', 'Four of the twelve foam slimes on the landing by the piao. Staged: Dave was made untouchable for the picture, so that they would gather round him.'),
    ('v15-trunk', 'A sprung trunk', 'Level 1, first floor. The trunk&rsquo;s lid is up and a box of mithai has popped out to its left. On the right the kulhad glows in its room, beyond the two window grilles.'),
    ('v15-roof', 'The roof next door', 'Dave at the west corner of the haveli roof, under the kite. Its string runs down to the neighbour&rsquo;s roof: a box of mithai, two tokens and the other door 4.'),
    ('v15-spider', 'A spider out of view', 'Palika on the phone. The ceiling is above the picture, so a small spider mark sits at the top edge, and its shadow lies on the floor between the shutter and the crate.'),
]
# The scripted player: 10 runs a level at each setting (seeds 307 to 370), every enemy alive.
# level, direct run in seconds (median on DILLIWALA; 30 runs for the two boss levels), then (finished of 10, lives lost a run) for AARAAM SE, DILLIWALA, 1991
P7_RUNS = [
    ('1', 'Purani Haveli', 25.2, (10, 0.0), (10, 0.0), (10, 0.0)),
    ('2', 'Connaught Place', 31.0, (10, 0.0), (10, 0.0), (10, 0.4)),
    ('3', 'Agrasen ki Baoli', 24.0, (10, 0.0), (10, 0.0), (10, 0.7)),
    ('4', 'Lodhi Garden', 28.9, (10, 0.0), (10, 0.0), (10, 2.0)),
    ('5', 'Dwarka', 32.0, (10, 0.0), (10, 0.0), (10, 0.0)),
    ('6', 'Malcha Mahal', 36.6, (10, 0.0), (10, 0.0), (0, 4.0)),
    ('7', 'Ghazipur', 27.8, (10, 0.0), (10, 0.0), (10, 0.2)),
    ('8', 'India Gate', 71.6, (10, 0.8), (10, 1.4), (9, 2.0)),
]
P7_SETTINGS = [('AARAAM SE', 3), ('DILLIWALA', 2), ('1991', 1)]
# level, name, old par, new par (seconds), and the recorded run against both where there is one
P7_PARS = [
    ('1', 'Purani Haveli', 120, 100, '2:01. Missed the old par by 1 s, and misses the new one by 21.'),
    ('2', 'Connaught Place', 160, 125, '1:31. Beat the old par by 69 s, and beats the new one by 34.'),
    ('3', 'Agrasen ki Baoli', 140, 95, '0:54. Beat the old par by 86 s, and beats the new one by 41.'),
    ('4', 'Lodhi Garden', 110, 115, 'No time: the run ended at the boss.'),
    ('5', 'Dwarka', 170, 130, 'Not reached.'),
    ('6', 'Malcha Mahal', 160, 145, 'Not reached.'),
    ('7', 'Ghazipur', 150, 110, 'Not reached.'),
    ('8', 'India Gate', 130, 285, 'Not reached.'),
]
P7_DIFFERS = [
    ('LVL-2', 'The roof secret is reached by a jump, not by sliding down the kite string, and has no postcard yet. The slide needs pass 11 and postcards arrive in pass 10. The item stays part done.'),
    ('LVL-5', 'Pars are four times the scripted run, not 1.3 times. The rebuilt player goes straight for the exit, so 1.3 would have been a speed-runner&rsquo;s par.'),
    ('LSN-1', 'A lesson at a spot may stay four seconds, not two and a half, while Dave stands there doing nothing. It still leaves within a quarter of a second of his acting on it.'),
    ('FAIR-2', 'Done through the cloud&rsquo;s own rules, walls, a leash and settling, in place of the stopgap the catalog described.'),
    ('LSN-3', 'No furniture needed the cloth and brass pot: everything that looks like a chest now opens.'),
    ('FAIR-6', 'The catalog said to space Palika&rsquo;s threats out in a set order. I took two of them away instead and moved the rest apart, and the smog stays on the lawn above, not in Palika&rsquo;s centre.'),
    ('LVL-6', 'To make room for the wave, the baoli&rsquo;s landing lost its chappal thrower and the mirror moved to the side room at door 1.'),
]
P7_TESTS = [
    ('Every level runs', 8, 'Unchanged.'),
    ('Water', 17, 'As in pass 6, except that a squirt at smog costs a drop again.'),
    ('Hurt and checkpoints', 11, 'The six from pass 6 and five new: a checkpoint lights when walked through and when jumped over, never through a floor, and the kulfi cart before the last boss lights from a hop.'),
    ('Boss', 31, 'The 28 from pass 6 and three new: the cracker&rsquo;s landing mark, and the Smog Rakshas quiet while Dave is outside the lawns and for four seconds after a new life.'),
    ('Aiming', 8, 'Still the same answer as Version 13 in all 1,674 cases.'),
    ('The way through', 22, 'Unchanged.'),
    ('Screen layout', 68, 'Unchanged.'),
    ('Sounds', 5, 'Each of the 55 sounds the game asks for exists and plays without an error.'),
    ('Reach and dead ends', 44, 'New. First the check itself, on made-up levels: it passes a plain one, finds a shaft with no way out and a walled-in pickup, and its mark for pixel-tight jumps agrees with replaying 1,350 of them. Then five checks a level: the exit, every pickup, every checkpoint and door, no dead ends, and no way out that depends on a pixel-tight move.'),
    ('Smog', 18, 'New. What a squirt costs, shrinking, the push, settling, rising, growing back, the leash, walls, a new life, and the Level 2 cloud staying above the lawn.'),
    ('Bats, mosquitoes and the wave', 26, 'New. The warning, the target and both waits; the mosquito&rsquo;s patch and its drop; the bubbling, the pairs, the pause when Dave leaves and the reset on a new life.'),
    ('Lessons, trunks and the changed levels', 26, 'New. How long each kind of lesson stays, the end of the gate lesson, the plate at the short cut, trunks and their loot, the roof next door and its door back, and Palika&rsquo;s spacing.'),
    ('The scripted player', 16, 'New. Every level finished in five runs of five on DILLIWALA, and each par within 15 seconds, or 12%, of four times the median run.'),
]
P7_LIMITS = [
    ('The scripted player is a yardstick, not a person.', 'It knows the way, never hesitates, reacts within a sixtieth of a second and collects nothing off its route. It shows that every level can be finished under the real rules, and how long a direct run takes. It reacts only on the ground and it cannot see a warning, so it says nothing about whether the bat&rsquo;s spread wings or the bubbling water give a person time enough.'),
    ('The baoli&rsquo;s second bat hits it more often than before.', 'In 7 runs of 10 on DILLIWALA, against 2 of 10 on Version 14. The swoop now starts 0.4 seconds later, and that is when this player is in mid-jump to the first ledge over the water. There it costs a heart and never the life: the straight drop from pass 6 lands it back on the ledge every time. On 1991, where a hit is a life, it is the 0.7 in the table. A person can see the warning and wait, or squirt; this player cannot. If your next recording shows that ledge still taking hearts, the bat moves.'),
    ('On 1991 it does not finish Level 6.', 'It drops from a ledge onto a spot where a zombie, a chappal thrower and a rat meet, and with one hit a life it does that four times. A person would look before dropping. It is the first place to look when Level 6 gets its review. On the same setting it finishes Level 8 in 9 runs of 10, and loses two lives a run in Level 4: it fights a boss more crudely than the player built for that fight in pass 6, and backs into the wall under Machhar Maharaj&rsquo;s first dive every time.'),
    ('Level 8 costs it lives on every setting.', '0.8, 1.4 and 2 a run, nearly all to the Smog Rakshas&rsquo;s crackers near the arena&rsquo;s entrance. That fight has not been in a recording and was not part of this pass, beyond the quiet it now gives a new life.'),
    ('Levels 5 to 8 are still unseen.', 'Smog settles there too, and bats warn. Everything I know about how those levels play comes from the checks and the scripted player.'),
    ('Not tested on a phone.', 'As before: a desktop browser at your phone&rsquo;s screen size with touch on. The pictures here are from that browser.'),
    ('Sound.', 'One new sound, a falling hush when smog settles, at the game&rsquo;s present quiet level. I can check that it plays, not how it sounds.'),
]

# ---- pass 8, as delivered (13 December)
P8_CHANGES = [
    ('The strip', 'On a touch screen LEVEL, PICHKARI and a boss&rsquo;s name are twice the size, hearts are twice the size and drops 1.7 times. A strip too narrow for all of it drops LEVEL first, then the word PICHKARI. On a desktop the strip is unchanged.'),
    ('The last life', 'The head stays on, with a red plate swelling and fading behind it once a second.'),
    ('Rewards', 'An extra life, a kulhad and a cleared wave each get a plate of their own under the score. For an extra life a gold ring also closes on the new head in the strip.'),
    ('The level&rsquo;s name', 'The plate sits just under the strip, in the top third of the picture.'),
    ('Buttons', 'Dark discs, rings 4 pixels thick, larger labels, and a held button filled with colour. The pad is darker, with a thicker ring.'),
    ('Under the thumbs', 'On a phone held sideways the view runs on past each end of a level by the width of the pad and of the buttons, so Dave and whatever he stands at are never under them. The strip beyond the level is its last column of wall and floor, repeated and dimmed.'),
    ('Door plates', 'A door a quarter or more under the pad or a button gets a small plate by that control: a little door, its number and an arrow, or EXIT in green. This is not in the catalog. It is there because the view cannot clear every door.'),
    ('Frames', 'One step of the game for each frame on a screen within 3% of 60 frames a second, and one every second frame at 120. FRAME METER in the pause menu shows what the screen and the game are doing.'),
]
P8_SHOTS = [
    ('v16-strip', 'The strip, before and after', 'Each version&rsquo;s strip cut in two and enlarged by the same amount. The score and the heads were already large. The hearts, LEVEL, PICHKARI and the drops are what grew.'),
    ('v16-lastlife', 'The last life', 'Two moments of one second on each version, enlarged. Version 15 shows the head in one and nothing in the other.'),
    ('v16-toast', 'A reward', 'EXTRA DAVE! on its plate under the score, and the gold ring closing on the new head in the strip.'),
    ('v16-play', 'In play', 'The Level 2 lawn on Version 16, at the size of your recording: one heart left of two, five drops and a sixth filling, the kulhad found.'),
    ('v16-buttons', 'Buttons over Palika&rsquo;s floor', 'Version 15 above and Version 16 below, with FIRE held and the pad pushed right. The ENTER button was solid already.'),
    ('v16-banner', 'The level&rsquo;s name', 'Level 3 at its start. The lower edge of Version 16&rsquo;s plate is 104 pixels down the picture, where Version 15&rsquo;s was 154. Dave stands further in from the edge because the view has run on past the level&rsquo;s left end.'),
    ('v16-start', 'The left end of Level 1', 'Dave has walked to the level&rsquo;s left edge. On Version 15 he is cut off by the edge of the screen, above the pad. On Version 16 the view has run on past the end, and he and the cow are clear of the pad.'),
    ('v16-arena', 'The right end of the boss&rsquo;s arena', 'Dave at the EXIT door with the fight on. Version 15 stops the view at the wall, and the door is just above FIRE and beside JUMP. Version 16 runs on 196 pixels past the wall, into dimmed stonework, and Dave and the door are clear of both. The boss&rsquo;s name is doubled too.'),
    ('v16-doormark', 'A door under JUMP', 'Level 2 from the podium, as in frame g084 of your recording. Door 2 on the lawn is half under JUMP on both versions, and the darker disc hides more of it. Version 16 puts a plate over the button: a little door, 2 and an arrow.'),
    ('v16-doormark2', 'Two more plates', 'Left: in Level 1 both doors numbered 1 are under the pad. Right: the first boss&rsquo;s arena from the high ledge, with the EXIT under FIRE. Dave was made untouchable for that picture, which is why he looks faint.'),
    ('v16-meter', 'The frame meter', 'Switched on in the pause menu. Here, in a desktop browser: a 59.9 Hz screen, one step a frame, no late frame in ten seconds, and 1.6 ms of work a frame. The blue band is the last 120 frames, one bar each.'),
]
# what, height before and after in game pixels, and the new height in millimetres on the recording's phone
P8_SIZES = [
    ('LEVEL and PICHKARI', 7, 14, '2.2'),
    ('A boss&rsquo;s name', 7, 14, '2.2'),
    ('Hearts', 8, 16, '2.5'),
    ('Drops', 12, 20, '3.1'),
    ('Score digits', 14, 14, '2.2'),
]
# share of standing cases in which some door has a plate, by level, at the recording's phone size (883 by 360); cases checked
P8_PLATES = [17.8, 12.2, 4.0, 3.8, 9.6, 5.3, 0.4, 4.1]
P8_DIFFERS = [
    ('SCR-3', 'Drops are 1.7 times their old size, not twice: the strip is 24 pixels high. The large strip is used on every touch layout, upright as well as sideways.'),
    ('SCR-5', 'No rule in the level designer, and no door moved. The view runs past the ends of a level, a check covers every tile at three phone sizes, and a door that is under a thumb all the same gets a plate.'),
    ('SCR-6', 'The plate is under the score and the lives, not beside the lives, where a boss&rsquo;s bar would cover it. No new jingle: rewards keep their sounds until pass 9.'),
    ('SCR-7', 'The plate moved to the top third. Enemies are not held.'),
    ('ENG-5', 'One addition: a 120 Hz screen gets a step every second frame. The item stays part done until a recording with the meter on shows what the late frames are.'),
]
P8_TESTS = [
    ('Every level runs', 8, 'Unchanged.'),
    ('Water', 17, 'Unchanged.'),
    ('Hurt and checkpoints', 11, 'Unchanged.'),
    ('Boss', 31, 'Unchanged.'),
    ('Aiming', 8, 'Still the same answer as Version 13 in all 1,674 cases.'),
    ('The way through', 22, 'Unchanged.'),
    ('Screen layout', 68, 'Unchanged, and still passing with the wider view.'),
    ('Sounds', 5, 'Unchanged: 55 sounds.'),
    ('Reach and dead ends', 44, 'Unchanged.'),
    ('Smog', 18, 'Unchanged.'),
    ('Bats, mosquitoes and the wave', 26, 'Unchanged.'),
    ('Lessons, trunks and the changed levels', 26, 'Unchanged.'),
    ('The scripted player', 16, 'Unchanged.'),
    ('The phone screen', 77, 'New. Sizes in the strip, read off the picture pixel by pixel; nothing overlapping when the strip is at its fullest; the last life; a reward&rsquo;s plate and its queue; the name plate; the buttons; Dave and what he stands at clear of the thumbs at three phone sizes; a plate for every hidden door and for no other; the scripted player through all eight levels at the phone&rsquo;s view; a small phone and an upright one; the desktop strip against Version 15; pacing on 60 Hz, 120 Hz and other screens; the meter.'),
]
P8_LIMITS = [
    ('Not tested on a phone.', 'As before: a desktop browser at your phone&rsquo;s screen size with touch on, and at two other phone sizes. The millimetres are worked out from the screen in your recording, 1,344 by 2,992 pixels on 6.7 inches. They are not measured on glass. Whether labels 2.2 mm high read at a glance is for you to say.'),
    ('The meter has not run on your phone.', 'In the browser here it reads 59.9 Hz, one step a frame and no late frames. I do not know your phone&rsquo;s refresh rate inside the Claude app. At 60 or 120 the new pacing applies. At 90 the game is paced by the clock exactly as before, and the meter will say so: STEPS BY THE CLOCK.'),
    ('Darker buttons hide more.', 'A tap, a pickup or an enemy under a button is harder to see than it was. Only doors get a plate. Dave himself is never under a button, and nothing he stands at is.'),
    ('Plates are common in Level 1.', 'The haveli has nine doors on four floors, and at your phone&rsquo;s size some door is under a thumb from 18% of the places Dave can stand there. In the other levels it is 0.4 to 12%. A plate covers a patch about 55 by 22 pixels by the control, and whatever is behind it. If they turn out to be clutter, the quarter can become a half: it is one number.'),
    ('The strip beyond a level&rsquo;s end is filler.', 'It repeats the last column of wall and floor and dims it, and only on a phone held sideways. Dave cannot walk into it.'),
    ('The scripted players do not look at the screen.', 'They show that the wider view breaks no route and that the fights are unchanged. They say nothing about what is easier to read.'),
    ('Sound.', 'Nothing new. A reward&rsquo;s plate plays the sound that reward already had.'),
]

# ---- pass 9, as delivered (14 December): sound. Clips, pictures and numbers come from review2/sound9.py. ----
P9_CHANGES = [
    ('Louder', 'An effect that could already be heard is six times its old level. The ones that could not be heard at all are up by far more: a spit by 34 dB and a landing by 28. Rewards are still the loudest things in the game, and a warning is no longer 30 dB under them.'),
    ('A limiter', 'Effects, music and place sound meet in one limiter, with a ceiling after it, so nothing leaves above full level however much happens at once. In ordinary play it does nothing but add its 3.4 dB.'),
    ('Music', 'Five original themes, made in the page with no sound files: the title&rsquo;s baraat march, Purani Dilli, Connaught Place with arcade bleeps underground, the baoli, and a tabla sprint for the bosses.'),
    ('Place sound', 'Seven quiet beds: the lane, Connaught Place, Palika, the baoli, Lodhi Garden, open ground at night and the Metro car. Under a theme a bed stays low. Where there is no theme it comes up.'),
    ('Sound marks', 'An auto and its horn, a cycle-rickshaw&rsquo;s bell, a bus, a pressure cooker, a koel, a crow, kite paper and an owl come and go in their places at times of their own choosing.'),
    ('New cues', 'A band-baaja stab for an extra life, a coin for a Metro token, chai glasses at a checkpoint, a dhol roll for a cleared level, crackers for a fallen boss, a street dog&rsquo;s growl before a bhoot, a tap for a lesson, a swell for smog closing in, and the Metro&rsquo;s chime for the ride.'),
    ('Three levels', 'SOUND in the pause menu opens a page with MUSIC, EFFECTS and PLACE SOUND, each with five positions from OFF to loud. They are saved.'),
    ('Quiet when it should be', 'The music drops under the pause menu and for two seconds after a death. A theme fades as Dave walks out of a level. Game Over is silent. A page in the background makes no sound.'),
]
# clip name (review2/site/snd/<name>.mp3), title, detail
P9_TOUR = ('tour', 'A tour of the sound', 'The title and its start jingle, Level 1, Level 2 on the street and down in Palika, Level 3, then Level 4: the garden, the boss&rsquo;s entrance, his theme and his fall. Music, place sound and effects as the game mixes them.')
P9_AB = [
    ('fx-v16', 'Version 16', 'Twenty seconds of play as sounds only: jumps, landings, squirts, hits, pickups, a hiss, a refill, a token, a spit, a hurt, a checkpoint.'),
    ('fx-v17', 'Version 17', 'The same things at the same moments. The token is a coin now and the checkpoint two glasses.'),
]
P9_THEMES = [
    ('theme-title', 'Title: a baraat march', '120 beats a minute, 16 bars, 32 seconds. Three brass parts, off-beat stabs, bass and snare rolls.'),
    ('theme-purani', 'Level 1: Purani Dilli', '100 beats a minute, 16 bars, 38 seconds. A reed lead over a drone, a plucked figure, dholak and claps.'),
    ('theme-cp', 'Level 2: Connaught Place', '108 beats a minute, swung, 16 bars, 36 seconds. A square-wave lead, chords, bass and a kit.'),
    ('theme-cp-palika', 'Level 2, down in Palika', 'The same theme with its layer of arcade bleeps.'),
    ('theme-baoli', 'Level 3: Agrasen ki Baoli', '66 beats a minute, 8 bars, 29 seconds. A plucked string with a long echo, over a drone.'),
    ('theme-boss', 'Bosses: a tabla sprint', '152 beats a minute, 16 bars, 25 seconds. A whining lead, a running bass, a drone and tabla.'),
]
P9_PLACES = [
    ('place-lane', 'A lane in Chandni Chowk', 'Level 1 with MUSIC off: the murmur, pigeons and a far horn, then the bell, the pressure cooker and an auto as they come.'),
    ('place-cp', 'Connaught Place', 'Level 2 on the street: traffic and far horns, an auto, a bus pulling in.'),
    ('place-palika', 'Palika Bazaar', 'The crowd, three stalls of bleeping toys, a coin now and then.'),
    ('place-baoli', 'Agrasen ki Baoli', 'Wind in the arches, drips with an echo, a bat, an owl.'),
    ('place-lodhi', 'Lodhi Garden', 'Level 4 before the boss: crickets, wind, a koel and an owl.'),
    ('place-metro', 'The ride between levels', 'The door chime, then the hum of the car and its wheels over the joints.'),
]
P9_MARKS = [('horn', 'Auto horn'), ('auto', 'An auto passing'), ('bell', 'Cycle-rickshaw bell'), ('bus', 'A bus pulling in'), ('cooker', 'Pressure cooker'), ('koel', 'Koel'), ('crow', 'Crow'), ('kite', 'Kite paper'), ('owl', 'Owl'),
            ('band', 'Band-baaja stab'), ('dhol', 'Dhol roll'), ('chai', 'Chai glasses'), ('coin', 'Coin on steel'), ('growl', 'Street dog'), ('crackers', 'Crackers'), ('metro', 'Metro door chime'), ('lesson', 'Lesson tap'), ('smog', 'Smog closing in')]
P9_SHOTS = [
    ('v17-menu', 'The pause menu and its SOUND page', 'SOUND in the pause menu opens the page on the right. Here MUSIC has been turned down a step and PLACE SOUND up one. Three boxes is the mix as it was made.'),
    ('v17-spec', 'Half a minute of Level 1, drawn', 'Time runs left to right and pitch upward, and brighter is louder. Above, the game as mixed: the bands of the theme, with effects as upright streaks. Below, the same lane with MUSIC off and nobody playing: the murmur, pigeons cooing near 450 Hz, the bell&rsquo;s bright lines near 2 and 3 kHz, an auto passing at 5 seconds, and a pressure cooker climbing to its whistle at 6 and again at 26. Each half has its own scale of brightness: on its own the lane is 8 dB quieter than the mix above it.'),
    ('v17-roll-title', 'The title march, as notes', 'Orange is the brass lead, brown and yellow the two parts under it, blue the off-beat stabs and green the bass. The ticks along the bottom are the drums. Sixteen bars in C with a flat seventh: a phrase and its answer, a middle section higher up, and the first phrase again in three parts.'),
    ('v17-roll-purani', 'Purani Dilli', 'A reed lead over a drone on D and A, with a plucked figure and a dholak. The scale has a flat third and a flat seventh.'),
    ('v17-roll-cp', 'Connaught Place', 'A square-wave lead with chords, a bass and a drum kit, swung, in G. The pink notes are the arcade bleeps, which sound only underground in Palika.'),
    ('v17-roll-baoli', 'Agrasen ki Baoli', 'Twenty-nine notes in eight slow bars: a plucked string over a drone, on a scale with a raised fourth. The echo that fills the gaps is not drawn.'),
    ('v17-roll-boss', 'The bosses&rsquo; sprint', 'A whining lead that slides between its notes, over a running bass, a drone and tabla. The scale has a flat second and a major third. In the last four bars the lead breaks off and then plays one phrase three times to bring the loop round.'),
]
P9_DIFFERS = [
    ('AUD-1', 'More than three times, and not one number. Three times the level would have left a spit 29 dB under a pickup. What could be heard is up six times, and each weak effect has a lift of its own.'),
    ('AUD-2', 'Not a sequencer playing notes while the game runs. Each theme is worked out once as a loop, in a worker, which costs the game&rsquo;s frames nothing and sounds the same on every browser. There are five themes where the plan had four for this pass, and they run 25 to 38 seconds where the plan said 30 to 60.'),
    ('AUD-3', 'As planned for Levels 1 to 4, with Palika and the ride between levels added. A bed comes up where there is no theme, which the catalog did not ask for.'),
    ('AUD-4', 'Low water already had its sound. The other three are new, with six more that the catalog did not list.'),
    ('AUD-6', 'The owl is extra. The crow and the kite are heard only in Levels 5 and 7, in borrowed places, until their own stages are built.'),
    ('SCR-6', 'Closed off from pass 8: the extra life has a sound of its own.'),
]
P9_TESTS = [
    ('Every level runs', 8, 'Unchanged.'),
    ('Water', 17, 'Unchanged.'),
    ('Hurt and checkpoints', 11, 'Unchanged.'),
    ('Boss', 31, 'Unchanged.'),
    ('Aiming', 8, 'Still the same answer as Version 13 in all 1,674 cases.'),
    ('The way through', 22, 'Unchanged.'),
    ('Screen layout', 68, 'Unchanged.'),
    ('Sounds', 5, 'Unchanged: the game now asks for 60 sounds, and all 60 exist.'),
    ('Reach and dead ends', 44, 'Unchanged.'),
    ('Smog', 18, 'Unchanged.'),
    ('Bats, mosquitoes and the wave', 26, 'Unchanged.'),
    ('Lessons, trunks and the changed levels', 26, 'Unchanged.'),
    ('The scripted player', 16, 'Unchanged. It caught the one mistake of this pass that changed play.'),
    ('The phone screen', 77, 'Unchanged.'),
    ('Music, place sound and the mix', 60, 'New. Every theme&rsquo;s notation adds up bar by bar, and a bar one step short is refused. Each lead plays the pitches that were written: 50 notes, each within 30 cents. Themes, beds and marks render the same every time, at their own levels, and loop without a click. Every level has its theme, bed and marks. The effects against Version 16&rsquo;s, measured the same way. Nothing clips, at the mix as made and with all three levels at the top. Each level moves only its own bus. Each place&rsquo;s marks stand out of its music. Mute, sleep, the worker, and the same theme made without one. The scene the game asks for at every turn, every new cue, and the SOUND page.'),
]
P9_LIMITS = [
    ('I cannot listen.', 'Everything in this section is numbers and pictures: levels, pitches, spectra, seams. They show that a theme plays the notes written for it, at the level intended, without clipping, and that a mark is strong enough to be heard over the music. They cannot show that a tune is any good, that the koel sounds like a koel, or that the mix is pleasant. That is for your ears, and it is what the clips are for. Tell me what misses and I will change it.'),
    ('Nothing has run on a phone.', 'The catalog asked for a check at half media volume, and it has not been made. A phone&rsquo;s speaker gives little below about 300 Hz. The bass, the dhol and the growl were built with that in mind, but only as arithmetic. If the game is still too quiet at half volume, each row of the SOUND page has a step above the mix as made, and the whole mix can be raised in one number.'),
    ('Music may start late on a phone.', 'A theme takes 0.15 to 0.6 seconds to work out here, in a worker. A phone may take several times that. The title&rsquo;s theme is made before the first tap, and each level&rsquo;s theme and the next one&rsquo;s as a level begins, but a level reached quickly may start without its music for a second or two. Not measured on a phone.'),
    ('Sound needs a touch first.', 'A browser plays nothing until the page has been touched, so the title is silent until the first tap or key. That is the browser&rsquo;s rule.'),
    ('Levels 5 to 8 borrow.', 'They have music and place sound, but not their own: Connaught Place for the Dwarka flats, the baoli&rsquo;s theme over the garden&rsquo;s crickets for Malcha Mahal, Purani Dilli over open ground for the Yamuna, and wind and then the sprint for India Gate. Their own come with their repaint.'),
    ('The limiter is the browser&rsquo;s own.', 'It is the compressor every browser has, set hard, and I measured it in Chromium only. Safari and Firefox follow the same standard and should behave the same. The ceiling after it holds the output under full level whatever the limiter does.'),
    ('Memory.', 'A theme or a bed is half a minute of samples, 2 to 5 MB, or 9 for Connaught Place with its second layer. Up to four themes and five beds are kept, which is at most about 40 MB. Not tried on a phone that is short of memory.'),
    ('A measuring mistake, found and put right.', 'For much of this pass I measured each effect at the very start of a rendering, where the browser&rsquo;s limiter has not yet come up to its gain. Short bursts read up to 13 dB low, and I had lifted them to match: a spit would have gone out almost at full level. It showed when a coin measured 3 dB under what its own samples said. Every lift was set again from correct measurements, and the checks now sound each effect half a second in.'),
]

# ---- pass 10: the map and the money ----
# The figures the text quotes, in one place. The journey is the scripted player's whole game through the map, as
# test2/city.js plays it (VERBOSE=1 prints it); the per-setting scores are from the same journey run twice on each.
P10_FACTS = dict(checks=608, sets=16, new_checks=169, mutants=50, caught=50,
                 secs=269, lost=1, overs=0, found=25, paid=7, wallet=18, stars=16, tez=8, score=198810, daves=7,
                 easy='121,000 to 135,000', dilli='192,000 to 199,000', clean=120315, plain=23625)
P10_CHANGES = [
    ('The map', 'PLAY leads to a map of the Delhi Metro: 18 stations on the Yellow, Blue, Violet and Pink lines and the Airport Express, drawn as they run. The eight levels are the numbered stations. After Level 1 there are always two to choose between, and any cleared one can be played again.'),
    ('Rides', 'Going to another station is a few seconds in a Metro coach. The display over the doors shows the line in its own colour, calls each change of trains as it comes, and then names the train and where it is going. A ride costs one token, which buys a QR ticket, and is free with an empty wallet.'),
    ('Money', 'Tokens are counted in a wallet that is kept between levels and between runs. Each of the 49 in the game can be banked once, on the visit that carries it out of its level. After that it is drawn faded and pays points only.'),
    ('The bazaar', 'On the map. Three things for the pichkari, kept for good: a belt of two more drops for 12 tokens, a jet that reaches a quarter further for 8, and a wider nozzle for 8. And a cutting chai for 5: one more Dave for the run in hand.'),
    ('Stars and the medal', 'Three stars a level: clear it, cure everyone, find the kulhad. A fourth mark, TEZ, for finishing inside par. All four are kept, and show under the station on the map.'),
    ('Josh', 'In place of the combo. Pickups and cures raise it, every five is a step, and pickups pay &times;2 to &times;5 by the step. Any hit empties it.'),
    ('The TEZ clock', 'The par is on the map. In the level, its last 20 seconds are counted down under the HUD.'),
    ('A life lost', 'A third of the tokens found on that visit drop in a potli on the last safe ground. The next life can fetch it. Lose another life first and it is gone.'),
    ('The tally', 'A new row, PAANI, pays PAANI BACHAO for seven squirts in ten that land. Under the rows is a plan of the level with a mark on everything left behind, and then THE MAP or PLAY IT AGAIN.'),
    ('Toughness pays', 'Points count &times;1, &times;1.5 and &times;2, the screen where the toughness is chosen says so, and each has its own table of ten. A cure pays 500, up from 200.'),
    ('Game Over', 'TRY AGAIN, BACK TO THE MAP or QUIT. At a boss on the two harder settings there is a fourth choice: AARAAM SE HERE, three hits a life for that level only.'),
    ('Postcards and the ending', 'A Dilli Darshan postcard is hidden in each level, and a ninth comes with the first Metro ticket. ALBUM shows them. With all eight kulhads the ending has a second scene: chai on the lawns at India Gate.'),
    ('A real save', 'One record holds the wallet, upgrades, stars, medals, postcards, best scores, tables and settings. The old record is carried over, and a damaged one is set aside, never overwritten.'),
    ('Level 6', 'Now THE RIDGE: MALCHA MAHAL, at Dhaula Kuan on the Airport Express. The Qutab Minar is gone from its sky, and the dish of the Delhi Earth Station stands there in its place.'),
]
P10_MAP = ('v18-map', 'The map, some way into a run', 'Four stations are cleared and Dave stands at Jor Bagh. Dwarka is picked: the dotted ride runs up the Yellow Line to New Delhi and out along the Airport Express, and the panel says so. The pips under a station are its three stars and, in blue, its TEZ medal. RIDE costs one token.')
# level, name, station, lines, the ride from the level before, tokens, to cure, par
P10_STATIONS = [
    ('1', 'Purani Haveli', 'Chandni Chowk', 'Yellow', 'Where a new game starts', 14, '6', '1:40'),
    ('2', 'Connaught Place', 'Rajiv Chowk', 'Yellow and Blue', 'Yellow Line', 11, '4', '2:05'),
    ('3', 'Agrasen ki Baoli', 'Barakhamba Road', 'Blue', 'Blue Line', 4, '2', '1:35'),
    ('4', 'Lodhi Garden', 'Jor Bagh', 'Yellow', 'Blue Line to Rajiv Chowk, then Yellow Line', 2, '3 tubs', '1:55'),
    ('5', 'Dwarka DDA Flats', 'Dwarka Sector 21', 'Blue and Airport Express', 'Yellow Line to New Delhi, then Airport Express', 7, '4', '2:10'),
    ('6', 'The Ridge: Malcha Mahal', 'Dhaula Kuan', 'Airport Express', 'Airport Express', 4, '5', '2:25'),
    ('7', 'Yamuna and Mount Ghazipur', 'Anand Vihar', 'Blue and Pink', 'The skywalk to South Campus, then Pink Line', 5, '2', '1:50'),
    ('8', 'India Gate', 'Central Secretariat', 'Yellow and Violet', 'Blue Line to Mandi House, then Violet Line', 2, '2', '4:45'),
]
P10_COSTS = [
    ('Tokens in the game', '49, each banked once: 14, 11, 4, 2, 7, 4, 5 and 2 in Levels 1 to 8.'),
    ('What they buy', 'A ride, 1. A cutting chai, 5. The wider nozzle, 8. The longer jet, 8. The banta belt, 12.'),
    ('Josh', 'A pickup adds 1 and a cure 3. Pickups pay &times;2 from 5, &times;3 from 10, &times;4 from 15 and &times;5 at 20.'),
    ('Toughness', '&times;1 on AARAAM SE, &times;1.5 on DILLIWALA, &times;2 on 1991, on everything.'),
    ('The tally', 'CLEAR 2,000. All the goods, 1,000. Everyone cured, or every tub flushed, 1,000. Ten a second under par. No life lost, 1,500. PAANI BACHAO, 500.'),
    ('An extra life', 'Every 20,000 points, counted before josh and toughness multiply them.'),
]
P10_SHOTS = [
    ('v18-map2', 'A new game, and the last station', 'Above, a new game has one station open. Below, India Gate is shut until the other seven are cleared, and the panel says why.'),
    ('v18-ride', 'A ride with a change', 'Jor Bagh to Dwarka Sector 21. On the first train the display gives the whole ride. After New Delhi the strip turns to the Airport Express&rsquo;s colour and the change is called. The plate is the fare: one token for a QR ticket.'),
    ('v18-hud', 'In a level', 'The wallet sits after the hearts: 19 tokens. JOSH X3 is under the strip on the left, with its bar part of the way to &times;4, and the TEZ clock on the right has 13 seconds of par left. The 225 over Dave is a gol gappa: 50, &times;1.5 for DILLIWALA, &times;3 for josh.'),
    ('v18-tally', 'The tally and its plan', 'A second visit to Level 1 that took 33 of its 43 goods and cured four of the six. The plan marks the two still to cure in red and the ten goods left in white. The CURED star is lit because it was won on an earlier visit. Then THE MAP, or PLAY IT AGAIN.'),
    ('v18-bazaar', 'The bazaar', 'Four things for sale. The jet and the belt are bought already. The nozzle costs more than the 4 tokens in the wallet, so its price is in red.'),
    ('v18-album', 'The album and a card', 'Three of the nine found. Below, the card from Level 6: the lodge&rsquo;s own sky, and four lines about it.'),
    ('v18-gameover', 'Game Over at the first boss', 'On 1991, with the boss seen and still alive, AARAAM SE HERE is the second choice, and the line under the choices says what it does.'),
    ('v18-scores', 'A table for each toughness', 'The 1991 table as a new game has it. A tap on a name, or left and right, turns to another.'),
    ('v18-chai', 'Chai on the lawns', 'The second scene of the ending, for all eight kulhads.'),
    ('v18-upright', 'The map on a phone held upright', 'The same screen 400 pixels wide. A station is small to tap at this size, so the pad and the OK button under the picture work the map as well.'),
    ('v18-ridge', 'Level 6&rsquo;s sky, before and after', 'Version 17 painted the Qutab Minar behind a level about a lodge nine kilometres to its north. Version 18 paints what does stand beside Malcha Mahal: the dish of the Delhi Earth Station, with its red lamp.'),
]
P10_TRY = [
    'PLAY, then a toughness. On a new save the map opens with Dave at Chandni Chowk, and PLAY starts Level 1. Your own save is carried over, so yours should open at the furthest station you had reached, with the ones before it marked clear.',
    'Clear it. The tally shows the plan of what was left behind. THE MAP goes back, and Rajiv Chowk and Barakhamba Road are both open.',
    'Tap a station or its name to pick it, and tap it again, or RIDE, to go. The ride costs one of the tokens just banked.',
    'BAZAAR and ALBUM are on the map. So is END RUN, which asks twice when there is a score to lose.',
    'In a level, PAUSE has BACK TO THE MAP. A Game Over has it too.',
]
P10_DIFFERS = [
    ('FLOW-1', 'Lines are not worlds. The map draws the real lines, and a level sits at its own station whichever line that is on. Two stations are open ahead, not all of them.'),
    ('SCO-1', 'One bazaar on the map stands in for stalls inside the levels. Stalls in the street, and bargaining, come with the market stages.'),
    ('SCO-2', 'Level 4 has nobody to cure, so its second star is for the tubs. Stars are not counted separately for each toughness.'),
    ('SCO-3', 'Josh does not run down with time: only a hit empties it. It starts again at each level.'),
    ('SCO-4', 'The potli lies on the last safe ground, not where Dave fell. Challans are not built.'),
    ('SCO-7', 'The house scores were raised to fit the new scoring, which the catalog did not ask for. Before multiplying they ran from 1,500 to 40,000, and now run from 8,000 to 120,000.'),
    ('LVL-4', 'The plan marks a missed kulhad and a missed postcard as well, which makes both easy to find on a second visit. Say if those two should stay hidden.'),
    ('TNK-5', 'Bought only. None is found in a level.'),
    ('ENG-4', 'In the browser, as the catalog said. The save could be kept with your Claude account instead, and would then follow you between phone and computer. The page would have to ask your leave the first time, and I have not built or tried it, so it is yours to ask for.'),
    ('DEL-1', 'Brought forward from the repaint passes, because the map needed Level 6 at its real station. Two stone graves went from its background as well.'),
    ('DEL-3', 'The ticket is on the ride now. The gate comes with the Rajiv Chowk stage.'),
    ('LVL-2', 'One of its two waiting parts is done: Level 1&rsquo;s postcard lies on the roof next door.'),
]
P10_ALSO = [
    'A tap on a row of the bazaar only picks it. Tokens are spent on the BUY button alone.',
    'A station&rsquo;s name on the map can be tapped as well as its disc.',
    'Every line on the map, in the bazaar and on a ride is in the larger letters. A ride with two changes names its trains and leaves the stations to the coach&rsquo;s display.',
    'The pause menu, a row longer with BACK TO THE MAP, is kept under the HUD on a phone.',
    'Three older faults that the new checks found: a reward&rsquo;s plate lay across a boss&rsquo;s bar on a 640-pixel screen, the kulhad sat under the hearts on the narrowest strip with nine lives and a dry tank, and two names ran together on the second page of How to Play on a phone.',
]
P10_TESTS = [
    ('Every level runs', 8, 'Unchanged.'),
    ('Water', 17, 'Unchanged.'),
    ('Hurt and checkpoints', 11, 'Unchanged.'),
    ('Boss', 31, 'Unchanged, but that scores are now multiplied.'),
    ('Aiming', 8, 'Still the same answer as Version 13 in all 1,674 cases.'),
    ('The way through', 23, 'Rewritten for the new way round: tally, map, ride, level. One check more.'),
    ('Screen layout', 68, 'Unchanged.'),
    ('Sounds', 5, 'Unchanged.'),
    ('Reach and dead ends', 44, 'Unchanged. A potli is not something to be reached.'),
    ('Smog', 18, 'Unchanged, but that scores are now multiplied.'),
    ('Bats, mosquitoes and the wave', 26, 'Unchanged, but that scores are now multiplied.'),
    ('Lessons, trunks and the changed levels', 26, 'The roof next door now holds four things. The postcard is the fourth.'),
    ('The scripted player', 16, 'Unchanged.'),
    ('The phone screen', 77, 'The desktop strip is still compared with Version 15&rsquo;s pixel for pixel, outside the columns where the wallet now sits.'),
    ('Music, place sound and the mix', 61, 'One more: the map, the bazaar, the ride and the tally each ask for the right sound.'),
    ('The map and the money', 169, 'New. The save record: new, read back, carried over from the old one, damaged, from a later version, and across a real reload of the page. The map: 18 stations on their real lines, a ride between every two of the eight levels with at most two changes, and the seven rides from each level to the next. Which stations are open. Fares, the free ride, the QR ticket and its postcard. Tokens banked once, faded ones, the potli. Josh step by step, cures, the multipliers, extra lives. Stars, the tub star, the TEZ medal and its clock. Every row of the tally, PAANI BACHAO at its edges, and the plan. Going back without piling up a score. Game Over and AARAAM SE HERE. The bazaar, and what each upgrade does to the pichkari. Postcards, the album and both endings. Every new screen worked by taps alone, with one real press through the page at each screen size and the pad on a phone held upright. The scripted player through the whole game by way of the map. And that everything fits, with nothing in small letters, on a desktop and three phones.'),
]
P10_LIMITS = [
    ('Nothing has run on a phone.', 'Every new screen was drawn, measured and worked by taps at the size of your recording, at a smaller phone&rsquo;s and at an upright one&rsquo;s. That is a desktop browser pretending to be a phone. At the size of your recording a station&rsquo;s disc is 36 by 42 pixels to tap, about 6 mm by 7, which is on the small side; its name counts too, and the buttons are 44 pixels high.'),
    ('Nobody has played the economy.', 'The prices, the 49 tokens, the potli&rsquo;s third and the josh steps are first guesses. The scripted player, which picks up only what lies in its way, finishes the game with 18 tokens in the wallet, which buys the two cheaper upgrades. A person who looks in the corners will have more. Whether the belt is worth 12 is for play to show.'),
    ('Josh makes scores swing.', 'A clean visit is worth several times a careless one. The visit in the tally picture took 33 of Level 1&rsquo;s 43 goods without a hit and made 120,315 on DILLIWALA. The scripted player makes 23,625 at the same station. The house scores are set from the scripted player, so a careful collector will pass them early. The score stops at 999,999, and a faultless run on 1991 might get there.'),
    ('The upgrades were not in the fights I measured.', 'The scripted players fought the first boss with the plain pichkari, as before. Ten drops, a longer jet and a wider one will make him easier. By how much is not measured.'),
    ('The save is in one browser.', 'It does not follow you from the phone to a computer, and clearing the browser&rsquo;s data for the page removes it. I tested a reload of the page on the same storage. The host&rsquo;s own republish I could not test: Version 18 is the first to read the old record, and it will do that on your phone for the first time when you open it. If your scores or settings do not come across, tell me before playing on, because the old record is left untouched and can be read again.'),
    ('The map is a diagram.', 'It draws 18 of the Metro&rsquo;s stations and five of its lines, bent to fit a screen. The other lines are not on it. The game picks a ride by counting stops, with a change of trains costing as much as eight, from a count I took from the lines&rsquo; station lists and do not show. So Barakhamba Road to Dwarka comes out as three trains by way of the Airport Express: far fewer stops, two changes. A rider might well stay on the Blue Line.'),
    ('The ride is a screen, not a level.', 'It lasts three to five seconds and can be skipped after the first two thirds of a second. Pass 11 turns it into something played.'),
    ('The scripted player cannot finish Level 6 on 1991.', 'It loses all four lives there on Version 17 as well. That says the level is hard with one hit a life, for this player. It was not changed in this pass, and nobody has recorded it.'),
    ('Level 6 was only retitled.', 'Its sky, its station and its name are right now. Its rooms and their look wait for the repaint.'),
]

DECISIONS = [
    # question, answer, what follows; mine=True where it is my default, not your answer
    ('Fixes first, or Delhi first?', 'Fixes first.', 'The order above stands: passes 6 to 8 are fixes, then sound, the map and the engine work, then the new stages.', False),
    ('What is &lsquo;the party&rsquo;?', 'The baraat on the road.', 'It is now the centre of the Ring Road stage. The wedding level is dropped. Fest night stays as one part of North Campus.', False),
    ('Real names on the boards?', 'Real.', 'Places, colleges and markets are named as they are, and shop boards carry real, well-known old names in the game&rsquo;s own lettering, with no logos. See DEL-5.', False),
    ('The bigger picture on the phone?', 'No.', 'SCR-1 and SCR-2 are closed. The HUD grew inside the top strip instead, in pass 8: SCR-3, revised.', False),
    ('Which new stage first?', 'Not answered. Going with Rajiv Chowk.', 'It builds the crowds and moving platforms that the other stages reuse. Say so if you want another first.', True),
    ('How kind should water be?', 'Not answered. Built both.', 'The walking trickle and the taps have both been in since Version 14. The trickle is one number, 1.5 seconds a drop, to tune on your next recording.', True),
]

METHOD = [
    ('Sampling.', 'Three files, 6:54 in all, put in order by the recorder&rsquo;s clock in the picture. One frame every 2 seconds gave 206 frames. A pixel comparison flagged 9 near-duplicates. The other 197 were reviewed on contact sheets, and 39 carry notes above.'),
    ('Close-ups.', 'Six strips at 0.5 to 1 second spacing: the trunk, the roof, the smog, the bat, the four-second life and the last eight seconds.'),
    ('Measured from the video.', 'Picture size and scale. The tank in every sample, read by eye from enlarged crops of the gauge. Boss health from the length of the bar, 15 pixels a point. Lives and hearts. The sound track: effects found by level, the share of silence, levels in dB. The time between recorded frames in the first two files.'),
    ('Read in the game&rsquo;s code.', 'Refill, hurt and respawn protection, the smog cloud, the bat, the boss&rsquo;s two phases, lessons, tally bonuses, the lives display, the layout rule, the sound level and what is saved.'),
    ('Limits.', 'The third file reached me recompressed to 1,602 by 720 at 30 frames a second, so fine detail in Levels 3 and 4 is softer and frame timing could not be measured there. Sizes in millimetres assume a 6.7-inch screen. Levels 5 to 8 were not played. I have not tested anything on a real phone.'),
    ('Since the review.', 'The review itself changed nothing: it describes Version 13, the build in the recording. Passes 6, 7 and 8 followed on 13 December and passes 9 and 10 on 14 December, and the game is published as Version 18. Items they fixed are marked in the catalog, and their results are under Order of work.'),
]

SOURCES = [
    ('Outlook Traveller, 10 March 2026: new corridors open and the first ring line becomes operational', 'https://www.outlooktraveller.com/News/delhi-metro-expands-again-as-new-corridors-open-and-first-ring-line-becomes-operational', 'Pink Line ring completed on 8 March 2026'),
    ('Wikipedia: Pink Line (Delhi Metro)', 'https://en.wikipedia.org/wiki/Pink_Line_(Delhi_Metro)', 'Runs beside the Inner Ring Road; stations at Sarojini Nagar and Dilli Haat - INA'),
    ('Wikipedia: Delhi Metro (first third of the page)', 'https://en.wikipedia.org/wiki/Delhi_metro', 'Hauz Khas 29 m deep; Dhaula Kuan viaduct 23.6 m; women&rsquo;s coach since 2010; tokens no longer in use'),
    ('Orissa Post, 4 June 2023: QR paper tickets and the dip in token sales', 'https://www.orissapost.com/over-74-lakh-qr-code-based-paper-tickets-sold-dip-in-sale-of-tokens-dmrc/', 'QR paper tickets from 8 May 2023'),
    ('Wikipedia: Mudrika Seva', 'https://en.wikipedia.org/wiki/Mudrika_Seva', 'DTC ring service on the Inner Ring Road since May 1974'),
    ('The Pioneer, 11 July 2026: Pink Saheli card for free bus rides', 'https://dailypioneer.com/news/slug-lite/pink-saheli-card-must-for-free-bus-rides-for-women-from-aug-1?year=2026', 'Card required from 1 August 2026'),
    ('Wikipedia: Malcha Mahal', 'https://en.wikipedia.org/wiki/Malcha_Mahal', 'A Tughlaq-era hunting lodge in Chanakyapuri'),
    ('Delhi Department of Archaeology: Malcha Mahal', 'https://archaeology.delhi.gov.in/archaeology/malcha-mahal', 'The lodge, on the Ridge, beside the Delhi Earth Station. Read on 14 December for pass 10'),
    ('Wikipedia: Dhaula Kuan metro station', 'https://en.wikipedia.org/wiki/Dhaula_Kuan_metro_station', 'On the Airport Express; the skywalk to Durgabai Deshmukh South Campus on the Pink Line'),
    ('Wikipedia: Airport Express Line (Delhi Metro)', 'https://en.wikipedia.org/wiki/Airport_Express_Line_(Delhi_Metro)', 'New Delhi, Shivaji Stadium, Dhaula Kuan, Aerocity, the airport, Dwarka Sector 21 and on'),
    ('Wikipedia: Yellow Line (Delhi Metro)', 'https://en.wikipedia.org/wiki/Yellow_Line_(Delhi_Metro)', 'The stations and interchanges drawn on the game&rsquo;s map'),
    ('Wikipedia: Blue Line (Delhi Metro)', 'https://en.wikipedia.org/wiki/Blue_Line_(Delhi_Metro)', 'The trunk, and the fork at Yamuna Bank'),
    ('Wikipedia: Violet Line (Delhi Metro)', 'https://en.wikipedia.org/wiki/Violet_Line_(Delhi_Metro)', 'Kashmere Gate to Central Secretariat and Lajpat Nagar by way of Mandi House'),
    ('Wikipedia: Chandni Chowk', 'https://en.wikipedia.org/wiki/Chandni_Chowk', 'For its postcard: laid out in 1650 by Jahanara'),
    ('Wikipedia: Connaught Place, New Delhi', 'https://en.wikipedia.org/wiki/Connaught_Place,_New_Delhi', 'For its postcard: built 1929 to 1933 to Robert Tor Russell&rsquo;s design'),
    ('Wikipedia: Agrasen ki Baoli', 'https://en.wikipedia.org/wiki/Agrasen_ki_Baoli', 'For its postcard: 60 metres by 15, 108 steps'),
    ('Wikipedia: Lodi Gardens', 'https://en.wikipedia.org/wiki/Lodi_Gardens', 'For its postcard: 90 acres and the four monuments'),
    ('Wikipedia: Dwarka, Delhi', 'https://en.wikipedia.org/wiki/Dwarka,_Delhi', 'For its postcard: a planned sub-city of numbered sectors'),
    ('Wikipedia: Ghazipur landfill', 'https://en.wikipedia.org/wiki/Ghazipur_landfill', 'For its postcard: opened in 1984, 65 metres high in 2019'),
    ('Wikipedia: India Gate', 'https://en.wikipedia.org/wiki/India_Gate', 'For its postcard: 42 metres, Lutyens, opened in February 1931'),
    ('Wikipedia: Dilli Haat', 'https://en.wikipedia.org/wiki/Dilli_Haat', 'Paid entry; opposite INA Market; stalls rotate every 15 days'),
    ('Wikipedia: Sarojini Nagar', 'https://en.wikipedia.org/wiki/Sarojini_Nagar', 'The market&rsquo;s sections; Pink Line station'),
    ('Patrika, 27 October 2026: anti-smog guns in central Delhi', 'https://www.patrika.com/en/national-news/anti-smog-gun-delhi-water-spray-dust-grap-1-pollution-21010835', 'Water mist used to settle dust'),
    ('India TV, 10 October 2020: the 10 Hafte, 10 Baje, 10 Minute dengue campaign', 'https://www.indiatvnews.com/news/india/delhi-10-hafte-10-baje-10-minute-anti-dengue-campaign-kejriwal-statement-seeks-delhiites-support-prevent-mosquito-breeding-655896', 'Residents asked to drain coolers and pots'),
    ('ThePrint, 19 December 2024: signage in Hindi, English, Punjabi and Urdu', 'https://theprint.in/india/delhis-signages-to-display-information-in-hindi-english-punjabi-urdu-for-linguistic-diversity/2410043', 'Four languages ordered for Delhi&rsquo;s signs'),
    ('ThePrint, 1 October 2021: Delhi University colleges declare 100% cut-offs', 'https://theprint.in/india/7-delhi-university-colleges-declare-100-cut-off-in-11-subjects/743736', 'Cut-offs of 100% for 2021 admissions'),
    ('ThePrint: no cut-offs in DU as the common entrance test changes admission', 'https://theprint.in/india/education/no-cut-offs-in-du-different-type-of-merit-list-at-bhu-how-cuets-changing-college-admission/1010819', 'Admission by entrance test in place of college cut-offs'),
]
