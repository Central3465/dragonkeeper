# Dragonkeeper

**A little fantasy world where you grow crops, raise dragons, and repeat.**

Dragonkeeper is a browser-based fantasing farming and dragon-raising game built with JavaScript and Phaser framework. You can explore the proceduarly generated map, grow dragon fruit, trade with Batticus, complete quests and raise your pet dragon!

It's a work in progress. Things may occasionally break. Dragons are, after all, very difficult to manage.

> For the reviewer who is reviewing this project, no this README is not AI generated so do not return this and ask me to write it myself or why I made this project as that's not needed. Let's not be a dick, shall we?

## Features

There's already quite a bit happening in this little kingdom:

### Explore it

- Explore a large, top-down fantasy world (or not, it's just randomly generated trees and rocks with one long strip of road)
- Character movement with WASD or arrow keys (mobile, maybe or maybe not)
- Randomly / procedurally generated grass, trees and rocks
- Camera that smoothly follows you
- Day and night cycle

### Farming

- Plant dragon fruit seeds
- Water your crops and wait for them to grow
- Harvest dragon fruit
- Manage your seed and fruit inventory
- Crops continue growing while you're away!!!

### Shop

- There's a merchant stall.
- Sell dragon fruit for coins
- Purchase additional seeds (or dirt plots, as currently you only have six)

### Dragon

- Discover and hatch a dragon egg
- Raise the dragon
- Make sure its hunger and happiness is uptodate
- Feed your dragon (don't make it fat)
- Pet your dragon
- Play fetch with it

### Quests

- Visit Batticus at the quest board
- Accept the First Harvest Quest
- Harvest three dragon fruits
- Earn 30 coins and two additional seeds
- More quests are coming soon (maybe)

### Saving system

- Automatic saving every 10 seconds
- Save after important gameplay actions
- Manually save using F5
- Restore your position, inventory, crops, dragon and quest progress

## Controls

Courtesy of https://www.w3schools.com/tools/tool_markdown_table.php table generator.

| Key           | Action                          |
| :------------ | :------------------------------ |
| W / A / S / D | Move                            |
| Arrow Keys    | Move                            |
| 'E            | Interact                        |
| 1             | Sell dragon fruit (at merchant) |
| 2             | Buy seeds (at merchant)         |
| Enter         | Accept quest                    |
| Escape        | Close menus                     |
| F5            | Manually save                   |

Some interactions are context-sensitive. Stand near the relevant object and look for the prompt.

## Getting started

Want to run Dragonkeeper locally? Excellent. Here's how:

### Requirements

- Node.js
- npm
- A reasonably modern web browser

### Installation

Clone the repository:
```bash
git clonse https://github.com/Central3465/dragonkeeper.git
```

Enter the project directory:
```bash
cd dragonkeeper
```

Install dependencies:
```bash
npm install
```

Start development server:
```bash
npm run dev
```

Vite will provide a local URL, usually:
```
http://localhost:5173
```
Open it in your browser and enjoy!

### Production build

To create a production build:
```bash
npm run build
```

To preview the production build locally:
```bash
npm run preview
```

## Technology

It's built using:

- Javascript - Game logic and interactions
- Phaser 4 - Game engine and rendering
- Vite - development server and build tooling
- HTML & CSS - Application structure and styling
- Browser localStorage - local game persistence / database

No PostgreSQL database, redis or backend is required. Simplicity is the best.

## Contributing

Please don't submit "big" features without discussing with me first. Only open a PR if you have the code for a fix or it's a small code change, like a typo or colour change. If you're going to open a PR, ensure your code is tested and it works. If you used AI to generate the code, ensure you test it, you understand it and it works. If you used AI to generate the PR fully with no human intevention, your PR will simply be rejected.

If you're going to open a PR, please follow these rules:
- Keep PRs focused and reasonably sized.
- Avoid introducing unnecessary dependencies.
- Don't commit node_modules or personal save data
- Please test gameplay changes before submitting them
- Explain any significant changes to existing mechanics

Bug reports and feature suggestions are welcome through Github Issues.

Please include reproduction steps when reporting bugs. "It broke" is technically a report, but not a useful one.

## Privacy

Your privacy matters.

I currently use browser localStorage to save game progress.

The above line should be self-explanatory for people with tech knowledge (that's you reading this as why would a normal person know about Github) but if you don't know or are just plain stupid, here's what that means:

"Hey ChatGPT, please explain this to someone like baby"

```
🐉 How does saving work?

Imagine Dragonkeeper is a little notebook where all your adventures are written down.

🏡 Your game lives on your device

Everything you do in Dragonkeeper is saved inside your browser, including:

Your dragon and its statistics.

Your inventory and collected items.

Your character's position.

Your crops and farming progress.

Your quests and achievements.

Think of it as having a little toy box inside your browser. Everything stays there!

👤 No account needed

You don't need to:

Sign up.

Enter your email.

Create a password.

Log in.

Just open the game and play!

☁️ Your saves stay local

Your gameplay progress isn't uploaded to a Dragonkeeper server. It's stored locally on your device instead.

In other words, your dragon's adventures aren't being sent off to live on some big computer somewhere.

💻 Your devices don't share saves

Imagine playing Dragonkeeper on your laptop and then opening it on your phone.

Your phone won't know what happened on your laptop! That's because progress doesn't automatically synchronise between devices.

⚠️ A few things to remember

Clearing browser data: Your saved progress might disappear.

Using another browser: Chrome won't automatically know what you did in Edge.

Private browsing: Your progress might not be saved after closing the window.

🌐 But doesn't the website use the internet?

Yes! If Dragonkeeper is hosted online, the hosting provider may process ordinary technical information, such as connection details, when you visit the website.

However, that's different from uploading your actual game progress.

In short: Your dragon's adventures are saved in your browser, on your device. No account, no cloud saves, no synchronisation. Just you, your browser and a dragon with rather a lot to do.
```

## Project status

Might / will be archived within a few days.

Features are being introduced incrementally and the game is not yet considered a finished release (nothing is perfect).

## License

MIT.

## Acknowledgements

- Phaser
- Vite