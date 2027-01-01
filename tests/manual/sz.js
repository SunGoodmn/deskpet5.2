module.exports=async T=>{const{sim,wait,shot}=T;const find=(m,...p)=>p.reduce((q,l)=>(q.submenu||q).items.find(i=>i.label===l),m);
await sim(`(()=>{const w=__w;w.setE('snail',1);w.reset('none');w.use(0);w.get().plants.push(w.PM.mk({kind:'cabbage',f:.2,t:1,mat:1}),w.PM.mk({kind:'lettuce',f:.35,t:1,mat:1}));w.arrive(0,380);w.start('snail');return 1})()`);await wait(3000);let i=0;
for(const s of['大','中','小','迷你','超级迷你']){find(T.desk.pet.menu(),'大小',s).click();await wait(500);await sim(`(()=>{for(let i=0;i<200;i++)__w.tick(.02);return 1})()`);await wait(600);await shot(1,'/tmp/v'+(i++)+'.png');console.log(s,T.desk.cfg.world.size,await sim('JSON.stringify([__w.get().scr[0].w,__w.get().msg,__w.get().plants.length])'))}
// 屏幕勾选
const m=()=>find(T.desk.pet.menu(),'屏幕').submenu.items.map(i=>[i.label,i.checked,i.enabled]);console.log(JSON.stringify(m()));find(T.desk.pet.menu(),'大小','中').click();find(T.desk.pet.menu(),'屏幕').submenu.items[0].click();await wait(900);console.log(JSON.stringify(m()),T.W().views.size,await sim('JSON.stringify([__w.get().scr.map(s=>s.id),__w.get().plants.map(p=>p.sc),__w.get().sn.st])'));find(T.desk.pet.menu(),'屏幕').submenu.items[0].click();await wait(900);console.log(JSON.stringify(m()),T.W().views.size);
for(const l of['热闹','安静']){find(T.desk.pet.menu(),'热闹程度',l).click()}console.log(T.desk.cfg.world.lively);
};
