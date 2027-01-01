// Simulation process runner: hosts world-sim.js in Electron's utilityProcess (pure Node)
// to save ~70-100 MB RAM compared to a hidden Chromium BrowserWindow.
const path = require('path');
const { utilityProcess } = require('electron');
const { appRoot } = require('./window');

function createSimRunner({ onMessage, onCrash }) {
  let child = null;
  let stopped = false;

  function start() {
    if (stopped) return;
    child = utilityProcess.fork(path.join(appRoot, 'world-sim-host.js'), [], {
      serviceName: 'deskpet-world-sim',
    });

    child.on('message', data => {
      if (stopped || !data || data.type !== 'msg') return;
      onMessage(data.ch, ...(data.args || []));
    });

    child.on('exit', code => {
      const exited = child;
      child = null;
      if (stopped) return;
      if (exited && onCrash) onCrash(code);
    });
  }

  function send(ch, ...args) {
    if (child && !stopped) {
      try {
        child.postMessage({ type: 'msg', ch, args });
      } catch {}
    }
  }

  function attachViewPort(id, port) {
    if (child && !stopped && port) {
      try {
        child.postMessage({ type: 'view-port', id }, [port]);
      } catch {}
    }
  }

  function detachViewPort(id) {
    if (child && !stopped) {
      try {
        child.postMessage({ type: 'view-port-close', id });
      } catch {}
    }
  }

  function destroy() {
    stopped = true;
    if (child) {
      try { child.kill(); } catch {}
      child = null;
    }
  }

  return {
    start,
    send,
    attachViewPort,
    detachViewPort,
    destroy,
    isAlive: () => !!child && !stopped,
    get process() { return child; },
  };
}

module.exports = { createSimRunner };
