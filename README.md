# 🤖 Taskbar Buddies

Two animated pixel-art robots (Claude & ChatGPT) that walk across your Windows taskbar. Click them to open the apps!

---

## Requirements

- **Node.js** (v18 or later): https://nodejs.org/
- **Windows 10/11**

---

## Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Launch the app
npm start
```

---

## How it works

- Two 16×16 pixel-art robot characters walk back and forth above your taskbar
- They **bounce off screen edges** and flip direction
- **Hover** → characters scale up + tooltip appears
- **Click** → speech bubble + opens Claude.ai or ChatGPT.com in a floating window above them
- The overlay is **click-through** on empty areas (you can still use your taskbar normally)

---

## Build a portable .exe (optional)

```bash
npm run build
# Output in ./dist/
```

---

## Customization (index.html)

| Variable | What it does |
|---|---|
| `WALK_SPEED` | How fast characters walk (px/ms) |
| `FRAME_SPEED` | Animation speed (ms per frame) |
| `messages` array | Speech bubble lines when clicked |
| Color constants | Change character color palette |

---

## Troubleshooting

**Characters appear behind taskbar:**
Windows taskbar z-order can vary. Try right-clicking taskbar → "Taskbar settings" → turn off "Automatically hide the taskbar" if enabled.

**App doesn't open on click:**
The app tries `claude://` and `chatgpt://` deep links first, then falls back to opening the website in a floating browser window.

**Characters too small/large:**
Change `const SCALE = 3;` in index.html (try 2 for smaller, 4 for larger).
