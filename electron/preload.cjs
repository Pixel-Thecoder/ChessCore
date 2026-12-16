const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('chessCoreDesktop', {
  isElectron: true,
  platform: process.platform,
  selectUciBinary: () => ipcRenderer.invoke('dialog:openEngineBinary'),
  startUciEngine: (binaryPath) => ipcRenderer.invoke('uci:start', binaryPath),
  sendUciCommand: (command) => ipcRenderer.invoke('uci:send', command),
  stopUciEngine: () => ipcRenderer.invoke('uci:stop'),
  onUciOutput: (callback) => {
    const listener = (_event, line) => callback(line);
    ipcRenderer.on('uci:output', listener);
    return () => ipcRenderer.removeListener('uci:output', listener);
  },
  onUciExit: (callback) => {
    const listener = (_event, code) => callback(code);
    ipcRenderer.on('uci:exit', listener);
    return () => ipcRenderer.removeListener('uci:exit', listener);
  },
});
