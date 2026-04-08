<div align="center">

```
██████╗ ███████╗███████╗██╗  ██╗██╗     ██╗███╗   ██╗ ██████╗ ███████╗
██╔══██╗██╔════╝██╔════╝██║ ██╔╝██║     ██║████╗  ██║██╔════╝ ██╔════╝
██║  ██║█████╗  ███████╗█████╔╝ ██║     ██║██╔██╗ ██║██║  ███╗███████╗
██║  ██║██╔══╝  ╚════██║██╔═██╗ ██║     ██║██║╚██╗██║██║   ██║╚════██║
██████╔╝███████╗███████║██║  ██╗███████╗██║██║ ╚████║╚██████╔╝███████║
╚═════╝ ╚══════╝╚══════╝╚═╝  ╚═╝╚══════╝╚═╝╚═╝  ╚═══╝ ╚═════╝ ╚══════╝
```

**Tiny animated companions that live on your Windows taskbar.**  
Click them. They open your AI apps. They're adorable. That's it.

![Electron](https://img.shields.io/badge/Electron-28-47848F?style=flat-square&logo=electron&logoColor=white)
![Windows](https://img.shields.io/badge/Windows-10%2F11-0078D4?style=flat-square&logo=windows&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-F5A96B?style=flat-square)

</div>

---

## ✦ What is Desklings?

Desklings are little animated creatures that roam across the bottom of your screen, living just above your taskbar. Each one is a shortcut to an AI app — hover to freeze them, click to launch.

No bloat. No tray icons. Just vibes.

---

## ✦ Features

| | |
|---|---|
| 🐾 **Animated characters** | Smooth Lottie / pixel-art sprites that walk back and forth |
| 🖱️ **Hover to pause** | Characters freeze and scale up when you mouse over them |
| ⚡ **Click to launch** | Opens your installed Claude or ChatGPT desktop app instantly |
| 💬 **Speech bubbles** | Random little messages pop up when clicked |
| 👻 **Click-through overlay** | Transparent window — your taskbar works completely normally |
| 🔁 **Bounce & flip** | Characters turn around at screen edges |

---

## ✦ Requirements

- **Windows 10 or 11**
- **Node.js v18+** → [nodejs.org](https://nodejs.org/)
- Claude and/or ChatGPT desktop apps installed

---

## ✦ Getting Started

```bash
# 1. Clone or download this folder
git clone https://github.com/nagraj05/desklings.git
cd desklings

# 2. Install dependencies
npm install

# 3. Launch
npm start
```

That's all. The little guys will appear on your screen immediately.

---

## ✦ Build a Portable .exe

```powershell
# In PowerShell
$env:CSC_IDENTITY_AUTO_DISCOVERY="false"
npm run build
```

```cmd
:: In CMD
set CSC_IDENTITY_AUTO_DISCOVERY=false
npm run build
```

Your portable `.exe` will appear in the `dist\` folder. No installer needed — just double-click and go.

> **First build takes ~5 minutes** — it downloads the Electron runtime (~108 MB) once and caches it forever.

---

## ✦ Project Structure

```
desklings/
├── main.js          ← Electron main process, window creation & app launching
├── index.html       ← Characters, animation, all rendering logic
├── package.json     ← Dependencies & build config
├── panda.json       ← Claude's Lottie animation
└── monkey.json      ← ChatGPT's Lottie animation
```

---

## ✦ Customization

### Change walk speed
In `index.html`, find:
```js
this.WALK_SPEED = 0.5; // px per millisecond
```

### Change character size
```js
this.lottieWrap  // width/height in CSS — default 70px
```

### Swap characters
Replace `panda.json` or `monkey.json` with any Lottie `.json` file from [lottiefiles.com](https://lottiefiles.com) and update the path in `index.html`:
```js
lottiePath: './your-character.json'
```

### Change speech bubble messages
```js
messages: ['Hello! 👋', 'Need help?', 'On it! ✨']
```

### Move characters higher/lower
In `main.js`:
```js
const yPos = screenBounds.height - windowHeight - 40; // increase 40 to go higher
```

---

## ✦ Troubleshooting

**Characters appear behind the taskbar**
→ Make sure "Automatically hide the taskbar" is off in Windows Settings.

**Clicking opens a browser instead of the desktop app**
→ The app couldn't find your `.exe`. Open a terminal and run:
```cmd
where Claude.exe
where ChatGPT.exe
```
Then update the paths in `main.js` under `openInstalledApp()`.

**Build fails with symlink error**
→ Run with `CSC_IDENTITY_AUTO_DISCOVERY=false` (see build instructions above), or enable Developer Mode in Windows Settings → System → For Developers.

---

## ✦ Credits

Built with [Electron](https://www.electronjs.org/) and [Lottie Web](https://github.com/airbnb/lottie-web).  
Character animations from [LottieFiles](https://lottiefiles.com).

---

<div align="center">

Made with ♥ for people who want their desktop to have a little more personality.

</div>