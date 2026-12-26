# Architecture

Rules (no DOM, run in Node): `owners-a/b/c.js` people and stories, `things.js` drawings and their sizes, `marks.js` who shows which mark, `data.js` numbers, `heap.js` the pile, `logic.js` the game, `errands.js` the notes from the town, `bot.js` the players for tests, `rng.js`.
Page: `art.js` sprites and portraits, `hand.js` the ink and paint pen both use (`things.js` hands it out as `thingPen`), `scene.js` canvases, `ui.js` HTML, `input.js` pointer, `audio.js`, `save.js`, `main.js` wiring.

## Rules
- `Game(seed)`: methods `startSweep(id)`, `sweep(x, y)`, `endSweep()`, `take(id, x, y, to)`, `move(id, to, x, y)`, `tie(box)`, `buy(id)`, `point(kind)`, `sniff(id)`, `finish()`, `tick(dt)`. `to` is `'desk'`, `'pile'`, `'long'` or a box number.
- State changes only there. Every change emits events; the page reads them with `drain()`: grab, fall, shelved, tube, shelfUp, took, moved, putBack, refused, boxReady, tangled, claimed, decade, longBox, lastBox, end, bought, pointed, tubeDry, dogOff, dogBack, dogReady, dogNothing.
- `left` = 5,000 minus shelves minus boxes that went home. It always adds up, also after loading a save.
- The pile is the same for everybody (fixed seed), so a save only stores what is gone and what tumbled. `mound(left)` in `heap.js` is its size for so many things left (`LOOKS` is the curve); `slump()` runs after every `take()` and brings down what sticks out, and `load()` does the same for older saves.
- `marks.js`: `DEAL` says which marks each thing shows, one digit per thing. `tools/deal.mjs` makes it, the playtest proves it. `took` events carry `how`: hand, sweep or dog. `clash(things)` names the first question a box answers in two ways.
- The heap: coordinates are stage units (1280 x 720). `exposed(it)` says whether a hand can get at a thing. Things that lose their support fall and land on top; an unsupported thing must wake whatever rested on it, or old things surface.

- `game.errands` (`errands.js`): `notes` (two of `{ kind, ask, need, gift, got, pay }`), `on` (the one taken, or -1), `accept(i)`, `lights` (tagged things left) and `strong` (armfuls left). `shelve()` counts for the note and hangs up new ones. `game.cap` is what an armful holds now; use it instead of `val('hands')`. Events: notes, noteTaken, noteMore, noteDone, boostOver. `game.everybody` (all home) ends the notes and widens `cap`, `arm` and `kindsAtOnce`. `game.deepest` is the oldest decade that the lamp and the pockets look at; `game.pocketsDry` says when they have to wait; `game.odd(ids)` names the one wrong thing in a box. Saved as `errands`; older saves get notes when they load.

## Drawing
- Three canvases: room (repainted when a shelf or the sky changes), heap (only the patches that changed), fx (things in the air, armful, lamp; only the used part is cleared).
- `scene.wake()` asks for frames; they stop by themselves when nothing moves. There is no permanent loop. Fast screens draw an even share of their frames. Pixel ratio is capped at 1.7.
- itch.io covers the top right corner of the page with its own buttons, so nothing you need is up there.

## Test hooks
`window.__pw`: `game`, `app`, `advance(seconds)`, `still(on)` (no animation, no drawing), `settle()`, `sync()`, `use(game)`, `saver`, `audio`. URL: `?new`, `?seed=`, `?manual`. Page hooks: `data-act`, `data-tab`, `data-thing`, `data-box`, `data-shelf`.

## Saves and pointing
- `ui.order` is what the desk shows. While `ui.steady` (pointer over the panel) a thing that left keeps its place empty.
- `game.away(seconds)` runs only the tube; `main.js` calls it when a hidden page comes back. Nothing runs while it is hidden.
- Saved since PR 5: `endSeen` (the ending was read to its last page) and `fumbled` (owners who lost the first-try bonus). Boxes no longer count tries.
- `Input.aim(x, y)` returns only what lies open on top; `Input.glow(x, y)` the buried tag glowing there. A press on a glow takes it on release, or becomes a sweep once it moves 6 px.
