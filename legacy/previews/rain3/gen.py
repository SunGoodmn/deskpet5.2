A=lambda f:open(f).read()
html='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>蜗牛淋雨</title>
<meta name="claude:search" content="桌宠 DeskPet 蜗牛淋雨的动画预览：雨前爬上墙缩进壳里，雨点打在壳上溅起水花，水珠顺着壳滚落，雨停后探头出来。">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>
:root{color-scheme:light dark;--bg:light-dark(#DCE5E6,#1C2528);--ink:light-dark(#1B2A2E,#DCE8E8);--mut:light-dark(#4C6066,#9DB1B4);--btn:light-dark(#F3F8F7,#2C3A3E);--on:light-dark(#2F6675,#8CC3CE);--onk:light-dark(#fff,#10201F)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif}
#bx{position:relative;height:clamp(280px,52vh,480px);background:#26292E;overflow:hidden}body[data-bg=l] #bx{background:#F4F5F6}#bx>*{position:absolute;inset:0;width:100%;height:100%;display:block}
main{max-width:1100px;margin:0 auto;padding:16px 16px 40px}h1{font-size:24px;line-height:1.2;margin:0 0 4px}#say{color:var(--mut);margin:0 0 14px;min-height:1.55em}
.g{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}button{font:inherit;min-height:44px;padding:0 15px;border:0;border-radius:8px;background:var(--btn);color:var(--ink);cursor:pointer}button[aria-pressed=true]{background:var(--on);color:var(--onk)}button:focus-visible{outline:3px solid var(--on);outline-offset:2px}
</style></head><body data-bg="d"><div id="bx" role="img" aria-label="蜗牛在屏幕边上淋雨"><canvas id="c1"></canvas><svg id="sv"><g id="w"></g></svg><canvas id="c2"></canvas></div>
<main><h1>蜗牛淋雨</h1><p id="say" role="status"></p>
<div class="g" id="kd"><button data-k="wall" aria-pressed="true">爬上墙，停在低处</button><button data-k="ground" aria-pressed="false">留在地上</button><button data-k="high" aria-pressed="false">爬到高处</button></div>
<div class="g" id="sz"><button data-z=".18" aria-pressed="false">小雨</button><button data-z=".55" aria-pressed="true">中雨</button><button data-z="1" aria-pressed="false">大雨</button></div>
<div class="g"><button id="play">暂停</button><button id="slow" aria-pressed="false">慢放</button><button id="skip">直接看淋雨</button><button id="near" aria-pressed="true">拉近看</button><button id="bg" aria-pressed="false">浅色桌面</button></div></main>
<script>__SN__</script><script>__RAIN__</script><script>__ACT__</script><script>{
const $=i=>document.getElementById(i),c1=$('c1'),c2=$('c2'),a=c1.getContext('2d'),b=c2.getContext('2d');let WW=1500,H=400,Z=1,q=1,run=!matchMedia('(prefers-reduced-motion:reduce)').matches,near=true,sp=1,kind='wall',size=.55,cam=null;
const go=()=>{Rain.setSize(size);Rain.K.wide=Math.min(9,WW/50*.62);Act.start(kind,WW);cam=null};
const fit=()=>{const r=$('bx').getBoundingClientRect();q=Math.min(2.5,devicePixelRatio||1);Z=Math.min(1,Math.max(.6,r.width/900));for(const c of[c1,c2]){c.width=r.width*q;c.height=r.height*q}const w=r.width/Z;H=r.height/Z;if(Math.abs(w-WW)>2){WW=w;Rain.init(WW);go()}};
const show=d=>{const C=Act.shell(),z=near?(WW<700?2.4:3):1,vw=WW/z,vh=H/z,tx=Math.max(0,Math.min(WW-vw,C[0]-vw*(kind=='ground'?.5:.34))),ty=Math.max(0,Math.min(H-vh,C[1]-vh*.42)),k=cam?1-Math.exp(-d*3):1;cam=cam||[z,tx,ty];cam=[cam[0]+(z-cam[0])*k,cam[1]+(tx-cam[1])*k,cam[2]+(ty-cam[2])*k];const s=Z*cam[0],ox=-cam[1]*s,oy=H*Z-H*s+cam[2]*s;
 for(const[g,c]of[[a,c1],[b,c2]]){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(q*s,0,0,q*s,q*ox,q*oy)}$('w').setAttribute('transform',`translate(${ox} ${oy}) scale(${s})`);$('w').innerHTML=Act.svg(H);Rain.draw(a,H,()=>Act.over(b,H),b);const t=Act.say();if($('say').textContent!==t)$('say').textContent=t};
const step=d=>{const n=Math.ceil(d/.02);for(let i=0;i<n;i++){Act.step(d/n);Rain.step(d/n,2)}};
const pick=(id,f)=>$(id).onclick=e=>{const x=e.target.closest('button');if(!x)return;f(x);document.querySelectorAll('#'+id+' button').forEach(y=>y.setAttribute('aria-pressed',y==x));go();run=true;pp()};pick('kd',x=>kind=x.dataset.k);pick('sz',x=>size=+x.dataset.z);
const pp=()=>$('play').textContent=run?'暂停':'播放';$('play').onclick=()=>{run=!run;pp()};pp();const tg=(id,f)=>$(id).onclick=()=>{const v=$(id).getAttribute('aria-pressed')!='true';$(id).setAttribute('aria-pressed',v);f(v);show(.1)};tg('slow',v=>sp=v?.3:1);tg('near',v=>near=v);tg('bg',v=>document.body.dataset.bg=v?'l':'d');
const skip=()=>{go();for(let i=0;i<2000&&!(Act.s.st=='shell'&&Act.s.t>5);i++)step(.03);cam=null};$('skip').onclick=()=>{skip();run=true;pp();show(1)};
let last=0;const loop=n=>{const d=Math.min(.05,(n-last)/1000);last=n;if(run){step(d*sp);if(Act.done())go();show(d)}requestAnimationFrame(loop)};WW=0;fit();addEventListener('resize',fit);if(!run)skip();show(1);requestAnimationFrame(loop);
window.__t=(k,z,t)=>{run=false;kind=k;size=z;go();for(let i=0;i<t/.02;i++)step(.02);cam=null;show(1);return[Act.s.st,Act.s.t.toFixed(1),Act.n]};window.__st=(k,z,st,t)=>{run=false;kind=k;size=z;go();let i=0;while(i++<6000&&!(Act.s.st==st&&Act.s.t>=t))step(.02);cam=null;show(1);return[i*.02|0,Act.s.st,Act.n]};
}</script></body></html>'''
open('index.html','w').write(html.replace('__SN__',A('snail.js')).replace('__RAIN__',A('rain.js')).replace('__ACT__',A('act.js')))
