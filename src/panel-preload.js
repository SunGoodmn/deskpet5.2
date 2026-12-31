const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('pn', { get: () => ipcRenderer.invoke('pn-get'), set: (k, a, v) => ipcRenderer.send('pn-set', k, a, v), act: (k, a) => ipcRenderer.send('pn-act', k, a), on: f => ipcRenderer.on('pn-info', (_e, k, v) => f(k, v)) });
