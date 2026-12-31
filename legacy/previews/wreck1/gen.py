A=lambda f:open(f).read()
h=A('../rain4/gen.py');css=h[h.index('<style>')+7:h.index('</style>')].replace('clamp(280px,52vh,480px)','clamp(320px,56vh,500px)')
ca=A('../frog8/cabbage.js');a="const hi = main[7], U = f";assert ca.count(a)==1
ca=ca.replace(a,"const hi = main[7]; if (brk && brk.pt) { const m = ctx.getTransform().transformPoint({ x: hi[0], y: hi[1] }); brk.pt(m.x, m.y); } const U = f")
open('cabbage.js','w').write(ca)
page='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>折枯菜、碎蜂巢</title>
<meta name="claude:search" content="桌宠 DeskPet 枯萎的菜和掉在地上的蜂巢的鼠标互动预览：左键长按整棵掰倒，右键长按折断花茎，右键点碎巢化成粉末。">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>'''+css+'''#sv{touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}canvas{pointer-events:none}</style></head><body data-bg="d"><div id="bx"><svg id="sv" role="img" aria-label="一棵枯萎的菜和一堆掉在地上的蜂巢碎块"><defs id="bd"></defs><g id="w"></g></svg><canvas id="c"></canvas></div>
<main><h1>折枯菜、碎蜂巢</h1><p id="say" role="status"></p>
<div class="g" id="do"><button data-k="snap">折断花茎</button><button data-k="fall">整棵掰倒</button><button data-k="both">先折再掰倒</button><button data-k="nest">点碎蜂巢</button></div>
<div class="g" id="kd"><button data-v="cabbage" aria-pressed="true">白菜</button><button data-v="lettuce" aria-pressed="false">生菜</button></div>
<div class="g"><button id="again">重新来</button><button id="slow" aria-pressed="false">慢放</button><button id="bg" aria-pressed="false">浅色桌面</button></div>
<p>用鼠标试：枯菜上左键按住 2 秒掰倒，右键按住 2 秒折断，提前松手会弹回去。按住时往哪边拖就往哪边倒。碎巢上右键点一下就成粉。</p></main>
<script>__CA__</script><script>__BE__</script><script>__WK__</script><script>{const $=i=>document.getElementById(i),sv=$('sv'),c=$('c'),g=c.getContext('2d');let WW=900,H=400,Z=1,sp=1,kind='cabbage',tasks=[],dn=null,last=0;$('bd').innerHTML=Bee.defs();
const reset=()=>{tasks=[];Wk.plant(kind,WW*.34);Wk.heap(WW*.79);show()};
const fit=()=>{const r=$('bx').getBoundingClientRect(),q=Math.min(2,devicePixelRatio||1),w0=WW;Z=Math.min(1.5,Math.max(.62,Math.min(r.width/620,r.height/290)));WW=r.width/Z;H=r.height/Z;c.width=r.width*q;c.height=r.height*q;g.setTransform(q*Z,0,0,q*Z,0,q*(r.height-4*Z));sv.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);$('w').setAttribute('transform',`translate(0 ${r.height-4*Z}) scale(${Z})`);if(Math.abs(w0-WW)>2)reset()};
let nk='';const show=()=>{g.clearRect(0,-H,WW,H+9);Wk.draw(g);const s=Wk.nestSvg();if(s!==nk){nk=s;$('w').innerHTML=s}if($('say').textContent!==Wk.msg)$('say').textContent=Wk.msg};
const at=e=>{const r=sv.getBoundingClientRect();return[(e.clientX-r.left)/Z,(e.clientY-r.bottom)/Z+4]};
sv.oncontextmenu=e=>e.preventDefault();sv.onpointerdown=e=>{if(e.button==1)return;const[x,y]=at(e),b=e.button==2||e.ctrlKey?'R':'L';if(b=='R'&&Wk.crush(x,y))return;if(Wk.hitP(x,y)&&Wk.press(b,0)){dn=x;sv.setPointerCapture(e.pointerId)}};
sv.onpointermove=e=>{const[x,y]=at(e);if(dn!=null&&Wk.p.btn&&Math.abs(x-dn)>5&&Wk.p.hold<1.2)Wk.p.dir=Math.sign(x-dn);else if(dn==null)sv.style.cursor=Wk.hitP(x,y)||Wk.hitN(x,y)?'pointer':''};sv.onpointerup=sv.onpointercancel=()=>{dn=null;Wk.lift()};
const say={snap:[()=>Wk.press('R',1)],fall:[()=>Wk.press('L',1)],both:[()=>Wk.press('R',-1),3.8,()=>Wk.press('L',1)],nest:[()=>Wk.crush(WW*.79,-8)||(()=>{for(let i=-90;i<90;i+=6)if(Wk.crush(WW*.79+i,-8))return})()]};
$('do').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;if(k=='nest'){if(!Wk.n[0])Wk.heap(WW*.79)}else{Wk.plant(kind,WW*.34)}tasks=[k=='nest'?.25:.35,...say[k]]};
$('kd').onclick=e=>{const b=e.target.closest('button');if(!b)return;kind=b.dataset.v;for(const q of $('kd').children)q.setAttribute('aria-pressed',q==b);reset()};$('again').onclick=reset;
const tg=(id,f)=>$(id).onclick=()=>{const v=$(id).getAttribute('aria-pressed')!='true';$(id).setAttribute('aria-pressed',v);f(v)};tg('slow',v=>sp=v?.2:1);tg('bg',v=>document.body.dataset.bg=v?'l':'d');
const step=d=>{if(tasks.length){if(typeof tasks[0]=='number'){if((tasks[0]-=d)<=0)tasks.shift()}else tasks.shift()()}Wk.step(d)};const loop=n=>{const d=Math.min(.05,(n-last)/1000)*sp;last=n;if(!hold){for(let i=0;i<3;i++)step(d/3);show()}requestAnimationFrame(loop)};let hold=0;
fit();reset();addEventListener('resize',fit);if(!matchMedia('(prefers-reduced-motion:reduce)').matches)tasks=[.8,...say.snap];requestAnimationFrame(loop);
window.__t=(k,t,kd)=>{hold=1;if(k){if(kd)kind=kd;reset();tasks=[.01,...say[k]]}for(let i=0;i<t*120;i++)step(1/120);show();const p=Wk.p;return[p.st,p.tilt,p.a,p.top&&[p.top.x,p.top.y,p.top.a,p.top.rest],Wk.n]}}</script></body></html>'''
open('index.html','w').write(page.replace('__CA__',ca).replace('__BE__',A('../../src/parts/bee.js')).replace('__WK__',A('wreck.js')))
