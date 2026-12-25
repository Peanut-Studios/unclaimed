# Game design: Unclaimed

- **Title:** Unclaimed
- **One-line pitch:** Sort 5,000 lost things and find out whose they were.
- **Where it comes from:** one of three games picked from the December 2026 market review; z approved it on 2026-12-22. The lane is crowded with tidy-up games. The giant pile and sorting by OWNER are the difference, so matching stays the player's job and tools only speed up carrying and searching.
- **Core verb:** sort. Two kinds of it, side by side:
  1. *Hands:* hold on a plain thing and sweep over more of its kind (12 kinds). Let go and they fly to the shelf. A full armful pays more.
  2. *Head:* tagged things belonged to somebody. Four of them share an owner. Read them, put them in a box, tie it up. Right: the owner comes to the window with a short story, a tip and +3% on all pay. Wrong: you hear which marks do not agree, and the second time the odd ones go back to the desk.
- **Loop (1 to 3 minutes):** sweep a patch clear, new tags show, match a box, somebody comes, buy a tool.
- **The pile:** exactly 5,000 things, always counting down in the top bar. Built in shells: the 2020s outside, the 1910s at the core. 492 are tagged: 120 people x 4, and 12 for the Passenger.
- **Fair puzzles:** marks are a colour, a sign, initials and a station; a tag shows two or three. Two tags of one decade may agree by accident, three never do, so a box of four that agree is always right (dealt by `tools/deal.mjs`, proved by the playtest). The words on a card are flavour and never needed. The first version only promised one way to sort a whole decade, and players' sensible boxes were refused.
- **The desk** never fills. It is laid out by decade and sorts itself into piles by a mark the player picks.
- **Tools (11):** bigger hands, longer arms, neat stacks, deep pockets (tagged things in your path come along), another box, label gun, lamp (buried tags glow), Parcel the dog (digs up another thing of the same person, always; his rest is the price), trolley (more kinds per sweep), pneumatic tube (shelves the kind you point it at, slower than your hands), night rate.
- **The Passenger:** things with a lantern and no date, one per decade, go in a long box. When the floor is clear he comes at ten to six. That is the ending.
- **Time:** the window goes from night to sunrise and the clock from ten to six as the pile shrinks. There is no timer and no way to lose, and the opening letter says so.
- **Look:** night-time railway poster: deep green, brass, lamplight, flat shapes drawn in code.
- **Sound:** all synthesized: paper, wood, brass bell, a slow small-hours piano waltz.
- **Out of scope:** offline earnings, prestige, customers with patience, online features.
- **Pace (careful bot):** first tool within 90 seconds, first person in the first minutes, the whole night in about 70 minutes, a person one to two hours. A bot that looks at one mark only gets almost nobody.
