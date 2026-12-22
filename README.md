# LED Sports Games

Eight handheld-style sports games by **[Joshua Rosenfeld](https://playmycrm.com)**, inspired by the red LED handhelds of the 1970s. Football, Baseball, Basketball, Soccer, Hockey, Tennis, Boxing and Racing.

Play them, study them, change them, or build your own device around them. They are plain JavaScript with nothing to install.

> **Free for personal, noncommercial use only.** You may not sell them, put them in anything that makes money, or use them in anything that competes with the author, even for free. Joshua Rosenfeld's name must stay. This is source-available, not open source. Read [LICENSE.md](LICENSE.md) before you use them.

![Four of the games](preview.jpg)

## Play

The quickest way is `standalone/`. Each file there is one whole game. Download it and open it in a browser.

To run the source instead, serve this folder and open `index.html`:

```
npx serve .
```

| Key | Does |
|---|---|
| Arrows | D-pad |
| X | A button |
| Z | B button |
| P | Pause |

Every game has three modes. Solo is a short challenge that gets harder each time you win. VS CPU is a full game. Endless keeps speeding up until you lose.

## What is where

| Path | What it is |
|---|---|
| `games/<name>/rules.js` | The game itself. No browser code at all |
| `games/<name>/screen.js` | Draws it as red lights on a canvas |
| `games/<name>/game.js` | Joins the two to the simple controls |
| `core/player.js` | The controls: six buttons, a keyboard and beeps |
| `core/led.js` | The lights and digits |
| `core/court.js` | The rules that Basketball and Soccer share |
| `standalone/` | Each game in a single file |

To take just one game from source, copy its folder and `core/`, and keep the two in the same places. Take LICENSE.md with you.

## Build your own device

`rules.js` only needs a clock and six buttons, so it runs on anything that runs JavaScript, such as a Raspberry Pi with real LEDs. Each game has the same four functions:

```js
import {racing,racingInput,racingAdvance,racingPrompt} from './games/racing/rules.js'

const state = racing('solo')          // or 'versus' or 'ranked', which is Endless
racingInput(state, 'a')               // a, b, up, down, left or right
racingAdvance(state, 10)              // move time on by 10 milliseconds
console.log(racingPrompt(state))      // a short line that tells the player what to do
```

Then read `state` and light your lamps. `state.finish` is true when the game is over, and `state.win` says who won. Input and advance return the name of a sound, such as `step` or `touchdown`, or nothing.

| Game | Lights to show |
|---|---|
| Football | `col`, `lane`, `foes` on a field of 9 by 3 |
| Baseball | `phase`, `bases`, `men`, `run`, `land`. `flight(state)` says how far the pitch has come |
| Basketball | `att`, `def`, `h` (who has the ball) on a court of 5 by 7 |
| Soccer | `att`, `def`, `h`, `keep` on a field of 9 by 5 |
| Hockey | `spots`, `h`, `def`, `net` on a rink of 5 by 7 |
| Tennis | `x`, `foe`, `from`, `to`, `u` (0 to 1, how far the ball has come) |
| Boxing | `you` and `foe`, each with `guard`, `arm`, `stun` and `lean` |
| Racing | `lane`, `gear`, `rev`, `dist`, `cars` |

Each `screen.js` is a worked example of turning those numbers into lights. `examples/terminal.js` plays Racing in a terminal, with no browser:

```
node examples/terminal.js
```

Near the top of every `rules.js` is a `tune` object that sets the difficulty.

## Changing it

`node test.js` plays every game with random buttons and checks that nothing breaks. `npm install` then `npm run build` makes the `standalone/` files again.

## Want to sell something?

You need permission first. Write to support@playmycrm.com.

---

Made by Joshua Rosenfeld. Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
