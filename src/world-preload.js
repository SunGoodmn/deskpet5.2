const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('deskIO', { on: (ch, f) => { ipcRenderer.on('w-' + ch, (_e, ...a) => f(...a)); }, send: (ch, ...a) => ipcRenderer.send('w-' + ch, ...a) });
