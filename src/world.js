window.__w=(()=>{
/*FLY*/
// ================== 世界 ==================
const Q={sz:.55,jump:45,up:50,carry:22,brk:40,eat:30,wall:45,back:45,small:15,hit:100,wait:12,gw:30,joy:100,neck:64};
const E={veg:1,snail:1,crow:1,pool:1,sun:1,worm:1,bee:1,rain:1,frog:1,hop:1,snd:0},RULE={sa:60,aw:50,srain:30,bow:50,sfire:25,butt:30,frog:60,small:50,hive:25,corner:30,smellc:40,fwd:60,lick:85,sturn:80,wax:75,hang:40,dig:20,hunt:50,grab:55,come:40,smell:60,half:50,re:70,cb:40,snap:30,cs:50,shake:40,eats:70,all:20,ignore:55,purple:25,pool:10,sun:10,fall:20,worm:40,hide:35,preen:50,visit:50,spring:25,summer:25,autumn:25,winter:25};
// 抽卡：用户改过的才在 QD / QW 里（数和份数），没改过的照原来的抽
let QD={},QW={};const UQ={calm:3600,stay:3600,crow:60,hivel:60,frogl:60,froga:60,frogv:60,snowg:60,snowl:60,bow:.01},dz=(k,a,b)=>QD[k]?Dist.draw(QD[k])*(UQ[k]||1):rnd(a,b);
// 遗物留多久（秒）
const RM={fe:60,hive:300,veg:60,shell:60};
let LV=1,resting=false,rstT=0;const lk=p=>Math.random()*100<p*LV,ck=p=>Math.random()*100<p*LV*(Nt.isNight()?.5:1);
const WL=0,OC=OldCrow,SB=OldSnail;let scr=[],F=0,RS=0,pace=1,OX=0,OY=0,snapG=null,snShot=null,cawT=-1e9,PX_=[0,0];
// 冬天的零件：每块屏幕一份，use(i) 时换过来
let WS=[],Snow,Man,Ice,Win,Tc,Fr,Hw,lift=0;
const use=i=>{if(i>=scr.length)i=0;F=i;const s=scr[i],w=WS[i];if(w)({Snow,Man,Ice,Win,Tc,Fr,Hw}=w);ww=s.w;GY=hh=s.h;OX=s.x0;OY=s.y0;return s};
// 旁边（或下面）有没有别的屏幕：a、b 是当前屏幕里的坐标
const nbr=(a,b,i=F)=>{const o=scr[i],x=o.x0+a,y=o.y0+b;return scr.findIndex((q,j)=>j!==i&&x>=q.b.x&&x<=q.b.x+q.b.width&&y>=q.b.y&&y<=q.b.y+q.b.height)};
const scrAt=(x,y)=>{let k=0,bd=1e9;scr.forEach((s,i)=>{const b=s.b,d=Math.hypot(Math.max(b.x-x,0,x-b.x-b.width),Math.max(b.y-y,0,y-b.y-b.height));if(d<bd){bd=d;k=i}});return k};
const outer=(d,i=F)=>nbr(d>0?scr[i].w+5:-5,scr[i].h-60,i)<0;
const inW=x=>Math.max(24,Math.min(ww-24,x)),pick=p=>Math.random()*100<p;
let ww=868,hh=505,snap=null,msg='',seq=[],plants=[],seeds=[],EP=null,pl=null,batch=0,clk=0,logs=[],TXT='我们比宗教恢弘得多，我们有一个世界';var wm='溜达';
const log=t=>{logs.unshift({t:clk,s:t});if(logs.length>200)logs.pop();if(log.on)log.on()};
const C={act:'',big:-1e9,bathAt:-1e9,fromBath:-1e9,preen:-1e9,preenSoon:0,napAt:0,fe:0,feT:180,sv:null,ck:[],lookT:-1e9,stay:0,poopAt:1e9,poopN:0,tasks:[],m:'w',mt:0,fun:0,meetAt:1e9,eat:null,rolled:-1,rest:0,alone:0,off:0,cnt:{}};
const cnt=k=>C.cnt[k]=(C.cnt[k]||0)+1;
const hasVeg=()=>plants.some(p=>!PM.doomed(p))||PM.tosses.length>0||Rite.on,canLeave=()=>E.veg?hasVeg()||Hide.H.on:E.snail&&sn.st!='gone';
/*BODY*/
function snOut(st){if(['retract','grab','held','gone','ball','bfall','air'].includes(st)){sn.m=null;sn.lift=0;sn.mo=null}if(['grab','held','gone'].includes(st))sn.goal=null}
const bye=t=>{log('乌鸦'+t);cnt('走');C.tasks=[];C.eat=null;C.alone=rnd(180,540)};
let LP=0;                       // 花瓣、屎、碎屑在哪块屏幕
/*MEET*/
/*SEASON*/
/*RAIN*/
/*NATURE*/
const goSide=(x,f,txt)=>[()=>{const d=x>=me.x?1:-1;return Math.abs(x-me.x)>6&&d!==face?flip(d):null},()=>{const D=Math.abs(x-me.x);wm=txt||'溜达';return D<4?null:D<260?walk(x):wrapF(fly(x,GY),txt||'飞过去')},()=>face!==f?flip(f):null];
const Lay=(()=>{const Q={look:6,dip:62,pull:1.15,tugs:2,force:100,sway:4,hold:9,stop:30,crack:.7,topple:90},base=()=>PM.pos(EP),WH=()=>EP.wall?(PM.isCorner(EP)?2:1):0;let bits=[];
const newL=st=>({st,ripe:st=='ripe',t:0,rel:0,a:0,av:0,dry:0,fade:1,sb:1,dir:1,relv:0,broke:0,la:0,lv:0,lg:0,lk:900,lc:20,sq:1,fall:0,hit:0,fr:0,rest:1.3,bx:0,bv:0,goal:0,kk:150,cc:6.5,tip:[0,0],stk:null});
const engage=(p,st)=>{EP=p;LP=p.sc;const rl=p.L?p.L.rel:0;p.L=newL(st);p.L.rel=Math.max(rl,p.rv||0);pl=p.L;PM.probe(p);FD=tdir();free()};
/*LAY*/
// 飞到花上；本来就在场的，从地上起飞
function comeFly(target,then){free();const g=target();let j;if(me.out){const s=side();arrive0();if(outer(s)){me.x=s>0?ww+80:-80;me.y=Math.max(76,hh*.2)}else{me.x=inW(g[0]+s*260);me.y=-90}face=-s;j=fly(g[0],g[1],'in')}else{face=-side();j=fly(g[0],g[1],'stand')}
 const st=j.step;j.dur-=.12;let hit=0;j.step=(t,dt)=>{const s2=st(t,dt);msg='飞到花上去';if(label==='落地，收翅膀'){if(!hit){hit=1;then&&then()}s2.p=[...target()]}return s2};j.end=()=>{};return j}
const flyOff=()=>{free();me.x=snap.p[0];me.y=snap.p[1];const x=inW(base()[0]+side()*190);face=x>=me.x?1:-1;pl.kk=60;pl.cc=2.2;pl.bv=-1.6*face;return wrapF(fly(x,GY),'飞下来')};
const near=()=>me.out?[]:goSide(inW(base()[0]+side()*(WH()?200:140)),-side(),'绕到开阔的一边');
const fall=()=>{FD=tdir();room();face=FD;return wrapF(fly(inW(me.x+FD*rnd(90,120)),GY,'fall'),'吓一跳，扑着翅膀落下来')},run2=[()=>{GY0=GY;return hops()},glance];
const rel=()=>{EP=null;free();me.y=GY;cur={...UP};return null};
const walkUp=()=>WH()==1?[leafLand,freeze]:[()=>{if(!me.out)return null;const b=standAt(.25,GY);return enter(inW(b[0]+side()*110),-side(),EP.sc)},()=>{bs=standAt(.25,GY);bs[0]=inW(bs[0]);wm='走过去';return me.x===bs[0]?null:walk(bs[0])},()=>face!==-side()?flip(-side()):null];
const leafSpot=()=>{const h=pl.ripe?(WH()==1?16:30):(EP.kind=='lettuce'?88:92);bf=WH()==1&&pl.ripe?.36:pl.ripe?.38:.62;const a=at(bf);return[a[0]+side()*46,a[1]+54]},leafLand=()=>comeFly(()=>{bs=leafSpot();return bs},()=>{}),freeze=()=>{bs=leafSpot();return null};
const gone=p=>()=>{if(!plants.includes(p)||p.L!==pl||EP!==p){seq=[()=>rel()];return null}return null};
const A={topB:()=>[topLand,sag,dropOff,fall,...run2,rel],
 bite:()=>[leafLand,freeze,()=>reach('落在菜叶上，咬住花茎'),...tugs(1,1).map(j=>()=>j),()=>{snapStalk(side());return recoil('花茎自己就折了')},...run4(),rel],
 cling:()=>[clingLand,clingHold,...(clk>C.poopAt-60?[Poop.perch,Poop.watch]:[]),flyOff,glance,rel],
 topR:()=>[topDry,teeter,dropOff,fall,...run2,rel],
 tug:()=>[...walkUp(),()=>reach('张嘴咬住干枯的花茎'),...tugs(2,1).map(j=>()=>j),()=>{topple(side());return recoil('根部断了，整根倒下来')},...run4(),rel],
 give:()=>[...walkUp(),()=>reach('张嘴咬住干枯的花茎'),...tugs(2,0).map(j=>()=>j),()=>{pl.lk=34;pl.lc=1.5;pl.lg=side()*.16;pl.lv-=side()*.5;pl.st='shed';pl.t=0;pl.relv=1.4;return recoil('扯不动，松口算了')},()=>poseJob(1.6,(u,t,s)=>{msg='看着它晃，没意思';s.p=[me.x,me.y];s.ex=.8;s.ey=-.7*ease(u*4)}),...(WH()==1?[flyOff]:[()=>{FD=side();room();return flipJob()}]),glance,rel]};
const go=(p,k)=>{engage(p,['topR','tug','give'].includes(k)?'ripe':'bloom');p.wt=0;seq=[...(['topB','cling','topR','bite'].includes(k)||PM.isCorner(p)&&0?near():[]),...A[k]()]};
const stepB=dt=>{for(const b of bits){b.t+=dt;b.vy+=260*dt;b.vx*=1-1.5*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.r+=b.w*dt}bits=bits.filter(b=>b.t<1.8&&b.y<GY)};
return{get bits(){return bits},plantStep,go,rel,stepB,at,W2L,steady,clingPose,poseJob,F_U,F_L,free,glance,reset(){bits=[]}}})();
const plantStep=d=>Lay.plantStep(d);
const Peck=(()=>{const Q={down:.34,up:.36,gap:26,way:20,full:8,hit:100,fly:40,look:1.1,mv:'',neck:64};
/*PECK*/
const step=d=>{for(const c of chip){c.t+=d;c.vy+=380*d;c.x+=c.vx*d;c.y=Math.min(GY,c.y+c.vy*d)}chip=chip.filter(c=>c.t<.5)};
const shp=s=>s.dark?'<circle r="2.1" fill="#180d1e" stroke="#060309" stroke-width=".45"/><circle cx="-.7" cy="-.8" r=".6" fill="#b096c0"/>':s.l?`<g stroke="#7d8782" stroke-width="1.5" opacity=".6"><path d="M0 0V-7M0 -7L-7 -11M0 -7L-4 -13M0 -7V-14M0 -7L4 -13M0 -7L7 -11"/></g><path d="M0 0V-7M0 -7L-7 -11M0 -7L-4 -13M0 -7V-14M0 -7L4 -13M0 -7L7 -11" stroke="#fff" stroke-width=".8"/><ellipse cy="2" rx="1.6" ry="4" fill="#a98f63" stroke="#6b5632" stroke-width=".4"/>`:`<circle r="2.6" fill="#8a4f2a" stroke="#4f2c14" stroke-width=".5"/><circle cx="-.8" cy="-.9" r=".7" fill="#c98a5a"/>`;
const draw=()=>{let h='';if(held&&held.gone&&snap){const p=held.w||inBeak(snap,held.t??1),a=Math.max(0,held.k??.55);if(a>.02)h=`<g transform="translate(${p[0].toFixed(2)} ${p[1].toFixed(2)}) scale(${a.toFixed(3)})">${shp(held)}</g>`}for(const c of chip)h+=`<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="1" fill="#8f8266" opacity="${(1-c.t*2).toFixed(2)}"/>`;return h};
return{plan:planE,live,step,draw,glee,tilt,hop,begin(){belly=toys=full=0;eaten=0;lim=Math.max(2,Math.round(Q.full*rnd(.75,1.25)))},stop(){held=null;aim=null},get full(){return full},get eaten(){return eaten},get aim(){return held?aim:null}}})();
const Poop=(()=>{const Q={sink:15,push:.55,size:30,life:60,flow:46};let poops=[],drops=[],spl=[],flows=[];const base=()=>PM.pos(EP||plants[0]);
let msk=null;function mask(){const c=document.createElement('canvas');c.width=300;c.height=330;const g=c.getContext('2d',{willReadFrequently:true});g.translate(150,320);const[bx,by]=base();Cabbage.drawPlant(g,{...PM.opt(EP),bx:0});const a=g.getImageData(0,0,300,330).data;return(x,y)=>{const i=Math.round(x-bx+150),j=Math.round(y-by+320);return i>=0&&i<300&&j>=0&&j<330&&a[(j*300+i)*4+3]>120}}
/*POOP*/
const prof=t=>{const T2=Q.push;return[t<T1?ease(t/T1):t<T1+T2+.12?1:1-ease((t-T1-T2-.12)/T3),t>T1&&t<T1+T2?ease((t-T1)/.15):0,t>T1+T2&&t<T1+T2+.3?sin(PI*(t-T1-T2)/.3):0]},DUR=T1+Q.push+.12+T3+.3,tx=t=>t<T1?'气沉丹田……':t<T1+Q.push?'……':t<T1+Q.push+.4?'啪嗒':'若无其事';
const ground=()=>{let did=0;LP=me.sc;return J(DUR,(u,t,s)=>{const[k,sh,pop]=prof(t);msg=tx(t);s.p=[me.x,me.y];s.gl=H-Q.sink*k;s.by=3*k;s.bx=-2*k;bodyP(s,-2.5+11*k,[36,-110+(s.gl-H)]);s.tail=-3+15*k+9*pop;s.ts=14+14*k+8*pop;s.R=0;s.bl=Math.max(s.bl,.38*sh+.25*pop);s.ex=.25;s.ey=-.1*k;s.bw=-1.6*sh;s.feet=BX.map(b=>[b,s.gl,0]);if(t>T1+Q.push&&!did){did=1;const a=vent(s);drops.push({x:Math.max(4,Math.min(ww-4,a[0])),y:a[1],vy:18,vx:-face*8,t:0})}},()=>{cur={...UP}})};
const perch=()=>{let did=0;C.poopAt=clk+rnd(120,240);return Lay.poseJob(DUR,(u,t,s)=>{const[k,sh,pop]=prof(t);msg=t>T1+Q.push?'啪嗒，落在叶子上':tx(t);const a=Lay.at(Lay.F_U),l=Lay.at(Lay.F_L);s.p=[l[0]-S*face*30,l[1]+2+S*Q.sink*.8*k];s.th=-17+9*k;s.hc=[33,-114-Q.sink*.8*k];s.tail=-14+17*k+9*pop;s.ts=14+14*k+8*pop;s.feet=[Lay.W2L(s,l),Lay.W2L(s,a)].map(f=>[f[0]+2,f[1]+2,-58]);s.hp=.55;s.ex=.25;s.bl=Math.max(s.bl,.38*k*(t<T1+Q.push?1:0));if(t>T1+Q.push&&!did){did=1;const a=vent(s),f=route(a[0],a[1]+4);if(f)flows.push(Object.assign(f,{t:0,i:0,go:0,sp:[{i:1,lag:1,dx:0,dy:0,r:1.2}]}));drops.push({x:a[0],y:a[1],vy:18,vx:0,t:0,leaf:f})}return Lay.steady(s)})};
const watch=()=>Lay.poseJob(3.2,(u,t,s)=>{msg='顺着叶子往下淌';Lay.clingPose(s);s.ex=.5*sin(t*1.7);return Lay.steady(s)});
return{ground,perch,watch,step:stuff,under:()=>poops.map(p=>{use(p.sc);return`<g transform="translate(${OX} ${OY})">${drawP(p)}</g>`}),over:()=>flows.map(drawF).join('')+drops.map(o=>{const l=1+Math.min(1.1,o.vy/110);return`<g transform="translate(${o.x.toFixed(2)} ${o.y.toFixed(2)}) scale(${(1/Math.sqrt(l)).toFixed(2)} ${l.toFixed(2)})"><circle r="3" fill="#f3f1e5" stroke="#a9a48c" stroke-width=".7"/><circle cy=".5" r="1.5" fill="#7e8054"/></g>`}).join('')+spl.map(c=>`<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r=".9" fill="#f3f1e5" stroke="#a9a48c" stroke-width=".3" opacity="${(1-c.t*2).toFixed(2)}"/>`).join(''),get list(){return poops},reset(){poops=[];drops=[];spl=[];flows=[]}}})();
const Exit=(()=>{const Q={near:58,look:1.5,yaw:74,hgt:34,go:100};
/*EXIT*/
return{plan(){let d=me.x>ww/2?1:-1;if(!outer(d))d=-d;if(!outer(d)){const j=scr.findIndex((s,i)=>i!==me.sc&&(outer(1,i)||outer(-1,i)));if(j>=0)return goScreen(j);return[()=>{bye('飞走了');return wrapF(fly(face>0?ww+110:-110,60,'out'),'飞走了')}]}return[...goSide(d>0?ww-Q.near:Q.near,d,'照常溜达'),look2,()=>{bye('走出屏幕了');return hopOut()}]}}})();
/*PLANTS*/
/*ACTS*/
/*CRX*/
/*RK*/
/*CRAWLER*/
/*BEES*/
/*FROG*/
/*WINTER*/
/*GREEN*/
// ---------- 屎里发芽：一定要没菜了才开始数，数到第几泡，就从刚拉的那一泡里长 ----------
function landed(p){cnt('拉屎');Gn.poop(p.sc??F,p.x);if(!E.veg||hasVeg()||seeds.some(s=>!s.gone&&!s.end)||Hide.H.on){C.poopN=0;return}if(!C.poopN)C.poopN=1+(Math.random()*4|0);if(--C.poopN>0){log(`没有菜了，再拉 ${C.poopN} 泡就会发芽`);return}
 const x=p.x+p.ds[0][0],q0=PM.mk({kind:Math.random()<.5?'cabbage':'lettuce'});q0.f=x/ww;q0.sc=F;plants.push(q0);p.hold=q0;log('屎里长出了一棵菜');cnt('屎里发芽')}
// ---------- 菜的三个节点：长成、盛花、结籽 ----------
function onMature(p){if(!E.snail||Rite.on)return;
 if(sn.st=='gone'){if(lk(RULE.come*(Nt.isNight()?1.4:1)))spawnS(p);return}
 if(snFree()&&sn.sc===p.sc&&!sn.naked&&sn.k>.4&&!sn.goal&&!sn.off&&lk(RULE.smell*(Nt.isNight()?1.4:1)))smell(p)}
const snFree=()=>sn.br&&sn.st=='crawl'&&!SB.pressed,straight=()=>SB.straight();
function smell(p){sn.goal=p;setGoal(p);sn.half=null;log('蜗牛闻到菜味，爬过来了');if(sn.br&&straight()){take();to('sniff')}}
const crowBusy=()=>Gn.noCrow()||Rite.on&&!Rite.left()||C.off;
function onBloom(p){if(inRain(p.sc,PM.X0(p)))return;if(Zz.st)Zz.wake();if(!E.crow||crowBusy())return;const here=!me.out;if(!here&&!ck(RULE.cb))return;if(!here)cnt('来');const k=pick(RULE.snap)?(Math.random()<.5?'topB':'bite'):here&&Math.random()<.5?null:'cling';if(!k)return;C.tasks.push({p,k});p.wt=45;if(!here)log('开花了，乌鸦飞来了')}
function onRipe(p){if(inRain(p.sc,PM.X0(p)))return;if(Zz.st)Zz.wake();if(!E.crow||crowBusy())return;const here=!me.out;if(!here&&!ck(RULE.cs))return;if(!here){cnt('来');log('结籽了，乌鸦飞来了')}if(pick(RULE.shake)){C.tasks.push({p,k:['topR','tug','give'][Math.random()*3|0]});p.wt=45}else if(!here)arrive()}
// ---------- 蜗牛 ----------
const WK=()=>{const p=sn.goal;return p.wall?(PM.isCorner(p)?2:1):0};
Object.assign(sn,{br:0,sc:0,surf:0,h:0,goal:null,gd:1,snf:0,sw:0,chew:0,m:null,ml:null,mo:null,lift:0,E:null,nL:18,half:0,pop:1,off:0,cu:0,cd:0,flv:-1});sn.st='gone';
function setGoal(p){const x=PM.pos(p)[0];sn.gd=p.wall?(PM.isCorner(p)?-p.wall:1):(sn.st=='gone'?(x>ww/2?1:-1)*(Math.abs(x-ww/2)<150&&Math.random()<.5?-1:1):x>=sn.x?1:-1)}
const nearS=()=>{const p=sn.goal,[x,y]=PM.pos(p),w=WK();return w==1?GY-y-42:x-sn.gd*56};
function spawnS(p){if(RC||Rite.on&&!Rite.left())return;const sc0=p?p.sc:Math.random()*scr.length|0;use(sc0);sn.br=0;sn.sc=sc0;const small=pick(Q.small)&&!p,k=Q.sz*rnd(.95,1.05);Object.assign(sn,{hot:0,slow:0,ate:0,back:null,wt:0,rest:0,sv0:0,out0:0,lay:0,k:small?.22:k,kk:k,e:0,b:0,g:1,naked:0,cr:0,rot:0,tp:null,tl:0,big:0,lk:0,stay:0,pin:0,settle:0,wait:0,ws:8,willBreak:0,shake:0,sq:0,sv:0,vx:0,vy:0,om:0,surf:0,h:0,goal:null,snf:0,sw:0,lift:0,off:0,mv:0,y:GY});cnt('蜗牛来');
 if(p){setGoal(p);sn.goal=p;sn.surf=WK()==1?p.wall:0;const s=nearS()-sn.gd*70;if(sn.surf){sn.h=Math.max(20,s);sn.x=p.wall>0?0:ww}else sn.x=Math.max(30,Math.min(ww-30,s));sn.fl=sn.gd;log('蜗牛闻着味，从边上冒出来了')}
 else{sn.x=rnd(90,ww-90);sn.fl=Math.random()<.5?-1:1;log(small?'冒出来一只小蜗牛':'冒出来一只蜗牛')}sn.flv=sn.fl;sn.pop=0;to('hide')}
const scareS=()=>{if(sn.st!='gone'&&sn.e>.3)to('retract',{e0:sn.e,sv:-4,ws:8,pin:0,settle:1})};
const MINE={rsn:1,sunIn:1,sunOut:1,turnW:1,wetOut:1,lick:1,graze:1,hide:1,out:1,sniff:1,come:1,eat:1,done:1,corner:1,down:1,sinkS:1};
const EAT={eat:140,chew:1.1,rest:40};
const sPos=()=>sn.surf===1||sn.surf===-1?sn.h:sn.x,litS=()=>Nt.lit(sn.sc,sn.surf,sPos());
// 爬着的时候碰上太阳和水。返回 true 表示已经接手
function weather(d){const s=sn,k=SB.k,L=litS();s.h=GY-s.y;if(resting){if(s.off)return false;take();to('sunIn',{rest:1});return true}
 if(L>.3&&!s.hot){s.hot=1;if(!s.naked&&!s.goal&&(s.ate||Math.random()<.5)){s.ate=0;take();to('sunIn');return true}s.slow=1}else if(L<.05){s.hot=0;s.slow=0;s.ate=0}
 k.ec=mix(k.ec??1,s.slow&&L>.12?.74:1,Math.min(1,d*2));SB.V.sp=20*mix(1,.45,cl((1-k.ec)/.26))*(s.run>0?2.3:s.rr?2:1);if(!k.goal)s.rr=0;
 if(Wx.snWet()>.06&&!s.naked){take();to('sunIn');log('下雨了，蜗牛缩进壳里');return true}if(s.slow&&L>.12&&Math.random()<d*.75&&!s.surf)Nt.drop(OX+s.x+s.fl*s.k*rnd(28,44),OY+GY-s.k*rnd(34,46),-s.fl*rnd(8,18),-rnd(18,30));
 if(!s.surf&&!k.goal&&!Gn.wallAt(s.sc,s.x)&&Gn.wallAt(s.sc,s.x+k.dir*s.k*80)){take();if(clk<(s.hw||0)+40){s.hw=0;to('sunIn',{pre:rnd(60,150)});log('蜗牛被草垛夹在中间，缩起来歇着')}else{s.hw=clk;to('turnW')}return true}
 const P=Nt.Pd;if(!s.surf&&P.sc===s.sc&&P.g>.12){const rx=Nt.RX(),dx=P.x-s.x;if(Math.abs(dx)<rx+s.k*36){take();to('wetOut',{ox:dx>=0?-1:1});return true}if(dx*k.dir>0&&Math.abs(dx)-rx<s.k*50+2){const g0=s.goal;take();s.back=g0||s.back;s.goal=null;to('turnW');Nt.ripple(P.x-Math.sign(dx)*rx*.84,13,.9);return true}}
 return false}
const REST_={shell:1,ball:1,crawl:1,come:1,down:1};
// 从原来的大脑接过来
function take(){const k=SB.k,P=SB.pose,j=SB.sideJ();sn.sc=k.scr;use(sn.sc);sn.br=0;sn.surf=j===0?0:j===1?-1:j===3?1:2;sn.x=P.x-OX;sn.y=P.y-OY;sn.h=GY-sn.y;const f=j===0||j===1?k.dir:-k.dir;sn.fl=sn.flv=f;Object.assign(sn,{st:'crawl',t:0,e:1,b:0,g:k.g,naked:k.naked?1:0,rot:0,cr:0,sq:0,sv:0,tp:null,tl:0,big:0,lk:0,pin:0,stay:0,settle:0,ws:8,willBreak:0,shake:0,ph:k.ph,mv:k.mv,snf:0,sw:0,lift:0,m:null,mo:null,pop:1,vx:0,vy:0,om:0});SB.k.goal=null}
// 交还给原来的大脑
function give(){use(sn.sc);const j=[0,3,2,1][sn.surf<0?3:sn.surf],x=OX+(sn.surf===1?0:sn.surf===-1?ww:sn.x),y=OY+(sn.surf===2?0:sn.surf?GY-sn.h:GY),dir=(j===0||j===1?1:-1)*sn.fl;SB.V.S=sn.k;SB.place(sn.sc,j,x,y,{dir,g:sn.g,naked:!!sn.naked,st:sn.st=='ball'?'ball':sn.st=='shell'?'shell':'crawl',t:sn.t,rot:sn.rot,ph:sn.ph});sn.br=1;sn.stay=sn.pin=0;sn.m=null;sn.lift=0}
function goalStep(){const p=sn.goal,k=SB.k;if(!plants.includes(p)||PM.doomed(p)||p.mode!='grow'||p.w>0||p.b>0||(k.st=='crawl'&&p.sc!==k.scr)||['carry','held','fall','roll'].includes(k.st)){sn.goal=null;k.goal=null;SB.force(null);return}
 if(k.st!='crawl'){k.goal=null;return}if(k.goal||!straight())return;use(p.sc);const[px,py]=PM.pos(p),w=WK();
 if(w==0)sn.gd=SB.dirTo(p.sc,0,OX+px,OY+GY)>0?1:-1;const j=w==1?(p.wall>0?3:1):0,x=OX+(w==1?(j==3?0:ww):Math.max(20,Math.min(ww-20,nearS()))),y=OY+(w==1?GY-nearS():GY);
 SB.goTo(p.sc,j,x,y,()=>{if(sn.goal!==p||!sn.br)return;take();sn.goal=p;beginEat(p)})}
function beginEat(p){const s=sn;if(s.half==null||!(p.e>0))s.half=pick(RULE.half)?1:0;s.fl=s.gd;p.side=-s.gd;s.lay=0;s.swp=false;s.want=null;s.hold0=0;s.back=null;to('eat');log(p.e>0?'蜗牛接着啃':s.half?'蜗牛开始啃菜（只想啃一半）':'蜗牛开始啃菜');cnt('啃菜')}
function brainSnail(d){const s=sn;if(s.k<s.kk)s.k=Math.min(s.kk,s.k+d*.33/300);SB.V.S=s.k;if(s.goal)goalStep();if(!s.br)return;snShot=SB.step(d*1000);for(const q of SB.takeShards()){const i=SB.k.scr,z=scr[i];shards.push({...q,sc:i,x:q.x-z.x0,y:q.y-z.y0,s:q.s*sn.k,gy:z.h})}if(!s.br)return;const k=SB.k,P=SB.pose,j=SB.sideJ();s.sc=k.scr;use(s.sc);s.x=P.x-OX;s.y=P.y-OY;s.surf=j===0?0:j===1?-1:j===3?1:2;s.st=k.st=='crawl'?'crawl':'busy';if(k.st=='crawl'&&straight()&&!SB.pressed&&weather(d))return;s.naked=k.naked?1:0;s.g=k.g;s.e=k.e;s.b=k.b;s.fl=j===0||j===1?k.dir:-k.dir;if(s.off&&k.st=='crawl'&&straight()&&!SB.pressed){take();to('sinkS')}}
function snailTick(d){const s=sn;if(s.st=='gone'){stepBits(d);return}
 if(s.br){stepBits(d);brainSnail(d);return}use(s.sc);
 if(REST_[s.st]&&!C.mt&&!s.pin&&!(s.off&&s.st=='crawl')){give();stepBits(d);return}
 if(s.k<s.kk&&s.st!='held'&&!s.naked){s.k=Math.min(s.kk,s.k+d*.33/300)}
 if(resting&&!s.off&&['crawl','sniff','come','eat','done'].includes(s.st)&&s.g>.99&&!C.mt){s.goal=null;to('sunIn',{rest:1})}
 if(s.st=='crawl'){if(s.off){to('sinkS');return}if(s.goal){if(plants.includes(s.goal)&&!PM.doomed(s.goal)&&s.goal.mode=='grow'&&!s.goal.w&&!s.goal.b)to('come');else s.goal=null}else if(s.surf)to('down')}
 if(!MINE[s.st]){stepS(d);if(s.surf===2)s.y=0;else if(s.surf){s.y=GY-s.h;s.x=s.surf>0?0:ww}s.flv+=(s.fl-s.flv)*Math.min(1,d*7);s.snf*=Math.exp(-d*4);s.lift=Math.max(0,s.lift-d*3);return}
 stepBits(d);s.t+=d;s.ph+=d*.8;let mv=0;const p=s.goal,sG=()=>s.surf?s.h:s.x,sS=v=>{if(s.surf)s.h=v;else s.x=v};
 const crawl=(to1,v)=>{const q0=to1-sG(),dir=Math.sign(q0);s.fl=dir||s.fl;const m=d*v*Math.max(0,1+.8*sin(s.ph));mv=1;s.ph+=d*3.4;if(Math.abs(q0)<=m){sS(to1);return 1}sS(sG()+dir*m);return 0};
 if(['sniff','come','eat'].includes(s.st)&&(!p||!plants.includes(p)||PM.doomed(p)||p.mode!='grow')){s.goal=null;s.m=null;to('crawl')}
 else switch(s.st){
 case'sunIn':{const t=s.t;if(t<.5)s.e=1-.2*sin(PI*Math.min(1,t*2.4));else if(t<.85){s.e=mix(1,.62,ease((t-.5)/.35));s.sw=5*sin(t*30)*(1-(t-.5)/.35)}else if(t<1.3)s.e=mix(.62,0,ease((t-.85)/.45));else{s.e=0;s.sw=0;if(!s.sv0){s.sv0=1;s.sv=-3}if(s.pre>0){s.pre-=d;if(Wx.snWet()>.02)s.pre=0}s.wt=resting||s.pre>0||s.ride||litS()>.05||Wx.snWet()>.015?0:(s.wt||0)+d;if(s.off)to('sinkS');else if(s.wt>1.3){s.wt=0;s.sv0=0;s.rest=0;to('sunOut')}}break}
 case'rsn':{const u=s.t/2.4;s.snf=ease(u*5)*(1-ease((u-.85)/.15));s.sw=sin(s.t*5)*9*ease(u*4)*(1-ease((u-.75)/.25));if(u>=1){s.snf=s.sw=0;Wx.snailPlan()}break}
 case'sunOut':{const t=s.t;if(t<.9)s.e=.76*ease(t/.9);else if(t<2){const u=(t-.9)/1.1;s.e=.76+.06*sin(t*3);s.sw=8*sin(t*5)*sin(PI*u);s.snf=sin(PI*u)}else{s.e=mix(s.e,1,ease((t-2)/.9));s.snf*=.95;s.sw*=.9}if(t>2.9){s.e=1;s.hot=litS()>.05?1:0;to('crawl')}break}
 case'turnW':{const t=s.t;if(t<.55){s.e=1-.32*sin(PI*Math.min(1,t*2));s.x-=s.fl*d*7*(1-t/.55)}else if(t<1.85){const u=(t-.55)/1.3;s.e=1;s.sw=9*sin(t*5.4)*sin(PI*u);s.snf=sin(PI*u)}else{s.sw=s.snf=0;s.fl=-s.fl;to('crawl');SB.k.left=300;SB.k.rest=0}break}
 case'wetOut':{const t=s.t,P=Nt.Pd,rx=Nt.RX();if(t<.5)s.e=1-.2*sin(PI*Math.min(1,t*2.4));else if(t<1.7){const u=(t-.5)/1.2;s.e=1;s.sw=10*sin(t*5.2)*sin(PI*u);s.snf=sin(PI*u)}else if(P.st&&P.sc===s.sc&&Math.abs(s.x-P.x)<rx+s.k*50&&!s.out0){s.sw=s.snf=0;let o=s.ox;const x1=P.x+o*(rx+s.k*52);if(x1<20||x1>ww-20)s.ox=o=-o;if((s.wt=(s.wt||0)+d)>.75){s.wt=0;Nt.ripple(s.x+rnd(-14,14),14,.8)}crawl(P.x+o*(rx+s.k*56),30)}else{s.out0=(s.out0||0)+d;s.shake=1.6*sin(T/22)*(1-cl(s.out0/.6));if(Math.random()<d*22)Nt.drop(OX+s.x+rnd(-20,20)*s.k,OY+GY-rnd(4,30)*s.k,rnd(-40,40),-rnd(30,70),1);if(s.out0>.6){s.out0=0;s.shake=0;to('crawl');SB.k.left=300;SB.k.rest=0}}break}
 case'lick':{const t=s.t,g=s.lkT,go=g&&(g.r>.25||g.st)&&t<s.lkD;s.m=s.ml=[76+2.5*sin(t*2.1),-1];if(t>.7&&go){s.chew=Math.abs(sin(t*3.6));if(g.lick)g.lick(d)}else s.chew=0;if(go)s.lkE=t;else if(t>(s.lkE||0)+.75){s.m=null;s.lift=0;s.lkT=null;to('crawl');SB.k.left=300;SB.k.rest=0}break}
 case'graze':Gn.graze(s,d);break;
 case'hide':s.e=0;s.pop=ease(s.t/1.5);if(s.t>2.1)to('out');break;
 case'out':s.pop=1;s.e=cl(s.t/1.8*1.02-.06*sin(PI*Math.min(1,s.t/1.8*2)));if(s.t>=1.8){s.e=1;to(s.goal?'sniff':'crawl')}break;
 case'sniff':{const u=s.t/2;s.snf=ease(u*5)*(1-ease((u-.85)/.15)*.5);s.sw=sin(s.t*5.2)*9*ease(u*4)*(1-ease((u-.75)/.25));if(u>=1)to('come');break}
 case'come':if(!C.mt)break;s.snf=mix(s.snf,.35,d*2);s.sw*=1-d*4;if(WK()==1&&!s.surf){const wx=p.wall>0?34:ww-34;if(crawl(wx,25))to('corner',{cd:1,surf:p.wall,h:0,cu:0})}else if(s.surf&&(WK()!=1||s.surf!==p.wall))to('down');else if(crawl(nearS(),25))beginEat(p);break;
 case'corner':s.cu=Math.min(1,s.t/1.6);mv=1;s.ph+=d*3;if(s.cu>=1){if(s.cd>0){s.h=34;s.fl=1;to('come')}else{const w=s.surf;s.surf=0;s.x=w>0?34:ww-34;s.y=GY;s.fl=w;s.flv=w;to('crawl')}}break;
 case'down':if(crawl(34,24))to('corner',{cd:-1,cu:0});break;
 case'eat':{s.snf*=1-d*2;s.sw*=1-d*4;const stop=s.half?Math.ceil(s.nL*.5)/s.nL:1,cyc=5/EAT.chew,TT=T/1000,z=(TT%(cyc*(1+EAT.rest/100)))/cyc,work=z<1,Et=s.E,W=s.want,dist=W&&s.m?Math.hypot(s.m[0]-W[0],s.m[1]-W[1]):99;
  // 换到茎的另一侧：先退出来，再从那一边探进去；嘴没到位就不咬
  s.swp=!!Et&&Et.ph=='cut'&&!!Et.back!==!!s.lay;if(s.swp&&dist<7){s.lay=Et.back?1:0;s.swp=false;s.hold0=0}const wait=s.swp||Et&&Et.ph=='cut'&&Et.c<.05&&dist>5&&(s.hold0||0)<5;s.hold0=wait?(s.hold0||0)+d:0;
  if(s.t>1.2&&work&&!wait){const v=Et&&Et.ph=='eat'?.35+1.3*sin(TT*EAT.chew*PI)**2:1;p.e=Math.min(stop,p.e+d/EAT.eat*(1+EAT.rest/100)*v)}p.fix=0;s.chew=work?Math.abs(sin(TT*EAT.chew*PI)):mix(s.chew,0,Math.min(1,d*6));
  if(p.e>=stop){s.chew=0;if(p.e>=1){if(pick(RULE.re)){Object.assign(p,{e:0,fix:0,re:1,t:.34,h:0,b:0,seed:p.seed+7});PM.rebirth(p);log('菜被啃光了，残根还能再长')}else{Object.assign(p,{e:0,fix:0,re:1,t:.34,h:0,b:0,mode:'dead'});log('菜被啃光，残根也死了')}}else log('蜗牛啃了一半，不想吃了');s.goal=null;s.ate=1;to('done')}break}
 case'done':if(s.t>1.3){s.fl=-s.gd;if(s.surf)to('down');else to('crawl')}break;
 case'sinkS':s.e=1-ease(s.t/.8);if(s.t>.9){s.e=0;s.pop=1-ease((s.t-.9)/1.3)}if(s.t>2.3){to('gone');log('蜗牛缩回壳里，沉下去了')}break}
 s.mv+=(mv-s.mv)*Math.min(1,d*6);s.flv+=(s.fl-s.flv)*Math.min(1,d*7);if(s.surf===2)s.y=0;else if(s.surf){s.y=GY-s.h;s.x=s.surf>0?0:ww}else s.y=GY;
 const eating=s.st=='eat'&&s.goal,gz1=s.st=='graze';if(eating)eatPose(d);const lk1=s.st=='lick';s.lift=mix(s.lift||0,eating||gz1||lk1&&s.lkE>s.t-.05?1:0,Math.min(1,d*(eating?1.6:lk1||gz1?5:2.6)));if(!eating&&!lk1&&!gz1&&s.lift<.02)s.m=null}
// 嘴跟着正在啃的那片叶子走
function eatPose(d){const s=sn,p=s.goal,t=s.E,w=WK(),dd=s.gd,K=s.k,[px,py]=PM.pos(p),P0=w==1?GY-py:px,R=36*K/.6,c=(t?t.ph:'cut')=='cut',bx=t&&t.bx!=null?t.bx:0,bz=t&&t.bz!=null?t.bz:0,sp=t&&t.sp!=null?t.sp*dd:0,far=Math.max(0,sp);let want,body;
 if(w==1){const y=P0+bz*84;want=s.swp?[y-34,30]:c?[y-4+(s.lay?5:0),Math.max(11,Math.abs(bx)*84+9)]:[y-(s.lay?20:12),24];body=want[0]-R}
 else{const b0=P0+bx*84,hz=w==2?bz*84:0;want=s.swp?[b0-dd*66,13]:c?(s.lay?[b0+dd*(sp*10+3),12+hz]:[b0+dd*(far*11-8),8.5+hz]):[b0-dd*(s.lay?46:34),12.5+hz*.4];body=want[0]-dd*(c&&!s.swp?46:40)*K/.6}
 s.want=want;const g=s.surf?s.h:s.x;if(!s.m)s.m=[want[0]-dd*18,want[1]-10];const r=1-Math.exp(-d*3.6);s.m[0]+=(want[0]-s.m[0])*r;s.m[1]+=(want[1]-s.m[1])*r;const q0=body-g,v=Math.max(-1,Math.min(1,q0/8));if(Math.abs(q0)>3){const n1=g+v*20*.85*d;if(s.surf)s.h=n1;else s.x=n1;s.mv=mix(s.mv,.6,Math.min(1,d*5));s.ph+=d*2*Math.abs(v)}
 const g2=s.surf?s.h:s.x,ch=s.chew||0;s.ml=Snail.reach((s.m[0]-g2)*s.fl/K+ch*2.2,-(s.m[1])/K+ch*1.5);const ms=g2+s.ml[0]*K*s.fl,mh=-s.ml[1]*K;s.mo=w==1?{x:(mh-2)*p.wall,y:ms-P0-3}:{x:ms-P0-dd*3.5,y:mh}}
const stepBits=d=>{for(const p of shards){p.t+=d;if(p.t>6)continue;p.vy+=900*d;p.x+=p.vx*d;p.y+=p.vy*d;p.a+=p.w*d;if(p.y>p.gy-2){p.y=p.gy-2;p.vy*=-.3;p.vx*=.6;p.w*=.5}}while(shards.length>45)shards.shift();shards=shards.filter(p=>p.t<Math.max(4,RM.shell));for(const c of dust){c.t+=d;c.vy+=300*d;c.x+=c.vx*d;c.y=Math.min(c.gy,c.y+c.vy*d)}dust=dust.filter(c=>c.t<.5)};
const snTxt=()=>({air:'壳飞出去了',roll:'弹回来，滚来滚去',shell:`躲在壳里，${Math.max(0,Math.ceil(sn.ws-sn.t))} 秒后出来`,emerge:'探头出来，接着爬',crawl:sn.naked?`没壳了，自己慢慢长 ${Math.round(sn.g*100)}%`:'到处爬',ball:'吓成一团小肉球',uncurl:'慢慢伸开，光着身子爬',bfall:'撞碎了',retract:'缩进壳里',grab:'被咬住了',held:'被叼住了'}[sn.st]||'');
const snTx=()=>({hide:'蜗牛的壳从边上冒出来',out:'蜗牛探出头来',sniff:'蜗牛闻到味，竖起触角',come:'蜗牛闻着味爬过去',eat:sn.goal?`蜗牛在啃菜，已经啃了 ${Math.round(sn.goal.e*100)}%`:'',done:'蜗牛吃好了',corner:'蜗牛转过墙角',down:'蜗牛从墙上爬下来',sinkS:'蜗牛要走了',rsn:'蜗牛竖起触角，闻到要下雨了',sunIn:resting?'蜗牛缩在壳里休息':sn.pre>0?'蜗牛先缩好，等着下雨':Rn.on?'蜗牛缩在壳里躲雨':'蜗牛缩回壳里等一等',sunOut:'蜗牛探出来看看',turnW:'蜗牛碰到水，掉头',wetOut:'蜗牛脚下冒水了，从近的那边爬出去',lick:'蜗牛在舔地上的蜜',graze:'蜗牛在啃草'}[sn.st]||snTxt());
// ---------- 乌鸦的打算 ----------
function arrive0(){me.out=0;C.m='w';job=null;C.stay=Gn.stay();C.big=clk-rnd(60,150);C.napAt=0;C.fromBath=-1e9;C.poopAt=clk+rnd(120,240);C.meetAt=clk+rnd(15,90);C.rolled=-1;C.eat=null;C.rest=0;cur={...UP};snap=null;bl0=null;V.still=0}
const enter=(x,f,sc)=>{me.sc=sc??me.sc;use(me.sc);arrive0();let d=f||(x>ww/2?-1:1);if(!f&&!outer(-d))d=-d;face=d;if(outer(-d)){me.x=d>0?-80:ww+80;me.y=Math.max(60,hh*.2)}else{me.x=inW(x-d*300);me.y=-90}return wrapF(fly(x,GY,'in'),'乌鸦飞来了')};
function arrive(sc,x){if(!me.out||Wn.on||Gn.noCrow())return;const j=sc??(Math.random()*scr.length|0);seq=[()=>{use(j);return enter(x??rnd(ww*.2,ww*.8),0,j)}]}
// 飞到另一块屏幕
const goScreen=(j,x)=>j===me.sc?[]:[()=>{const a=scr[me.sc],b=scr[j],x1=(x??rnd(b.w*.2,b.w*.8)),X=x1+b.x0-a.x0;return X>me.x!==face>0?flip(-face):null},()=>{const a=scr[me.sc],b=scr[j],x1=x??rnd(b.w*.2,b.w*.8),f=fly(x1+b.x0-a.x0,b.y0+b.h-a.y0),e=f.end;f.end=()=>{e.call(f);me.sc=j;me.x=x1;use(j);me.y=GY;snap=null;prv=from=null};return wrapF(f,'飞到另一块屏幕')}];
const inRain=(i,x)=>Rn.at(i,x)>.04;
const meetOK=()=>E.snail&&!inRain(me.sc,me.x)&&!inRain(sn.sc,sn.x)&&!Frog1.riding()&&sn.st!='gone'&&sn.sc===me.sc&&(!sn.br||SB.k.st=='crawl'&&!SB.pressed&&straight())&&!sn.surf&&!sn.naked&&!sn.off&&sn.g>.99&&['crawl','sniff','come','eat','done'].includes(sn.st)&&sn.x>70&&sn.x<ww-70&&!Nt.inP(sn.x);
function meetPlan(mode){sn.hit=clk;const tiny=sn.k<.35;mode=tiny?'tiny':mode||(pick(Q.jump)?'jump':Math.random()*100<Q.carry/(1-Q.jump/100)?'carry':'side');let meet=tiny||mode=='carry';
 let f=meet?-sn.fl:sn.fl;const L=mode=='carry'?120:tiny?88:108,tx=ff=>(ff===-sn.fl?sn.x-ff*sn.k*50:tailS()[0])-ff*S*(L-6.5),ok=v=>v>26&&v<ww-26;if(!ok(tx(f))){if(!meet){mode='carry';meet=true;f=-f;if(!ok(tx(f)))return[]}else return[]}
 const eating=sn.st=='eat',br0=eating?'，打断了它啃菜':'';log({jump:'乌鸦盯上了蜗牛',side:'乌鸦盯上了蜗牛',carry:'乌鸦想把蜗牛叼走',tiny:'乌鸦发现一只小蜗牛'}[mode]+br0);cnt('动蜗牛');if(eating)cnt('打断啃菜');
 held=0;fk=0;const x0=()=>tx(f),wrong=(sn.x-me.x)*f<40,chk=()=>{if(!meetOK()){seq=[];sn.stay=sn.pin=0;C.mt=0;C.meetAt=clk+rnd(60,180);return null}return null};if(sn.br){const g0=sn.goal;take();sn.goal=g0}C.mt=1;
 const stand1=()=>{const v=inW(x0());wm='悄悄走近';return Math.abs(v-me.x)<3?null:walk(v)};
 const ap=[...(wrong?[()=>{const v=inW(sn.x-f*190),d=v>me.x?1:-1;return d!==face?flip(d):null},()=>wrapF(fly(inW(sn.x-f*190),GY),'绕到另一边')]:[]),()=>face!==f?flip(f):null,chk,()=>{sn.stay=1;return stand1()},()=>face!==f?flip(f):null,chk,stand1,()=>{sn.goal=null;return null}];
 const bite=[lunge,tug,()=>backSteps(2),peer],near=l=>()=>{const x=inW(sn.x-face*l());wm='再走过去';return Math.abs(x-me.x)>3?walk(x):null},end=[()=>{fk=0;held=0;C.mt=0;if(sn.st!='gone')sn.pin=sn.stay=0;return null}];
 if(mode=='tiny')return[...ap,()=>{to('retract',{e0:1,pin:1});return wait(.5,'小蜗牛看见它，自己先缩起来')},()=>goNear(getB()[0],70),()=>wary('左右看看，没人吧'),grabB,toss1,()=>{log('小蜗牛被整只吞了');cnt('蜗牛被吃');return null},flyAway,...end];
 if(mode=='jump'||mode=='fly'||mode=='step'){const up=mode=='fly'||mode=='jump'&&pick(Q.up),top=()=>up?[sn.x+face*R1()*.55,sn.y-R1()*1.82]:[sn.x+face*R1()*.08,sn.y-R1()*1.97],n0=3+(Math.random()*2|0),T0=up?'站在壳上，使劲啄':'一只脚踩着壳，使劲啄',o=[...ap,...bite,...(up?[near(()=>R1()+58),()=>flutterTo(sn.x,sn.y-2*R1()+.6,'小飞一下，落到壳上')]:[near(()=>R1()*cos(.62)+S*(38-6.5)),stepOn])];
  for(let i=0;i<n0;i++)o.push(()=>peck(top,1.15*Q.hit/100,up?96:74,T0,()=>{sn.cr=Math.min(5,Math.ceil((i+1)/n0*5));if(i==n0-1)smash()}));
  return[...o,()=>{sn.pin=1;return up?leap(inW(sn.x-face*30),GY,5,'啪！壳碎了',.2):rise('啪！壳碎了',.25)},step1,...eatBall(),()=>{log('乌鸦啄碎壳，把蜗牛吃了');cnt('蜗牛被吃');return null},...afterEat(),...end]}
 if(mode=='side'){const br=pick(Q.brk),ea=pick(Q.eat),pt=()=>[sn.x-face*R1()*.74,sn.y-R1()*1.62],n0=br?3+(Math.random()*2|0):4,T0='站在旁边，斜着啄两下',o=[...ap,...bite,near(()=>R1()*.74+S*(84-6.5))];
  for(let i=0;i<n0;i++){o.push(()=>peck(pt,(i%2?.5:.62)*Q.hit/100,40,T0,()=>{sn.cr=br?Math.min(5,Math.ceil((i+1)/n0*5)):Math.min(1,sn.cr+.5);if(br&&i==n0-1)smash()}));if(!br&&i==1)o.push(()=>rise('没碎？再来两下',.35))}
  if(!br)return[...o,()=>{sn.pin=0;return rise('啄不动')},()=>look2('没意思，左右看看'),...leave(),...end];
  if(ea)return[...o,startle,peer2,...eatBall(),()=>{log('乌鸦把没壳的蜗牛吃了');cnt('蜗牛被吃');return null},...afterEat(),...end];
  return[...o,startle,()=>{sn.pin=0;return flip(-face)},()=>{log('壳碎了，乌鸦自己吓跑了');return flyOut(face,'碎了，吓得直接飞走')},...end]}
 const br=pick(Q.wall),ea=pick(Q.back);return[...ap,()=>{to('retract',{e0:1,pin:1,ws:Q.wait});return wait(.55,'蜗牛一看不对，先缩了',s=>{s.ex=.9;s.ey=.6})},()=>goNear(sn.x-face*R1()*.35,84),grabShell,liftS,()=>carry(br),
  ...(br&&ea?[()=>until(()=>sn.st=='ball',.7,snTxt),()=>{sn.pin=1;return comeBack()},...eatBall(),()=>{log('蜗牛撞碎了壳，被乌鸦吃了');cnt('蜗牛被吃');return null},...afterEat()]:[()=>{C.back=rnd(6,14);return null}]),...end]}
const midFree=i=>{use(i);const ok=PM.alive(i)<2&&ww>560&&Nt.midClear(i)&&!(Hide.H.on&&Hide.Hl.sc===i&&Math.abs(Hide.Hl.x-ww/2)<115)&&!plants.some(p=>p.sc===i&&Math.abs(PM.pos(p)[0]-ww/2)<115);return ok},riteAt=()=>{const f=F,L=scr.map((_,i)=>i).filter(midFree);use(f);return L.includes(me.sc)?me.sc:L.length?L[Math.random()*L.length|0]:-1};
let RITE0=[0,0],rid=0;
const snQuiet=()=>sn.st=='gone'||!(sn.br&&(SB.pressed||['roll','floor','wall','fall','carry','held'].includes(SB.k.st)));
let RC=0,RD=0;              // 正在清场 / 菜和蜂巢变淡了多少
const canRite=()=>E.veg&&!Rite.on&&snQuiet()&&!PM.held&&!Frog1.held()&&!Rn.on&&!Gn.still()&&riteAt()>=0;
// 青蛙走、蜗牛走、蜂回巢、蚯蚓钻回去；水坑阳光在 nature 里退
const clearOut=()=>{RC=1;log('乌鸦要变成紫芽了，大家先离场');Frog1.leave(1);for(const w of Cr.list)w.gone1=1;if(sn.st!='gone'){sn.goal=null;SB.k.goal=null;if(sn.br&&straight()){take();to('sinkS')}else sn.off1=1}return null},
clean1=()=>sn.st=='gone'&&!Frog1.here()&&!Nt.Pd.st&&!Nt.Lt.st&&!Cr.list.length;
const waitClear=()=>{let t=0;return{dur:1e9,step(_,d){t+=d;msg='等大家都走开';const s=stand();s.sx=face;s.p=[me.x,GY];s.hc=[36+2*sin(t*1.3),-110+1.5*sin(t*.9)];if(sn.off1&&sn.st!='gone'&&sn.br&&straight()){sn.off1=0;take();to('sinkS')}if(clean1()||t>32||!RC)this.dur=0;return s}}};
const ritePlan=()=>{clearOut();const j=riteAt();return j!==me.sc?[...goScreen(j,scr[j].w/2-170),()=>{seq=canRite()?rite2():[];return null}]:rite2()};
const rite2=()=>[...goSide(ww/2-170,1,'走向正中间'),waitClear,()=>{const f=canRite()&&clean1()&&midFree(me.sc);use(me.sc);RC=0;if(!f){log('还有东西没走开，紫芽先算了');return null}RS=me.sc;cnt('紫芽');log('乌鸦要变成紫芽了');C.tasks=[];C.eat=null;Rite.begin(640,TXT);RITE0=[OX+ww/2,OY+GY];rid++;me.out=1;C.alone=rnd(180,540);return null}];
const big=()=>clk>C.big+180,poolFor=()=>E.crow&&Nt.Pd.st&&Nt.Pd.st<3&&Nt.Pd.g>.7&&!Rn.on&&!Nt.Pd.seen&&(big()||clk>C.big+20&&C.act0=='sun')&&!Rite.on,sunFor=()=>E.crow&&Nt.Lt.st&&Nt.Lt.st<3&&Nt.Lt.g>.7&&!Rn.on&&!Nt.Lt.used&&(big()||clk<C.fromBath+90)&&!Rite.on;
const napFor=()=>big()&&clk>C.napAt&&idleT>(Nt.isNight()?90:180)&&!(Nt.Lt.st&&Nt.litMe()>.2);
const act=(k,l)=>{C.act=C.act0=k;return l};
// 要做的大事，一次一件
function bigThing(){
 if(Hide.Hl.req){if(Hide.Hl.sc!==me.sc)return goScreen(Hide.Hl.sc,Hide.Hl.x+90);return act('cover',Hide.cover())}
 if(resting)return act('sleep',Zz.plan(1e9));
 if(C.fq){const f=C.fq;const g=()=>{C.fq=0};
  if(f=='bath'||f=='drink'){if(!Nt.Pd.st||Nt.Pd.st==3){g();return null}if(Nt.Pd.sc!==me.sc)return goScreen(Nt.Pd.sc);g();Nt.Pd.seen=1;return act('bath',Bath.plan())}
  if(f=='bask'){if(!Nt.Lt.st||Nt.Lt.st==3){g();return null}if(Nt.Lt.sc!==me.sc)return goScreen(Nt.Lt.sc);if(Nt.Lt.g<.6)return[()=>wait(1,'等太阳照亮一点')];g();return bask()}
  if(f=='preen'){g();return act('preen',Preen.plan())}if(f=='feather'){g();return act('feather',Fe.plan())}if(f=='sleep'){g();return act('sleep',Zz.plan(rnd(60,120)))}if(f=='stretch'){g();return act('stretch',Zz.stretch())}
  if(f=='hop'){g();const h=Gn.crowPlan();if(h)return act('hop',h);return null}if(f=='ash'){g();return act('ash',CrAsh.plan(inW(Gn.ash()),2+(Math.random()*2|0)))}
  if(f=='frog'){g();return act('frog',Worm.frogPlan(C.fk,C.fx))}
  if(f=='rain'){g();return act('rain',Rk.plan(C.rk))}
  if(f=='worm'){g();return act('worm',C.wk!='big'&&Math.random()*100<RULE.small?Worm.nip():Worm.plan(C.wk=='big'?'':C.wk));}if(f=='hide'){g();return act('hide',Hide.plan())}if(f=='wax'){const h=Bz.heap();if(!h){g();return null}if(h.sc!==me.sc)return goScreen(h.sc);g();return act('wax',Bz.waxPlan())}if(f=='hang'){const h=Bz.N;if(!h||h.st!='empty'){g();return null}if(h.sc!==me.sc)return goScreen(h.sc);g();const p=Bz.hangPlan();if(p.length)return act('hang',p)}if(f=='hunt'){g();const h=Cr.huntPlan();if(h.length)return act('worm',h)}}
 if(C.poopAt<clk+4||C.tasks.length)return null;
 if(Hide.live()&&Hide.H.keep&&clk>Hide.H.at&&Hide.Hl.sc===me.sc&&!C.eat)return act('back',Hide.back());
 if(poolFor()){const P=Nt.Pd;if(P.sc!==me.sc){if(Math.random()<.6)return goScreen(P.sc);P.seen=1;return null}P.seen=1;if(clk>C.bathAt+1500)return act('bath',Bath.plan());if(Math.random()<.5)return act('drink',Bath.drink())}
 if(sunFor()){if(Nt.Lt.sc!==me.sc){if(Math.random()<.6)return goScreen(Nt.Lt.sc);Nt.Lt.used=1;return null}return bask()}
 if(C.preenSoon&&clk>C.preenSoon){C.preenSoon=0;return act('preen',Preen.plan())}
 if(C.fe&&big()&&!C.eat){C.fe=0;const v=Fe.plan();if(v.length)return act('feather',v)}
 if(napFor()&&!C.eat){C.napAt=clk+rnd(500,900);return act('sleep',Zz.plan(rnd(120,300)*(Nt.isNight()?2:1)))}
 return null}
function bask(){const L=Nt.Lt;if(!L.wall)return act('sun',Bask.plan());L.used=1;C.act0='sun';return[()=>{C.goB={ws:-L.wall,h:Math.max(80,L.h-4)};return null}]}
const waitFor=null;
function think(){C.mt=0;C.act='';C.sv=null;if(HOLDS())clean();if(sn.st!='gone'&&!sn.br)sn.stay=sn.pin=0;
 if(C.off){C.off=0;const d=me.x>ww/2?1:-1;return[()=>face!==d?flip(d):null,()=>{log('乌鸦飞走了');return wrapF(fly(d>0?ww+110:-110,60,'out'),'飞走了')}]}
 if(!me.out){const v=bigThing();if(v&&v.length)return v}
 while(C.tasks.length){const t=C.tasks.shift();if(plants.includes(t.p)&&t.p.mode=='grow'&&(t.k in{topR:1,tug:1,give:1}?t.p.w>=.45&&t.p.w<.6:t.p.b>=1&&t.p.w<.05)){const nm={topB:'站到花顶上，把花茎压断',bite:'去咬断花茎',cling:'抓着花茎晃一晃',topR:'落到枯枝上，压倒了',tug:'去扯枯花茎',give:'去扯枯花茎，扯不动'};if(me.out||me.sc===t.p.sc)log('乌鸦'+nm[t.k]);if(me.out||me.sc===t.p.sc)cnt(t.k in{topB:1,bite:1}?'踩断花':t.k=='cling'?'站花':'摇种子');if(!me.out&&me.sc!==t.p.sc){C.tasks.unshift(t);t.p.wt=45;return goScreen(t.p.sc)}me.sc=t.p.sc;use(me.sc);Lay.go(t.p,t.k);return seq}t.p.wt=0}
 if(me.out)return[];
 if(C.fq&&['meet','leave','purple'].includes(C.fq)&&!me.out){const f=C.fq;C.fq=0;if(f=='meet'&&sn.st!='gone'){if(sn.sc!==me.sc){C.fq='meet';return goScreen(sn.sc)}if(meetOK()){const m=meetPlan(['fly','step','side','carry'][dj++%4]);if(m.length)return m}}if(f=='leave'&&canLeave())return Exit.plan();if(f=='purple'&&canRite())return ritePlan()}
 if(clk>C.poopAt){C.poopAt=clk+rnd(120,240);const f=me.x-face*30;return[()=>f<20||f>ww-20?flip(-face):null,()=>rise('',.12),Poop.ground]}
 if(C.stay<=0&&canLeave()){if(canRite()&&pick(Gn.rl('purple')))return ritePlan();return Exit.plan()}
 if(clk>C.meetAt){C.meetAt=clk+rnd(60,180)/LV;if(sn.br&&sn.st=='crawl'&&!sn.surf&&!sn.naked&&sn.sc!==me.sc&&Math.random()<.5){C.meetAt=clk;return goScreen(sn.sc)}if(meetOK()){if(pick(Nt.isNight()?100-(100-RULE.ignore)/2:RULE.ignore))log('乌鸦看见蜗牛，装没看见');else{const m=meetPlan();if(m.length)return m}}}
 if(C.eat&&!Peck.live().length){const o=seeds.filter(s=>s.stuck&&!s.wall&&!s.end&&!s.gone&&!s.toy&&s.sc!==me.sc);if(o.length>2&&(C.eat=='all'||!Peck.eaten))return goScreen(o[0].sc)}
 if(C.eat){if(C.eat=='some'&&!Peck.eaten&&!C.hid){C.hid=1;if(ck(RULE.hide)&&Hide.can()){const h=Hide.plan();if(h.length)return act('hide',h)}}C.act='eat';const v=Peck.plan(C.eat=='all');if(v.length)return v;log(`乌鸦吃了 ${Peck.eaten} 颗种子`);if(Peck.eaten&&!seeds.some(s=>!s.gone&&!s.end)&&!Hide.H.on){log('种子被吃光了');cnt('吃光种子')}C.eat=null}
 else if(C.rolled!==batch&&liveAll()>2){C.rolled=batch;if(ck(RULE.eats)){C.eat=pick(RULE.all)?'all':'some';C.hid=0;Peck.begin();cnt('吃种子');log(C.eat=='all'?'乌鸦想把种子吃光':'乌鸦来吃种子')}}
 if(clk>C.fun){C.fun=clk+rnd(35,90)/LV*(Nt.isNight()?2:1);if(big()&&clk>C.preen+480&&(Preen.rdy('w')||Preen.rdy('t')||ck(RULE.preen*.4)))return act('preen',Preen.plan());const r=Math.random(),x=inW(me.x+(Math.random()<.5?-1:1)*rnd(60,180));if(r<.4)return[()=>x>me.x!==face>0?flip(-face):null,()=>Peck.hop(x,Math.random()<.5)];if(r<.6)return[Peck.glee];if(r<.8)return[()=>wary('疑神疑鬼')];return[Peck.tilt]}
 return[]}
const liveAll=()=>seeds.filter(s=>s.stuck&&!s.wall&&!s.end&&!s.gone&&!s.toy).length;
// 平时由原来的乌鸦大脑做主；这几样到点了才接手
const due=()=>Wn.on||C.off||resting||Hide.Hl.req||poolFor()||sunFor()||napFor()||C.fe&&big()||C.preenSoon&&clk>C.preenSoon||Hide.live()&&Hide.H.keep&&clk>Hide.H.at&&Hide.Hl.sc===me.sc||C.fq||C.tasks.length||clk>C.poopAt||C.stay<=0&&canLeave()||clk>C.meetAt&&sn.st!='gone'||C.eat||C.rolled!==batch&&liveAll()>2||clk>C.fun;
// 东西还叼着、翅膀还摊着就被打断：都收拾好
const HOLDS=()=>Fe.HF||Fe.LS||Hide.holding()||Worm.on&&!C.act||Zz.st||Nt.Pd.busy;
function clean(){if(C.act=='hop')CrHop.stop();Hide.abort();if(Hide.H.on&&!Hide.Hl.req&&Hide.Hl.busy&&!Hide.Hl.back)Hide.Hl.busy=0;Worm.reset();Fe.drop();Preen.fix();Zz.st=0;Nt.Pd.busy=0;C.sv=null;C.goB=0;C.up=0;C.act=''}
// 墙上：把墙当地面来算，画的时候再转 90 度
const wallP=p=>me.wl<0?[ww0+p[1]-GY,GY0w-p[0]]:[GY-p[1],p[0]];let ww0=0,GY0w=0;
const useWall=()=>{use(me.sc);ww0=ww;GY0w=GY;if(me.wl){ww=GY0w;GY=hh=1000;me.y=GY}};
function onWall(){const h=OC.wallAt();me.wl=h.ws>0?-1:1;use(h.i);me.sc=h.i;me.x=me.wl<0?h.h:GY-h.h;face=me.wl<0?1:-1;C.m='w';OC.yield(0);cur={...UP};snap=null;bl0=null;prv=from=null;job=null;seq=act('sun',Bask.wall());C.goB=0;C.up=0;useWall()}
function offWall(){use(me.sc);const h=me.wl<0?me.x:GY-me.x,ws=-me.wl;me.wl=0;me.y=GY;me.x=inW(ws>0?ww:0);clean();if(snapG)OC.setSnap(snapG);OC.placeWall(me.sc,ws,h);C.m='b';C.fun=clk+20;snap=null}
function toBrain(){use(me.sc);if(snapG)OC.setSnap(snapG);OC.place(me.sc,OX+inW(me.x),face);OC.yield(0);C.m='b';C.fun=Math.max(C.fun,clk+rnd(20,60))}
function toWorld(){const g=OC.ground();me.sc=g.i;use(g.i);me.x=inW(g.x-OX);me.y=GY;face=g.dir;cur={...UP};snap=null;bl0=null;prv=from=null;job=null;seq=[];C.m='w';OC.yield(0)}
const dress=s=>{if(!s)return s;for(const k of['w','t'])if(PIN[k].p<1){const f=v=>v==null?null:+v.toFixed(3);s.pn=['w','t'].map(k=>{const p=PIN[k];return[f(p.p),f(p.lo),f(p.wb),f(p.ed),f(p.pop),f(p.slv),f(p.gl??1)]});s.pn.push(PIN.geo.t.i);break}if(DROP.gw||DROP.gt)s.dp=[DROP.w,DROP.gw,DROP.t,DROP.gt];if(Bath.wet>.01)s.wet=+Bath.wet.toFixed(2);const a=!me.out&&s.p?(me.wl||C.m=='w'&&!s.off||C.m=='b'&&!s.phi)?Nt.litMe():0:0;if(a>.05)s.lit=Nt.glow(a);for(const k of['hfp','lo'])if(s[k])s[k]={...s[k],C:s[k].C.filter((_,i)=>i%2==0).map(p=>[+p[0].toFixed(1),+p[1].toFixed(1)])};for(const k of['fc','pfc'])if(s[k])s[k]={...s[k],pts:s[k].pts.map(p=>[+p[0].toFixed(1),+p[1].toFixed(1)])};return s};
const wsnap=s=>({...s,p:[s.p[0]+OX,s.p[1]+OY],S,V:[V.ab,V.af,50,V.still?1:0]});
function brainCrow(d){if(!resting)C.stay-=d;if(C.goB){if(OC.held||!Nt.Lt.st){C.goB=0;OC.stopGo()}else if(OC.arrived()&&!OC.pressed){onWall();return}}if(!OC.pressed&&!OC.held&&!C.goB){if(due()){OC.yield(1);if(OC.ready()){toWorld();return}}else OC.yield(0)}
 const s=OC.step(d*1000);snapG=dress({...s});const g=OC.ground();me.sc=g.i;use(g.i);me.x=inW(g.x-OX);me.y=GY;face=g.dir;msg=OC.label;snap=null}
let lastJ=null,bl0=null,blT=0;
function crowTick(d){if(Wn.crow(d))return;use(me.sc??=0);if(C.m=='b'&&!me.out){brainCrow(d);return}
 if(!me.out&&OC.pressedFor()>=2000){dropCrow(1);C.m='b';me.wl=0;OC.setSnap(snapG);brainCrow(d);return}
 if(me.out&&!job&&!seq.length&&!C.tasks.length){snap=null;snapG=null;C.mt=0;return}
 if(!me.out&&!resting)C.stay-=d;if(me.wl)useWall();
 let s,i=0;while(!job&&i++<14){if(!seq.length){if(me.wl){offWall();brainCrow(d);return}if(me.out&&!C.tasks.length)break;const v=think();if(!v||!v.length)break;if(v!==seq)seq=v}job=seq.shift()();if(job){job.t=job.rt||0;job.rt=0}if(C.goB&&!me.wl&&!job&&!seq.length){if(snap)me.x=inW(snap.p[0]);const g=C.goB;toBrain();C.goB=g;OC.climbTo(g.ws,g.h);brainCrow(d);return}}
 useWall();const ox0=OX,oy0=OY;if(job){const j=job;j.t+=d;if(j.t>=j.dur){s=j.step(Math.max(0,j.dur),d);if(j.pl&&j.pl.mode=='out')s.p=[-900,-900];V.still=0;job=null;j.end&&j.end()}else s=j.step(j.t,d);if(job===j&&j.dur===0)job=null}
 else if(me.out){snap=null;snapG=null;return}
 else{if(snap){me.x=inW(snap.p[0]);}toBrain();brainCrow(d);return}
 s=soft(s);
/*BLEND*/
 {const HK={preen:.06,feather:0,sun:.05,worm:.03,hide:.03,cover:.03,back:.03}[C.act];if(HK&&snap&&snap.sx===s.sx&&snap.hc&&!/甩|啵|断|松口|咬住$|往后/.test(msg)){const k=1-Math.exp(-d/HK);s.hc=[mix(snap.hc[0],s.hc[0],k),mix(snap.hc[1],s.hc[1],k)]}}
 if(C.act=='feather')Fe.body(s,d);Hide.seed(s);Worm.step(d,s);
 {const l=(T-C.lookT)/1000;if(l<1){const k=ease(l/.2)*ease((1-l)/.25);s.ro=(s.ro||0)-14*k;s.ex=0;s.ey=-.1*k;s.ll=Math.max(s.ll||0,.3*k);s.bw=2*k}}
 if(sn.st=='held'){const p=inBeak(s,sn.hold);if(!sn.big)sn.x=p[0],sn.y=p[1]+(sn.g<.5?13:RR)*sn.k*.8;else{const p1=tipR(s,1),b=bdir(s),cx=p1[0]+b[0]*R1()*HR,cy=p1[1]+b[1]*R1()*HR,w=ease((sn.lk||0)*5);sn.x=mix(sn.gx[0],cx,w);sn.y=mix(sn.gx[1],cy,w)+R1();sn.rot=mix(sn.rot0,(s.R+9)*s.sx*.8,ease(sn.lk||0))}}
 const cb=T-cawT;if(cb>=0&&cb<570&&!(s.k>.3)&&!Peck.aim&&!Hide.holding()&&sn.st!='held'){const k=cb<80?ease(cb/80):cb<430?1-.12*Math.abs(sin((cb-80)/70)):1-ease((cb-430)/140);s.k=k;s.mm=2;if(s.hc)s.hc=[s.hc[0]+4.5*k*((s.ps||0)>80?-1:1),s.hc[1]-2.5*k]}
 const S1=scr[me.sc];snap=me.wl||S1.x0===ox0&&S1.y0===oy0?s:{...s,p:[s.p[0]+ox0-S1.x0,s.p[1]+oy0-S1.y0]};if(me.wl){const q0=wallP(s.p);snapG=dress({...wsnap(s),p:[q0[0]+ox0,q0[1]+oy0],phi:me.wl*90});use(me.sc);return}snapG=s.p[0]<-250&&s.p[1]<-250?null:dress({...wsnap(s),p:[s.p[0]+ox0,s.p[1]+oy0]})}
// ---------- 保底：勾了的角色，没有别的路能回来时，自己会回来 ----------
const G={wind:0,sn:0,no:0};
function timers(d){if(Wn.on)return;if(C.back>0&&me.out&&!seq.length){C.back-=d;if(C.back<=0&&E.crow&&!Rite.on){arrive();return}}
 if(resting)return;if(Hide.Hl.req&&me.out&&!seq.length&&E.crow&&!Rite.on){log('乌鸦急忙飞过来');arrive(Hide.Hl.sc,Math.max(60,Math.min(scr[Hide.Hl.sc].w-60,Hide.Hl.x+(Math.random()<.5?-1:1)*70)));return}
 if((C.feT-=d)<=0){C.feT=180;if(!me.out&&Fe.left().length&&lk(RULE.fall))C.fe=1}
 if(me.out&&!seq.length&&E.crow&&!Rite.on&&!C.off&&!Rn.on)for(const[o,k]of[[Nt.Pd,'水坑'],[Nt.Lt,'阳光']])if(o.st&&o.g>.6&&!o.ask){o.ask=1;if(ck(RULE.visit)){cnt('来');log('乌鸦被'+k+'引来了');arrive(o.sc,o.wall?scr[o.sc].w*(o.wall<0?.8:.2):o.x+(o.x>scr[o.sc].w/2?-190:190));return}}
 for(const o of[Nt.Pd,Nt.Lt])if(!o.st)o.ask=0;
 if(sn.back&&!Nt.Pd.st&&snFree()&&sn.br){const p=sn.back;sn.back=null;if(plants.includes(p)&&!PM.doomed(p)&&p.mode=='grow'&&!p.w&&!p.b&&p.sc===sn.sc)smell(p)}
 if(Gn.still())return;const veg=hasVeg()||seeds.some(s=>!s.gone)||Hide.H.on||Hide.Hl.req,sna=sn.st!='gone',cr=!me.out||seq.length>0||Rite.on&&!Rite.left();
 if(!veg&&!sna&&!cr&&!Rite.on){G.no+=d;if(G.no>3){G.no=0;const k=['veg','snail','crow'].filter(k=>E[k]);start(k[Math.random()*k.length|0])}}else G.no=0;
 if(E.crow&&!cr&&!Rite.on){const no=!hasVeg();if(sna&&no&&!seeds.length||!sna&&!veg){C.alone-=Rn.on?0:d*(sna?1:6);if(C.alone<=0){C.alone=rnd(180,540);cnt('来');log('乌鸦飞来了');arrive(sna?sn.sc:null)}}}
 if(E.veg&&!veg&&!E.crow){G.wind+=d;if(G.wind>180){G.wind=0;use(Math.random()*scr.length|0);const l=Math.random()<.6,x=rnd(ww*.15,ww*.85);seeds.push({sc:F,x:Math.max(2,Math.min(ww-2,x+(Math.random()<.5?-140:140))),y:4,l,g:x>ww/2?-18:18,vx:0,vy:8,ph:rnd(0,6),fall:30,age:0,from:null,r:0,wind:1});log('风吹来一颗种子');cnt('风带来种子')}}else G.wind=0;
 if(E.snail&&!sna&&!E.veg&&!Rite.on){G.sn+=d;if(G.sn>150){G.sn=0;spawnS()}}else G.sn=0}
let rf=1;
function riteTick(d){if(!Rite.on||resting)return;if(!E.veg&&Rite.left()){rf=Math.max(0,rf-d/1.5);if(rf<=0){Rite.end();rf=1;log('没勾菜，紫花收走了')}return}rf=1;if(Rite.tt>3.2&&Rite.tt<243.2)d*=pace;for(let k=d;k>0;k-=.017)Rite.step(Math.min(.017,k));
 if(Rite.done()){use(RS);for(const s of Rite.seeds())seeds.push({sc:RS,x:Math.max(3,Math.min(ww-3,ww/2+s.x)),y:GY,stuck:1,wall:0,dark:1,l:false,ph:rnd(0,6),age:0,r:0});batch++;Rite.end();log('紫花落了一地黑种子')}}
// 菜被啃、被站着的时候，要知道叶子和花茎此刻在哪
function prep(){for(const p of plants)if(p===EP||p===sn.goal&&sn.st=='eat'||p.L&&(p.L.fall&&!p.L.hit||p.L.broke))PM.probe(p)}
let idleT=0;const useOf=()=>use(me.sc??0);
let pt=0;function tick(d){if(!scr.length)return;const f=resting?0:d*pace;T+=d*1000;if(!resting)clk+=d;idleT+=d;{const q=RC||Rite.on&&!Rite.left();if(RC&&(me.out&&!seq.length||!seq.length&&!job&&C.m=='b'))RC=0;RD+=((q?1:0)-RD)*Math.min(1,d*.9);if(RD<.004)RD=0;if(q&&!Rite.on&&!RC)RC=0}
 Se.step(d);Wn.step(d);Gn.step(d);Rn.step(d,Wn.on?0:f);Nt.step(d,f);PM.step(d,RC||Rite.on&&!Rite.left()?0:f);snailTick(d);Wt.step(d);crowTick(d);useOf();Bath.step(d,C.m=='w'&&!me.out?snap:null);Preen.step(d);Fe.step(d);if(!resting)Fe.age(d);Hide.step(d);if(!Wn.on||Cr.list.length)Cr.step(d);Bz.step(d);Rk.step(d);if(!Wn.on||Frog1.here())Frog1.step(d);Wx.step(d);if(C.m!='w'||me.out)Worm.step(d);use(LP);Poop.step(d);Lay.stepB(d);use(me.sc??0);Peck.step(d);riteTick(d);timers(d);pt+=d;if(pt>.05){pt=0;prep()}}
// ---------- 勾选 ----------
const vis=()=>[hasVeg()||seeds.some(s=>!s.gone)||Hide.Hl.m>0,sn.st!='gone',!me.out||seq.length>0||Rite.on&&!Rite.left()];
// 半路叫停：站在哪儿就从哪儿接着；人在半空就不能停
const inAir=()=>!me.wl&&!!(snap&&job&&(GY-snap.p[1]>7||snap.off));
function halt(){if(snap&&job){me.x=inW(snap.p[0]);if(!inAir())me.y=GY}job=null;seq=[]}
function dropCrow(noFall){C.mt=0;clean();if(me.wl){use(me.sc);me.x=inW(me.wl<0?ww:0);me.wl=0;me.y=GY;snap=null}if(C.m=='b')return;use(me.sc);const P=snap&&!me.out&&snap.p[0]>-60&&snap.p[0]<ww+60?[...snap.p]:null;if(EP)EP.wt=0;Lay.rel();seq=[];job=null;Peck.stop();if(sn.st=='held'){sn.y=GY;sn.x=inW(sn.x);sn.big=0;sn.tl=0;to(sn.g<.5?'ball':'shell',{ws:4})}sn.pin=0;sn.stay=0;held=0;fk=0;V.still=0;if(P){me.x=inW(P[0]);if(GY-P[1]>12&&!noFall){me.y=P[1];face=me.x>ww/2?-1:1;seq=[()=>wrapF(fly(inW(me.x+face*90),GY,'fall'),'扑着翅膀落下来')]}else me.y=GY}}
function setE(k,v){if(['pool','sun','worm','bee','rain','frog','hop','snd'].includes(k)){E[k]=v?1:0;return true}if(!v&&!['veg','snail','crow'].some(i=>i!==k&&E[i]))return false;E[k]=v?1:0;
 if(k=='veg'){if(v)start('veg');else{for(const p of plants){p.L=null;p.wt=0;if(!PM.doomed(p)){p.mode=p.cut?p.mode:'dead';p.die=1;p.ns=p.b>0?0:1}}if(EP)dropCrow();if(Rite.on&&!Rite.left());C.tasks=[];C.eat=null;for(const s of seeds)if(!s.end){s.end='fade';s.stuck=1;s.age=0;s.from=null}if(Hide.H.on)Hide.lose()}}
 if(k=='snail'){if(v){sn.off=0;if(sn.st=='gone')start('snail')}else if(sn.st!='gone'){sn.off=1;sn.goal=null;SB.k.goal=null;if(['held','air'].includes(sn.st)||!me.out&&sn.stay)dropCrow();if(['sniff','come','eat','done','hide','out','sunIn','sunOut','turnW','wetOut','lick','graze'].includes(sn.st))to('sinkS')}}
 if(k=='crow'){if(v){C.off=0;if(me.out&&!Rite.on)start('crow')}else{C.tasks=[];if(!me.out||seq.length)C.off=1;else C.back=0}}
 return true}
function plantOne(kind){if(!E.veg||Wn.on)return false;const L=scr.map((_,i)=>i).filter(i=>PM.alive(i)<2);if(!L.length)return false;use(L[Math.random()*L.length|0]);let x=rnd(ww*.12,ww*.88);for(let i=0;i<8&&plants.some(p=>p.sc===F&&Math.abs(PM.pos(p)[0]-x)<190);i++)x=rnd(ww*.12,ww*.88);PM.sow(x,GY-rnd(60,200),kind);return true}
function start(k){if(Wn.on){if(k=='crow'&&me.out&&!seq.length)Wn.do('come');return}if(k=='veg'&&!scr.some((_,i)=>PM.alive(i)))plantOne();if(k=='snail'&&sn.st=='gone'&&!Rite.on)spawnS();if(k=='crow'&&me.out){cnt('来');log('乌鸦飞来了');arrive()}}
function reset(only){Wn.reset();clean();Se.reset();Gn.reset();Bz.reset();Cr.reset();Worm.FG.st=0;Nt.reset();Rn.reset();Wt.reset();Rk.reset();Frog1.reset();Wx.reset();Hide.clear();Bath.reset();Fe.reset();Fe.load(null);me.wl=0;Object.assign(C,{big:-1e9,bathAt:-1e9,fromBath:-1e9,preen:-1e9,preenSoon:0,napAt:0,fe:0,fq:0});plants=[];seeds=[];EP=pl=null;PM.reset();Poop.reset();Lay.reset();Peck.stop();if(Rite.on)Rite.end();rf=1;RC=RD=0;sn.off1=0;OC.cancel();SB.cancel();sn.br=0;C.m='w';C.mt=0;me.sc=0;shards=[];dust=[];sn.st='gone';sn.goal=null;sn.off=0;sn.surf=0;sn.naked=0;sn.pin=0;sn.stay=0;me.out=1;me.y=GY;job=null;seq=[];snap=null;logs=[];Object.assign(C,{tasks:[],eat:null,off:0,back:0,poopN:0,alone:rnd(180,540),cnt:{},rolled:-1});G.wind=G.sn=0;const ks=['veg','snail','crow'].filter(k=>E[k]);start(only||ks[Math.random()*ks.length|0])}
// ---------- 现在就做 ----------
const gp=f=>plants.find(p=>p.mode=='grow'&&!p.fz&&f(p)),free1=()=>!resting&&!me.out&&!me.wl&&!C.goB&&!EP&&!C.mt&&!C.off&&!C.eat&&!C.act&&!OC.pressed&&!OC.held&&(C.m=='b'?OC.calm():me.y>GY-2&&!inAir());
const fresh=p=>p.t>.8&&!p.b&&!p.w&&!p.e&&p!==sn.goal;
const CAN={grow:()=>!!gp(p=>p.t<1),bloom:()=>!!gp(p=>p.b<1&&!p.e&&sn.goal!==p),seed:()=>!!gp(p=>p.b>=1&&p.w<.44&&p!==EP),snail:()=>E.snail&&!Rite.on&&sn.st=='gone',
 eat:()=>snFree()&&!sn.naked&&sn.k>.4&&!sn.goal&&!!gp(p=>p.sc===sn.sc&&fresh(p)),crow:()=>E.crow&&me.out&&!seq.length&&!(Rite.on&&!Rite.left()),
 flower:()=>free1()&&!!gp(p=>p.b>=1&&p.w<.05),shake:()=>free1()&&!!gp(p=>p.b>=1&&p.w<.6),seeds:()=>free1()&&liveAll()>0,poop:()=>free1(),meet:()=>free1()&&sn.st!='gone'&&sn.br&&sn.st=='crawl'&&!sn.surf&&!sn.naked,
 bath:()=>free1()&&!Nt.Pd.busy,bask:()=>free1(),preen:()=>free1(),feather:()=>free1()&&Fe.left().length>0,sleep:()=>free1(),stretch:()=>free1(),worm:()=>free1(),bhive:()=>!resting&&!Bz.N,bfor:()=>!resting&&Bz.N&&Bz.N.st=='live'&&!!gp(p=>p.b>=.45&&!(p.w>.05)&&!p.e),bpat:()=>!resting&&Bz.N&&Bz.N.st=='live',bdrink:()=>!resting&&Bz.N&&Bz.N.st=='live'&&Bz.poolOK(),bhang:()=>free1()&&!!Bz.big1(),bgrow:()=>Bz.N&&Bz.N.st=='live'&&Bz.N.size<1,bleave:()=>Bz.N&&Bz.N.st=='live',wpeek:()=>!resting&&!Cr.list.length,wcrawl:()=>!resting&&!Cr.list.length,wleaf:()=>!resting&&!Cr.list.length&&!Cr.leaf&&!!gp(p=>!p.wall&&p.t>.75),wfall:()=>!resting&&!Cr.list.length,whunt:()=>free1()&&!Cr.list.length,hide:()=>free1()&&(use(me.sc),Hide.can()),rain:()=>!resting&&!Rn.on&&!Rite.on&&!RC,rainx:()=>Rn.on,fcome:()=>!resting&&!Frog1.here()&&!Rite.on,fcall:()=>Frog1.free(),fwall:()=>Frog1.free(),fveg:()=>Frog1.free()&&Frog1.vegOK(),fshell:()=>Frog1.free()&&Frog1.shellOK(),fbee:()=>Frog1.free()&&Frog1.beeOK(),fpool:()=>Frog1.free()&&Frog1.poolOK(),fworm:()=>Frog1.free(),fgo:()=>Frog1.free(),fcrow:()=>Frog1.free()&&free1(),pool:()=>!Nt.Pd.st&&!Rn.on,sun:()=>!Nt.Lt.st,leave:()=>free1()&&canLeave(),purple:()=>free1()&&canRite()};
OC.onTug(()=>{if(resting||!E.worm||C.m!='b'||C.fq||C.goB||!snapG||!lk(RULE.worm+(plants.some(p=>p.sc===me.sc&&!p.wall&&p.mode=='grow'&&Math.abs(PM.pos(p)[0]-me.x)<130)?20:0)))return false;C.fq='worm';C.wk='';return true});
let di=0,dj=0;const force=v=>{C.fq=v};
const DO={grow(){gp(p=>p.t<1).t=.985},bloom(){const p=gp(p=>p.b<1&&!p.e&&sn.goal!==p);p.t=1;p.mat=1;p.h=1;p.b=.97},seed(){const p=gp(p=>p.b>=1&&p.w<.44&&p!==EP);p.blo=1;p.w=.44;p.wt=0},
 snail(){const p=gp(p=>p.t>=1&&!p.b);spawnS(p)},eat(){const p=gp(p=>p.sc===sn.sc&&fresh(p));p.t=1;p.mat=1;use(p.sc);smell(p)},crow(){C.alone=9;C.off=0;Gn.let1=1;start('crow');Gn.let1=0},
 flower(){const p=gp(p=>p.b>=1&&p.w<.05);p.blo=1;p.wt=45;C.tasks.push({p,k:['topB','bite','cling'][di++%3]})},shake(){const p=gp(p=>p.b>=1&&p.w<.6);p.blo=p.rip=1;p.w=Math.max(p.w,.455);p.wt=45;C.tasks.push({p,k:['topR','tug','give'][di++%3]})},
 seeds(){C.eat='some';C.rolled=batch;Peck.begin()},poop(){C.poopAt=0},meet(){force('meet')},rain(){E.rain=1;Rn.now()},rainx(){Rn.stop()},fcome(){E.frog=1;Frog1.come()},fcall(){Frog1.do('call')},fwall(){Frog1.do('wall')},fveg(){Frog1.do('leaf')},fshell(){Frog1.do('shell')},fbee(){Frog1.do('nest')},fpool(){Frog1.do('pool')},fworm(){Frog1.do('worm')},fgo(){Frog1.leave()},fcrow(){Frog1.hunt(1)},pool(){E.pool=1;Nt.pool(1)},sun(){E.sun=1;Nt.sun(1)},bath(){E.pool=1;if(!Nt.Pd.st||Nt.Pd.st==3){Nt.Pd.st=0;Nt.pool(1)}Nt.Pd.dur+=60;force('bath')},bask(){E.sun=1;if(!Nt.Lt.st||Nt.Lt.st==3){Nt.Lt.st=0;Nt.sun(1)}force('bask')},preen(){force('preen')},feather(){force('feather')},sleep(){force('sleep')},stretch(){force('stretch')},worm(){E.worm=1;C.wk='';force('worm')},bhive(){E.bee=1;Bz.found()},bfor(){Bz.send(gp(p=>p.b>=.45&&!(p.w>.05)&&!p.e))},bpat(){Bz.round()},bdrink(){Bz.drink()},bhang(){force('hang')},bgrow(){Bz.grow()},bleave(){Bz.leave('蜜蜂搬家了')},wpeek(){E.worm=1;Cr.come({kind:'peek'})},wcrawl(){E.worm=1;Cr.come({kind:'crawl',sf:[0,1,-1][Math.random()*3|0]})||Cr.come({kind:'crawl',sf:0})},wleaf(){E.worm=1;Cr.come({kind:'leaf'})},wfall(){E.worm=1;Cr.come({kind:'fall'})},whunt(){E.worm=1;Cr.come({kind:'hunt',sc:me.sc})},hide(){force('hide')},leave(){force('leave')},purple(){force('purple')},
 peck(){OC.force('peck')},tug(){OC.force('tug')},back(){OC.force('back')},tilt(){OC.force('tilt')},climb(){OC.force('climb')},jump(){OC.force('jump')}};
for(const k of['peck','tug','back','tilt','climb','jump'])CAN[k]=()=>free1()&&C.m=='b';
// 冬天：平时那些“现在就做”大多做不了，换成冬天自己的一组（w_ 开头）
for(const k in CAN){const f=CAN[k];CAN[k]=()=>!(Wn.on&&!['sun','bpat','fgo','rainx'].includes(k))&&f()}
for(const k of['deep','snow','stop','spring','man','sweep','come','go','dig','snow1','sleep','wall','wman','shell','warm','ice','poop']){CAN['w_'+k]=()=>Wn.can(k);DO['w_'+k]=()=>Wn.do(k=='snow1'?'bath1':k)}
for(const k in Gn.can){CAN['g_'+k]=()=>!Wn.on&&!!Gn.can[k]();DO['g_'+k]=Gn.do[k]}
const doIt=k=>{if(DO[k]&&CAN[k]()){DO[k]();return true}return false};
// ---------- 画 ----------
const FR=['M-9 -7Q0 -13 10 -8L7 5L-6 8Z','M-8 -5L6 -8L9 4L-3 7Z','M-6 -7L7 -3L3 7L-8 3Z'];
function snailSvg(){const s=sn;if(s.st=='gone'||s.k<.01)return'';const K=s.k,w=s.surf,c=snap?snap.p[0]+face*18:-999,lk=w||s.st=='eat'?0:cl((90-Math.abs(c-s.x))/60)*Math.sign((c-s.x)*s.fl||1);let f=Math.abs(s.flv)<.08?.08*s.fl:s.flv;if(!MINE[s.st]&&s.st!='crawl')f=s.fl;const qx=1-s.sq*.6,qy=1+s.sq;let tf;const hid=(s.st=='hide'||s.st=='sinkS')?(1-s.pop)*70*K:0,rock=s.st=='hide'?sin(s.t*9)*7*(1-s.pop)+(s.t>1.6?sin(s.t*26)*3:0):0;
 if(s.st=='corner'){const u=s.cd>0?ease(s.cu):1-ease(s.cu),a=u*90,r=34,X=mix(r,0,u*u*(3-2*u)>.5?1:u*2>1?1:u*2),x=r*(1-u)**1.4,y=r*u**1.4;tf=w>0?`translate(${x.toFixed(2)} ${(GY-y).toFixed(2)}) rotate(${a.toFixed(1)}) scale(${(-K*s.cd).toFixed(4)} ${K.toFixed(4)})`:`translate(${(ww-x).toFixed(2)} ${(GY-y).toFixed(2)}) rotate(${(-a).toFixed(1)}) scale(${(K*s.cd).toFixed(4)} ${K.toFixed(4)})`}
 else if(w===2)tf=`translate(${s.x.toFixed(2)} ${(-hid).toFixed(2)}) rotate(180) scale(${(-f*K*qx).toFixed(4)} ${(K*qy).toFixed(4)})`;
 else if(w)tf=w>0?`translate(${(-hid).toFixed(2)} ${s.y.toFixed(2)}) rotate(90) scale(${(-f*K*qx).toFixed(4)} ${(K*qy).toFixed(4)})`:`translate(${(ww+hid).toFixed(2)} ${s.y.toFixed(2)}) rotate(-90) scale(${(f*K*qx).toFixed(4)} ${(K*qy).toFixed(4)})`;
 else tf=`translate(${s.x.toFixed(2)} ${(s.y+hid).toFixed(2)}) scale(${(K*f*qx).toFixed(4)} ${(K*qy).toFixed(4)})`;
 const m2=s.ml&&s.lift>.02&&s.m?[mix(Snail.MO[0],s.ml[0],ease(s.lift)),mix(Snail.MO[1],s.ml[1],ease(s.lift))]:null;
 return`<g transform="${tf}">${Snail.svg({e:s.e,b:s.b,g:s.g,ph:s.ph,mv:s.mv,rot:rock||(s.e<.98&&s.g>.99&&!['sunIn','sunOut','turnW','wetOut','lick','graze'].includes(s.st)?s.rot*s.fl:0),shake:s.shake,cr:s.cr,tp:s.tp,tl:s.tl,lx:s.st=='eat'||s.st=='lick'||s.st=='graze'?.6:lk*.7,ly:-.3*Math.abs(lk),sniff:s.st=='crawl'&&s.stay?.7:s.snf,sw:s.sw,mouth:m2,lift:ease(s.lift*1.4),chew:s.chew||0})}</g>`}
// ---------- 单击乌鸦：看它正在干什么 ----------
function caught(){if(Wn.cap){Wn.poke();return}if(Frog1.save())return;const now=T;C.ck=C.ck.filter(t=>now-t<1500);C.ck.push(now);use(me.sc);
 if(Zz.st){Zz.wake();return}
 if(C.ck.length>=3&&!me.wl&&!resting){const ok=C.m=='b'?OC.calm()&&!OC.ground().wall:!inAir()&&!C.mt&&!EP&&!C.goB;if(ok){C.ck=[];if(C.m=='b')toWorld();else{halt();clean();me.y=GY}cur={...UP};const d=me.x>ww/2?-1:1;cawT=T+150;log('乌鸦被点烦了，飞走一小段');seq=[()=>d!==face?flip(d):null,()=>wrapF(fly(inW(me.x+d*rnd(150,260)),GY),'烦了，飞走一小段')];return}}
 if(C.m=='b'||!job){cawT=T;return}
 if(sn.st=='held'){if(sn.big&&!C.snFly&&sn.lk>.98&&!inAir()){C.snFly=1;const drop=Math.random()<.5;log(drop?'被你一点，乌鸦叼着蜗牛飞走，半路掉了':'被你一点，乌鸦叼着蜗牛飞到别处去吃');job=null;seq=drop?[()=>carry(pick(Q.wall)),()=>{C.snFly=0;C.mt=0;held=0;fk=0;C.back=rnd(6,14);return null}]:flyEat()}else C.lookT=T;return}
 const a=C.act;if(a=='sun'){if(job.bask)Bask.poke();else cawT=T;return}
 if(a=='bath'||a=='drink'){if(job.sip||!Nt.Pd.busy){cawT=T;return}if(C.sv)return;if(Bath.wash()){const j=job;C.sv=j;j.rt=j.t;job=Bath.splash();job.t=0;seq.unshift(()=>{C.sv=null;return j})}else cawT=T;return}
 if(a=='feather'){if(Fe.HF){cawT=T;Fe.drop();job=null;cur={...UP};seq=[()=>rise('张嘴一叫，羽毛掉了',.4),Fe.glance2,()=>{C.big=clk;return null}]}else if(Fe.LS&&!inAir()){job=null;seq=[...Fe.shake(),()=>{C.big=clk;return null}]}else cawT=T;return}
 if(a=='hang'&&job.scare){job.scare();return}
 if(job.str){cawT=T+(job.dur-job.t)*1000;C.lookT=T;return}
 if(a=='worm'||a=='hide'||a=='cover'||a=='back'||a=='eat'&&Peck.aim||a=='preen'&&job.beak){C.lookT=T;return}
 cawT=T}
// 叼着壳飞到别处，放下，啄开再吃
function flyEat(){const d=me.x>ww/2?-1:1,x1=inW(me.x+d*rnd(190,300)),end=()=>{C.snFly=0;fk=0;held=0;C.mt=0;if(sn.st!='gone')sn.pin=sn.stay=0;return null},near=l=>()=>{const x=inW(sn.x-face*l());wm='再走过去';return Math.abs(x-me.x)>3?walk(x):null};
 const top=()=>[sn.x+face*R1()*.08,sn.y-R1()*1.97],o=[()=>{if(d!==face){const j=flip(d),st=j.step;j.step=(t,q0)=>{const s=st.call(j,t,q0);s.k=.76;return s};return j}return null},()=>{const j=fly(x1,GY),st=j.step;j.step=(t,q0)=>{const s=st.call(j,t,q0);msg='叼着蜗牛飞走';s.k=.76;return s};return j},
 ()=>{const a={...cur},b=reach(78,H-14,0,48);return J(.6,(u,t,s)=>{msg='把壳放到地上';body(s,lerp(a,b,ease(u)));s.k=.76*(1-ease((u-.75)/.25));if(u>.72&&sn.st=='held'){sn.x=inW(sn.x);sn.y=GY;to('shell',{big:0,tl:0,tp:null,pin:1,rot:0,cr:0,e:0,ws:8})}})},()=>{if(sn.st=='held')to('shell',{big:0,tl:0,pin:1,e:0});sn.y=GY;return rise('抬头看看',.3)},near(()=>R1()*cos(.62)+S*(38-6.5)),stepOn];
 for(let i=0;i<3;i++)o.push(()=>peck(top,1.15,74,'一只脚踩着壳，使劲啄',()=>{sn.cr=Math.min(5,Math.ceil((i+1)/3*5));if(i==2)smash()}));return[...o,()=>{sn.pin=1;return rise('啪！壳碎了',.25)},step1,...eatBall(),()=>{log('乌鸦把蜗牛吃了');cnt('蜗牛被吃');return null},...afterEat(),end]}
// ---------- 全部休息 ----------
function setRest(v){if(v===resting)return;resting=v;if(v)C.eat=null;else if(Zz.st)Zz.wake(rnd(1,4))}
/*TAIL*/