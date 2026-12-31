{const $=i=>document.getElementById(i),cv=$('cv'),g=cv.getContext('2d'),c2=$('c2'),h2=c2.getContext('2d'),{sin,cos,PI,min,max,abs}=Math,cl=(v,a=0,b=1)=>min(b,max(a,v)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,u)=>a+(b-a)*u,rnd=(a=0,b=1)=>a+Math.random()*(b-a);
let W=0,H=0,Z=1,q=1,run=true,sp=1,fast=10,cam=null,fol='all',said='',said2='',un='',ov='',be='',sv='',msg='',inp=null,scr=null,who='',tapB=null,t00=0,ptr=null;
const X=v=>Math.round(v*100)+'%',U={back:v=>v+' 分钟',bees:v=>v+' 只'},DEF=__DEF__;
const im=new Image();im.onload=()=>{Snow.img=im;Win.img=im};im.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="-34.72 -65.72 69.44 69.44">${Snail.svg({e:0,b:0,g:1,ph:0,mv:0,rot:0,sw:0,sniff:0})}</svg>`);
const lb=Snow.layer.back,lf=Snow.layer.front;Snow.layer.back=g=>{Fr.back(g);sprout(g);Ice.draw(g);Win.back(g);lb&&lb(g)};Snow.layer.front=g=>{lf&&lf(g);Win.front(g);Hw.front(g);Fr.front(g)};Snow.layer.land=p=>Ice.land(p)||Tc.land(p)||Fr.land(p)||Crow.land(p);Snow.layer.pre=Ice.pre;Snow.layer.post=Ice.post;Man.env=Ice;$('bd').innerHTML=Bee.defs();
// ---------- 台上的东西 ----------
// 季：ph calm 平常 / in 结霜 / bare 落叶 / snow 雪 / win 冬天 / out 开春 / done 过去了
let S={ph:'calm',t:0,c:0,fa:0,m:0,auto:0},veg=[],sn=null,spr=null;
const PX=100;function plant(o){const v={k:'cabbage',seed:3,t:1,b:0,wall:0,w:0,fa:0,...o};v.box=v.wall?{x:v.wall>0?-1:-130,y:-150,w:131,h:190}:v.b?{x:-125,y:-262,w:250,h:270}:{x:-105,y:-125,w:210,h:133};
 v.opt=()=>({t:v.t,kind:v.k,px:PX,seed:v.seed,b:v.b,w:v.w,boltH:2.2,frill:1.2,wall:v.wall,ns:v.b?0:1,rel:v.w>.45?1.01:0,fallen:v.fa});
 v.th=Fr.add({x:v.x,y:v.y??H,box:v.box,q:3,wall:v.wall,snow:!v.wall,mx:v.b?17:7,render:g=>{g.save();if(v.wall){g.beginPath();g.rect(v.box.x+(v.wall>0?1:0),v.box.y,v.box.w-1,v.box.h);g.clip()}Cabbage.drawPlant(g,v.opt());g.restore()}});veg.push(v);return v}
let bq=[];const upd=(v,now)=>{const k=Math.round(v.w*44)+'|'+Math.round(v.fa*9);if(v.kq===k)return;v.kq=k;if(now){Fr.bake(v.th);bq=bq.filter(z=>z!==v)}else if(!bq.includes(v))bq.push(v)};
const SPOT={a:.24,b:.42,c:.585,h:.76};
function scene(green=1){Man.clear();Snow.clear();Ice.clear();Win.clear();Fr.clear();Hw.clear();spr=null;sn=null;veg=[];bq=[];Snow.stop();const f=Snow.f;for(let i=0;i<f.columns;i++)f.depth[i]=f.packed[i]=f.firm[i]=f.bonded[i]=0;f.version++;Crow.start();
 plant({x:W*SPOT.a,b:1,seed:21});plant({x:W*SPOT.b,k:'lettuce',b:0,seed:5,t:.96});plant({x:W*SPOT.c,k:'lettuce',b:1,seed:22});plant({x:0,y:H*.47,wall:1,seed:8});
 Hw.init(W*SPOT.h,{size:.84});Man.plant={x:W*SPOT.a,own:1,all:veg.filter(v=>!v.wall).map(v=>v.x),wide:34};S={ph:'calm',t:0,c:0,fa:0,m:0,auto:0};if(!green){S.c=S.fa=1;for(const v of veg){v.w=.87;v.fa=1;upd(v,1);Fr.hang(v.th)}}}
// 直接到深冬
function deep(k=1,o={}){scene(0);Snow.lay(1);Fr.cold=1;for(const t of Fr.list)t.fr=1;S.ph='win';Hw.set(k);Hw.step(.001);const T1=Hw.n.t1;T1.k=1;Hw.n.frz=k<.97?1:0;Hw.n.dirty=1;Hw.n.hang=1;Hw.step(.001);for(const t of Fr.list){for(const i of t.ic)i.g=1;for(const c of t.caps)c.a=.95;t.fr=1}if(!o.bare)Snow.shell(W*.1,H-Snow.hAt(W*.1)-18,0,0);msg=''}
const need=()=>{if(S.ph!='win'&&S.ph!='snow')deep(.99)},regrow=()=>{for(const t of Fr.list){if(t.hive)continue;t.fr=max(t.fr,.95);for(const i of t.ic){i.g=max(i.g,.95);i.rest=0}for(const c of t.caps)c.a=max(c.a,.9)}};
// ---------- 蜗牛爬到底边缩好 ----------
const RC=26;function snailStart(){sn={s:0,e:1,ph:0,x1:W*.1,y0:H*.62}}
function snPos(){const s=sn.s,h=H-sn.y0-RC;if(s<h)return[0,sn.y0+s,90];const a=RC*PI/2;if(s<h+a){const u=(s-h)/RC;return[RC*(1-cos(u)),H-RC+RC*sin(u),90-u*180/PI]}return[RC+(s-h-a),H,0]}
// 开春：壳还完整，蜗牛就探出来
function wake(){const b=Win.shells().find(b=>Win.bare(b));if(sn||!b||b.x<44)return;const h=H-H*.62-RC;sn={wake:1,s:h+RC*PI/2+b.x-RC,e:0,ph:0,x1:b.x+34,y0:H*.62,t:0,r0:((b.angle*180/PI)%360+540)%360-180};Snow.w.balls.remove(b);msg='蜗牛探出头来'}
function snStep(d,pace){if(!sn)return;if(sn.wake&&sn.t<3){sn.t+=d;sn.e=ss(.8,2.8,sn.t);sn.mv=0;return}const v=min(24,4.2*pace),p=snPos();sn.mv=0;if(p[2]!==0||p[0]<sn.x1){sn.s+=v*d;sn.ph+=d*(v>8?4.6:3.4);sn.mv=1;return}if(sn.wake)return;sn.t=(sn.t||0)+d;sn.e=1-ss(.4,2,sn.t);if(sn.t>2.3){Snow.shell(p[0],H-Snow.hAt(p[0])-17.2,0,0);sn=null;msg='蜗牛缩进壳里，封好了口'}}
const snSvg=()=>{if(!sn)return'';const[x,y,a]=snPos();return`<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${a.toFixed(1)}) scale(.55)">${Snail.svg({e:+sn.e.toFixed(3),b:0,g:1,ph:+sn.ph.toFixed(3),mv:sn.mv,rot:sn.wake?+(sn.r0*(1-ss(0,.8,sn.t))).toFixed(1):0,sw:0,sniff:0})}</g>`};
// ---------- 开春后冒的那一棵 ----------
function sprout(g){if(!spr)return;g.save();g.translate(spr.x,H);Cabbage.drawPlant(g,{t:spr.t,kind:'cabbage',px:PX,seed:31,boltH:2.2,frill:1.2});g.restore()}
// ---------- 季节一步一步 ----------
const go=(ph,o)=>{S.ph=ph;S.t=0;Object.assign(S,o)};
function season(d,p){S.t+=d*p;const t=S.t;Fr.cold=ss(0,1,S.c);Fr.warm=S.ph=='out'?1:0;
 if(S.ph=='in'){S.c=cl(t/600);for(const v of veg){v.w=.87*ss(.12,.95,S.c-(v.x/W-.4)*.12);upd(v)}msg=`结霜，菜慢慢冻枯（第 ${min(10,Math.floor(t/60)+1)} 分钟）`;if(S.c>=1){for(const v of veg)v.w=.87,upd(v);S.auto?go('bare'):go('wait0')}}
 else if(S.ph=='bare'){const u=cl(t/110);S.fa=u;for(const v of veg){const o=v.fa;v.fa=u;upd(v);if(Math.floor(o*9)!==Math.floor(u*9)){const T1=v.th,L=T1.sc.led;for(let i=0;i<(v.b?2:1);i++){const l=L[Math.random()*L.length|0];if(l)Fr.leaf(v.x+l.x,T1.y+l.p[0],v.wall?.8:1)}}}msg='枯叶一片片落下来';if(u>=1){for(const v of veg)upd(v,1),Fr.hang(v.th);S.auto?go('snow'):go('wait1')}}
 else if(S.ph=='snow'){if(!S.on){S.on=1;Snow.conf({thick:2.5});Snow.start({kind:'all',size:.62,life:300/min(p,4)});Hw.stop()}Snow.ff=min(p,4);msg='第一场雪，整条底边一起下';if(t>330*p/min(p,4)){Snow.stop();Snow.ff=1;go('win')}}
 else if(S.ph=='win'){msg='深冬，霜和冰溜子慢慢长';if(S.auto&&t>330)spring()}
 else if(S.ph=='out'){if(t>230&&!S.wk){S.wk=1;wake()}S.c=max(0,1-t/300);const any=Fr.thaw(d*min(p,10)/10*(p>1?1:.12),t/260);msg=any?'雪一块一块化开，露出地面':'地上剩薄薄一层水';if(!any&&!spr&&t>240){const w=Fr.wet;let a=0;if(w)for(const v of w)a+=v;if(a<w.length*.35){spr={x:W*.5,t:.028}}}if(spr){spr.t=min(.2,spr.t+d*p/900);msg='水干了，种子发芽';if(spr.t>=.2){msg='冬天过去了';S.auto=0}}}
 if(bq.length){const v=bq.shift();Fr.bake(v.th);if(S.ph!='in')0}}
function winterIn(auto){scene(1);go('in',{auto});snailStart();Hw.start()}
function spring(){if(S.ph=='out')return;Snow.stop();go('out',{on:0,wk:0});Man.melt();Ice.thaw();Hw.gnaw();sn=null}
// ---------- 冰溜子砸到谁 ----------
Fr.hooks.said=t=>said3=t;let said3='';
// 让最粗的几根从某个 x 附近掉下来
function drop(v,x){const L=v.th.ic.filter(i=>i.g>.3&&(x==null||abs(v.x+i.x-x)<26)).sort((a,b)=>b.l-a.l);return L}
const under=v=>{const L=v.th.ic.filter(i=>v.th.y+i.y<H-64&&abs(i.x)>16).sort((a,b)=>b.l-a.l);return L[0]?v.x+L[0].x:v.x+40};
// ---------- 镜头 ----------
const fit=()=>{const r=$('bx').getBoundingClientRect();q=min(3,devicePixelRatio||1);for(const c of[cv,c2]){c.width=Math.round(r.width*q);c.height=Math.round(r.height*q)}Z=max(.62,min(1,r.width/900));const w=Math.round(r.width/Z),old=W;H=r.height/Z;if(abs(w-W)>1)W=w;Snow.init(W,H);Crow.size(W,H);if(!old)scene();else if(old!==W){const p=S.ph;p=='win'||p=='snow'?deep(.99):scene()}else{for(const v of veg)v.th.y=v.wall?H*.47:H}};
let fx=null;const view=d=>{const z=fol=='all'?1:fol=='hive'?min(2.7,W/210):fol=='wall'?2:min(1.75,W/260),vw=W/z,vh=H/z,f=fol=='hive'?W*SPOT.h:fol=='wall'?0:fol=='veg'?(fx??W*.33):W/2,tx=cl(f-vw/2,0,W-vw),ty=fol=='hive'?vh:fol=='wall'?min(H,H*.47+vh*.42):H,k=cam?1-Math.exp(-d*3.6):1;cam=cam||[z,tx,ty];cam=[cam[0]+(z-cam[0])*k,cam[1]+(tx-cam[1])*k,cam[2]+(ty-cam[2])*k];cam[1]=cl(cam[1],0,W-W/cam[0]);cam[2]=cl(cam[2],H/cam[0],H);Snow.view=[cam[1],cam[1]+W/cam[0]]};
/*FEET*/
const show=d=>{view(d);const k=q*Z*cam[0],w=cv.width,h=cv.height;for(const c of[g,h2]){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.setTransform(k,0,0,k,-cam[1]*k,h-cam[2]*k)}Snow.draw(g);
 const vb=`${cam[1].toFixed(2)} ${(cam[2]-H/cam[0]).toFixed(2)} ${(W/cam[0]).toFixed(2)} ${(H/cam[0]).toFixed(2)}`;$('sv').setAttribute('viewBox',vb);$('s0').setAttribute('viewBox',vb);Crow.draw();const f=Crow.svg();if(f[0]!==un)$('un').innerHTML=un=f[0];if(f[1]!==ov)$('ov').innerHTML=ov=f[1];const b1=Hw.svg();if(b1!==be)$('be').innerHTML=be=b1;const s1=snSvg();if(s1!==sv)$('sn').innerHTML=sv=s1;
 Ice.steam(h2);Win.fog(h2);if(!Crow.out)feet(h2);
 g.setTransform(q,0,0,q,0,0);const c=50*Z*cam[0],l=document.body.dataset.bg=='d';g.strokeStyle=g.fillStyle=l?'rgba(255,255,255,.7)':'rgba(30,40,50,.75)';g.lineWidth=1.5;g.beginPath();g.moveTo(16,14);g.lineTo(16,22);g.lineTo(16+c,22);g.lineTo(16+c,14);g.stroke();g.font='13px "PingFang SC","Noto Sans SC",sans-serif';g.fillText('1 厘米',16,40);
 const s=msg||{calm:'平常的日子，还没入冬',win:'深冬'}[S.ph]||'';if(s!==said)$('say').textContent=said=s;const s2='蜂巢：'+(Hw.said||'蜜蜂在忙')+(said3?'　冰溜子：'+said3:'');if(s2!==said2)$('st').textContent=said2=s2};
const at=e=>{const r=cv.getBoundingClientRect(),c=cam||[1,0,H],k=Z*c[0];return[(e.clientX-r.left)/k+c[1],c[2]-(r.bottom-e.clientY)/k]};
// 手指、鼠标离冰溜子十来个像素都算点中；点在壳上，壳一颤，离得最近的两三根也震下来
const tol=e=>(e.pointerType=='touch'?18:11)/(Z*(cam?cam[0]:1)),knock=(t,p)=>{Hw.poke();const L=t.ic.filter(i=>i.g>.1).sort((a,b)=>Math.hypot(t.x+a.x-p[0],a.y-p[1])-Math.hypot(t.x+b.x-p[0],b.y-p[1]));for(const i of L.slice(0,2+(rnd()<.5?1:0)))Fr.fall1(t,i)};
const hitT=p=>{const b=Snow.w.balls.under(p[0],p[1],3);if(b)return null;return Fr.pick(...p)};
cv.addEventListener('pointerdown',e=>{if(e.button)return;const p=at(e);t00=performance.now();scr=[e.clientX,e.clientY];who='';if(Crow.hit(...p)&&Crow.poke()){e.preventDefault();return}tapB=null;const b=Snow.w.balls.under(p[0],p[1],3);if(b&&b.core)tapB=[b,...p];if(!b&&!Man.can(...p)){const ic=Fr.pickIce(...p,tol(e));if(ic){ic.t.wob=.35;Fr.fall1(ic.t,ic.i,1);e.preventDefault();return}const t=hitT(p);if(t){t.hive?knock(t,p):Fr.shake(t);e.preventDefault();return}}Man.ptr=p;who=Man.down(...p)?'man':Snow.down(...p)?'snow':'';if(who){inp=e.pointerId;cv.setPointerCapture(inp);cv.style.cursor='grabbing';e.preventDefault()}});
addEventListener('pointermove',e=>{if(inp!=null&&e.pointerId!==inp)return;const on=e.target===cv||inp!=null;scr=on?[e.clientX,e.clientY]:null;if(!on){Man.ptr=null;return}const p=at(e);if(tapB&&Math.hypot(p[0]-tapB[1],p[1]-tapB[2])>5)tapB=null;Man.ptr=p;if(inp==null)cv.style.cursor=hitT(p)||Fr.pickIce(...p,tol(e))?'pointer':Man.can(...p)||Snow.can(...p)?'grab':'default'});document.addEventListener('pointerleave',()=>{if(inp==null){scr=null;Man.ptr=null}});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(e.pointerId!==inp)return;inp=null;const p=at(e);if(who=='man')Man.up();else Snow.up(...p);if(tapB&&performance.now()-t00<450&&t=='pointerup')Win.tap(tapB[0]);tapB=null;who='';if(e.pointerType=='touch'){scr=null;Man.ptr=null}});
// ---------- 按钮 ----------
const vw=(k,x)=>{fol=k;if(x!=null)fx=x;['all','veg','hive','wall'].forEach((n,i)=>$('v'+i).setAttribute('aria-pressed',n==k))};['all','veg','hive','wall'].forEach((n,i)=>$('v'+i).onclick=()=>vw(n));
$('all').onclick=()=>{vw('all');winterIn(1)};$('in').onclick=()=>winterIn(0);
$('leaf').onclick=()=>{if(S.ph=='calm'||S.ph=='in'||S.ph=='out'||S.fa>=1){const h=Hw.n&&Hw.n.st=='work';if(!h){scene(1);Hw.start()}for(const v of veg){v.w=.87;v.fa=0;upd(v,1)}S.c=1;for(const t of Fr.list)t.fr=max(t.fr,.9)}go('bare',{auto:0});if(sn){sn=null;Snow.shell(W*.1,H-18,0,0)}};
$('snow1').onclick=()=>{if(S.fa<1||S.ph=='out'||S.ph=='win'){const p=Hw.n&&Hw.n.st=='work'?Hw.rate():0;scene(0);S.c=1;Fr.cold=1;for(const t of Fr.list)t.fr=.95;Hw.start();const n=Hw.n;n.t=600*n.ex*(p||rnd(.4,.8));n.L.slice(0,n.L.length*n.t/600/n.ex|0).forEach(q=>q.k=1);n.dirty=1;Snow.shell(W*.1,H-18,0,0)}go('snow',{auto:0,on:0})};
$('out').onclick=()=>{if(S.ph!='win')deep(.99);if(Hw.n.st!='shut')Hw.set(.99);spring()};
$('full').onclick=()=>deep(.99);$('shake').onclick=()=>{need();if(!veg.some(v=>v.th.ic.some(i=>i.g>.4)))regrow();const L=veg.filter(v=>fol=='wall'?v.wall:!v.wall);for(const v of L)if(fol!='veg'||abs(v.x-(fx??v.x))<W*.3)Fr.shake(v.th)};
const aim=(f)=>{need();regrow();const v=veg[0],x=under(v);vw('veg',v.x+30);f(v,x)};let pend=null;
$('hcrow').onclick=()=>aim((v,x)=>{Crow.PL.at=x-4;Crow.doit('stand');pend={t:0,v,x,ok:()=>!Crow.out&&Crow.msg=='站着看看'&&abs(Crow.x-x)<20}});
$('hman').onclick=()=>aim((v,x)=>{Man.clear();Man.now(x+2);pend={t:0,v,x,ok:p=>p.t>1.2}});
$('hshell').onclick=()=>aim((v,x)=>{for(const b of Win.shells())Snow.w.balls.remove(b);Snow.shell(x,H-Snow.hAt(x)-18,0,0);pend={t:0,v,x,ok:p=>p.t>1}});
const aimed=d=>{if(!pend)return;pend.t+=d;if(pend.t>14){pend=null;return}if(!pend.ok(pend))return;const{v}=pend,X1=Man.m?Man.m.x:pend.x;v.th.wob=.6;for(const i of v.th.ic)if(abs(v.x+i.x-pend.x)<9&&i.g>.3){i.l=max(i.l,15);Fr.fall1(v.th,i)}pend=null};
$('seal').onclick=()=>{vw('hive');scene(1);S.c=.0;go('in',{auto:0});Hw.start();Hw.n.ex=.8;snailStart()};$('done').onclick=()=>{vw('hive');deep(1)};$('half').onclick=()=>{vw('hive');deep(.52)};
$('small').onclick=()=>{vw('hive');scene(1);Hw.init(W*SPOT.h,{size:.4});Fr.list=Fr.list.filter(t=>!t.hive||t===Hw.n.t1);Hw.start();go('in',{auto:0})};
$('tap').onclick=()=>{vw('hive');Hw.n&&knock(Hw.n.t1,[Hw.n.x,40])};$('knock').onclick=()=>{vw('hive');if(!Hw.n||Hw.n.st!='shut')deep(1);const t=Hw.n.t1,L=t.ic.filter(i=>i.g>.3).sort((a,b)=>b.l*b.g-a.l*a.g);if(!L.length){for(const i of t.ic){i.g=1;i.rest=0}return}t.wob=.35;Fr.fall1(t,L[0])};$('warm').onclick=()=>{if(!Hw.n||Hw.n.st!='shut')deep(1);const x=W*.68;if(!Ice.at(x)&&!Ice.list.some(p=>p.kind=='spring'))Ice.clear(),Ice.add('spring',x,{st:'mist'});vw('all');Hw.trip(()=>[x,H-44])};$('gnaw').onclick=()=>{if(!Hw.n||Hw.n.st!='shut')deep(1);vw('hive');Hw.gnaw()};
const pp=()=>$('play').textContent=run?'暂停':'播放';$('play').onclick=()=>{run=!run;pp()};const tg=(id,f)=>$(id).onclick=()=>{const v=$(id).getAttribute('aria-pressed')!='true';$(id).setAttribute('aria-pressed',v);f(v)};tg('slow',v=>sp=v?.25:1);tg('fast',v=>fast=v?10:1);
['d','l','p'].forEach((k,i)=>$('bg'+i).onclick=()=>{document.body.dataset.bg=k;for(let j=0;j<3;j++)$('bg'+j).setAttribute('aria-pressed',j==i)});
const R=[...document.querySelectorAll('[data-p]')],lab=()=>{for(const r of R)$('o_'+r.dataset.p).textContent=(U[r.dataset.p]||X)(+r.value)},push=()=>{lab();const o={};for(const r of R){const k=r.dataset.p,v=o[k]=+r.value;if(k in Fr.K)Fr.K[k]=v;else Hw.K[k]=v}for(const t of Fr.list){t.lv=-1;if(t.ic.length)Fr.hang(t)}Hw.redo();try{localStorage.setItem('frost1',JSON.stringify(o))}catch{}};
$('sl').addEventListener('input',push);$('reset').onclick=()=>{for(const r of R)r.value=DEF[r.dataset.p];push()};
$('copy').onclick=async()=>{const t=[...document.querySelectorAll('#sl h2')].map(h=>h.textContent+'：'+[...h.nextElementSibling.querySelectorAll('label')].map(l=>l.firstChild.textContent+' '+l.children[0].textContent).join('，')).join('\n');let ok=1;try{await navigator.clipboard.writeText('菜和蜂巢\n'+t)}catch{ok=0}$('copy').textContent=ok?'复制好了':'没复制成，手动抄一下吧';setTimeout(()=>$('copy').textContent='复制这组数',1600)};
try{const o=JSON.parse(localStorage.getItem('frost1')||'null');if(o)for(const r of R)if(isFinite(o[r.dataset.p]))r.value=o[r.dataset.p]}catch{}
const tick=d=>{if(scr){const p=at({clientX:scr[0],clientY:scr[1]});Man.ptr=p;if(inp!=null)who=='man'?Man.move(...p):tapB?0:Snow.move(...p)}season(d,fast);aimed(d);snStep(d,fast);Hw.step(d,fast);Fr.step(d,fast);Ice.step(d,1);Snow.step(d);Win.step(d,fast);Man.step(d);Crow.step(d,fast)};
let t0=0;const loop=n=>{const d=min(.05,max(0,(n-t0)/1000));t0=n;if(run)tick(d*sp);show(d);requestAnimationFrame(loop)};
Crow.auto=0;Crow.init($('a1'));fit();push();deep(.99);if(matchMedia('(prefers-reduced-motion:reduce)').matches){run=false;pp()}addEventListener('resize',fit);
window.__t={stop(){run=false},step(n,d=1/60){for(let i=0;i<n;i++)tick(d);show(9)},tick,show(){show(9)},W:()=>W,H:()=>H,cam:()=>cam,S:()=>S,veg:()=>veg};requestAnimationFrame(loop)}
