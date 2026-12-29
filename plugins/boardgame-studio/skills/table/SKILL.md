---
name: table
description: Makes and improves the table that players see and use in a game made with Boardgame Studio, the client in client/dom - layout, cards and pieces, moves by tap, drag and keyboard, animations, phone screens and accessibility. Use it in a project with a game.json of Boardgame Studio whenever the look, the controls, the texts on the screen, or a test of the client is written, changed or repaired.
license: MIT
---

# The table

## Read first

They come with the game, in `node_modules/@boardgame-studio/studio-cli/guides`:

- `CLIENTS.md`: what a client gets and sends, with a whole example.
- `ACCESSIBILITY.md`: what a client must do for keyboards and screen readers.
- `PLUGINS.md`: finished parts, such as playing cards and sounds.

When they are missing, read https://github.com/boardgame-studio/core/tree/main/docs. Then read the view, the commands and the events in `core/src/rules`, and the client that is there: `client/dom/src/board.ts` and `index.ts`.

## What a player needs

Show all that they need to decide, without a click: whose turn it is, what they can do now, what just happened, and at the end who won and why. Show the hand, the points and the size of a deck where a player looks for them.

- Begin with text and shapes. Pictures come later, when the game is good.
- It works at 360 pixels wide, without scrolling to the side, and each button is at least 44 pixels high.
- The table scrolls by itself. The host gives it an element of a fixed size, and cuts off what is larger. So its outermost element has `height: 100%` and `overflow: auto`, and nothing around a part that can grow hides its overflow.
- It also uses a wide screen: the background fills the whole element of the host, and what a player needs for the decision, also about the others, is there without scrolling at 1280 × 720. A phone layout in the middle of an empty page is not enough.
- On a phone, the choice and the button that sends it are visible together, without scrolling. Make other parts smaller, or put them below.
- Each player has the color of `colors` in the update, together with their name. It is only there when `game.json` has a list `colors`, such as `[{ "id": "blue", "name": "Blue", "value": "#1e88e5" }]`, with at least one for each player. Add it if it is missing, so that the pieces match the names above the table.
- It works with the keyboard alone, and each thing has a name that says what it is.
- A color never says something alone. Add a word or a shape.
- What cannot be used now is quieter, but numbers in it stay easy to read.
- Draw signs as shapes or images. An emoji looks different on each computer.
- Animations are short, and respect `prefers-reduced-motion`.

## What must hold

- **Draw from the view,** and keep no state of the game besides the newest update. The picture is the same without the events, because a replay can start anywhere.
- **Offer only the moves in `actions`.** The client has no rules of its own. If it needs something that the view does not have, add it to the view in the core, when this player may know it.
- **Report every update with `reportShown`,** after its animations, also when nothing new shows. Otherwise the match waits.
- **Show a refusal** with its message.
- **`stop()` removes all** that the client made, also timers and listeners.
- The page has no internet. Pictures, sounds and fonts are files in `client/assets`, and the designer must be allowed to use them.

## Check it

```sh
pnpm typecheck
pnpm exec bgs build --keep
pnpm --filter ./client/dom test
```

The last one needs a browser of Playwright. When it is missing, `pnpm --filter ./client/dom exec playwright install chromium` downloads it, more than 100 MB. Ask before that. After a no, say that these tests did not run.

One of these tests uses `checkPhone` of `@boardgame-studio/renderer-testkit`, after `await page.viewport(360, 640)`. It fails when something goes over the side, cannot be reached by scrolling, or is too small to tap. Give it views from the start, from late in a match with the most on the table, and with the result. Setting only the size of the page tests no phone, because `startRenderer` draws in an element of 1000 × 700. `checkPhone` came with version 0.1.0-next.46: in a game with older packages, leave this test out, and say so.

Then look at it. `pnpm dev` opens the game in the browser, and it runs until you stop it. With a tool for the browser, play some turns at 360 and at 1280 pixels, and look at the pictures. The tests of the client can also take them, in the browser that they use. Without one, ask the designer to play, and say what you have not seen yourself.
