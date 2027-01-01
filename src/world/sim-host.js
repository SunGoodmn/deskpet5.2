// Pure Node.js host for world-sim.js inside Electron's utilityProcess.
// Features coalescing single-frame ACK backpressure per screen MessagePort so
// frames never queue up unboundedly when a view window is busy.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ACK_TIMEOUT_MS = 250;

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

// Single-frame coalescing backpressure channel for a view MessagePort.
function createPortChannel(port, nowFn = () => Date.now()) {
  let inFlight = false;
  let sentAt = 0;
  let pending = null;

  function flush() {
    if (!pending) return;
    const payload = pending;
    pending = null;
    inFlight = true;
    sentAt = nowFn();
    port.postMessage(payload);
  }

  function push(frameDelta) {
    if (!frameDelta || typeof frameDelta !== 'object') return;
    if (inFlight && nowFn() - sentAt < ACK_TIMEOUT_MS) {
      pending = pending ? Object.assign(pending, frameDelta) : { ...frameDelta };
      return;
    }
    inFlight = true;
    sentAt = nowFn();
    const payload = pending ? Object.assign(pending, frameDelta) : frameDelta;
    pending = null;
    port.postMessage(payload);
  }

  function ack() {
    inFlight = false;
    flush();
  }

  function close() {
    pending = null;
    inFlight = false;
    try { port.close(); } catch {}
  }

  if (typeof port.on === 'function') {
    port.on('message', ack);
  } else {
    port.onmessage = ack;
  }
  if (typeof port.start === 'function') port.start();

  return { push, ack, close, isInFlight: () => inFlight, hasPending: () => !!pending };
}

function bootInUtilityProcess() {
  const parentPort = process.parentPort;
  if (!parentPort) return;

  const handlers = Object.create(null);
  const viewChannels = new Map();

  const deskIO = {
    on(ch, fn) {
      handlers[ch] = fn;
    },
    send(ch, ...args) {
      if (ch === 'frame' && viewChannels.size > 0 && args[0] && typeof args[0] === 'object') {
        const frames = args[0];
        const fallback = {};
        let hasFallback = false;
        for (const id in frames) {
          const channel = viewChannels.get(String(id));
          if (channel) {
            channel.push(frames[id]);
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
      const old = viewChannels.get(key);
      if (old) old.close();
      viewChannels.set(key, createPortChannel(port));
    } else if (data.type === 'view-port-close') {
      const key = String(data.id);
      const old = viewChannels.get(key);
      if (old) {
        old.close();
        viewChannels.delete(key);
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

module.exports = { createDomStubs, createSimSandbox, createPortChannel };
