---
name: new-game
description: Leads from an idea to a first board game that can be played, in four steps - the design, the rules with a bot, a table to play on, and a playtest - with the designer deciding after each one. Use it first whenever somebody describes a game that they want to make, wants to make a new game with Boardgame Studio, says "continue my game" in a project that is not finished, or comes from the Studio during a guided start, to go on with their own coding agent.
license: MIT
---

# From an idea to a first game

Do one step at a time. After each one, say in a few plain sentences what is there now and what you did not check, and wait for the designer. They may not be a programmer. They can leave out a step, or go back to one.

## Where are we?

Find out before you start, and say it in one line:

| What is there                                                                        | Go on with                                                                           |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| No `game.json` here or above                                                         | A new folder, below                                                                  |
| `.bgs/guide.json` with a `step`                                                      | That step. The Studio keeps it, and names them `design`, `rules`, `table` and `play` |
| No `docs/DESIGN.md`                                                                  | The design                                                                           |
| A design, but the rules in `core/src/rules` are still those of Pig                   | The rules                                                                            |
| Rules that follow the design, but the client only has text and buttons for the moves | The table                                                                            |
| All of that                                                                          | The playtest                                                                         |

If `.bgs/guide.json` exists, write the next step into it when the designer accepted one, as `{"step":"rules"}`, and remove the file when they start to play. Then the Studio is at the same place. Never make this file yourself.

## A new folder

Make it before the design, because the command wants an empty folder. In an empty folder, use `.` as the folder. Otherwise make a new one, with a short name from the idea, never `new-project`. If there is already a design outside of it, move it into `docs` of the new folder.

It needs Node.js 24 and pnpm. When one is missing, say how to get it, and let the designer install it.

```sh
pnpm dlx @boardgame-studio/studio-cli@next create . --name "<name>"
pnpm install
```

The `@next` matters: without it, a very old version comes. Then look whether `node_modules/@boardgame-studio/studio-cli/guides` exists. If it does not, the packages are too old for these skills. That happens in the first day after a release, because pnpm waits before it takes a new version. Say so, and go on with the guides on the web: https://github.com/boardgame-studio/core/tree/main/docs

## A way back

You change the real files of the game. Before the first change, look at `git status`:

- **No repository:** offer to start one in the folder of the game, with a first commit of what is there. Do it only after a yes.
- **Changes that are not committed:** say so, and ask whether to commit them first.
- After a step that the designer accepted, offer a commit.

## The steps

1. **Design.** Follow the skill `design`. The result is `docs/DESIGN.md`, and the designer approves it.
2. **Rules and a bot.** Follow the skill `rules`. Read the design again first, because they may have changed it. The game may have a better name now: change it in `game.json`, in the `id` of the rules, and in the names of the packages. Replace the rules of Pig and their tests, and remove what belongs only to Pig, also in `game.json` and `README.md`. The client only has to build now: a line of text, and a button for each possible move.
3. **A table.** Follow the skill `table`.
4. **A playtest.** The designer plays it: in the Studio on the page Playtest, or with `pnpm dev`, which opens it in the browser. Ask what was fun, what was unclear, and what they would change. Then change one thing, and play again.

## At the end of the rules

Run a simulation as in the skill `balance`: 200 matches of the bot against itself, and 200 against `Random`. Say what the numbers mean for the game, such as a seat that wins too often. If the design needs a decision, name it, and do not take it alone.
