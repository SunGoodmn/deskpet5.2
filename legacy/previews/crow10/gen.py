A=lambda f:open(f).read()
h=A('../crow9/gen.py')
g=h[h.index("page='''")+8:h.index("esc=lambda")].rstrip().rstrip("'")
g=g.replace("'''+css.replace(","@@CSS@@",1) if False else g
c0=A('../rain4/gen.py');css=c0[c0.index('<style>')+7:c0.index('</style>')].replace('clamp(280px,52vh,480px)','clamp(320px,56vh,520px)')
page='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>乌鸦吃青蛙</title>
<meta name="claude:search" content="桌宠 DeskPet 乌鸦吃小树蛙的动画预览：一口闷、叼着四处看再吃、扑空。">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>'''+css+'''</style></head><body data-bg="d"><div id="bx" role="img" aria-label="乌鸦在桌面底边抓小树蛙"><svg id="sv"><g id="w"><g id="cu"></g><g id="fr"></g><g id="a1"></g><g id="fx"></g></g></svg></div>
<main><h1>乌鸦吃青蛙</h1><p id="say" role="status"></p>
<div class="g" id="kd"><button data-k="gulp" aria-pressed="true">一口闷</button><button data-k="hold" aria-pressed="false">叼着看看再吃</button><button data-k="miss" aria-pressed="false">扑空</button></div>
<div class="g"><button id="play">暂停</button><button id="slow" aria-pressed="false">慢放</button><button id="again">重新来</button><button id="near" aria-pressed="true">拉近看</button><button id="bg" aria-pressed="false">浅色桌面</button></div></main>
<script>__VIEW__</script><script>__SIM__</script><script>__SN__</script><script>__BE__</script><script>__FR__</script><script>__ST__</script><script>__AC__</script><script>{
const $=i=>document.getElementById(i),w=window.__w,DG=180/Math.PI,FG=w.Worm.FG;let WW=0,H=400,Z=1,run=!matchMedia('(prefers-reduced-motion:reduce)').matches,near=true,sp=1,kind='gulp',cam=null,t=0,ph=0,done=0,gone=0,sw=0,swv=0,lx=0,th0=0,T=0,seen=0;
Fg.Veg.pick=()=>null;
const hush=()=>{const C=w.C;w.idle=0;C.poopAt=C.meetAt=C.fun=1e9;C.feT=180;C.stay=3000;C.rest=0;C.preenSoon=0;C.big=ph==1?-1e9:1e9};
const start=()=>{t=0;ph=0;done=0;gone=0;seen=0;sw=swv=0;cam=null;const S={x:0,y:0,width:WW,height:H};w.screens([{id:1,b:S,x0:0,x1:WW,y0:0,y1:H,top:0,fl:H,cm:50,primary:true}]);w.OC.set({wP:14,wT:0,wB:26,wO:26,wS:34,pj:0,pc:0,pt:15,pb:50,pm:85,wk:3,ch:70});Object.assign(w.E,{veg:0,snail:0,crow:1,pool:0,sun:0,worm:0,bee:0});w.reset('none');w.Nt.hr=11;w.arrive(0,WW*.3);w.C.alone=1e9;for(let i=0;i<900&&!(i>150&&w.free1());i++){hush();w.tick(.02)}
 const x=X(),s=x<WW*.5?1:-1;Fg.init(WW,H);Fg.reset(Math.max(50,Math.min(WW-50,x+s*Math.min(230,WW*.42))));Fg.set('sit');Fg.face(kind=='miss'||Math.random()<.5?s:-s)};
const X=()=>{const s=w.get().snapG;return s?(s.p?s.p[0]:s.x):WW/2};
const step=d=>{const n=Math.ceil(d/.017);for(let i=0;i<n;i++){const e=d/n;t+=e;T+=e;hush();const C=w.C,m=w.get().msg;
 if(!ph&&t>1.2&&w.free1()){ph=1;C.fk=kind;const x0=Fg.X+Fg.fl*(facIn()?20:2)*.337;C.fx=()=>x0;C.fq='frog'}
 if(C.act=='frog'){ph=2;const near=Math.abs(X()-Fg.X)<105;if(near&&!seen){seen=1;inn=facIn();Fg.stare()}if(kind=='miss'&&seen==1&&m=='盯住青蛙'){seen=2;Fg.jumpNow(300)}}
 w.tick(e);if(FG.st==0||kind=='miss')Fg.step(e);
 if(FG.st==1){const v=(FG.a[0]-lx)/e;swv+=(-(sw)*70-swv*5-(Math.abs(v)<900?v*.09:0))*e;sw+=swv*e;sw=Math.max(-1.6,Math.min(1.6,sw))}lx=FG.a[0];
 if(FG.st==3)gone=1;if(ph==2&&!C.act)done+=e;if(done>2.4||t>40)return start()}};
const fit=()=>{const r=$('bx').getBoundingClientRect();Z=Math.min(1,Math.max(.6,r.width/900));const v=r.width/Z;H=Math.round(r.height/Z);if(Math.abs(v-WW)>2){WW=Math.max(420,Math.round(v));Z=r.width/WW;H=Math.round(r.height/Z);start()}};
const facIn=()=>(Fg.X-X())*Fg.fl<0,AT=()=>inn?[20,-57]:[2,-53];let inn=false;const nrm=a=>((a+540)%360+360)%360-180;
const frog=()=>{if(gone||FG.st==3)return'';if(FG.st==0||kind=='miss')return`<g transform="translate(0 ${H})">${Fg.svg()}</g>`;const f=Fg.fl;
 if(FG.st==1){th0=sw*16+f*4;return Fg.heldSvg({x:FG.a[0],y:FG.a[1],th:th0,fl:f,cr:FG.cr,T,sw,at:AT(),low:Math.max(0,Math.min(1,1-(H-19-FG.a[1])/22)),lk:[Math.sin(T*3)*1.2,.4]})}
 // 往里滑：身子转到顺着嘴，头朝里或屁股朝里看它原来朝哪边
 const ix=FG.b[0]-FG.a[0],iy=FG.b[1]-FG.a[1],L=Math.hypot(ix,iy)||1,ux=ix/L,uy=iy/L,phi=Math.atan2(iy,ix)*DG,ax=f>0?-21:180+21,head=Math.cos((th0+ax-phi)/DG)>=0,want=phi+(head?0:180)-ax,v=FG.v,a=Math.min(1,v/.3),e=a*a*(3-2*a),th=th0+nrm(want-th0)*e,s=-15*(1-0)+v*(L+42),A0=AT(),at=[A0[0]+(8-A0[0])*e,A0[1]+(-34-A0[1])*e],lift=9*Math.sin(Math.PI*Math.min(1,v*2.4))*(v<.42?1:0),px=FG.a[0]+ux*s*e,py=FG.a[1]+uy*s*e-lift,B=FG.b,q=(k,o)=>`${B[0]-uy*k-ux*o},${B[1]+ux*k-uy*o}`;
 return`<clipPath id="bk"><polygon points="${q(-200,0)} ${q(200,0)} ${q(200,400)} ${q(-200,400)}"/></clipPath><g clip-path="url(#bk)">${Fg.heldSvg({x:px,y:py,th,fl:f,cr:0,slim:e,T,sw:0,at,bl:head?1:0})}</g>`};
const ct={};const put=(k,v)=>{if(v!=null&&ct[k]!==v){ct[k]=v;$(k).innerHTML=v}};
const show=d=>{const x=X(),fx=gone||FG.st?x+20:(x+Fg.X)/2,z=near?Math.max(1.3,Math.min(2.9,WW/290)):1,vw=WW/z,k=cam?1-Math.exp(-d*3):1,V=[z,Math.max(0,Math.min(WW-vw,fx-vw/2))];cam=cam||V;cam=cam.map((c,i)=>c+(V[i]-c)*k);const f=Z*cam[0];$('w').setAttribute('transform',`translate(${-cam[1]*f} ${-(H-H/cam[0])*f}) scale(${f})`);
 const fr=w.frame()[1]||{};for(const i of['fx','cu'])put(i,fr[i]);$('fr').innerHTML=frog();if('cr'in fr){const el=$('a1');el.style.display=fr.cr?'':'none';if(fr.cr)window.crowDraw(el,fr.cr)}
 const C=w.C,m=C.act=='frog'?(/走路|^$/.test(w.get().msg)?'乌鸦盯上了青蛙，走过去':w.get().msg):done?(kind=='miss'?'没抓着，接着溜达':'吃完了，接着溜达'):'青蛙还没发现';if($('say').textContent!==m)$('say').textContent=m};
$('kd').onclick=e=>{const x=e.target.closest('button');if(!x)return;kind=x.dataset.k;for(const y of $('kd').children)y.setAttribute('aria-pressed',y==x);start();run=true;pp()};
const pp=()=>$('play').textContent=run?'暂停':'播放';$('play').onclick=()=>{run=!run;pp()};pp();const tg=(id,f)=>$(id).onclick=()=>{const v=$(id).getAttribute('aria-pressed')!='true';$(id).setAttribute('aria-pressed',v);f(v);show(.1)};tg('slow',v=>sp=v?.3:1);tg('near',v=>near=v);tg('bg',v=>document.body.dataset.bg=v?'l':'d');$('again').onclick=()=>{start();run=true;pp()};
let last=0;const loop=n=>{const d=Math.min(.05,(n-last)/1000);last=n;if(run){step(d*sp);show(d)}requestAnimationFrame(loop)};fit();addEventListener('resize',fit);show(1);requestAnimationFrame(loop);
window.__c=k=>{run=false;kind=k;start();show(1)};window.__a=n=>{for(let i=0;i<Math.round(n/.01);i++)step(.01);cam=null;show(1);return[+t.toFixed(2),w.C.act,w.get().msg,FG.st,+FG.v.toFixed(2)]};window.__f=()=>[FG.st,$('fr').innerHTML.length,/NaN|undef/.test($('fr').innerHTML)];
}</script></body></html>'''
esc=lambda s:s.replace('</script','<\\/script')
for k,f in(('VIEW','crowview.js'),('SIM','sim.js'),('SN','../rain4/snail.js'),('BE','../../src/parts/bee.js'),('FR','frog.js'),('ST','stage.js'),('AC','act.js')):page=page.replace(f'__{k}__',esc(A(f)))
open('index.html','w').write(page)
