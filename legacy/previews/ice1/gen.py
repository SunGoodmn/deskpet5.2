import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
A=lambda f:open(f).read();P='../../src/parts/'
h=A('../rain4/gen.py');css=h[h.index('<style>')+7:h.index('</style>')]
ac=A(P+'acts.js');i=ac.index('const Bath=(()=>{');bath=ac[i:ac.index('const Preen=(()=>')].rstrip()
me=A(P+'made/meet.js');i=me.index('const wrapF=');wrap=me[i:me.index('\n',i)]
host=A('host.js')
for k,v in(('CROW',A(P+'crow.js')),('FLY',A(P+'made/fly.js')),('BODY',A(P+'made/body.js')),('WRAP',wrap),('BATH',bath),('ICE',A(P+'icecr.js'))):host=host.replace(f'/*{k}*/',v)
SL=[('冰和温泉',[('wide','一滩多宽','2.5','6.5','.1',4.6),('fog','雾有多浓','.2','2.5','.05',1),('snow','冰上的薄雪','0','2','.05',1),('mist','起雾多久','60','420','10',240),('frz','多久冻合','30','300','10',120)]),
('打滑',[('slip','壳和雪球滑多远','.3','3','.05',1),('man','雪人滑多远','.3','2.5','.05',1),('cs','乌鸦一脚滑出多少','.3','2','.05',1),('flap','扇几下飞起来','1','3','1',2),('glide','乌鸦慢慢滑多快','15','90','1',40),('nod','点头幅度','.3','1.5','.05',1)])]
sl=''.join(f'<h2>{t}</h2><div class="s">'+''.join(f'<label for="r_{k}">{n}<output id="o_{k}"></output><input type="range" id="r_{k}" data-p="{k}" min="{a}" max="{b}" step="{s}" value="{v}"></label>' for k,n,a,b,s,v in L)+'</div>' for t,L in SL)
page='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>肃霜：冰和温泉</title>
<meta name="claude:search" content="桌宠 DeskPet 冬天的冰和温泉，可以上手玩的预览：雪地化开一块，冒水、起雾，再从四周往里冻成冰。乌鸦踩上冰打滑、点着头慢慢滑、凿冰，在温泉里喝水洗澡；蜗牛壳和雪人在冰上一路滑出去。">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>'''+css+'''
#bx{height:clamp(300px,54vh,520px)}#bx>*{position:absolute;inset:0;width:100%;height:100%}#cv{touch-action:none;user-select:none;-webkit-user-select:none}#sv,#c2,#s2{pointer-events:none}body[data-bg=l] #bx{background:#fff}body[data-bg=p] #bx{background:linear-gradient(#7FA6B8,#C9B79C 62%,#8C8A6B)}
#say,#st{font-variant-numeric:tabular-nums}#st{margin:0 0 10px}.hint{margin:0 0 12px;max-width:44em}
</style></head><body data-bg="d"><div id="bx"><canvas id="cv" role="img" aria-label="雪地上的冰和温泉，一只乌鸦"></canvas><svg id="sv" aria-hidden="true"><g id="a1"></g></svg><canvas id="c2" aria-hidden="true"></canvas><svg id="s2" aria-hidden="true"><g id="fx"></g></svg></div>
<main><h1>冰和温泉</h1><p id="say"></p><p id="st"></p><p class="hint">左边是冻住的水坑，右边是温泉。壳和雪球能拎起来甩到冰上，雪球泡进温泉会越化越小。温泉默认走得快十倍，不然一轮要八九分钟。</p>
<div class="g"><button id="slip">乌鸦踩冰打滑</button><button id="glide">慢慢滑，点头</button><button id="peck">凿冰</button><button id="drink">去温泉喝水</button><button id="bath">去温泉洗澡</button></div>
<div class="g"><button id="shell">甩个蜗牛壳上冰</button><button id="ball">推个雪球上冰</button><button id="melt">推个雪球进温泉</button><button id="man">雪人荡上冰</button><button id="scald">雪人走近温泉</button></div>
<div class="g"><button id="spring">冒一处温泉</button><button id="jm">跳到起雾</button><button id="jf">跳到结冰</button><button id="pond">一个水坑冻住</button><button id="thaw">开春化掉</button></div>
<div class="g"><button id="play">暂停</button><button id="slow" aria-pressed="false">慢放</button><button id="fast" aria-pressed="true">温泉快进 10 倍</button><button id="near" aria-pressed="true">拉近看</button><button id="snow" aria-pressed="true">下着小雪</button><button id="bg0" aria-pressed="true">深色桌面</button><button id="bg1" aria-pressed="false">白色窗口</button><button id="bg2" aria-pressed="false">壁纸</button></div>
<div id="sl">__SL__</div><div class="g" style="margin-top:18px"><button id="copy">复制这组数</button><button id="reset">恢复默认</button></div></main>
<script>__SN__</script><script>__CORE__</script><script>__SNOW__</script><script>__MAN__</script><script>__ICEJ__</script><script>__HOST__</script><script>{
const $=i=>document.getElementById(i),cv=$('cv'),g=cv.getContext('2d'),c2=$('c2'),h2=c2.getContext('2d');let W=0,H=0,Z=1,q=1,run=true,sp=1,near=true,cam=null,inp=null,scr=null,said='',said2='',who='',fol='crow',fast=10,fx='';
const X=v=>Math.round(v*100)+'%',mm=v=>v<60?v+' 秒':(v/60).toFixed(1).replace('.0','')+' 分钟',U={wide:v=>(+v).toFixed(1)+' 厘米',mist:mm,frz:mm,flap:v=>v+' 下',glide:v=>'每秒 '+(v/50).toFixed(2)+' 厘米'},DEF={wide:4.6,fog:1,snow:1,mist:240,frz:120,slip:1,man:1,cs:1,flap:2,glide:40,nod:1};
const im=new Image();im.onload=()=>Snow.img=im;im.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="-34.72 -65.72 69.44 69.44">${Snail.svg({e:0,b:0,g:1,ph:0,mv:0,rot:0,sw:0,sniff:0})}</svg>`);
const lb=Snow.layer.back;Snow.layer.back=g=>{Ice.draw(g);Ice.steam(g,0);lb&&lb(g)};Snow.layer.land=Ice.land;Snow.layer.pre=Ice.pre;Snow.layer.post=Ice.post;Man.env=Ice;
const fit=()=>{const r=$('bx').getBoundingClientRect();q=Math.min(3,devicePixelRatio||1);for(const c of[cv,c2]){c.width=Math.round(r.width*q);c.height=Math.round(r.height*q)}Z=Math.max(.6,Math.min(1,r.width/900));const w=Math.round(r.width/Z),old=W;H=r.height/Z;if(Math.abs(w-W)>1)W=w;Snow.init(W,H);Crow.size(W,H);if(old&&old!==W)scene()};
const LX=()=>W*.3,RX=()=>W*.76,wOf=()=>Math.min(Ice.K.wide,(W*.46-70)/50);
// 开场：左边一块冻好的冰，右边一处正在起雾的温泉
const scene=()=>{Man.clear();Snow.clear();Ice.clear();Snow.lay(1);Ice.add('pond',LX(),{wide:wOf(),st:'ice'});Ice.add('spring',RX(),{wide:wOf(),st:'mist'});for(let i=0;i<60;i++)Ice.step(1/60,1);Crow.start();Crow.doit('slip');fol='crow'};
const iceP=()=>Ice.list.find(p=>p.st=='ice'),needIce=()=>{const o=iceP();if(o)return o;if(Ice.list.length>1){const i=Ice.list.findIndex(p=>p.kind!='spring');Ice.list.splice(i<0?0:i,1)}return Ice.add('pond',freeX(),{wide:wOf(),st:'ice'})},freeX=()=>Ice.list.some(p=>Math.abs(p.x-LX())<W*.25)?RX():LX();
const needHot=()=>{let p=Ice.list.find(p=>p.kind=='spring');if(!p){if(Ice.list.length>1)Ice.list.pop();p=Ice.add('spring',freeX(),{wide:wOf(),st:'mist'})}else if(p.st!='mist'){Ice.jump(p,'mist')}if(p)p.fog=1;return p};
const balls=()=>Snow.w.balls.list,foc=()=>{const G=Snow.w.balls.grip&&Snow.w.balls.grip.ball;if(G)return G.x;if(fol=='man'&&Man.m)return Man.m.x;if(fol=='ball'&&balls().length)return balls()[balls().length-1].x;if(fol=='spring'){const p=Ice.list.find(p=>p.kind==foK);if(p)return p.x}return Crow.out&&!Crow.busy()?(cam?cam[1]+W/cam[0]/2:W/2):Math.max(0,Math.min(W,Crow.x))};let foK='spring';
const view=d=>{const z=near?2:1,vw=W/z,c=cam?cam[1]+W/cam[0]/2:W/2,f=foc(),m=vw*.1,tx=Math.max(0,Math.min(W-vw,Math.max(f-vw/2-m,Math.min(f-vw/2+m,c-vw/2)))),k=cam?1-Math.exp(-d*3.5):1;cam=cam||[z,tx];cam=[cam[0]+(z-cam[0])*k,cam[1]+(tx-cam[1])*k];cam[1]=Math.max(0,Math.min(W-W/cam[0],cam[1]))};
const show=d=>{view(d);const k=q*Z*cam[0],w=cv.width,h=cv.height;for(const c of[g,h2]){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.setTransform(k,0,0,k,-cam[1]*k,h-H*k)}Snow.draw(g);
 const vb=`${cam[1].toFixed(2)} ${(H-H/cam[0]).toFixed(2)} ${(W/cam[0]).toFixed(2)} ${(H/cam[0]).toFixed(2)}`;$('sv').setAttribute('viewBox',vb);$('s2').setAttribute('viewBox',vb);Crow.draw();const f=Crow.fx();if(f!==fx)$('fx').innerHTML=fx=f;
 if(!Crow.out)Ice.front(h2,Crow.x,34);for(const b of balls())if(Ice.wet(b.x)&&b.y+b.radius>H-12)Ice.front(h2,b.x,b.radius+10);Ice.steam(h2,1);
 g.setTransform(q,0,0,q,0,0);const c=50*Z*cam[0],l=document.body.dataset.bg=='d';g.strokeStyle=g.fillStyle=l?'rgba(255,255,255,.7)':'rgba(30,40,50,.75)';g.lineWidth=1.5;g.beginPath();g.moveTo(16,14);g.lineTo(16,22);g.lineTo(16+c,22);g.lineTo(16+c,14);g.stroke();g.font='13px "PingFang SC","Noto Sans SC",sans-serif';g.fillText('1 厘米',16,40);
 const s=fol=='man'&&Man.m?'雪人：'+(Man.say()||'逛着'):Crow.out&&!Crow.busy()?'乌鸦不在':'乌鸦：'+Crow.msg;if(s!==said)$('say').textContent=said=s;const s2=Ice.list.map(Ice.say).join('　');if(s2!==said2)$('st').textContent=said2=s2};
const at=e=>{const r=cv.getBoundingClientRect(),c=cam||[1,0],k=Z*c[0];return[(e.clientX-r.left)/k+c[1],H-(r.bottom-e.clientY)/k]};
cv.addEventListener('pointerdown',e=>{if(e.button)return;const p=at(e);scr=[e.clientX,e.clientY];Man.ptr=p;who=Man.down(...p)?'man':Snow.down(...p)?'snow':'';if(who){inp=e.pointerId;cv.setPointerCapture(inp);cv.style.cursor='grabbing';e.preventDefault()}});
addEventListener('pointermove',e=>{if(inp!=null&&e.pointerId!==inp)return;const on=e.target===cv||inp!=null;scr=on?[e.clientX,e.clientY]:null;if(!on){Man.ptr=null;return}const p=at(e);Man.ptr=p;if(inp==null)cv.style.cursor=Man.can(...p)||Snow.can(...p)?'grab':'default'});document.addEventListener('pointerleave',()=>{if(inp==null){scr=null;Man.ptr=null}});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(e.pointerId!==inp)return;inp=null;const p=at(e);if(who=='man')Man.up();else{Snow.up(...p);fol='ball'}who='';if(e.pointerType=='touch'){scr=null;Man.ptr=null}});
const noBall=()=>{for(const b of[...balls()])Snow.w.balls.remove(b)};
for(const k of['slip','glide','peck'])$(k).onclick=()=>{needIce();noBall();fol='crow';Crow.doit(k)};for(const k of['drink','bath'])$(k).onclick=()=>{needHot();noBall();fol='crow';Crow.doit(k)};
const fling=f=>{const p=needIce();if(!p)return;noBall();Man.clear();const s=p.x>W/2?1:-1,x=Math.max(22,Math.min(W-22,p.x-s*(p.rx+60)));fol='ball';f(x,s)};
$('shell').onclick=()=>fling((x,s)=>Snow.shell(x,H-Snow.hAt(x)-18,s*430,0));$('ball').onclick=()=>fling((x,s)=>Snow.w.addBall(x,null,15,s*330,0));
$('melt').onclick=()=>{const p=needHot();noBall();Man.clear();const s=p.x>W/2?1:-1,x=Math.max(30,Math.min(W-30,p.x-s*(p.rx+62)));fol='ball';Snow.w.addBall(x,null,20,s*250,0)};
const man=(x)=>{noBall();Man.clear();Man.now(x)};
$('man').onclick=()=>{const p=needIce();man(p.x+(p.x<W/2?1:-1)*(p.rx+70));fol='man';Man.do('skate')};$('scald').onclick=()=>{const p=needHot();man(p.x+(p.x<W/2?1:-1)*(p.rx+75));fol='man';Man.do('warm')};
$('spring').onclick=()=>{if(Ice.list.length>1){const i=Ice.list.findIndex(p=>p.kind=='spring');Ice.list.splice(i<0?0:i,1)}foK='spring';fol='spring';const x=freeX();Snow.lay(1);Ice.fresh();Ice.add('spring',x,{wide:wOf()})};
$('jm').onclick=()=>{const p=needHot();if(p){Ice.jump(p,'mist');fol='spring';foK='spring'}};$('jf').onclick=()=>{const p=needHot();if(p){Ice.jump(p,'freeze');fol='spring';foK='spring'}};
$('pond').onclick=()=>{if(Ice.list.length>1){const i=Ice.list.findIndex(p=>p.kind=='pond');Ice.list.splice(i<0?0:i,1)}foK='pond';fol='spring';Ice.add('pond',freeX(),{wide:wOf()})};$('thaw').onclick=()=>Ice.thaw();
const pp=()=>$('play').textContent=run?'暂停':'播放';$('play').onclick=()=>{run=!run;pp()};const tg=(id,f)=>$(id).onclick=()=>{const v=$(id).getAttribute('aria-pressed')!='true';$(id).setAttribute('aria-pressed',v);f(v)};tg('slow',v=>sp=v?.25:1);tg('near',v=>near=v);tg('fast',v=>fast=v?10:1);let sno=1;tg('snow',v=>{sno=v;v?0:Snow.stop()});
['d','l','p'].forEach((k,i)=>$('bg'+i).onclick=()=>{document.body.dataset.bg=k;for(let j=0;j<3;j++)$('bg'+j).setAttribute('aria-pressed',j==i)});
const R=[...document.querySelectorAll('[data-p]')],lab=()=>{for(const r of R)$('o_'+r.dataset.p).textContent=(U[r.dataset.p]||X)(+r.value)},push=()=>{lab();const o={};for(const r of R){const k=r.dataset.p,v=o[k]=+r.value;if(k=='cs')Crow.Q.slip=v;else if(k in Crow.Q&&k!='slip')Crow.Q[k]=v;else Ice.K[k]=v}try{localStorage.setItem('ice1',JSON.stringify(o))}catch{}};
$('sl').addEventListener('input',push);$('reset').onclick=()=>{for(const r of R)r.value=DEF[r.dataset.p];push()};
$('copy').onclick=async()=>{const t=[...document.querySelectorAll('#sl h2')].map(h=>h.textContent+'：'+[...h.nextElementSibling.querySelectorAll('label')].map(l=>l.firstChild.textContent+' '+l.children[0].textContent).join('，')).join('\\n');let ok=1;try{await navigator.clipboard.writeText('冰和温泉\\n'+t)}catch{ok=0}$('copy').textContent=ok?'复制好了':'没复制成，手动抄一下吧';setTimeout(()=>$('copy').textContent='复制这组数',1600)};
try{const o=JSON.parse(localStorage.getItem('ice1')||'null');if(o)for(const r of R)if(isFinite(o[r.dataset.p]))r.value=o[r.dataset.p]}catch{}
const tick=d=>{if(sno&&!Snow.S)Snow.start({kind:'all',size:.12,life:300});if(scr){const p=at({clientX:scr[0],clientY:scr[1]});Man.ptr=p;if(inp!=null)who=='man'?Man.move(...p):Snow.move(...p)}Ice.step(d,fast);Snow.step(d);Man.step(d);Crow.step(d)};
let t0=0;const loop=n=>{const d=Math.min(.05,Math.max(0,(n-t0)/1000));t0=n;if(run)tick(d*sp);show(d);requestAnimationFrame(loop)};
Crow.init($('a1'));fit();push();scene();if(matchMedia('(prefers-reduced-motion:reduce)').matches){for(let i=0;i<400;i++)tick(1/60);run=false;pp()}addEventListener('resize',fit);
window.__t={stop(){run=false},step(n,d=1/60){for(let i=0;i<n;i++)tick(d);show(9)},tick,show(){show(9)},W:()=>W,H:()=>H,cam:()=>cam,set fast(v){fast=v},set fol(v){fol=v},foc};requestAnimationFrame(loop)}</script></body></html>
'''
esc=lambda s:s.replace('</script','<\\/script')
for k,v in(('SL',sl),('SN',A('../rain4/snail.js')),('CORE',A(P+'made/snowcore.js')),('SNOW',A(P+'snow.js')),('MAN',A(P+'man.js')),('ICEJ',A(P+'ice.js')),('HOST',host)):page=page.replace(f'__{k}__',v if k=='SL' else esc(v))
open('index.html','w').write(page);print(len(page)//1024,'KB')
