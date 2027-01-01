// World pet coordinator: utilityProcess simulation + per-screen transparent overlays + w-* IPC.
const fs = require('fs');
const path = require('path');
const { app, screen, ipcMain, dialog, MessageChannelMain } = require('electron');
const { cfg, at, put, get, drop, copy } = require('./config');
const { mac, appRoot, all, byId, nameOf, overlay, popOn } = require('./window');
const { createWorldMenus } = require('./world-menu');
const { computeTickInterval, createCursorIdleTracker } = require('./tick-scheduler');
const { createSimRunner } = require('./sim-runner');
const { createPowerWatcher } = require('./power');

const BAK = ['world.bak.json', 'world.good.json'];

function createWorld({ panelCtrl, login, commonMenu }) {
  const c = cfg.world;
  const views = new Map();
  let Z = c.size;
  let info = {
    E: { veg: 1, snail: 1, crow: 1, pool: 1, sun: 1, worm: 1, bee: 1, rain: 1, frog: 1, hop: 1, snd: 0 },
    can: {},
    room: true,
  };
  let rest = false;
  let hidden = false;
  let dead = false;
  let pending = 0;
  let waitSave = null;
  let crashes = 0;
  let bakAt = Date.now();
  let sim = null;

  const send = (ch, ...a) => {
    if (sim && sim.isAlive()) sim.send(ch, ...a);
  };

  function attachViewPort(o) {
    if (!MessageChannelMain || !sim || !sim.isAlive() || !o || o.win.isDestroyed()) return;
    const { port1, port2 } = new MessageChannelMain();
    sim.attachViewPort(o.id, port1);
    o.win.webContents.postMessage('w-sim-port', null, [port2]);
  }

  function detachViewPort(id) {
    if (sim && sim.isAlive()) sim.detachViewPort(id);
  }

  let powerState = { suspended: false, onBattery: false };

  function syncThrottling() {
    const throttle = hidden || rest || powerState.suspended;
    for (const o of views.values()) {
      if (!o.win.isDestroyed()) o.win.webContents.setBackgroundThrottling(throttle);
    }
  }

  function mkSim() {
    pending = 0;
    sim = createSimRunner({
      onMessage: (ch, ...args) => handleSimMessage(ch, ...args),
      onCrash: () => {
        if (dead || ++crashes > 5) return;
        sim = null;
        setTimeout(mkSim, 500);
      },
    });
    sim.start();
  }

  // Built-in screen assumes 14" MacBook Pro density; external screens default to 40 px/cm.
  const list = () => {
    const L0 = all();
    const on = L0.filter(d => !c.off.includes(d.id));
    const p = screen.getPrimaryDisplay().id;
    return (on.length ? on : L0).map(d => {
      const a = d.workArea;
      const b = d.bounds;
      return {
        id: d.id,
        b: { x: b.x / Z, y: b.y / Z, width: b.width / Z, height: b.height / Z },
        x0: a.x / Z,
        x1: (a.x + a.width) / Z,
        y0: a.y / Z,
        y1: (a.y + a.height) / Z,
        top: a.y / Z,
        fl: (a.y + a.height) / Z,
        cm: (d.internal ? b.width / 30.2 : 40) / Z,
        primary: d.id === p,
      };
    });
  };

  const origin = o => {
    const b = o.win.getBounds();
    o.b = b;
    o.win.webContents.send('w-origin', { x: b.x / Z, y: b.y / Z, w: b.width / Z, h: b.height / Z, z: Z });
  };

  function layout() {
    const L = list().map(s => byId(s.id));
    for (const [id, o] of views) {
      if (!L.some(d => d.id === id)) {
        detachViewPort(id);
        o.win.destroy();
        views.delete(id);
      }
    }
    for (const d of L) {
      let o = views.get(d.id);
      if (!o) {
        o = { id: d.id, win: overlay('world-preload.js'), ready: false, over: false };
        views.set(d.id, o);
        o.win.loadFile(path.join(appRoot, 'world-view.html'));
        const me = o;
        o.win.webContents.on('render-process-gone', () => {
          if (dead || ++crashes > 5) return;
          views.delete(me.id);
          try { me.win.destroy(); } catch {}
          layout();
        });
      }
      const a = d.workArea;
      const R = { x: a.x, y: a.y, width: a.width, height: a.height };
      o.win.setBounds(R);
      if (!mac) {
        const q = o;
        setImmediate(() => {
          if (q.win.isDestroyed()) return;
          const g = q.win.getBounds();
          if (g.x !== R.x || g.y !== R.y || g.width !== R.width || g.height !== R.height) {
            q.win.setBounds(R);
            if (q.ready) origin(q);
          }
        });
      }
      if (o.ready) origin(o);
    }
    send('screens', list());
  }

  const of = e => [...views.values()].find(o => !o.win.isDestroyed() && o.win.webContents === e.sender);
  const under = () => {
    const m = screen.getCursorScreenPoint();
    const d = screen.getDisplayNearestPoint(m).id;
    return views.get(d) || [...views.values()][0];
  };

  const cmd = (k, a) => send('cmd', k, a);
  const doIt = k => (k.startsWith('sow:') ? cmd('sow', k.slice(4)) : cmd('do', k));
  const setRest = v => { rest = v; send('set', { paused: rest }); syncThrottling(); };
  const hide = v => {
    hidden = v;
    for (const o of views.values()) {
      if (!o.win.isDestroyed()) {
        if (v) o.win.hide();
        else if (o.ready) o.win.showInactive();
      }
    }
    syncThrottling();
    if (!v) cmd('redraw');
  };

  const live = () => ({ info, rest, hidden, season: c.season });
  const { menu, menuOf } = createWorldMenus({
    getInfo: () => info,
    getRest: () => rest,
    getHidden: () => hidden,
    setRest,
    hide,
    tellLive: () => panelCtrl.tell('info', live()),
    cmd,
    doIt,
    openPanel: page => panelCtrl.openPanel(page),
    commonMenu,
  });

  const popup = (o, k) => {
    if (o && !o.win.isDestroyed()) popOn(o.win, k ? menuOf(k) : menu());
  };

  const wipe = async () => {
    if (mac) app.focus({ steal: true });
    const opts = {
      type: 'warning',
      buttons: ['取消', '清空'],
      defaultId: 0,
      cancelId: 0,
      message: '清空存档，重新开始？',
      detail: '现在的菜、动物、季节和所有备份都会删掉，找不回来。几率、大小、紫芽的字不动。',
    };
    const panel = panelCtrl.getPanel();
    const r = await (panel && !panel.isDestroyed()
      ? dialog.showMessageBox(panel, opts)
      : dialog.showMessageBox(opts));
    if (r.response !== 1 || dead) return;
    for (const f of ['world.json', 'world.bad.json', ...BAK]) drop(f);
    bakAt = Date.now();
    cmd('wipe');
  };

  function handleSimMessage(ch, a, b) {
    if (ch === 'sim-ready') {
      pending = 0;
      const w = get('world.json');
      const baks = BAK.map(get);
      send('init', {
        baks, season: c.season, snow: c.snow, allday: c.allday, screens: list(),
        rm: c.rm, rule: c.rule, odds: c.odds, pace: c.pace, lively: c.lively,
        text: c.text, draws: c.draws, w3: c.w3, paused: rest, world: w,
      });
      for (const o of views.values()) if (o.ready) attachViewPort(o);
      syncThrottling();
    } else if (ch === 'frame') {
      const f = a;
      const over = b;
      pending = 0;
      if (f) {
        for (const id in f) {
          const o = views.get(+id);
          if (o && o.ready && !o.win.isDestroyed()) o.win.webContents.send('w-frame', f[id]);
        }
      }
      const u = under();
      for (const o of views.values()) {
        const h = over && !hidden && (o === u || (o.over && o.down));
        if (h !== o.over && !o.win.isDestroyed()) {
          o.over = h;
          o.win.setIgnoreMouseEvents(!h);
        }
      }
    } else if (ch === 'info') {
      info = a;
      panelCtrl.tell('info', live());
    } else if (ch === 'save') {
      const o = a;
      const last = b;
      if (o) {
        if (Date.now() - bakAt > 6e5) {
          bakAt = Date.now();
          copy('world.json', BAK[0]);
        }
        put('world.json', o);
      }
      if (last && waitSave) waitSave();
    } else if (ch === 'loaded') {
      bakAt = Date.now();
      if (a === 0) {
        copy('world.json', BAK[1]);
      } else if (fs.existsSync(at('world.json'))) {
        copy('world.json', 'world.bad.json');
        drop('world.json');
      }
    } else if (ch === 'menu') {
      setTimeout(() => popup(under(), a), 0);
    } else if (ch === 'err') {
      console.error('world:', a);
      try { fs.appendFileSync(at('error.log'), new Date().toISOString() + ' ' + a + '\n'); } catch {}
    }
  }

  const H = {
    'w-view-ready': e => {
      const o = of(e);
      if (!o) return;
      o.ready = true;
      origin(o);
      attachViewPort(o);
      if (!hidden) o.win.showInactive();
      syncThrottling();
      send('cmd', 'redraw');
    },
    'w-gs': (e, o) => {
      const v = of(e);
      if (v) send('gs', v.id, o);
    },
    'w-btn': (e, v, b) => {
      const o = of(e);
      if (!o) return;
      o.down = v === 'down';
      send('btn', v, b);
    },
    'w-err': (e, t) => {
      if (of(e)) {
        console.error('world:', t);
        try { fs.appendFileSync(at('error.log'), new Date().toISOString() + ' ' + t + '\n'); } catch {}
      }
    },
  };
  for (const k in H) ipcMain.on(k, H[k]);

  const screens = () => {
    const L = all();
    const n = L.filter(d => !c.off.includes(d.id)).length;
    return L.map((d, i) => ({
      id: d.id,
      name: nameOf(d, i),
      on: !c.off.includes(d.id) || !n,
      last: n <= 1,
    }));
  };

  const state = () => ({
    ...live(),
    size: c.size,
    pace: c.pace,
    lively: c.lively,
    snow: c.snow,
    allday: c.allday,
    rm: c.rm,
    rule: c.rule,
    odds: c.odds,
    draws: c.draws,
    w3: c.w3,
    text: c.text,
    login: login(),
    screens: screens(),
  });

  const change = (k, a, v) => {
    if (k === 'size' && [1.4, 1, 0.7, 0.5, 0.35].includes(v)) { c.size = Z = v; layout(); }
    else if (k === 'pace' && [0.5, 1, 3].includes(v)) { c.pace = v; send('set', { pace: v }); }
    else if (k === 'lively' && [0.5, 1, 1.8].includes(v)) { c.lively = v; send('set', { lively: v }); }
    else if (k === 'season') { c.season = !!v; send('set', { season: c.season }); if (!v) cmd('season', ''); }
    else if (k === 'snow' && ['thin', 'mid', 'thick'].includes(v)) { c.snow = v; send('set', { snow: v }); }
    else if (k === 'allday') { c.allday = !!v; send('set', { allday: c.allday }); }
    else if (k === 'rm' && Object.hasOwn(c.rm, a) && Number.isFinite(v)) { c.rm[a] = v; send('set', { rm: { [a]: v } }); }
    else if (k === 'rest') setRest(!!v);
    else if (k === 'hidden') hide(!!v);
    else if (k === 'scr') {
      const id = +a;
      const off = c.off.filter(x => x !== id);
      if (!v) off.push(id);
      if (all().some(d => !off.includes(d.id))) {
        c.off = off;
        layout();
      }
      panelCtrl.tell('info', { screens: screens() });
    }
  };

  const act = (k, a) => {
    if (k === 'do' && typeof a === 'string') doIt(a);
    else if (k === 'season') { if (!rest) cmd('season', a || ''); }
    else if (k === 'E' && Array.isArray(a)) cmd('E', a);
    else if (k === 'reset') cmd('reset');
    else if (k === 'wipe') wipe();
  };

  mkSim();
  layout();

  // Adaptive cross-platform tick loop: pauses on OS suspend/lock, eco cadence on battery.
  const cursorIdle = createCursorIdleTracker();
  let tickTimer = null;
  function scheduleTick(idleMs = 0) {
    if (dead) return;
    clearTimeout(tickTimer);
    tickTimer = null;
    const intervalMs = computeTickInterval({
      rest,
      hidden,
      idleMs,
      onBattery: powerState.onBattery,
      suspended: powerState.suspended,
    });
    if (intervalMs == null) return;
    tickTimer = setTimeout(() => {
      if (dead) return;
      let nextIdleMs = idleMs;
      if (!(pending > 2 && pending++ < 60)) {
        if (pending >= 60) pending = 0;
        pending++;
        const m = screen.getCursorScreenPoint();
        nextIdleMs = cursorIdle.sample(m.x, m.y);
        send('tick', m.x / Z, m.y / Z);
      }
      scheduleTick(nextIdleMs);
    }, intervalMs);
  }

  const powerWatcher = createPowerWatcher(next => {
    powerState = next;
    syncThrottling();
    if (next.suspended) {
      clearTimeout(tickTimer);
      tickTimer = null;
    } else if (!tickTimer && !dead) {
      scheduleTick(0);
    }
  });
  powerState = powerWatcher.getState();
  scheduleTick(0);

  const flush = () => new Promise(r => {
    if (!sim || !sim.isAlive()) return r();
    const t = setTimeout(r, 800);
    waitSave = () => {
      clearTimeout(t);
      waitSave = null;
      r();
    };
    send('save?');
  });

  return {
    menu,
    menuOf,
    layout,
    state,
    change,
    act,
    popup: () => popup(under()),
    flush,
    set: o => send('set', o),
    _: {
      views,
      get sim() { return sim; },
      cmd,
      get info() { return info; },
    },
    async stop() {
      await flush();
      dead = true;
      clearTimeout(tickTimer);
      powerWatcher.dispose();
      for (const k in H) ipcMain.removeListener(k, H[k]);
      for (const o of views.values()) o.win.destroy();
      views.clear();
      if (sim) sim.destroy();
      panelCtrl.closePanel();
    },
  };
}

module.exports = { createWorld };
