module.exports = async T => {
  T.W().sim.webContents.on('console-message', (...a) => console.log('sim', a[2] || a[0].message)); for (const o of T.W().views.values()) o.win.webContents.on('console-message', (...a) => console.log('view', a[2] || a[0].message));
  console.log(await T.sim('JSON.stringify(__w.info())'));
  await T.sim(`(()=>{const w=__w;Object.assign(w.E,{veg:1,snail:1,crow:1});w.reset('veg');w.use(0);w.get().plants.push(w.PM.mk({kind:'cabbage',f:.3,t:1,h:1,b:1,mat:1}),w.PM.mk({kind:'lettuce',f:.75,t:.97}));w.RULE.come=100;w.RULE.snap=100;w.RULE.cb=100})()`);
  for (let i = 0; i < 8; i++) { await T.wait(3000); await T.shot(1, `/tmp/e${i}.png`); console.log(i, await T.sim(`(()=>{const g=__w.get();return JSON.stringify([g.msg,g.sn.st,__w.C.m,__w.C.stay|0,g.logs.slice(0,3).map(l=>l.s),g.seeds.length])})()`)); }
};
