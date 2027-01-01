---
name: balance
description: Lets bots play many matches of a game made with Boardgame Studio, and says what the numbers mean for the design - whether a seat, a strategy or a card is too strong, how long a match is, how often it is close. Use it when somebody asks whether their game is fair or balanced, wants to compare two versions of a rule or two bots, asks for a simulation, or wants a report of one explained.
license: MIT
---

# Balance

## First the question

Say what you want to find out, and which number would answer it, before you run anything. "Is it fair?" is mostly: does each seat win about equally often, when equally good bots play?

## Run it

```sh
pnpm exec bgs simulate --matches 1000 --bots <id>
pnpm exec bgs simulate --matches 1000 --bots <id>,Random
```

- `--bots` has one bot for each seat, or one for all seats. The IDs are in `core/src/bots/index.ts`, and `Random` is always there.
- `--players <n>` for each number of players that the game allows. `--options '{"target":50}'` for an option of the game.
- The bots change their seats after each match, so that a strong seat does not look like a strong bot.
- `--seed <text>` gives the same matches again. To compare two versions of a rule, use the same seed and the same bots.
- It ends with the code 1 when a match failed. Then repair that first: the other numbers do not count.

It prints a summary, and the path of a report. The whole report is long, because it has a row for each match. This shows the seats, the bots, and the averages of all numbers, also those of the game itself. It takes several reports, to compare them, or their folder. The script is in the folder of this skill:

```sh
node "<folder of this skill>/scripts/summary.mjs" "<report>.json" "<other report>.json"
```

The Studio shows the same report with charts, on the page Simulation Lab.

## What winners do

A second program finds out which choices go together with winning, and which ones are rare:

```sh
node "<folder of this skill>/scripts/factors.mjs" "<report>.json"
```

It works with every game, and needs no metrics: it plays the matches of the report again, with the build beside it, and counts what the events say about each player. So it sees only what the events tell. `wins` is 1.00 when a choice goes with as many wins as luck gives, and `sure` says from about 3 on that it is hardly luck. The names in the list are those of the events and their fields in this game. Read `core/src/rules` for what they mean. `--only <text>` shows some of the rows.

What never happened has no row, so compare the list with what the rules offer. In a game that all win or lose together, it says nothing about winning.

## Read it

- **Say how many matches it had, and the range,** and not only the middle. With 200 matches, 55% can still be a fair game. With 1,000 it is about 3 points to each side. If a decision depends on less than that, play more.
- **Bots are not people.** They show that something is broken, and never that it is fun. A game that is fair for weak bots can be unfair for good players, so say which bots played.
- **A better bot against `Random` shows skill:** when it hardly wins more, the choices matter little, or the bot is weak. Look at the bot before you blame the game.
- **Look at the length and the choices too:** matches that never seem to end, turns with only one legal move, a leader who always wins.

## Then the design

Name what you found, what it means for the players, and one or two small changes that could help. The designer chooses. Change one thing at a time, and run the same experiment again. For several rounds of that, follow the skill `iterate`. The skill `rules` says how to change rules.

For a number that the report does not have, such as gold or rounds, add a metric in `core/src/metrics`. The guide `node_modules/@boardgame-studio/studio-cli/guides/METRICS.md` explains it, or `GAME_SDK.md` there in older packages.

`--upload` and `bgs upload` send a report to the platform. Use them only when the designer asks for that.
