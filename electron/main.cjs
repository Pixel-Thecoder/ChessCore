const { app, BrowserWindow, dialog, ipcMain, shell } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow = null;
let activeUciProcess = null;

function stopActiveUciEngine() {
  if (activeUciProcess) {
    try {
      activeUciProcess.stdin.write('quit\n');
    } catch {
      // Ignore stdin close errors
    }
    try {
      activeUciProcess.kill();
    } catch {
      // Ignore kill errors
    }
    activeUciProcess = null;
  }
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 960,
    minHeight: 680,
    backgroundColor: '#101214',
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'icon.png'),
    title: 'ChessCore',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) {
      shell.openExternal(url).catch(() => {});
    }
    return { action: 'deny' };
  });

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
    stopActiveUciEngine();
  });
}

ipcMain.handle('dialog:openEngineBinary', async () => {
  const filters =
    process.platform === 'win32'
      ? [{ name: 'UCI Engine Executables', extensions: ['exe'] }]
      : [{ name: 'All Files', extensions: ['*'] }];

  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select Compatible UCI Chess Engine',
    properties: ['openFile'],
    filters,
  });

  if (result.canceled || !result.filePaths.length) {
    return { canceled: true };
  }

  const filePath = result.filePaths[0];
  return {
    canceled: false,
    filePath,
    name: path.basename(filePath),
  };
});

ipcMain.handle('uci:start', async (_event, binaryPath) => {
  if (typeof binaryPath !== 'string' || !binaryPath.trim()) {
    return { ok: false, error: 'Invalid binary path.' };
  }

  stopActiveUciEngine();

  try {
    const child = spawn(binaryPath, [], { stdio: ['pipe', 'pipe', 'pipe'] });
    activeUciProcess = child;

    let stdoutBuffer = '';
    const emitLines = (chunk) => {
      stdoutBuffer += chunk.toString('utf8');
      const lines = stdoutBuffer.split(/\r?\n/);
      stdoutBuffer = lines.pop() || '';
      for (const line of lines) {
        if (line.trim() && mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('uci:output', line);
        }
      }
    };

    child.stdout.on('data', emitLines);
    child.stderr.on('data', emitLines);

    child.on('error', (err) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('uci:output', `[error] ${err.message}`);
        mainWindow.webContents.send('uci:exit', -1);
      }
      if (activeUciProcess === child) {
        activeUciProcess = null;
      }
    });

    child.on('exit', (code) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('uci:exit', code);
      }
      if (activeUciProcess === child) {
        activeUciProcess = null;
      }
    });

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to start UCI engine.',
    };
  }
});

ipcMain.handle('uci:send', async (_event, command) => {
  if (!activeUciProcess || typeof command !== 'string') {
    return { ok: false, error: 'Engine process is not running.' };
  }
  try {
    activeUciProcess.stdin.write(`${command.trim()}\n`);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to write to engine stdin.',
    };
  }
});

ipcMain.handle('uci:stop', async () => {
  stopActiveUciEngine();
  return { ok: true };
});

app.whenReady().then(() => {
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('before-quit', () => {
  stopActiveUciEngine();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
