// Pure Node.js host for world-sim.js inside Electron's utilityProcess.
// Eliminates the hidden Chromium BrowserWindow (~70-100 MB RAM) while preserving
// direct MessagePort frame delivery to each world-view overlay window.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function createDomStubs() {
  const noop = () => {};
  const ctx2d = new Proxy(
    {
      measureText: t => ({ width: String(t || '').length * 10 }),
      getImageData: (_x, _y, w, h) => ({
        data: new Uint8ClampedArray((w | 0) * (h | 0) * 4),
        width: w | 0,
        height: h | 0,
      }),
      createImageData: (w, h) => ({
        data: new Uint8ClampedArray((w | 0) * (h | 0) * 4),
        width: w | 0,
        height: h | 0,
      }),
      createLinearGradient: () => ({ addColorStop: noop }),
      createRadialGradient: () => ({ addColorStop: noop }),
      getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
      canvas: { width: 100, height: 100 },
    },
    { get: (target, prop) => (prop in target ? target[prop] : noop) },
  );

  const mkEl = () => ({
    width: 100,
    height: 100,
    style: {},
    getContext: () => ctx2d,
    getBoundingClientRect: () => ({ width: 100, height: 100, left: 0, top: 0 }),
    setAttribute: noop,
    appendChild: noop,
    toDataURL: () => 'data:image/png;base64,',
  });

  return {
    document: { createElement: mkEl, getElementById: mkEl, querySelector: mkEl },
    Image: class Image {
      constructor() {
        this.width = 0;
        this.height = 0;
      }
    },
    matchMedia: () => ({ matches: false }),
    devicePixelRatio: 1,
  };
}

function createSimSandbox(deskIO) {
  const stubs = createDomStubs();
  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Array,
    Object,
    Number,
    String,
    Boolean,
    RegExp,
    Error,
    Map,
    Set,
    WeakMap,
    WeakSet,
    Promise,
    Symbol,
    Float32Array,
    Float64Array,
    Int32Array,
    Uint8Array,
    Uint8ClampedArray,
    Uint16Array,
    Uint32Array,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    NaN,
    Infinity,
    undefined,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    performance: globalThis.performance,
    ...stubs,
    deskIO,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  return sandbox;
}

function bootInUtilityProcess() {
  const parentPort = process.parentPort;
  if (!parentPort) return;

  const handlers = Object.create(null);
  const viewPorts = new Map();

  const deskIO = {
    on(ch, fn) {
      handlers[ch] = fn;
    },
    send(ch, ...args) {
      if (ch === 'frame' && viewPorts.size > 0 && args[0] && typeof args[0] === 'object') {
        const frames = args[0];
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
        parentPort.postMessage({ type: 'msg', ch: 'frame', args: [hasFallback ? fallback : null, args[1]] });
        return;
      }
      parentPort.postMessage({ type: 'msg', ch, args });
    },
  };

  parentPort.on('message', e => {
    const data = e.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'msg') {
      const fn = handlers[data.ch];
      if (fn) fn(...(data.args || []));
    } else if (data.type === 'view-port') {
      const port = e.ports && e.ports[0];
      if (!port) return;
      const key = String(data.id);
      const old = viewPorts.get(key);
      if (old) try { old.close(); } catch {}
      viewPorts.set(key, port);
      if (typeof port.start === 'function') port.start();
    } else if (data.type === 'view-port-close') {
      const key = String(data.id);
      const old = viewPorts.get(key);
      if (old) {
        try { old.close(); } catch {}
        viewPorts.delete(key);
      }
    }
  });

  const simPath = path.join(__dirname, 'world-sim.js');
  const code = fs.readFileSync(simPath, 'utf8');
  const sandbox = createSimSandbox(deskIO);
  vm.runInNewContext(code, sandbox, { filename: 'world-sim.js' });
}

if (require.main === module) {
  bootInUtilityProcess();
}

module.exports = { createDomStubs, createSimSandbox };
