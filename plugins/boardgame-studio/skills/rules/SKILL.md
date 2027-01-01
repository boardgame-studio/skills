---
name: rules
description: Writes and changes the rules, bots, metrics, options, tutorial and tests of a game made with Boardgame Studio, in its core folder. Use it in a project with a game.json of Boardgame Studio whenever the rules of the game, what a player may see, a computer player, scoring, or a test of them is written, changed, repaired or explained.
license: MIT
---

# The rules of a game

## Read first

The guides come with the game, in the version that it uses:

- `node_modules/@boardgame-studio/studio-cli/guides/GAME_SDK.md`: rules and options. Read it before you write rules for the first time in a conversation, and do not work from memory. The packages are young, and change often.
- `…/guides/BOTS.md`, `METRICS.md`, `TEACHING.md` and `TESTING.md`: each about its part. When they are missing, `GAME_SDK.md` has all of it.
- `…/guides/GAME_FOLDER.md`: `game.json`, and the place of each part.
- `…/guides/PLUGINS.md`: packages with parts for games, such as playing cards.

In a repository with several games, `node_modules` can be in a folder above. When the guides are missing, the packages are older: read https://github.com/boardgame-studio/core/tree/main/docs, and trust the types in `node_modules/@boardgame-studio/sdk` where they differ.

Then read `game.json`, `docs/DESIGN.md` if it exists, and the files that you will change. Follow the style of the code that is there.

## The files

| Path                         | What it is                                                   |
| ---------------------------- | ------------------------------------------------------------ |
| `core/src/rules/index.ts`    | The rules. The default export is the definition of the game  |
| `core/src/bots/index.ts`     | The bots, listed with `defineBots`. It is found by its place |
| `core/src/metrics/index.ts`  | What the reports of matches measure                          |
| `core/src/tutorial/index.ts` | A tutorial                                                   |
| `core/test/`                 | Tests, which need no browser                                 |
| `docs/guides/rules.md`       | The rules for the players                                    |

## What must hold

- **The same moves give the same match.** Random numbers come only from `random` of the context. No `Math.random()`, no clock, no `localeCompare`, and no variable that changes outside a function.
- **The state is plain JSON,** and is never changed in place. No `Map`, `Set`, `Date`, class or `undefined`.
- **A secret never leaves the core.** Whatever is in a view, an event, an error or an action is in the browser of that player. Filter the events as well as the view, and give a hidden card no ID that can be followed.
- **An illegal move is refused with `reject`.** Only a bug throws.
- **There is always a move, and always an end.** Think of an empty deck, a player who can do nothing, and a tie.
- **`getAvailableActions` lists every legal move,** from the view alone. Bots, simulations and the client need it.
- **Raise `version` of the definition** when the same moves could end differently, or when old matches cannot be read. A new game that nobody has played yet stays at 1.

## Tests

Change them with the rules. Every game has a test with `checkGame`, which plays many matches. Give it `invariants`, such as the number of cards, and for hidden things `secrets`. Add tests for the setup, each kind of move, the refusals, the end and a tie.

Write what the design says into the test, and not what the code does. When a test fails, find out which of the two is wrong. Never weaken a test only to make it pass.

## A bot

It gets the view and the legal moves, as a player does, and never the state. One that plays sensibly is enough for a start: it takes what wins now, avoids what loses, and otherwise chooses by a simple value. It must beat `Random` clearly.

## Work in small steps

Write each file with the tool for files, and not many of them with one long command. Such a command is often refused, and then nothing is written.

## Check it

```sh
pnpm typecheck
pnpm --filter ./core test
pnpm exec bgs build --keep
```

The build also plays a match. In a repository with several games, look at the scripts in its `package.json` instead, and give `bgs` the folder of the game. Repair what fails, and say what you did not check.

For questions of numbers, such as a seat that wins too often, follow the skill `balance`. It has a program that reads the reports.

## Leave alone

- `.env` files and everything else with secrets.
- `bgs login`, `bgs upload` and the option `--upload` send things to the platform. Use them only when the designer asks for exactly that.
- Add a package only after a yes. Say what it is for.
