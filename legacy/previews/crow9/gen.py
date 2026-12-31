A=lambda f:open(f).read()
h=A('../rain4/gen.py');css=h[h.index('<style>')+7:h.index('</style>')]
page='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>乌鸦吃小蚯蚓</title>
<meta name="claude:search" content="桌宠 DeskPet 乌鸦一口闷小蚯蚓的动画预览，和扯大蚯蚓对比。">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>'''+css.replace('clamp(280px,52vh,480px)','clamp(320px,56vh,520px)')+'''</style></head><body data-bg="d"><div id="bx" role="img" aria-label="乌鸦在桌面底边抓蚯蚓"><svg id="sv"><g id="w"><g id="wo"></g><g id="cu"></g><g id="a1"></g><g id="fx"></g></g></svg></div>
<main><h1>乌鸦吃小蚯蚓</h1><p id="say" role="status"></p>
<div class="g" id="kd"><button data-k="peek" aria-pressed="true">小的，刚冒头</button><button data-k="crawl" aria-pressed="false">小的，在爬</button><button data-k="big" aria-pressed="false">大的（以前的样子）</button></div>
<div class="g"><button id="play">暂停</button><button id="slow" aria-pressed="false">慢放</button><button id="again">重新来</button><button id="near" aria-pressed="true">拉近看</button><button id="bg" aria-pressed="false">浅色桌面</button></div></main>
<script>__VIEW__</script><script>__SIM__</script><script>{
const $=i=>document.getElementById(i),w=window.__w;let WW=0,H=400,Z=1,run=!matchMedia('(prefers-reduced-motion:reduce)').matches,near=true,sp=1,kind='peek',cam=null,t=0,put1=0,done=0,seen=0,wx=0;
const start=()=>{t=0;put1=0;done=0;seen=0;cam=null;const S={x:0,y:0,width:WW,height:H};w.screens([{id:1,b:S,x0:0,x1:WW,y0:0,y1:H,top:0,fl:H,cm:50,primary:true}]);w.OC.set({wP:14,wT:0,wB:26,wO:26,wS:34,pj:0,pc:0,pt:15,pb:50,pm:85,wk:3,ch:70});Object.assign(w.E,{veg:0,snail:0,crow:1,pool:0,sun:0,worm:1,bee:0});w.reset('none');w.Nt.hr=11;w.RULE.grab=100;w.arrive(0,WW*.36);w.C.alone=1e9;for(let i=0;i<900&&!(i>150&&w.free1());i++){hush();w.tick(.02)}};
const hush=()=>{const C=w.C;w.idle=0;C.poopAt=C.meetAt=C.fun=1e9;C.feT=180;C.stay=3000;C.rest=0;C.preenSoon=0;C.big=1e9};
const X=()=>{const s=w.get().snapG;return s?(s.p?s.p[0]:s.x):WW/2};
const step=d=>{const n=Math.ceil(d/.02);for(let i=0;i<n;i++){const e=d/n;t+=e;hush();if(put1&&!seen)w.C.big=-1e9;
 if(!put1&&t>.4){const x=X(),o=x<WW*.5?1:-1;for(const q of[230,210,250,190,170,150,-190]){const g=w.Cr.come({kind:'hunt',sc:0,sf:0,x:Math.max(62,Math.min(WW-62,x+o*q)),small:kind!='big'});if(g){put1=1;wx=g.x;if(kind=='crawl'){g.kind='crawl';g.look=1.4;g.d=Math.abs(g.x+90-WW/2)<Math.abs(g.x-90-WW/2)?1:-1}break}}if(!put1)t=0}
 const L=w.Cr.list[0];if(L&&!L.see&&!L.near&&L.st==(kind=='crawl'?'crawl':'peek')&&L.t>1.1&&L.t<2.6)L.t=2.61;
 w.tick(e);const C=w.C;if(put1&&(C.act=='worm'||C.act=='hunt'))seen=1;if(seen&&!C.act)done+=e;if(done>2.2||t>40)return start()}};
const fit=()=>{const r=$('bx').getBoundingClientRect();Z=Math.min(1,Math.max(.6,r.width/900));const v=r.width/Z;H=Math.round(r.height/Z);if(Math.abs(v-WW)>2){WW=Math.max(420,Math.round(v));Z=r.width/WW;H=Math.round(r.height/Z);start()}};
const ct={};const put=(k,v)=>{if(v!=null&&ct[k]!==v){ct[k]=v;$(k).innerHTML=v}};
const show=d=>{const x=X(),L=w.Cr.list[0],fx=L&&L.P&&L.P.length?(x+L.P[0][0])/2:x,z=near?Math.max(1.3,Math.min(3,WW/250)):1,vw=WW/z,k=cam?1-Math.exp(-d*3):1,T=[z,Math.max(0,Math.min(WW-vw,fx-vw/2))];cam=cam||T;cam=cam.map((c,i)=>c+(T[i]-c)*k);const f=Z*cam[0];$('w').setAttribute('transform',`translate(${-cam[1]*f} ${-(H-H/cam[0])*f}) scale(${f})`);
 const fr=w.frame()[1]||{};for(const i of['fx','cu','wo'])put(i,fr[i]);if('cr'in fr){const el=$('a1');el.style.display=fr.cr?'':'none';if(fr.cr)window.crowDraw(el,fr.cr)}
 const C=w.C,m=C.act=='worm'||C.act=='hunt'?w.get().msg:done?'吃完了，接着溜达':put1?(kind=='big'?'冒出来一条大的':'冒出来一条小的'):'溜达';if($('say').textContent!==m)$('say').textContent=m};
$('kd').onclick=e=>{const x=e.target.closest('button');if(!x)return;kind=x.dataset.k;for(const y of $('kd').children)y.setAttribute('aria-pressed',y==x);start();run=true;pp()};
const pp=()=>$('play').textContent=run?'暂停':'播放';$('play').onclick=()=>{run=!run;pp()};pp();const tg=(id,f)=>$(id).onclick=()=>{const v=$(id).getAttribute('aria-pressed')!='true';$(id).setAttribute('aria-pressed',v);f(v);show(.1)};tg('slow',v=>sp=v?.3:1);tg('near',v=>near=v);tg('bg',v=>document.body.dataset.bg=v?'l':'d');$('again').onclick=()=>{start();run=true;pp()};
let last=0;const loop=n=>{const d=Math.min(.05,(n-last)/1000);last=n;if(run){step(d*sp);show(d)}requestAnimationFrame(loop)};fit();addEventListener('resize',fit);show(1);requestAnimationFrame(loop);
window.__c=k=>{run=false;kind=k;start();show(1)};window.__a=n=>{for(let i=0;i<Math.round(n/.01);i++)step(.01);cam=null;show(1);return[+t.toFixed(2),w.C.act,w.get().msg,w.Cr.list.map(q=>q.st).join()]};
}</script></body></html>'''
esc=lambda s:s.replace('</script','<\\/script')
open('index.html','w').write(page.replace('__VIEW__',esc(A('crowview.js'))).replace('__SIM__',esc(A('sim.js'))))
