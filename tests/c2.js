const { Menu, app } = require('electron');
module.exports = async T => {
  const { sim, wait, shot } = T; let pops = 0; Menu.prototype.popup = function () { pops++; T.last = this; };
  const G = () => sim(`(()=>{const g=__w.get(),c=g.snapG;return{c:c&&(c.p||[c.x,c.y]),m:__w.C.m,held:__w.OC.held,msg:g.msg,sn:[g.scr[g.sn.sc].x0+g.sn.x,g.scr[g.sn.sc].y0+g.sn.y],st:g.sn.st,bk:__w.SB.k.st,br:g.sn.br,sc:g.sn.sc,csc:g.me.sc,pl:g.plants.map(p=>[p.sc,p.mode,p.t.toFixed(2),p.wall]),grab:g.grab&&g.grab.t}})()`);
  const move = async (x, y, n = 15) => { const a = { ...T.cur }; for (let i = 1; i <= n; i++) { T.cur = { x: a.x + (x - a.x) * i / n, y: a.y + (y - a.y) * i / n }; await wait(16); } };
  await sim(`(()=>{const w=__w;w.reset('none');w.use(0);w.get().plants.push(w.PM.mk({kind:'cabbage',f:.2,t:1,mat:1}));w.C.stay=999;w.arrive(0,900);w.C.poopAt=w.C.meetAt=w.C.fun=1e9})()`);
  await wait(5000); let g = await G(); console.log('乌鸦落地', JSON.stringify(g));
  T.cur = { x: g.c[0], y: g.c[1] - 30 }; await wait(200); console.log('窗口收鼠标', T.W().views.get(1).over);
  T.btn(1, 'mouseDown'); await wait(60); T.btn(1, 'mouseUp'); await wait(150); await shot(1, '/tmp/m0.png');
  g = await G(); T.cur = { x: g.c[0], y: g.c[1] - 30 }; await wait(60); T.btn(1, 'mouseDown'); await wait(2400); console.log('按住 2 秒', JSON.stringify(await G())); await move(1200, 700); await shot(1, '/tmp/m1.png'); await move(2300, 500); await wait(700); await shot(2, '/tmp/m2.png'); T.btn(1, 'mouseUp'); await wait(5000); g = await G(); console.log('放到屏幕 2', JSON.stringify(g)); await shot(2, '/tmp/m3.png');
  // 蜗牛
  await sim(`__w.get().sn.st=='gone'&&__w.doIt('snail')`); await wait(5500); g = await G(); console.log('蜗牛', JSON.stringify(g)); let id = g.sc + 1;
  T.cur = { x: g.sn[0], y: g.sn[1] - 15 }; await wait(120); console.log('收鼠标', T.W().views.get(id).over); T.btn(id, 'mouseDown'); await wait(60); T.btn(id, 'mouseUp'); await wait(700); console.log('点一下', (await G()).bk);
  T.btn(id, 'mouseDown'); await wait(2300); console.log('按住壳', (await G()).bk); await move(id == 1 ? 600 : 2400, 500); await shot(id, '/tmp/m4.png'); T.btn(id, 'mouseUp'); await wait(600); console.log('甩出', (await G()).bk); await wait(1500);
  // 右键
  g = await G(); T.cur = { x: g.sn[0], y: g.sn[1] - 12 }; await wait(200); T.btn(g.sc + 1, 'mouseDown', 'right'); await wait(80); T.btn(g.sc + 1, 'mouseUp', 'right'); await wait(200); console.log('右键弹菜单', pops);
  const dump = (m, d = 0) => m.items.map(i => '  '.repeat(d) + (i.type === 'separator' ? '———' : (i.checked ? '✓' : '') + i.label + (i.enabled ? '' : ' (灰)')) + (i.submenu ? '\n' + dump(i.submenu, d + 1) : '')).join('\n'); if (T.last) console.log(dump(T.last));
  // 拔菜
  T.cur = { x: 1512 * .2, y: 300 + 982 - 30 }; await wait(200); console.log('菜上', T.W().views.get(1).over); T.btn(1, 'mouseDown'); await wait(1500); await shot(1, '/tmp/m5.png'); await wait(900); await move(1700, 500, 30); await shot(2, '/tmp/m6.png'); T.btn(1, 'mouseUp'); await wait(2500); console.log('拔菜后', JSON.stringify((await G()).pl)); await shot(2, '/tmp/m7.png');
};
