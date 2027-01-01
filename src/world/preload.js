// Preload bridge for world-view with direct MessagePort fast path & ACK backpressure.
const { contextBridge, ipcRenderer } = require('electron');

let simPort = null;
let frameListener = null;

ipcRenderer.on('w-sim-port', e => {
  const port = e.ports && e.ports[0];
  if (!port) return;
  if (simPort) try { simPort.close(); } catch {}
  simPort = port;
  port.onmessage = ev => {
    try {
      if (frameListener) frameListener(ev.data);
    } finally {
      try { port.postMessage(1); } catch {}
    }
  };
  port.start();
});

contextBridge.exposeInMainWorld('deskIO', {
  on: (ch, f) => {
    if (ch === 'frame') frameListener = f;
    ipcRenderer.on('w-' + ch, (_e, ...a) => f(...a));
  },
  send: (ch, ...a) => {
    ipcRenderer.send('w-' + ch, ...a);
  },
});
