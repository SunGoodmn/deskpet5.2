import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
A=lambda f:open(f).read()
h=A('../rain4/gen.py');css=h[h.index('<style>')+7:h.index('</style>')]
SL=[('造型',[('tall','两个球的多高','.9','2','.05',1.3),('head','头比身子','.55','.95','.01',.72),('arm','手平时多长','.6','2','.02',.98),('thin','手臂多粗','.6','1.8','.05',1),('nose','鼻子多长','.4','1.8','.05',1),('three','堆成三个球的几率','0','100','5',30)]),
('动作',[('roll','慢滚多快','.1','1.5','.05',.45),('step','荡一步多久','.8','3','.1',1.7),('far','荡一步多远','.4','1.3','.05',.9),('swing','走的时候用荡的几率','0','100','5',45),('make','自己堆的快慢','.4','2.5','.1',1),('near','鼠标多近就装不动','1','6','.5',3)])]
sl=''.join(f'<h2>{t}</h2><div class="s">'+''.join(f'<label for="r_{k}">{n}<output id="o_{k}"></output><input type="range" id="r_{k}" data-p="{k}" min="{a}" max="{b}" step="{s}" value="{v}"></label>' for k,n,a,b,s,v in L)+'</div>' for t,L in SL)
page='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>肃霜：雪人</title>
<meta name="claude:search" content="桌宠 DeskPet 冬天的雪人，可以上手玩的预览：小雪球滚大当身子，伸出树枝手团一个头举上去；或者从大雪堆里爬出来。它会慢慢滚着走，也会两手撑地把身子荡过去；鼠标靠近就装不动，头能拎走，撞散了会重新堆。">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>'''+css+'''
#bx{height:clamp(300px,54vh,520px)}#bx canvas{touch-action:none;user-select:none;-webkit-user-select:none}body[data-bg=l] #bx{background:#fff}body[data-bg=p] #bx{background:linear-gradient(#7FA6B8,#C9B79C 62%,#8C8A6B)}
#say{font-variant-numeric:tabular-nums}.hint{margin:0 0 12px;max-width:44em}
</style></head><body data-bg="d"><div id="bx"><canvas id="cv" role="img" aria-label="雪地上的雪人"></canvas></div>
<main><h1>雪人</h1><p id="say"></p><p class="hint">鼠标靠近它会装不动，点一下就露馅。按住头能拎走，放回脖子上就装好，丢在地上它会自己去捡。你自己滚两个球叠起来，鼠标走开一会儿也会醒。</p>
<div class="g"><button id="make">自己堆一个</button><button id="heap">从大雪堆里爬出来</button><button id="mine">摆两个球，自己叠</button><button id="wake">马上叫醒</button></div>
<div class="g"><button id="roll">慢滚</button><button id="swing">撑着荡</button><button id="nose">拿走鼻子</button><button id="hit">蜗牛壳撞它</button><button id="melt">开春化掉</button></div>
<div class="g"><button id="play">暂停</button><button id="slow" aria-pressed="false">慢放</button><button id="near" aria-pressed="true">拉近看</button><button id="snow" aria-pressed="true">下着小雪</button><button id="bg0" aria-pressed="true">深色桌面</button><button id="bg1" aria-pressed="false">白色窗口</button><button id="bg2" aria-pressed="false">壁纸</button></div>
<div id="sl">__SL__</div><div class="g" style="margin-top:18px"><button id="copy">复制这组数</button><button id="reset">恢复默认</button></div></main>
<script>__SN__</script><script>__CORE__</script><script>__SNOW__</script><script>__MAN__</script><script>{
const $=i=>document.getElementById(i),cv=$('cv'),g=cv.getContext('2d'),D=Man.D;let W=0,H=0,Z=1,q=1,run=true,sp=1,near=true,cam=null,inp=null,who='',scr=null,said='';
const cm=v=>(+v).toFixed(2)+' 厘米',X=v=>Math.round(v*100)+'%',P=v=>v+'%',U={tall:cm,far:cm,arm:v=>'身子的 '+(+v).toFixed(2)+' 倍',three:P,swing:P,roll:v=>'每秒 '+(+v).toFixed(2)+' 厘米',step:v=>(+v).toFixed(1)+' 秒',near:v=>(+v).toFixed(1)+' 厘米'};
const im=new Image();im.onload=()=>Snow.img=im;im.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="-34.72 -65.72 69.44 69.44">${Snail.svg({e:0,b:0,g:1,ph:0,mv:0,rot:0,sw:0,sniff:0})}</svg>`);
const fit=()=>{const r=$('bx').getBoundingClientRect();q=Math.min(3,devicePixelRatio||1);cv.width=Math.round(r.width*q);cv.height=Math.round(r.height*q);Z=Math.max(.6,Math.min(1,r.width/900));const w=Math.round(r.width/Z);H=r.height/Z;if(Math.abs(w-W)>1)W=w;Snow.init(W,H);Man.plant={x:W*.86,cut:Man.plant?Man.plant.cut:0}};
let fx0=0;const focus=()=>{const m=Man.m,b=Snow.w.balls.grip&&Snow.w.balls.grip.ball;return b?b.x:m?(Man.held?(m.x+m.hd.x)/2:fx0=m.x):Man.busy?fx0:cam?cam[1]+W/cam[0]/2:W/2};
const view=d=>{const z=near?2.1:1,vw=W/z,c=cam?cam[1]+W/cam[0]/2:W/2,fx=focus(),m=vw*.12,tx=Math.max(0,Math.min(W-vw,Math.max(fx-vw/2-m,Math.min(fx-vw/2+m,c-vw/2)))),k=cam?1-Math.exp(-d*4):1;cam=cam||[z,tx];cam=[cam[0]+(z-cam[0])*k,cam[1]+(tx-cam[1])*k];cam[1]=Math.max(0,Math.min(W-W/cam[0],cam[1]))};
const show=d=>{view(d);const k=q*Z*cam[0];g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(k,0,0,k,-cam[1]*k,cv.height-H*k);Snow.draw(g);
 g.setTransform(q,0,0,q,0,0);const c=50*Z*cam[0],l=document.body.dataset.bg=='d';g.strokeStyle=g.fillStyle=l?'rgba(255,255,255,.7)':'rgba(30,40,50,.75)';g.lineWidth=1.5;g.beginPath();g.moveTo(16,14);g.lineTo(16,22);g.lineTo(16+c,22);g.lineTo(16+c,14);g.stroke();g.font='13px "PingFang SC","Noto Sans SC",sans-serif';g.fillText('1 厘米',16,40);const s=Man.say()||'自己逛着';if(s!==said)$('say').textContent=said=s};
const at=e=>{const r=cv.getBoundingClientRect(),c=cam||[1,0],k=Z*c[0];return[(e.clientX-r.left)/k+c[1],H-(r.bottom-e.clientY)/k]};
cv.addEventListener('pointerdown',e=>{if(e.button)return;const p=at(e);scr=[e.clientX,e.clientY];Man.ptr=p;who=Man.down(...p)?'man':Snow.down(...p)?'snow':'';if(who){inp=e.pointerId;cv.setPointerCapture(inp);cv.style.cursor='grabbing';e.preventDefault()}});
addEventListener('pointermove',e=>{if(inp!=null&&e.pointerId!==inp)return;const on=e.target===cv||inp!=null;scr=on?[e.clientX,e.clientY]:null;if(!on){Man.ptr=null;return}const p=at(e);Man.ptr=p;if(inp==null)cv.style.cursor=Man.can(...p)||Snow.can(...p)?'grab':'default'});document.addEventListener('pointerleave',()=>{if(inp==null){scr=null;Man.ptr=null}});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(e.pointerId!==inp)return;inp=null;const p=at(e);who=='man'?Man.up():Snow.up(...p);who='';if(e.pointerType=='touch'){scr=null;Man.ptr=null}});
const mid=()=>cam?cam[1]+W/cam[0]/2:W/2,need=()=>{if(Snow.stat().avg<1.6)Snow.lay(1)},free=()=>{Man.clear();for(const b of[...Snow.w.balls.list])Snow.w.balls.remove(b);Snow.men.clear()};
$('make').onclick=()=>{free();Snow.lay(1);Man.spawn('make',{x:W*.42})};$('heap').onclick=()=>{free();need();Man.spawn('heap',{x:W*.45})};
$('mine').onclick=()=>{free();need();const c=W*.45;Snow.w.addBall(c-45,null,22,0,0);Snow.w.addBall(c+45,null,16,0,0)};
$('wake').onclick=()=>{for(const s of Snow.men.values()){if(!Man.m)Man.adopt(s);break}};
$('roll').onclick=()=>Man.do('roll');$('swing').onclick=()=>Man.do('swing');$('nose').onclick=()=>Man.do('nose');$('melt').onclick=()=>Man.melt();
$('hit').onclick=()=>{const m=Man.m;if(!m)return;for(const b of[...Snow.w.balls.list])if(b.core)Snow.w.balls.remove(b);const s=m.x>W/2?1:-1,x=Math.max(20,Math.min(W-20,m.x-s*190));Snow.shell(x,H-Snow.hAt(x)-18,s*620,0)};
const pp=()=>$('play').textContent=run?'暂停':'播放';$('play').onclick=()=>{run=!run;pp()};const tg=(id,f)=>$(id).onclick=()=>{const v=$(id).getAttribute('aria-pressed')!='true';$(id).setAttribute('aria-pressed',v);f(v)};tg('slow',v=>sp=v?.25:1);tg('near',v=>near=v);let sno=1;tg('snow',v=>{sno=v;v?0:Snow.stop()});
['d','l','p'].forEach((k,i)=>$('bg'+i).onclick=()=>{document.body.dataset.bg=k;for(let j=0;j<3;j++)$('bg'+j).setAttribute('aria-pressed',j==i)});
const R=[...document.querySelectorAll('[data-p]')],lab=()=>{for(const r of R)$('o_'+r.dataset.p).textContent=(U[r.dataset.p]||X)(+r.value)},push=()=>{lab();for(const r of R)Man.K[r.dataset.p]=+r.value;try{localStorage.setItem('snow2man',JSON.stringify(Man.K))}catch{}};
$('sl').addEventListener('input',push);$('reset').onclick=()=>{for(const r of R)r.value=D[r.dataset.p];push()};
$('copy').onclick=async()=>{const t=[...document.querySelectorAll('#sl h2')].map(h=>h.textContent+'：'+[...h.nextElementSibling.querySelectorAll('label')].map(l=>l.firstChild.textContent+' '+l.children[0].textContent).join('，')).join('\\n');let ok=1;try{await navigator.clipboard.writeText('雪人\\n'+t)}catch{ok=0}$('copy').textContent=ok?'复制好了':'没复制成，手动抄一下吧';setTimeout(()=>$('copy').textContent='复制这组数',1600)};
try{const o=JSON.parse(localStorage.getItem('snow2man')||'null');if(o)for(const r of R)if(isFinite(o[r.dataset.p]))r.value=o[r.dataset.p]}catch{}
Man.K.wake=10;
const tick=d=>{if(sno&&!Snow.S)Snow.start({kind:'all',size:.14,life:300});if(scr){const p=at({clientX:scr[0],clientY:scr[1]});Man.ptr=p;if(inp!=null)who=='man'?Man.move(...p):Snow.move(...p)}Snow.step(d);Man.step(d)};
let t0=0;const loop=n=>{const d=Math.min(.05,Math.max(0,(n-t0)/1000));t0=n;if(run)tick(d*sp);show(d);requestAnimationFrame(loop)};
fit();push();Snow.lay(1);if(matchMedia('(prefers-reduced-motion:reduce)').matches){run=false;pp()}Man.spawn('make',{x:W*.42,n:2});addEventListener('resize',fit);
window.__t={stop(){run=false},step(n,d=1/60){for(let i=0;i<n;i++)tick(d);show(9)},show(){show(9)},W:()=>W,H:()=>H,cam:()=>cam,near(v){near=v}};requestAnimationFrame(loop)}</script></body></html>'''
open('index.html','w').write(page.replace('__SL__',sl).replace('__SN__',A('../rain4/snail.js')).replace('__CORE__',A('../../src/parts/made/snowcore.js')).replace('__SNOW__',A('../../src/parts/snow.js')).replace('__MAN__',A('../../src/parts/man.js')))
