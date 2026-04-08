const { app, BrowserWindow, ipcMain, screen, shell } = require('electron');
const { execFile, exec } = require('child_process');
const fs = require('fs');
const path = require('path');

let buddyWindow = null;
let notifyWindow = null;

// Try a list of possible exe paths, launch the first one that exists
function launchExe(paths) {
  for (const p of paths) {
    if (p && fs.existsSync(p)) {
      execFile(p);
      return true;
    }
  }
  return false;
}

// Check if app is installed via protocol key in registry
function checkProtocol(protocol) {
  return new Promise((resolve) => {
    exec(`reg query "HKCR\\${protocol}"`, (err) => {
      resolve(!err);
    });
  });
}

function showNotInstalled(appName, downloadUrl) {
  // Close any existing notification
  if (notifyWindow && !notifyWindow.isDestroyed()) {
    notifyWindow.close();
  }

  const screenBounds = screen.getPrimaryDisplay().bounds;

  notifyWindow = new BrowserWindow({
    width: 340,
    height: 180,
    frame: false,
    transparent: true,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  // Center horizontally, sit above taskbar
  notifyWindow.setPosition(
    Math.round(screenBounds.width / 2 - 170),
    Math.round(screenBounds.height - 260)
  );

  const icon = appName === 'Claude' ? '🟠' : '🟢';
  const color = appName === 'Claude' ? '#E8834A' : '#1AAE9F';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
    <meta charset="UTF-8">
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body {
        font-family: 'Segoe UI', sans-serif;
        background: transparent;
        width: 340px;
        height: 180px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .card {
        background: #1a1a1a;
        border: 1px solid ${color};
        border-radius: 16px;
        padding: 20px 24px;
        width: 100%;
        box-shadow: 0 8px 32px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05);
        position: relative;
      }
      .close {
        position: absolute;
        top: 12px; right: 14px;
        background: none;
        border: none;
        color: #666;
        font-size: 16px;
        cursor: pointer;
        line-height: 1;
      }
      .close:hover { color: #fff; }
      .title {
        font-size: 13px;
        font-weight: 600;
        color: #fff;
        margin-bottom: 6px;
      }
      .title span { font-size: 16px; margin-right: 6px; }
      .desc {
        font-size: 11px;
        color: #888;
        margin-bottom: 16px;
        line-height: 1.5;
      }
      .buttons { display: flex; gap: 8px; }
      .btn {
        flex: 1;
        padding: 8px 12px;
        border-radius: 8px;
        border: none;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        transition: opacity 0.15s;
      }
      .btn:hover { opacity: 0.85; }
      .btn-primary { background: ${color}; color: #fff; }
      .btn-secondary { background: #2a2a2a; color: #aaa; border: 1px solid #333; }
    </style>
    </head>
    <body>
    <div class="card">
      <button class="close" onclick="closePopup()">✕</button>
      <div class="title"><span>${icon}</span>${appName} is not installed</div>
      <div class="desc">Download the ${appName} desktop app to launch it directly from Desklings.</div>
      <div class="buttons">
        <button class="btn btn-primary" onclick="download()">Download ${appName}</button>
        <button class="btn btn-secondary" onclick="closePopup()">Maybe later</button>
      </div>
    </div>
    <script>
      const { shell, ipcRenderer } = require('electron');
      function download() {
        shell.openExternal('${downloadUrl}');
        ipcRenderer.send('close-notify');
      }
      function closePopup() {
        ipcRenderer.send('close-notify');
      }
      setTimeout(() => ipcRenderer.send('close-notify'), 8000);
    </script>
    </body>
    </html>
  `;

  notifyWindow.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
  notifyWindow.once('ready-to-show', () => notifyWindow.show());
}

ipcMain.on('close-notify', () => {
  if (notifyWindow && !notifyWindow.isDestroyed()) {
    notifyWindow.close();
    notifyWindow = null;
  }
});

const FORCE_NOT_INSTALLED = false; // set to true to test the "not installed" popup

async function openInstalledApp(appName) {
  if (FORCE_NOT_INSTALLED) {
    const names = { claude: 'Claude', chatgpt: 'ChatGPT' };
    const urls  = { claude: 'https://claude.ai/download', chatgpt: 'https://openai.com/chatgpt/download' };
    showNotInstalled(names[appName], urls[appName]);
    return;
  }

  if (appName === 'claude') {
    const paths = [
      process.env.LOCALAPPDATA && `${process.env.LOCALAPPDATA}\\Claude\\Claude.exe`,
      process.env.PROGRAMFILES && `${process.env.PROGRAMFILES}\\Claude\\Claude.exe`,
      process.env['PROGRAMFILES(X86)'] && `${process.env['PROGRAMFILES(X86)']}\\Claude\\Claude.exe`,
    ].filter(Boolean);

    if (launchExe(paths)) return;

    const hasProtocol = await checkProtocol('claude');
    if (hasProtocol) {
      exec('start "" "claude:"', { shell: true });
      return;
    }

    // Not installed — show friendly popup
    showNotInstalled('Claude', 'https://claude.ai/download');

  } else if (appName === 'chatgpt') {
    const paths = [
      process.env.LOCALAPPDATA && `${process.env.LOCALAPPDATA}\\Programs\\ChatGPT\\ChatGPT.exe`,
      process.env.LOCALAPPDATA && `${process.env.LOCALAPPDATA}\\ChatGPT\\ChatGPT.exe`,
      process.env.PROGRAMFILES && `${process.env.PROGRAMFILES}\\ChatGPT\\ChatGPT.exe`,
      process.env['PROGRAMFILES(X86)'] && `${process.env['PROGRAMFILES(X86)']}\\ChatGPT\\ChatGPT.exe`,
    ].filter(Boolean);

    if (launchExe(paths)) return;

    const hasProtocol = await checkProtocol('chatgpt');
    if (hasProtocol) {
      exec('start "" "chatgpt:"', { shell: true });
      return;
    }

    // Not installed — show friendly popup
    showNotInstalled('ChatGPT', 'https://openai.com/chatgpt/download');
  }
}

function createBuddyWindow() {
  const screenBounds = screen.getPrimaryDisplay().bounds;

  const windowHeight = 120;
  const windowWidth = screenBounds.width;
  const yPos = screenBounds.height - windowHeight - 40;

  buddyWindow = new BrowserWindow({
    width: windowWidth,
    height: windowHeight,
    x: 0,
    y: yPos,
    transparent: true,
    frame: false,
    resizable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    focusable: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  buddyWindow.loadFile('index.html');
  buddyWindow.setIgnoreMouseEvents(true, { forward: true });

  ipcMain.on('set-ignore-mouse-events', (event, ignore, options) => {
    buddyWindow.setIgnoreMouseEvents(ignore, options || {});
  });

  ipcMain.on('open-app-window', (event, appName) => {
    openInstalledApp(appName);
  });

  // Keep always on top
  setInterval(() => {
    if (buddyWindow && !buddyWindow.isDestroyed()) {
      buddyWindow.setAlwaysOnTop(true, 'screen-saver');
    }
  }, 2000);
}

app.whenReady().then(() => {
  createBuddyWindow();
});

app.on('window-all-closed', () => {
  app.quit();
});