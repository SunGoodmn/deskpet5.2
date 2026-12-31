// 5.0 真窗口：菜单叫冬天、下雪、点雪堆、滚雪球、存档重开
const fs=require('fs');module.exports=async T=>{const{sim,wait}=T;const pet=T.desk.pet,M=()=>pet.menu(),find=(...p)=>{let m=M(),it;for(const l of p){it=m.items.find(i=>i.label===l);if(!it)throw Error('没有 '+l);m=it.submenu}return it};
 while(await sim('__w.get().clk')<1)await wait(300);
 console.log('菜单',M().items.map(i=>i.label||'—').join(' '));
 await sim('(()=>{const w=__w;w.reset("none");w.plantOne("cabbage");w.plantOne("lettuce");w.Bz.put({sc:0,x:900,size:.8,n:9});for(let i=0;i<200;i++)w.tick(.03);w.get().plants.forEach((p,i)=>{p.t=1;p.mat=1;p.h=1;p.b=i?0:1;p.blo=1});return 1})()');
 find('季节','现在来：肃霜 · 冬').click();await wait(2500);find('积雪','厚').click();console.log('季',M().items.find(i=>/^季节/.test(i.label)).label);
 find('冬天现在就做','跳过结霜，直接到深冬').click();await wait(1500);find('冬天现在就做','天气','下场雪').click();await wait(1500);find('冬天现在就做','乌鸦','叫它来').click();find('冬天现在就做','雪人','来一个').click();await wait(16000);
 await T.shot(1,'/tmp/e1.png');await T.shot(2,'/tmp/e2.png');
 // 真鼠标：找一处雪堆拖一段
 const g=JSON.parse(await sim('(()=>{const w=__w.WS[0],f=w.Snow.f;let b=0,x=0;for(let i=60;i<f.columns-120;i++)if(f.depth[i]>b){b=f.depth[i];x=i*3}const s=__w.get().scr[0];return JSON.stringify([s.x0+x,s.fl-4,b,w.Snow.w.balls.list.length])})()'));console.log('雪堆',g);
 T.cur={x:g[0],y:g[1]};await wait(400);console.log('接住鼠标',T.W().views.get(1).over);T.btn(1,'mouseDown');for(let i=0;i<70;i++){T.cur={x:g[0]+i*4,y:g[1]};await wait(25)}T.btn(1,'mouseUp');console.log('球',await sim('JSON.stringify(__w.WS[0].Snow.w.balls.list.map(b=>[b.x|0,+b.radius.toFixed(1),!!b.core]))'));
 T.cur={x:400,y:500};const c0=process.cpuUsage(),t0=Date.now();const m0=await sim('performance.now()');await wait(5000);const app=require('electron').app;console.log('CPU',app.getAppMetrics().map(m=>m.type+(m.name||'')+' '+m.cpu.percentCPUUsage.toFixed(0)).join('，'));
 await wait(21000);const j=JSON.parse(fs.readFileSync(process.env.UD+'/world.json'));console.log('存档',JSON.stringify(j).length,!!j.win,j.se.k,Object.keys(j.win.scr));
 find('换桌宠','茶壶蜗牛').click();await wait(1500);find('换桌宠','七月').click();await wait(5000);console.log('重开',await sim('JSON.stringify([__w.Se.k,__w.Wn.on,__w.WS.length,__w.get().plants.map(p=>[p.w,!!p.fz]),!!__w.Bz.N,__w.WS[0].Snow.w.balls.list.length,!!__w.WS[0].Man.m||!!__w.WS[1].Man.m])'));await T.shot(1,'/tmp/e3.png');
 T.L=T.D.slice(0,1);await wait(2500);console.log('拔屏',await sim('JSON.stringify([__w.Wn.on,__w.WS.length,__w.get().plants.length])'));T.L=T.D;await wait(2500);console.log('插回',await sim('JSON.stringify([__w.Wn.on,__w.WS.length])'));
 find('季节：肃霜 · 冬','马上结束').click();await wait(3000);console.log('错误',fs.existsSync(process.env.UD+'/error.log')?fs.readFileSync(process.env.UD+'/error.log','utf8').slice(0,900):'没有')};
