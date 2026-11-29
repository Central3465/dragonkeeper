# 🐉 Dragonkeeper

**A small fantasy kingdom where you grow dragon fruit, raise a dragon of questionable temperament, and carry on regardless.**

Dragonkeeper is a browser-based farming and dragon-raising game built with JavaScript and [Phaser](https://phaser.io). You tend your crops, trade with Batticus at the market stall, fetch the odd durian, and try to keep a small dragon fed, healthy and reasonably happy. It is all very wholesome, right up until the dragon gets hungry.

> **Fair warning:** this is a work in progress. Things break occasionally. Dragons are notoriously difficult to manage, and so, it turns out, is software.

---

## Table of contents

- [What is in the game](#what-is-in-the-game)
- [Controls](#controls)
- [Getting started](#getting-started)
- [Saving your progress](#saving-your-progress)
- [How it is built](#how-it-is-built)
- [Known issues and other inconveniences](#known-issues-and-other-inconveniences)
- [Contributing](#contributing)
- [Project status](#project-status)
- [Licence](#licence)
- [Acknowledgements](#acknowledgements)

---

## What is in the game

### 🗺️ Exploration

- A top-down world to wander about in. It is currently a randomly generated arrangement of trees and rocks along one long road, so do not expect to get lost. Expect to get bored, perhaps, but not lost.
- Move with **WASD** or the **arrow keys**. Mobile support may or may not arrive, a bit like the bus.
- A camera that follows you smoothly, which is more than can be said for most of the bus.
- A day and night cycle. A full day lasts two minutes, which is just long enough to plan something and not quite long enough to finish it.

### 🌱 Farming

- Start with a handful of dragon fruit seeds and six dirt plots.
- Plant seeds, water them, and wait. Crops keep growing while you are off doing something else. The soil is patient; you are welcome to be too.
- Harvest your dragon fruit and keep an eye on your inventory: seeds, fruit, coins and durians.
- Buy extra plots from the merchant for 40 coins each, up to a maximum of 24. Plots can be refunded, should you come to regret your life choices.

### 🛒 The merchant

- Sell dragon fruit for 12 coins each.
- Buy seeds for 5 coins each.
- Buy a farm plot for 40 coins.

The merchant is not a charity. He will, however, take your fruit and your money with a smile, which is more than most people do.

### 📜 Quests

Batticus at the quest board has jobs for you. The pay is decent, the instructions are occasionally cryptic.

| Quest | Objective | Reward |
| :--- | :--- | :--- |
| **First Harvest** | Harvest three dragon fruits for an important event Batticus absolutely must attend | 30 coins, 2 seeds |
| **The Smelly Fruit** | Gather two durians. Do not ask what for | 50 coins, 3 seeds |

More quests are planned. Nothing is promised, but the dragon is hopeful.

### 🍈 Foraging

- Durians grow wild in the world and can be collected by standing near them and interacting.
- Durians are, by all accounts, a noble fruit with a regrettable smell. You will notice it. So will everyone else.
- A durian can be used to heal your dragon, which is a fair trade for the aroma.

### 🐲 Your dragon

- Hatch a dragon egg and raise it from a tiny hatchling into something rather more alarming.
- Keep an eye on its **hunger**, **happiness** and **health**. These change over time, so checking in once is not a plan.
- **Feed** it dragon fruit. Moderation is advised. The dragon will refuse a meal when it is already full and will make its disapproval known, so you cannot overfeed it. You can, however, feel rather judged.
- **Pet** it. Dragons appreciate affection, though not on a schedule, and not while they are starving.
- **Play fetch** with it. Throw the ball, watch it bound off, and wait. It will bring the ball back eventually, usually when you have stopped watching.
- **Heal** it with a durian when its health is low.
- Keep it well and it grows. Neglect it and it becomes a rather sulky lizard with a grudge.

---

## Controls

| Key            | Action                                  |
| :------------- | :-------------------------------------- |
| W / A / S / D  | Move                                    |
| Arrow keys     | Move                                    |
| E              | Interact (plant, harvest, collect, dragon, etc.) |
| 1              | Sell dragon fruit (at the merchant)     |
| 2              | Buy seeds (at the merchant)             |
| 3              | Buy a farm plot (at the merchant)       |
| Enter          | Accept a quest                          |
| Esc            | Close menus and quest dialogue          |
| F5             | Manual save                             |

Interactions are context-sensitive. Stand close to the thing you want to interact with and look for the prompt. If there is no prompt, you are not close enough, and the dragon is not impressed either.

---

## Getting started

Want to run Dragonkeeper on your own machine? Splendid. It is not complicated, which is rather the point.

### Requirements

- [Node.js](https://nodejs.org) (with npm, which comes along for the ride)
- A reasonably modern web browser. If your browser was last updated during the reign of a previous monarch, it may need a word.

### Installation

Clone the repository:

```bash
git clone https://github.com/Central3465/dragonkeeper.git
```

Move into the project directory:

```bash
cd dragonkeeper
```

Install the dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Vite will print a local address, usually:

```
http://localhost:5173
```

Open it in your browser, and carry on.

### Production build

To create a production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

---

## Saving your progress

Your game is saved **in your browser**, using `localStorage`. Nothing is uploaded anywhere.

- **Autosave** happens every 10 seconds, and after important actions.
- **Manual save** is available with **F5**, should you prefer the reassurance.
- Your position, inventory, crops, plots, dragon and quest progress are all restored when you return.

The practical upshot:

- **No account.** No sign-up, no email address, no password, no logging in. Just open the game and play.
- **No cloud.** Your dragon's adventures are not being sent off to live on some large computer somewhere.
- **No sync.** Your laptop and your phone will not know about each other's dragons. This is a feature for the dragon and a problem for your sense of continuity.
- **Mind the browser.** Clearing your browser data, using a different browser, or playing in a private window can make your progress disappear. Chrome will not know what you did in Edge, and Edge will not tell it.

If the game is hosted online, the hosting provider may still see ordinary technical information, such as your connection details, the same as any website. That is separate from your game progress, which stays on your device.

---

## How it is built

- **JavaScript**: game logic and interactions
- **[Phaser](https://phaser.io)** (v4): game engine and rendering
- **[Vite](https://vitejs.dev)**: development server and build tooling
- **HTML and CSS**: structure and styling
- **Browser `localStorage`**: game persistence

There is no database, no Redis, and no backend. Simplicity is a virtue, and also the only option anyone has had time to build.

Source lives in `src/`, broadly split by feature: `dragon/`, `farm/`, `foraging/`, `quests/`, `shop/`, `save/`, `world/`, and so on. The game scene itself is in `src/scenes/GameScene.js`, which brings the features together like an overworked stage manager.

---

## Known issues and other inconveniences

- The world is currently one long road. It is a road with trees and rocks, but a road nonetheless. Ambition is on the roadmap.
- Mobile controls are not yet a thing. Please do not try to play with your thumbs on the bus. Well, you may, but you will be disappointed.
- The dragon's hunger timer will not wait for you. This is by design, and it is also the reason for the dragon's current mood.
- Saves are local only, so a lost browser is a lost dragon. Back up your save if you care about it. Honestly, that is a good habit for everything.

If you find something else that is broken, the Issues page is the place for it.

---

## Contributing

Please discuss large features with the maintainer before starting on them. Pull requests are very welcome for fixes and small changes, such as typo corrections, bug fixes or colour adjustments. The colour of a crop is a perfectly respectable place to begin.

Before opening a pull request, please:

- Keep it focused and of a reasonable size. One thing at a time, like a sensible dragon keeper.
- Avoid introducing unnecessary dependencies. The `node_modules` folder is already large enough to be its own kingdom.
- Do not commit `node_modules`, build output, or personal save data.
- Test any gameplay change before submitting it. "It compiles" is not the same as "it works", and the dragon will know the difference.
- Explain any significant change to existing mechanics, so the reviewer does not have to discover your new hunger rules by starving a dragon.

If you have used AI to help write code, that is fine, provided you have tested it, understand it, and can say why it works. Pull requests generated entirely by AI, with no human involvement, will be closed. Dragons can spot a shortcut.

### Reporting bugs

Bug reports and feature suggestions are welcome through GitHub Issues. When reporting a bug, please include:

1. What you did, step by step
2. What you expected to happen
3. What actually happened, ideally with a screenshot or the console error

"It broke" is technically a report, but it is not a particularly useful one.

---

## Project status

The project may be archived within a few days. It may also carry on for years, which is the sort of thing one cannot predict with dragons about.

Features are being introduced incrementally. The game is not yet a finished release, and nothing is perfect. Think of it as a farm that is still being fenced.

---

## Licence

MIT. Do what you like with it, provided you keep the licence notice. Attribution is appreciated, a biscuit is optional.

---

## Acknowledgements

- [Phaser](https://phaser.io), for doing the heavy lifting on rendering and input
- [Vite](https://vitejs.dev), for making the development server a pleasure rather than a chore
- Batticus, for the quests, the questionable prices and the enduring faith that you will return with fruit
- Every dragon that has been fed too much, too little, or just right, and survived it
