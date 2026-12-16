const { app, BrowserWindow, dialog, ipcMain, shell } = require('electron');
const fs = require('fs');
const http = require('http');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow = null;
let activeUciProcess = null;
let localDistServer = null;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.wasm': 'application/wasm',
  '.md': 'text/markdown; charset=utf-8',
};

function startDistServer(distDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      const safeRel = path.normalize(decodeURIComponent(urlPath)).replace(/^(\.\.(\/|\\|$))+/, '');
      let filePath = path.join(distDir, safeRel === '/' || safeRel === '\\' ? 'index.html' : safeRel);

      if (!filePath.startsWith(distDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(distDir, 'index.html');
      }

      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Cross-Origin-Opener-Policy': 'same-origin',
        'Cross-Origin-Embedder-Policy': 'credentialless',
      });
      fs.createReadStream(filePath).pipe(res);
    });

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      localDistServer = server;
      resolve(`http://127.0.0.1:${addr.port}/`);
    });
  });
}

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

async function createMainWindow() {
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
    await mainWindow.loadURL(devServerUrl);
  } else {
    const distDir = path.join(__dirname, '..', 'dist');
    const localUrl = await startDistServer(distDir);
    await mainWindow.loadURL(localUrl);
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
  if (localDistServer) {
    try {
      localDistServer.close();
    } catch {
      // Ignore close error
    }
    localDistServer = null;
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
