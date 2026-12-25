# Unclaimed

A night in a railway Lost Property office. 5,000 things lie in one pile; 120 people never came back for theirs. Shelve the ordinary things by the armful, work out which four tagged things had the same owner, and box them up: that person comes to the window. A cozy sorting incremental with a real ending, one to two hours long.

`GAME.md` is the design and the scope, `docs/ARCHITECTURE.md` the contract between modules, `CLAUDE.md` the repo rules. Plain JavaScript modules, HTML and CSS: no engine, no build step, `game/` is the web build.

## Commands
```bash
npm run dev                    # serve game/ on http://127.0.0.1:8080/ (?new ignores the save, ?seed=1 fixes the dice, ?manual stops the clock)
node tests/playtest.mjs        # rules, proof that tags that agree are right, whole games by a careful and a careless bot
node tests/smoke.mjs           # the bot plays a whole night in Chromium by mouse; screenshots in build/screens
tools/verify.sh                # everything above, the sound check and the web build
node tools/balance.mjs         # the timeline of a bot game (add "1 careless" for the guesser)
node tools/deal.mjs            # deals the marks on the tags again, after changing a person
node tools/audio_check.mjs     # loudness and start time of every sound
node tools/cpu_check.mjs       # how hard the page works when idle, sweeping, with lamp and tube
node tools/sheet.mjs things    # contact sheet of all drawings (or: people)
node tools/cover.mjs           # itch/cover.png from tools/cover.html
```
