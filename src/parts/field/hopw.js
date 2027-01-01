// ================== 绿蚂蚱的动作：站、走、跳、张翅飞、啃草、啃叶子、擦触角 ==================
// mkHop(编号, 大小) 造一只；夏天场上 1–6 只，大小各差一点。
// 剧本是生成器，一帧喂一次 dt。x,y 是脚下的原点（世界单位），身子和脚都在局部里（Hop 的单位，乘 S 变成世界单位）。
// 走路照蝗虫：三脚着地轮换；后腿步子大，前中腿走两步它才走一步。
const HopK={size:4.5,far:1},mkHop=(id=0,sz=1)=>{const{sin,cos,PI,abs,min,max,hypot,sqrt,sign}=Math,cl=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,u)=>a+(b-a)*u,ez=u=>{u=cl(u);return u*u*(3-2*u)},rnd=(a=0,b=1)=>a+Math.random()*(b-a);
const K=HopK;let W=0,H=0,t=rnd(0,20),job=null,env={top:()=>0},msg='',tint=0,pr=null,sink=0,q=null,x=0,y=0,dir=1,fx=1,out=true,lift=0,air=0,plan=null,auto=true;
const S=()=>K.size*5/100*sz;
const P0={...Hop.REST(),F:null},P=(k,o)=>({...P0,...(Hop.POSE[k]||{}),...o});
const AIR={x:4,y:-56,rot:-12,hind:[-50,-46],hta:172,mid:[-8,-42],mta:188,front:[30,-42],fta:112,ant:[-14,-30],antc:6,far:4},
 LAND={x:2,y:-40,rot:4,hind:[-34,-16],hta:178,mid:[4,-10],mta:176,front:[46,-12],fta:20,ant:[-26,-46],antc:10},
 GROOM={y:-20,rot:-3,head:9,front:[47,-17],fta:-66,ant:[4,-46],antc:26};
const NUM=['x','y','rot','head','antc','hta','mta','fta','wing','hw','abd','palp','jaw','far'],ARR=['ant','hind','mid','front'];
const lerp=(a,b,u)=>{const o={F:null};for(const k of NUM)o[k]=mix(a[k]||0,b[k]||0,u);for(const k of ARR)o[k]=[mix(a[k][0],b[k][0],u),mix(a[k][1],b[k][1],u)];if(a.F||b.F){o.F={};for(const k of['hind','mid','front']){const A=a.F?.[k]||a[k],B=b.F?.[k]||b[k];o.F[k]=[mix(A[0],B[0],u),mix(A[1],B[1],u)]}}return o};
function*to(b,T,f=ez){const a=q;let u=0;while(u<1){u=min(1,u+(yield)/T);q=lerp(a,b,f(u))}}
function*hold(T,f){let u=0;while(u<T){const d=yield;u+=d;f&&f(u,d)}}
const ground=()=>{y=H-lift};
// ---------- 走 ----------
const leg=(ph,duty,s,up)=>{ph=((ph%1)+1)%1;if(ph<duty)return[mix(s,-s,ph/duty),0];const u=(ph-duty)/(1-duty);return[mix(-s,s,ez(u)),-up*sin(u*PI)]};
function*walk(tx){if(abs(tx-x)<3)return;yield*face(sign(tx-x));msg='走几步';if(q!==P0)yield*to(P0,.12);const T=.34,st=5,du=.66,v=2*st/(du*T);let p=0,k=0;while(k>0||(tx-x)*dir>0){const d=yield,go=(tx-x)*dir>1.5;k=cl(k+(go?d/.18:-d/.18));p+=d/T*max(.35,k);x+=dir*v*S()*d*k*max(.35,k);const s=st*k,A=(o)=>leg(p+o,du,s,4*k),B=o=>leg(p/2+o,.74,s*1.2,4.6*k),ad=(a,b)=>[a[0]+b[0],a[1]+b[1]],R=P0;q={...R,y:R.y+.5*sin(p*PI*4)*k,rot:R.rot+.7*sin(p*PI*2)*k,front:ad(R.front,A(0)),mid:ad(R.mid,A(.5)),hind:ad(R.hind,B(0)),F:{front:ad(R.front,A(.5)),mid:ad(R.mid,A(0)),hind:ad(R.hind,B(.5))}};if(!go&&k<=0)break}q=P0}
function*face(d){if(!d||d==dir)return;yield*to(P('cock'),.13);const y0=lift;let u=0;const a=q;while(u<1){u=min(1,u+(yield)/.24);q=lerp(a,u<.5?AIR0:P0,ez(u<.5?u*2:u*2-1)*(u<.5?.4:1));lift=y0+9*sin(u*PI);fx=dir*cos(u*PI);if(abs(fx)<.12)fx=.12*(u<.5?dir:-dir)}dir=d;fx=d;lift=y0;q=P0}
const AIR0={...P0,...AIR};
// ---------- 跳 ----------
function*jump(D,o={}){D=cl(D,24,W);const tx=cl(x+dir*D,16,o.off?1e9:W-16);D=abs(tx-x);if(o.off)D=o.off;const big=o.big??D>190;msg=big?'张开翅膀飞一段':'跳';
 yield*to(P('cock'),o.quick?.1:.24);yield*hold(o.quick?.04:rnd(.1,.28),u=>{q={...P('cock'),y:-15.5+.5*sin(u*50)*.5}});env.kick?.(x,16,1.6);
 // 蹬：脚不动，身子顺着后腿那条线弹出去
 const a=q,b=P('leap'),x0=x,l0=lift,s=S();let u=0;while(u<1){u=min(1,u+(yield)/.075);const e=u*u;q=lerp(a,b,e);x=x0+dir*50.5*s*e;lift=l0+8.5*s*e}
 const g=big?330:760,d1=max(8,D-50.5*s),th=o.th||(big?.86:.98-.12*cl(D/200)),v=sqrt(d1*g/sin(2*th)),vx=v*cos(th),T=2*v*sin(th)/g,l1=lift,x1=x,q1=q;air=1;let w=0;t0=0;for(w=0;w<T;){w=min(T,w+(yield));const e=w/T,at=ez(w/.16),pitch=mix(-20,14,e),op=big?ez((w-.08)/.14)*(1-ez((w-T+.24)/.16)):0,A={...P0,...AIR,rot:pitch,wing:op*(46+22*sin(w*70)),hw:op,abd:op*.2},Ld={...P0,...LAND,rot:6};
   q=lerp(lerp(q1,A,at),Ld,ez((w-T+.17)/.17));x=x1+dir*vx*w;lift=l1+(v*sin(th)*w-g*w*w/2)+(env.top(cl(x,0,W))*.56-l1)*ez(e)}
 air=0;if(o.off&&(x<-20||x>W+20)){out=true;msg='跳出屏幕走了';return}env.kick?.(x,20,2.2);yield*to(P('cock',{y:-15,rot:-3,hind:[-20,-1.7]}),.07);yield*to(P0,.24)}
let t0=0;
// ---------- 啃 ----------
const mouth=()=>x+dir*47*S();
function*eatGrass(){const o=env.near?.(mouth()+dir*4);if(!o||abs(o.x-x)>W*.5){msg='附近没有草了';yield*hold(1);return}const tx=o.x-dir*44*S();if(abs(tx-x)>1.5&&(o.x-x)*dir>0)yield*walk(tx);else if((o.x-x)*dir<=0){yield*face(-dir);yield*walk(o.x-dir*44*S())}msg='啃草';yield*to(P('eat'),.35);const e0=o.e,T=rnd(3,5),E1=rnd(.35,.82);
 // 顺着叶边从上往下啃，一趟一趟
 yield*hold(T,u=>{const c=(u*1.15)%1,k=c<.75?c/.75:1-(c-.75)/.25;o.hold=1;o.e=max(o.e,mix(e0,max(e0,E1),u/T));o.v+=sin(u*23)*.09;q=P('eat',{head:mix(8,24,ez(k)),jaw:abs(sin(u*16)),palp:.5+.5*sin(u*21),y:-20+1.2*k,front:[47+.8*sin(u*6),mix(-12,-6,k)]})});yield*to(P0,.35)}
function*eatLeaf(){const L=(env.plants?.()||[]).filter(p=>p.k!='bracken'&&p.hold<0&&p.t>90&&p.x>30&&p.x<W-30).sort((a,b)=>abs(a.x-x)-abs(b.x-x)),p=L[0];if(!p){yield*eatGrass();return}const sd=x<p.x?-1:1;let j=-1,m=-1;p.L.forEach((l,i)=>{const c=cos(l.a)*sd*l.len;if(c>m&&p.bite[i]<.2){m=c;j=i}});if(j<0||m<3){yield*eatGrass();return}
 const tx=p.x+sd*(m+45*S());if(abs(tx-x)>46){if(sign(tx-x)!=dir)yield*face(sign(tx-x));yield*jump(abs(tx-x)-14,{big:false})}yield*walk(tx);yield*face(-sd);msg='啃野菜的叶子';yield*to(P('eat',{head:18}),.35);const xa=x,T=rnd(4,5.6),b0=p.bite[j];
 yield*hold(T,u=>{const e=u/T,c=(u*1.15)%1,k=c<.75?c/.75:1-(c-.75)/.25;p.hold=j;p.bite[j]=max(p.bite[j],mix(b0,.55,e));p.ver++;x=xa-sd*m*.42*e;q=P('eat',{head:mix(9,24,ez(k)),jaw:abs(sin(u*16)),palp:.5+.5*sin(u*21),front:[46+.8*sin(u*6),mix(-11,-5,k)]})});yield*to(P0,.35)}
function*groom(){msg='擦触角';yield*to(P0,.1);for(let i=0;i<3;i++){yield*to(P('rest',{...GROOM,front:[48,-33],ant:[-6,-46]}),.26);yield*to(P('rest',{...GROOM,front:[50,-12],ant:[40,-46],head:14}),.42)}yield*to(P0,.3)}
// 下雨：抱着草茎趴低不动，触角往后贴；雨点砸到就缩一下。脚下积水了就跳到边上去。停了抖一抖再出来
function*rainy(){msg='趴在草里躲雨';const L=P('cock',{y:-14,rot:-16,ant:[-150,-158],antc:-10});yield*to(L,.3);let dry=0,f=0;while(dry<1.6){const d=yield,I=env.rain(x);dry=I>.05?0:dry+d;if(Math.random()<I*2.2*d)f=1;f=max(0,f-d*4);q={...L,y:L.y+2.2*f,ant:[L.ant[0]-8*f,L.ant[1]-8*f]};if(env.deep(x)>1.6){const D=env.shore(x);if(D){msg='脚下积水，跳开';const sd=sign(D);if(sd!=dir)yield*face(sd);yield*jump(abs(D)+rnd(10,26),{quick:1,big:abs(D)>150});msg='趴在草里躲雨';yield*to(L,.25)}}}
 msg='雨停了，抖抖水';yield*hold(.7,u=>{q={...lerp(L,P0,ez(u/.4)),rot:-7+5*sin(u*52)*(1-u/.7)}});yield*to(P0,.2)}
// 夜里：趴低，触角垂下来，隔一会儿慢慢起伏一下
function*sleep(){msg='趴着睡着了';const L=P('cock',{y:-14.6,rot:-6,head:7,ant:[14,2],antc:20,hind:[-14,-2]});yield*to(L,.9);while(env.night?.()>.4&&!(env.rain?.(x)>.06)){const d=yield;q={...L,y:L.y-.55*(.5+.5*sin(t*1.5)),ant:[L.ant[0]+1.5*sin(t*.6),L.ant[1]+1.5*sin(t*.5+1)]}}msg='醒了，伸伸腿';yield*to(P('rest',{y:-24,rot:-12,ant:[-46,-62]}),.6);yield*to(P0,.5)}
// 被叼住、被粘住：位置别人说了算，自己只管蹬腿
let gb=null;const kickQ=()=>{const a=sin(t*19),b=sin(t*19+1.9);return{...P0,...AIR,y:0,x:0,rot:0,hind:[-50+16*a,14-13*a],hta:150+24*a,mid:[-8+7*b,15],front:[31+6*a,14-4*b],ant:[-20+16*b,-34+14*a],F:{hind:[-50-14*a,14+12*a],mid:[-6-6*b,14],front:[33-5*a,15]}}};
function*idle(T){msg='歇着';yield*hold(T)}
function*enter(sd){out=false;air=1;dir=fx=sd;lift=0;const D=rnd(60,W*.32);x=sd>0?-26:W+26;q=P0;const s=S();yield*fall(D);}
// 从屏幕边跳进来：半空里进来，落地
function*fall(D){const g=760,T=.62,x1=x,vx=(D+26)/T;let w=0;msg='从屏幕边跳进来';while(w<T){w=min(T,w+(yield));const e=w/T;q=lerp({...P0,...AIR,rot:mix(-16,14,e)},{...P0,...LAND},ez((w-T+.17)/.17));x=x1+dir*vx*w;lift=.5*g*w*(T-w)+env.top(cl(x,0,W))*.56*ez(e)}air=0;env.kick?.(x,20,2.2);yield*to(P('cock',{y:-15,rot:-3,hind:[-20,-1.7]}),.07);yield*to(P0,.24)}
// 去啃白菜：env.sites(x) 给出还能啃的地方，没有就啃草
function*cabbage(st){const L=st||env.sites?.(x);if(L&&L.length)yield*nibble(L[0]);else yield*eatGrass()}
// ---------- 啃叶边 ----------
// 照蝗虫：脚踩住叶子不动，头绕着脖子切——先抬头往前探，再一小口一小口往下往后收，这是一刀；一刀只有头够得到的那么长。
// 同一个地方切几刀，一刀比一刀深，胸口跟着慢慢压下去；够不着了，才一条腿一条腿往前挪一步。
// site 由 Nib 给：frame(k) 第 k 步身子的位置、feet(k) 脚踩哪儿、bite(x,y) 在这里咬一口
const NK=[31.5,-4.5],MV=[8,12.5],MR=hypot(...MV),MA=Math.atan2(MV[1],MV[0]),D2=PI/180,cr=(p,a)=>[p[0]*cos(a)-p[1]*sin(a),p[0]*sin(a)+p[1]*cos(a)];
const toW=(f,p,k=S())=>{const a=f.a*D2,c=cos(a),z=sin(a);return[f.x+(p[0]*c-p[1]*f.fl*z)*k,f.y+(p[0]*z+p[1]*f.fl*c)*k]},toL=(f,w,k=S())=>{const a=f.a*D2,c=cos(a),z=sin(a),X=(w[0]-f.x)/k,Y=(w[1]-f.y)/k;return[X*c+Y*z,(-X*z+Y*c)*f.fl]};
function*nibble(s0){const f0=s0.frame(0,S()),far=max(30,min(78,H-f0.y+18)),tx=cl(f0.x+s0.side*far,16,W-16);
 if(abs(tx-x)>60){yield*face(sign(tx-x));yield*jump(abs(tx-x)-10,{big:abs(tx-x)>260})}if(abs(tx-x)>4)yield*walk(tx);yield*face(-s0.side);if(!s0.ready())return;msg='看准叶边';yield*to(P('cock',{rot:-20}),.28);yield*hold(rnd(.3,.55));
 msg='跳到菜叶上';env.kick?.(x,16,1.6);let ft=s0.feet(0,S());const x0=x,y0=y,a0=dir>0?0:180,fl=dir>0?1:-1,da=((f0.a-a0+540)%360)-180,T=.38,hi=max(14,min(24,(y0-f0.y)*.4)),b=P('leap');let w=0;const q0=q;air=1;pr={x,y,a:a0,fl,edge:0};
 // 身子的状态：B 胸口的位置和俯仰，hd 头的角度。胸口慢慢跟，头快
 const B={x:0,y:-15,rot:-4,hd:4},foot=(f=pr)=>({front:toL(f,ft.front),mid:toL(f,ft.mid),hind:toL(f,ft.hind)});
 const body=o=>{const F=foot();q={...P0,x:B.x,y:B.y,rot:B.rot,head:B.hd,hta:200,mta:168,fta:20,far:5,...F,F:{front:[F.front[0]+3,F.front[1]-3],mid:[F.mid[0]+4,F.mid[1]-3],hind:[F.hind[0]+3,F.hind[1]-2]},ant:[-30,-48],antc:16,...o}};
 while(w<T){w=min(T,w+(yield));const e=w/T;pr={x:mix(x0,f0.x,e),y:mix(y0,f0.y,e)-4*hi*e*(1-e),a:a0+da*ez((e-.2)/.8),fl,edge:e>.93?1:0};const Q=q;if(e<.2)q=lerp(q0,b,e/.2);else{body({});const L=q;q=lerp(lerp(b,{...P0,...AIR},ez((e-.2)/.2)),L,ez((e-.55)/.45))}}
 pr={...f0,edge:1};air=0;env.leafKick?.(s0);
 // 落稳：胸口往下一沉再起来
 yield*hold(.5,u=>{B.y=-15+5*Math.exp(-u*7)*cos(u*16);body({})});B.y=-15;
 msg='用触角探一探';yield*hold(rnd(.6,1),u=>{B.hd=4+7*ez(u/.4);body({ant:[-8+20*sin(u*9),-26+20*sin(u*9+1.6)],antc:30,palp:.5+.5*sin(u*24)})});
 const A=K.amp??1,V=()=>K.pace||1;let n=s0.p||0;const N=s0.stances;msg='骑在叶边上啃';
 for(let k=s0.k||0;k<N&&s0.ready();k++){const cuts=k?4:5;
  for(let c=0;c<cuts;c++){const dep=c/(cuts-1),ny=(k?mix(-9,3.5,dep):mix(-14,1,dep)),nx=31+3*dep;let T1=rnd(.3,.42);
   // 要让脖子到 (nx,ny)：越深身子越往下俯
   const aim=(ex,ey)=>{const r=cl(mix(-3,25,(ny+ey+15)/18),-8,30)*mix(1,A,.5),p=cr(NK,r*D2);return{x:cl(nx+ex*A-p[0],-7,11),y:cl(ny+ey*A-p[1],-22,-5),rot:r}},ease=(t,r,d)=>{const e=1-Math.exp(-d*r);B.x+=(t.x-B.x)*e;B.y+=(t.y-B.y)*e;B.rot+=(t.rot-B.rot)*e},turn=(ph,r,d)=>{const h=cl(ph-MA/D2-B.rot,-44,34);B.hd+=(h-B.hd)*(1-Math.exp(-d*r))};
   // 抬头往前探
   let u=0;while(u<T1){const d=(yield)*V();u+=d;ease(aim(3.5,-3),6,d);turn(24,11,d);body({jaw:.15+.5*ez(u/T1),palp:.5+.5*sin(t*26),ant:[-26+3*sin(t*7),-44+3*sin(t*7+1)]})}
   // 往下往后收，一小口一小口。没有叶子的地方一带而过
   const M=8;for(let i=0;i<M;i++){const ph=mix(28,94,i/(M-1)),g=i/(M-1);let v=0,hit=0;const bt=s0.near(toW(pr,mouthL()));const Tb=bt?rnd(.13,.19):.045;while(v<Tb){const d=(yield)*V();v+=d;const z=v/Tb;ease(aim(mix(3.5,-2,g),mix(-3,1.2,g)),5,d);turn(ph+(bt?4*sin(z*PI):0),bt?17:24,d);const jw=bt?(z<.55?ez(z/.55):1-ez((z-.55)/.3)):.5;body({jaw:jw*1.3,palp:.5+.5*sin(t*31),ant:[-36+2*sin(t*19),-54+2*sin(t*17)]});if(bt&&!hit&&z>.7){hit=1;const m=toW(pr,mouthL(2));const nk=cr(NK,q.rot*D2);s0.bite(m[0],m[1],S(),toW(pr,[q.x+nk[0],q.y+nk[1]]))}}}
   s0.k=k;s0.p=n=(k+(c+1)/cuts)/N;
   // 嚼：头稍微抬起来一点，胸口松一松
   const Tc=c==cuts-1||Math.random()<.22?rnd(.8,1.3):rnd(.16,.4);let m=0;while(m<Tc){const d=(yield)*V();m+=d;ease(aim(-1.5,-2.5),3,d);turn(62+2.5*sin(m*13),8,d);body({jaw:.45+.45*sin(m*15),palp:.5+.5*sin(m*22),ant:Tc>.7?[-24+9*sin(m*4),-50+9*sin(m*3.4+1)]:[-32,-50]})}}
  if(k==N-1)break;
  // 够不着了：身子先往前送，后、中、前腿一条一条跟上
  msg='往前挪一步';const Fa={...pr},Fb=s0.frame(k+1,S()),fa=ft,fb=s0.feet(k+1,S()),Tm=.95,OR=['hind','mid','front'],up=[Math.sin(Fa.a*D2)*fl,-cos(Fa.a*D2)*fl];let u=0;while(u<1){u=min(1,u+(yield)*V()/Tm);const e=ez(u);pr={x:mix(Fa.x,Fb.x,e),y:mix(Fa.y,Fb.y,e),a:mix(Fa.a,Fb.a,e),fl,edge:1};ft={};OR.forEach((j,i)=>{const z=cl((u-.06-i*.27)/.32),l=5.5*S()*sin(z*PI);ft[j]=[mix(fa[j][0],fb[j][0],ez(z))+up[0]*l,mix(fa[j][1],fb[j][1],ez(z))+up[1]*l]});const g=1-Math.exp(-.016*5);B.rot+=(4-B.rot)*g;B.x+=(0-B.x)*g;B.y+=(-15+.9*sin(u*PI*3)-B.y)*g;B.hd+=(8-B.hd)*g;body({jaw:.2,ant:[-22+8*sin(t*8),-42+8*sin(t*8+1.2)]})}ft=fb;pr={...Fb,edge:1};s0.k=k+1;msg='骑在叶边上啃'}
 s0.p=1;s0.done=1;msg='吃饱了，擦擦嘴';yield*hold(1.5,u=>{const g=.07;B.rot+=(-6-B.rot)*g;B.y+=(-17-B.y)*g;B.x+=(-2-B.x)*g;B.hd+=(6+6*sin(u*9)-B.hd)*g*2;const F=foot();body({front:[mix(F.front[0],45,ez(u/.3)*ez((1.5-u)/.25)),mix(F.front[1],-8+4*sin(u*9),ez(u/.3)*ez((1.5-u)/.25))],fta:-50,ant:[-20,-46]})});
 yield*off()}
// 嘴在哪儿（身子的坐标），r 往外再伸一点
const mouthL=(r=0)=>{const n=cr(NK,q.rot*D2),a=(q.rot+q.head)*D2+MA;return[q.x+n[0]+cos(a)*(MR+r),q.y+n[1]+sin(a)*(MR+r)]};
// 从叶边上跳下来：先离开叶边，身子边落边转正
function*off(){const d=pr.fl>0?-1:1;yield*to(P('cock',{y:-16}),.14);const x0=pr.x,y0=pr.y,a0=pr.a,fl=pr.fl,D=rnd(46,90),tx=cl(x0+(x0<50?1:x0>W-50?-1:d)*D,20,W-20),b0=fl>0?0:180,da=((b0-a0+540)%360)-180,g=620,h=max(8,H-y0),v0=95,T=(v0+sqrt(v0*v0+2*g*h))/g;let w=0;air=1;const q0=q;while(w<T){w=min(T,w+(yield));const e=w/T;x=mix(x0,tx,e);lift=h+v0*w-g*w*w/2+env.top(x)*.56*ez(e);y=H-lift;pr={x,y,a:a0+da*ez(e/.6),fl};q=lerp(lerp(q0,{...P0,...AIR},ez(e/.25)),{...P0,...LAND},ez((w-T+.17)/.17))}dir=fx=fl>0?1:-1;pr=null;air=0;env.kick?.(x,20,2.2);yield*to(P('cock',{y:-15,rot:-3,hind:[-20,-1.7]}),.07);yield*to(P0,.24)}
// 入冬前：钻到蜗牛壳底下（没有壳就钻枯菜根下），就不出来了
function*burrow(B){const s=x<B.x?1:-1,tx=B.x-s*B.r;while(abs(tx-x)>130){yield*face(sign(tx-x));yield*jump(min(200,abs(tx-x)-30))}yield*walk(tx-s*6);yield*face(s);msg='往'+B.name+'底下拱';const A=P('eat',{rot:16,head:20,y:-17,ant:[-120,-130]});yield*to(A,.4);const x0=x;let u=0;while(u<1){const d=yield;u=min(1,u+d/3.4);const k=sin(u*3.4*17);sink=ez((u-.1)/.9);x=x0+s*(B.r+4)*ez(u);q={...A,rot:16-8*u,front:[42+5*k,-6-3*max(0,cos(u*3.4*17))],hind:[-26-7*k,-1.7-3*max(0,k)],mid:[4-3*k,-1.4]};B.shake?.(sin(u*3.4*14)*(1-u))}out=true;sink=0;msg='钻到底下过冬了'}
// ---------- 自己安排 ----------
function*life(){while(true){if(env.night?.()>.5&&!(env.rain?.(x)>.06)){yield*sleep();continue}if(env.rain?.(x)>.06||env.deep?.(x)>1.6){yield*rainy();continue}yield*idle(rnd(2,6));const nb=env.others?.(x,id);if(nb!=null&&Math.random()<.8){const d=nb>x?-1:1;yield*face(x<40?1:x>W-40?-1:d);yield*jump(rnd(40,100));continue}const r=Math.random();if(env.sites&&r<(env.want??.35)&&env.sites(x)?.length)yield*cabbage();else if(r<.3)yield*eatGrass();else if(r<.42)yield*eatLeaf();else if(r<.64)yield*walk(cl(x+rnd(-34,34),20,W-20));else if(r<.9){const d=x<W*.2?1:x>W*.8?-1:Math.random()<.65?dir:-dir;yield*face(d);yield*jump(rnd(40,150))}else yield*groom()}}
const DO={walk:()=>walk(cl(x+(x>W-70?-1:x<70?1:dir)*rnd(30,48),20,W-20)),hop:function*(){yield*face(x>W-150?-1:x<150?1:dir);yield*jump(rnd(60,110))},fly:function*(){yield*face(x>W*.5?-1:1);yield*jump(min(W*.6,rnd(230,380))*K.far,{big:true})},grass:eatGrass,leaf:eatLeaf,cabbage,nibble,burrow,groom,flee:function*(d){msg='吓跑';if(pr){yield*off();return}if(d!=dir){dir=fx=d}yield*jump(rnd(120,240)*K.far,{quick:1})},fly1:function*(d){msg='被点了一下，飞起来';if(pr){yield*off();if(d!=dir){dir=fx=d}}if(d!=dir){dir=fx=d}yield*jump(min(W*.55,rnd(110,260)*K.far),{quick:1,big:true,th:1.02})},leave:function*(){const d=x<W/2?-1:1;yield*face(d);yield*jump(100,{off:(d<0?x:W-x)+70})}};
let again=0,wetJob=0;const run=g=>{job=g;job.next();plan=null};
function doit(k,...a){wetJob=0;if(k=='enter'&&!out){k='leave';again=1}if(out){run(enter(a[0]||(Math.random()<.5?1:-1)));if(k!='enter')plan=[k,a];return}if(air){plan=[k,a];return}lift=lift;run(DO[k](...a))}
function step(d){t+=d;if(gb){q=kickQ();x=gb.x;y=gb.y;return}if(out)return;if(!job)job=life(),job.next();const r=job.next(d);if(r.done){job=null;if(out){if(again){again=0;run(enter(dir>0?-1:1))}return}if(plan){const[k,a]=plan;plan=null;run(DO[k](...a))}else run(auto?life():idle(9e9))}
 if(pr){x=pr.x;y=pr.y;if(!air&&env.rain?.(x)>.12&&!wetJob&&!pr.go){pr.go=1;msg='下雨了，跳下来';run(off())}return}if(sink){y=H-lift*(1-sink)+sink*15;return}
 if(!air&&job&&!wetJob&&env.rain?.(x)>.12&&auto){wetJob=1;run(function*(){yield*rainy();wetJob=0}())}else if(!job)wetJob=0;
 if(!air){const g=max(env.top(x)*.56,(env.deep?.(x)||0)*.9);lift+=(g-lift)*min(1,d*5)}y=H-lift}
function svg(){if(gb)return`<g transform="translate(${gb.x.toFixed(2)} ${gb.y.toFixed(2)}) rotate(${(gb.a||0).toFixed(1)}) scale(${(gb.f*S()*(gb.z??1)).toFixed(4)} ${(S()*(gb.z??1)).toFixed(4)}) translate(6 1)">${Hop.svg({q:kickQ(),id:'hw'+id,col:col()})}</g>`;if(out)return'';const s=S(),z=fx,br=.22*sin(t*4.4),A=q.ant,o={...q,abd:(q.abd||0)+br*.4,ant:[A[0]+(air?0:(pr?.4:1)*(9*sin(t*1.9)+4*sin(t*5.3))),A[1]+(air?0:(pr?.4:1)*(9*sin(t*1.55+2)+3*sin(t*6.1)))],palp:q.palp||max(0,sin(t*3)-.6),id:'hw'+id};if(pr)return`<g transform="translate(${pr.x.toFixed(2)} ${pr.y.toFixed(2)}) rotate(${pr.a.toFixed(1)}) scale(${s.toFixed(4)} ${(s*pr.fl).toFixed(4)})">${Hop.svg({q:o,id:'hw'+id,col:col(),behind:pr.edge})}</g>`;const cp=sink?`<clipPath id="sk${id}"><rect x="-900" y="-900" width="1800" height="${(900+(H-y)/s).toFixed(1)}"/></clipPath>`:'';return`<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(z*s).toFixed(4)} ${s.toFixed(4)})"${sink?` clip-path="url(#sk${id})"`:''}>${cp}${Hop.svg({q:o,id:'hw'+id,col:col()})}</g>`}
// 夏天绿，入秋慢慢变褐
let cq=-1,cc={};function col(){const u=Math.round(tint*24)/24;if(u!==cq){cq=u;cc={};if(u)for(const k in Hop.SK.green){const a=Hop.SK.green[k],b=Hop.SK.brown[k];cc[k]=a[0]!='#'?(u>.5?b:a):'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),u)).toString(16).padStart(2,'0')).join('')}}return cc}
return{K,step,svg,doit,init(w,h){W=w;H=h;if(!q)q=P0},hit:(X,Y)=>pr?hypot(X-pr.x,Y-pr.y+6)<S()*70:!out&&abs(X-x)<S()*62&&Y<y+3&&Y>y-S()*62,flee:X=>{if(!out&&!air&&!gb)doit('flee',X>x?-1:1)},set tint(v){tint=v},get perch(){return !!pr},hold(o){pr=null;gb=o?{f:dir,z:1,...gb,...o}:null},free(X){const g=gb;gb=null;if(g){x=g.x;y=g.y;lift=H-y}if(!out){air=0;doit('fly1',X>x?-1:1)}},still(v){if(out||air||gb)return;if(v)run(idle(60));else job=null},eaten(){gb=null;pr=null;sink=0;out=true;job=null;plan=null;air=0;msg='被吃掉了'},get held(){return !!gb},fly1:X=>{if(!out&&!air&&!gb)doit('fly1',x<50?1:x>W-50?-1:X>x?-1:1)},id,set env(e){env=e},set auto(v){auto=v;if(!air)job=null},get x(){return x},get y(){return y},get out(){return out},get air(){return air},get msg(){return msg},get q(){return q},get dir(){return dir}}};
