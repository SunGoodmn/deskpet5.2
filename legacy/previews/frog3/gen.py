A=lambda f:open(f).read()
h=A('../rain4/gen.py');css=h[h.index('<style>')+7:h.index('</style>')]
SL=[('len','身长','.4','1.2','.05','.6'),('far','跳多远','.6','4','.1','1.6'),('high','跳多高','30','68','1','45'),('sac','气囊多大','.5','1.6','.05','1'),('rate','叫得多快','2','8','.5','4'),('notes','一次叫几声','3','24','1','8'),('tong','舌头多长','.6','2.5','.1','1.6'),('fail','大蚯蚓失败的几率','0','100','5','60')]
sl=''.join(f'<label>{n}<output id="o_{k}"></output><input type="range" data-p="{k}" min="{a}" max="{b}" step="{s}" value="{v}"></label>' for k,n,a,b,s,v in SL)
page='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>小树蛙动作</title>
<meta name="claude:search" content="桌宠 DeskPet 小树蛙的动作预览：蹲着呼吸、跳、鼓气囊叫、小蚯蚓一口闷、大蚯蚓拽不动或咬住用手塞进嘴，参数可拉。">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>'''+css+'''#sv{overflow:hidden}</style></head><body data-bg="d"><div id="bx"><svg id="sv" role="img" aria-label="小树蛙在桌面底边活动"><g id="w"></g></svg></div>
<main><h1>小树蛙</h1><p id="say" role="status"></p>
<div class="g" id="kd"><button data-k="sit" aria-pressed="false">蹲着</button><button data-k="jump" aria-pressed="false">跳</button><button data-k="call" aria-pressed="false">叫</button><button data-k="small" aria-pressed="false">小蚯蚓</button><button data-k="bigF" aria-pressed="false">大蚯蚓，拽不动</button><button data-k="bigS" aria-pressed="false">大蚯蚓，吃掉</button><button data-k="look" aria-pressed="false">大蚯蚓，只看看</button><button data-k="auto" aria-pressed="true">自己玩</button></div>
<div class="g"><button id="play">暂停</button><button id="slow" aria-pressed="false">慢放</button><button id="near" aria-pressed="true">拉近看</button><button id="bg" aria-pressed="false">浅色桌面</button></div>
<h2>参数</h2><div class="s">'''+sl+'''</div></main>
<script>__FG__</script><script>__AC__</script><script>{const $=i=>document.getElementById(i);let run=!matchMedia('(prefers-reduced-motion:reduce)').matches,sp=1,near=true,cam=null,WW=0,H=400,Z=1;
const U={len:v=>(+v).toFixed(2)+' 厘米',far:v=>(+v).toFixed(1)+' 厘米',high:v=>v+'°',sac:v=>Math.round(v*100)+'%',rate:v=>'每秒 '+v+' 声',notes:v=>v+' 声',tong:v=>Math.round(v*100)+'%',fail:v=>v+'%'};
const fit=()=>{const r=$('bx').getBoundingClientRect();Z=Math.min(1,Math.max(.6,r.width/900));const w=r.width/Z;H=r.height/Z;if(Math.abs(w-WW)>2){WW=w;Fg.init(w);if(!cam)Fg.reset(w/2)}$('sv').setAttribute('viewBox',`0 0 ${r.width} ${r.height}`)};
const show=d=>{const z=near?Math.max(2,Math.min(4.6,WW/200)):1,vw=WW/z,vh=H/z,wm=Fg.wm,fx=wm&&Fg.job!='jump'?Fg.X*.6+wm.P[0][0]*.4:Fg.X,tx=Math.max(0,Math.min(WW-vw,fx-vw/2)),k=cam?1-Math.exp(-d*4.5):1,T=[z,tx,Math.max(0,1-vh-(Fg.y-28-vh*.5))];cam=cam||[...T];cam=cam.map((c,i)=>c+(T[i]-c)*k);const f=Z*cam[0],ty=1-H/cam[0]-cam[2];$('w').setAttribute('transform',`scale(${f}) translate(${-cam[1]} ${-ty})`);$('w').innerHTML=Fg.svg();if($('say').textContent!==Fg.msg)$('say').textContent=Fg.msg};
const step=d=>{const n=Math.ceil(d/.017);for(let i=0;i<n;i++)Fg.step(d/n)};
$('kd').onclick=e=>{const x=e.target.closest('button');if(!x)return;for(const b of $('kd').children)b.setAttribute('aria-pressed',b==x);Fg.set(x.dataset.k);run=true;pp()};
const pp=()=>$('play').textContent=run?'暂停':'播放';$('play').onclick=()=>{run=!run;pp()};pp();const tg=(id,f)=>$(id).onclick=()=>{const v=$(id).getAttribute('aria-pressed')!='true';$(id).setAttribute('aria-pressed',v);f(v);show(.1)};tg('slow',v=>sp=v?.25:1);tg('near',v=>near=v);tg('bg',v=>document.body.dataset.bg=v?'l':'d');
document.querySelectorAll('[data-p]').forEach(i=>{const k=i.dataset.p,f=()=>{const v=+i.value;if(k=='len')Fg.size(v);else Fg.D[k]=v;$('o_'+k).textContent=U[k](i.value)};i.oninput=()=>{f();show(.02)};f()});
let last=0;const loop=n=>{const d=Math.min(.05,(n-last)/1000);last=n;if(run){step(d*sp);show(d)}requestAnimationFrame(loop)};fit();addEventListener('resize',fit);step(.02);show(1);requestAnimationFrame(loop);
window.__c=k=>{run=false;Fg.reset(WW/2);Fg.set(k);step(.01);cam=null;show(1)};window.__a=n=>{for(let i=0;i<Math.round(n/.01);i++)Fg.step(.01);show(1);return[Fg.job,Fg.msg]};window.__s=(f)=>{show(5);return Fg.svg()}}</script></body></html>'''
open('index.html','w').write(page.replace('__FG__',A('frog.js')).replace('__AC__',A('act.js')))
