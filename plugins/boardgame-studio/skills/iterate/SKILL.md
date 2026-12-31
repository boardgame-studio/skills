---
name: iterate
description: Improves the balance of a game made with Boardgame Studio in rounds - measure, find what is too strong and what nobody uses, change one thing, make a new build, record named simulations, compare, and go on. Use it when a designer wants to improve or balance their game step by step, asks for iterations or several rounds of changes, asks which choices win or lose, which parts of the game nobody uses, or how much the starting place matters. For one question about a report, use balance.
license: MIT
---

# Improve a game in rounds

Each round changes one thing, and leaves a build and simulations that the designer can open in the Studio. So they can follow what you did, play any version, and go back.

It works for any game. The words below are examples: use those of the game in front of you, take your ideas from its own design and numbers, and leave out what it does not have, such as an order of play. Never carry over a solution because it helped another game.

Read the skill `balance` first. It says how to run and read a simulation, and has both programs that this one uses. The skill `rules` says how to change the rules.

## Agree on the frame

Find out, and ask only what is not said already:

- What should become better: fair starting places, more use of something that players ignore, closer or shorter matches.
- How many rounds. Five is a good number.
- What must stay. Read `docs/DESIGN.md`: a rule that the designer decided is not yours to change. When you may change numbers but not rules, a new rule needs a yes.

Look at `git status`, and work on a branch. Commit each round, so that each one can be taken back.

## Before the first round

1. **Choose the bot.** Use the best one of the game, in all seats. When it cannot use a part of the rules, repair the bot first: otherwise you measure the bot and not the game.
2. **Measure what matters.** A report compares seats, and a seat is not always the place in the order of play. When the game draws the order, add a measure of kind `word` for the starting place, `perPlayer`. A game has at most 50 measures. The program below needs none for what the events already say.
3. **Record the start** as round 0, with its own build. Without it, there is nothing to compare with.

## A round

1. **Change one thing.** One idea, which can be several numbers, such as "what nobody chooses gets cheaper". Write down what you expect before you see the result.
2. **Run the tests.** Check that all of the change went in before you build. A build with half a change has a wrong name, and its numbers mislead.
3. **Make a new build.** `pnpm exec bgs build --minor` raises the version in `game.json`. Never build again over a version that has simulations: they belong to that build.
4. **Record 100 matches** for each number of players that the game allows, one run after the other, because each uses all processor cores:

   ```sh
   pnpm exec bgs simulate --matches 100 --bots <best bot> --players <n> --seed <game>-<n> --name round-2-<n>p
   ```

   Take the same seed in each round. Then the start is the same, and more of the difference comes from your change.

5. **Give it a title** that says what changed. The Studio shows the text of a file beside the report, `.bgs/<version>/simulations/round-2-<n>p.title.txt`: `Round 2: <what changed>, <n> players`.
6. **Compare** with the round before, with the programs of `balance`:

   ```sh
   node "<folder of balance>/scripts/summary.mjs" <reports>
   node "<folder of balance>/scripts/factors.mjs" <reports of one round>
   ```

7. **Decide the next round** from what you saw. A change that went too far is a result too: say it, and go half of the way back.

## What to look for

- **Nobody does it:** a choice that is missing in the list, or is there in few matches. Compare the list with everything that the rules offer, because what never happened has no row. First ask whether the bot understands it.
- **Everybody does it:** the same choice in each match is no choice.
- **It wins too often or too rarely:** see `sure` in the list, and whether it holds in several rounds.
- **The starting place,** when the players do not all begin alike: see below.
- **The gap** between the first and the second. A change can be fair, and still let the leader run away.

## Be careful

- **100 matches are few.** With 4 players, a place that wins 25% can show 17% or 33% by luck. Decide about places with 300 matches or more, or put the rounds together in which nothing about them changed.
- **Look at many rows, and some are lucky.** Of 30 rows, one or two look strong for no reason.
- **What winners do is not always why they win.** Whoever leads can afford more. Change it, and see whether the matches change.
- **Bots jump.** When two things are worth nearly the same, the smallest change can move all bots from one to the other. People do not play like that. Aim for "about the same", and not for a number where the bots split.
- **Do the starting places last,** because every other change moves them. Measure them once with the same start for everybody: that is what a place is worth. Then even it out with something that the game already has, and measure again with new seeds.

## At the end

Write `docs/BALANCE.md`: for each round the version, what changed and why, what you expected and what happened, in one table with the same numbers for all rounds. Then what is still open, and what only people can say.

Bring `docs/DESIGN.md` and the rules for the players up to date. Tell the designer in a few sentences what became better, what became worse, and which decisions are theirs. The builds stay on this computer: `--upload` is only for when they ask.
