# Game design: Unclaimed

- **Title:** Unclaimed
- **One-line pitch:** Sort 5,000 lost things and find out whose they were.
- **Where it comes from:** one of three games picked from the December 2026 market review; z approved it on 2026-12-22. The lane is crowded with tidy-up games. The giant pile and sorting by OWNER are the difference, so matching stays the player's job and tools only speed up carrying and searching.
- **Core verb:** sort. Two kinds of it, side by side:
  1. *Hands:* hold on a plain thing and sweep over more of its kind (12 kinds). Let go and they fly to the shelf. A full armful pays more.
  2. *Head:* tagged things belonged to somebody. Four of them share an owner. Read them, put them in a box, tie it up. Right: the owner comes to the window with a short story, a tip and +3% on all pay. Wrong: you hear which marks do not agree, the box stays as it is, and whoever had two or more things in it no longer pays the first-try bonus. It never sticks to the box.
- **Loop (1 to 3 minutes):** sweep a patch clear, new tags show, match a box, somebody comes, buy a tool.
- **The pile:** exactly 5,000 things, always counting down in the top bar. Built in shells: the 2020s outside, the 1910s at the core. 492 are tagged: 120 people x 4, and 12 for the Passenger.
- **Fair puzzles:** marks are a colour, a sign, initials and a station; a tag shows two or three. Two tags of one decade may agree by accident, three never do, so a box of four that agree is always right (dealt by `tools/deal.mjs`, proved by the playtest). The words on a card are clues, never the proof: a person's four things name the same job, people and places, so reading tells you where to look, and the marks settle it. The letter and the first hints say so. The first version only promised one way to sort a whole decade, and players' sensible boxes were refused.
- **Pay:** a person's tip is never less than two full armfuls of things as old as theirs, so matching is always worth the time.
- **Voice:** plain and concrete. Names, handwriting, repairs, prices; things that mention each other. No epigrams. Players found the first texts bland and abstract; those are kept in `docs/old-texts`.
- **Notes from the town:** after two people have come, two notes hang on the wall. Each asks for about two armfuls of one kind and gives one of three boosts: double pay, big lights (every buried tag of the current years glows for 25 s) or spare hands (six armfuls hold twice as much). Pick one; only your own sweeping counts; a note can't get stuck. They give sweeping a direction and a choice.
- **Words, dates and drawings agree:** a name never says another colour than the drawing, nothing was handed in before 1911 or before a year its owner's story speaks of (the playtest checks it).
- **The desk** never fills. It is laid out by decade and sorts itself into piles by a mark the player picks. Nothing slides while the pointer is over the panel. A double click sends a thing to the box used last, or back.
- **Tools (11):** bigger hands, longer arms, neat stacks, deep pockets (tagged things in your path come along, from the years being worked on), another box, label gun, lamp (buried tags of the newest unfinished decade and the one before it glow; a click pulls one out, a drag still sweeps what lies on top), Parcel the dog (digs up another thing of the same person, always; his rest is the price), trolley (more kinds per sweep), pneumatic tube (shelves the kind you point it at, slower than your hands; moves on by itself when none lie on top, and catches up on up to ten minutes with the page out of sight), night rate.
- **The Passenger:** things with a lantern and no date, one per decade, go in a long box. When the floor is clear he comes at ten to six. That is the ending. It is shown again after a reload until it has been read to the end, and a button on the desk opens it any time after.
- **Time:** the window goes from night to sunrise and the clock from ten to six as the pile shrinks. There is no timer and no way to lose, and the opening letter says so.
- **Look:** night-time railway poster: deep green, brass, lamplight, flat shapes drawn in code.
- **Sound:** all synthesized: paper, wood, brass bell, a slow small-hours piano waltz.
- **Out of scope:** earnings while the page is closed, prestige, customers with patience, online features.
- **Pace (careful bot):** first tool within 90 seconds, first person in the first minutes, the whole night in about 70 minutes, a person one to two hours. A bot that looks at one mark only gets almost nobody.
