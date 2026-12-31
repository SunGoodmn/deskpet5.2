import json
r=json.load(open('ref.json'));rain=open('rain.js').read();cab=open('cabbage.js').read()
html='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>桌宠的雨</title>
<meta name="claude:search" content="桌宠 DeskPet 的下雨动画预览：没有雨丝，只有朦胧的雾、底边细密的小水花和从薄到厚的积水，雨的大小决定雾、水滴和积水的厚薄。">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>
:root{color-scheme:light dark;--bg:light-dark(#DCE5E6,#1C2528);--ink:light-dark(#1B2A2E,#DCE8E8);--mut:light-dark(#4C6066,#9DB1B4);--btn:light-dark(#F3F8F7,#2C3A3E);--on:light-dark(#2F6675,#8CC3CE);--onk:light-dark(#fff,#10201F)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif}
#bx{background:#26292E}#st{display:block;width:100%;height:clamp(240px,46vh,440px)}body[data-bg=l] #bx{background:#F4F5F6}body[data-bg=p] #bx{background:linear-gradient(#6D86A8,#B98F86 62%,#5E5A4E 62%,#474A3C)}
main{max-width:1100px;margin:0 auto;padding:16px 16px 40px}h1{font-size:24px;line-height:1.2;margin:0 0 4px}#say{color:var(--mut);margin:0 0 14px;min-height:1.55em}
.g{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}button{font:inherit;min-height:44px;padding:0 15px;border:0;border-radius:8px;background:var(--btn);color:var(--ink);cursor:pointer}button[aria-pressed=true]{background:var(--on);color:var(--onk)}button:focus-visible,input:focus-visible{outline:3px solid var(--on);outline-offset:2px}
.s{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:4px 28px;margin-top:18px}label{display:grid;grid-template-columns:1fr auto;align-items:baseline}label input{grid-column:1/-1;width:100%;height:36px;accent-color:var(--on)}output{color:var(--mut);font-variant-numeric:tabular-nums}
h2{font-size:18px;margin:22px 0 8px}dl{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:12px 20px;margin:0}dt{color:var(--mut)}dd{margin:0;font-size:18px;font-variant-numeric:tabular-nums}
</style></head><body data-bg="d"><div id="bx"><canvas id="st" role="img" aria-label="屏幕底边的局部降雨"></canvas></div>
<main><h1>桌宠的雨</h1><p id="say" role="status"></p>
<div class="g" id="go"><button data-m="drift">飘过去</button><button data-m="stop">飘来，停住积水</button><button data-m="pop">突然下起来</button><button data-m="rand">随机来一场</button><button data-m="end">让雨停</button></div>
<div class="g"><button id="auto" aria-pressed="true">每场大小、宽度都随机</button><button data-z=".18">小雨</button><button data-z=".55">中雨</button><button data-z="1">大雨</button></div><div class="g"><button id="play">暂停</button><button id="ref" aria-pressed="true">放棵菜比大小</button></div>
<div class="g" id="bg"><button data-b="d" aria-pressed="true">深色桌面</button><button data-b="l" aria-pressed="false">浅色桌面</button><button data-b="p" aria-pressed="false">彩色桌面</button></div>
<div class="s" id="sl"></div><h2>跟着大小自动变的</h2><dl id="inf"></dl></main>
<script>__CAB__</script><script>__RAIN__</script><script>{
const $=i=>document.getElementById(i),cv=$('st'),g=cv.getContext('2d'),SN=__SN__,PO=__PO__;let WW=1500,H=300,Z=1,q=1,run=!matchMedia('(prefers-reduced-motion:reduce)').matches,ref=true,pace=2,kind='stop',wait=0;
const img=new Image();img.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="-60 -70 120 80">'+SN+'</svg>');
const pc=document.createElement('canvas');pc.width=1200;pc.height=510;{const c=pc.getContext('2d');c.scale(3,3);c.translate(200,150);Cabbage.drawPlant(c,PO)}
const S=[['size','雨的大小',0,1,.01,.55,v=>v<.34?'小雨':v<.7?'中雨':'大雨'],['wide','宽度',4,20,.5,10,v=>v+' 厘米'],['pace','快进',1,8,.5,2,v=>v+' 倍']];let auto=true;
$('sl').innerHTML=S.map(([k,n,a,b,s,d])=>`<label>${n}<output id="o_${k}"></output><input type="range" id="${k}" min="${a}" max="${b}" step="${s}" value="${d}"></label>`).join('');
const rd=()=>{S.forEach(([k,,,,,,f])=>{const v=+$(k).value;$('o_'+k).textContent=f(v);if(k=='pace')pace=v;else if(k=='size')Rain.setSize(v);else{Rain.K.wide=v;if(Rain.R)Rain.R.w=v*50}});const K=Rain.K;$('inf').innerHTML=[['雾高',K.high.toFixed(1)+' 厘米'],['雾浓',Math.round(K.fog*100)+'%'],['水滴疏密',Math.round(K.dens*100)+'%'],['水滴跳起',Math.round(K.jump*100)+'%'],['积水最厚',(K.pd*.9).toFixed(1)+' 毫米'],['积水多久干','约 '+Math.round(48*Math.max(.7,K.pd))+' 秒']].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')};rd();
const au=v=>{auto=v;$('auto').setAttribute('aria-pressed',v)};$('sl').oninput=e=>{if(e.target.id!='pace')au(false);rd()};$('auto').onclick=()=>au(!auto);
const fit=()=>{const r=cv.getBoundingClientRect();q=Math.min(2.5,devicePixelRatio||1);Z=Math.min(1,Math.max(.6,r.width/900));cv.width=r.width*q;cv.height=r.height*q;const w=r.width/Z;H=r.height/Z;if(Math.abs(w-WW)>2||!fit.on){WW=w;fit.on=1;Rain.init(WW);go(kind)}};
const go=m=>{wait=0;kind=m;Rain.clear();if(auto){const o=Rain.roll(Math.max(6,WW/50*.7));$('size').value=o.size;$('wide').value=o.wide;rd()}let mode=m=='pop'?'pop':'drift',stop=m=='stop';if(m=='rand'){const p=Math.random()<.4;mode=p?'pop':'drift';stop=!p&&Math.random()<.3}Rain.start({mode,stop,dir:m=='rand'?0:1,x:WW*.5})};
document.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{au(false);$('size').value=b.dataset.z;rd()});
$('go').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.m=='end')Rain.stopRain();else go(b.dataset.m);run=true;pp()};
const pp=()=>$('play').textContent=run?'暂停':'播放';$('play').onclick=()=>{run=!run;pp()};pp();$('ref').onclick=()=>{ref=!ref;$('ref').setAttribute('aria-pressed',ref);show()};
$('bg').onclick=e=>{const b=e.target.closest('button');if(!b)return;document.body.dataset.bg=b.dataset.b;document.querySelectorAll('#bg button').forEach(x=>x.setAttribute('aria-pressed',x==b))};
const show=()=>{g.setTransform(q*Z,0,0,q*Z,0,0);g.clearRect(0,0,WW,H);Rain.draw(g,H,()=>{if(!ref)return;g.drawImage(pc,WW*.36-200,H-150,400,170);if(img.complete&&img.naturalWidth)g.drawImage(img,WW*.62-60,H-70,120,80)});const s=Rain.say();if($('say').textContent!==s)$('say').textContent=s};
let last=0;const loop=n=>{const d=Math.min(.05,(n-last)/1000);last=n;if(run){Rain.step(d,pace);if(!Rain.R&&!Rain.P&&(wait+=d)>4)go(kind);show()}requestAnimationFrame(loop)};addEventListener('resize',fit);fit();if(!run)for(let i=0;i<900;i++)Rain.step(.03,2);show();requestAnimationFrame(loop);
window.__a=(m,t,z,w)=>{run=false;if(z!=null){au(false);$('size').value=z;$('wide').value=w;rd()}go(m);for(let i=0;i<t/.03;i++)Rain.step(.03,pace);show()};window.__ms=()=>{const t=performance.now();for(let i=0;i<30;i++){Rain.step(.016,1);show()}g.getImageData(0,0,1,1);return(performance.now()-t)/30};
}</script></body></html>'''
sn=r['sn'];import re
sn=re.sub(r'^<g transform="translate\([^)]*\) rotate\(0.00\)','<g transform="translate(0 0) rotate(0.00)',sn)
open('index.html','w').write(html.replace('__CAB__',cab).replace('__RAIN__',rain).replace('__SN__',json.dumps(sn).replace('</','<\\/')).replace('__PO__',json.dumps(r['pl'][0]['o'])))
