// The people whose things are in the pile, newest decades first. Text only: no rules here.
// P(name, colour, sign, station, trade, portrait, story, things)
// A thing is [drawing, name, what you notice, 1 if that line hints at the trade (for the writer; no rule uses it)].
export const P = (name, color, sign, station, trade, face, story, things) => ({ name, color, sign, station, trade, face, story, things });

export const D2020 = [
  P('Maya Okafor', 'orange', 'bee', 'Candle Street', 'baker', 's5 afro k', 'Maya runs in with flour on her elbows. The starter in the jar is eleven years old and has a name. She holds it up to the light, says "Good morning, Gerald," and leaves you a warm roll.', [
    ['jar', 'Jar of something alive', 'It bubbles when you tilt it. The lid says FEED ME DAILY.', 1],
    ['apron', 'Folded apron', 'Flour in every seam. The pocket holds a dough scraper.', 1],
    ['keys', 'Shop keys', 'A paper label reads "back door, 4 a.m., mind the step".', 0],
    ['mitten', 'Scorched oven mitt', 'It has rescued a great many loaves, and one eyebrow.', 1]]),
  P('Tom Whitlock', 'blue', 'anchor', 'Gullhaven', 'ferry pilot', 's2 cap beard n', 'Tom steers a ferry through fog for a living and got lost between platforms two and three. He asks you not to mention it to the crew.', [
    ['binoculars', 'Binoculars', 'Salt has dried on the lenses in little rings.', 1],
    ['flask', 'Dented flask', 'Tape on the bottom: PROPERTY OF THE WHEELHOUSE.', 1],
    ['hat', 'Wool hat', 'Smells of diesel and gulls.', 0],
    ['map', 'Chart of a harbour', 'One rock is circled. Beside it: "you again".', 1]]),
  P('Priya Nair', 'plum', 'star', 'Owlswick', 'junior doctor', 's4 long k specs', 'Priya has been awake for twenty-six hours. She signs the form with a thermometer, notices, and signs it again with a pen. "You found the elephant," she says. "The children only trust the elephant."', [
    ['steth', 'Stethoscope', 'A tiny felt elephant is clipped to the tube.', 1],
    ['phone', 'Phone with nine alarms', 'All nine are named GET UP, and the last one says PLEASE.', 0],
    ['shoe', 'One very sensible shoe', 'The heel is worn flat from corridors.', 0],
    ['notebook', 'Pocket notebook', 'Page one: "Ward 6, bed 4, likes jokes about cheese."', 1]]),
  P('Theo Marsh', 'green', 'leaf', 'Candle Street', 'plant courier', 's2 curly g', 'Theo delivers houseplants by train and talks to them all the way. He checks the little fern for shock. "She has never been alone this long," he tells you.', [
    ['plant', 'Small nervous fern', 'A card in the soil: "Window seat please."', 1],
    ['headphones', 'Headphones', 'Still playing a very quiet recording of rain.', 0],
    ['spray', 'Water sprayer', 'Set to "mist". Someone has written NEVER JET on it.', 1],
    ['bag', 'Canvas bag', 'Full of string, labels and forgiveness for aphids.', 0]]),
  P('Tilda Moreau', 'pink', 'star', 'Dunmere', 'drag queen', 's3 bob y', 'By day it is Tim from accounts who comes to the window. He opens the hat box, breathes out and says, "She has a show at nine." You get two tickets, front row.', [
    ['wig', 'Enormous wig', 'It has its own hat box, and its own hat.', 1],
    ['heel', 'Size eleven heel', 'Covered in sequins, one missing, glued back, missing again.', 1],
    ['perfume', 'Perfume bottle', 'The label is handwritten: "Tuesday Matinee".', 0],
    ['laptop', 'Office laptop', 'The spreadsheet left open is called FEATHERS_FINAL_v9.', 0]]),
  P('Jonah Reyes', 'orange', 'wave', 'Gullhaven', 'climate scientist', 's3 short k beard', 'Jonah measures mud. "Important mud," he says, and shows you a line in the sample no thicker than a hair. "That was a good summer. 1911." He looks at your pile for a while.', [
    ['tube', 'Sealed tube of mud', 'The label gives a depth, a date and three exclamation marks.', 1],
    ['laptop', 'Laptop with stickers', 'One sticker says ASK ME ABOUT SEDIMENT.', 1],
    ['boot', 'One wading boot', 'The tide mark is higher than the boot is meant for.', 0],
    ['flask', 'Coffee flask', 'Engraved: "To the man who loves silt. From someone who does not."', 0]]),
  P('Agnes Bell', 'red', 'cat', 'Owlswick', 'retired teacher', 's1 bun w specs', 'Agnes taught half the staff of this railway to read, and corrects your lost property notice while she waits. The cards are from her last class. She knows every handwriting by heart.', [
    ['letter', 'Bundle of cards', 'Thirty-one children wrote "goodby miss". One got the e.', 1],
    ['specs', 'Reading glasses on a chain', 'Fierce even when nobody is behind them.', 0],
    ['tin', 'Biscuit tin', 'Gold stars inside, sorted by how much they were deserved.', 1],
    ['umbrella', 'Short umbrella', 'The handle has pointed at a great many blackboards.', 0]]),
  P('Aaron Blake', 'blue', 'bee', 'Dunmere', 'game designer', 's2 beanie n specs', 'Aaron spent four years on a game about a lighthouse and left the only copy on a train. He plays the first minute standing at your counter, to be sure. The light still turns.', [
    ['laptop', 'Laptop, very hot', 'A file called LIGHTHOUSE_REAL_FINAL_USE_THIS_ONE.', 1],
    ['gameboy', 'Old handheld console', 'The high score belongs to MUM.', 0],
    ['notebook', 'Squared notebook', 'Forty pages of doors, and an arrow: "why would anyone open this?"', 1],
    ['mug', 'Travel mug', 'Reads WORLD\'S OKAYEST BOSS. He works alone.', 0]]),
  P('Ruth Adeyemi', 'pink', 'leaf', 'Little Wending', 'midwife', 's5 headscarf', 'Ruth has caught nine hundred babies and never dropped a glove until now. Two of the porters turn out to be hers. She pinches both their cheeks.', [
    ['babyshoe', 'Knitted baby shoes', 'Spare pair. The bag holds eleven more spare pairs.', 1],
    ['watch', 'Fob watch', 'Pinned upside down, so only the wearer can read it.', 0],
    ['bag', 'Heavy leather bag', 'Packed so neatly that it clicks.', 0],
    ['notebook', 'Tally book', 'Pencil strokes in fives, and one tiny drawing of twins.', 1]]),
  P('Theo Mistry', 'green', 'cat', 'Little Wending', 'magician', 's4 tophat k tash', 'Theo asks you to pick a card before he signs. You pick one. It is the claim form, filled in, with your name spelled correctly.', [
    ['cards', 'Pack of cards', 'Fifty-two sevens of hearts.', 1],
    ['tophat', 'Tall hat', 'Deeper inside than it is outside.', 1],
    ['glove', 'Stage glove', 'There is a coin in every finger.', 0],
    ['phone', 'Phone', 'The last message says: "Dad, where is the rabbit."', 0]]),
];

export const D2010 = [
  P('Leo Hartmann', 'mustard', 'fish', 'Coldharbour', 'chef', 's2 short y beard', 'Leo lost his knives the night before his restaurant opened and cooked the whole menu with a borrowed penknife. It got three stars. He still wants these back.', [
    ['knife', 'Roll of kitchen knives', 'Sharper than anything on this railway, including the staff.', 1],
    ['notebook', 'Stained recipe book', 'One page is only the word BUTTER, underlined.', 1],
    ['tin', 'Tin of salt', 'Seven kinds in seven twists of paper.', 0],
    ['toque', 'Tall paper hat', 'Folded once, with great regret.', 0]]),
  P('Lena Hart', 'teal', 'moon', 'Moth Lane', 'night nurse', 's3 pony n', 'Lena works while everybody sleeps, like you. You drink tea together until the 4:10. She says the trick to nights is to have one lamp that is yours.', [
    ['lantern', 'Little reading lamp', 'Clips to a book. The battery has been changed many times.', 0],
    ['flask', 'Tall flask', 'A sticker: "Decaf is a lie told to the tired."', 0],
    ['steth', 'Stethoscope', 'Warm. She must keep it under her cardigan.', 1],
    ['book', 'Paperback thriller', 'The last page is torn out, with a note: "Found it. Bed 9."', 1]]),
  P('Samira Aziz', 'pink', 'bell', 'Coldharbour', 'wedding planner', 's4 hijab', 'Samira has never lost a ring, a bride or her temper. She lost this bag once, for nine years, and has thought about it at two hundred and six weddings.', [
    ['ringbox', 'Empty ring box', 'Inside the lid: "EMERGENCY SPARE. Nobody will know."', 1],
    ['phone', 'Phone with a cracked corner', 'Four hundred missed calls, all from "Mother of Groom".', 1],
    ['sewing', 'Tiny sewing kit', 'White thread nearly gone, every other colour untouched.', 0],
    ['heel', 'Flat folding shoes', 'For after ten o\'clock, when the dancing gets serious.', 0]]),
  P('Dev Kapoor', 'blue', 'fish', 'Ashlow', 'cycle courier', 's4 helmet k', 'Dev once took a kidney across the city in eleven minutes. He has cycled with one cold foot ever since he lost the sock. He puts it on at the counter, clicks the light twice, and is gone before the door shuts.', [
    ['helmet', 'Cycle helmet', 'Scratched on the left. Always the left.', 1],
    ['bag', 'Courier bag', 'The strap has been shortened for speed.', 1],
    ['torch', 'Clip-on light', 'Set to a blink that means "I can see you, taxi".', 0],
    ['sock', 'One long sock', 'The other one has presumably won.', 0]]),
  P('Sadie Amos', 'red', 'moon', 'Ashlow', 'tattooist', 's1 bob k', 'Sadie tells you that nobody ever asks for the thing they really want on the first visit. She offers you a small lantern on the wrist, for free. You think about it all night.', [
    ['sketch', 'Sketchbook of swallows', 'Each one is slightly braver than the last.', 1],
    ['tin', 'Tin of small ink bottles', 'The black is nearly gone.', 1],
    ['glove', 'Thin leather glove', 'Very steady hands have worn this.', 0],
    ['cassette', 'Homemade tape', 'Labelled "Songs for people who are trying not to flinch".', 0]]),
  P('Walter Finch', 'mustard', 'feather', 'Hollin Vale', 'birdwatcher', 's1 flat w specs', 'Walter has waited forty years to see one particular warbler. It landed on the lost property sign as he came in. You both stand very still for a quarter of an hour.', [
    ['binoculars', 'Old binoculars', 'The strap has been mended with garden twine.', 1],
    ['notebook', 'Field notebook', 'Every entry ends with the same word: "Nope."', 1],
    ['stick', 'Folding stick', 'It turns into a stool, slowly.', 0],
    ['tin', 'Sandwich tin', 'Crusts saved in a separate corner, for friends.', 0]]),
  P('Wanda Fox', 'teal', 'crown', 'Hollin Vale', 'bus driver', 's5 short k', 'Wanda drives the rail replacement bus, so nobody is ever glad to see her. You are. She sits down, puts her feet up and does not apologise for anything for twenty minutes.', [
    ['cap', 'Uniform cap', 'Worn at an angle that says "I did not close the line".', 1],
    ['keys', 'Large bunch of keys', 'One is marked HORN, though horns do not need keys.', 1],
    ['mug', 'Insulated mug', 'Fits a dashboard exactly.', 0],
    ['cushion', 'Seat cushion', 'It has kept the shape of a long career.', 0]]),
  P('Dominic Kerr', 'red', 'crown', 'Copperhill', 'failed actor', 's2 long n tash', 'Dominic has been Third Guard in eleven productions. The crown was for his first king. He puts it on, just once, for you, and you find that you are standing up.', [
    ['crown', 'Cardboard crown', 'From a distance it is entirely real.', 1],
    ['letter', 'Folded letter', '"We were all struck by your standing."', 0],
    ['score', 'Marked script', 'One line highlighted: "My lord, a messenger."', 1],
    ['scarf', 'Dramatic scarf', 'Longer than it needs to be. That is the point.', 0]]),
  P('Ines Duarte', 'blue', 'feather', 'Moth Lane', 'songwriter', 's3 long n', 'Ines wrote a song on the back of a ticket and the ticket went without her. Somebody else had a hit with a worse one. She sings you the real chorus, quietly, and it is perfect.', [
    ['guitar', 'Travel guitar', 'Five strings. The sixth is holding the case shut.', 1],
    ['headphones', 'Mended headphones', 'Only the left side works. She mixed an album on them.', 0],
    ['letter', 'Ticket with writing on it', 'Eight lines, and a small coffee ring for a full stop.', 1],
    ['glove', 'Fingerless glove', 'The fingertips were never there. It is not a mistake.', 0]]),
  P('Grace Lindqvist', 'plum', 'bell', 'Copperhill', 'ice cream seller', 's1 curly y', 'Grace lost all this in January, when nobody looks for ice cream. She has a van outside. It plays four notes of a tune and stops. "That is the bit I was missing," she says, and takes the chimes.', [
    ['bell', 'Van chime', 'Plays half a tune and leaves you wanting.', 1],
    ['spoon', 'Metal scoop', 'Cold, somehow, even in here.', 1],
    ['sunhat', 'Straw hat', 'Optimistic, given the forecast on the label: sleet.', 0],
    ['wallet', 'Coin purse', 'Mostly small change, all of it sticky.', 0]]),
];

export const D2000 = [
  P('Kenji Mori', 'red', 'snow', 'Winterhouse', 'ski instructor', 's3 beanie k', 'Kenji taught four thousand people to fall over properly. He falls over on the way in, beautifully, and thanks you from the floor.', [
    ['goggles', 'Snow goggles', 'The strap reads "BEND YOUR KNEES", backwards, for mirrors.', 1],
    ['glove', 'Thick glove', 'Waves by itself if you hold the cuff.', 0],
    ['phone', 'Flip phone', 'The greeting is just the sound of wind and laughing.', 0],
    ['tin', 'Tin of wax', 'For boards, not hair. Someone has tried hair.', 1]]),
  P('Karen Muir', 'teal', 'hare', 'Brindle Moor', 'vet', 's1 pony g', 'Karen asks whether anything in the pile is breathing. You say you hope not. She listens to the teddy bear all the same and pronounces him stable.', [
    ['steth', 'Long stethoscope', 'Long enough for a horse who does not want company.', 1],
    ['boot', 'Muddy boot', 'Chewed by at least three species.', 0],
    ['collar', 'Tiny collar', 'The tag says "I BITE" and, below, "sorry".', 1],
    ['jumper', 'Wool jumper', 'More of it is hair than wool.', 0]]),
  P('Oscar Bright', 'mustard', 'sun', 'Larkspur Road', 'children\'s entertainer', 's2 curly g', 'Oscar can make a balloon dog in four seconds. When you hand him the suitcase he goes quiet and makes you a very small balloon train instead.', [
    ['shoe', 'Shoe, size thirty', 'There is a normal shoe inside it.', 1],
    ['whistle', 'Swanee whistle', 'Even looking at it makes the sound happen in your head.', 1],
    ['cards', 'Business cards', '"Parties, fairs, one funeral (they asked)."', 1],
    ['hanky', 'Handkerchief', 'You pull it. There is more. There is still more.', 0]]),
  P('Olive Barton', 'plum', 'hare', 'Winterhouse', 'crossword setter', 's1 bun w', 'Olive hands you her claim as a clue: "Not found, sounds like a price (4)." You get it on the second try. She looks delighted and a little worried about the competition.', [
    ['pen', 'Good fountain pen', 'She does them in ink, then.', 1],
    ['notebook', 'Squared pad', 'One word circled nine times: "zyzzyva".', 1],
    ['mug', 'China mug', 'Reads TEA, and under it, very small, "(3)".', 1],
    ['mitten', 'One mitten', 'Its label says "50% of a warm pair".', 0]]),
  P('Femi Balogun', 'green', 'sun', 'Copperhill', 'football coach', 's5 short k', 'Femi\'s under-nines lost every match for two years, then won one. The ball is from that match. All eleven names are on it, and one of them plays for the country now.', [
    ['ball', 'Signed football', 'Eleven wobbly signatures and a paw print.', 1],
    ['whistle', 'Whistle on a cord', 'Chewed on the losing days.', 1],
    ['jumper', 'Long coat', 'The pockets are full of orange peel.', 0],
    ['tin', 'First aid tin', 'Just plasters with dinosaurs on. They work best.', 0]]),
  P('Freya Boone', 'red', 'acorn', 'Brindle Moor', 'storm chaser', 's2 short y', 'Freya has driven into eleven storms on purpose. She lost these on a calm Tuesday. "It is always the calm ones," she says, and glances at the sky as if it owes her something.', [
    ['camera', 'Camera in a rain hood', 'The last nineteen pictures are all of the same cloud.', 1],
    ['map', 'Folded road map', 'Refolded so often that two towns have worn away.', 0],
    ['umbrella', 'Inside-out umbrella', 'It never had a chance.', 0],
    ['radio', 'Hand-wound radio', 'Tuned to the shipping forecast. The dial is glued.', 1]]),
  P('Pavel Novak', 'blue', 'acorn', 'Tollgate', 'piano tuner', 's2 bald n beard specs', 'Pavel taps your counter bell. "Nearly an A," he says kindly, and takes out a small tool. When he leaves, the bell is an A. Every bell in the station sounds worse now.', [
    ['fork', 'Tuning fork', 'Still humming, if you are patient.', 1],
    ['toolbox', 'Narrow tool case', 'Felt, wire, and one ivory key wrapped in tissue.', 1],
    ['scarf', 'Neat scarf', 'Folded in eighths. Of course.', 0],
    ['specs', 'Half-moon glasses', 'Bent from years of leaning into pianos.', 0]]),
  P('Tamsin Gale', 'orange', 'hare', 'Larkspur Road', 'letterbox painter', 's1 cap g', 'Tamsin paints every letterbox on the line, end to end, and then starts again. It takes seven years. She was twenty-one boxes from the end when she lost her good brush.', [
    ['brush', 'Wide paintbrush', 'Washed so well that it has outlived two handles.', 1],
    ['paints', 'Tin of enamel', 'The lid says "SAME AS LAST TIME".', 1],
    ['radio', 'Pocket radio', 'Every knob has a thumbprint of paint.', 0],
    ['cap', 'Speckled cap', 'It was plain once.', 0]]),
  P('Pia Nyström', 'orange', 'snow', 'Tollgate', 'lighthouse keeper', 's1 long w', 'Pia kept the last lighthouse with a person in it. They sent her home when the light went automatic. "It does not wave back," she says. The logbook has 11,322 entries. Every one ends "all well".', [
    ['notebook', 'Thick logbook', 'Eleven thousand nights, and all of them went well.', 1],
    ['lantern', 'Brass hand lamp', 'Polished by somebody with a lot of evenings.', 1],
    ['cd', 'Compact disc', 'Whale song. The case says "neighbours".', 0],
    ['sock', 'Very thick sock', 'Knitted for stairs. A great many stairs.', 0]]),
  P('George Tan', 'green', 'acorn', 'Winterhouse', 'watchmaker', 's3 short w specs', 'George looks at the station clock and winces. He asks for a ladder. You are not supposed to, but you hold it for him. For the first time in nineteen years the 6:15 leaves at 6:15.', [
    ['pwatch', 'Open pocket watch', 'Running in his absence, and two seconds fast with worry.', 1],
    ['magnifier', 'Eye glass', 'Everything looks important through it.', 1],
    ['tin', 'Tin of tiny screws', 'Labelled "too small" and "really too small".', 1],
    ['umbrella', 'Slim umbrella', 'Opens at exactly the speed it should.', 0]]),
];

export const D1990 = [
  P('Marcus Webb', 'plum', 'key', 'Ironmill', 'DJ', 's5 cap k', 'Marcus played the last night at the Ironmill Palais before they turned it into flats. The record is the last one of the night. He lives in flat nine, where the booth was.', [
    ['record', 'White label record', 'Someone has written LAST ONE and then, below it, ONE MORE.', 1],
    ['headphones', 'Big headphones', 'One ear is worn out. He only ever listened to the next song.', 1],
    ['jumper', 'Shiny jacket', 'Smells of dry ice and chips.', 0],
    ['keys', 'Keys on a bottle opener', 'The fob says PALAIS, STAGE DOOR.', 0]]),
  P('Mina Wójcik', 'pink', 'heart', 'Tollgate', 'pen friend', 's2 bob n', 'Mina wrote to a boy on a lighthouse island for six years and lost the last letter before she read it. She opens it here. "Yes," she says to nobody you can see. "Obviously, yes."', [
    ['letter', 'Unopened letter', 'The stamp is from an island. The flap is sealed with a kiss, or jam.', 1],
    ['pen', 'Scented gel pen', 'Strawberry, faintly, thirty years on.', 1],
    ['photo', 'Passport photo', 'A boy trying hard to look taller.', 0],
    ['hairband', 'Velvet hairband', 'The most 1994 thing in the building.', 0]]),
  P('Colin Dray', 'mustard', 'fish', 'Three Wells', 'pigeon racer', 's1 flat w tash', 'Colin\'s best bird never came home. He did not blame her. There is a pigeon on the canopy outside as he leaves, and it looks at him for a long time, and then it gets on his shoulder.', [
    ['cage', 'Wicker carrier', 'A single feather, kept on purpose.', 1],
    ['pwatch', 'Racing clock', 'Stopped at 4:52 on a Sunday.', 1],
    ['flask', 'Tartan flask', 'Tea for a man who stands in gardens looking up.', 0],
    ['tin', 'Corn tin', 'The lid says "NOT FOR SPARROWS". Sparrows cannot read.', 1]]),
  P('Shanice Cole', 'orange', 'heart', 'Ironmill', 'skateboarder', 's5 long k', 'Shanice did the station steps in 1996, all fourteen of them. There was a crowd. There is a small brass plate there now, put up by nobody official.', [
    ['board', 'Skateboard', 'The front has met fourteen steps, one after another.', 1],
    ['walkman', 'Personal stereo', 'The tape inside is chewed at the best bit.', 0],
    ['helmet', 'Scuffed helmet', 'Mum\'s handwriting inside: "ON YOUR HEAD, NOT YOUR BAG".', 1],
    ['shoe', 'Flat-soled shoe', 'Glued, taped, glued again.', 0]]),
  P('Stuart Crane', 'teal', 'key', 'Fenwick Halt', 'locksmith', 's2 bald n', 'Stuart locked himself out of his own van to get here. He opens your stuck drawer while you find the form. Inside is a sandwich from 1978. He closes it again, professionally.', [
    ['toolbox', 'Roll of thin picks', 'Each has a name. This one is Susan.', 1],
    ['keys', 'Ring of blank keys', 'They do not open anything yet.', 1],
    ['mug', 'Tin mug', 'The handle has been re-riveted by somebody who knows how.', 0],
    ['wallet', 'Fat wallet', 'Receipts, receipts, and one school photograph.', 0]]),
  P('Beatriz Lima', 'red', 'rose', 'Three Wells', 'ballroom dancer', 's3 bun k', 'Beatriz and her partner came fourth in 1993. "Fourth is a very good place," she says. "Nobody asks you for a speech." She shows you the turn that cost them third. It was worth it.', [
    ['heel', 'Dance shoe', 'The sole is brushed suede, for spinning.', 1],
    ['rosette', 'Fourth place rosette', 'Ironed.', 1],
    ['perfume', 'Hair lacquer', 'One more spray would hold up a bridge.', 0],
    ['photo', 'Photo in a frame', 'Two people, mid-turn, not looking at the camera at all.', 0]]),
  P('Bernard Lowe', 'mustard', 'key', 'Tollgate', 'metal detectorist', 's1 beanie w beard', 'Bernard has found 412 ring pulls and one Roman. "Not a coin," he says. "A Roman." He asks whether he may just sweep the pile, quickly, for his own peace of mind.', [
    ['headphones', 'Taped headphones', 'They only ever play one note, and everyone hopes for it.', 1],
    ['trowel', 'Narrow trowel', 'Sharpened by a decade of other people\'s fields.', 1],
    ['tin', 'Tin of finds', 'Ring pull, ring pull, button, ring pull.', 1],
    ['sock', 'Darned sock', 'Mended with fishing line.', 0]]),
  P('Dilys Morgan', 'teal', 'rose', 'Fenwick Halt', 'choir leader', 's2 curly w specs', 'Dilys led a choir of forty on the night the snow stopped the line. They sang until the plough came. She asks the platform for a low note and, from somewhere, it gets one.', [
    ['score', 'Hymn sheets', 'Pencilled over the basses: "PLEASE".', 1],
    ['fork', 'Pitch pipe', 'One note is worn away from kindness to the altos.', 1],
    ['tin', 'Tin of throat sweets', 'Nearly empty. A hard winter, then.', 0],
    ['cassette', 'Cassette', '"Snowed in, platform 2, 1991." You can hear the shovels.', 0]]),
  P('Craig Dunne', 'blue', 'fish', 'Ironmill', 'goalkeeper', 's2 short g', 'Craig let in nine on a wet Saturday and left everything on the 5:40, on purpose. He has a granddaughter now who dives at sofas. "She will want the gloves," he says.', [
    ['glove', 'Goalkeeper glove', 'Sticky, once. Nine times it was not enough.', 1],
    ['ball', 'Small foam ball', 'Bitten by somebody with four teeth.', 0],
    ['cap', 'Peaked cap', 'For low sun and bad news.', 0],
    ['shoe', 'Studded boot', 'Mud from a goalmouth. You can tell by the skid.', 1]]),
  P('Dawn Merrick', 'plum', 'heart', 'Three Wells', 'dinner lady', 's1 bob y', 'Dawn gave seconds to anyone who looked as if they needed them, for thirty-one years, and never once made it obvious. She looks at you now and takes a foil parcel out of her bag.', [
    ['spoon', 'Serving ladle', 'Holds exactly one portion and a bit.', 1],
    ['apron', 'Checked overall', 'The pocket has a list: "Peter, no custard. Ask how mum is."', 1],
    ['purse', 'Clasp purse', 'Full of other children\'s dinner money, paid by her.', 0],
    ['cushion', 'Bus cushion', 'Crocheted out of leftover wool from three jumpers.', 0]]),
];
