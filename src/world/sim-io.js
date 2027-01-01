// 隐藏页：接主进程的指令，算完把画面发回去
(()=>{const w=window.__w,io=window.deskIO;if(!io)return;let ready=false,paused=false,last=performance.now(),st=0,ers=[],prevOver=null;
const err=e=>io.send('err',String(e&&e.stack||e));
w.onMenu=t=>io.send('menu',t||'');
// 画面页的简报：草堆多高、火烧到哪、蚂蚱在哪、鼠标下面是什么
io.on('gs',(id,o)=>{if(ready)try{w.Gn.got(id,o)}catch(e){err(e)}});
// 读一份存档，并且空跑几步、画一帧，确认真的能用。存档坏了会在这里现形，不会带着它开机
const tryLoad=o=>{try{if(!w.load(o))return false;for(let i=0;i<5;i++)w.tick(.012);const g=w.get();if(!g.plants.every(p=>isFinite(p.t+p.b+p.w+p.e+p.f))||!g.seeds.every(s=>isFinite(s.x+s.y))||g.sn.st!='gone'&&!isFinite(g.sn.x+g.sn.y+g.sn.k))throw Error('存档里有坏数');w.frame();w.redraw();return true}catch(e){err(e);return false}};
const fresh=()=>{try{w.reset()}catch(e){err(e);try{w.reset()}catch{}}};
io.on('init',o=>{w.screens(o.screens);Object.assign(w.RULE,o.rule);w.setRM(o.rm||{});w.odds(o.odds);w.draws(o.draws,o.w3);w.pace=o.pace;w.lively=o.lively||1;w.text=o.text;if('season'in o)w.Se.auto=o.season;if(o.snow)w.Wn.thick=o.snow;w.Nt.allDay=o.allday;paused=!!o.paused;
 // 依次试：这一份 → 上一份备份 → 上次开机确认过能读的那份 → 重新开局
 const L=[o.world,...(o.baks||[])],k=L.findIndex(x=>x&&tryLoad(x));if(k<0){Object.assign(w.E,o.E||{});fresh()} 
 io.send('loaded',k);ready=true;last=performance.now();io.send('info',w.info())});
io.on('screens',l=>w.screens(l));
io.on('set',o=>{if('rule'in o)Object.assign(w.RULE,o.rule);if('rm'in o)w.setRM(o.rm);if('odds'in o)w.odds(o.odds);if('draws'in o)w.draws(o.draws,o.w3);if('pace'in o)w.pace=o.pace;if('lively'in o)w.lively=o.lively;if('text'in o)w.text=o.text;if('season'in o)w.Se.auto=o.season;if('snow'in o)w.Wn.thick=o.snow;if('allday'in o)w.Nt.allDay=o.allday;if('paused'in o)paused=o.paused});
io.on('cmd',(k,a)=>{if(!ready)return;if(k=='do')w.doIt(a);else if(k=='E'){w.setE(a[0],a[1])}else if(k=='sow')w.plantOne(a||undefined);else if(k=='reset')fresh();else if(k=='wipe'){fresh();io.send('save',w.save())}else if(k=='season'){a?w.Se.call(a):w.Se.end()}else if(k=='redraw')w.redraw();io.send('info',w.info())});
io.on('btn',(v,b)=>{if(!ready)return;if(v=='down')w.down(b);else if(v=='up')w.up();else w.cancel()});
io.on('save?',()=>io.send('save',ready?w.save():null,1));
io.on('tick',(x,y)=>{if(!ready)return;const t=performance.now(),dt=Math.min(.05,(t-last)/1000);last=t;w.cursor(x,y);let over=false;
 // 出错：存一下再读回来接着跑；十秒里连错五次，说明状态已经坏了，重新开局
 try{over=w.run(dt,paused)}catch(e){err(e);ers=ers.filter(v=>t-v<1e4);ers.push(t);if(ers.length>=5){ers=[];fresh()}else{try{const o=JSON.parse(JSON.stringify(w.save()));if(!w.load(o))fresh()}catch{fresh()}}}
 const fr=w.frame(),hasFr=Object.keys(fr).length>0;if(hasFr||over!==prevOver)prevOver=over;io.send('frame',hasFr?fr:null,over);st+=dt;if(st>1){st=0;io.send('info',w.info())}w.sv=(w.sv||0)+dt;if(w.sv>20){w.sv=0;io.send('save',w.save())}});
io.send('sim-ready')})();
