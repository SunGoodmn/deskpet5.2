o=open('../legacy/old/app/main.js',encoding='utf-8').read()
a=o.index("// ---------------- 茶壶蜗牛");b=o.index("const appCfg = cfg;")
tea=o[a:b];assert tea.count('pop = () => menu().popup({ window: win })')==1;tea=tea.replace('pop = () => menu().popup({ window: win })','pop = () => popOn(win, menu())')
c=o.index("function overlay(preload) {");d=o.index("const KINDS = ")
ov=o[c:d].replace("backgroundThrottling: false }","backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' }");assert 'autoplay' in ov
s=r"""const { app, BrowserWindow, Tray, Menu, screen, ipcMain, nativeImage, dialog } = require('electron');
const path = require('path'), fs = require('fs');
const mac = process.platform === 'darwin';
const ODDS = { wP: 35, wT: 12, wB: 25, wO: 18, wS: 10, pj: 60, pc: 40, pt: 15, pb: 50, pm: 85, wk: 3.5, ch: 70 };
const RULE = { sa: 60, aw: 50, srain: 30, bow: 50, sfire: 25, butt: 30, frog: 60, small: 50, hive: 25, sturn: 80, wax: 75, hang: 40, corner: 30, fwd: 60, lick: 85, dig: 20, hunt: 50, grab: 55, come: 40, smell: 60, half: 50, re: 70, cb: 40, snap: 30, cs: 50, shake: 40, eats: 70, all: 20, ignore: 55, purple: 25, pool: 10, sun: 10, fall: 20, worm: 40, hide: 35, preen: 50, visit: 50, spring: 25, summer: 25, autumn: 25, winter: 25 };
const RM = { fe: 60, hive: 300, veg: 60, shell: 60 };
const TEXT = '我们比宗教恢弘得多，我们有一个世界', TEXT0 = '愿你取得神明的注视';
const T = require('./table.js');
const cfg = { pet: 'world', snail: { scale: 0.18, speed: 22, paused: false, follow: false, where: 'all' }, world: { size: 1, pace: 1, lively: 1, season: true, snow: 'mid', allday: false, v5: 1, v52: 1, off: [], text: TEXT, rm: { ...RM }, rule: { ...RULE }, odds: { ...ODDS }, draws: {}, w3: {} } };
const at = f => path.join(app.getPath('userData'), f);
const put = (f, o) => { try { fs.writeFileSync(at(f) + '.tmp', JSON.stringify(o)); fs.renameSync(at(f) + '.tmp', at(f)); } catch {} };
const get = f => { try { return JSON.parse(fs.readFileSync(at(f), 'utf8')); } catch { return null; } };
const drop = f => { for (const x of [f, f + '.tmp']) try { fs.unlinkSync(at(x)); } catch {} };
const copy = (a, b) => { try { fs.copyFileSync(at(a), at(b) + '.tmp'); fs.renameSync(at(b) + '.tmp', at(b)); } catch {} };
const save = () => put('settings.json', cfg);
// 5.0 试用版有自己的存档夹，不碰 4.2 的；头一次打开，把 4.2 的设置和世界抄一份过来
{ const me = app.getPath('userData'), old = ['DeskPet', 'deskpet'].map(n => path.join(app.getPath('appData'), n)).find(d => d !== me && fs.existsSync(path.join(d, 'settings.json')));
  if (old && !fs.existsSync(at('settings.json'))) { try { fs.mkdirSync(me, { recursive: true }); } catch {} for (const f of ['settings.json', 'world.json']) try { fs.copyFileSync(path.join(old, f), at(f)); } catch {} } }
let tray, pet = null;

if (!app.requestSingleInstanceLock()) app.quit();
if (mac) app.dock.hide();
else { Menu.setApplicationMenu(null); app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion'); }

const all = () => screen.getAllDisplays();
const byId = id => all().find(d => d.id === id);
const nameOf = (d, i) => `屏幕 ${i + 1}：${d.label || d.size.width + '×' + d.size.height}${d.id === screen.getPrimaryDisplay().id ? '（主屏）' : ''}`;
"""+ov+r"""const KINDS = { world: () => world(), snail: () => snail() };
const refresh = () => { save(); if (tray && mac) tray.setTitle(cfg.pet === 'world' ? '🥬' : '🐌'); };
const login = () => { try { return app.getLoginItemSettings().openAtLogin; } catch { return false; } };
const common = () => [{ type: 'separator' }, { label: '换桌宠', submenu: [
  { label: '七月流火', type: 'radio', checked: cfg.pet === 'world', click: () => swap('world') },
  { label: '茶壶蜗牛', type: 'radio', checked: cfg.pet === 'snail', click: () => swap('snail') }] },
{ label: '开机自动打开', type: 'checkbox', checked: login(), click: () => app.setLoginItemSettings({ openAtLogin: !login() }) },
{ label: '退出', click: () => app.quit() }];
async function swap(k) {
  if (pet && cfg.pet === k) return refresh();
  if (pet) await pet.stop();
  cfg.pet = k; pet = KINDS[k](); refresh();
}
const radio = (label, on, f) => ({ label, type: 'radio', checked: on, click: () => { f(); refresh(); } });

// ---------------- 控制界面 ----------------
let panel = null, panelPage = '';
const tell = (k, v) => { if (panel && !panel.isDestroyed()) panel.webContents.send('pn-info', k, v); };
function openPanel(page) {
  if (panel && !panel.isDestroyed()) { if (page) tell('page', page); if (panel.isMinimized()) panel.restore(); panel.show(); panel.focus(); if (mac) app.focus({ steal: true }); return; }
  panelPage = page || '';
  const w = panel = new BrowserWindow({ width: 880, height: 640, minWidth: 560, minHeight: 440, useContentSize: true, show: false, fullscreenable: false, maximizable: true, title: '七月流火', backgroundColor: '#F8F5EC', webPreferences: { preload: path.join(__dirname, 'panel-preload.js') } });
  w.setMenuBarVisibility(false); w.loadFile(path.join(__dirname, 'panel.html')); w.once('ready-to-show', () => { w.show(); if (mac) app.focus({ steal: true }); }); w.on('closed', () => { if (panel === w) panel = null; });
}
const push = o => { if (pet && pet.set) pet.set(o); };
const W = cfg.world;
const isPanel = e => panel && !panel.isDestroyed() && e.sender === panel.webContents;
const okDraw = s => s && typeof s === 'object' && ['flat', 'norm', 't', 'beta', 'fix'].includes(s.d) && ['a', 'b', 'm', 'w', 'nu', 'sk', 'al', 'be'].every(k => Number.isFinite(s[k])) && s.b >= s.a;
const okW = v => Array.isArray(v) && v.length > 1 && v.length < 9 && v.every(x => Number.isFinite(x) && x >= 0);
const wait = {}, later = (k, f, ms) => { clearTimeout(wait[k]); wait[k] = setTimeout(f, ms); };
ipcMain.handle('pn-get', e => { if (!isPanel(e) || !pet || !pet.state) return null; const page = panelPage; panelPage = ''; return { ...pet.state(), page, def: { rule: RULE, odds: ODDS } }; });
ipcMain.on('pn-set', (e, k, a, v) => { if (!isPanel(e)) return;
  if (k === 'odd') { if (!Number.isFinite(v)) return; for (const g of ['odds', 'rule']) if (Object.hasOwn(W[g], a)) { W[g][a] = v; push({ [g]: { [a]: v } }); } later('save', save, 400); }
  else if (k === 'draw' || k === 'w3') { const g = k === 'draw' ? W.draws : W.w3; if (v == null) delete g[a]; else if (k === 'draw' ? okDraw(v) : okW(v)) g[a] = v; else return; later('draw', () => push({ draws: W.draws, w3: W.w3 }), 120); later('save', save, 400); }
  else if (k === 'text') { W.text = String(v).slice(0, 45).trim() || TEXT; push({ text: W.text }); later('save', save, 400); }
  else if (k === 'login') app.setLoginItemSettings({ openAtLogin: !!v });
  else if (k === 'pet') { if (v === 'snail') swap('snail'); }
  else if (pet && pet.change) { pet.change(k, a, v); save(); } });
ipcMain.on('pn-act', (e, k, a) => { if (!isPanel(e)) return; if (k === 'quit') app.quit(); else if (pet && pet.act) pet.act(k, a); });

// Windows：窗口拿不到焦点时，点别处菜单不会收起来，所以开菜单时借一下焦点
function popOn(w, m) {
  if (mac) return m.popup({ window: w });
  w.setFocusable(true); w.setSkipTaskbar(true); w.focus();
  m.popup({ window: w, callback: () => { if (w.isDestroyed()) return; w.setFocusable(false); w.setSkipTaskbar(true); w.setAlwaysOnTop(true, 'floating'); } });
}

// ---------------- 世界：一个隐藏页统一算，每块屏幕一个透明窗口负责画 ----------------
function world() {
  const c = W, views = new Map(); let Z = c.size, info = { E: { veg: 1, snail: 1, crow: 1, pool: 1, sun: 1, worm: 1, bee: 1, rain: 1, frog: 1, hop: 1, snd: 0 }, can: {}, room: true }, rest = false, hidden = false, dead = false, pending = 0, waitSave = null, crashes = 0;
  const pre = path.join(__dirname, 'world-preload.js'), BAK = ['world.bak.json', 'world.good.json']; let bakAt = Date.now();
  let sim; const send = (ch, ...a) => { if (sim && !sim.isDestroyed()) sim.webContents.send('w-' + ch, ...a); };
  function mkSim() { sim = new BrowserWindow({ show: false, width: 300, height: 200, webPreferences: { preload: pre, backgroundThrottling: false } }); sim.loadFile(path.join(__dirname, 'world-sim.html')); pending = 0;
    sim.webContents.on('render-process-gone', () => { if (dead || ++crashes > 5) return; const o = sim; sim = null; try { o.destroy(); } catch {} setTimeout(mkSim, 500); }); }
  // 自带屏幕按 14 寸 MacBook Pro 算每厘米多少点；外接屏幕系统不给尺寸，按常见的 40 算
  const list = () => { const L0 = all(), on = L0.filter(d => !c.off.includes(d.id)), p = screen.getPrimaryDisplay().id;
    return (on.length ? on : L0).map(d => { const a = d.workArea, b = d.bounds; return { id: d.id, b: { x: b.x / Z, y: b.y / Z, width: b.width / Z, height: b.height / Z }, x0: a.x / Z, x1: (a.x + a.width) / Z, y0: a.y / Z, y1: (a.y + a.height) / Z, top: a.y / Z, fl: (a.y + a.height) / Z, cm: (d.internal ? b.width / 30.2 : 40) / Z, primary: d.id === p }; }); };
  const origin = o => { const b = o.win.getBounds(); o.b = b; o.win.webContents.send('w-origin', { x: b.x / Z, y: b.y / Z, w: b.width / Z, h: b.height / Z, z: Z }); };
  function layout() {
    const L = list().map(s => byId(s.id));
    for (const [id, o] of views) if (!L.some(d => d.id === id)) { o.win.destroy(); views.delete(id); }
    for (const d of L) {
      let o = views.get(d.id);
      if (!o) { o = { id: d.id, win: overlay('world-preload.js'), ready: false, over: false }; views.set(d.id, o); o.win.loadFile(path.join(__dirname, 'world-view.html')); const me = o; o.win.webContents.on('render-process-gone', () => { if (dead || ++crashes > 5) return; views.delete(me.id); try { me.win.destroy(); } catch {} layout(); }); }
      const a = d.workArea; const R = { x: a.x, y: a.y, width: a.width, height: a.height }; o.win.setBounds(R); if (!mac) { const q = o; setImmediate(() => { if (q.win.isDestroyed()) return; const g = q.win.getBounds(); if (g.x !== R.x || g.y !== R.y || g.width !== R.width || g.height !== R.height) { q.win.setBounds(R); if (q.ready) origin(q); } }); } // 两块屏缩放不同时，Windows 要设两遍才准
      if (o.ready) origin(o);
    }
    send('screens', list());
  }
  const of = e => [...views.values()].find(o => !o.win.isDestroyed() && o.win.webContents === e.sender), isSim = e => sim && !sim.isDestroyed() && sim.webContents === e.sender;
  const under = () => { const m = screen.getCursorScreenPoint(), d = screen.getDisplayNearestPoint(m).id; return views.get(d) || [...views.values()][0]; };
  const H = {
    'w-sim-ready': e => { if (isSim(e)) { pending = 0; const w = get('world.json'), baks = BAK.map(get); send('init', { baks, season: c.season, snow: c.snow, allday: c.allday, screens: list(), rm: c.rm, rule: c.rule, odds: c.odds, pace: c.pace, lively: c.lively, text: c.text, draws: c.draws, w3: c.w3, paused: rest, world: w }); } },
    'w-view-ready': e => { const o = of(e); if (!o) return; o.ready = true; origin(o); if (!hidden) o.win.showInactive(); send('cmd', 'redraw'); },
    'w-frame': (e, f, over) => { if (!isSim(e)) return; pending = 0; for (const id in f) { const o = views.get(+id); if (o && o.ready && !o.win.isDestroyed()) o.win.webContents.send('w-frame', f[id]); }
      const u = under(); for (const o of views.values()) { const h = over && !hidden && (o === u || o.over && o.down); if (h !== o.over && !o.win.isDestroyed()) { o.over = h; o.win.setIgnoreMouseEvents(!h); } } },
    'w-info': (e, i) => { if (isSim(e)) { info = i; tell('info', live()); } },
    'w-gs': (e, o) => { const v = of(e); if (v) send('gs', v.id, o); },
    'w-save': (e, o, last) => { if (isSim(e)) { if (o) { if (Date.now() - bakAt > 6e5) { bakAt = Date.now(); copy('world.json', BAK[0]); } put('world.json', o); } if (last && waitSave) waitSave(); } },
    // 开机读成功了哪一份：是正本就留一份“确认能读的”；正本坏了就挪开，免得盖掉好备份
    'w-loaded': (e, k) => { if (!isSim(e)) return; bakAt = Date.now(); if (k === 0) copy('world.json', BAK[1]); else if (fs.existsSync(at('world.json'))) { copy('world.json', 'world.bad.json'); drop('world.json'); } },
    'w-menu': (e, k) => { if (isSim(e)) setTimeout(() => popup(under(), k), 0); },
    'w-btn': (e, v, b) => { const o = of(e); if (!o) return; o.down = v === 'down'; send('btn', v, b); },
    'w-err': (e, t) => { if (isSim(e) || of(e)) { console.error('world:', t); try { fs.appendFileSync(at('error.log'), new Date().toISOString() + ' ' + t + '\n'); } catch {} } },
  };
  for (const k in H) ipcMain.on(k, H[k]);
  const popup = (o, k) => { if (o && !o.win.isDestroyed()) popOn(o.win, k ? menuOf(k) : menu()); };
  const cmd = (k, a) => send('cmd', k, a), S = { type: 'separator' };
  const doIt = k => k.startsWith('sow:') ? cmd('sow', k.slice(4)) : cmd('do', k), item = ([k, label]) => ({ label, enabled: !rest && T.can(k, info), click: () => doIt(k) });
  const wipe = async () => { if (mac) app.focus({ steal: true }); const o = { type: 'warning', buttons: ['取消', '清空'], defaultId: 0, cancelId: 0, message: '清空存档，重新开始？', detail: '现在的菜、动物、季节和所有备份都会删掉，找不回来。几率、大小、紫芽的字不动。' }, r = await (panel && !panel.isDestroyed() ? dialog.showMessageBox(panel, o) : dialog.showMessageBox(o)); if (r.response !== 1 || dead) return; for (const f of ['world.json', 'world.bad.json', ...BAK]) drop(f); bakAt = Date.now(); cmd('wipe'); };
  const setRest = v => { rest = v; send('set', { paused: rest }); };
  const hide = v => { hidden = v; for (const o of views.values()) if (!o.win.isDestroyed()) v ? o.win.hide() : o.ready && o.win.showInactive(); if (!v) cmd('redraw'); };
  // ---- 右键空处、点托盘：六样 ----
  const season = k => ({ label: `现在来：${T.SE[k][0]}（${T.SE[k][1]}）`, enabled: !rest && !!info.se && (info.se.k !== k || info.se.ph === 'out'), click: () => cmd('season', k) });
  const menu = () => Menu.buildFromTemplate([{ label: '打开七月流火…', click: () => openPanel() }, S,
    { label: '全部休息', type: 'checkbox', checked: rest, click: () => { setRest(!rest); tell('info', live()); } }, { label: '先藏起来', type: 'checkbox', checked: hidden, click: () => { hide(!hidden); tell('info', live()); } }, S,
    ...['spring', 'summer', 'autumn', 'winter'].map(season), ...(info.se && info.se.k && info.se.ph !== 'out' ? [{ label: `让${T.SE[info.se.k][0]}过去`, enabled: !rest, click: () => cmd('season', '') }] : []), ...common()]);
  // ---- 右键点在谁身上，只出它自己的动作 ----
  const WHO = { crow: ['crow'], fe: ['crow'], mound: ['crow'], veg: ['veg'], snail: ['snail'], worm: ['worm'], hive: ['bee'], comb: ['bee'], frog: ['frog'], water: ['rain'], hay: ['hay', 'butt', 'fire'], fire: ['fire', 'butt'], hop: ['hop'], puff: ['grass'], leaf: ['leaf'], drag: ['hay'], win: ['snow', 'man', 'crow'] };
  const menuOf = k => { const s = info.se || {}, sea = s.w ? 'winter' : s.k || '', L = []; let more = [];
    for (const w of WHO[k] || []) { const g = (sea ? T.SEACT[sea] : []).filter(x => x[0] === w), src = s.w ? g : g.length ? g : T.ACT[w] ? [[w, ...T.ACT[w]]] : []; for (const [, , A] of src) { const a = A.filter(x => x[0] !== 'leave' && x[0] !== 'purple' && !(x[0] === 'crow' && k === 'crow')); if (L.length && a.length) L.push(S); L.push(...a.filter(x => !x[2]).map(item)); more.push(...a.filter(x => x[2]).map(item)); if (w === 'crow' && !s.w) more.push(S, ...A.filter(x => x[0] === 'leave' || x[0] === 'purple').map(item)); } }
    if (!L.length && !more.length) return menu();
    return Menu.buildFromTemplate([...L, ...(more.length ? [{ label: '更多', submenu: more }] : []), S, { label: '打开七月流火…', click: () => openPanel(k === 'win' || L.length ? 'do' : '') }]); };
  // ---- 控制界面要的 ----
  const live = () => ({ info, rest, hidden, season: c.season });
  const screens = () => { const L = all(), n = L.filter(d => !c.off.includes(d.id)).length; return L.map((d, i) => ({ id: d.id, name: nameOf(d, i), on: !c.off.includes(d.id) || !n, last: n <= 1 })); };
  const state = () => ({ ...live(), size: c.size, pace: c.pace, lively: c.lively, snow: c.snow, allday: c.allday, rm: c.rm, rule: c.rule, odds: c.odds, draws: c.draws, w3: c.w3, text: c.text, login: login(), screens: screens() });
  const change = (k, a, v) => {
    if (k === 'size' && [1.4, 1, 0.7, 0.5, 0.35].includes(v)) { c.size = Z = v; layout(); }
    else if (k === 'pace' && [0.5, 1, 3].includes(v)) { c.pace = v; send('set', { pace: v }); }
    else if (k === 'lively' && [0.5, 1, 1.8].includes(v)) { c.lively = v; send('set', { lively: v }); }
    else if (k === 'season') { c.season = !!v; send('set', { season: c.season }); if (!v) cmd('season', ''); }
    else if (k === 'snow' && ['thin', 'mid', 'thick'].includes(v)) { c.snow = v; send('set', { snow: v }); }
    else if (k === 'allday') { c.allday = !!v; send('set', { allday: c.allday }); }
    else if (k === 'rm' && Object.hasOwn(c.rm, a) && Number.isFinite(v)) { c.rm[a] = v; send('set', { rm: { [a]: v } }); }
    else if (k === 'rest') setRest(!!v); else if (k === 'hidden') hide(!!v);
    else if (k === 'scr') { const id = +a, off = c.off.filter(x => x !== id); if (!v) off.push(id); if (all().some(d => !off.includes(d.id))) { c.off = off; layout(); } tell('info', { screens: screens() }); } };
  const panelAct = (k, a) => { if (k === 'do' && typeof a === 'string') doIt(a); else if (k === 'season') { if (!rest) cmd('season', a || ''); } else if (k === 'E' && Array.isArray(a)) cmd('E', a); else if (k === 'reset') cmd('reset'); else if (k === 'wipe') wipe(); };
  mkSim(); layout();
  const timer = setInterval(() => { if (pending > 2 && pending++ < 120) return; if (pending >= 120) pending = 0; pending++; const m = screen.getCursorScreenPoint(); send('tick', m.x / Z, m.y / Z); }, 1000 / 60);
  const flush = () => new Promise(r => { if (!sim || sim.isDestroyed()) return r(); const t = setTimeout(r, 800); waitSave = () => { clearTimeout(t); waitSave = null; r(); }; send('save?'); });
  return { menu, menuOf, layout, state, change, act: panelAct, popup: () => popup(under()), flush, set: o => send('set', o), _: { views, get sim() { return sim; }, cmd, get info() { return info; } },
    async stop() { await flush(); dead = true; clearInterval(timer); for (const k in H) ipcMain.removeListener(k, H[k]); for (const o of views.values()) o.win.destroy(); views.clear(); if (sim) sim.destroy(); if (panel && !panel.isDestroyed()) panel.close(); } };
}

"""+tea+r"""const appCfg = cfg;

app.whenReady().then(() => {
  const o = get('settings.json');
  if (o) { if (o.pet in KINDS) cfg.pet = o.pet; Object.assign(cfg.snail, o.snail); const n = o.world || {}; Object.assign(W.odds, o.crow && o.crow.odds, n.odds); Object.assign(W.rule, n.rule); if (o.world && !n.v5 && W.rule.purple === 50) W.rule.purple = 25; /* 紫芽的默认从 50% 降到 25%，只换一次 */ Object.assign(W.rm, n.rm); for (const k of ['size', 'pace', 'lively', 'text', 'season', 'snow', 'allday']) if (n[k] != null) W[k] = n[k];
    if (o.world && !n.v52 && W.text === TEXT0) W.text = TEXT; /* 紫芽默认的字换了，自己改过的不动 */ for (const k in n.draws || {}) if (okDraw(n.draws[k])) W.draws[k] = n.draws[k]; for (const k in n.w3 || {}) if (okW(n.w3[k])) W.w3[k] = n.w3[k];
    if (Array.isArray(n.off)) W.off = n.off; else if (n.where != null && n.where !== 'all' && all().some(d => d.id === n.where)) W.off = all().map(d => d.id).filter(id => id !== n.where); }
  { tray = new Tray(mac ? nativeImage.createEmpty() : nativeImage.createFromPath(path.join(__dirname, 'tray.png'))); if (!mac) tray.setToolTip('DeskPet'); const f = () => { if (pet) tray.popUpContextMenu(pet.menu()); }; tray.on('click', f); tray.on('right-click', f); }
  swap(cfg.pet);
  let lt = null; for (const e of ['display-metrics-changed', 'display-added', 'display-removed']) screen.on(e, () => { clearTimeout(lt); lt = setTimeout(() => { if (pet) pet.layout(); refresh(); }, 250); });
});
let bye = false; app.on('before-quit', e => { if (bye || !pet || !pet.flush) return; e.preventDefault(); pet.flush().then(() => { bye = true; app.quit(); }); });
app.on('window-all-closed', () => {});
if (process.env.DESK_TEST) global.__desk = { get pet() { return pet; }, cfg, openPanel, get panel() { return panel; } };
"""
open('main.js','w',encoding='utf-8',newline='\n').write(s)
