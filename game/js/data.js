// Every number and list the rules use. No DOM here.
import { D2020, D2010, D2000, D1990 } from './owners-a.js';
import { D1980, D1970, D1960, D1950 } from './owners-b.js';
import { D1940, D1930, D1920, D1910, PASSENGER } from './owners-c.js';

export const TOTAL = 5000; // things in the pile at the start: the big number
export const BOX = 4; // everybody left four things
export const DECADES = [2020, 2010, 2000, 1990, 1980, 1970, 1960, 1950, 1940, 1930, 1920, 1910].map((year, i) => ({
  year, name: `${year}s`, owners: [D2020, D2010, D2000, D1990, D1980, D1970, D1960, D1950, D1940, D1930, D1920, D1910][i],
}));
export const OWNERS = DECADES.flatMap((d, i) => d.owners.map((o) => ({ ...o, decade: i, initials: o.name.replace(/^(Dr\.|Lady|Captain) /, '').split(' ').map((w) => w[0]).join('.') + '.' })));
OWNERS.forEach((o, i) => { o.id = i; });
export const PASSENGER_ID = OWNERS.length;
export { PASSENGER };

// Ordinary things: no tag, no owner to find. key by era: modern, middle, old.
export const KINDS = [
  { id: 'umbrella', name: 'Umbrellas', keys: ['umbrella', 'brolly', 'umbrella'] },
  { id: 'glove', name: 'Gloves', keys: ['glove', 'mitten', 'glove'] },
  { id: 'hat', name: 'Hats', keys: ['hat', 'sunhat', 'bowler'] },
  { id: 'shoe', name: 'Shoes', keys: ['shoe', 'heel', 'boot'] },
  { id: 'book', name: 'Books', keys: ['book', 'book', 'book'] },
  { id: 'suitcase', name: 'Cases', keys: ['wheelie', 'suitcase', 'trunk'] },
  { id: 'scarf', name: 'Scarves', keys: ['scarf', 'scarf', 'scarf'] },
  { id: 'specs', name: 'Glasses', keys: ['specs', 'specs', 'specs'] },
  { id: 'keys', name: 'Keys', keys: ['keys', 'keys', 'keys'] },
  { id: 'bag', name: 'Bags', keys: ['backpack', 'bag', 'gladstone'] },
  { id: 'toy', name: 'Toys', keys: ['teddy', 'train', 'toydog'] },
  { id: 'gadget', name: 'Gadgets', keys: ['phone', 'radio', 'camera'] },
];

// How many ordinary things each decade holds, before rounding to the exact total.
export const COMMON_WEIGHT = [0.62, 0.7, 0.8, 0.88, 0.95, 1, 1.05, 1.1, 1.15, 1.2, 1.25, 1.3];
// Older things pay more.
export const AGE_PAY = [1, 1.4, 1.9, 2.6, 3.5, 4.6, 6, 7.8, 10, 13, 17, 22];

export const RULES = {
  thanks: 0.03, // each person who gets their things back raises all pay by this much
  tip: 7, // coins per thing in a box, before age and wages
  firstTry: 1.5, // a box that is right the first time
  dayDone: 40, // coins for a whole decade returned, times ten things of its age
  tubeEvery: 5, // seconds between gulps of the tube
  dogTrip: 2.2, // seconds the dog spends in the pile
  ahead: 1, // how many years (tens) past the newest ones still in the pile the lamp and the pockets look
  aheadMost: 2, // and never further than this past the newest that somebody is still missing from
  lastArms: 240, // an armful once everybody is home and only the floor is left
  lastReach: 130,
  awayMax: 600, // seconds the tube keeps working while the page is out of sight
  shelfMarks: [25, 75, 150, 250], // things on a shelf that raise its pay
  shelfBonus: 0.2,
};

// value(level) is what the tool does at that level; level 0 is what you start with.
const up = (id, name, icon, vals, costs, line) => ({ id, name, icon, vals, costs, line, max: costs.length });
export const UPGRADES = [
  up('hands', 'Bigger hands', 'glove', [4, 6, 8, 11, 15, 20, 27, 36, 48], [12, 45, 320, 1200, 4200, 11000, 28000, 200000], (v) => `Carry ${v} things at once`),
  up('reach', 'Longer arms', 'coat', [24, 31, 39, 48, 58, 70, 84], [30, 180, 1100, 4600, 16000, 55000], (v) => `Sweep a path ${v < 48 ? `${Math.round((v / 24 - 1) * 100)}% wider than bare hands` : `${Math.round(v / 24 * 10) / 10} times as wide as bare hands`}`),
  up('neat', 'Neat stacks', 'suitcase', [1.5, 1.8, 2.2, 2.6, 3, 3.5], [60, 610, 3200, 14000, 52000], (v) => `A full armful pays x${v}`),
  up('desk', 'Deep pockets', 'backpack', [0, 1, 2, 3, 4, 6], [40, 340, 1500, 6800, 24000], (v) => `A sweep also brings ${v === 1 ? 'a tagged thing' : `up to ${v} tagged things`} to your desk, newest years first`),
  up('boxes', 'Another box', 'trunk', [3, 4, 5, 6, 7, 8], [50, 490, 2500, 9800, 34000], (v) => `Work on ${v} people at once`),
  up('label', 'Label gun', 'label', [0, 1], [130], () => 'Writes initials and stations on the desk, so you can read them at a glance'),
  up('lamp', 'Brighter lamp', 'lantern', [0, 60, 95, 140, 200], [150, 1300, 8000, 30000], (v) => (v ? `A ${v > 150 ? 'huge' : v > 100 ? 'wide' : v > 70 ? 'bigger' : 'small'} light round your pointer: buried tags glow. Click one` : '')),
  up('dog', 'Parcel the dog', 'collar', [0, 30, 26, 22, 18, 15], [380, 1700, 8600, 23000, 300000], (v) => (v ? `Sniffs a thing, digs up another from that person, rests ${v} s` : '')),
  up('trolley', 'Trolley', 'basket', [1, 2, 3, 4, 5], [720, 4900, 22000, 220000], (v) => `Sweep up ${v} kinds of thing together`),
  up('tube', 'Pneumatic tube', 'tube', [0, 2, 3, 5, 7, 10, 14], [490, 1900, 7600, 22000, 60000, 700000], (v) => (v ? `Shelves ${v} thing${v > 1 ? 's' : ''} every ${RULES.tubeEvery} s. Click a shelf to choose what it takes first` : '')),
  up('wage', 'Night rate', 'purse', [1, 1.3, 1.7, 2.2, 2.9, 3.8, 5, 6.5], [100, 680, 3200, 11000, 34000, 300000, 1400000], (v) => `Everything pays x${v}`),
];
export const upgrade = (id) => UPGRADES.find((u) => u.id === id);

export const SIGN_NAMES = { bee: 'Bee', anchor: 'Anchor', star: 'Star', leaf: 'Leaf', wave: 'Wave', cat: 'Cat', fish: 'Fish', moon: 'Moon', bell: 'Bell', feather: 'Feather', crown: 'Crown', snow: 'Snow', hare: 'Hare', sun: 'Sun', acorn: 'Acorn', key: 'Key', heart: 'Heart', rose: 'Rose', thistle: 'Thistle', lantern: 'Lantern' };
