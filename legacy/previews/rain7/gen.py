A=lambda f:open(f).read()
html=A('../rain4/gen.py');css=html[html.index('<style>')+7:html.index('</style>')]
page='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>菜淋雨</title>
<meta name="claude:search" content="桌宠 DeskPet 白菜和生菜淋雨的动画预览：水珠沿叶面滚落，叶子局部轻颤，花在雨里晃，大雨掉花瓣、打断枯花茎。">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>'''+css.replace('clamp(280px,52vh,480px)','clamp(320px,58vh,560px)')+'''</style></head><body data-bg="d"><div id="bx" role="img" aria-label="菜在雨里"><canvas id="c1"></canvas></div>
<main><h1>菜淋雨</h1><p id="say" role="status"></p>
<div class="g" id="kd"><button data-k="cabbage" aria-pressed="true">白菜</button><button data-k="lettuce" aria-pressed="false">生菜</button></div>
<div class="g" id="sst"><button data-s="full" aria-pressed="true">长成了</button><button data-s="bloom" aria-pressed="false">开着花</button><button data-s="dry" aria-pressed="false">枯花茎</button></div>
<div class="g" id="sz"><button data-z=".18" aria-pressed="false">小雨</button><button data-z=".55" aria-pressed="true">中雨</button><button data-z="1" aria-pressed="false">大雨</button></div>
<div class="g"><button id="play">暂停</button><button id="slow" aria-pressed="false">慢放</button><button id="ripe">直接结果枯萎</button><button id="hold" aria-pressed="true">一直下着</button><button id="near" aria-pressed="true">拉近看</button><button id="bg" aria-pressed="false">浅色桌面</button></div>
<div id="sl"></div><div class="g" style="margin-top:18px"><button id="copy">复制这组数</button><button id="reset">恢复默认</button></div></main>
<script>__CAB__</script><script>__RAIN__</script><script>__VEG__</script><script>{
const $=i=>document.getElementById(i),REF=__REF__,c1=$('c1'),a=c1.getContext('2d');let WW=0,H=400,Z=1,q=1,run=!matchMedia('(prefers-reduced-motion:reduce)').matches,near=true,sp=1,kind='cabbage',st='full',size=.55,cam=null,idle=0;
const step=d=>{const n=Math.ceil(d/.02);for(let i=0;i<n;i++){Veg.step(d/n);Rain.step(d/n,2)}};
const start=(warm=1)=>{idle=0;Rain.setSize(size);Rain.K.wide=Math.min(9,WW/50*.7);Rain.clear();Veg.X=WW/2;Veg.set(kind,st,REF);Rain.start({mode:'pop',x:WW/2+14,life:Veg.HOLD.on?1e9:44});if(warm)for(let i=0;i<260;i++)step(.02)};
const zoom=()=>near?Math.min(st=='full'?3:1.75,H*.9/(st=='full'?125:270),WW/170):1;
const fit=()=>{const r=$('bx').getBoundingClientRect();q=Math.min(2,devicePixelRatio||1);Z=Math.min(1,Math.max(.6,r.width/900));c1.width=r.width*q;c1.height=r.height*q;const w=r.width/Z;H=r.height/Z;if(Math.abs(w-WW)>2){WW=w;Rain.init(WW);start()}};
const show=d=>{const z=zoom(),k=cam?1-Math.exp(-d*4):1;cam=cam?cam+(z-cam)*k:z;const s=Z*cam;Veg.scale(q*Z*z);a.setTransform(1,0,0,1,0,0);a.clearRect(0,0,c1.width,c1.height);a.setTransform(q*s,0,0,q*s,q*Z*(WW/2-WW/2*cam),q*Z*(H-H*cam));Rain.draw(a,H,()=>Veg.draw(a,H));const t=Veg.say();if($('say').textContent!==t)$('say').textContent=t};
const pick=(id,f)=>$(id).onclick=e=>{const x=e.target.closest('button');if(!x)return;f(x);document.querySelectorAll('#'+id+' button').forEach(y=>y.setAttribute('aria-pressed',y==x));start();run=true;pp()};pick('kd',x=>kind=x.dataset.k);pick('sst',x=>st=x.dataset.s);pick('sz',x=>size=+x.dataset.z);
const pp=()=>$('play').textContent=run?'暂停':'播放';$('play').onclick=()=>{run=!run;pp()};pp();const tg=(id,f)=>$(id).onclick=()=>{const v=$(id).getAttribute('aria-pressed')!='true';$(id).setAttribute('aria-pressed',v);f(v);show(.1)};tg('slow',v=>sp=v?.3:1);tg('near',v=>near=v);tg('bg',v=>document.body.dataset.bg=v?'l':'d');tg('hold',v=>{Veg.HOLD.on=v;if(v)start();else Rain.stopRain()});
$('ripe').onclick=()=>{if(st!='bloom'){st='bloom';document.querySelectorAll('#sst button').forEach(y=>y.setAttribute('aria-pressed',y.dataset.s==st));start()}Veg.ripen();run=true;pp()};
const pc=v=>Math.round(v*100)+'%',GR=[['菜叶',[['jig','颤多大',0,3,.05,pc],['rad','颤的范围',4,20,.5,v=>(v*2/5).toFixed(1)+' 毫米'],['hit','颤得多勤',0,2.5,.1,pc]]],['水珠',[['num','有多少',0,3,.1,pc],['spd','滚得多快',.2,3,.1,pc]]],['花和花茎上的叶子',[['fj','每朵花颤多大',0,3,.05,pc],['lj','每片叶颤多大',0,3,.05,pc],['fh','颤得多勤',0,3,.1,pc],['pet','大雨掉多少花瓣',0,5,.1,pc]]]],DF={...Veg.D},NM={};
$('sl').innerHTML=GR.map(([t,l])=>`<h2>${t}</h2><div class="s">`+l.map(([k,n,a,b,s,f])=>{NM[k]=[n,f];return`<label>${n}<output id="o_${k}"></output><input type="range" id="p_${k}" min="${a}" max="${b}" step="${s}"></label>`}).join('')+'</div>').join('');
const put=()=>{for(const k in NM){$('p_'+k).value=Veg.D[k];$('o_'+k).textContent=NM[k][1](Veg.D[k])}};put();$('sl').oninput=e=>{const k=e.target.id.slice(2);Veg.D[k]=+e.target.value;$('o_'+k).textContent=NM[k][1](Veg.D[k]);if(!run)show(0)};$('reset').onclick=()=>{Object.assign(Veg.D,DF);put();show(0)};
$('copy').onclick=async()=>{const t=Object.keys(NM).map(k=>NM[k][0]+' '+NM[k][1](Veg.D[k])).join('，');try{await navigator.clipboard.writeText(t);$('copy').textContent='复制好了'}catch{const x=document.createElement('textarea');x.value=t;document.body.append(x);x.select();$('copy').textContent=document.execCommand('copy')?'复制好了':'没复制上，截图给我就行';x.remove()}setTimeout(()=>$('copy').textContent='复制这组数',1800)};
let last=0;const loop=n=>{const d=Math.min(.05,(n-last)/1000);last=n;if(run){step(d*sp);if(!Rain.R&&!Veg.HOLD.on&&(idle+=d)>14)start(0);show(d)}requestAnimationFrame(loop)};fit();addEventListener('resize',fit);show(1);requestAnimationFrame(loop);
window.__v=(k,s,z,t)=>{run=false;kind=k;st=s;size=z;start();for(let i=0;i<t/.02;i++)step(.02);cam=null;show(1);return[Veg.n,Veg.say()]};window.__ms=()=>{const t=performance.now();for(let i=0;i<40;i++){step(.016);show(.016)}a.getImageData(0,0,1,1);return((performance.now()-t)/40).toFixed(2)};
}</script></body></html>'''
open('index.html','w').write(page.replace('__CAB__',A('cabbage.js')).replace('__RAIN__',A('rain.js')).replace('__VEG__',A('veg.js')).replace('__REF__',A('ref.json')))
