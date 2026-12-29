# Skills for Boardgame Studio

Make a board game with your own Claude. These skills teach Claude how games for [Boardgame Studio](https://github.com/boardgame-studio/core) are made, checked and balanced.

They are in development, like the Studio.

| Skill      | What it does                                                        |
| ---------- | ------------------------------------------------------------------- |
| `new-game` | Leads from an idea to a first game that you can play, in four steps |
| `design`   | Turns an idea, or your own rules, into one page that you approve    |
| `rules`    | Writes and changes the rules, the bots and their tests              |
| `table`    | Makes what the players see and use                                  |
| `balance`  | Lets bots play many matches, and says what the numbers mean         |

## In Claude Code

```sh
claude plugin marketplace add boardgame-studio/skills
claude plugin install boardgame-studio@boardgame-studio
```

Then start Claude Code in the folder of your game, or in an empty one, and say what you want, or type `/boardgame-studio:new-game`. You need Node.js 24 and pnpm.

Claude Code changes the real files of your game. The skills offer to keep each step with git, so that you can go back.

## In the Claude app

The skill `design` needs no project, so it also works in a chat. Make a ZIP of its folder, and upload it where Claude has your skills. The others need the files of a game, and so Claude Code.

## Try them from this folder

```sh
claude --plugin-dir plugins/boardgame-studio
```

Boardgame Studio is not made by Anthropic. Claude works here with your own plan or key.
