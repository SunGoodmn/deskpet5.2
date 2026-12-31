// 截图：逐个动作放大看
const fs=require('fs');module.exports=async T=>{const{sim,wait}=T;for(const o of[T.W().sim,...[...T.W().views.values()].map(o=>o.win)])o.webContents.on('console-message',(...a)=>console.log('页面',a[2]||a[0].message));
 await sim(`(()=>{const w=__w;w.Nt.hr=9;w.reset('none');w.arrive(0,700);const t=w.PM;return 1})()`);await wait(4000);
 const shots=JSON.parse(process.env.SH);let k=0;for(const[code,ts,sp]of shots){console.log(code.slice(0,60),await sim(`(()=>{const w=__w,g=w.get(),C=w.C;C.poopAt=C.meetAt=C.fun=1e9;C.big=-1e9;${code};return 1})()`));let t0=0;for(const t of ts){const n=Math.round((t-t0)/.02);await sim(`(()=>{for(let i=0;i<${n};i++){__w.idle=0;__w.tick(.02)}return 1})()`);t0=t;await wait(180);const f='/tmp/v'+(k++)+'.png';await T.shot(1,f);const p=await sim('(()=>{const g=__w.get(),s=g.snapG;return JSON.stringify([g.msg,s?s.p||[s.x,s.y]:null,__w.Nt.Lt.x,__w.Nt.Pd.x,g.sn.st,g.sn.x])})()');console.log(k-1,p);}}
};
