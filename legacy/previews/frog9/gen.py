A=lambda f:open(f).read()
o=A('../frog8/gen.py');i=o.index("let kind='cabbage',cnt=0");j=o.index("const veg=()=>{");k=o.index("\n",j);VEG=o[i:k]
KD=o[o.index("const KD={"):o.index("},V=Fg.Veg")+1].replace("const KD=","")
h=A('../rain4/gen.py');css=h[h.index('<style>')+7:h.index('</style>')].replace('clamp(280px,52vh,480px)','clamp(320px,56vh,520px)')
rain=A('../rain8/rain.js')
for a,b in[('if(!P&&r.t>9)pond(r.x)',''),('if(!P&&r.held>2)pond(r.x)',''),("const deep=x=>dep[max(0,min(dep.length-1,Math.round(x/G)))]||0;","const deep=x=>Sp.surf(x)*.75;")]:
    assert rain.count(a)==1;rain=rain.replace(a,b)
page='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>小树蛙：拎、进出场、淋雨、水坑</title>
<meta name="claude:search" content="桌宠 DeskPet 小树蛙的鼠标互动和进出场预览：能拎起来松手，点了会跳走，从屏幕边或菜后面跳进来，淋雨，跳进水坑溅水花，趴着睡觉。">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>'''+css+'''#bx{isolation:isolate}#sv,#s1,#s0{overflow:hidden}#s0{z-index:0}#sv{z-index:999;touch-action:none;-webkit-user-select:none;user-select:none}#bx>canvas{width:auto;height:auto;inset:auto;left:0;top:0;transform-origin:0 0;pointer-events:none}#bx>canvas.r{width:100%;height:100%}#c1{z-index:0}#c2{z-index:1000}</style></head><body data-bg="d"><div id="bx"><canvas id="c1" class="r"></canvas><svg id="s0"><g id="w0"></g></svg><svg id="s1"><g id="w1"></g></svg><svg id="sv" role="img" aria-label="小树蛙、一棵菜和一个水坑"><g id="w"></g></svg><canvas id="c2" class="r"></canvas></div>
<main><h1>小树蛙：拎、进出场、淋雨、水坑</h1><p id="say" role="status"></p>
<div class="g" id="do"><button data-k="side">从侧边进来</button><button data-k="veg">从菜后面出来</button><button data-k="pool">跳水坑</button><button data-k="rain">下雨 / 雨停</button><button data-k="sleep">睡觉</button><button data-k="out">离场</button></div>
<div class="g"><button data-k="held" id="dm">演示拎起来</button><button id="slow" aria-pressed="false">慢放</button><button id="bg" aria-pressed="false">浅色桌面</button></div>
<p>用鼠标试：按住青蛙拎起来，松手就落地；拎到屏幕边上或菜叶上松手会粘住。点一下它会跳开。鼠标靠近时，它的眼睛跟着看。点水坑也会溅水。</p></main>
<script>__CA__</script><script>__FG__</script><script>__SN__</script><script>__BE__</script><script>__ST__</script><script>__AC__</script><script>__SP__</script><script>{const $=i=>document.getElementById(i);let sp=1,WW=0,H=400,Z=1,near=false;
const KD='''+KD+''',V=Fg.Veg,SC=4,OX=130,OY=140,tmp=document.createElement('canvas').getContext('2d'),box=$('bx');let cv=[];
'''+VEG+'''
// 松手的地方离哪片叶子最近：返回那条路上的位置
V.near=(x,y)=>{let b=null;const F0=V.F,R0=RT;for(const A of V.L){RT={kind:'leaf',A,B:null};V.F={[A.rank]:{f:0,v:0,w:0}};V.P=null;const p=V.path();for(let i=2;i<p.length-2;i++){const d=Math.hypot(V.x+p[i][0]-x,p[i][1]-y);if(!b||d<b.d)b={d,u:p[i][2],A,k:i/p.length}}}if(b&&b.d<26){RT={kind:'leaf',A:b.A,B:null};V.F={[b.A.rank]:{f:0,v:0,w:0}};V.P=null;cut();const L=V.len();b.u=Math.max(10,Math.min(L-7,b.u))}else{RT=R0;V.F=F0;V.P=null}return b};
let raining=0,rt=0,bd=[],fd=[],tasks=[],dn=null,mpos=null,idle=0;const g1=$('c1').getContext('2d'),g2=$('c2').getContext('2d'),mix=(a,b,u)=>a+(b-a)*u,rnd=(a=0,b=1)=>a+Math.random()*(b-a);
const fit=()=>{const r=$('bx').getBoundingClientRect(),q=Math.min(2,devicePixelRatio||1);Z=Math.max(.82,Math.min(1.75,r.width/560));const w=r.width/Z;H=r.height/Z;for(const i of['sv','s1','s0'])$(i).setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);for(const i of['w','w1','w0'])$(i).setAttribute('transform',`translate(0 ${r.height-2*Z}) scale(${Z})`);for(const g of[g1,g2]){g.canvas.width=r.width*q;g.canvas.height=r.height*q;g.setTransform(q*Z,0,0,q*Z,0,0)}if(Math.abs(w-WW)>2){WW=w;Fg.init(w,H);V.x=w*.22;Fg.reset(w*.48);Fg.free();Rain.init(w);Sp.clear();Sp.set({x:w*.76});Sp.fill(9,Math.min(98,w*.2),w*.23)}
 for(const q of cv){}};
Fg.HK.land=(x,p)=>{if(Sp.D(x)>1){Sp.hit(x,1.9*p);if(p>.8)for(const b of bd)b.w=0}};Fg.HK.off=x=>{if(Sp.D(x)>1)Sp.hit(x,.8)};
// 身上的水珠：挂在背上，攒大了顺着背往屁股滑，滴下去
const wet=d=>{const p=Fg.skin(.4),I=raining&&!Fg.gone&&!Fg.beh?Rain.inten(p[0]):0;if(I>.05&&Math.random()<I*d*70){const u=Math.random()**1.2*.9,q=Fg.skin(u);Rain.K.sa=.5;Rain.spit(q[0],-q[1],1,.5,-.3,1,-q[1]-6);if(u<.14&&Math.random()<.5)Fg.blink();if(bd.length<11)bd.push({u,r:rnd(.5,.8),m:rnd(.85,1.35),v:0,w:rnd(.3,2)})}
 for(const b of bd){b.r=Math.min(b.m,b.r+I*.3*d);b.w-=d*(b.r>b.m*.95?1.6:.5);if(b.w<0){b.v=Math.min(1.1,b.v+1.5*d);b.u+=b.v*d;if(Math.random()<d*2){b.w=rnd(.1,.6);b.v=0}}for(const c of bd)if(c!==b&&!c.x&&!b.x&&Math.abs(c.u-b.u)<.035){b.r=Math.min(1.5,Math.cbrt(b.r**3+c.r**3));c.x=1;b.w=0}if(b.u>=1){b.x=1;const q=Fg.skin(1);fd.push({x:q[0],y:q[1],v:0,r:b.r})}}bd=bd.filter(b=>!b.x);
 const jn=Fg.job;if((jn=='jump'||jn=='held'||jn=='leap'||jn=='fall')&&bd.length&&Math.random()<d*9){const b=bd.pop(),q=Fg.skin(Math.min(1,b.u));fd.push({x:q[0],y:q[1],v:-60,vx:rnd(-50,50),r:b.r})}
 for(const f of fd){f.v+=620*d;f.y+=f.v*d;f.x+=(f.vx||0)*d;if(f.y>=-Sp.surf(f.x)){f.o=1;Rain.hit(f.x,0)}}fd=fd.filter(f=>!f.o)};
const beads=()=>{let s='';for(const b of bd){const q=Fg.skin(Math.min(1,b.u)),r=b.r;s+=`<ellipse cx="${q[0].toFixed(2)}" cy="${q[1].toFixed(2)}" rx="${r.toFixed(2)}" ry="${(r*1.15).toFixed(2)}" fill="#DDF0F7" fill-opacity=".55" stroke="#2F4A1E" stroke-opacity=".35" stroke-width=".25"/><circle cx="${(q[0]-r*.3).toFixed(2)}" cy="${(q[1]-r*.4).toFixed(2)}" r="${(r*.32).toFixed(2)}" fill="#fff"/>`}for(const f of fd)s+=`<ellipse cx="${f.x.toFixed(1)}" cy="${f.y.toFixed(1)}" rx="${(f.r*.8).toFixed(2)}" ry="${(f.r*1.25).toFixed(2)}" fill="#CFE6F0" fill-opacity=".9"/>`;return Fg.gone?'':s};
const show=()=>{const inL=Fg.inLeaf,h=Fg.svg()+(Fg.gone?'':'')+(inL?beads():''),wx=Fg.gone?null:Fg.X,inW=wx!=null&&Sp.D(wx)>1&&Fg.y>-26;$('w0').innerHTML=Sp.ground(0)+Sp.sheet(0,1)+Sp.pool(0,0);$('w1').innerHTML=inL?h:'';$('w').innerHTML=(inL?'':h+beads())+Sp.pool(0,1,inW?wx:null)+Sp.sheet(0,0)+Sp.air(0);veg();if(Fg.beh)$('s1').style.zIndex=1;
 const f=Z,ct=`translate(${V.x*f}px,${(H-2)*f}px) scale(${f/SC}) rotate(${V.a}deg) translate(${-OX*SC}px,${-OY*SC}px)`;for(const q of cv)q.c.style.transform=ct;g1.clearRect(0,0,WW,H);g2.clearRect(0,0,WW,H);Rain.draw(g1,H-2,null,g2);
 const m=(raining?'下雨：':'')+Fg.msg;if($('say').textContent!==m)$('say').textContent=m};
const rainOn=v=>{if(v){raining=1;Rain.setSize(.6);Rain.K.wide=Math.min(14,WW/50*.95);Rain.start({mode:'pop',x:WW*.5,life:1e9});Rain.R.t=7;Fg.rainy(1)}else if(raining){raining=0;Rain.stopRain();Fg.rainy(0)}};
const D1={side:()=>{Fg.enter(Math.random()<.5?1:-1)},veg:()=>Fg.enter('veg'),pool:()=>{if(Fg.gone)Fg.reset(WW*.5);if(Sp.P.h<4)Sp.fill(9,Math.min(98,WW*.2),WW*.23);Fg.dive(Sp.P.x,Sp.P.rx)},rain:()=>rainOn(!raining),
 sleep:()=>{if(Fg.gone)Fg.reset(WW*.5);const L=V.L.filter(q=>q.h>30),A=L[Math.random()*L.length|0],w=Math.random()<.4||!A;if(w){Fg.face(1);Fg.stickTo({x:WW,y:-H*.3,th:-90})}else{const p=V.near(V.x+(A.sd>0?1:-1)*A.x*.8,-A.h);Fg.stickTo({leaf:{u:p.u}})}Fg.then()},out:()=>{if(Fg.gone)Fg.reset(WW*.5);if(raining)rainOn(0);Fg.leave()},
 held:()=>{if(Fg.gone)Fg.reset(WW*.5);const x0=Fg.X,y0=Fg.y;if(!Fg.pick(x0,y0))return;tasks=[{t:0,f(d){this.t+=d;const t=this.t,k=Math.min(1,t/.7);Fg.hold(x0+(t>.7?55*Math.sin((t-.7)*3.4):0),mix(y0,-H*.42,k*k*(3-2*k)));if(t>3.6){Fg.letgo();return 1}}}]}};
Fg.then=()=>{Fg.afterStick=1};
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{tasks=[];D1[b.dataset.k]()});
const at=e=>{const r=$('sv').getBoundingClientRect();return[(e.clientX-r.left)/Z,(e.clientY-r.bottom)/Z+2]},onF=p=>!Fg.gone&&Math.hypot(p[0]-Fg.X,p[1]-Fg.y+4)<Math.max(21,20/Z);
const sv=$('sv');sv.onpointerdown=e=>{if(e.button)return;const p=at(e);tasks=[];if(onF(p)){dn={p,t:0};sv.setPointerCapture(e.pointerId)}else if(Sp.hit(p[0],1)&&p[1]>-30);};
sv.onpointermove=e=>{const p=at(e);mpos=p;Fg.mouse(p);if(dn){if(!dn.on&&Math.hypot(p[0]-dn.p[0],p[1]-dn.p[1])>4)dn.on=Fg.pick(p[0],p[1]);if(dn.on)Fg.hold(p[0],p[1]);dn.q=p}else sv.style.cursor=onF(p)?'grab':''};
const up=()=>{if(!dn)return;if(dn.on)Fg.letgo();else if(!Fg.wake())Fg.poke(dn.p[0]);dn=null};sv.onpointerup=sv.onpointercancel=up;sv.onpointerleave=()=>{if(!dn){Fg.mouse(null)}};
const tg=(id,f)=>$(id).onclick=()=>{const v=$(id).getAttribute('aria-pressed')!='true';$(id).setAttribute('aria-pressed',v);f(v)};tg('slow',v=>sp=v?.2:1);tg('bg',v=>document.body.dataset.bg=v?'l':'d');
const step=d=>{if(dn&&!dn.on&&(dn.t+=d/sp)>.22){const p=dn.q||dn.p;dn.on=Fg.pick(p[0],p[1])}if(tasks[0]&&tasks[0].f(d))tasks.shift();const j0=Fg.job;Fg.step(d);if(Fg.afterStick&&Fg.job!='fall'&&j0=='fall'){Fg.afterStick=0;Fg.snooze()}if(raining){rt+=d;Sp.feed(d*.35,.7,WW*.3)}Rain.step(d,1);Sp.step(d,null);wet(d)};
let last=0,hold=0;const loop=n=>{const d=Math.min(.05,(n-last)/1000)*sp;last=n;if(!hold){const k=Math.max(1,Math.ceil(d/.017));for(let i=0;i<k;i++)step(d/k);show()}requestAnimationFrame(loop)};
fit();scan();V.pick('leaf');addEventListener('resize',fit);if(!matchMedia('(prefers-reduced-motion:reduce)').matches)D1.side();requestAnimationFrame(loop);
window.__t=(k,t)=>{hold=1;if(k){tasks=[];D1[k]()}for(let i=0;i<Math.round(t*100);i++)step(.01);show();return[Fg.job,Fg.msg,Fg.sf,+Fg.X.toFixed(1),+Fg.y.toFixed(1),+Fg.th.toFixed(1),bd.length]};window.__q=(k,t)=>{hold=1;if(k)D1[k]();for(let i=0;i<Math.round(t*60);i++)step(1/60);return Fg.svg()};window.__w=()=>[WW,H,V.x,V.L.map(q=>[q.sd,q.x|0,q.h|0])]}</script></body></html>'''
esc=lambda s:s.replace('</script','<\\/script')
for k,f in(('CA','cabbage.js'),('FG','frog.js'),('SN','../rain4/snail.js'),('BE','../../src/parts/bee.js'),('ST','stage.js'),('AC','act.js')):page=page.replace(f'__{k}__',esc(A(f)))
page=page.replace('__SP__',A('../roll2/splash.js')+'\n'+rain)
open('index.html','w').write(page)
