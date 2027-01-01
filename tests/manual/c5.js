const fs=require('fs');module.exports=async T=>{const{sim,wait}=T;const st=()=>sim('JSON.stringify([__w.E,__w.RULE.come,__w.text,__w.pace,__w.get().plants.map(p=>[p.sc,p.kind,+p.t.toFixed(2),p.mode]),__w.get().seeds.length,__w.get().sn.st,__w.C.m,__w.OC&&__w.OC.W])');
console.log('启动',await st());
if(process.env.ST=='1'){await sim(`(()=>{const w=__w;w.setE('snail',1);w.reset('snail');for(const[s,k,f,t]of[[0,'cabbage',.2,.7],[1,'lettuce',.5,.4]]){w.use(s);w.get().plants.push(w.PM.mk({kind:k,f,t}))}return 1})()`);await wait(3000);console.log('关前',await st());require('electron').app.quit();await wait(3000);}
if(process.env.ST=='2'){const{app}=require('electron');app.getAppMetrics();await wait(15000);const m=app.getAppMetrics();console.log(m.map(x=>[x.type,x.name||'',x.cpu.percentCPUUsage.toFixed(1)+'%',Math.round(x.memory.workingSetSize/1024)+'MB'].join(' ')).join('\n'));}
};
