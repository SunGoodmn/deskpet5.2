const DEF={neck:64,down:.34,up:.36,gap:26,way:20,full:8,hit:100,fly:40,joy:100,look:1.1,speed:1,zoom:2.2,kind:'cabbage',mv:''},Q={...DEF};
const SD=[['neck','脖子最多伸多长',44,84,2,v=>Math.round(v/64*100)+'%'],['down','低头一次用多久',.15,1,.01,v=>v.toFixed(2)+' 秒'],['up','吞一颗用多久',.15,1,.01,v=>v.toFixed(2)+' 秒'],['way','抬头看看再吞的几率',0,100,5,v=>v+'%'],['full','大概吃几颗就饱',2,20,1,v=>v+' 颗'],['hit','啄得多大力',50,160,5,v=>v+'%'],['fly','换地方用飞的几率',0,100,5,v=>v+'%'],['joy','欢快程度',0,200,10,v=>v+'%'],['speed','播放速度',.2,3,.1,v=>'× '+v.toFixed(1)],['zoom','画面放大',1.2,3.4,.1,v=>v.toFixed(1)+' 倍']];
try{const o=JSON.parse(localStorage.getItem('seed2')||'{}');for(const k in DEF)if(typeof o[k]===typeof DEF[k]&&k!=='speed')Q[k]=o[k]}catch{}
const save=()=>{try{localStorage.setItem('seed2',JSON.stringify(Q))}catch{}};
q('sl').innerHTML=SD.map(d=>`<label for="${d[0]}"><span>${d[1]}</span><output id="${d[0]}o"></output><input id="${d[0]}" type="range" min="${d[2]}" max="${d[3]}" step="${d[4]}"></label>`).join('');
const sync=()=>{for(const d of SD){q(d[0]).value=Q[d[0]];q(d[0]+'o').textContent=d[5](Q[d[0]])}};for(const d of SD)q(d[0]).oninput=e=>{Q[d[0]]=+e.target.value;if(d[0]=='zoom')fit();sync();save()};sync();
let snap=null,ww=400,hh=180,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,seeds=[],held=null,msg='',seq=[],force=null;
function fit(){const r=q('sv').getBoundingClientRect(),z=Math.min(Q.zoom,r.width/250);ww=r.width/z;hh=r.height/z;GY=hh-16;q('sv').setAttribute('viewBox',`0 0 ${ww} ${hh}`);q('fl').setAttribute('d',`M0 ${GY}H${ww}V${hh}H0Z`);if(snap)snap.p[1]+=GY-me.y;me.y=GY;me.x=Math.max(30,Math.min(ww-30,me.x));for(const s of seeds){s.x=Math.max(8,Math.min(ww-8,s.x));if(s.on)s.y=GY}}
const sow=(x,y)=>seeds.push({x,y,vy:0,on:0,ph:Math.random()*6.3,l:Q.kind=='lettuce'});
const shape=(l,k=1)=>l?`<g stroke="#7d8782" stroke-width="1.5" opacity=".6"><path d="M0 0V-7M0 -7L-7 -11M0 -7L-4 -13M0 -7V-14M0 -7L4 -13M0 -7L7 -11"/></g><path d="M0 0V-7M0 -7L-7 -11M0 -7L-4 -13M0 -7V-14M0 -7L4 -13M0 -7L7 -11" stroke="#fff" stroke-width=".8"/><ellipse cy="2" rx="1.6" ry="4" fill="#a98f63" stroke="#6b5632" stroke-width=".4"/>`:`<circle r="2.6" fill="#8a4f2a" stroke="#4f2c14" stroke-width=".5"/><circle cx="-.8" cy="-.9" r=".7" fill="#c98a5a"/>`;
const drawS=(s,k=1)=>`<g transform="translate(${s.x.toFixed(2)} ${(s.y-(s.on?(s.l?1.6:2.4)*k:0)).toFixed(2)}) rotate(${s.on?(s.l?70*(s.ph>3?1:-1):0):s.r||0}) scale(${k.toFixed(3)})">${shape(s.l)}</g>`;

// ---------- 姿势：脚不动，身子绕胯弯，脖子和头把剩下的距离补上 ----------
const BK=[64,14],rot2=(v,a)=>[v[0]*cos(a)-v[1]*sin(a),v[0]*sin(a)+v[1]*cos(a)],L2W=(s,l)=>[s.p[0]+S*s.sx*(l[0]-6.5),s.p[1]+S*(l[1]-s.gl)];
const inBeak=(s,t)=>{const y=(s.ps||0)/DEG,v=rot2([mix(14,63,t)*cos(y),mix(7,14.5,t)],(s.R||0)/DEG);return L2W(s,[s.hc[0]+v[0],s.hc[1]+v[1]])};
const UP={P:-2.5,x:36,y:-110,R:0};let cur={...UP};
const J0=()=>Q.joy/100,lxOf=(x,mx=me.x,f=face)=>(x-mx)/(S*f)+6.5,maxX=()=>43+Math.sqrt((Q.neck+62)**2-78*78)*.95,MINX=16;
function body(s,c){const v=rot2([13,-48],c.P/DEG),nb=[5+v[0],-36+v[1]],d=[c.x-nb[0],c.y-nb[1]],l=Math.hypot(...d)||1,m=Math.min(l,Q.neck+4);s.hip=1;s.th=c.P;s.hc=[nb[0]+d[0]/l*m,nb[1]+d[1]/l*m];s.R=c.R;s.tail=-3+.45*Math.max(0,c.P);cur={P:c.P,x:s.hc[0],y:s.hc[1],R:c.R};return s}
// 嘴尖要到 lx：身子弯多少、嘴朝哪边，挑最省力的
function reach(lx,y=H-3,jit=0){const f=(lx-MINX)/(maxX()-MINX),pp=9+25*cl(f),rp=mix(104,34,cl(f))+jit;let b=1e9,o=null;for(let P=2;P<=40;P+=2){const v=rot2([13,-48],P/DEG),nb=[5+v[0],-36+v[1]];for(let R=10;R<=122;R+=3){const t=rot2(BK,R/DEG),x=lx-t[0],yy=y-t[1],m=Math.hypot(x-nb[0],yy-nb[1]);const c=(m>Q.neck?(m-Q.neck)*9:0)+(m<27?(27-m)*3:0)+(m-42)**2*.012+(P-pp)**2*.03+(R-rp)**2*.012+(yy>-15?(yy+15)*5:0)+(x<nb[0]-12?(nb[0]-12-x)*1.2:0);if(c<b){b=c;o={P,x,y:yy,R}}}}return o}
const lerp=(a,b,k,kb=k)=>({P:mix(a.P,b.P,kb),x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),R:mix(a.R,b.R,k)});
const J=(dur,f,end)=>({dur,step(t,dt){const s=stand();s.sx=face;s.p=[me.x,GY];return f(Math.min(1,t/dur),t,s,dt)||s},end});
const wag=(s,k=1)=>{s.tail+=5*k*J0()*sin(T/48);s.ts+=5*k*J0()};
let aim=null,down=null,eaten=0,belly=0,lim=8,toys=0,nap=0;
const HT=()=>held.l?.95:.86;
// ---------- 吃：探过去、夹住、往上一甩吞掉 ----------
const goDown=()=>{const a={...cur},d=down=reach(lxOf(aim.x),H-3,rnd(-9,9)),far=Math.hypot(d.x-a.x,d.y-a.y),D=Q.down*(.62+.38*cl(far/90));return J(D,(u,t,s)=>{msg=lxOf(aim.x)>95?'脚不动，脖子伸长了去够':lxOf(aim.x)<40?'脚边这颗，低头就是':'低头去夹';const k=ease(u),c=lerp(a,d,k,ease(cl(u*1.15)));c.x+=4*sin(PI*k);c.y-=5*sin(PI*k)*(far<50?1.6:.4);body(s,c);s.k=Q.gap/100*ease((u-.4)/.4);s.ex=.7;s.ey=.6;wag(s,.7)})};
const nip=()=>J(.13,(u,t,s)=>{body(s,{...down,y:down.y+1.5*sin(PI*u)});s.k=Q.gap/100*mix(1,.4,ease(u/.6));s.ex=.7;s.ey=.6;aim.k=mix(1,.55,ease(u*1.4));if(u>.45&&!held){held=aim;aim.gone=1;held.t=1}if(held)held.t=mix(1,HT(),ease((u-.45)/.55));wag(s,.7)});
const toss=()=>{const a={...cur},d={P:a.P*.62,x:a.x-7,y:a.y-rnd(20,30),R:Math.max(4,a.R-rnd(30,46))};return J(Q.up,(u,t,s)=>{msg='一甩头吞下去';const k=u<.55?ease(u/.55):1-.28*ease((u-.55)/.45);body(s,lerp(a,d,k));s.k=u<.5?Q.gap/100*mix(.4,1.5,ease(u/.4)):Q.gap/100*1.5*(1-ease((u-.5)/.22));s.gl+=2.2*J0()*Math.abs(sin(PI*2*u));s.ex=.5;if(held){held.t=mix(HT(),.1,ease(cl((u-.08)/.42)));held.k=.55*(1-ease(cl((u-.26)/.24)))}wag(s)},()=>{held=null;eaten++;belly++})};
const liftHold=()=>{const a={...cur};return J(Q.up*1.3,(u,t,s)=>{msg='夹着种子抬起头';body(s,lerp(a,{...UP,R:-4},ease(u)));s.k=Q.gap/100*.4;held.t=HT();held.k=.55;wag(s)})};
const lookLR=()=>J(Q.look,(u,t,s)=>{msg='嘴夹着，左右看看';const y=u<.42?ease(u/.12)*(1-ease((u-.34)/.08)):-ease((u-.42)/.12)*(1-ease((u-.88)/.12));body(s,{...UP,x:36-3*Math.abs(y),y:-110-Math.abs(y),R:-4});s.ps=55*y;s.k=Q.gap/100*.4;s.ex=.3;held.t=HT();held.k=.55;wag(s,.6)});
const gulp=()=>J(.34,(u,t,s)=>{msg='头一撤，松口，吞了';const back=u<.36?ease(u/.36):1-ease((u-.36)/.3),fw=sin(PI*cl((u-.5)/.5));body(s,{P:-2.5,x:36-11*back+4*fw,y:-110-2*back,R:-4-9*back+4*fw});s.k=u<.62?mix(Q.gap/100*.4,.55,ease(u/.28)):.55*(1-ease((u-.62)/.2));
 if(held){if(u<.2)held.t=HT();else{if(!held.free)held.free=[...inBeak(s,HT())];const v=(u-.2)/.42,m=inBeak(s,.12),z=ease(cl(v));held.w=[mix(held.free[0],m[0],z),mix(held.free[1],m[1],z)-2.2*sin(PI*cl(v))];held.k=.55*(1-ease(cl(v*1.5-.5)));if(v>=1)held=null}}s.ex=.5},()=>{held=null;eaten++;belly++});
const rise=(txt,dur=.17)=>{const a={...cur};return J(dur,(u,t,s)=>{msg=txt;body(s,lerp(a,UP,ease(u)));s.ex=.8;wag(s)})};
// ---------- 换地方：小飞一步、双脚蹦、前后脚跳 ----------
const flip=d=>{const f0=face;return J(.2,(u,t,s)=>{msg='一蹦转个身';const c=cos(PI*u),a=4*u*(1-u);s.sx=(u<.5?f0:d)*Math.max(.1,Math.abs(c));s.p=[me.x,GY-8*a];body(s,UP);s.feet=BX.map(b=>[b,H+6*a,16*a]);wag(s)},()=>{face=d})};
function flutter(x1){const x0=me.x,D=Math.abs(x1-x0),dir=x1>=x0?1:-1,h=mix(20,40,cl(D/170)),TA=.36+D/300,n0=Math.max(2,Math.round(TA*4.6)),t0=.13,t2=.24;return J(t0+TA+t2,(u,t,s)=>{msg='小飞一步，赶紧吃那边的';
 if(t<t0){const v=ease(t/t0);body(s,{P:mix(-2.5,12,v),x:36+2*v,y:-110+10*v,R:4*v});s.gl=H-15*v;s.feet=BX.map(b=>[b,s.gl,0]);s.F=1-.6*v;s.w=.93;s.an=40;setWing(1);return}
 t-=t0;if(t<TA){const v=t/TA,a=1-Math.pow(Math.abs(2*v-1),2.2),x=mix(x0,x1,mix(v,ease(v),.35)),w=.93+v*n0,b=sin(2*PI*(w-.3)),e=ease(v/.18),z=ease((v-.72)/.28);body(s,{P:mix(12,mix(2,-17,z),e),x:mix(38,44,e)-5*z,y:mix(-100,-105,e)-6*z,R:mix(4,-6,e)+8*z});s.p=[x,GY-h*a-2.2*b*a];s.gl=H;s.F=.4*(1-ease(v/.12));s.w=w;s.an=mix(40,mix(28,54,z),e);setWing(mix(1.05,.95,z));s.ts=mix(26,80,z);s.tail+=12*z;s.off=1;s.hp=mix(.8,.3,z);const k=ease(v/.25)*(1-z);s.feet=BX.map((f,i)=>[mix(f+8*z,-22+i*10,k),mix(H,-14,k),mix(-10*z,55,k)]);s.ex=.9;s.ey=.6;return}
 t-=TA;const v=t/t2,q1=sin(PI*cl(v*1.3))*(1-v*.4);body(s,{P:mix(-17,-2.5,ease(v*2.2))+11*q1,x:mix(39,36,v),y:-110+7*q1,R:2*(1-v)});s.p=[x1,GY];s.gl=H-10*q1;s.feet=BX.map(b=>[b,s.gl,0]);s.F=cl(v*1.25);s.w=.93;s.an=mix(54,38,v);s.ts=mix(80,14,ease(v));setWing(1)},()=>{me.x=x1;cur={...UP}})}
// both：两只脚一起蹦；否则一前一后，像小跑着跳
function hop(x1,both){const x0=me.x,D=Math.abs(x1-x0),dir=x1>=x0?1:-1,N=Math.max(1,Math.round(D/(both?25:30))),L=[];const tc=both?.075:.035;let tot=0;for(let i=0;i<N;i++){const h=(both?27:17)*(1+.35*J0()*(Math.random()-.3)),tj=(both?.066:.07)*Math.sqrt(h*(.7+.5*Math.min(1.4,D/N/25)));L.push({h,tj});tot+=tj+tc}tot+=.1;const d=D/N;
 return J(tot,(u,t,s)=>{msg=both?'蹦蹦跳跳过去':'前后脚跳过去';s.ex=.8;s.ey=.4;for(let i=0;i<N;i++){const l=L[i],xa=x0+dir*d*i;if(t<tc){const v=sin(PI/2*t/tc);body(s,{P:mix(i?5:-2.5,10,v),x:37,y:-110+6*v,R:3*v});s.p=[xa,GY];s.gl=H-(both?10:6)*v;s.feet=BX.map((b,j)=>[b+(both?0:(j?9:-7)*(i?1:v)),s.gl,0]);wag(s,.5);return}t-=tc;
  if(t<l.tj){const v=t/l.tj,a=4*v*(1-v);body(s,{P:mix(mix(10,-9,ease(v*3.5)),5,ease(v*1.5-.5)),x:37+2*a,y:mix(-104,-113,a),R:-4*a+4*v});s.p=[xa+dir*d*v,GY-S*l.h*a];s.gl=mix(H-(both?10:6)*(1-ease(v*4)),H,.5);s.tail=mix(-7,11*a,ease(v*4))-3;
   if(both)s.feet=BX.map(b=>[b-6*a+3*v,H+3*a,30*a*(1-v*.5)]);else s.feet=BX.map((b,j)=>{const e=j?cl(v/.72):cl((v-.28)/.72),up=sin(PI*e),st=(j?9:-7);return[b+st-(j?-1:1)*9*a,H+S*0+(v<.28&&!j||v>.72&&j?2*S*l.h*a*.5:0)-7*up*(j?1:.6),up*(j?-16:34)]});return}t-=l.tj}
  const v=ease(t/.1);body(s,{P:mix(9,-2.5,v),x:36,y:mix(-105,-110,v),R:0});s.p=[x1,GY];s.gl=H-9*(1-v);s.feet=BX.map((b,j)=>[b+(both?0:(j?9:-7)*(1-v)),s.gl,0])},()=>{me.x=x1;cur={...UP}})}
const goTo=x1=>{const D=Math.abs(x1-me.x);if(D<14)return hop(x1,true);if(Q.mv=='fly'||(!Q.mv&&D>34&&Math.random()*100<Q.fly))return flutter(x1);return hop(x1,Q.mv=='both'||(!Q.mv&&Math.random()<.5))};
// ---------- 吃饱了：一只爪子踩住，用力啄着玩 ----------
const HX=46;let stepK=0;
const foot=(s,k,lift=0)=>{s.feet=[[BX[0],s.gl,0],[mix(BX[1],HX-11,k),s.gl-lift-3*k,-6*k-lift]]};
const pin=()=>J(.3,(u,t,s)=>{msg='吃饱了，伸爪子踩住一颗';const k=ease(u);body(s,{P:-2.5+7*k,x:36+6*k,y:-110+16*k,R:42*k});foot(s,k,20*sin(PI*u));s.ex=.8;s.ey=.9});
function peckHard(n0,last){const a={...cur},hi={P:-11,x:27,y:-120,R:-4},d=reach(HX+2,H-6),F=Q.hit/100,tu=.17/Math.sqrt(F),td=.065,th=.1;let did=0;return J(tu+td+th,(u,t,s)=>{msg='按在地上，使劲啄，就是不吃';stepK=1;let c;if(t<tu){c=lerp(a,{...hi,P:-2.5+(hi.P+2.5)*F,y:-110-10*F},ease(t/tu))}else if(t<tu+td){const v=(t-tu)/td;c=lerp({...hi,P:-2.5+(hi.P+2.5)*F,y:-110-10*F},d,v*v)}else{const v=(t-tu-td)/th,b=Math.exp(-v*3)*cos(v*9);c={...d,x:d.x+2.5*F*(1-b)*.4,y:d.y-7*F*sin(PI*v),P:d.P-3*F*sin(PI*v)};if(!did){did=1;chips(3+4*F);aim.q=1;shake=1}}
  body(s,c);foot(s,1);s.bl=Math.max(s.bl,t>tu+td*.6?.75:0);s.bw=3;s.ex=.6;s.ey=.8;s.tail-=t<tu?0:8*F},()=>{if(last&&!aim.fly){aim.fly=1;aim.vx=face*rnd(50,110);aim.vy=-rnd(50,95);aim.on=0;aim.toy=1}})}
const unpin=()=>{const a={...cur};return J(.34,(u,t,s)=>{msg='啪，崩飞了';const k=ease(u);body(s,lerp(a,UP,k));foot(s,1-k,12*sin(PI*u));s.ex=1;s.ey=-.2+.8*u;wag(s)})};
const glee=()=>J(.62,(u,t,s)=>{msg='乐得原地蹦两下';const v=(u*2)%1,a=4*v*(1-v);body(s,{P:-2.5-6*a,x:36,y:-110-3*a,R:-5*a});s.p=[me.x,GY-9*a*J0()];s.feet=BX.map(b=>[b,H+3*a,20*a]);s.ro=14*sin(PI*2*u);s.k=.35*a;wag(s,1.5)});
const tilt=()=>{const g=Math.random()<.5?1:-1;return J(.55,(u,t,s)=>{msg='歪头瞅瞅';body(s,{P:0,x:37,y:-107,R:14*sin(PI*u)});s.ro=20*g*sin(PI*u);s.ex=.7;s.ey=.7;wag(s,.6)})};
let chip=[],shake=0;const chips=n0=>{for(let i=0;i<n0;i++)chip.push({x:aim.x+rnd(-2,2),y:GY-1,vx:rnd(-60,60),vy:rnd(-75,-20),t:0})};
// ---------- 打算 ----------
const live=()=>seeds.filter(s=>s.on&&!s.gone&&!s.toy),inR=(s,x=me.x,f=face)=>{const l=lxOf(s.x,x,f);return l>=MINX&&l<=maxX()};
function spot(want){let b=-1e9,o=null;const v=live();for(const s of v)for(const f of[1,-1])for(const w of want){const x=s.x-f*S*(w-6.5);if(x<24||x>ww-24)continue;const n0=v.filter(z=>inR(z,x,f)).length,D=Math.abs(x-me.x),c=Math.min(6,n0)-D/75-(f!==face?.5:0)-((x-me.x)*f<-8?.7:0);if(c>b){b=c;o={x,f,s}}}return o}
const travel=p=>{const o=[],d=p.x>=me.x?1:-1,D=Math.abs(p.x-me.x);let f=face;if(D>5){if(D>16&&d!==f){o.push(()=>flip(d));f=d}o.push(()=>goTo(p.x))}if(p.f!==f)o.push(()=>flip(p.f));return o};
function planE(){const v=live();if(!v.length)return[];const upd=cur.y>-104||cur.P>3,o=[];
 if(force==3||(!force&&belly>=lim)){if(toys>=(force==3?99:2)){belly=0;toys=0;lim=Math.max(2,Math.round(Q.full*rnd(.75,1.25)));nap=T+3500;return[()=>rise('饱了，歇会儿',.3),glee]}
  const p=spot([HX]);if(!p){if(!force){belly=0;nap=T+1500}return[]}if(upd)o.push(()=>rise(toys?'再来一颗':'吃饱了',.22));if(!toys&&force!=3)o.push(glee);o.push(...travel(p),()=>{aim=p.s;return null},tilt,pin);const n0=3+(Math.random()*4|0);for(let i=0;i<n0;i++)o.push(()=>peckHard(i,i==n0-1));o.push(unpin,()=>{toys++;return Math.random()<.5?glee():tilt()});return o}
 let near=v.filter(s=>inR(s));if(!near.length){if(upd)o.push(()=>rise('这块吃完了，看看哪儿还有'));const p=spot([52,80]);if(!p)return[];o.push(...travel(p));o.push(()=>null);return o}
 const bx=inBeak(snap||stand(),1)[0];aim=near.sort((a,b)=>Math.abs(a.x-bx)-Math.abs(b.x-bx))[0];
 const w=force||(Math.random()*100<Q.way?2:1);return[goDown,nip,...(w==2?[liftHold,lookLR,gulp]:[toss])]}
function tick(dt){const d=dt/1000*Q.speed;T+=dt*Q.speed;for(const s of seeds)if(!s.on){if(s.fly){s.vy+=420*d;s.x+=s.vx*d;if(s.x<8||s.x>ww-8){s.vx*=-.5;s.x=Math.max(8,Math.min(ww-8,s.x))}}else if(s.l){s.vy+=(26-s.vy)*d*3;s.x+=sin(T/500+s.ph)*8*d;s.r=sin(T/600+s.ph)*10}else s.vy+=420*d;s.y+=s.vy*d;if(s.y>=GY){s.y=GY;if(s.fly&&s.vy>30){s.vy*=-.35;s.vx*=.55}else{s.on=1;s.fly=0}}}
 for(const c of chip){c.t+=d;c.vy+=380*d;c.x+=c.vx*d;c.y=Math.min(GY,c.y+c.vy*d)}chip=chip.filter(c=>c.t<.5);for(const s of seeds)if(s.q)s.q=Math.max(0,s.q-d*9);
 seeds=seeds.filter(s=>!s.gone||s===aim);let s,i=0;while(!job&&i++<12){if(!seq.length){if(T<nap)break;seq=planE();if(!seq.length)break}job=seq.shift()();if(job)job.t=0}
 if(job){const j=job;j.t+=d;if(j.t>=j.dur){s=j.step(j.dur,d);j.end&&j.end();job=null}else s=j.step(j.t,d)}
 else{s=stand();s.sx=face;s.p=[me.x,GY];const b=sin(T/620),k=1-Math.exp(-d*9);body(s,{P:mix(cur.P,-2.5+.5*b,k),x:mix(cur.x,36,k),y:mix(cur.y,-110,k),R:mix(cur.R,0,k)});s.tail+=1.2*b;s.gl+=.9*b;s.feet=BX.map(f=>[f,s.gl,0]);wag(s,.25);msg=T<nap?'饱了，歇会儿':seeds.some(z=>!z.gone&&!z.toy)?'':eaten?'没得吃了，再撒一点？':'点一下地面，撒几颗种子'}
 // 换动作时 0.09 秒接过去
 if(job!==lastJ){lastJ=job;bl0=snap&&snap.sx*s.sx>0?{...snap,hc:[...snap.hc]}:null;blT=0}blT+=d;if(bl0){const u=ease(blT/.09);if(u>=1)bl0=null;else{for(const k of['th','tail','ts','R','an','hp','gl'])s[k]=mix(bl0[k],s[k],u);s.hc=[mix(bl0.hc[0],s.hc[0],u),mix(bl0.hc[1],s.hc[1],u)]}}
 snap=s}
let lastJ=null,bl0=null,blT=0;
const c1=make(q('a1'));
function render(){draw(c1,snap);q('sd').innerHTML=seeds.filter(s=>!s.gone).map(s=>s.q?`<g transform="translate(${s.x.toFixed(2)} ${GY}) scale(${1+.35*s.q} ${1-.4*s.q}) translate(${(-s.x).toFixed(2)} ${-GY})">${drawS(s,s.k??1)}</g>`:drawS(s,s.k??1)).join('');
 let h='';if(held&&held.gone){const p=held.w||inBeak(snap,held.t??1),a=Math.max(0,held.k??.55);if(a>.02)h=`<g transform="translate(${p[0].toFixed(2)} ${p[1].toFixed(2)}) scale(${a.toFixed(3)})">${shape(held.l)}</g>`}
 for(const c of chip)h+=`<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="1" fill="#8f8266" opacity="${(1-c.t*2).toFixed(2)}"/>`;q('hs').innerHTML=h;
 if(q('t1').textContent!==msg)q('t1').textContent=msg}

const mark=()=>{document.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed',(+b.dataset.f||null)===force));document.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==Q.kind));document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==Q.mv))};
const go=()=>{run=true;q('play').textContent='暂停'},scatter=(n0,c=rnd(50,ww-50),w=26)=>{for(let i=0;i<n0;i++)sow(Math.max(10,Math.min(ww-10,c+rnd(-w,w))),rnd(-30,30))};
const spread=()=>{const w=ww<200?2:3;for(let i=0;i<w;i++)scatter(4,ww*(i+.5)/w)};
document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{force=+b.dataset.f||null;toys=0;nap=0;belly=0;for(const s of seeds)s.toy=0;mark();go();if(live().length<3)spread()});
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{Q.mv=b.dataset.m;mark();save();go();if(live().length<3)spread()});
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{Q.kind=b.dataset.k;for(const s of seeds)s.l=Q.kind=='lettuce';mark();save()});
q('sow').onclick=()=>{spread();go()};q('slow').onclick=()=>{Q.speed=Q.speed<=.35?1:.3;sync()};q('play').onclick=()=>{run=!run;q('play').textContent=run?'暂停':'继续'};
q('sv').onclick=e=>{const r=q('sv').getBoundingClientRect(),x=(e.clientX-r.left)/r.width*ww,y=Math.min(GY-20,(e.clientY-r.top)/r.height*hh);for(let i=0;i<3;i++)sow(Math.max(8,Math.min(ww-8,x+rnd(-12,12))),y+rnd(-8,8));go()};
q('cb').onclick=async()=>{try{await navigator.clipboard.writeText('乌鸦吃种子参数 '+JSON.stringify(Q));q('cb').textContent='已复制'}catch{q('cb').textContent='复制失败'}setTimeout(()=>q('cb').textContent='复制参数',1500)};
me.x=60;fit();new ResizeObserver(fit).observe(q('sv'));lim=Q.full;mark();for(let i=0;i<14;i++){const w=[.24,.5,.8][i%3];seeds.push({x:cl(w+rnd(-.07,.07))*ww,y:GY,vy:0,on:1,ph:rnd(0,6),l:Q.kind=='lettuce'})}if(!run)q('play').textContent='继续';tick(1);render();
let last=performance.now();function frame(t){requestAnimationFrame(frame);let dt=Math.min(50,Math.max(0,t-last));if(dt<14)return;last=t;if(run){while(dt>0){const d=Math.min(12,dt);tick(d);dt-=d}render()}}requestAnimationFrame(frame);
window.__s={tick,render,Q,reach,maxX,run:v=>run=v,set:(f,l,xs,mv='')=>{force=f;Q.mv=mv;Q.kind=l?'lettuce':'cabbage';seeds=[];held=null;job=null;seq=[];belly=toys=nap=0;me.x=70;face=1;cur={...UP};for(const x of xs)seeds.push({x:70+S*(x-6.5),y:GY,on:1,ph:4,l:!!l})},add:()=>spread(),get:()=>({seeds,held,job,snap,msg,eaten,me})};
