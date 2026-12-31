const DEF={sz:.55,jump:45,up:50,carry:22,brk:40,eat:30,wall:45,back:45,small:15,hit:100,wait:12,gw:30,joy:100,neck:64,speed:1,zoom:1.6},Q={...DEF},pc=v=>v+'%';
const SD=[['jump','使劲啄（一定碎）的几率',0,100,5,pc],['up','使劲啄时，小飞上壳的几率',0,100,5,pc],['carry','叼起来扔的几率',0,100,2,pc],['brk','站旁边啄，能碎的几率',0,100,5,pc],['eat','站旁边啄碎了，会吃的几率',0,100,5,pc],['wall','扔出去，撞碎的几率',0,100,5,pc],['back','撞碎了，飞回来吃的几率',0,100,5,pc],['small','刷出小蜗牛的几率',0,100,5,pc],['hit','啄得多大力',50,160,5,pc],['wait','扔完多久才敢出来',4,30,1,v=>v+' 秒'],['sz','蜗牛大小',.35,.7,.01,v=>v.toFixed(2)],['speed','播放速度',.2,3,.1,v=>'× '+v.toFixed(1)],['zoom','画面放大',1,2.6,.1,v=>v.toFixed(1)+' 倍']];
try{const o=JSON.parse(localStorage.getItem('meet2')||'{}');for(const k in DEF)if(typeof o[k]===typeof DEF[k]&&k!=='speed')Q[k]=o[k]}catch{}
const save=()=>{try{localStorage.setItem('meet2',JSON.stringify(Q))}catch{}};
q('sl').innerHTML=SD.map(d=>`<label for="${d[0]}"><span>${d[1]}</span><output id="${d[0]}o"></output><input id="${d[0]}" type="range" min="${d[2]}" max="${d[3]}" step="${d[4]}"></label>`).join('');
const sync=()=>{for(const d of SD){q(d[0]).value=Q[d[0]];q(d[0]+'o').textContent=d[5](Q[d[0]])}};for(const d of SD)q(d[0]).oninput=e=>{Q[d[0]]=+e.target.value;if(d[0]=='zoom')fit();sync();save()};sync();
let snap=null,ww=400,hh=180,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,msg='',seq=[],scene='',ending='';
const WL=8;                                                     // 两边墙多厚
function fit(){const r=q('sv').getBoundingClientRect(),g0=GY,z=Math.min(Q.zoom,r.width/330);ww=r.width/z;hh=r.height/z;GY=hh-14;q('sv').setAttribute('viewBox',`0 0 ${ww} ${hh}`);q('fl').setAttribute('d',`M0 0H${WL}V${GY}H${ww-WL}V0H${ww}V${hh}H0Z`);me.y+=GY-g0;sn.y+=GY-g0;if(snap)snap.p[1]+=GY-g0}
const BK=[64,14],rot2=(v,a)=>[v[0]*cos(a)-v[1]*sin(a),v[0]*sin(a)+v[1]*cos(a)],L2W=(s,l)=>[s.p[0]+S*s.sx*(l[0]-6.5),s.p[1]+S*(l[1]-s.gl)];
const inBeak=(s,t)=>{const y=(s.ps||0)/DEG,v=rot2([mix(14,63,t)*cos(y),mix(7,14.5,t)],(s.R||0)/DEG);return L2W(s,[s.hc[0]+v[0],s.hc[1]+v[1]])};
const UP={P:-2.5,x:36,y:-110,R:0};let cur={...UP};
const J0=()=>Q.joy/100,lxOf=(x,mx=me.x,f=face)=>(x-mx)/(S*f)+6.5,maxX=()=>43+Math.sqrt((Q.neck+62)**2-78*78)*.95,MINX=16;
function body(s,c){const v=rot2([13,-48],c.P/DEG),nb=[5+v[0],-36+v[1]],d=[c.x-nb[0],c.y-nb[1]],l=Math.hypot(...d)||1,m=Math.min(l,Q.neck+4);s.hip=1;s.th=c.P;s.hc=[nb[0]+d[0]/l*m,nb[1]+d[1]/l*m];s.R=c.R;s.tail=-3+.45*Math.max(0,c.P);cur={P:c.P,x:s.hc[0],y:s.hc[1],R:c.R};return s}
// 嘴尖要到 lx：身子弯多少、嘴朝哪边，挑最省力的
function reach(lx,y=H-3,jit=0,RP=null){const f=(lx-MINX)/(maxX()-MINX),pp=9+25*cl(f),rp=(RP??mix(104,34,cl(f)))+jit;let b=1e9,o=null;for(let P=2;P<=40;P+=2){const v=rot2([13,-48],P/DEG),nb=[5+v[0],-36+v[1]];for(let R=10;R<=122;R+=3){const t=rot2(BK,R/DEG),x=lx-t[0],yy=y-t[1],m=Math.hypot(x-nb[0],yy-nb[1]);const c=(m>Q.neck?(m-Q.neck)*9:0)+(m<27?(27-m)*3:0)+(m-42)**2*.012+(P-pp)**2*.03+(R-rp)**2*.012+(yy>-15?(yy+15)*5:0)+(x<nb[0]-12?(nb[0]-12-x)*1.2:0);if(c<b){b=c;o={P,x,y:yy,R}}}}return o}
const lerp=(a,b,k,kb=k)=>({P:mix(a.P,b.P,kb),x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),R:mix(a.R,b.R,k)});
const J=(dur,f,end)=>({dur,step(t,dt){const s=stand();s.sx=face;s.p=[me.x,me.y];return f(Math.min(1,t/dur),t,s,dt)||s},end});
const wag=(s,k=1)=>{s.tail+=5*k*J0()*sin(T/48);s.ts+=5*k*J0()};

function wfoot(p){const A=22;p-=Math.floor(p);if(p<.6)return[A-2*A*p/.6,0,0];const u=(p-.6)/.4;return[-A+2*A*ease(u),-15*sin(PI*u),u<.6?42*sin(PI*u/.6):-12*sin(PI*(u-.6)/.4)]}
const walk=x1=>{const x0=me.x,D0=Math.abs(x1-x0)/S,dir=x1>=x0?1:-1,v=90,r=Math.min(.28,D0/v),dur=D0/v+r;return J(dur,(u,t,s)=>{msg=wm;const d=t<r?v*t*t/2/r:t<dur-r?v*(t-r/2):D0-v*(dur-t)*(dur-t)/2/r,ph=d/(44/.6),m=Math.min(ease(t/r),ease((dur-t)/r),1);body(s,UP);s.p=[x0+dir*S*d,GY];s.gl=H+2.2*m*cos(ph*4*PI+.6);s.th+=1.6*m*sin(ph*2*PI);s.tail+=2.5*m*sin(ph*4*PI);s.ey=.6;s.feet=[0,1].map(i=>{const f=wfoot((dir===face?1:-1)*ph+i*.5);return[mix(BX[i],f[0]+(i?8:-1),m),s.gl+f[1]*m,f[2]*m]})},()=>{me.x=x1})};

const flip=d=>{const f0=face;return J(.3,(u,t,s)=>{msg='倒两脚转个身';const c=cos(PI*u),a=4*u*(1-u);s.sx=(u<.5?f0:d)*Math.max(.1,Math.abs(c));s.p=[me.x,me.y];body(s,UP);s.feet=BX.map((b,i)=>{const e=i?cl(u/.6):cl((u-.4)/.6);return[b,H-9*sin(PI*e),10*sin(PI*e)]})},()=>{face=d})};
function flutterTo(x1,y1,tx){const y0=me.y;const x0=me.x,D=Math.abs(x1-x0),dir=x1>=x0?1:-1,h=mix(20,40,cl(D/170)),TA=.36+D/300,n0=Math.max(2,Math.round(TA*4.6)),t0=.13,t2=.24;return J(t0+TA+t2,(u,t,s)=>{msg=tx;
 if(t<t0){const v=ease(t/t0);body(s,{P:mix(-2.5,12,v),x:36+2*v,y:-110+10*v,R:4*v});s.gl=H-15*v;s.feet=BX.map(b=>[b,s.gl,0]);s.F=1-.6*v;s.w=.93;s.an=40;setWing(1);return}
 t-=t0;if(t<TA){const v=t/TA,a=1-Math.pow(Math.abs(2*v-1),2.2),x=mix(x0,x1,mix(v,ease(v),.35)),w=.93+v*n0,b=sin(2*PI*(w-.3)),e=ease(v/.18),z=ease((v-.72)/.28);body(s,{P:mix(12,mix(2,-17,z),e),x:mix(38,44,e)-5*z,y:mix(-100,-105,e)-6*z,R:mix(4,-6,e)+8*z});s.p=[x,mix(y0,y1,ease(v))-h*a-2.2*b*a];s.gl=H;s.F=.4*(1-ease(v/.12));s.w=w;s.an=mix(40,mix(28,54,z),e);setWing(mix(1.05,.95,z));s.ts=mix(26,80,z);s.tail+=12*z;s.off=1;s.hp=mix(.8,.3,z);const k=ease(v/.25)*(1-z);s.feet=BX.map((f,i)=>[mix(f+8*z,-22+i*10,k),mix(H,-14,k),mix(-10*z,55,k)]);s.ex=.9;s.ey=.6;return}
 t-=TA;const v=t/t2,q1=sin(PI*cl(v*1.3))*(1-v*.4);body(s,{P:mix(-17,-2.5,ease(v*2.2))+11*q1,x:mix(39,36,v),y:-110+7*q1,R:2*(1-v)});s.p=[x1,y1];s.gl=H-10*q1;s.feet=BX.map(b=>[b,s.gl,0]);s.F=cl(v*1.25);s.w=.93;s.an=mix(54,38,v);s.ts=mix(80,14,ease(v));setWing(1)},()=>{me.x=x1;me.y=y1;cur={...UP}})}

var wm='溜达';
// ---------- 蜗牛 ----------
const RR=31;var sn={x:300,y:0,k:.55,fl:-1,e:1,b:0,g:1,ph:0,mv:0,st:'gone',t:0,rot:0,cr:0,shake:0,sq:0,sv:0,tp:null,tl:0,big:0,lk:0,vx:0,vy:0,ws:8,naked:0,hold:null,e0:1,om:0};
let shards=[],dust=[];
const R1=()=>RR*sn.k,to=(st,o={})=>{sn.st=st;sn.t=0;Object.assign(sn,o)},cenS=()=>[sn.x,sn.y-R1()],tailS=()=>[sn.x-sn.fl*sn.k*58,sn.y-sn.k*4];
const puff=(x,y,n0,v=70)=>{for(let i=0;i<n0;i++)dust.push({x,y,vx:rnd(-v,v),vy:rnd(-v*1.2,-10),t:0})};
function smash(){const[x,y]=cenS(),k=sn.k;for(let i=0;i<10;i++){const a=rnd(0,2*PI),r=rnd(4,20)*k;shards.push({x:x+cos(a)*r,y:y+sin(a)*r,vx:cos(a)*rnd(40,190),vy:-rnd(60,300),a:rnd(0,360),w:rnd(-600,600),t:0,s:rnd(.6,1.3)*k,k:i%3})}puff(x,y,8,110);
 const air=sn.y<GY-2;sn.g=0;sn.naked=1;sn.e=1;sn.b=1;sn.cr=0;sn.rot=0;sn.tl=0;sn.tp=null;if(air)to('bfall',{vy:0,vx:0});else to('ball',{sv:-5})}
function stepS(d){const s=sn;s.t+=d;s.ph+=d*1.4;let mv=0;s.sv+=(-s.sq*420-s.sv*13)*d;s.sq=Math.max(-.4,Math.min(.4,s.sq+s.sv*d));s.shake*=Math.exp(-d*14);
 if(s.naked&&s.st!='ball'&&s.st!='held'&&s.g<1){s.g=Math.min(1,s.g+d/Q.gw);if(s.g>=1)s.naked=0}
 if(s.st=='crawl'){s.e=1;mv=1;s.ph+=d*2.2;const v=20*Math.max(0,1+.8*sin(s.ph));if(!s.stay)s.x+=s.fl*v*d*(s.k/.55);else mv=.15;if(s.x<60&&s.fl<0||s.x>ww-60&&s.fl>0)s.fl*=-1}
 else if(s.st=='grab'){s.e=1}
 else if(s.st=='retract'){s.e=s.e0*(1-ease(s.t/.4));if(s.tp){const q=Math.exp(-d*16);s.tp=[s.tp[0]*q,s.tp[1]*q]}if(s.t>=.4){s.e=0;s.tp=null;to('shell',{sv:-3})}}
 else if(s.st=='shell'){s.e=0;s.rot+=(0-s.rot)*(s.settle?1-Math.exp(-d*5):0);if(s.pin)s.t=0;const l=s.ws-s.t;if(l<1.2&&s.t>1)s.shake=.9*sin(s.t*30);if(l<=0)to('emerge')}
 else if(s.st=='emerge'){const u=s.t/1.8;s.rot*=.9;s.e=cl(u*1.02-.06*sin(PI*Math.min(1,u*2)));s.cr*=.995;if(u>=1){s.e=1;s.stay=0;to('crawl')}}
 else if(s.st=='air'){s.tl=Math.max(0,s.tl-d*210);s.vy+=900*d;s.x+=s.vx*d;s.y+=s.vy*d;s.rot+=s.om*d;const r=R1();for(const w of[-1,1]){const W=w<0?WL+r:ww-WL-r;if((s.x-W)*w>0){s.x=W;puff(s.x+w*r,s.y-r,5);if(s.willBreak){s.willBreak=0;smash();s.vx=-w*30;return}s.vx*=-.6;s.om*=-.6;s.bounced=1}}
  if(s.y>=GY){s.y=GY;if(s.willBreak){s.willBreak=0;smash();return}s.vy*=-.35;s.vx*=.94;puff(s.x,GY,3,40);s.om=s.vx/r*DEG;if(Math.abs(s.vy)<50){s.vy=0;to('roll')}}}
 else if(s.st=='roll'){s.tl=0;const r=R1();s.y=GY;s.vx*=Math.exp(-d*1.5);s.x+=s.vx*d;s.rot+=s.vx*d/r*DEG;if(s.x<WL+r){s.x=WL+r;s.vx=Math.abs(s.vx)*.6}if(s.x>ww-WL-r){s.x=ww-WL-r;s.vx=-Math.abs(s.vx)*.6}if(Math.abs(s.vx)<4){s.rot=((s.rot+180)%360+360)%360-180;to('shell',{ws:Q.wait,settle:0,wait:1})}}
 else if(s.st=='bfall'){s.vy+=900*d;s.x+=s.vx*d;s.y+=s.vy*d;if(s.y>=GY){s.y=GY;to('ball',{sv:-6});puff(s.x,GY,3,30)}}
 else if(s.st=='ball'){s.b=1;s.shake=s.t<3?.8*sin(T/22):0;if(s.pin)s.t=Math.min(s.t,2.9);if(s.t>=8)to('uncurl')}
 else if(s.st=='uncurl'){s.b=1-ease(s.t/1.3);if(s.t>=1.3){s.b=0;s.stay=0;to('crawl')}}
 s.mv+=(mv-s.mv)*Math.min(1,d*6);
 for(const p of shards){p.t+=d;p.vy+=900*d;p.x+=p.vx*d;p.y+=p.vy*d;p.a+=p.w*d;if(p.x<WL+3||p.x>ww-WL-3){p.x=Math.max(WL+3,Math.min(ww-WL-3,p.x));p.vx*=-.4}if(p.y>GY-2){p.y=GY-2;p.vy*=-.3;p.vx*=.6;p.w*=.5}}shards=shards.filter(p=>p.t<4);
 for(const c of dust){c.t+=d;c.vy+=300*d;c.x+=c.vx*d;c.y=Math.min(GY,c.y+c.vy*d)}dust=dust.filter(c=>c.t<.5)}
// ---------- 乌鸦的动作 ----------
const LY=y=>H+(y-me.y)/S,lookK=(s,y)=>{s.ps=55*y};
const rise=(txt,D=.2)=>{const a={...cur};return J(D,(u,t,s)=>{msg=txt;body(s,lerp(a,UP,ease(u)));s.ex=.8;s.ey=.5})};
const wait=(D,txt,f)=>J(D,(u,t,s)=>{msg=txt;body(s,UP);f&&f(s,u,t)});
// 头慢慢伸过去，斜着一口咬住蜗牛的尾巴
const lunge=()=>{const h=tailS(),d=reach(lxOf(h[0]),LY(h[1]),0,46),a={...cur};return J(.62,(u,t,s)=>{msg='头往前伸，凑近尾巴';sn.stay=1;const k=u<.72?.72*ease(u/.72):.72+.28*Math.pow((u-.72)/.28,2);body(s,lerp(a,d,k,ease(u)));s.k=.42*ease((u-.5)/.3);s.ex=.9;s.ey=.7;s.tail+=4*u},()=>{to('grab')})};
const tipM=s=>{const p=inBeak(s,.93),t=tailS();sn.tp=[(p[0]-t[0])/(sn.k*sn.fl),(p[1]-t[1])/sn.k]};
const tug=()=>{const a={...cur},b={P:a.P-10,x:a.x-20,y:a.y-10,R:a.R-12},x0=sn.x;return J(.5,(u,t,s)=>{msg='咬住尾巴，往后拉';const k=ease(u*1.15);body(s,lerp(a,b,k));s.k=.42*(1-ease(u/.12))+.1;s.ex=.8;s.ey=.5;s.bw=2;s.tail+=6*k;sn.x=x0-face*S*5*k;tipM(s)},()=>{to('retract',{e0:1,sv:-4,ws:8,pin:1,settle:1})})};
// 吓得往后退两步：前后脚交替，不并脚
const inW=x=>Math.max(24,Math.min(ww-24,x));
function backSteps(n0=2){const x0=me.x,a={...cur},tj=.25,dd=15;return J(tj*n0+.12,(u,t,s)=>{msg='赶紧松口，吓得往后退两步';for(let i=0;i<n0;i++){if(t<tj){const v=t/tj,h=4*v*(1-v),z=i?1:ease(t/.12);body(s,lerp(a,{P:-9+4*v,x:31,y:-113,R:-5},z));s.p=[inW(x0-face*dd*(i+v)),me.y-3*h];s.feet=BX.map((b,j)=>{const e=(j^i&1)?cl(v/.62):cl((v-.38)/.62);return[b+15*(1-e)*(i||j?1:.4)-7+(j?3:0),H-14*sin(PI*e)+3*h,-14*sin(PI*e)]});s.k=.45*(1-(i+v)/n0);s.tail=-10-6*h;s.F=1-.36*h*(i?.4:1);s.w=.93;s.an=40;setWing(1);s.ex=1;s.ey=.3;return}t-=tj}
 body(s,UP);s.p=[inW(x0-face*dd*n0),me.y];const v=ease(t/.12);s.feet=BX.map((b,j)=>[b-(1-v)*(j?4:7),H,0]);s.ex=1},()=>{me.x=inW(x0-face*dd*n0);cur={...UP}})}
// 小心谨慎：压低身子，飞快地左瞄右瞄，提防别人偷袭
const wary=(txt='先左右看看，提防有人偷袭',D=1.35)=>{const a={...cur},g=Math.random()<.5?1:-1,K=[[0,0],[.12,-1],[.4,-1],[.47,1],[.76,1],[.83,-.35],[.93,-.35],[1,0]];return J(D,(u,t,s)=>{msg=txt;const z=ease(u/.16)*(1-ease((u-.9)/.1));body(s,lerp(lerp(a,UP,ease(u/.16)),{P:5,x:39,y:-101,R:3},z));let y=0;for(let i=1;i<K.length;i++)if(u<=K[i][0]){const w=ease((u-K[i-1][0])/(K[i][0]-K[i-1][0]));y=mix(K[i-1][1],K[i][1],w);break}s.ps=78*y*g;s.gl=H-5*z;s.feet=BX.map(b=>[b,s.gl,0]);s.ex=.5;s.bw=1.5})};
const peer=()=>{const g=Math.random()<.5?1:-1;return J(1,(u,t,s)=>{msg='蜗牛缩进壳里了，它歪头瞅瞅';const z=sin(PI*cl(u*1.05));body(s,{P:-2.5+4*z,x:36+4*z,y:-110+3*z,R:8*z});s.ro=(u<.5?18:-14)*g*Math.abs(sin(PI*2*u));s.ex=.9;s.ey=.6})};
// 跳到某处（跳上壳、跳下来）
function leap(x1,y1,h,txt,D=.4){const x0=me.x,y0=me.y,a={...cur};return J(.13+D+.13,(u,t,s)=>{msg=txt;if(t<.13){const v=ease(t/.13);body(s,lerp(a,{P:11,x:38,y:-101,R:4},v));s.gl=H-13*v;s.feet=BX.map(b=>[b,s.gl,0]);s.ex=.9;s.ey=-.2;return}t-=.13;if(t<D){const v=t/D,m=4*v*(1-v);body(s,{P:mix(mix(11,-13,ease(v*3)),4,ease(v*1.6-.6)),x:38,y:-109-3*m,R:-6*m+6*v});s.p=[mix(x0,x1,v),mix(y0,y1,v)-h*m];s.F=1-.8*ease(v*5)*(1-ease((v-.75)/.25));s.w=.93+v*2;s.an=42;setWing(.85);s.tail=9*m;s.ts=14+22*m;s.feet=BX.map(b=>[b-8*m+3*v,H+4*m,24*m*(1-v)]);s.ey=.7;return}t-=D;const v=t/.13;body(s,{P:mix(8,-2.5,v),x:37,y:mix(-104,-110,v),R:0});s.p=[x1,y1];s.gl=H-9*(1-v);s.feet=BX.map(b=>[b,s.gl,0])},()=>{me.x=x1;me.y=y1;cur={...UP}})}
// 一只脚踩在壳上，一只脚站地
let fk=0;const FC=()=>{const a=.62;return[sn.x-face*R1()*cos(a),sn.y-R1()*(1+sin(a))]},feetOn=(s,lift=0)=>{const c=sn.g>.5?(sn.fc=FC()):sn.fc,x=lxOf(c[0]),y=LY(c[1]);s.feet=[[BX[0],s.gl,0],[mix(BX[1],x,fk),mix(s.gl,y,fk)-lift,-26*fk]];s.hp=mix(1,.7,fk)};
const stepOn=()=>J(.46,(u,t,s)=>{msg='抬起一只脚，踩住壳';const k=ease(u);fk=k;body(s,{P:-2.5-4*k,x:36+2*k,y:-110-2*k,R:8*k});s.ey=.8;s.ex=.7;feetOn(s,10*sin(PI*u))});
// 啄一下：F 力度，pt 啄哪儿（世界坐标），R0 嘴的角度
function peck(pt,F,R0,txt,hit){const a={...cur},p=pt(),d=reach(lxOf(p[0]),LY(p[1]),0,R0),hi={P:-2.5-10*F,x:36-10*F,y:-110-11*F,R:-4*F},tu=.13+.09*F,td=.05+.03/F,th=.1+.05*F;let did=0;return J(tu+td+th,(u,t,s)=>{msg=txt;let c;if(t<tu)c=lerp(a,hi,ease(t/tu));else if(t<tu+td){const v=(t-tu)/td;c=lerp(hi,d,v*v)}else{const v=(t-tu-td)/th;c={P:d.P-4*F*sin(PI*v),x:d.x-7*F*sin(PI*v*.7),y:d.y-9*F*sin(PI*v*.7),R:d.R-6*F*sin(PI*v*.7)};if(!did){did=1;puff(p[0],p[1],2+3*F|0,60);sn.shake=3*F*face*sn.fl;sn.sv=-2.4*F;hit&&hit()}}
 body(s,c);if(fk>0){if(sn.g<.5)fk=Math.max(0,fk-.09);feetOn(s)}s.bl=Math.max(s.bl,t>tu+td*.6?.7:0);s.bw=2.5*F;s.ex=.7;s.ey=.7;if(t>tu)s.tail-=8*F})}
// 夹起来，往上一甩吞掉；whole=连壳
let held=0;const getB=()=>[sn.x,sn.y-(sn.g<.5?15:RR*1.25)*sn.k];
const grabB=()=>{const p=getB(),a={...cur},d=reach(lxOf(p[0]),LY(p[1]),0,sn.g<.5?72:58);return J(.26,(u,t,s)=>{msg=sn.g<.5?'一口叼住':'太小了，连壳一起叼';const k=ease(u);body(s,lerp(a,d,k,ease(u*1.2)));s.k=.7*ease((u-.2)/.5);s.ex=.8;s.ey=.8;wag(s)},()=>{held=1;sn.k0=sn.k;sn.y0=sn.y;to('held',{e:0,hold:.86,rot:0,shake:0});if(sn.b)sn.e=1})};
const toss1=()=>{const a={...cur},b={P:a.P*.3,x:34,y:-112,R:-24};return J(.56,(u,t,s)=>{msg='一仰头，赶紧吞了';const k=u<.42?ease(u/.42):1,back=ease((u-.72)/.28);body(s,lerp(lerp(a,b,k),UP,back));s.k=u<.3?mix(.62,.5,u/.3):u<.45?mix(.5,.95,ease((u-.3)/.15)):.95*(1-ease((u-.62)/.13));sn.hold=mix(.86,.02,ease((u-.34)/.28));sn.k=sn.k0*mix(1,sn.g<.5?.62:.72,ease(u/.3))*(1-ease((u-.5)/.14));s.bl=Math.max(s.bl,u>.7?.8*sin(PI*(u-.7)/.3):0);s.gl=H-3*sin(PI*cl((u-.6)/.4));s.feet=BX.map(b=>[b,s.gl,0]);wag(s)},()=>{held=0;to('gone',{b:0,cr:0});sn.k=.001})};
const look2=txt=>J(1.5,(u,t,s)=>{msg=txt;const y=u<.44?ease(u/.12)*(1-ease((u-.34)/.1)):-ease((u-.46)/.12)*(1-ease((u-.88)/.12));body(s,{...UP,x:36-3*Math.abs(y)});lookK(s,y);s.ex=.4});
const startle=()=>J(.26,(u,t,s)=>{msg='壳碎了！吓一大跳';const k=sin(PI*u);body(s,{P:-10*k-2.5,x:33,y:-111-4*k,R:-6*k});s.p=[me.x-face*5*u,me.y-11*k];s.feet=BX.map(b=>[b,H+10*k,18*k]);s.k=.8*k;s.ex=1;s.F=1;s.tail=8*k},()=>{me.x-=face*5});
const wrapF=(j,txt)=>{const st=j.step;j.step=(t,dt)=>{const s=st(t,dt);msg=typeof txt=='function'?txt(s,t):txt;return s};return j};
const flyOut=(d,txt)=>{face=d;return wrapF(fly(d>0?ww+110:-110,60,'out'),txt)};
const leave=()=>{const d=-face;return[()=>flip(d),()=>{wm='没意思，接着溜达';return walk(d>0?ww+60:-60)}]};
const step1=()=>{fk=0;return null},dash=()=>{const r=face>0?ww-me.x:me.x,d=r>170||r>=ww/2-1?face:-face;if(d!==face){seq.unshift(dash);return flip(d)}wm='边走边溜';return flutterTo(me.x+d*Math.min(rnd(95,130),Math.max(d>0?ww-me.x:me.x)-30),GY,'吃完马上小飞一下，走人')};
const goOff=()=>walk(face>0?ww+60:-60),afterEat=()=>[dash,goOff];
const flyAway=()=>{const d=face,far=d>0?ww-me.x:me.x;if(far<230||Math.random()<.5)return flyOut(d,'吃完就飞走');wm='飞到远处，接着溜达';seq.unshift(goOff);return wrapF(fly(inW(d>0?ww*rnd(.78,.88):ww*rnd(.12,.22)),GY),'吃完就飞走，换个地方')};
const eatBall=()=>[()=>{sn.pin=1;return null},()=>goNear(getB()[0],62),()=>wary(),grabB,toss1];
const goNear=(x,l)=>{const d=x>=me.x?1:-1,x1=Math.max(24,Math.min(ww-24,x-d*S*(l-6.5)));if(d!==face)seq.unshift(()=>flip(d));wm='凑过去';return Math.abs(x1-me.x)>3?walk(x1):null};
// ---------- 叼起壳，飞起来，半空松口 ----------
const HR=.55,TLT=76,RO=66;
const tipR=(s,t)=>{const y=(s.ps||0)/DEG,v=rot2([mix(14,63,t)*cos(y),mix(7,14.5,t)*cos((s.ro||0)/DEG)],(s.R||0)/DEG);return L2W(s,[s.hc[0]+v[0],s.hc[1]+v[1]])};
const bdir=s=>{const a=((s.R||0)+9)/DEG;return[cos(a)*s.sx,sin(a)]};
const fixR=(d,ro)=>{const v=rot2([0,14.5*(1-cos(ro/DEG))],d.R/DEG);return{...d,x:d.x+v[0],y:d.y+v[1]}};
const grabShell=()=>{const c=cenS(),R0=48,g=(R0+9)/DEG,p=[c[0]-face*cos(g)*R1()*HR,c[1]-sin(g)*R1()*HR],a={...cur},d=fixR(reach(lxOf(p[0]),LY(p[1]),0,R0),RO);return J(.95,(u,t,s)=>{msg=u<.55?'歪过头，把嘴横过来':'横着卡住壳';const k=ease(u*1.02);body(s,lerp(a,d,k,ease(u*1.15)));s.ro=RO*ease(u/.6);s.k=.95*ease((u-.12)/.4)*(1-.2*ease((u-.82)/.18));s.ex=.9;s.ey=.6;s.bw=2*u},()=>{const h=cenS();to('held',{big:1,rot0:sn.rot,tl:0,off:null});sn.gx=h})};
const liftS=()=>{const a={...cur};return J(.75,(u,t,s)=>{msg='头正回来，壳就横过来了';const k=ease(u);body(s,lerp(a,{P:-8,x:32,y:-116,R:-7},k));s.ro=RO*(1-ease((u-.1)/.75));s.k=.76;sn.tl=TLT*ease((u-.1)/.75);sn.lk=k;s.ex=.6;s.tail-=6*u},()=>{sn.lk=1})};
let vlast=[0,0],plast=null;
const carry=br=>{const d=ww-me.x>me.x?1:-1;if(d!==face){seq.unshift(()=>carry(br));return flip(d)}const j=fly(d>0?ww+110:-110,40,'out'),st=j.step,x0=me.x,xr=d>0?Math.min(ww*.6,x0+Math.max(70,(ww-x0)*.36)):Math.max(ww*.4,x0-Math.max(70,x0*.36));let off=0;j.step=(t,dt)=>{const s=st(t,dt);msg=off?'空中突然松口':'叼着壳起飞';if(!off){s.k=.76;if((s.p[0]-xr)*d>0){off=t;const dist=d>0?ww-WL-R1()-sn.x:sn.x-WL-R1(),v=Math.max(260,Math.min(820,dist/rnd(.36,.5)));to('air',{big:0,vx:d*v,vy:-rnd(20,70),om:d*rnd(200,420),willBreak:br?1:0,pin:0})}}else{s.k=.5*(1-ease((t-off)/.3));s.R+=8*Math.max(0,1-(t-off)*2)}return s};return j};
const comeBack=()=>{me.out=0;const d=sn.x>ww/2?1:-1;face=d;me.x=d>0?-80:ww+80;me.y=Math.max(50,hh*.2);const x=Math.max(30,Math.min(ww-30,sn.x-d*S*70));return wrapF(fly(x,GY,'in'),'飞回来吃掉')};
const until=(f,D,txt)=>({dur:99,step(t){const s=stand();s.p=[-300,-300];if(f()&&t>D)this.dur=0;msg=txt();return s}});
// ---------- 编排 ----------
const pick=p=>Math.random()*100<p,snTxt=()=>({air:'壳飞出去了',roll:'弹回来，滚来滚去',shell:sn.wait?`壳没碎，${Math.max(0,Math.ceil(sn.ws-sn.t))} 秒后才敢出来`:`躲在壳里，${Math.max(0,Math.ceil(sn.ws-sn.t))} 秒后出来`,emerge:'探头出来，接着爬',crawl:sn.naked?`没壳了，自己慢慢长 ${Math.round(sn.g*100)}%，乌鸦不能再动它`:'接着爬',ball:'吓成一团小肉球',uncurl:'慢慢伸开，光着身子爬',bfall:'撞碎了',retract:'缩进壳里',held:''}[sn.st]||'');
function play(){const mode=scene||(pick(Q.small)?'tiny':pick(Q.jump)?'jump':Math.random()*100<Q.carry/(1-Q.jump/100||1)?'carry':'side'),tiny=mode=='tiny',meet=tiny||mode=='carry',side=ww<420?1:Math.random()<.5?1:-1;
 shards=[];dust=[];held=0;fk=0;me.out=0;me.y=GY;face=side;me.x=side>0?-50:ww+50;cur={...UP};wm='溜达过来';snap=null;bl0=null;
 const k=tiny?.22:Q.sz*rnd(.92,1.08);Object.assign(sn,{x:ww/2+side*ww*(mode=='carry'?-.08:.1),y:GY,k,fl:meet?-side:side,e:1,b:0,g:1,naked:0,cr:0,rot:0,tp:null,tl:0,big:0,lk:0,stay:0,pin:0,settle:0,wait:0,ws:8,willBreak:0,shake:0,sq:0,sv:0,vx:0,vy:0,om:0});to('crawl');
 const stand1=l=>()=>{sn.stay=1;const h=meet?sn.x-face*sn.k*50:tailS()[0];return walk(inW(h-face*S*(l-6.5)))};
 const bite=[stand1(108),lunge,tug,()=>backSteps(2),peer],near=l=>()=>{const x=sn.x-face*l();wm='再走过去';return Math.abs(x-me.x)>3?walk(x):null},E1=ending;seq=[];
 if(tiny){let seen=0;seq=[()=>{const j=stand1(88)(),st=j.step;j.step=(t,dt)=>{const r=st(t,dt);if(!seen&&Math.abs(sn.x-me.x)<1e9&&Math.abs(sn.x-r.p[0])<115){seen=1;to('retract',{e0:1,pin:1})}if(seen)msg='小蜗牛看见它，自己先缩起来';return r};return j},()=>goNear(getB()[0],70),()=>wary('左右看看，没人吧'),grabB,toss1,flyAway]}
 else if(['jump','fly','step'].includes(mode)){const up=mode=='fly'||mode=='jump'&&pick(Q.up),top=()=>up?[sn.x+face*R1()*.55,sn.y-R1()*1.82]:[sn.x+face*R1()*.08,sn.y-R1()*1.97],n0=3+(Math.random()*2|0),T0=up?'站在壳上，使劲啄':'一只脚踩着壳，使劲啄';
  seq=[...bite,...(up?[near(()=>R1()+58),()=>flutterTo(sn.x,sn.y-2*R1()+.6,'小飞一下，落到壳上')]:[near(()=>R1()*cos(.62)+S*(38-6.5)),stepOn])];
  for(let i=0;i<n0;i++)seq.push(()=>peck(top,1.15*Q.hit/100,up?96:74,T0,()=>{sn.cr=Math.min(5,Math.ceil((i+1)/n0*5));if(i==n0-1)smash()}));
  seq.push(()=>{sn.pin=1;return up?leap(sn.x-face*30,GY,5,'啪！壳碎了',.2):rise('啪！壳碎了',.25)},step1,...eatBall(),...afterEat())}
 else if(mode=='side'){const br=E1?E1!='none':pick(Q.brk),ea=E1?E1=='eat':pick(Q.eat),pt=()=>[sn.x-face*R1()*.74,sn.y-R1()*1.62],n0=br?3+(Math.random()*2|0):4,T0='站在旁边，斜着啄两下';seq=[...bite,near(()=>R1()*.74+S*(84-6.5))];
  for(let i=0;i<n0;i++){seq.push(()=>peck(pt,(i%2?.5:.62)*Q.hit/100,40,T0,()=>{sn.cr=br?Math.min(5,Math.ceil((i+1)/n0*5)):Math.min(1,sn.cr+.5);if(br&&i==n0-1)smash()}));if(!br&&i==1)seq.push(()=>rise('没碎？再来两下',.35))}
  if(!br)seq.push(()=>{sn.pin=0;return rise('啄不动')},()=>look2('没意思，左右看看'),...leave());
  else if(ea)seq.push(startle,peer2,...eatBall(),...afterEat());
  else seq.push(startle,()=>{sn.pin=0;const d=-face;return flip(d)},()=>flyOut(face,'碎了，吓得直接飞走'))}
 else{const br=E1?E1!='none':pick(Q.wall),ea=E1?E1=='eat':pick(Q.back);seq=[stand1(120),()=>{to('retract',{e0:1,pin:1,ws:Q.wait});return wait(.55,'蜗牛一看不对，先缩了',s=>{s.ex=.9;s.ey=.6})},()=>goNear(sn.x-face*R1()*.35,84),grabShell,liftS,()=>carry(br)];
  if(br&&ea)seq.push(()=>until(()=>sn.st=='ball',.7,snTxt),()=>{sn.pin=1;return comeBack()},...eatBall(),...afterEat())}
 job=null}
const peer2=()=>J(.9,(u,t,s)=>{msg='咦，回来看看小肉球';const z=sin(PI*cl(u*1.05));body(s,{P:3*z-2.5,x:36+5*z,y:-110+4*z,R:12*z});s.ro=18*sin(PI*2*u);s.ex=.9;s.ey=.8});
let endT=0,lastJ=null,bl0=null,blT=0,cnt=0;
function tick(dt){const d=dt/1000*Q.speed;T+=dt*Q.speed;stepS(d);let s,i=0;while(!job&&seq.length&&i++<9){job=seq.shift()();if(job)job.t=0}
 if(job){const j=job;j.t+=d;endT=0;if(j.t>=j.dur){s=j.step(Math.max(0,j.dur),d);V.still=0;job=null;j.end&&j.end()}else s=j.step(j.t,d)}
 else{s=stand();s.p=[-300,-300];msg=sn.st=='gone'?'吃干净了':snTxt();const ok=sn.st=='gone'||sn.st=='crawl'&&sn.t>(sn.naked?6:2.5);if(ok)endT+=d;if(endT>1.2){endT=0;cnt++;play()}}
 // 换动作时 0.09 秒接过去
 if(job!==lastJ){lastJ=job;bl0=snap&&snap.sx*s.sx>0?{...snap,hc:[...snap.hc]}:null;blT=0}blT+=d;if(bl0){const u=ease(blT/.09);if(u>=1)bl0=null;else{for(const k of['th','tail','ts','R','an','hp','gl'])s[k]=mix(bl0[k],s[k],u);s.hc=[mix(bl0.hc[0],s.hc[0],u),mix(bl0.hc[1],s.hc[1],u)]}}

 if(sn.st=='held'){const p=inBeak(s,sn.hold);if(!sn.big)sn.x=p[0],sn.y=p[1]+(sn.g<.5?13:RR)*sn.k*.8;else{const p1=tipR(s,1),b=bdir(s),cx=p1[0]+b[0]*R1()*HR,cy=p1[1]+b[1]*R1()*HR,w=ease((sn.lk||0)*5);sn.x=mix(sn.gx[0],cx,w);sn.y=mix(sn.gx[1],cy,w)+R1();sn.rot=mix(sn.rot0,(s.R+9)*s.sx*.8,ease(sn.lk||0))}}else plast=null;
 snap=s}
const FR=['M-9 -7Q0 -13 10 -8L7 5L-6 8Z','M-8 -5L6 -8L9 4L-3 7Z','M-6 -7L7 -3L3 7L-8 3Z'],c1=make(q('a1'));
function render(){draw(c1,snap);let h='';const s=sn;if(s.st!='gone'&&s.k>.01){const qx=1-s.sq*.6,qy=1+s.sq,cx=snap.p[0]+face*18,lk=cl((90-Math.abs(cx-s.x))/60)*Math.sign((cx-s.x)*s.fl||1);h=`<g transform="translate(${s.x.toFixed(2)} ${s.y.toFixed(2)}) scale(${(s.k*s.fl*qx).toFixed(4)} ${(s.k*qy).toFixed(4)})">${Snail.svg({e:s.e,b:s.b,g:s.g,ph:s.ph,mv:s.mv,rot:s.e<.98&&s.g>.99?s.rot*s.fl:0,shake:s.shake,cr:s.cr,tp:s.tp,tl:s.tl,lx:lk*.7,ly:-.3*Math.abs(lk),sniff:s.st=='crawl'&&s.stay?.7:0})}</g>`}
 const fr=s.st=='held'&&!s.big;q('sb').innerHTML=fr?'':h;q('hs').innerHTML=(fr?h:'')+shards.map(p=>`<path transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.a.toFixed(0)}) scale(${p.s.toFixed(2)})" d="${FR[p.k]}" fill="${p.k?'#B8743C':'#E3AE6C'}" stroke="#6E3E21" stroke-width="2" stroke-linejoin="round" opacity="${cl((4-p.t)/1.2).toFixed(2)}"/>`).join('')+dust.map(c=>`<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="1.2" fill="#a08a63" opacity="${(1-c.t*2).toFixed(2)}"/>`).join('');
 if(q('t1').textContent!==msg)q('t1').textContent=msg}
const mark=()=>{document.querySelectorAll('[data-s]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s==scene));document.querySelectorAll('[data-e]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.e==ending);b.disabled=!['side','carry'].includes(scene)&&b.dataset.e!=''})},go=()=>{run=true;q('play').textContent='暂停'};
const start=()=>{mark();go();play();tick(1);render()};
document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{scene=b.dataset.s;if(!['side','carry'].includes(scene))ending='';start()});
document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{ending=b.dataset.e;start()});
q('again').onclick=start;q('slow').onclick=()=>{Q.speed=Q.speed<=.35?1:.3;sync()};q('play').onclick=()=>{run=!run;q('play').textContent=run?'暂停':'继续'};
q('cb').onclick=async()=>{try{await navigator.clipboard.writeText('乌鸦和蜗牛参数 '+JSON.stringify(Q));q('cb').textContent='已复制'}catch{q('cb').textContent='复制失败'}setTimeout(()=>q('cb').textContent='复制参数',1500)};
fit();new ResizeObserver(()=>{fit();if(snap)render()}).observe(q('sv'));mark();play();if(!run){q('play').textContent='继续';for(let i=0;i<150;i++)tick(12)}else tick(1);render();
let last=performance.now();function frame(t){requestAnimationFrame(frame);let dt=Math.min(50,Math.max(0,t-last));if(dt<14)return;last=t;if(run){while(dt>0){const d=Math.min(12,dt);tick(d);dt-=d}render()}}requestAnimationFrame(frame);
window.__m={tick,render,Q,run:x=>run=x,set:(a,b='')=>{scene=a;ending=b;mark();play()},get:()=>({sn,snap,msg,job,seq,me,cnt,ww,GY,cur})};
