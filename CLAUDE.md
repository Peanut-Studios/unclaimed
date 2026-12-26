# Game repo rules

This repo is one small game made from the studio web template (`MiBingy/web-game-template`). Read `GAME.md` first: it is the design and the scope.

## Scope
- One core verb (sort) with a 1 to 3 minute loop, inside one long night with an ending (z lifted the size limit for games). `GAME.md` is the scope.
- Matching owners stays the player's job. A tool may speed up carrying and searching, never solve a box. The one exception is Parcel: what he brings is always the same person's (players expect that of a nose), and his rest is the price.
- Cut features before cutting polish. If it is not in `GAME.md`, it is out of scope.

## Stack and layout
- Plain JavaScript ES modules, HTML and CSS. No bundler, no framework, no build step: `game/` is the web build.
- `game/index.html` the page, `game/css/style.css` the interface, `game/js/` code, `game/assets/` sprites and fonts, `tests/` the playtest, `tools/` scripts.
- Keep the rules pure and runnable in Node (everything listed under Rules in `docs/ARCHITECTURE.md`: no DOM). Drawing lives in `scene.js`, the page in `index.html` and `main.js`. Split `main.js` (for example a `ui.js`) once it grows past ~300 lines.
- `window.__pw` exposes the game for the browser smoke test. Keep it working.

## Look (this game: things in ink and paint in a night-time railway office, NOT pixel art; z asked for a distinct style per game)
- Deep green, brass and lamplight. The room is a flat railway poster. The lost things and the people are ink and paint (z picked it out of six styles on 2026-12-26): a wavering pen line, paint that pools, and signs of use on every thing (seams, patches, chips, stickers). `hand.js` is that pen: draw things only through it (`thingPen`), with chunky silhouettes that read at 45 pixels.
- Everything is drawn in code (`things.js`, `art.js`, `scene.js`). Look at `node tools/sheet.mjs things` after changing a drawing. Never tell players that a person drew it.
- Fonts: Hammersmith One (headings, buttons, numbers), Cabin (text).
- The interface is crisp HTML and CSS on a fixed 1280x720 stage that is scaled to the window. Keep the top right corner free: itch.io puts its own buttons there.
- Runs light: nothing is drawn while nothing moves. Never add a permanent animation loop. `node tools/cpu_check.mjs` measures it.
- All sound is made in `audio.js` and starts at the moment of the action.
- Colors: the `:root` variables in `style.css` and `COLORS` in `things.js`.
- `docs/ARCHITECTURE.md` is the contract between modules. Change it together with the code.
- Every asset not made in this repo gets a line in `CREDITS.md` with its source and license. No asset without a known license.

## Fairness and balance
- Three things of one decade that agree must always be one person's, from the tags alone; the playtest proves it. The words are clues on top: a person's four things must name the same job, people or places, so reading them helps, but they never replace the tags. After changing an owner's colour, sign, name or station run `node tools/deal.mjs` and paste its lines into `DEAL` in `marks.js`.
- The desk has no limit. The first public version had one, and it filled with things nobody could place.
- After changing a price run `node tools/balance.mjs`. The careful bot only knows what it has seen and heard, like a player; keep it honest.
- Never break old saves: `Game.fromJSON` repairs missing fields, so add new state with a default there.

## Done means
- `tools/verify.sh` passes: syntax check, the playtest (rules and bot runs), the web build (under 10 MB) and the browser smoke test, where the bot plays a whole run by clicking the real interface with no script errors.
- Look at the screenshots in `build/screens/` before calling a visual change done.
- The playtest bot (`game/js/bot.js`) still plays the real mechanic. When the mechanic changes, update the bot and keep (or add) checks. Never delete a check to get green.
- `itch/cover.png` (630x500) is up to date: run `node tools/cover.mjs` after art changes. The studio PC uploads it to itch.io by itself within 15 minutes of the change reaching `main`, so never ask the person to upload it.
- `itch/screenshots/`: run `node tools/store_shots.mjs` after a visible change (Parcel must not be in them).
- `itch/embed.json` holds the itch.io embed size (default 1280x720). Keep it matching the game's layout; the studio PC applies it to the itch.io page automatically.
- `itch/page.json` is the itch.io store page: `tagline`, `genre` (action, adventure, puzzle, platformer, shooter, simulation, strategy, survival, rpg, other, ...), up to 10 `tags` (itch.io tag slugs people search, such as `roguelite` or `pixel-art`; not the genre or platform) and `description` (blank lines split paragraphs, `## ` starts a heading, `- ` lines make a list). Write it from `GAME.md`. The studio PC applies it automatically.
- `itch/devlog/YYYY-MM-DD-short-name.md` tells players about an update. Add one in the same change whenever the game is public on itch.io and a player would notice what is new or fixed. Leave it out for internal, docs or store page work and before the game is public. The studio PC publishes it as an itch.io devlog by itself once that build is live, so never post by hand. The file starts with a `---` line, `title: ...`, `type: general` (`major` only for real new content, never for fixes) and another `---` line, then the text (same markup as the `page.json` description, plus `**bold**`). Keep it short and in plain words for players: what changed and what they had complained about. Only claim what this update contains and you have checked, and name known problems that are still open. One file per update; a posted file is never posted again.
- Work on a `claude/*` branch and push it. A green build of the branch ships it: `automerge.yml` merges its PR, or opens one itself (or merges the branch straight into main) when none is open, and `main` auto-ships to itch.io. Open a PR when your session can; it is fine if it cannot. Never ask the person to click or merge. To keep a branch from shipping, open it as a draft PR or label its PR `hold`.

## Git
- Small commits with plain messages. PR description: what changed, how it was verified (paste the playtest output).
