// ---------- 场景 ----------
const DEF={look:6,dip:62,pull:1.15,tugs:2,force:100,sway:4,hold:9,stop:30,crack:.7,topple:90,speed:1,zoom:1.5,kind:'cabbage',where:0},Q={...DEF},PXP=100;
const SD=[['speed','预览倍速',1,15,1,v=>'× '+v],['zoom','画面放大',1,2.2,.1,v=>v.toFixed(1)+' 倍'],['look','开花：压多久才断',2,14,.5,v=>v.toFixed(1)+' 秒'],['dip','开花：压到多弯才断',25,80,1,v=>v+'%'],['pull','拽一下用多久',.6,2.4,.05,v=>v.toFixed(2)+' 秒'],['tugs','拽几下',1,6,1,v=>v+' 下'],['force','拽的力度',40,160,5,v=>v+'%'],['sway','抓茎后晃多久停',1.5,8,.5,v=>v.toFixed(1)+' 秒'],['hold','头能定住多远',0,18,1,v=>v?v+'':'不定住'],['crack','枯茎：站上去多久就倒',.1,2,.05,v=>v.toFixed(2)+' 秒'],['topple','枯茎：倒得多快',50,200,5,v=>v+'%'],['stop','折断后停多久',5,60,5,v=>v+' 秒']];
try{const o=JSON.parse(localStorage.getItem('perch3')||'{}');for(const k in DEF)if(typeof o[k]===typeof DEF[k]&&k!=='speed')Q[k]=o[k]}catch{}
const save=()=>{try{localStorage.setItem('perch3',JSON.stringify(Q))}catch{}};
q('sl').innerHTML=SD.map(d=>`<label for="${d[0]}"><span>${d[1]}</span><output id="${d[0]}o"></output><input id="${d[0]}" type="range" min="${d[2]}" max="${d[3]}" step="${d[4]}"></label>`).join('');
const sync=()=>{for(const d of SD){q(d[0]).value=Q[d[0]];q(d[0]+'o').textContent=d[5](Q[d[0]])}};for(const d of SD)q(d[0]).oninput=e=>{Q[d[0]]=+e.target.value;if(d[0]=='zoom')fit();sync();save()};sync();
const cv=q('pl'),cx=cv.getContext('2d'),sd=q('sd'),sx2=sd.getContext('2d');let ww=700,hh=330,zz=1.5,run=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const base=()=>Q.where==1?[14,GY-62]:Q.where==2?[14,GY]:[ww*.5,GY];
function fit(){const r=q('st').getBoundingClientRect(),d=devicePixelRatio||1;zz=Math.min(Q.zoom,r.height/(Q.where==1?405:315));ww=r.width/zz;hh=r.height/zz;GY=hh-14;for(const c of[cv,sd]){c.width=r.width*d;c.height=r.height*d}q('sv').setAttribute('viewBox',`0 0 ${ww} ${hh}`);if(!job){me.y=GY;me.x=Math.min(me.x,ww-30)}}
// ---------- 菜 ----------
const pl={};let bx=0,bv=0,goal=0,kk=150,cc=6.5,tip=[0,0],stk=null,stH=220,seeds=[],bits=[],seq=[],msg='';
function plant(st){Object.assign(pl,{st,ripe:st=='ripe',t:0,rel:0,a:0,av:0,dry:0,fade:1,sb:1,w:st=='ripe'?.45:0,dir:1,relv:0,broke:0,la:0,lv:0,lg:0,lk:900,lc:20,sq:1,fall:0,hit:0,fr:0,rest:1.3});FD=side();bx=bv=goal=0;kk=150;cc=6.5;seeds=[];bits=[]}
function plantStep(dt){const f=dt*Q.speed;pl.t+=f;
 for(let i=0;i<4;i++){bv+=((goal-bx)*kk-bv*cc)*dt/4;bx+=bv*dt/4}bx=Math.max(-.95,Math.min(.95,bx));
 if(pl.relv){pl.rel=Math.min(1.01,pl.rel+pl.relv*dt);if(pl.rel>1)pl.relv=0}
 if(pl.ripe)layStep(dt);
 if(pl.broke){const lim=2.45;pl.av+=(9.5*Math.max(.12,sin(Math.min(pl.a,PI-.5)))-pl.av*1.2)*dt;pl.a+=pl.av*dt;if(pl.a>lim){pl.a=lim;pl.av*=-.32;if(Math.abs(pl.av)<.3)pl.av=0}
  if(!pl.ripe){const u=pl.t/Q.stop;pl.dry=ease((u-.12)/.6);pl.fade=1-ease((u-.8)/.2);if(u>=1){pl.st='re';pl.broke=0;pl.t=0;pl.sb=0}}}
 if(pl.st=='re'){pl.sb=Math.min(1,pl.t/90);if(pl.sb>=1){pl.st='bloom';pl.t=0}}
 if(pl.ripe&&pl.st=='shed')pl.w=Math.min(1,.45+pl.t/120)}
// ---------- 枯茎：又干又脆，根部没劲。整根是直的，只会从根那里整个歪、整个倒 ----------
const NT=.032;                                                  // 每“咯”一下歪这么多
function layStep(dt){if(pl.fall){const k=26*Q.topple*Q.topple/1e4;pl.lv+=k*Math.max(.18,sin(Math.min(Math.abs(pl.la),2)))*pl.dir*dt;pl.la+=pl.lv*dt;pl.fr=Math.min(1,pl.fr+dt*9);
  if(pl.la*pl.dir>pl.rest){pl.la=pl.rest*pl.dir;if(!pl.hit){pl.hit=1;pl.relv=9;const n0=stk||[];for(let i=4;i<n0.length;i+=2)straw(4,n0[i][0],Math.min(GY-4,n0[i][1]),70);straw(10,tip[0],Math.min(GY-6,tip[1]),110)}pl.lv*=Math.abs(pl.lv)>.9?-.16:0}
  if(pl.hit)pl.sq+=(.62-pl.sq)*(1-Math.exp(-dt*20))}
 else{const g=Math.round(pl.lg/NT)*NT;if(g!==pl.g0){if(Math.abs(g)>Math.abs(pl.g0||0)){pl.rel=Math.min(.8,pl.rel+.035);const b=stk&&stk[1];if(b)straw(2,b[0],b[1],35)}pl.g0=g}for(let i=0;i<4;i++){pl.lv+=((g-pl.la)*pl.lk-pl.lv*pl.lc)*dt/4;pl.la+=pl.lv*dt/4}}}
const straw=(n0,x,y,v)=>{for(let i=0;i<n0;i++)bits.push({x:x+rnd(-8,8),y:y+rnd(-6,4),vx:rnd(-v,v),vy:rnd(-v*1.2,-v*.1),t:rnd(0,.7),r:rnd(0,6),w:rnd(-9,9),st:rnd(3,8)})};
// 倒到枝条碰地为止
function restAt(dir){const o={...plantOpt(),lay:{a:0,sq:.62}},cc2=document.createElement('canvas').getContext('2d'),t=Cabbage.drawPlant(cc2,o),pv=t.piv||[0,0],gy=GY-base()[1],P=[...t,{x:t.top.x,y:t.top.y}].map(v=>[v.x-pv[0],v.y-pv[1]]);
 for(let a=.6;a<2.7;a+=.02){let n0=0;for(const[x,y]of P)if(pv[1]+x*sin(a*dir)+y*cos(a*dir)>gy-3)n0++;if(n0>Math.max(1,P.length*.12))return a}return 2.7}
function topple(dir){pl.rest=restAt(dir);pl.fall=1;pl.hit=0;pl.dir=dir;pl.lv=dir*Math.max(.9,Math.abs(pl.lv)*.3);pl.st='shed';pl.t=0;const b=stk&&stk[0];if(b)straw(9,b[0],b[1],80)}
function plantOpt(){const o={t:1,b:1,w:pl.w,rel:pl.rel,kind:Q.kind,seed:3,px:PXP,frill:1.2,wall:Q.where?1:0,floor:Q.where==2?1:0,bx};if(pl.ripe){o.bx=0;o.lay={a:pl.la,sq:pl.sq,fr:pl.fr}}if(pl.broke)o.brk={a:pl.a*pl.dir,dry:pl.dry,up:pl.fade,low:1,bx:0};if(pl.st=='re'){o.sb=pl.sb;o.stub=1-ease(pl.sb/.35)}return o}
function snapStalk(dir){pl.broke=1;pl.st=pl.ripe?'shed':'broken';pl.t=0;pl.dir=dir;pl.a=Math.max(.2,Math.atan(1.3*Math.abs(bx)));pl.av=2.6;goal=0;bx=bv=0;if(pl.ripe)pl.relv=2.2;else petals(16,tip[0],tip[1])}
const at=f=>{if(!stk)return[0,0];const g=cl(f)*20,i=Math.min(19,g|0);return[mix(stk[i][0],stk[i+1][0],g-i),mix(stk[i][1],stk[i+1][1],g-i)]};
const spawn=h=>{const[a,b]=base(),l=Q.kind=='lettuce',d=Math.random()*2-1;seeds.push({x:a+h.x,y:b+h.y,l,vx:d*(l?40:90)+bv*10,vy:l?-20-Math.random()*25:-30-Math.random()*60,ph:Math.random()*6.3,g:d*22+(Math.random()<.5?-14:14),fall:22+Math.random()*16,r:0})};
function seedStep(dt){for(const s of seeds){if(s.on)continue;if(s.l){const tx=s.g+sin(T/900+s.ph)*24,ty=s.fall+sin(T/520+s.ph)*10;s.vx+=(tx-s.vx)*dt*1.5;s.vy+=(ty-s.vy)*dt*1.6;s.r=s.vx*.006}else{s.vy+=330*dt;s.vx*=1-.3*dt}s.x+=s.vx*dt;s.y+=s.vy*dt;const wl=Q.where?14:-60;if(s.x<wl){s.x=wl+1;s.vx=Math.abs(s.vx)*.3;s.g=Math.abs(s.g)}if(s.y>GY){s.y=GY;s.on=1}}
 for(const b of bits){b.t+=dt;b.vy+=260*dt;b.vx*=1-1.5*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.r+=b.w*dt}bits=bits.filter(b=>b.t<1.8&&b.y<GY)}
const petals=(n0,x,y)=>{for(let i=0;i<n0;i++)bits.push({x:x+rnd(-24,24),y:y+rnd(-20,14),vx:rnd(-70,70),vy:rnd(-60,20),t:0,r:rnd(0,6),w:rnd(-6,6)})};
// ---------- 坐标换算、鸟头效应 ----------
const W2L=(s,w)=>[(w[0]-s.p[0])/(S*s.sx)+6.5,(w[1]-s.p[1])/S+s.gl],L2W=(s,l)=>[s.p[0]+S*s.sx*(l[0]-6.5),s.p[1]+S*(l[1]-s.gl)];
let hw=null,hs=null;
// 身子动，头在空中定住；差得太远了才“咔”地跟上一步
function steady(s){const d=L2W(s,s.hc);if(!Q.hold)return s;if(!hw)hw=[...d];if(hs){const u=ease((T-hs.t)/110);hw=[mix(hs.a[0],d[0],u),mix(hs.a[1],d[1],u)];if(u>=1)hs=null}else if(Math.hypot(d[0]-hw[0],d[1]-hw[1])>Q.hold)hs={t:T,a:[...hw]};s.hc=W2L(s,hw);return s}
const free=()=>{hw=hs=null};
let FD=-1;const side=()=>Q.where?1:-1;                                   // 从开阔的一边来
const poseJob=(dur,f,o={})=>({dur,perch:1,step(t,dt){const s=stand();return f(t/dur,t,s,dt)||s},end(){o.end&&o.end()}});
const turnHead=(s,y)=>{s.ps=165*y;s.pt=10*y;const m=sin(PI*cl(y));s.hc=[s.hc[0]-12*y+2*m,s.hc[1]-y-1.5*m]};
// 飞来：落点会动的话跟着走
function comeFly(target,then){const s=side();me.x=Q.where?ww+80:-80;me.y=Math.max(76,hh*.2);face=-s;free();const g=target(),j=fly(g[0],g[1],'in'),st=j.step;j.dur-=.12;let hit=0;j.step=(t,dt)=>{const s2=st(t,dt);if(label==='落地，收翅膀'){if(!hit){hit=1;then&&then()}s2.p=[...target()]}return s2};j.end=()=>{};return j}
// ---------- 站在顶上：不发力，慢慢压弯，突然断 ----------
const topAt=()=>tip;
const topLand=()=>{const j0=comeFly(topAt,()=>{kk=26;cc=9;goal=.14});FD=1;return j0}
const sag=()=>{const d=1,b0=.14;return poseJob(Q.look,(u,t,s)=>{msg='站在顶上，花茎慢慢往下弯，它没当回事';kk=70;cc=16;goal=d*mix(b0,Q.dip/100,Math.pow(u,1.7));s.p=[...tip];s.feet=[[1,s.gl,10],[12,s.gl,-6]];s.ex=u>.3&&u<.42?-1:u>.6&&u<.7?.9:.2;s.ey=u>.86?.9:0;return steady(s)},{end(){snapStalk(d)}})};
// 刚断：先跟着掉一小截，这时才扇翅膀
const topDry=()=>comeFly(topAt,()=>{pl.lg=NT*2.2;pl.relv=0;pl.rel=.12});
const teeter=()=>poseJob(Q.crack,(u,t,s)=>{msg='刚站上去，“咔”';pl.lg=NT*(2.2+u*2.4);s.p=[...tip];s.feet=[[1,s.gl,10],[12,s.gl,-6]];s.ex=.6;s.ey=1;s.th+=4*u;return steady(s)},{end(){topple(1)}});
const dropOff=()=>{const p0=[...tip];let v=0,y=p0[1];return poseJob(.17,(u,t,s,dt)=>{msg=pl.ripe?'整根从根部倒下去':'断了！';v+=1500*dt;y+=v*dt;s.p=[p0[0]+u*6*face,y];s.F=1-ease(u*1.1);s.w=.93;s.an=40;setWing(1.1);s.ex=1;s.ey=1;s.th+=6*u;s.feet=[[2,s.gl+10*u,20],[14,s.gl+14*u,10]];return steady(s)},{end(){me.x=p0[0]+6*face;me.y=y;free()}})};
// ---------- 抓在茎的根部：一只爪在上一只爪在下，晃到停 ----------
const F_U=.60,F_L=.50,clingP=()=>{const l=at(F_L);return[l[0]-S*face*30,l[1]+2]};
const clingPose=s=>{const u=at(F_U),l=at(F_L);s.p=[l[0]-S*face*30,l[1]+2];s.th=-17;s.hc=[33,-114];s.tail=-14;s.feet=[W2L(s,l),W2L(s,u)].map((f,i)=>[f[0]+2,f[1]+2,-58]);s.hp=.55;return s};
const clingLand=()=>comeFly(clingP,()=>{kk=62;cc=1.6*4.6/Q.sway;goal=0;bv=2.5*face});
const clingHold=()=>poseJob(Q.sway+1.4,(u,t,s)=>{msg=t<Q.sway?'一爪上一爪下抓住茎，跟着左右晃':'晃停了';clingPose(s);s.ex=t>Q.sway?.8*sin(t*3):.2;return steady(s)});
// ---------- 咬住、拽 ----------
const BK=[64,14],rot2=(v,a)=>[v[0]*cos(a)-v[1]*sin(a),v[0]*sin(a)+v[1]*cos(a)];
// 嘴咬在 B（乌鸦自己的坐标），身体往后坐 e，求头和脖子
function biteAt(s,B,e,k=1){const P0=mix(4,-13,e),ox=-17*e,oy=7*e,v=rot2([13,-48],P0/DEG),nb=[5+ox+v[0],-36+oy+v[1]];let R=0,bd=1e9;for(let a=-50;a<=80;a+=1){const b=rot2(BK,a/DEG),d=Math.abs(Math.hypot(B[0]-b[0]-nb[0],B[1]-b[1]-nb[1])-mix(31,38,e))+Math.abs(a-8)*.06;if(d<bd){bd=d;R=a}}
 const b=rot2(BK,R/DEG),h=[B[0]-b[0],B[1]-b[1]],dd=[h[0]-nb[0],h[1]-nb[1]],l=Math.hypot(...dd)||1,m=Math.min(l,46);s.hip=1;s.th=mix(-2.5,P0,k);s.bx=ox*k;s.by=oy*k;s.hc=[mix(36,nb[0]+dd[0]/l*m,k),mix(-110,nb[1]+dd[1]/l*m,k)];s.R=mix(0,R,k);return s}
let bf=.25,bs=[0,0];                                            // 咬的位置、站的位置
const standAt=(f,y)=>{bf=f;const a=at(f);return[a[0]+side()*46,y??a[1]+54]};
const biteB=s=>W2L(s,at(bf));
const reach=(txt)=>poseJob(.75,(u,t,s)=>{msg=txt;s.p=[...bs];const k=ease(u/.8);const B=biteB(s);biteAt(s,B,0,k);s.k=.75*sin(PI*cl(u*1.15));s.ex=.7});
const pullGoal=e=>face*-1*e*(bf<.4?.62:.34)*Q.force/100;
// 一下一下慢慢使劲往后扯
function tugs(N,br,o={}){const list=[];let e=0;for(let i=0;i<N;i++){const last=i==N-1,amp=last?1.1:rnd(.72,.95),d=Q.pull*(last?1.35:rnd(.92,1.1));
  list.push(poseJob(d,(u,t,s)=>{msg=last&&br?'使出全力一扯':'咬住往外扯';s.p=[...bs];e=amp*(br&&last?Math.pow(ease(u),1.3):u<.55?ease(u/.55):u<.72?1:1-ease((u-.72)/.28));if(pl.ripe){pl.lk=900;pl.lc=20;pl.lg=side()*(.07*i+.2*e*Q.force/100)}else{kk=300;cc=26;goal=pullGoal(e)}const tr=e>.5?sin(T/16)*1.2*e:0,B=biteB(s);B[0]+=tr*.4;biteAt(s,B,cl(e));s.bx+=tr;s.tail=9*e;s.ts=14+18*e;s.bl=Math.max(s.bl,.4*e);s.bw=2.4*e;s.ex=.5;
  }));
  if(!last)list.push(poseJob(.32,(u,t,s)=>{msg='根松了一点，缓口气';s.p=[...bs];goal=0;pl.lg=side()*.07*(i+1);biteAt(s,biteB(s),0);s.ex=.4}))}
 return list}
// 扯断或松脱：往后一仰
const recoil=(txt,br)=>poseJob(.85,(u,t,s)=>{msg=txt;s.p=[bs[0]+side()*5*ease(u*4),bs[1]];const z=t*1000,q=z<130?ease(z/130):Math.exp(-(z-130)/240)*cos((z-130)/100);s.hip=1;s.th=mix(-2.5,-15,q);s.bx=-10*q;s.by=2*q;s.hc=[36-22*q,-110-6*q];s.R=-20*q;s.tail=-10*q;s.ex=1;s.ey=.5;s.k=.5*sin(PI*cl(u*2.2))},{end(){me.x=bs[0]+side()*5;me.y=bs[1]}});
// ---------- 吓一跳，跳两下跑路（沿用原来的逃跑） ----------
const jolt=()=>poseJob(.24,(u,t,s)=>{msg='吓一跳';const k=sin(PI*u);s.p=[me.x,me.y-9*k];s.th=-2.5-9*k;s.hc=[34,-113-5*k];s.feet=BX.map(b=>[b,H+10*k,18*k]);s.k=.8*k;s.ex=1;s.F=1;s.tail=10*k});
function hops(){const both=Math.random()<.5,N=2+(Math.random()*3|0),[h0,d0]=both?[23,26]:[45,34],dir=FD,L=[];let x=me.x;for(let i=0;i<N;i++){const k=both?mix(1.2,.6,i/(N-1)):mix(1.1,.7,i/(N-1)),hh0=h0*k,dd=d0*(.4+.6*k)*1.35,tj=.0686*Math.sqrt(hh0);L.push({x,h:hh0,d:dd,tj});x+=dir*S*dd}
 const tc=.12,tot=L.reduce((a,l)=>a+l.tj+tc,0)+.3;return{dur:tot,perch:1,step(t){msg='跳几下跑开';face=dir;const s=stand();s.sx=face;let y=GY0;for(let i=0;i<L.length;i++){const l=L[i];if(t<tc){const v=sin(PI/2*t/tc);s.th=mix(i?4:-2.5,9,v);s.tail=-7*v;s.p=[l.x,y];s.gl=H-10*v;s.feet=BX.map(b=>[b,s.gl,0]);return s}t-=tc;if(t<l.tj){const u=t/l.tj,a=4*u*(1-u),st=both?0:9*a;s.p=[l.x+dir*S*l.d*u,y-S*l.h*a];s.th=mix(mix(9,-9,ease(u*4)),4,ease(u*1.4-.4));s.tail=mix(-7,9*a,ease(u*4));s.feet=[[BX[0]-st,H+4*a,28*a],[BX[1]+st,H-3*a,24*a*(both?1:-.3)]];return s}t-=l.tj}
  const v=1-ease(t/.3);s.p=[x,y];s.gl=H-11*v;s.th=-2.5+11*v;s.tail=-3-7*v;s.feet=BX.map(b=>[b,s.gl,0]);return s},end(){me.x=x;me.y=GY0}}}
let GY0=0;
const flipJob=()=>{GY0=GY;const d=FD;if(face===d)return null;const f0=face;return poseJob(.2,(u,t,s)=>{const c=cos(PI*u),a=4*u*(1-u);s.sx=(u<.5?f0:d)*Math.max(.1,Math.abs(c));s.p=[me.x,me.y-8*a];s.feet=BX.map(b=>[b,H+6*a,14*a])},{end(){face=d}})};
const down=()=>{GY0=GY;if(me.y>GY-4)return null;face=FD;return fly(me.x+FD*rnd(70,110),GY,'fall')};      // 从高处就先扑下来
const run4=()=>[jolt,down,()=>me.y>GY-4?flipJob():null,hops,glance];
const glance=()=>poseJob(2.4,(u,t,s)=>{msg='回头看一眼';s.p=[me.x,me.y];turnHead(s,ease(u*5)*(1-ease((u-.75)/.15)))});
const flyOff=()=>{free();const x=Q.where?Math.min(ww-60,base()[0]+215):base()[0]-Math.min(190,ww*.33);me.x=snap.p[0];me.y=snap.p[1];face=x>=me.x?1:-1;kk=60;cc=2.2;bv=-1.6*face;return fly(x,GY)};
// ---------- 走过去 ----------
function wfoot(p){const A=22;p-=Math.floor(p);if(p<.6)return[A-2*A*p/.6,0,0];const u=(p-.6)/.4;return[-A+2*A*ease(u),-15*sin(PI*u),u<.6?42*sin(PI*u/.6):-12*sin(PI*(u-.6)/.4)]}
function walkTo(){bs=standAt(.25,GY);const x0=side()<0?Math.max(-50,bs[0]-210):Math.min(ww+50,bs[0]+210),D0=Math.abs(bs[0]-x0)/S,v=95,r=.28,dur=D0/v+r;face=-side();free();return{dur,perch:1,step(t){msg='走过去';const d=t<r?v*t*t/2/r:t<dur-r?v*(t-r/2):D0-v*(dur-t)*(dur-t)/2/r,ph=d/(44/.6),m=Math.min(ease(t/r),ease((dur-t)/r)),s=stand();s.sx=face;s.p=[x0+face*S*d,GY];s.gl=H+2.2*m*cos(ph*4*PI+.6);s.th+=1.6*m*sin(ph*2*PI);s.tail+=2.5*m*sin(ph*4*PI);s.feet=[0,1].map(i=>{const f=wfoot(ph+i*.5);return[mix(BX[i],f[0]+(i?8:-1),m),s.gl+f[1]*m,f[2]*m]});return s},end(){me.x=bs[0];me.y=GY}}}
const leafSpot=()=>{const b=base(),h=pl.ripe?(Q.where==1?16:30):(Q.kind=='lettuce'?88:92);bf=Q.where==1&&pl.ripe?.36:pl.ripe?.38:.62;const a=at(bf);return[a[0]+side()*46,a[1]+54]};
const leafLand=()=>comeFly(()=>{bs=leafSpot();return bs},()=>{});
const freeze=()=>{const q0=leafSpot();bs=q0;return null};
const goTug=()=>Q.where==1?[leafLand,freeze]:[walkTo];
const A={topB:()=>{plant('bloom');seq=[topLand,sag,dropOff,()=>{face=1;return fly(me.x+rnd(90,120),GY,'fall')},()=>{GY0=GY;return hops()},glance]},
 topR:()=>{plant('ripe');A2()},
 bite:()=>{plant('bloom');seq=[leafLand,freeze,()=>reach('落在菜叶上，咬住花茎'),...tugs(1,1).map(j=>()=>j),()=>{snapStalk(side());return recoil('花茎自己就折了')},...run4()]},
 cling:()=>{plant('bloom');seq=[clingLand,clingHold,flyOff,glance]},
 tug:()=>{plant('ripe');seq=[...goTug(),()=>reach('张嘴咬住干枯的花茎'),...tugs(Q.tugs,1).map(j=>()=>j),()=>{topple(side());return recoil('根部断了，整根倒下来')},...run4()]},
 give:()=>{plant('ripe');seq=[...goTug(),()=>reach('张嘴咬住干枯的花茎'),...tugs(Math.min(2,Q.tugs),0).map(j=>()=>j),()=>{pl.lk=34;pl.lc=1.5;pl.lg=side()*.16;pl.lv-=side()*.5;pl.st='shed';pl.t=0;return recoil('扯不动，松口算了')},()=>poseJob(1.6,(u,t,s)=>{msg='看着它晃，没意思';s.p=[me.x,me.y];s.ex=.8;s.ey=-.7*ease(u*4)}),...(Q.where==1?[flyOff]:[()=>flipJob()]),glance]},
 re:()=>{plant('bloom');snapStalk(1);bits=[];pl.a=2.45;pl.av=0;pl.t=Q.stop*.7;seq=[];job=null;me.x=Q.where?Math.min(ww-60,230):base()[0]-150;me.y=GY;face=Q.where?-1:1}};
let lastRipe=0;const A2=()=>{seq=[()=>{const j=topDry();FD=Q.where?1:-1;return j},teeter,dropOff,()=>{face=FD;return fly(me.x+FD*rnd(90,120),GY,'fall')},()=>{GY0=GY;return hops()},glance]};
const next=()=>{job=null;while(!job&&seq.length){const j=seq.shift()();if(j){job=j;job.t=0}}};
function tick(dt){const d=dt/1000;T+=dt;plantStep(d);if(!job)next();
 let s;if(job){const j=job;j.t+=d;if(j.t>=j.dur){V.still=0;j.end&&j.end();next();s=job?job.step(0,.001):stand()}else s=j.step(j.t,d)}
 else{s=stand();const b=sin(T/620);s.th+=.5*b;s.tail+=1.2*b;s.gl+=.9*b;s.feet=BX.map(f=>[f,s.gl,0])}
 s=soft(s);snap=s;seedStep(d);
 const line=job?(job.perch?msg:label):pl.st=='broken'?`花折了，停 ${Math.max(0,Math.ceil(Q.stop-pl.t))} 秒`:pl.st=='re'?`重新抽薹开花 ${Math.round(pl.sb*100)}%，一共 90 秒`:pl.st=='shed'?'菜接着枯萎':'';if(q('t1').textContent!==line)q('t1').textContent=line}
let given=new Set();
function render(){const d=(devicePixelRatio||1)*zz,[a,b]=base();cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,ww,hh);cx.save();cx.beginPath();cx.rect(Q.where?14:0,-99,ww+99,GY+99);cx.clip();cx.translate(a,b);const t=Cabbage.drawPlant(cx,plantOpt());cx.restore();
 if(t.top){tip=[a+t.top.x,b+t.top.y];stk=t.at.map(v=>[a+v[0],b+v[1]])}
 if(pl.ripe&&pl.rel>0)t.forEach((h,i)=>{if(h.h<pl.rel&&!given.has(i)){given.add(i);if(i%2==0)spawn(h)}});else if(!pl.ripe)given.clear();
 sx2.setTransform(d,0,0,d,0,0);sx2.clearRect(0,0,ww,hh);for(const s of seeds){sx2.save();sx2.translate(s.x,s.y);if(s.on){sx2.rotate(1.1*(s.ph>3?1:-1));sx2.translate(0,-3)}else sx2.rotate(s.r);if(s.l){for(const[c,w]of[['rgba(120,130,125,.55)',2],['#fff',.9]]){sx2.strokeStyle=c;sx2.lineWidth=w;sx2.beginPath();sx2.moveTo(0,0);sx2.lineTo(0,-7);for(let i=-4;i<=4;i++){sx2.moveTo(0,-7);sx2.lineTo(sin(i*.3)*8,-7-cos(i*.3)*7)}sx2.stroke()}sx2.fillStyle='#8a6d4a';sx2.beginPath();sx2.ellipse(0,2,1.6,4,0,0,7);sx2.fill()}else{sx2.fillStyle='#8a4f2a';sx2.strokeStyle='#5a3218';sx2.lineWidth=.6;sx2.beginPath();sx2.arc(0,0,2.5,0,7);sx2.fill();sx2.stroke()}sx2.restore()}
 for(const p of bits){sx2.save();sx2.globalAlpha=Math.min(1,(1.8-p.t)*2);sx2.translate(p.x,p.y);sx2.rotate(p.r);if(p.st){for(const[c,w]of[['#7a5c30',2],['#d9bf85',1.1]]){sx2.strokeStyle=c;sx2.lineWidth=w;sx2.beginPath();sx2.moveTo(-p.st/2,0);sx2.lineTo(p.st/2,0);sx2.stroke()}sx2.restore();continue}sx2.fillStyle='#fad628';sx2.strokeStyle='#c4920e';sx2.lineWidth=.5;sx2.beginPath();sx2.ellipse(0,0,3.4,2,0,0,7);sx2.fill();sx2.stroke();sx2.restore()}
 draw(c1,snap);q('fl').setAttribute('d',(Q.where!=1?`M0 ${GY}H${ww}V${hh}H0Z`:`M0 ${GY}H${ww}V${hh}H0Z`)+(Q.where?`M0 0H14V${hh}H0Z`:''))}
const c1=make(q('a1'));let snap=null;
const pick=(a,v)=>document.querySelectorAll(`[data-${a}]`).forEach(b=>b.setAttribute('aria-pressed',b.dataset[a]==v));let lastA='topB';
const play=a=>{lastA=a;job=null;given.clear();free();if(a!='cling')lastRipe=['topR','tug','give'].includes(a);run=true;q('play').textContent='暂停';plant(['topR','tug','give'].includes(a)?'ripe':'bloom');render();A[a]();render()};
document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>play(b.dataset.a));
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{Q.kind=b.dataset.k;pick('k',Q.kind);save();play(lastA)});
document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{Q.where=+b.dataset.w;pick('w',Q.where);save();fit();play(lastA)});pick('k',Q.kind);pick('w',Q.where);
q('play').onclick=()=>{run=!run;q('play').textContent=run?'暂停':'继续'};
q('cb').onclick=async()=>{try{await navigator.clipboard.writeText('乌鸦弄花参数 '+JSON.stringify(Q));q('cb').textContent='已复制'}catch{q('cb').textContent='复制失败'}setTimeout(()=>q('cb').textContent='复制参数',1500)};
fit();plant('bloom');me.x=-80;me.y=40;snap=stand();render();new ResizeObserver(()=>{fit();render()}).observe(q('st'));const r0=run;play('topB');if(!r0){run=false;q('play').textContent='继续'}
let last=performance.now();function frame(t){requestAnimationFrame(frame);let dt=Math.min(50,Math.max(0,t-last));if(dt<14)return;last=t;if(run){while(dt>0){const d=Math.min(12,dt);tick(d);dt-=d}render()}}requestAnimationFrame(frame);
window.__p={tick,render,A,Q,play,fit,get:()=>({pl,job,seq,snap,bx,seeds,msg,label,tip}),run:v=>run=v};
