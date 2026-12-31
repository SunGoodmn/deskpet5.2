A=lambda f:open(f).read()
h=A('../rain4/gen.py');css=h[h.index('<style>')+7:h.index('</style>')].replace('clamp(280px,52vh,480px)','clamp(300px,54vh,500px)')
SL=[('loss','压一次带走多少水','0','3','.1','1'),('rain','下雨涨得多快','.3','3','.1','1'),('dry','干得多快','0','6','.2','1')]
rain=A('../rain8/rain.js')
for a,b in[('if(!P&&r.t>9)pond(r.x)',''),('if(!P&&r.held>2)pond(r.x)',''),("const deep=x=>dep[max(0,min(dep.length-1,Math.round(x/G)))]||0;","const deep=x=>Sp.surf(x)*.75;")]:
    assert rain.count(a)==1,a
    rain=rain.replace(a,b)
sl=''.join(f'<label>{n}<output id="o_{k}"></output><input type="range" id="r_{k}" data-p="{k}" min="{a}" max="{b}" step="{s}" value="{v}"></label>' for k,n,a,b,s,v in SL)
page='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>蜗牛壳压水坑</title>
<meta name="claude:search" content="桌宠 DeskPet 蜗牛壳滚过水坑的动画预览：滚得越快水帘越高越往后拖，慢慢滚只推起一道水，能用鼠标拖着壳滚，点水坑溅水花，参数可拉。">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>'''+css+'''canvas{pointer-events:none}#sv{touch-action:pan-y;cursor:pointer}@media (prefers-reduced-motion:reduce){*{transition:none!important}}</style></head><body data-bg="d"><div id="bx"><canvas id="c1"></canvas><svg id="sv" role="img" aria-label="蜗牛壳滚过水坑，水花飞溅"><g id="w"></g></svg><canvas id="c2"></canvas></div>
<main><h1>蜗牛壳压水坑</h1><p id="say" role="status"></p>
<div class="g" id="kd"><button data-v="60" aria-pressed="false">慢慢滚</button><button data-v="330" aria-pressed="false">小跑</button><button data-v="750" aria-pressed="true">快</button><button data-v="1900" aria-pressed="false">飞快</button><button data-v="0" aria-pressed="false">我来拖</button></div>
<div class="g" id="pd"><button data-w="big" aria-pressed="true">大水坑</button><button data-w="thin" aria-pressed="false">雨留下的薄积水</button><button data-w="full" aria-pressed="false">水坑又淋过雨</button></div>
<div class="g"><button id="rain">来场雨</button><button id="hit">点一下水坑</button><button id="play">暂停</button><button id="slow" aria-pressed="false">慢放</button><button id="bg" aria-pressed="false">浅色桌面</button><button id="copy">复制参数</button></div>
<p>按住壳左右拖，就是程序里右键按住 2 秒的那种滚法。点水坑会溅水花。每压一次水就少一点，压到最后就没了；下雨会把它重新灌满、撑大。</p>
<h2>参数</h2><div class="s">'''+sl+'''</div></main>
<script>__SN__</script><script>__SP__</script><script>{const $=i=>document.getElementById(i),{abs,min,max,exp,PI}=Math,S=.56,R=31*S,sv=$('sv');let WW=900,H=400,Z=1,GY=390,run=!matchMedia('(prefers-reduced-motion:reduce)').matches,sp=1,mode=750,s={x:-60,v:0,a:0},st=0,dir=1,grab=null,mx=0,last=0,wait=0,spd=0;
const U={loss:v=>Math.round(v*100)+'%',rain:v=>Math.round(v*100)+'%',dry:v=>Math.round(v*100)+'%'},O={};
let kindW='big',RL=0;const c1=$('c1'),c2=$('c2'),g1=c1.getContext('2d'),g2=c2.getContext('2d');
const fillW=()=>{const m=WW*.44;Sp.set({x:WW*.5});kindW=='big'?Sp.fill(9,min(125,m*.8),m):kindW=='thin'?Sp.fill(2.8,min(135,m*.85),m):Sp.fill(13,min(175,m),m)},put=()=>Sp.set({x:WW*.5,mx:WW*.44});
const fit=()=>{const r=$('bx').getBoundingClientRect();Z=min(1.6,max(.72,r.width/680));WW=r.width/Z;H=r.height/Z;GY=H-3;sv.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);$('w').setAttribute('transform',`scale(${Z})`);put();const q=Math.min(2,devicePixelRatio||1);for(const c of[c1,c2]){c.width=r.width*q;c.height=r.height*q;c.getContext('2d').setTransform(q*Z,0,0,q*Z,0,0)}if(abs(WW-rw)>2){rw=WW;Rain.init(WW)}};let rw=0;
const go=()=>{st=0;wait=0;if(mode){dir=-dir||1;s.x=dir>0?-R*2:WW+R*2;s.v=dir*mode;s.jump=1;spd=mode}else{if(s.x<R||s.x>WW-R){s.x=WW*.16;s.jump=1}s.v=0}};
const phys=d=>{const P=Sp.P,L=R,Q=WW-R;
 // 拖：和程序里同一根皮筋（松紧 5、来回 3.5 下）
 if(grab){const w0=4,zz=.446/3.5,ze=zz/Math.hypot(1,zz);s.v+=(w0*w0*(max(L,min(Q,mx))-s.x)-2*ze*w0*s.v)*d;s.v=max(-3200,min(3200,s.v));s.v*=exp(-d*Sp.drag(s.x,s.v))}
 else if(mode){const past=(s.x-P.x)*dir>P.rx+8,g=Sp.drag(s.x,s.v);s.v*=exp(-d*g);if(abs(s.v)<mode*.55&&!past)s.v=dir*mode*.55;if(!past&&!g)s.v+=(dir*mode-s.v)*min(1,d*6);wait+=(s.x<-R*2.5||s.x>WW+R*2.5)?d:0;if(wait>1.5)return go()}
 else{s.v*=exp(-d*(1.5+Sp.drag(s.x,s.v)));if(abs(s.v)<2.5)s.v=0}
 s.x+=s.v*d;if(!mode||grab){if(s.x<L){s.x=L;s.v=abs(s.v)*.6}if(s.x>Q){s.x=Q;s.v=-abs(s.v)*.6}}s.a+=s.v*d/R*180/PI};
const pour=d=>{if(!RL)return;RL=max(0,RL-d);if(RL<=1.5)Rain.stopRain();if(RL<13)Sp.feed(d,Rain.K.size*1.1,min(150,WW*.4))};
const step=d=>{pour(d);Rain.step(d,1);const n=Math.ceil(d/.017);for(let i=0;i<n;i++){const e=d/n;phys(e);Sp.step(e,{x:s.x,v:s.v,R,down:1,jump:s.jump});s.jump=0}};
const say=()=>{const v=abs(s.v),c=(v/50).toFixed(v<500?1:0),w=Sp.D(s.x)>.6;const t=w?(v<Sp.V0?'水贴着壳，只推起一道':v<300?'水往两边翻，水帘刚掀起来':v<900?'水帘掀开，往后拖':'水帘又高又长，水都打碎了'):Sp.film>.05?'壳上的水甩掉，地上留一道湿印':mode||grab?'':'按住壳，左右拖';const h=Sp.P.h,dt=Sp.dryT,wt=h<.3?'水没了':`水深 ${(h/5).toFixed(1)} 毫米，不管它约 ${dt>90?(dt/60).toFixed(1)+' 分钟':Math.max(5,Math.round(dt/5)*5)+' 秒'}干`;return`${RL?'下雨，水坑在涨。':''}${wt}。壳每秒 ${c} 厘米${t?'，'+t:''}`};
let sayT=0;const show=()=>{const sh=Snail.svg({e:0,rot:s.a,ph:0,mv:0}),wt=Sp.wet;$('w').innerHTML=Sp.ground(GY)+Sp.sheet(GY,1)+Sp.pool(GY,0)+`<g transform="translate(${s.x.toFixed(1)} ${GY}) scale(${S})">${sh}</g><g transform="translate(${s.x.toFixed(1)} ${(GY-R).toFixed(1)})">${Sp.coat(R,s.v)}${wt>.02?`<path d="M${-R*.62} ${-R*.5}A${R*.8} ${R*.8} 0 0 1 ${R*.1} ${-R*.79}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity="${(.75*wt).toFixed(2)}"/>`:''}</g>`+Sp.pool(GY,1,s.x)+Sp.sheet(GY,0)+Sp.air(GY);g1.clearRect(0,0,WW,H);g2.clearRect(0,0,WW,H);Rain.draw(g1,GY,null,g2)};
const kd=v=>{mode=v;for(const b of $('kd').children)b.setAttribute('aria-pressed',+b.dataset.v==v)};$('kd').onclick=e=>{const b=e.target.closest('button');if(!b)return;kd(+b.dataset.v);run=true;pp();go()};
const at=e=>{const r=sv.getBoundingClientRect();return[(e.clientX-r.left)/Z,(e.clientY-r.top)/Z]};
sv.onpointerdown=e=>{const[x,y]=at(e);if(abs(x-s.x)<R*2.1&&y>GY-R*3.4){kd(0);grab=1;mx=x;sv.setPointerCapture(e.pointerId);e.preventDefault()}else if(Sp.hit(x,1)){}else return;if(!run){run=true;pp()}};sv.onpointermove=e=>{if(grab)mx=at(e)[0]};sv.onpointerup=sv.onpointercancel=()=>{grab=null};
$('pd').onclick=e=>{const b=e.target.closest('button');if(!b)return;kindW=b.dataset.w;for(const q of $('pd').children)q.setAttribute('aria-pressed',q==b);fillW();RL=0;Rain.clear();run=true;pp()};$('rain').onclick=()=>{Rain.setSize(.75);Rain.K.wide=min(12,WW/50*.7);Rain.start({mode:'pop',x:WW*.5,life:1e9});Rain.R.t=9;RL=14;run=true;pp()};
$('hit').onclick=()=>{Sp.hit(Sp.P.x+(Math.random()-.5)*Sp.P.rx,1);if(!run){run=true;pp()}};
const pp=()=>$('play').textContent=run?'暂停':'播放';$('play').onclick=()=>{run=!run;pp()};pp();const tg=(id,f)=>$(id).onclick=()=>{const v=$(id).getAttribute('aria-pressed')!='true';$(id).setAttribute('aria-pressed',v);f(v)};tg('slow',v=>sp=v?.2:1);tg('bg',v=>document.body.dataset.bg=v?'l':'d');
for(const r of document.querySelectorAll('[data-p]')){const k=r.dataset.p,f=()=>{O[k]=+r.value;$('o_'+k).textContent=U[k](r.value);if(k in Sp.K)Sp.K[k]=O[k];};r.oninput=f;f()}
$('copy').onclick=async()=>{const t=JSON.stringify(O);try{await navigator.clipboard.writeText(t);$('copy').textContent='复制好了'}catch{$('copy').textContent=t}setTimeout(()=>$('copy').textContent='复制参数',2500)};
const loop=n=>{const d=min(.05,(n-last)/1000);last=n;if(run){step(d*sp);show();if(n-sayT>160){sayT=n;$('say').textContent=say()}}requestAnimationFrame(loop)};fit();fillW();addEventListener('resize',()=>{fit();show()});go();show();$('say').textContent=say();requestAnimationFrame(loop);
window.__t={w:k=>{kindW=k;fillW();return Sp.P.h},rn:t=>{$('rain').onclick();run=false;for(let i=0;i<t*60;i++)step(1/60);show();return[Sp.P.h,Sp.P.rx,Sp.dryT]},go:(v,t)=>{run=false;Sp.clear();mode=v;dir=-1;go();for(let i=0;i<t*120;i++)step(1/120);show();return[s.x,s.v,...Sp.stat(),Sp.top()]},to:(v,f)=>{run=false;Sp.clear();mode=v;dir=-1;go();let i=0;while(s.x<Sp.P.x+Sp.P.rx*f&&i++<9000)step(1/120);show();return[i/120,s.v,...Sp.stat(),Sp.top()]},more:t=>{for(let i=0;i<t*120;i++)step(1/120);show();return Sp.stat()},hit:t=>{run=false;Sp.clear();mode=0;s.x=40;s.v=0;Sp.hit(Sp.P.x,1);for(let i=0;i<t*120;i++)step(1/120);show()}}}</script></body></html>'''
open('index.html','w').write(page.replace('__SN__',A('../rain4/snail.js')).replace('__SP__',A('splash.js')+'\n'+rain))
