import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
A=lambda f:open(f).read()
h=A('../rain4/gen.py');css=h[h.index('<style>')+7:h.index('</style>')]
SL=[('积雪',[('thick','平均多厚','1','6','.1'),('top','雪堆最高','3','12','.5'),('rate','积得多快','.3','3','.1')]),
('雪花（中雪的样子，大小雪在这上面变）',[('num','多少','.3','3','.1'),('size','大小','.5','2','.05'),('fall','飘落快慢','.4','2.5','.1'),('sway','左右飘','0','3','.1'),('idle','鼠标停久了，大几倍','1','4','.1')]),
('手感',[('pick','裹走多少雪（0.7 厘米的球）','.1','1','.05'),('more','越大裹得越多','0','1','.1'),('ball','雪球最大','.8','2.2','.05'),('tough','雪球多结实（摔和推都算）','.3','4','.1'),('dragS','滚动阻力，半厘米以下','.1','2','.05'),('dragB','滚动阻力，1 厘米','.2','5','.1'),('crack','1 厘米的球推多快会散','4','40','1'),('soft','雪多松（球陷多深）','0','3','.1'),('grip','雪球跟手多紧','.2','3','.1'),('spray','溅起多少雪渣','0','4','.1'),('min','雪多厚才挖得动','.3','4','.1')])]
D=dict(thick=2.5,top=6,rate=1,num=2.1,size=1.5,fall=1,sway=1,idle=2.4,pick=.25,ball=1.3,more=.5,tough=1,dragS=.4,dragB=2,crack=10,soft=.7,grip=.8,min=1.4,spray=.7)
sl=''.join(f'<h2>{t}</h2><div class="s">'+''.join(f'<label for="r_{k}">{n}<output id="o_{k}"></output><input type="range" id="r_{k}" data-p="{k}" min="{a}" max="{b}" step="{s}" value="{D[k]}"></label>' for k,n,a,b,s in L)+'</div>' for t,L in SL)
page='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>肃霜：雪</title>
<meta name="claude:search" content="桌宠 DeskPet 冬天的雪，可以上手玩的预览：雪花在屏幕底边三厘米内飘落、慢慢积成小雪丘；按住雪拖着走会滚成雪球，两个球叠起来变成雪人；蜗牛壳滚过雪地会越裹越大。下面有拉条调厚度和手感。">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>'''+css+'''
#bx{height:clamp(300px,54vh,520px)}#bx canvas{touch-action:none;user-select:none;-webkit-user-select:none}body[data-bg=l] #bx{background:#fff}body[data-bg=p] #bx{background:linear-gradient(#7FA6B8,#C9B79C 62%,#8C8A6B)}
#say{font-variant-numeric:tabular-nums}.hint{margin:0 0 12px;max-width:44em}
</style></head><body data-bg="d"><div id="bx"><canvas id="cv" role="img" aria-label="屏幕底边的雪地，可以按住滚雪球"></canvas></div>
<main><h1>雪</h1><p id="say"></p><p class="hint">按住雪拖着走，滚出雪球；按住雪球能拎起来，放到大球上松手就粘住。鼠标只是路过，雪不会动。</p>
<div class="g" id="kd"><button data-k="any">抽一场雪</button><button data-k="all">全部一起下</button><button data-k="drift">局部，飘过来</button><button data-k="pop">局部，突然下</button><button data-k="stop">让雪停</button><button id="idle" aria-pressed="false">假装鼠标停了 5 分钟</button></div>
<div class="g" id="sz"><button data-z="" aria-pressed="true">大小随机</button><button data-z=".18" aria-pressed="false">小雪</button><button data-z=".52" aria-pressed="false">中雪</button><button data-z=".95" aria-pressed="false">大雪</button></div>
<div class="g"><button id="lay">直接铺好一层</button><button id="clr">把雪清空</button><button id="man">摆两个球，自己叠</button><button id="hill">雪球滚过雪堆</button><button id="sh1">蜗牛壳滚过雪地</button><button id="sh2">裹着壳的雪球摔碎</button></div>
<div class="g"><button id="play">暂停</button><button id="slow" aria-pressed="false">慢放</button><button id="ff" aria-pressed="true">积雪快 10 倍</button><button id="near" aria-pressed="false">拉近看</button><button id="bg0" aria-pressed="true">深色桌面</button><button id="bg1" aria-pressed="false">白色窗口</button><button id="bg2" aria-pressed="false">壁纸</button></div>
<div id="sl">__SL__</div><div class="g" style="margin-top:18px"><button id="copy">复制这组数</button><button id="reset">恢复默认</button></div></main>
<script>__SN__</script><script>__CORE__</script><script>__SNOW__</script><script>{
const $=i=>document.getElementById(i),cv=$('cv'),g=cv.getContext('2d'),D=Snow.D;let W=0,H=0,Z=1,q=1,run=true,sp=1,near=false,cam=null,mx=null,inp=null,wait=0;
const mm=v=>(+v).toFixed(1)+' 毫米',X=v=>Math.round(v*100)+'%',U={thick:mm,top:mm,min:mm,crack:v=>'每秒 '+v+' 厘米',more:v=>+v?X(v):'一样多',idle:v=>(+v).toFixed(1)+' 倍',ball:v=>(+v).toFixed(2)+' 厘米',pick:X,soft:v=>+v?X(v):'不陷'};
const im=new Image();im.onload=()=>Snow.img=im;im.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="-34.72 -65.72 69.44 69.44">${Snail.svg({e:0,b:0,g:1,ph:0,mv:0,rot:0,sw:0,sniff:0})}</svg>`);
const fit=()=>{const r=$('bx').getBoundingClientRect();q=Math.min(3,devicePixelRatio||1);cv.width=Math.round(r.width*q);cv.height=Math.round(r.height*q);Z=Math.max(.6,Math.min(1,r.width/900));const w=Math.round(r.width/Z);H=r.height/Z;if(Math.abs(w-W)>1){W=w}Snow.init(W,H)};
const view=d=>{const z=near?2.4:1,vw=W/z,b=Snow.w.balls.grip&&Snow.w.balls.grip.ball,sh=Snow.w.balls.list.find(b=>b.core),fx=b?b.x:sh&&!sh.asleep?sh.x:cam?cam[1]+W/cam[0]/2:W/2,m=b?vw*.18:vw*.1,c=cam?cam[1]+W/cam[0]/2:W/2,tx=Math.max(0,Math.min(W-vw,Math.max(fx-vw/2+m*-1+0,Math.min(fx-vw/2+m,c-vw/2)))),k=cam?1-Math.exp(-d*5):1;cam=cam||[z,tx];cam=[cam[0]+(z-cam[0])*k,cam[1]+(tx-cam[1])*k];cam[1]=Math.max(0,Math.min(W-W/cam[0],cam[1]))};
const say=()=>{const s=Snow.stat(),S=Snow.S;let t=!S?'没下雪':S.end?'雪慢慢停了':Snow.idle>.3?'鼠标很久没动，雪下大了':`${Snow.name(S.size)}，${S.k=='all'?'整条底边都在下':`只下一片，宽 ${(S.w/50).toFixed(0)} 厘米${S.k=='drift'&&Math.abs(S.x-S.tx)>30?'，正飘过来':''}`}，雪片${S.puff<.93?'偏小':S.puff>1.12?'偏大':'一般'}，一共下 ${Math.round(S.life/60*2)/2} 分钟`;t+=`。平均厚 ${s.avg.toFixed(1)} 毫米，最高 ${s.top.toFixed(1)} 毫米`;if(s.held)t+=s.shell?`，手里：裹着壳，直径 ${s.held.toFixed(2)} 厘米`:`，手里的雪球 ${s.held.toFixed(2)} 厘米`;$('say').textContent=t+'。'};
const show=d=>{view(d);const k=q*Z*cam[0];g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(k,0,0,k,-cam[1]*k,cv.height-H*k);Snow.draw(g);
 g.setTransform(q,0,0,q,0,0);const c=50*Z*cam[0],l=document.body.dataset.bg=='d';g.strokeStyle=g.fillStyle=l?'rgba(255,255,255,.7)':'rgba(30,40,50,.75)';g.lineWidth=1.5;g.beginPath();g.moveTo(16,14);g.lineTo(16,22);g.lineTo(16+c,22);g.lineTo(16+c,14);g.stroke();g.font='13px "PingFang SC","Noto Sans SC",sans-serif';g.fillText('1 厘米',16,40)};
const at=e=>{const r=cv.getBoundingClientRect(),c=cam||[1,0],k=Z*c[0];return[(e.clientX-r.left)/k+c[1],H-(r.bottom-e.clientY)/k]};let last=null;
cv.addEventListener('pointerdown',e=>{if(e.button)return;last=at(e);if(Snow.down(...last)){inp=e.pointerId;cv.setPointerCapture(inp);cv.style.cursor='grabbing';e.preventDefault()}});
addEventListener('pointermove',e=>{if(performance.now()>wait&&Snow.idleOn&&e.isTrusted!==false){Snow.idleOn=0;$('idle').setAttribute('aria-pressed','false')}if(inp!=null&&e.pointerId!==inp)return;if(e.target===cv||inp!=null)last=at(e),scr=[e.clientX,e.clientY];if(inp!=null)Snow.move(...last);else if(e.target===cv)cv.style.cursor=Snow.can(...last)?'grab':'default'});let scr=null;
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(e.pointerId!==inp)return;inp=null;Snow.up(...at(e));cv.style.cursor='default'});
$('kd').onclick=e=>{const k=e.target.dataset.k;if(!k)return;k=='stop'?Snow.stop():Snow.start({kind:k=='any'?undefined:k,size:ZZ})};let ZZ;$('sz').onclick=e=>{const b=e.target.closest('button');if(!b)return;ZZ=b.dataset.z?+b.dataset.z:undefined;for(const x of $('sz').children)x.setAttribute('aria-pressed',x==b);if(Snow.S)Snow.start({kind:Snow.S.k,size:ZZ,x:Snow.S.tx})};
$('idle').onclick=()=>{const v=!Snow.idleOn;Snow.idleOn=v;wait=performance.now()+1500;if(v&&!Snow.S)Snow.start({kind:'pop'});$('idle').setAttribute('aria-pressed',v)};
$('lay').onclick=()=>Snow.lay(1);$('clr').onclick=()=>Snow.clear();
const mid=()=>cam?cam[1]+W/cam[0]/2:W/2,need=()=>{if(Snow.stat().avg<1)Snow.lay(1)};
const gap=x=>Math.min(300,...Snow.w.balls.list.map(b=>Math.abs(b.x-x)));$('man').onclick=()=>{need();Snow.w.addBall(mid()-55,null,25,0,0);Snow.w.addBall(mid()+45,null,17,0,0)};
// 堆一个 6 毫米高的雪堆，大球从旁边滚过去；第二次点从堆顶放
let hn=0;$('hill').onclick=()=>{need();const v=W/cam[0],c=cam[1]+v*.5,f=Snow.f;for(const b of[...Snow.w.balls.list])Snow.w.balls.remove(b);for(let i=0;i<f.columns;i++){const x=(i+.5)*3,h=26*Math.exp(-(((x-c)/75)**2));if(h>f.depth[i]){f.depth[i]=h;f.packed[i]=f.firm[i]=0}}f.version++;f.awake=true;const top=hn++%2;Snow.w.addBall(top?c+22:Math.max(40,c-Math.min(230,v*.42)),null,top?28:13,top?0:480,0)};
$('sh1').onclick=()=>{need();for(const b of[...Snow.w.balls.list])if(b.core)Snow.w.balls.remove(b);Snow.shell(cam[1]+20,H-Snow.hAt(cam[1]+20)-18,900,0)};
$('sh2').onclick=()=>{need();for(const b of[...Snow.w.balls.list])if(b.core)Snow.w.balls.remove(b);{const v=W/cam[0],c=[.5,.3,.7,.2,.8].map(u=>cam[1]+u*v).sort((a,b)=>gap(b)-gap(a))[0];Snow.shell(c,H-Math.min(H/cam[0]-30,230),40,650,1,5200)}};
const pp=()=>$('play').textContent=run?'暂停':'播放';$('play').onclick=()=>{run=!run;pp()};const tg=(id,f)=>$(id).onclick=()=>{const v=$(id).getAttribute('aria-pressed')!='true';$(id).setAttribute('aria-pressed',v);f(v)};tg('slow',v=>sp=v?.25:1);tg('near',v=>near=v);tg('ff',v=>Snow.ff=v?10:1);Snow.ff=10;
['d','l','p'].forEach((k,i)=>$('bg'+i).onclick=()=>{document.body.dataset.bg=k;for(let j=0;j<3;j++)$('bg'+j).setAttribute('aria-pressed',j==i)});
const R=[...document.querySelectorAll('[data-p]')],lab=()=>{for(const r of R)$('o_'+r.dataset.p).textContent=(U[r.dataset.p]||X)(+r.value)},push=()=>{lab();Snow.conf(Object.fromEntries(R.map(r=>[r.dataset.p,+r.value])));try{localStorage.setItem('snow3',JSON.stringify(Snow.K))}catch{}};
$('sl').addEventListener('input',push);$('reset').onclick=()=>{for(const r of R)r.value=D[r.dataset.p];push()};
$('copy').onclick=async()=>{const t=[...document.querySelectorAll('#sl h2')].map(h=>h.textContent+'：'+[...h.nextElementSibling.querySelectorAll('label')].map(l=>l.firstChild.textContent+' '+l.children[0].textContent).join('，')).join('\\n');let ok=1;try{await navigator.clipboard.writeText('雪\\n'+t)}catch{ok=0}$('copy').textContent=ok?'复制好了':'没复制成，手动抄一下吧';setTimeout(()=>$('copy').textContent='复制这组数',1600)};
try{const o=JSON.parse(localStorage.getItem('snow3')||'null');if(o)for(const r of R)if(isFinite(o[r.dataset.p]))r.value=o[r.dataset.p]}catch{}
let t0=0,sy=0;if(matchMedia('(prefers-reduced-motion:reduce)').matches){run=false;pp()}const loop=n=>{const d=Math.min(.05,Math.max(0,(n-t0)/1000));t0=n;if(run){if(inp!=null&&scr)Snow.move(...at({clientX:scr[0],clientY:scr[1]}));Snow.step(d*sp)}show(d);if((sy+=d)>.25){sy=0;say()}requestAnimationFrame(loop)};
fit();push();Snow.lay(.55);Snow.start({kind:'all',size:.52});for(let i=0;i<900;i++)Snow.step(1/60);addEventListener('resize',fit);
window.__t={stop(){run=false},step(n,d=1/60){for(let i=0;i<n;i++)Snow.step(d);show(.2);say()},show(){show(9)},W:()=>W,H:()=>H,cam:()=>cam};requestAnimationFrame(loop)}</script></body></html>'''
open('index.html','w').write(page.replace('__SL__',sl).replace('__SN__',A('../rain4/snail.js')).replace('__CORE__',A('../../src/parts/made/snowcore.js')).replace('__SNOW__',A('../../src/parts/snow.js')))
