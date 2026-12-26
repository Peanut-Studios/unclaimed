// The people whose things are in the pile, newest decades first. Text only: no rules here.
// P(name, colour, sign, station, trade, portrait, story, things)
// A thing is [drawing, name, what you notice, 1 if that line hints at the trade (for the writer; no rule uses it)].
export const P = (name, color, sign, station, trade, face, story, things) => ({ name, color, sign, station, trade, face, story, things });

export const D2020 = [
  P('Maya Okafor', 'orange', 'bee', 'Candle Street', 'baker', 's5 afro k', 'Maya had the starter from her gran in 2009. "I had him on my knee, and then I was on the platform and I didn\'t," she says. She takes the lid off and has a smell. "He\'s all right. He\'s just hungry." She feeds him at your counter, out of a bag of flour she had in her coat.', [
    ['jar', 'Jar of something alive', 'Flour and water, bubbling a bit. Sticky label: "Gerald. Feed him EVERY day, even Sunday."', 1],
    ['apron', 'Folded apron', 'Rinsed, not washed. There\'s a dough scraper in the pocket, and a list: rye, salt, plasters.', 1],
    ['keys', 'Shop keys', 'Flour in the teeth of all three. The tag says "Back door, 4 am. Mind the step, Dad."', 0],
    ['mitten', 'Scorched oven mitt', 'Burned through at the thumb and patched with a bit of tea towel.', 1]]),
  P('Tom Whitlock', 'blue', 'anchor', 'Gullhaven', 'ferry pilot', 's2 cap beard n grin', '"Twenty-two years on the ferry and I\'ve never once been off course," says Tom. "Then they go and change my platform." He asks if you put people\'s names in the paper. You don\'t. "Good," he says. "My deckhand reads the paper."', [
    ['binoculars', 'Binoculars', 'Salt on the lenses. The strap is a length of ferry rope with a proper eye spliced in it.', 1],
    ['flask', 'Dented flask', 'Half full of cold soup. There\'s tape on the base: WHEELHOUSE, HANDS OFF.', 1],
    ['hat', 'Wool hat', 'It smells of diesel and the sea. The name tape inside has been washed blank.', 0],
    ['map', 'Chart of a harbour', 'A harbour chart. One rock by the slipway is circled, with a date and "my fault".', 1]]),
  P('Priya Nair', 'plum', 'star', 'Owlswick', 'junior doctor', 's4 long k specs', 'Priya came straight off a night on Ward 6. There\'s a girl in there called Nell who won\'t be listened to unless the elephant does it. "I\'ve been telling her he\'s on holiday," she says. She unclips him and goes. Then she comes back for the stethoscope.', [
    ['steth', 'Stethoscope', 'A felt elephant is sewn to the tube with surgical thread. One ear has been chewed.', 1],
    ['phone', 'Phone with nine alarms', 'Nine alarms, all between 5:00 and 5:20. The first one\'s called "WARD 6, GET UP".', 0],
    ['shoe', 'One very sensible shoe', 'Left foot. There\'s a folded paper towel in it for an insole, and a spot of iodine.', 0],
    ['notebook', 'Pocket notebook', '"Bed 4: Nell. Hates needles, likes elephants. Bed 5 wants his own pillow."', 1]]),
  P('Theo Marsh', 'green', 'leaf', 'Candle Street', 'plant courier', 's2 curly g soft', 'The fern was for a woman whose husband had just died. Theo bought her another one out of his own money and never said. "Hers is up to the ceiling now," he says. "I water it when I\'m round that way. I\'ll keep this one for me."', [
    ['plant', 'Small nervous fern', 'It\'s in a yoghurt pot. The card says "Joan, second floor, ring twice. No cold draughts."', 1],
    ['headphones', 'Headphones', 'Still going: an hour of rain on a loop, with the volume nearly off.', 0],
    ['spray', 'Water sprayer', 'A garden sprayer, cut down to fit in a bag. "RAINWATER, NOT TAP" in marker pen.', 1],
    ['bag', 'Canvas bag', 'Compost in the corners, string, plant labels and eleven train tickets from one week.', 0]]),
  P('Tilda Moreau', 'pink', 'star', 'Dunmere', 'drag queen', 's3 bob y grin', 'The man at the window says he\'s Tim, from accounts. He signs the form Tilda, looks at it, and leaves it like that. "The first show I ever did, I did without that wig," he says. "I went on in my sister\'s wedding shoes and a bath hat. I\'ve never been that good since."', [
    ['wig', 'Enormous wig', 'Two wigs pinned together, on a foam head. Somebody has given the head eyebrows.', 1],
    ['heel', 'Size eleven heel', 'Size eleven. The broken strap has been mended with an office paper clip.', 1],
    ['perfume', 'Perfume bottle', 'Half gone. "TUESDAYS, AFTER THE WIG" is written on the base in eyeliner.', 0],
    ['laptop', 'Office laptop', 'A payroll sheet is open. The file behind it is called "songs, do NOT print at work".', 0]]),
  P('Jonah Reyes', 'orange', 'wave', 'Gullhaven', 'climate scientist', 's3 short k beard', '"That dark line there is 1911," says Jonah, and holds the tube of mud up to your lamp. "Hot summer. You can see it." It took him two weeks in the rain to get this one. His boss said they could always go and get another. "They\'ve put a car park on it," he says.', [
    ['tube', 'Sealed tube of mud', 'Mud, in a sealed plastic tube. "CORE 14, THIS WAY UP", an arrow, and a depth.', 1],
    ['laptop', 'Laptop with stickers', 'Stickers from six conferences. The picture on the desktop is a mudflat.', 1],
    ['boot', 'One wading boot', 'A left boot, full of silt. Somebody went home in one boot.', 0],
    ['flask', 'Coffee flask', 'Engraved: "Happy birthday, mud man. Love, Cass."', 0]]),
  P('Agnes Bell', 'red', 'cat', 'Owlswick', 'retired teacher', 's1 bun w specs', 'Agnes read the cards on the train home after her last day, and left them on the seat because she couldn\'t see properly. She goes through them now, putting a finger on each name. "Nurse. Nurse. Plumber. Prison. Canada." There are thirty-one, and she\'s kept up with every one of them.', [
    ['letter', 'Bundle of cards', 'Thirty-one cards tied up in wool. The top one says "Goodby Miss. I can read this now."', 1],
    ['specs', 'Reading glasses on a chain', 'The chain is beads that a class of children threaded. Two of them are macaroni.', 0],
    ['tin', 'Biscuit tin', 'Reward stickers, and a list of who hasn\'t had one yet this term.', 1],
    ['umbrella', 'Short umbrella', 'Chalk dust in the folds. There\'s a sticker on the handle that says "Super Effort".', 0]]),
  P('Aaron Blake', 'blue', 'bee', 'Dunmere', 'game designer', 's2 beanie n specs', 'Aaron made the game in his mum\'s back bedroom the winter she was ill. She tested it for him. There\'s a room in it with her real wallpaper. "I\'ve tried to make it again," he says. "I can\'t get the pattern right." It takes two goes to start. Then there\'s the stairs, and the wallpaper.', [
    ['laptop', 'Laptop, very hot', 'There\'s half a game on it: a staircase, a window, a room with flowered wallpaper.', 1],
    ['gameboy', 'Old handheld console', 'The high scores go MUM, MUM, MUM, ME, MUM.', 0],
    ['notebook', 'Squared notebook', 'Squared paper. A house drawn from above, and "make the kettle work" underlined twice.', 1],
    ['mug', 'Travel mug', 'From a games shop that closed. Someone\'s written on it in marker: "Chief tester. Mum."', 0]]),
  P('Ruth Adeyemi', 'pink', 'leaf', 'Little Wending', 'midwife', 's5 headscarf grin', 'Ruth goes and finds the night porter before she\'ll sign anything. "Breech," she tells you, pointing at him. "Twenty-nine hours. His poor mother." He\'s forty-one and he\'s gone the colour of a brick. His mother still sends Ruth a card every March. She has him carry the bag.', [
    ['babyshoe', 'Knitted baby shoes', 'Hand-knitted, never worn. There\'s a paper band round them: "for whoever comes early".', 1],
    ['watch', 'Fob watch', 'A nurse\'s watch, the sort you pin on. The pin\'s been bent and straightened.', 0],
    ['bag', 'Heavy leather bag', 'Gloves, baby scales, a clean towel, a nightdress, a packet of ginger biscuits.', 0],
    ['notebook', 'Tally book', 'Names and weights, pages of them. Two have only a date and a small cross.', 1]]),
  P('Theo Mistry', 'green', 'cat', 'Little Wending', 'magician', 's4 tophat k tash', 'Theo did children\'s parties for eleven years, and his own daughter always said she\'d seen it. She came to the last one. That was the day he left the hat on the train and had to do it all without. "Asha thinks that was the trick," he says. "She still asks me where it went."', [
    ['cards', 'Pack of cards', 'Every card in it is the seven of clubs. The box has a school fair sticker on: 20p.', 1],
    ['tophat', 'Tall hat', 'It has a false bottom. Under that there\'s a carrot, a good while past it.', 1],
    ['glove', 'Stage glove', 'A pocket\'s been sewn inside the wrist, big enough for a coin.', 0],
    ['phone', 'Phone', 'One message: "dad its asha can the rabbit stay at mine this weekend".', 0]]),
];

export const D2010 = [
  P('Leo Hartmann', 'mustard', 'fish', 'Coldharbour', 'chef', 's2 short y beard soft', 'They were his father\'s knives. Leo\'s restaurant was opening the next night, so he borrowed a set from the pub over the road. "Nobody could tell," he says. "I could tell." He unrolls them on the counter and counts to seven, and then he has to go and stand outside for a minute.', [
    ['knife', 'Roll of kitchen knives', 'Seven knives in a canvas roll. The handles have worn to the shape of a left hand.', 1],
    ['notebook', 'Stained recipe book', 'Two people\'s handwriting. The older one measures in cups and the newer one corrects it.', 1],
    ['tin', 'Tin of salt', 'Salt, in twists of newspaper. Each one has the name of a beach on it.', 0],
    ['toque', 'Tall paper hat', 'Never worn. On the tissue paper it says "Opening night. Dad would have cried."', 0]]),
  P('Lena Hart', 'teal', 'moon', 'Moth Lane', 'night nurse', 's3 pony n grin', 'Lena used to read to the ones who couldn\'t sleep. Bed 9 was a Mr. Cole, and they were two chapters off the end when she lost the book. So he told her how he thought it finished, and it was very good. She\'s never looked it up. She tells you his ending instead, and leaves the book.', [
    ['lantern', 'Little reading lamp', 'It clips on to a page. There\'s tape over half the bulb, so as not to wake the next bed.', 0],
    ['flask', 'Tall flask', 'Tea, very strong. A strip of plaster on the lid says "NIGHT STAFF. ASK FIRST".', 0],
    ['steth', 'Stethoscope', 'It has its own knitted sleeve, so it isn\'t cold on people.', 1],
    ['book', 'Paperback thriller', 'A thriller off a hospital trolley. The bookmark\'s a menu card: "Bed 9, soup, no roll".', 1]]),
  P('Samira Aziz', 'pink', 'bell', 'Coldharbour', 'wedding planner', 's4 hijab', 'Samira had planned a hundred and forty weddings by the time she had her own. The sewing kit went missing that morning, and she walked up the aisle with a bulldog clip down the back of her dress. "My cousin took all the photos from the front," she says. "You\'d never know. I know."', [
    ['ringbox', 'Empty ring box', 'A spare ring, plain, medium. There\'s a note in the lid: "if he forgets".', 1],
    ['phone', 'Phone with a cracked corner', 'Forty-one missed calls. Nine are the florist and thirty-two are Mum.', 1],
    ['sewing', 'Tiny sewing kit', 'Six needles, already threaded, all in white. The card says "Bride emergencies".', 0],
    ['heel', 'Flat folding shoes', 'For after the first dance. There\'s grass on the soles, and a bit of confetti.', 0]]),
  P('Dev Kapoor', 'blue', 'fish', 'Ashlow', 'cycle courier', 's4 helmet k', 'Dev came off at the roundabout with a parcel for the eye hospital, so he did the rest by train, bleeding on the seat. The parcel got there. His helmet went on to the coast. "She sent me a card," he says. "Well, her husband wrote it, that first year. The next year she wrote it."', [
    ['helmet', 'Cycle helmet', 'Cracked down the left side. There\'s a phone number inside, and "ring Mum LAST".', 1],
    ['bag', 'Courier bag', 'A delivery slip in the front pocket: "Eye Hospital, by hand, before 9."', 1],
    ['torch', 'Clip-on light', 'A bike light. The cable tie\'s still on it, cut.', 0],
    ['sock', 'One long sock', 'A cycling sock with a hole at the shin and some blood.', 0]]),
  P('Sadie Amos', 'red', 'moon', 'Ashlow', 'tattooist', 's1 bob k', 'Sadie\'s first paying customer was a widower of seventy-eight, who wanted a swallow like the one his wife had. She practised on oranges for a fortnight. "He came back every year on her birthday," she says. "We ran out of arm in the end. We had to start on the other one."', [
    ['sketch', 'Sketchbook of swallows', 'The same swallow, over and over, for sixty pages. The first dozen are crossed out.', 1],
    ['tin', 'Tin of small ink bottles', 'Small bottles, wipes, and a curl of orange peel with a wing drawn on it.', 1],
    ['glove', 'Thin leather glove', 'There\'s biro on the back: "2 pm. Left arm, swallow. Bring tissues."', 0],
    ['cassette', 'Homemade tape', '"For nervous people in the chair, side A." There\'s nothing on side B.', 0]]),
  P('Walter Finch', 'mustard', 'feather', 'Hollin Vale', 'birdwatcher', 's1 flat w specs soft', 'Walter and his brother Ted kept the book between them, turn and turn about, from when they were boys. Ted died in April. Walter went out once on his own and left the book on the seat coming home. "I wasn\'t concentrating," he says. He borrows your pen, and puts today\'s date in it.', [
    ['binoculars', 'Old binoculars', 'Garden twine for a strap. Two different eye settings have been scratched into the paint.', 1],
    ['notebook', 'Field notebook', 'Dates, weather, birds. Two people\'s handwriting, taking turns, up to April.', 1],
    ['stick', 'Folding stick', 'It opens out into a seat, for hides. TED is burned into the handle, and WALT under it.', 0],
    ['tin', 'Sandwich tin', 'Cheese and pickle, wrapped in two lots: "W" and "T". Only one\'s been eaten.', 0]]),
  P('Wanda Fox', 'teal', 'crown', 'Hollin Vale', 'bus driver', 's5 short k grin', 'Wanda drove the replacement bus the winter the tunnel flooded, and she got shouted at for ten weeks. On the last day an old man got on with a tin of shortbread for her. He said it was from the whole stop. "I was that surprised I went home without my cap," she says. "I\'ve still got the tin."', [
    ['cap', 'Uniform cap', 'There\'s a note folded up in the lining: "It is NOT your fault. Breathe."', 1],
    ['keys', 'Large bunch of keys', 'Depot keys. One\'s got nail varnish on it, so she can find it in the dark.', 1],
    ['mug', 'Insulated mug', 'The lid screws down, for driving. "Replacement bus, my foot" is scratched on the side.', 0],
    ['cushion', 'Seat cushion', 'The cover\'s a pillowcase. It\'s worn in the shape of somebody who sits down all day and turns left.', 0]]),
  P('Dominic Kerr', 'red', 'crown', 'Copperhill', 'failed actor', 's2 long n tash', 'Dominic gave up acting at thirty-four, and he sells conservatories. But he did his one line for his daughter every bedtime till she was ten. "My lord, a messenger." This year she got into drama school. "They asked for a speech," he says, "and she did mine. She did my line. She got in with it."', [
    ['crown', 'Cardboard crown', 'Cardboard, glue and fruit gums. There\'s biro inside the band: "ACT 2 ONLY. HANDS OFF."', 1],
    ['letter', 'Folded letter', 'From a theatre. "Thank you for coming in. We have kept your photograph."', 0],
    ['score', 'Marked script', 'Eleven parts, and one line marked: "My lord, a messenger."', 1],
    ['scarf', 'Dramatic scarf', 'Very long. There\'s stage make-up all down one edge, and a costume ticket: MESSENGER.', 0]]),
  P('Ines Duarte', 'blue', 'feather', 'Moth Lane', 'songwriter', 's3 long n soft', 'Ines wrote it for her dad\'s funeral, on the train there, on the only bit of paper she had. Then she got off without it. She had to stand up and sing what she could remember. She reads the ticket for a long time. "I got the second verse wrong," she says. "It was better wrong."', [
    ['guitar', 'Travel guitar', 'A small one, a string short. The case is lined with bus timetables.', 1],
    ['headphones', 'Mended headphones', 'One side\'s dead. There\'s a guitar string holding the cable on.', 0],
    ['letter', 'Ticket with writing on it', 'An old ticket, covered in tiny writing. "Dad\'s kitchen. The radio. What was he always whistling?"', 1],
    ['glove', 'Fingerless glove', 'The fingers have been cut off and hemmed, for playing outdoors.', 0]]),
  P('Grace Lindqvist', 'plum', 'bell', 'Copperhill', 'ice cream seller', 's1 curly y grin', 'Grace bought the ice cream van with her redundancy money, in January. "Everyone said wait for the summer," she says. "I sold four that month. Three were to my husband, and he can\'t have milk." She\'s got eleven vans now. She\'s parked one of them outside, and she won\'t go till you\'ve had a cornet.', [
    ['bell', 'Van chime', 'Off an ice cream van. It does half a tune and then it sticks.', 1],
    ['spoon', 'Metal scoop', 'An ice cream scoop. There\'s a tally on the handle, in pencil. It gets to four.', 1],
    ['sunhat', 'Straw hat', 'The ticket\'s still on: "Summer stock, half price". There\'s a smear of raspberry sauce.', 0],
    ['wallet', 'Coin purse', 'Coppers, mostly. There\'s a letter from a bank in it, folded very small.', 0]]),
];

export const D2000 = [
  P('Kenji Mori', 'red', 'snow', 'Winterhouse', 'ski instructor', 's3 beanie k', 'Kenji always got the beginners, because the others didn\'t want them. One was a woman of sixty who stood at the top of the nursery slope and cried for an hour, and then went down it. He\'s got her on that phone, he says, if it\'ll charge. You find him a lead. There she is, both arms up.', [
    ['goggles', 'Snow goggles', '"BEGINNERS THIS WAY" is written along the strap in marker pen.', 1],
    ['glove', 'Thick glove', 'Loops of cord have been sewn all round the cuff, for small children to hold on to.', 0],
    ['phone', 'Flip phone', 'A flip phone, flat. There\'s a ski school sticker on it: "I did it!"', 0],
    ['tin', 'Tin of wax', 'Ski wax, a scraper and a spare bobble for a hat.', 1]]),
  P('Karen Muir', 'teal', 'hare', 'Brindle Moor', 'vet', 's1 pony g soft', 'The collar was a terrier\'s. He was called Biscuit, and he bit Karen at every visit for fifteen years. She had it in her pocket the day she had to put him to sleep. "I told his owner I\'d post it, and then I\'d lost it," she says. "I\'ve crossed the road to avoid that woman." She\'s going to take it round now.', [
    ['steth', 'Long stethoscope', 'Extra long, for cows. It smells of them.', 1],
    ['boot', 'Muddy boot', 'Straw in the tread, and toothmarks in the heel from a very small dog.', 0],
    ['collar', 'Tiny collar', 'A small dog\'s. The tag says BISCUIT, and a phone number, and "sorry".', 1],
    ['jumper', 'Wool jumper', 'There\'s hair on it from a dog, a horse and something curly.', 0]]),
  P('Oscar Bright', 'mustard', 'sun', 'Larkspur Road', 'children\'s entertainer', 's2 curly g', 'Oscar did the children\'s ward on Thursdays, for nothing. There was one boy who thought the shoe was his real foot. When it got lost, Oscar had to tell him that he\'d had an operation. "He was ever so good about it," says Oscar. "He told me it only hurts the first week."', [
    ['shoe', 'Shoe, size thirty', 'Size thirty, and all foam. There\'s an ordinary trainer glued inside it.', 1],
    ['whistle', 'Swanee whistle', 'A swanee whistle. The slide\'s been greased with lip balm.', 1],
    ['cards', 'Business cards', '"Parties. Fetes. Hospitals FREE." One digit of the number\'s been put right by hand on every card.', 1],
    ['hanky', 'Handkerchief', 'Nine of them, knotted corner to corner. One\'s got a hospital laundry mark.', 0]]),
  P('Olive Barton', 'plum', 'hare', 'Winterhouse', 'crossword setter', 's1 bun w', 'On the fourth of May every year, Olive hid a message down the side of her crossword, for a man who\'d moved to Canada. This notebook has the one she never sent in. She shows it to you with her thumb over the last word. "He answered once," she says. "On the letters page. He signed himself 7 Down."', [
    ['pen', 'Good fountain pen', 'A good pen. The cap\'s been chewed. There\'s a clue round the barrel on tape: "7 Down?"', 1],
    ['notebook', 'Squared pad', 'Crossword grids. One says "4 May" and has a ring round the first letters, then "NO".', 1],
    ['mug', 'China mug', 'It\'s got a crossword on the side. All the squares are filled in, in ink.', 1],
    ['mitten', 'One mitten', 'Home-made. The label says "One of two, separated (4)". Under that, in another pen: "PAIR".', 0]]),
  P('Femi Balogun', 'green', 'sun', 'Copperhill', 'football coach', 's5 short k grin', 'Femi\'s under-nines lost fifty-one games running. Then they won one, one-nil, and it was an own goal. The other lad was in tears about it, so they got him to sign the ball as well. "He\'s the twelfth name there," says Femi. "He joined us, the season after. We went back to losing. Lovely lad."', [
    ['ball', 'Signed football', 'Twelve names in felt tip, and "1-0" in a circle.', 1],
    ['whistle', 'Whistle on a cord', 'On a bootlace. It\'s been chewed flat.', 1],
    ['jumper', 'Long coat', 'A long touchline coat. The pockets have got orange quarters in, and four shin pads.', 0],
    ['tin', 'First aid tin', 'Plasters with dinosaurs on, a cold pack, and a list of who\'s got asthma.', 0]]),
  P('Freya Boone', 'red', 'acorn', 'Brindle Moor', 'storm chaser', 's2 short y', 'A tree came down on their car in a gale when Freya was four, and her mum still walks with a stick. Nobody had told them it was coming. So Freya finds out where they\'re going to hit, drives there, and knocks on doors. She looks past you at the window. "Have you got far to go home?" she says.', [
    ['camera', 'Camera in a rain hood', 'Wrapped in a shower cap. There\'s tape along the strap with wind speeds on it.', 1],
    ['map', 'Folded road map', 'A road map. The farms have got phone numbers next to them, in pencil.', 0],
    ['umbrella', 'Inside-out umbrella', 'Inside out. The label on the handle says "No. 11. Lasted four minutes, force nine."', 0],
    ['radio', 'Hand-wound radio', 'A wind-up one. The dial\'s been glued at the shipping forecast.', 1]]),
  P('Pavel Novak', 'blue', 'acorn', 'Tollgate', 'piano tuner', 's2 bald n beard specs soft', 'Every other Friday Pavel tuned the piano at a school for the blind. He always had a peppermint on, and the smell got into his scarf. The week after he\'d lost it, he sat down to work and a small girl asked him politely where Pavel was. He asks what day it is. It\'s Friday. He\'s off, then.', [
    ['fork', 'Tuning fork', 'It\'s an A. He\'s wrapped it in a duster.', 1],
    ['toolbox', 'Narrow tool case', 'Felt, wire, a tuning lever, and a child\'s picture of a piano done in dots of glue.', 1],
    ['scarf', 'Neat scarf', 'Good wool. It smells of peppermint, and there\'s a bit of piano felt caught in the fringe.', 0],
    ['specs', 'Half-moon glasses', 'One of the arms has been mended with piano wire.', 0]]),
  P('Tamsin Gale', 'orange', 'hare', 'Larkspur Road', 'letterbox painter', 's1 cap g', 'Tamsin\'s dad painted the letterboxes before she did, and it was his brush. She had to do the last twenty-one that year with a cheap one. "I could show you which," she says. "I can see the lines from the van." She\'s got a week\'s holiday owing. She\'s going round to do them again.', [
    ['brush', 'Wide paintbrush', 'Good bristle, properly cleaned. Two names are cut into the handle, one under the other.', 1],
    ['paints', 'Tin of enamel', 'Post office enamel. There\'s a list taped to the lid, all ticked, with twenty-one to go.', 1],
    ['radio', 'Pocket radio', 'Paint on every knob. It\'s set to the cricket.', 0],
    ['cap', 'Speckled cap', 'Post office paint all down the peak, a lot of coats of it. "DAD\'S" is on the band.', 0]]),
  P('Pia Nyström', 'orange', 'snow', 'Tollgate', 'lighthouse keeper', 's1 long w', 'Pia\'s logbook ends on the day they put in the timer. She\'d rather you read it out than do it herself. "Wind south-west, four. Rain later. Light on at 16:12. I did not do it." She laughs so much that she has to hold on to the counter. "I was in such a mood," she says.', [
    ['notebook', 'Thick logbook', 'A logbook. Wind, weather, light on, light off, every day for years.', 1],
    ['lantern', 'Brass hand lamp', 'Brass, and heavy. There\'s a new wick in it.', 1],
    ['cd', 'Compact disc', 'Whale recordings. She\'s written on the case: "same ones as outside?"', 0],
    ['sock', 'Very thick sock', 'Thick as a slipper. It\'s worn through on one side, from going round and round stairs.', 0]]),
  P('George Tan', 'green', 'acorn', 'Winterhouse', 'watchmaker', 's3 short w specs soft', 'A widow brought George her husband\'s watch. She asked him to clean it and not to start it, just to leave it at the time it had stopped. And George left it on a train. He\'d been too ashamed to tell her. The ticket\'s still folded in the back, with her address on. He asks if you\'d ring her for him. You ring her.', [
    ['pwatch', 'Open pocket watch', 'The back\'s off. It says twenty past two, and there\'s a note: "CLEAN ONLY. DO NOT START."', 1],
    ['magnifier', 'Eye glass', 'A jeweller\'s eyeglass on a loop of wire.', 1],
    ['tin', 'Tin of tiny screws', 'Watch screws you can hardly see. They\'ve each got their own twist of tissue paper.', 1],
    ['umbrella', 'Slim umbrella', 'One rib\'s been replaced, very neatly, with part of a clock.', 0]]),
];

export const D1990 = [
  P('Marcus Webb', 'plum', 'key', 'Ironmill', 'DJ', 's5 cap k grin', 'She came up to the booth at ten to two and asked for this record. Marcus told her it was the last one of the night. "Play it twice, then," she said. That was his wife. They\'ve had to do without it at every anniversary since. He rings her up from your counter, and you can hear her screaming from there.', [
    ['record', 'White label record', 'No title. Somebody\'s written on the label: "Last one. (Play it twice.)"', 1],
    ['headphones', 'Big headphones', 'One side\'s worn through to the foam. The other\'s like new.', 1],
    ['jumper', 'Shiny jacket', 'Dry ice, hair gel, and a request on a beer mat: "Same one again. Table 9."', 0],
    ['keys', 'Keys on a bottle opener', 'On a bottle opener. The tag says PALAIS, STAGE DOOR.', 0]]),
  P('Mina Wójcik', 'pink', 'heart', 'Tollgate', 'pen friend', 's2 bob n', 'The boy was called Erik and he lived on an island with nine people on it. They wrote to each other for six years, and then he stopped. Mina opens this one at your counter. It says which train he\'ll be on. She reads it again. "He came," she says. "He was standing there. I thought he\'d got bored of me."', [
    ['letter', 'Unopened letter', 'Never opened. There\'s a foreign stamp, and a sticker on the flap that says HURRY.', 1],
    ['pen', 'Scented gel pen', 'It smells of strawberries. There\'s an inch left, and "FOR ERIK\'S LETTERS ONLY" on the side.', 1],
    ['photo', 'Passport photo', 'Out of a photo booth: a boy in a big jumper. On the back it says "me, sorry".', 0],
    ['hairband', 'Velvet hairband', 'There\'s a bit of an envelope tucked under the velvet, with half a foreign stamp on.', 0]]),
  P('Colin Dray', 'mustard', 'fish', 'Three Wells', 'pigeon racer', 's1 flat w tash soft', 'Colin\'s best pigeon was called Doreen, after his wife. She didn\'t come home from France, and he sat out in the garden for four days. "The real Doreen brought my meals out," he says. "I told her I\'d have done just the same for her. It didn\'t go down how I meant it."', [
    ['cage', 'Wicker carrier', 'Wicker, lined with newspaper. The label says DOREEN.', 1],
    ['pwatch', 'Racing clock', 'A pigeon clock. There are three times on the paper roll, and a gap for a fourth.', 1],
    ['flask', 'Tartan flask', 'It\'s got two cups. One has lipstick on, and the other has a feather stuck to it.', 0],
    ['tin', 'Corn tin', 'Maize and peas. "DOREEN\'S" is on the lid, and under that, "(the bird)".', 1]]),
  P('Shanice Cole', 'orange', 'heart', 'Ironmill', 'skateboarder', 's5 long k grin', 'There are fourteen steps outside the station. Shanice had been trying since Easter, and when she did it there was nobody there but a woman with a pushchair, who clapped. Then she ran for her train and left the board behind. "I tell people there was a crowd," she says. She\'s on the council now. She got them the ramp.', [
    ['board', 'Skateboard', 'The front\'s splintered. There\'s a tally scratched underneath, more than a hundred.', 1],
    ['walkman', 'Personal stereo', 'There\'s a sticker on it: "NO SKATING". Somebody\'s crossed out the NO.', 0],
    ['helmet', 'Scuffed helmet', 'Inside, in somebody\'s mum\'s writing: "ON YOUR HEAD."', 1],
    ['shoe', 'Flat-soled shoe', 'One side\'s gone right through, and been built up again with glue.', 0]]),
  P('Stuart Crane', 'teal', 'key', 'Fenwick Halt', 'locksmith', 's2 bald n', 'When Stuart\'s boy was small he\'d lock himself in the bathroom after a row. Stuart would sit down on the landing with his picks, and not use them, and just talk. "Best locksmith for thirty miles," he says, "and I never once opened that door." It\'s the boy who\'s driven him here. It says "and Son" on the van.', [
    ['toolbox', 'Roll of thin picks', 'Lock picks in a canvas roll, small to large. One has a child\'s plaster round it.', 1],
    ['keys', 'Ring of blank keys', 'Blanks, on a ring. They haven\'t been cut yet.', 1],
    ['mug', 'Tin mug', 'Enamel. The handle\'s been riveted back on, and there\'s a keyhole scratched in the base.', 0],
    ['wallet', 'Fat wallet', 'Receipts, and a school photo of a boy with a bad haircut, about seven.', 0]]),
  P('Beatriz Lima', 'red', 'rose', 'Three Wells', 'ballroom dancer', 's3 bun k', 'Her partner was called Alan, and he worked at the gasworks. They danced every Thursday for nineteen years, and she never met his wife. After he died the wife wrote and asked for a photograph. "There was only one good one," says Beatriz, "and I\'d lost it." She\'s got the envelope with her, stamped.', [
    ['heel', 'Dance shoe', 'A suede sole, brushed up. There\'s an extra hole in the strap, for when her feet swell.', 1],
    ['rosette', 'Fourth place rosette', '"4th, Latin Pairs." It\'s been ironed.', 1],
    ['perfume', 'Hair lacquer', 'A drop left. There\'s a strip of tape on it: "Thursdays. Alan sneezes. Do it OUTSIDE."', 0],
    ['photo', 'Photo in a frame', 'Two people, halfway through a turn. The number on his back is coming off.', 0]]),
  P('Bernard Lowe', 'mustard', 'key', 'Tollgate', 'metal detectorist', 's1 beanie w beard soft', 'Bernard\'s wife lost her ring in a field, on a picnic, the first year they were married. He took up metal detecting to find it. That\'s thirty-four years, and he\'s found everything else. He tips the tin out on your counter to check. "Don\'t let on I\'m still looking," he says. "She thinks I enjoy it."', [
    ['headphones', 'Taped headphones', 'Off a metal detector, taped together. They only do one note.', 1],
    ['trowel', 'Narrow trowel', 'Narrow, and sharpened on both edges, for getting a small thing out of a field.', 1],
    ['tin', 'Tin of finds', 'Ring pulls, buttons, a thimble. There\'s a slip of paper on top: "NOT IT".', 1],
    ['sock', 'Darned sock', 'Darned at the toe. There\'s a ring pull inside, and a bit of field.', 0]]),
  P('Dilys Morgan', 'teal', 'rose', 'Fenwick Halt', 'choir leader', 's2 curly w specs', 'The night the snow stopped the trains there were a hundred people on the platform, and forty of them were Dilys\'s choir. She kept them all singing till five. There was a man at the far end who\'d gone very quiet, and she hadn\'t liked the look of him. He\'s her second tenor now. He\'s outside with the engine running.', [
    ['score', 'Hymn sheets', 'Hymn sheets that have been wet through. "BREATHE" is written over every fourth line.', 1],
    ['fork', 'Pitch pipe', 'A pitch pipe. The letter\'s worn off next to one of the notes.', 1],
    ['tin', 'Tin of throat sweets', 'Three left. On the lid it says "Altos: ONE each. Tenors, you know what you did."', 0],
    ['cassette', 'Cassette', '"Platform 2, the snow." It\'s singing, coughing, a kettle, and somebody laughing.', 0]]),
  P('Craig Dunne', 'blue', 'fish', 'Ironmill', 'goalkeeper', 's2 short g soft', 'Nine-nil, on a wet Saturday, with his dad watching. Craig left the gloves on the train on purpose. His dad didn\'t say a word till they were nearly home. Then he said, "You got a hand to the seventh." "I was that angry with him," says Craig. "I\'d give anything to hear him say it now."', [
    ['glove', 'Goalkeeper glove', 'Wet through. The strap\'s been done up with teeth.', 1],
    ['ball', 'Small foam ball', 'Foam, for saving shots in the hall. There\'s a bite out of it.', 0],
    ['cap', 'Peaked cap', 'There\'s a programme folded up inside: "In goal, his first game for us".', 0],
    ['shoe', 'Studded boot', 'Mud to the ankles and a broken lace.', 1]]),
  P('Dawn Merrick', 'plum', 'heart', 'Three Wells', 'dinner lady', 's1 bob y', 'Dawn could always tell which ones hadn\'t had any breakfast. She\'d call them up early to help her carry the jugs. Last year a big man stopped her in the supermarket and said, "I used to do your jugs." "I told him I\'d needed the help," she says. "He carried my shopping out to the car."', [
    ['spoon', 'Serving ladle', 'Worn thin on one side, from getting to the bottom of the pan.', 1],
    ['apron', 'Checked overall', 'There\'s a list in the pocket: "Peter, no custard. Lee to help with jugs, Mon and Thurs."', 1],
    ['purse', 'Clasp purse', 'Dinner money, in little envelopes, with children\'s first names on them.', 0],
    ['cushion', 'Bus cushion', 'Crochet squares in different wools. Each one\'s got a child\'s name in the corner.', 0]]),
];
