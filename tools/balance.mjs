// Plays a whole game with the bot and prints how it went. Usage: node tools/balance.mjs [speed] [careless | nodog]
import { Game } from '../game/js/logic.js';
import { Bot } from '../game/js/bot.js';

export function play({ speed = 1, smart = true, dog = true, seed = 1, max = 4 * 3600, log = false } = {}) {
  const g = new Game(seed); const bot = new Bot({ smart, speed, dog }); const marks = []; const bought = []; const acts = {}; let next = 4500; let n = 0;
  while (!g.ended && g.time < max && n++ < 60000) {
    const lv = { ...g.up }; const a = bot.step(g); acts[a.act] = (acts[a.act] || 0) + a.time;
    for (const k of Object.keys(lv)) if (g.up[k] > lv[k]) bought.push([k + g.up[k], Math.round(g.time)]);
    if (g.left <= next) { marks.push({ left: g.left, min: +(g.time / 60).toFixed(1), people: g.peopleDone, coins: Math.round(g.earned), first: g.stats.first, tangled: g.stats.tangled }); next -= 500; }
  }
  if (log) { for (const m of marks) console.log(JSON.stringify(m)); console.log(bought.map(([k, t]) => `${k}@${(t / 60).toFixed(1)}`).join(' ')); console.log('minutes by action', Object.entries(acts).map(([k, v]) => `${k} ${(v / 60).toFixed(1)}`).join(', ')); }
  return { ended: g.ended, minutes: g.time / 60, left: g.left, people: g.peopleDone, first: g.stats.first, tangled: g.stats.tangled, bought, acts, game: g };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const t = Date.now(); const r = play({ speed: Number(process.argv[2]) || 1, smart: process.argv[3] !== 'careless', dog: process.argv[3] !== 'nodog', log: true });
  console.log(`ended ${r.ended} in ${r.minutes.toFixed(1)} min, left ${r.left}, people ${r.people}, first try ${r.first}, tangled ${r.tangled} (computed in ${((Date.now() - t) / 1000).toFixed(1)} s)`);
}
