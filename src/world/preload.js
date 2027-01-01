// Preload bridge for world-sim and world-view with direct MessagePort fast path.
const { contextBridge, ipcRenderer } = require('electron');

const viewPorts = new Map();
let simPort = null;
let frameListener = null;

ipcRenderer.on('w-view-port', (e, meta) => {
  const port = e.ports && e.ports[0];
  if (!port || !meta) return;
  const old = viewPorts.get(String(meta.id));
  if (old) try { old.close(); } catch {}
  viewPorts.set(String(meta.id), port);
  port.start();
});

ipcRenderer.on('w-view-port-close', (_e, id) => {
  const key = String(id);
  const old = viewPorts.get(key);
  if (old) {
    try { old.close(); } catch {}
    viewPorts.delete(key);
  }
});

ipcRenderer.on('w-sim-port', e => {
  const port = e.ports && e.ports[0];
  if (!port) return;
  if (simPort) try { simPort.close(); } catch {}
  simPort = port;
  port.onmessage = ev => {
    if (frameListener) frameListener(ev.data);
  };
  port.start();
});

contextBridge.exposeInMainWorld('deskIO', {
  on: (ch, f) => {
    if (ch === 'frame') frameListener = f;
    ipcRenderer.on('w-' + ch, (_e, ...a) => f(...a));
  },
  send: (ch, ...a) => {
    if (ch === 'frame' && viewPorts.size > 0 && a[0] && typeof a[0] === 'object') {
      const frames = a[0];
      const fallback = {};
      let hasFallback = false;
      for (const id in frames) {
        const port = viewPorts.get(String(id));
        if (port) {
          port.postMessage(frames[id]);
        } else {
          fallback[id] = frames[id];
          hasFallback = true;
        }
      }
      ipcRenderer.send('w-frame', hasFallback ? fallback : null, a[1]);
      return;
    }
    ipcRenderer.send('w-' + ch, ...a);
  },
});
