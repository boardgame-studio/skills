# Skills for Boardgame Studio

Make a board game with your own coding agent. These skills teach it how games for [Boardgame Studio](https://github.com/boardgame-studio/core) are made, checked and balanced.

They are plain Markdown in the open format of [Agent Skills](https://agentskills.io), and belong to no model and no program. They are in development, like the Studio.

| Skill      | What it does                                                            |
| ---------- | ----------------------------------------------------------------------- |
| `new-game` | Leads from an idea to a first game that you can play, in four steps     |
| `design`   | Turns an idea, or your own rules, into one page that you approve        |
| `rules`    | Writes and changes the rules, the bots and their tests                  |
| `table`    | Makes what the players see and use                                      |
| `balance`  | Lets bots play many matches, and says what the numbers mean             |
| `iterate`  | Improves the balance in rounds, each with its own build and simulations |

The skills are for every game. They say how to work, and never how a game should be: ideas, numbers and words of one game belong in the design of that game.

## In any coding agent

1. Copy the folders in `plugins/boardgame-studio/skills` to where your agent looks for skills. Its documentation names the place.
2. Start it in the folder of your game, or in an empty one, and say what you want, such as "I want to make a game about lighthouses".

An agent without skills can read them too: tell it to follow `new-game/SKILL.md`, and where the folder is. You need Node.js 24 and pnpm.

A new game also has an `AGENTS.md` with what an agent must know of its code.

The agent changes the real files of your game. The skills offer to keep each step with git, so that you can go back.

## In Claude Code

It can install them as a plugin, and update them:

```sh
claude plugin marketplace add boardgame-studio/skills
claude plugin install boardgame-studio@boardgame-studio
```

To try them from this folder, use `claude --plugin-dir plugins/boardgame-studio`.

## In a chat

The skill `design` needs no project. Give its `SKILL.md` to a chat, as a skill or as a file. The others need the files of a game, and so a coding agent.

Boardgame Studio is not made by the makers of these agents. You use your own plan or key there.
