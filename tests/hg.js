// 真窗口：挂巢、碎巢、角上巢、存档，看画面页有没有报错，截图
module.exports=async T=>{const{sim,wait}=T;const fs=require('fs');await wait(2000);const V=[...T.W().views.values()];for(const v of V)v.win.webContents.on('console-message',(...a)=>console.log('画面页',a[2]||a[0].message));
const nest=(co,x,age)=>sim(`(()=>{const w=__w;w.RULE.hang=0;w.RULE.fwd=100;w.Bz.load({x:${x},co:${co},size:.95,hT:0,clicks:0,life:99,e:1,age:${age},dh:0},0);return 1})()`);
await sim(`(()=>{const w=__w;Object.assign(w.E,{veg:0,snail:1,crow:1,worm:0,pool:0,sun:0,bee:1});w.reset('none');w.start('snail');w.use(0);w.arrive(0,900);return 1})()`);await wait(6000);
for(const[co,x,age,n]of[[1,0,0,'corner'],[0,.55,240,'dry']]){await nest(co,x,age);let ok=0;for(let i=0;i<60;i++){if(await sim('__w.C.act!=="hang"&&__w.free1()'))break;await wait(300)}for(let i=0;i<60&&!ok;i++){ok=await sim(`(()=>{const w=__w;if(w.C.act=='hang')return 1;if(w.free1())w.C.fq='hang';return 0})()`);await wait(300)}
 let seen=0;for(let i=0;i<90;i++){const s=await sim(`(()=>{const w=__w,s=w.get().snapG;return [w.get().msg,s&&s.hg?s.hg.t:-1,w.C.act]})()`);if(s[1]>(n=='dry'?1.7:3.4)&&!seen){seen=1;const im=await V[0].win.webContents.capturePage();fs.writeFileSync('/tmp/real_'+n+'.png',im.toPNG())}if(seen&&s[2]!=='hang')break;await wait(250)}
 console.log(n,'排上',ok,'看见',seen,await sim('JSON.stringify([__w.get().logs.slice(0,4).map(l=>l.s),__w.Bz.save()])'));await sim('__w.Bz.reset()')}
console.log('菜单',!!T.W(),await sim('JSON.stringify([__w.CAN.bhang(),__w.CAN.bdrink()])'))}
