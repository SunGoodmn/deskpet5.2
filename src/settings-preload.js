const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('cfg', { get: () => ipcRenderer.invoke('odds-get'), set: (k, v) => ipcRenderer.send('odds-set', k, v), reset: () => ipcRenderer.invoke('odds-reset'), text: () => ipcRenderer.invoke('text-get'), setText: t => ipcRenderer.send('text-set', t) });
