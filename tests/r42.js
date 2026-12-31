// 4.2 真窗口：4.1 旧存档、菜单、设置、下雨、青蛙、真鼠标
const fs=require('fs');module.exports=async T=>{const{sim,wait}=T;for(const o of[T.W().sim,...[...T.W().views.values()].map(o=>o.win)])o.webContents.on('console-message',(...a)=>console.log('页面',(a[2]||a[0].message||'').slice(0,300)));
 while(await sim('__w.get().clk')<1)await wait(300);
 console.log('旧存档',await sim('JSON.stringify([__w.get().plants.length,!!__w.Bz.N,__w.E,__w.RM,__w.RULE.hive,__w.RULE.small,__w.text])'));
 const pet=T.desk.pet,find=(m,...p)=>{let it;for(const l of p){it=m.items.find(i=>i.label===l);if(!it)throw Error('没有 '+l);m=it.submenu}return it},M=()=>pet.menu();
 console.log('菜单',M().items.map(i=>i.label||'—').join(' '));
 find(M(),'东西掉地上留多久','羽毛','一直留着').click();find(M(),'青蛙叫声').click();await wait(1500);
 console.log('改后',await sim('JSON.stringify([__w.RM,__w.E.snd])'),find(M(),'东西掉地上留多久','羽毛','一直留着').checked,find(M(),'青蛙叫声').checked);
 await sim('(()=>{__w.reset("none");__w.arrive(0,900);__w.plantOne("cabbage");return 1})()');await wait(6000);
 find(M(),'现在就做','天气','来场雨').click();await wait(1500);find(M(),'现在就做','青蛙','叫它来').click();await wait(9000);
 console.log(await sim('JSON.stringify([__w.Rn.on,__w.Rn.sc,__w.Frog1.here(),__w.Frog1.sc])'));const s1=await sim('__w.Rn.sc+1');await T.shot(s1,'/tmp/r_rain.png');
 await sim('(()=>{const p=__w.get().plants[0];if(p){p.t=1;p.mat=1;p.b=1;p.blo=1;p.h=1;p.w=.46;p.wt=0;p.wall=0;p.f=.4;p.sc=0}__w.Rn.stop();return 1})()');await wait(2500);
 // 真鼠标：枯菜左键按满两秒
 const xy=JSON.parse(await sim('(()=>{const p=__w.get().plants[0],s=__w.get().scr[0];return JSON.stringify(p&&[s.x0+__w.PM.X0(p),s.fl])})()'));console.log('枯菜',xy);
 if(xy){for(const dy of[60,90,30]){T.cur={x:Math.round(xy[0]),y:Math.round(xy[1]-dy)};await wait(400);if(T.W().views.get(1).over)break}console.log('能点',T.W().views.get(1).over);T.btn(1,'mouseDown');await wait(2500);T.btn(1,'mouseUp');console.log(await sim('JSON.stringify([__w.get().plants.map(p=>p.mode),__w.get().logs[0].s])'))}
 // 拎青蛙
 await sim('(()=>{if(!__w.Frog1.here()||__w.Frog1.sc)__w.Frog1.reset(),__w.Frog1.come({sc:0});return 1})()');await wait(5000);
 const fx=JSON.parse(await sim('(()=>{const s=__w.get().scr[0];return JSON.stringify([s.x0+__w.Fg.X,s.fl+__w.Fg.y,__w.Fg.msg])})()'));T.cur={x:Math.round(fx[0]),y:Math.round(fx[1]-6)};await wait(200);T.btn(1,'mouseDown');await wait(500);T.cur={x:T.cur.x+40,y:T.cur.y-150};await wait(500);console.log('拎着',await sim('__w.Fg.msg'));await T.shot(1,'/tmp/r_frog.png');T.btn(1,'mouseUp');await wait(1500);console.log('放手',await sim('__w.Fg.msg'));
 find(M(),'现在就做','青蛙','叫两声').click();await wait(2500);console.log('叫',await sim('__w.Frog1.snd.n'));
 const n=process.getCPUUsage();await sim('(()=>{__w.Rn.now({size:.95,wide:20,mode:"pop",x:700,sc:0});return 1})()');await wait(6000);
 T.desk.pet.flush&&await T.desk.pet.flush();const w=JSON.parse(fs.readFileSync('/tmp/deskud/world.json')),st=JSON.parse(fs.readFileSync('/tmp/deskud/settings.json'));console.log('存档',Object.keys(w).join(),JSON.stringify(st.world.rm));console.log('错误日志',fs.existsSync('/tmp/deskud/error.log')?fs.readFileSync('/tmp/deskud/error.log','utf8').slice(0,600):'无')};
