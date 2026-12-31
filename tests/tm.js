// 测试外壳：假三屏、假鼠标
const { app, screen, BrowserWindow } = require('electron'), fs = require('fs');
process.env.DESK_TEST = '1'; app.setPath('userData', process.env.UD || '/tmp/deskud');
const D = [[1, 0, 300, 1512, 982, 38, 0, true], [2, 1512, 0, 1920, 1080, 25, 0, false]].map(([id, x, y, w, h, t, b, internal]) => ({ id, label: '屏' + id, internal, bounds: { x, y, width: w, height: h }, workArea: { x, y: y + t, width: w, height: h - t - b }, size: { width: w, height: h }, scaleFactor: 1 }));
let cur = { x: 700, y: 600 }, L = D;
app.on('web-contents-created',(e,w)=>{w.on('console-message',e=>console.log('控制台',e.message,(e.sourceId||'').split('/').pop(),e.lineNumber));w.on('preload-error',(e,p,x)=>console.log('预载',x.message))});
app.whenReady().then(() => {
  screen.getAllDisplays = () => L; screen.getPrimaryDisplay = () => L[0]; screen.getCursorScreenPoint = () => cur;
  screen.getDisplayNearestPoint = p => L.find(d => p.x >= d.bounds.x && p.x < d.bounds.x + d.bounds.width && p.y >= d.bounds.y && p.y < d.bounds.y + d.bounds.height) || L[0];
  require(process.env.APPDIR + '/main.js');
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const T = { D, wait, set cur(p) { cur = p; }, get cur() { return cur; }, set L(v) { L = v; screen.emit('display-removed', {}, {}); }, get desk() { return global.__desk; }, W: () => global.__desk.pet._,
    sim: s => T.W().sim.webContents.executeJavaScript(s),
    async shot(id, f) { const o = T.W().views.get(id), i = await o.win.webContents.capturePage(); fs.writeFileSync(f, i.toPNG()); },
    btn: (id, type, b = 'left') => { const o = T.W().views.get(id), a = D.find(d => d.id === id).workArea; o.win.webContents.sendInputEvent({ type, button: b, x: Math.round(cur.x - a.x), y: Math.round(cur.y - a.y), clickCount: 1 }); } };
  setTimeout(async () => { try { await require(process.env.CASE)(T); } catch (e) { console.log('CASE ERR', e.stack); } app.exit(0); }, 2500);
});
