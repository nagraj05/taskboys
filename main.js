const { app, BrowserWindow, ipcMain, screen, shell } = require('electron');
const { execFile, exec } = require('child_process');
const fs = require('fs');
const path = require('path');

let buddyWindow = null;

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

function openInstalledApp(appName) {
  if (appName === 'claude') {
    const paths = [
      process.env.LOCALAPPDATA && `${process.env.LOCALAPPDATA}\\Claude\\Claude.exe`,
      process.env.PROGRAMFILES && `${process.env.PROGRAMFILES}\\Claude\\Claude.exe`,
      process.env['PROGRAMFILES(X86)'] && `${process.env['PROGRAMFILES(X86)']}\\Claude\\Claude.exe`,
    ].filter(Boolean);

    if (!launchExe(paths)) {
      // Fallback: use Windows shell protocol
      exec('start "" "claude:"', { shell: true }, (err) => {
        if (err) shell.openExternal('https://claude.ai');
      });
    }

  } else if (appName === 'chatgpt') {
    const paths = [
      process.env.LOCALAPPDATA && `${process.env.LOCALAPPDATA}\\Programs\\ChatGPT\\ChatGPT.exe`,
      process.env.LOCALAPPDATA && `${process.env.LOCALAPPDATA}\\ChatGPT\\ChatGPT.exe`,
      process.env.PROGRAMFILES && `${process.env.PROGRAMFILES}\\ChatGPT\\ChatGPT.exe`,
      process.env['PROGRAMFILES(X86)'] && `${process.env['PROGRAMFILES(X86)']}\\ChatGPT\\ChatGPT.exe`,
    ].filter(Boolean);

    if (!launchExe(paths)) {
      exec('start "" "chatgpt:"', { shell: true }, (err) => {
        if (err) shell.openExternal('https://chatgpt.com');
      });
    }
  }
}

function createBuddyWindow() {
  const screenBounds = screen.getPrimaryDisplay().bounds;

  const windowHeight = 120;
  const windowWidth = screenBounds.width;
  const yPos = screenBounds.height - windowHeight -40;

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