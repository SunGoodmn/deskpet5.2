// ================== 蜜蜂 ==================
// 蜂巢 N：挂在某块屏幕的顶边。蜂 BS：坐标是全局的，可以跨屏幕、飞出世界。每只蜂的行为是一个生成器，一帧走一步
const Bz=(()=>{const abs=Math.abs,hyp=Math.hypot,K0=.56;let K=K0, N=null,BS=[],bits=[],SP=1,nid=0,cool=0,sent='',ns='',D={night:0};
const st=()=>N&&N.st,live=()=>N&&(N.st=='live'||N.st=='new'),M=()=>mix(.27,1,Math.max(-.33,N.ds)),S0=()=>scr[N.sc],gx=()=>S0().x0+N.x,gy=()=>S0().y0,night=()=>D.night||Nt.isNight();
// 角上的巢：co 1 左上角、-1 右上角；格子横坐标朝屏幕里算
const ctr=()=>gx()+(N.co||0)*16*M(),cellsN=()=>{const L=Bee.cells(N.ds,N.dh,N.co?1:0);if(N.co<0)for(const c of L)c.x=-c.x;return L};
const onNest=()=>{if(N&&N.co){const m=M();return[N.co*rnd(-4,32*m),6+rnd(4,52*m)]}const a=rnd(0,2*PI),r=Math.sqrt(Math.random())*.62,m=M();return[Math.cos(a)*r*46*m,8+34*m+Math.sin(a)*r*34*m]},home=q=>()=>N?[gx()+q[0],gy()+q[1]]:null;
// ---- 飞 ----
function*go(b,to,v=100,stop=2.6){b.pose='fly';for(;;){const d=(yield)*SP,t=to();if(!t)return false;const dx=t[0]-b.x,dy=t[1]-b.y,l=hyp(dx,dy);if(l<stop)return true;const s=Math.min(v,l*3.4+14),w=Math.min(1,l/46)*34,k=1-Math.exp(-d*5.2),tx=dx/l*s+w*sin(b.T*3.1+b.s)+w*.5*sin(b.T*7.3+b.s*2),ty=dy/l*s+w*.9*sin(b.T*3.9+b.s*1.7)+w*.4*sin(b.T*8.9);b.vx+=(tx-b.vx)*k;b.vy+=(ty-b.vy)*k;b.x+=b.vx*d;b.y+=b.vy*d}}
function*hold(b,t){while(t>0)t-=yield}
// 绕圈：c 圆心，一圈一圈，半径慢慢起伏
function*orbit(b,c,rx,ry,v,ok){let a=null;b.pose=b.pose=='dive'?'dive':'fly';for(;;){const d=yield,p=c();if(!p||!ok(d))return;if(a==null)a=Math.atan2((b.y-p[1])/ry,(b.x-p[0])/rx);a+=d*v*b.dir;const w=1+.16*sin(b.T*2.3+b.s),tx=p[0]+Math.cos(a)*rx*w,ty=p[1]+Math.sin(a)*ry*w,k=1-Math.exp(-d*6);b.vx+=((tx-b.x)*7-b.vx)*k;b.vy+=((ty-b.y)*7-b.vy)*k;const l=hyp(b.vx,b.vy);if(l>240){b.vx*=240/l;b.vy*=240/l}b.x+=b.vx*d;b.y+=b.vy*d}}
function*back(b){const q=onNest();if(!(yield*go(b,home(q),115)))return;b.pose='back';b.a=rnd(0,360);b.nq=q;b.vx=b.vy=0;if(b.load&&N&&live()){honey(b.load);b.load=0}yield*hold(b,rnd(1.2,2.6));yield*(function*(){b.al=1;while(b.al>0)b.al-=(yield)*2})()}
const out=()=>{const L=[];scr.forEach((s,i)=>{for(const d of[1,-1])if(outer(d,i))L.push([d>0?s.x1+70:s.x0-70,s.y0+rnd(60,s.h*.6)])});return L[Math.random()*L.length|0]||[scr[0].x1+70,120]};
function mk(f,o={}){const q=N?onNest():[0,0],b={id:++nid,x:N?gx()+q[0]:0,y:N?gy()+q[1]:0,vx:0,vy:20,f:Math.random()<.5?-1:1,T:rnd(0,9),s:rnd(0,9),dir:Math.random()<.5?-1:1,pose:'fly',al:1,a:0,load:0,...o};b.g=f(b);b.g.next();BS.push(b);return b}
const fliers=()=>BS.filter(b=>b.kind!='guard').length;
// ---- 采蜜 ----
const stormy=()=>Rn.on&&Rn.size>=.34;           // 中雨以上不出门
const flow=p=>plants.includes(p)&&p.mode=='grow'&&!PM.doomed(p)&&p.b>.3&&!(p.w>.06)&&!p.e&&!(p.L&&(p.L.broke||p.L.st=='re'))&&!Rn.bare(p)&&Rn.at(p.sc,PM.X0(p))<.05&&!stormy()&&!RC&&!(Rite.on&&!Rite.left())&&!(PM.press&&PM.press.p===p);
const crowOn=p=>{if(EP!==p||me.out)return false;const c=snapG;if(!c||!c.p)return true;const f=F;use(p.sc);const a=PM.pos(p),x=OX+a[0],y=OY+a[1]-150;use(f);return hyp(c.p[0]-x,c.p[1]-60-y)<150};
function tips(p){const f=F;use(p.sc);const[a,b]=PM.pos(p),L=Cabbage.drawPlant(PM.tmp,PM.opt(p)).map(v=>[OX+a+v.x,OY+b+v.y-5]);use(f);return L.filter(v=>v[1]>gyOf(p.sc)+6)}const gyOf=i=>scr[i].y0;
function*forage(b,p){const L=tips(p),ok=()=>!b.spook&&flow(p)&&!crowOn(p)&&!resting;if(!L.length){yield*back(b);return}let n1=4+(Math.random()*3|0),bad=0,q=L[Math.random()*L.length|0];
 for(let i=0;i<n1&&!bad;i++){const t=q;if(!(yield*go(b,()=>ok()?t:null,i?55:105,1.6))){bad=1;break}b.pose='sit';b.vx=b.vy=0;b.x=t[0];b.y=t[1];let s=rnd(2.4,4.6),fl=rnd(.8,1.8);while(s>0){const d=yield;s-=d;if((fl-=d)<0){fl=rnd(1,2.2);b.f=-b.f}b.bob=sin(b.T*5)*.5;if(!ok()){bad=1;break}}b.bob=0;if(!bad&&!p.bzd){p.bzd=1;p.bz=90;log('蜜蜂采到蜜了，这棵花多开一会儿')}const z=L.filter(v=>v!==t).sort((u,v)=>hyp(u[0]-t[0],u[1]-t[1])-hyp(v[0]-t[0],v[1]-t[1]));q=z[Math.random()*Math.min(6,z.length)|0]||t}
 if(bad){if(crowOn(p)){log('乌鸦跳上花，把蜜蜂吓跑了');cnt('蜜蜂被吓跑')}b.vy=-150;b.vx=(b.x>gx()?1:-1)*-60;b.pose='fly';yield*hold(b,.05)}
 else{b.load=1;cnt('采蜜')}
 yield*back(b)}
function honey(v){N.size=Math.min(1,N.size+v/15);N.hT=v>=1?0:Math.max(0,N.hT-60);if(v>=1)N.n++}
function*patrol(b,t){const c=()=>N?[gx()+(N.co||0)*34,gy()+34+46*M()]:null;yield*orbit(b,c,34+56*M()+rnd(0,22),26+34*M(),rnd(2,2.8),d=>(t-=d)>0&&!resting);yield*back(b)}
function*away(b){const o=out();yield*go(b,()=>o,125,14);b.hid=1;yield*hold(b,rnd(30,75));const o2=out();b.x=o2[0];b.y=o2[1];b.vx=b.vy=0;b.hid=0;b.load=.25;yield*back(b)}
// ---- 赶蜗牛 ----
const snP=()=>{if(sn.st=='gone'||sn.sc!==N.sc)return null;const s=S0();return[s.x0+(sn.surf===1?0:sn.surf===-1?s.w:sn.x),s.y0+(sn.surf===2?0:sn.y)]},snN=()=>sn.surf===2?[0,1]:sn.surf?[sn.surf,0]:[0,-1];
function*chase(b,i){b.pose='dive';yield*hold(b,i*.16);const tg=()=>{const p=N&&snP(),v=snN(),a=(i-1)*13,h=44+9*(i%2);return p&&[p[0]+v[0]*h+abs(v[1])*a,p[1]+v[1]*h+abs(v[0])*a]};b.pose='dive';let t=0;const g=go(b,tg,190,9);g.next();for(;;){const d=yield;b.pose='dive';t+=d;const r=g.next(d);if(r.done||t>2.2)break}if(i==0)run();yield*orbit(b,()=>{const p=snP(),v=snN();return p&&[p[0]+v[0]*40,p[1]+v[1]*40]},24,13,5.5,()=>sn.run>1.2);yield*back(b)}
// 青蛙偷了一只，两只追出来；追不上，转一圈回去
function*after(b,i,p){b.pose='dive';yield*hold(b,.5+i*.25);const g=go(b,()=>{const q=p();return q&&[q[0]+(i?16:-16),q[1]-34]},120,12);g.next();let t=0;for(;;){const d=yield;t+=d;b.pose='dive';if(g.next(d).done||t>2.4)break}yield*back(b)}
function turn(){if(!sn.br||!straight()||SB.pressed)return false;sn.goal=null;sn.back=null;take();to('turnW');return true}
function run(){if(turn()){sn.run=6;log('蜜蜂冲出来，蜗牛掉头就跑');cnt('赶蜗牛')}else sn.run=2}
let lx=0,ls=9;function snailWatch(){const side=N.co&&sn.surf===N.co,on=side||sn.surf===2,q=side?sn.y:sn.x;if(st()!='live'||resting||sn.st=='gone'||sn.sc!==N.sc||!sn.br||!on||SB.k.st!='crawl'||ls!==sn.surf){if(N&&(sn.st=='gone'||!on))N.sw=0;lx=q;ls=sn.surf;return}const dx=side?-sn.y:N.x-sn.x,v=q-lx,g=abs(dx)-(side?76:50)*M();lx=q;if(g>190){N.sw=0;return}if(v*dx<=0)return;
 if(!N.sw&&g<105){if(Math.random()*100<RULE.sturn){if(turn()){N.sw=0;log('蜗牛看见蜂巢，掉头了')}}else{N.sw=1;log('蜗牛没当回事，接着往前')}}
 else if(N.sw==1&&g<74&&straight()){N.sw=2;for(let i=0;i<3;i++)mk(b=>chase(b,i),{pose:'dive',kind:'guardian'})}}
// ---- 点蜂巢 ----
function poke(){if(!N)return;if(!live()){if(N.st=='empty')knock();return}N.wob=.6;N.clicks++;cnt('点蜂巢');if(N.clicks>=10){leave('你点了太多次，蜜蜂搬家了');return}const n1=N.clicks>=7?5:3;N.mu=T/1000+(n1>3?8:5.5);log(n1>3?`蜜蜂很生气（第 ${N.clicks} 次），再点就要搬家了`:'蜜蜂出来绕着你飞');for(let i=BS.filter(b=>b.kind=='mouse').length;i<n1;i++)mk(b=>angry(b,i),{kind:'mouse',dir:i%2?1:-1})}
function*angry(b,i){yield*hold(b,i*.1);const hot=()=>N&&N.clicks>=7;yield*orbit(b,()=>mouse,26+7*i,20+5*i,hot()?6.4:4.4,()=>N&&live()&&T/1000<N.mu);yield*back(b)}
// ---- 筑巢、搬家、掉下来 ----
const cornerOK=(i,co)=>{const f=F;use(i);const ok=ww>=660&&outer(-co,i)&&nbr(co>0?40:ww-40,-60)<0&&!(sn.st!='gone'&&sn.sc===i&&(sn.surf===2&&abs(sn.x-(co>0?0:ww))<260||sn.surf===co&&sn.y<330));use(f);return ok};
function found(o={}){if(N||!E.bee)return false;const f=F,L=[];if(o.x==null&&(o.co||Math.random()*100<RULE.corner)){const K1=[];scr.forEach((_,i)=>{if(o.sc!=null&&o.sc!==i)return;for(const co of o.co?[o.co]:[1,-1])if(cornerOK(i,co))K1.push([i,co])});if(K1.length){const[i,co]=K1[Math.random()*K1.length|0];return born(i,co>0?-Bee.WX:scr[i].w+Bee.WX,co)}if(o.co)return false}for(let k=0;k<60;k++){const i=o.sc??(Math.random()*scr.length|0);use(i);const x=o.x??rnd(150,ww-150);if(ww<360&&o.x==null||nbr(x,-60)>=0)continue;let q=1;if(plants.some(p=>p.sc===i&&!p.wall&&abs(PM.pos(p)[0]-x)<140))q*=.15;if(sn.st!='gone'&&sn.sc===i&&sn.surf===2&&abs(sn.x-x)<260)continue;if(Cr.list.some(w=>w.sc===i&&(w.sf===2||w.fell)&&abs(w.x-x)<140))continue;L.push([q,i,x])}use(f);if(!L.length)return false;L.sort((a,b)=>b[0]*Math.random()-a[0]*Math.random());const[,i,x]=L[0];return born(i,x,0)}
function born(i,x,co){
 N={sc:i,x,co,size:0,ds:-.33,h:0,dh:0,dead:0,dd:0,clicks:0,hT:0,n:0,t:0,st:'new',life:dz('hivel',3600,7200),next:rnd(6,14),gt:0,ang:0,y:0,wob:0,eat:0,mu:0};cnt('蜂筑巢');log(co?'蜜蜂看中了屏幕的角，开始筑巢':'蜜蜂看中了顶边，开始筑巢');for(let j=0;j<3;j++){const p=out();mk(b=>scout(b,j),{x:p[0],y:p[1],kind:'scout'})}return true}
function*scout(b,j){yield*hold(b,j*.9);yield*go(b,home([rnd(-12,12),24]),125,16);let t=rnd(2,4);yield*orbit(b,()=>N&&[gx()+(N.co||0)*12,gy()+30],24,16,3,d=>(t-=d)>0);const q=[(j-1)*7,5+3*(j%2)];yield*go(b,home(q),80);b.pose='back';b.nq=q;b.a=90+(j-1)*30;b.vx=b.vy=0;while(N&&N.st=='new'){const d=yield;b.a+=sin(b.T*2+j)*24*d}yield*back(b)}
function leave(t){if(!live())return false;log(t||'花太久没开，蜜蜂搬走了');cnt('蜂搬家');N.st='leave';N.t=0;N.mu=0;const o=out();for(let i=0;i<8;i++){const g=BS.find(b=>b.kind=='guard');if(g&&i<2){g.kind='go';g.g=quit(g,i,o);g.g.next()}else mk(b=>quit(b,i,o),{kind:'go',al:0})}for(const b of BS)if(b.kind!='go'){b.kind='go';b.g=quit(b,0,o);b.g.next()}return true}
function*quit(b,i,o){yield*hold(b,i*.35);b.al=1;let t=5.6-i*.3;yield*orbit(b,()=>N&&[gx()+(N.co||0)*36,gy()+40+50*M()],40+i*8,24+i*4,3.4,d=>(t-=d)>0);yield*go(b,()=>[o[0]+i*9,o[1]+(i%3)*22],150,20)}
function guards(d){N.gt-=d;if(N.gt>0)return;N.gt=rnd(14,40);const want=st()!='live'?0:night()?(Math.random()<.45?0:Math.random()<.6?1:2):N.ds>.25&&Math.random()<.6?2:1,L=BS.filter(b=>b.kind=='guard'&&!b.end);for(let i=L.length;i<want;i++){const q=onNest();mk(guard,{kind:'guard',pose:'back',al:0,nq:q,a:rnd(0,360)})}for(let i=want;i<L.length;i++)L[i].end=1}
function*guard(b){let v=0,t=0,ta=b.a;for(;;){const d=yield;if(!N)return;b.al=cl(b.al+d*(b.end||!live()?-1:1)*1.4);if(b.end&&b.al<=0||!live())return;if((t-=d)<0){t=rnd(.8,3);v=Math.random()<.45?0:rnd(3,9);ta=b.a+rnd(-90,90)}b.a+=(ta-b.a)*Math.min(1,d*2);const r=b.a*PI/180,nx=b.nq[0]+Math.cos(r)*v*d,ny=b.nq[1]+Math.sin(r)*v*d,m=M();const cx=(N.co||0)*15*m;if(hyp((nx-cx)/((N.co?21:40)*m),(ny-34*m)/(30*m))<1){b.nq=[nx,ny]}else ta=Math.atan2(34*m-ny,cx-nx)*180/PI,t=1.2;b.wig=v?sin(b.T*22)*4:0}}
// ================== 空巢：风干、开裂、掉块 ==================
// 每格重 1，靠和邻居相连的边吊着，一路吊到顶排。边越干越脆、越靠外越脆，再加点随机。每次断掉最撑不住的一条，它吃的力转给旁边，再重新算
const CR=Bee.R,DN=CR*Math.sqrt(3)*1.1;let FR=[],PC=[],fver=0;
function graph(){const L=cellsN(),E=[],n0=L.length;L.forEach((c,i)=>{c.i=i;c.on=1});for(let i=0;i<n0;i++)for(let k=i+1;k<n0;k++){const a=L[i],b=L[k];if(abs(a.y-b.y)<CR*1.7&&hyp(a.x-b.x,a.y-b.y)<DN)E.push({a:i,b:k,x:(a.x+b.x)/2,y:(a.y+b.y)/2,v:(a.v+b.v)/2/M(),on:1,F:0,S:1})}
 const m=M(),pt=Array.from({length:26},()=>[rnd(-50,50)*m,rnd(0,76)*m,Math.random()]),pf=(x,y)=>{let a=0,w=0;for(const p of pt){const k=Math.exp(-((x-p[0])**2+(y-p[1])**2)/(90*m*m+8));a+=k*p[2];w+=k}return w?a/w:.5};
 const g={L,E,n0,u:new Float64Array(n0),left:n0,ver:0};solve(g);for(const e of E)e.S=(e.F+2.2)*(1+3.2*Math.pow(pf(e.x,e.y),1.5)*rnd(.7,1.3))*(1.6-1.05*Math.min(1,e.v));return g}
function solve(g){const{L,E,u,n0}=g,nb=g.nb=L.map(()=>[]);for(const e of E)if(e.on&&L[e.a].on&&L[e.b].on){nb[e.a].push(e.b);nb[e.b].push(e.a)}
 const fx=i=>!L[i].on||L[i].j==0||L[i].wl,A=p=>{const o=new Float64Array(n0);for(let i=0;i<n0;i++){if(fx(i))continue;let s=nb[i].length*p[i];for(const k of nb[i])if(L[k].j&&!L[k].wl)s-=p[k];o[i]=s}return o};for(let i=0;i<n0;i++)if(fx(i))u[i]=0;
 const r=A(u);for(let i=0;i<n0;i++)r[i]=(fx(i)?0:1)-r[i];const p=r.slice();let rr=0;for(const v of r)rr+=v*v;for(let k=0;k<300&&rr>1e-3;k++){const q=A(p);let pq=0;for(let i=0;i<n0;i++)pq+=p[i]*q[i];if(!(pq>0))break;const a=rr/pq;let n1=0;for(let i=0;i<n0;i++){u[i]+=a*p[i];r[i]-=a*q[i];n1+=r[i]*r[i]}const b=n1/rr;rr=n1;for(let i=0;i<n0;i++)p[i]=r[i]+b*p[i]}
 for(const e of E)e.F=e.on&&L[e.a].on&&L[e.b].on?abs(u[e.a]-u[e.b]):0}
// 断一条边。near：只在这附近找。返回掉下来的块数
function snap1(near){const g=N.g;let b=null,bq=0;for(const e of g.E){if(!e.F||near&&hyp(e.x-near[0],e.y-near[1])>near[2])continue;const q=e.F/e.S;if(q>bq){bq=q;b=e}}if(!b)return 0;b.on=0;g.ver++;g.last=[b.x,b.y];const k=split(b);if(g.left)solve(g);return k}
function split(b){const g=N.g,{L}=g,nb=L.map(()=>[]);for(const e of g.E)if(e.on&&L[e.a].on&&L[e.b].on){nb[e.a].push(e.b);nb[e.b].push(e.a)}const seen=new Uint8Array(g.n0),walk1=q=>{const o=[];for(const i of q)seen[i]=1;while(q.length){const i=q.pop();o.push(i);for(const k of nb[i])if(!seen[k]){seen[k]=1;q.push(k)}}return o};walk1(L.filter(c=>c.on&&(c.j==0||c.wl)).map(c=>c.i));let k=0;for(let i=0;i<g.n0;i++)if(L[i].on&&!seen[i]){k++;release(walk1([i]),[b.x,b.y])}return k}
const lowest=(o,a=o.a)=>{const c=Math.cos(a),s=sin(a);let m=-1e9;for(const q of o.L)m=Math.max(m,q.x*s+q.y*c);return m+CR};
function release(ids,piv,big){const g=N.g,Q=ids.map(i=>g.L[i]);let x=0,y=0;for(const c of Q){c.on=0;x+=c.x/Q.length;y+=c.y/Q.length}g.left-=Q.length;g.ver++;const o={sc:N.sc,L:Q.map(c=>({...c,x:c.x-x,y:c.y-y})),x:N.x+x,y,vx:0,vy:0,a:0,w:0,n:Q.length,h:N.dh,dead:N.dead,t:0};o.svg=Bee.bit(o.L,o.h,o.dead);
 const dx=x-piv[0],dy=y-piv[1];if(!big&&abs(dx)>2.5&&Q.length>3){o.pv=[N.x+piv[0],piv[1]];o.r=[dx,dy];o.out=rnd(.2,.62);o.I=dx*dx+dy*dy+Q.length*CR*CR*.55}else{o.w=rnd(-.5,.5);o.vy=10}PC.push(o);N.big=Math.max(N.big||0,Q.length);cnt('掉块');for(let i=0;i<Math.min(7,2+Q.length/8);i++)chip(S0().x0+o.x+rnd(-9,9),S0().y0+y-8+rnd(-4,4),.7);if(Q.length>7&&big!==2)log(big&&Q.length>g.n0*.6?'整个蜂巢掉下来了':'空蜂巢掉下来一块');
 // 掉的时候撬一下挨着的：本来就快断的，最多再带下来一块
 if(!big&&!N.pry&&Q.length>5){const n1=[piv[0],piv[1],20*M()+6];let mx=0;solve(g);for(const e of g.E)if(e.F&&hyp(e.x-n1[0],e.y-n1[1])<n1[2])mx=Math.max(mx,e.F/e.S);let top=0;for(const e of g.E)if(e.F)top=Math.max(top,e.F/e.S);if(mx>top*.5&&Math.random()<.55){N.pry=1;N.pq={p:n1,k:14,t:.12}}}else if(!big)N.pry=0}
// 落地、砸到东西就碎
function shatter(o,why){const s=scr[o.sc],c=Math.cos(o.a),n1=sin(o.a),pool=o.L.slice();let gx0=o.x;while(pool.length){const p=pool.splice(Math.random()*pool.length|0,1),want=Math.random()<.4?1:2+(Math.random()*5|0);for(let k=0;k<pool.length&&p.length<want;k++)if(p.some(q=>hyp(q.x-pool[k].x,q.y-pool[k].y)<DN)){p.push(pool.splice(k,1)[0]);k=-1}if(p.length==1&&Math.random()<.35){chip(s.x0+o.x+p[0].x*c-p[0].y*n1,s.y0+o.y+p[0].x*n1+p[0].y*c,1.3);continue}let x=0,y=0;for(const q of p){x+=q.x/p.length;y+=q.y/p.length}const wx=x*c-y*n1,wy=x*n1+y*c,e={sc:o.sc,L:p.map(q=>({...q,x:q.x-x,y:q.y-y})),x:o.x+wx,y:o.y+wy,a:o.a,w:rnd(-5,5),sh:why&&why.R?why:0,vx:o.vx*.3+wx*rnd(1,3)+rnd(-34,34)+(why?Math.sign(wx||rnd(-1,1))*rnd(40,110):0),vy:-rnd(20,90)-(why?50:0),t:0,hold:RM.hive*rnd(.88,1.12),al:1};if(e.sh){const h=e.sh,l=hyp(e.x-h.x,e.y-h.y)||1,q=[(e.x-h.x)/l,(e.y-h.y)/l],v=rnd(50,150);e.vx=q[0]*v+rnd(-40,40);e.vy=q[1]*v*.8-rnd(0,40);e.sh=0}e.svg=Bee.bit(e.L,o.h,o.dead);{let bh=1e9;for(let k=0;k<24;k++){const a=k*PI/12;let hi=1e9;for(const q of e.L)hi=Math.min(hi,q.x*sin(a)+q.y*Math.cos(a));const h=lowest(e,a)-hi;if(h<bh-.2){bh=h;e.fa=a}}}FR.push(e)}while(FR.length>110)FR.shift();fver++;
 for(let i=0;i<Math.min(16,4+o.n/6);i++)chip(s.x0+o.x+rnd(-16,16),s.y0+o.y+rnd(-2,8),1.7);if(o.n>9)landed1(o)}
function hitWhat(o,lo){const p=plants.find(p=>p.sc===o.sc&&!p.wall&&!p.cut&&p.mode=='grow'&&p.t>.3&&p.X!=null&&abs(p.X-o.x)<44*p.t&&lo>GY-(p.b>.3&&!(p.w>.8)?120:78)*p.t);if(p)return['veg',p];return null}
// 蜗牛壳：一个圆。碎块哪一格先碰到壳，就在哪里碎；落在旁边只把它吓得缩回去
const NEAR=75;
function shell(sc){if(sn.sc!==sc||sn.naked||['gone','hide','out','sinkS','held','air'].includes(sn.st))return null;const k=sn.k,R=31*k,c=sn.surf===1?[R,sn.y]:sn.surf===-1?[ww-R,sn.y]:sn.surf===2?[sn.x,R]:[sn.x,GY-R-7*k*cl(sn.e)];return{x:c[0],y:c[1],R}}
function onShell(o,x0,y0){const h=shell(o.sc);if(!h)return null;const x1=o.x,y1=o.y,n1=Math.max(1,Math.ceil(hyp(x1-x0,y1-y0)/4)),c=Math.cos(o.a),s=sin(o.a),q=h.R+CR*.8,W1=o.L.map(p=>[p.x*c-p.y*s,p.x*s+p.y*c]).filter(p=>abs(x1+p[0]-h.x)<q+abs(x1-x0));if(!W1.length)return null;for(let i=1;i<=n1;i++){const x=mix(x0,x1,i/n1),y=mix(y0,y1,i/n1);for(const p of W1)if(hyp(x+p[0]-h.x,y+p[1]-h.y)<q){o.x=x;o.y=y;return h}}return null}
function nearBy(o){if(sn.surf||sn.sc!==o.sc||sn.st=='gone')return false;const c=Math.cos(o.a),s=sin(o.a);let m=1e9;for(const p of o.L)m=Math.min(m,abs(o.x+p.x*c-p.y*s-sn.x));return m<sn.k*31+NEAR}
function duck(hit){if(sn.br&&SB.k.st=='shell'){SB.k.t=0;if(hit)SB.k.sv=-3;return}if(hit){sn.sv=-5;if(!sn.br&&sn.st=='shell'&&!sn.pin)sn.t=Math.min(sn.t,.05)}else if(!sn.br&&sn.st=='shell'&&!sn.pin)sn.t=Math.min(sn.t,.05);if(!sn.br||!straight()||SB.pressed){if(!sn.br&&['eat','sniff','come','done','lick','graze'].includes(sn.st))scareS();return}const g=sn.goal,e0=sn.e;take();sn.e=e0;sn.goal=null;sn.back=g||null;to('retract',{e0,sv:-4,ws:8,pin:0,settle:1})}
function startle(o,tx){if(me.out||me.wl||me.sc!==o.sc||abs(me.x-o.x)>(tx?160:46)||!free1())return;const d=me.x>ww-150?-1:me.x<150?1:me.x>=o.x?1:-1;if(C.m=='b')toWorld();else{halt();clean();me.y=GY}cur={...UP};cawT=T;log(tx||'碎块差点砸到乌鸦，它跳开了');seq=[()=>d!==face?flip(d):null,()=>wrapF(fly(inW(me.x+d*rnd(110,170)),GY),'吓一跳，跳开')]}
function landed1(o){if(N)N.fallen=(N.fallen||0)+o.n;if(!E.crow||me.out||resting||C.fq||wxT>0||!free1())return;if(Math.random()*100<RULE.wax*.45){wxT=200;setTimeout0=1.8}}
let wxT=0,setTimeout0=0,bk=0;
function pieces(d){wxT=Math.max(0,wxT-d);if(setTimeout0>0&&(setTimeout0-=d)<=0){setTimeout0=0;if(free1()&&E.crow&&!C.fq){C.fq='wax';C.big=Math.min(C.big,clk)}else if(bk>0)setTimeout0=2}
 for(const o of PC){use(o.sc);o.t+=d;const px=o.x,py=o.y;if(!o.warn&&o.vy>60){o.warn=1;startle(o)}if(o.pv){const c=Math.cos(o.a),s=sin(o.a),dx=o.r[0]*c-o.r[1]*s,dy=o.r[0]*s+o.r[1]*c;o.w+=900*dx/o.I*d;o.a+=o.w*d;const c2=Math.cos(o.a),s2=sin(o.a);o.x=o.pv[0]+o.r[0]*c2-o.r[1]*s2;o.y=o.pv[1]+o.r[0]*s2+o.r[1]*c2;if(abs(o.a)>o.out||o.t>1.2){o.vx=clamp(-o.w*(o.r[0]*s2+o.r[1]*c2),-70,70);o.vy=clamp(o.w*(o.r[0]*c2-o.r[1]*s2),-20,140);o.w=clamp(o.w,-5,5);o.pv=null}}
  else{o.vy+=1300*d;o.x+=o.vx*d;o.y+=o.vy*d;o.a+=o.w*d;if(o.x<12||o.x>ww-12){o.vx*=-.4;o.x=clamp(o.x,12,ww-12)}}
  const hs=!o.pv&&onShell(o,px,py),lo=o.y+lowest(o),h=!hs&&o.vy>0&&hitWhat(o,lo);if(hs){log('蜂巢碎块砸在蜗牛壳上，碎了');cnt('砸壳');shatter(o,hs);duck(1);o.dead1=1}else if(h){h[1].wob=1;log('蜂巢碎块砸在菜上，碎了');shatter(o,1);o.dead1=1;if(nearBy(o))duck()}else if(lo>=GY){o.y-=lo-GY;Frog1.near1({sc:o.sc,x:o.x},60,'碎巢砸在旁边');if(nearBy(o)&&sn.e>.2){duck();log('蜂巢碎块掉在旁边，蜗牛缩回壳里')}else if(nearBy(o))duck();shatter(o,0);o.dead1=1}}
 if(PC.some(o=>o.dead1))PC=PC.filter(o=>!o.dead1);
 for(const e of FR){if(e.st){e.hold-=d;if(e.hold<0){e.al=Math.max(0,1+e.hold/9);const q=Math.round(e.al*10);if(q!==e.q){e.q=q;fver++}}continue}use(e.sc);e.t+=d;e.vy+=1200*d;e.x+=e.vx*d;e.y+=e.vy*d;e.a+=e.w*d;if(e.x<8||e.x>ww-8){e.vx*=-.5;e.x=clamp(e.x,8,ww-8)}{const h=shell(e.sc);if(h){const q=h.R+CR*.9;for(const p of e.L){const c=Math.cos(e.a),s=sin(e.a),x=e.x+p.x*c-p.y*s-h.x,y=e.y+p.x*s+p.y*c-h.y,l=hyp(x,y)||1;if(l<q&&y<h.R*.6){const nx=x/l,ny=y/l,vn=e.vx*nx+e.vy*ny;e.x+=nx*(q-l);e.y+=ny*(q-l);if(vn<0){e.vx-=1.3*vn*nx;e.vy-=1.3*vn*ny;e.w=clamp(e.w+nx*2,-7,7)}if(abs(nx)<.12)e.vx+=(nx<0?-1:1)*60*d}}}}const lo=e.y+lowest(e);if(lo>=GY){e.y-=lo-GY;if(e.vy>90){e.vy*=-.24;e.vx*=.55;e.w*=.4}else{e.w=0;e.vx*=.8;e.vy=0;let q=(e.fa-e.a)%PI;if(q>PI/2)q-=PI;if(q<-PI/2)q+=PI;e.a+=clamp(q,-7*d,7*d);if(abs(q)<.03){e.y+=GY-e.y-lowest(e);e.st=1;e.vx=0;fver++}}}}
 if(FR.some(e=>e.al<=0)){FR=FR.filter(e=>e.al>0);fver++}}
const FRESH=120,DRY=120;
function fall(d){const n1=N;n1.t+=d;const q=n1.quick||1;
 if(n1.st=='leave'){if(!BS.length||n1.t>25){n1.st='empty';n1.t=0;n1.ct=2;log('蜂都走了，剩一个空巢')}return}
 if(n1.st=='fade'){n1.fd=(n1.fd??1)-d/(n1.fs||14);if(n1.fd<=0){N=null;cool=600}return}
 if(n1.st!='empty')return;if(!n1.g){n1.g=graph()}
 n1.age=(n1.age||0)+d*(n1.qd||1);if(n1.busy&&C.act!='hang')n1.busy=0;n1.dead=cl((n1.age-FRESH)/DRY);
 // 乌鸦：新鲜时来挂着吃；干了以后一碰就碎。蜂刚走时它不在，也可能闻着味飞来
 if(E.crow&&me.out&&!seq.length&&!C.tasks.length&&!resting&&!Rite.on&&!C.off&&!n1.c1&&n1.age>6&&n1.age<FRESH*.45&&big1()){n1.c1=1;if(Math.random()*100<RULE.smellc){log('蜂走了，乌鸦闻着蜜味飞来了');cnt('来');C.fq='hang';arrive(n1.sc)}}
 if(E.crow&&!me.out&&!resting&&!C.fq&&free1()&&big1()){if(n1.age>12&&n1.age<FRESH*.7&&!n1.c1){n1.c1=1;if(Math.random()*100<RULE.hang)C.fq='hang'}else if(n1.dead>=1&&!n1.c2){n1.c2=1;if(Math.random()*100<RULE.hang*.7)C.fq='hang'}if(C.fq)C.big=Math.min(C.big,clk)}
 if(n1.dead<1)return;if(n1.pq&&!n1.busy){if((n1.pq.t-=d)<0){n1.pq.t=.05;if(snap1(n1.pq.p)||--n1.pq.k<=0)n1.pq=null}}
 else if(!n1.busy&&(n1.ct-=d*q)<0){n1.ct=Math.random()<.25?rnd(.12,.4):rnd(.8,2.7);snap1()}
 const L=n1.g.L;let mj=-1;for(const c of L)if(c.on&&!c.wl&&c.j>mj)mj=c.j;if((n1.g.left<n1.g.n0*.2||mj<3)&&!n1.busy){n1.st='fade';if(C.fq=='hang')C.fq=0;log('蜂巢只剩一点边，慢慢没了')}}
const big1=()=>N&&N.st=='empty'&&N.g&&N.ds>=.8&&N.g.left>N.g.n0*.6;
// 点干巢：点的地方多裂几条，运气好震下来一块
function knock(){const x=mouse[0]-gx(),y=mouse[1]-gy();if(!N.g||N.dead<1||N.busy){N.wob=.4;return}cnt('敲空巢');N.wob=.5;let k=0;for(let i=0;i<3+(Math.random()*3|0)&&!k;i++)k=snap1([x,y,13]);if(!k&&Math.random()<.35)N.pq={p:[x,y,24],k:22,t:.05};for(let i=0;i<4;i++)chip(mouse[0]+rnd(-4,4),mouse[1],.8)}
const crackPath=()=>{let o='';const g=N.g;for(const e of g.E){if(e.on)continue;const a=g.L[e.a],b=g.L[e.b];if(!a.on||!b.on)continue;const dx=b.x-a.x,dy=b.y-a.y,l=hyp(dx,dy),k=CR*.54;const v=N.co<0?-1:1;o+=`M${n(v*(e.x-dy/l*k))} ${n(e.y+dx/l*k)}L${n(v*(e.x+dy/l*k))} ${n(e.y-dx/l*k)}`}return o};
const chip=(x,y,k)=>bits.push({x,y,vx:rnd(-50,50)*k,vy:k>1?-rnd(40,170):rnd(0,30),r:rnd(.7,1.7),c:Math.random()<.2?'#DB9A2B':'#9A8262',t:0});
// ================== 乌鸦挂在巢边 ==================
// 动作本身在 hang.js 里，是时间的函数。这里管：从哪边来、飞过去接上、吃掉格子、碰碎、最后落回地上
let HV=null;const NX=[29.4,36.5],BODY0=[0,-55];
const bodyAt=s=>Side.body(s,[0,0],BODY0);
// 鸦那边的巢边在哪（都按“鸦在右边”算）
const edge=(hd,y)=>{let x=-1e9;for(const c of N.g.L)if(c.on&&abs(c.y-y)<2.7)x=Math.max(x,hd*c.x);return x+3.2};
function hangGeo(hd){const k=M()/mix(.27,1,.95),yn=Math.min(66,65*Math.min(1,k)),a=edge(hd,yn),b=edge(hd,yn-12);if(a<0||b<0)return null;let ox=b-NX[1];ox+=clamp((a-ox-NX[0])*.6,-4,0);const oy=yn-65;return{qn:[clamp(a-ox,25,32),65],qf:[b-ox,53],ox,oy}}
// 鸦那一帧的样子，搬到屏幕坐标里（给点击、接下一个动作用）
function hangSnap(d){const p=Hang.pose(d),s=p.s,o=stand(),f=p.y0>90?1:-1;Object.assign(o,{th:s.th,tail:s.tail,ts:s.ts,tt:s.tt,hc:[...s.hc],R:s.R,F:s.F,w:s.w,m:s.m,an:s.an,k:s.k||0,bl:s.bl||0,ex:s.ex,ey:s.ey,gl:12,hp:.55,off:1,nl:1,sx:f*d.m});const b=bodyAt({...s,sx:f});o.p=[d.x-OX+d.m*(p.c[0]-b[0]),d.y-OY+p.c[1]-b[1]];o.c1=[d.x-OX+d.m*p.c[0],d.y-OY+p.c[1]];V.ab=p.ab;V.af=p.af;V.still=0;msg=p.say;return o}
const posKeys=['th','tail','ts','tt','R','an'];
// 从地上起飞，一路拐到“第 t0 秒”的位置，速度也对上
function hangFly(d,p0){const e=Hang.pose({...d,t:d.t0}),e2=Hang.pose({...d,t:d.t0+.03}),m=d.m,ex=d.x-OX+m*e.c[0],ey=d.y-OY+e.c[1],v1=[m*(e2.c[0]-e.c[0])/.03,(e2.c[1]-e.c[1])/.03],hd=m,x0=me.x,y0=me.y,L=hyp(ex-x0,ey-y0),TT=clamp(L/430+.55,1.25,2.7),D1=(TT-.32)*P.sp,j=fly(x0-hd*D1,y0,'out'),st0=j.step,tf=.73,T1=j.pl.T1,es=e.s,wE=e.s.w;let c0=null,u1=0;j.dur=tf+T1;j.end=()=>{};
 j.step=(t,dt)=>{const s=st0(Math.min(t,tf+T1-1e-4),dt);msg=t<tf?'盯住上面的蜂巢':'飞到蜂巢那边去';if(t<=tf||!s.off)return s;const u=cl((t-tf)/T1),b=bodyAt(s);if(!c0)c0=[s.p[0]+b[0],s.p[1]+b[1]];const u2=u*u,u3=u2*u,h=[2*u3-3*u2+1,(u3-2*u2+u)*T1,3*u2-2*u3,(u3-u2)*T1],V0=[-hd*110,-230],k=ease((u*T1-T1+.5)/.5);
  for(const q of posKeys)s[q]=mix(s[q],es[q],k);s.hc=[mix(s.hc[0],es.hc[0],k),mix(s.hc[1],es.hc[1],k)];s.ex=mix(s.ex,es.ex,k);s.ey=mix(s.ey,es.ey,k);V.ab=mix(V.ab,e.ab,k);V.af=mix(V.af,e.af,k);if(k>.5)V.still=0;s.nl=ease((u-.55)/.3);
  const w=s.w-Math.floor(s.w),bob=2.6*sin(2*PI*(w-.3))*ease(u*5),b2=bodyAt(s);s.p=[c0[0]*h[0]+V0[0]*h[1]+ex*h[2]+v1[0]*h[3]-b2[0],c0[1]*h[0]+V0[1]*h[1]+(ey+0)*h[2]+v1[1]*h[3]-b2[1]-bob*(1-k)];
  d.ph=w-wE;d.ph-=Math.round(d.ph);return s};return j}
// 挂上去之后的整段
function hangRun(d,plan){const tE=plan.tE;let n0=0,i0=-1,did=0,ps=null;const PCs=(Hang.pose({...d,t:d.t0}),Eat.PC.slice()),K=Eat.K,j={dur:tE-d.t0,hang:1,step(t,dt){d.t=Math.min(tE,d.t0+t);const cb=T-cawT;d.cw=cb>=0&&cb<520?.8*ease(cb/80)*ease((520-cb)/140):0;label='挂巢';const s=hangSnap(d);
  if(d.k=='eat'&&N&&N.g){let c=0;PCs.forEach((q,i)=>Eat.AT.forEach((a,l)=>{if(d.t>=q.t+a+.02)c=i*3+l+1}));while(n0<c){const q=PCs[n0/3|0],l=n0%3,g=q.g[l];n0++;bite1(d,g,l==2?q.r+1.1:2.4,l)}}
  if(d.k=='dry'&&!did&&d.t>=Eat.TC){did=1;cawT=T+60;C.big=clk;crumble(d);msg='爪尖一碰，碎了'}
  s.hg={k:d.k,t:+d.t.toFixed(3),t0:d.t0,ph:+(d.ph||0).toFixed(3),n:d.n,f:d.f,v:d.v,qn:d.qn,qf:d.qf,x:d.x,y:d.y,m:d.m,...(d.cw?{cw:+d.cw.toFixed(2)}:{}),...(d.j?{j:d.j}:{})};me.x=s.p[0];me.y=s.p[1];ps=s;return s},end(){},
  // 点它一下：还挂着就吓得马上蹬开
  scare(){cawT=T;if(d.k!='eat'||d.t<Eat.TC+.35||d.t>K-.05)return;const a=Hang.pose(d).s,d2={...d,k:'esc',t:1,t0:1,j:null,cw:0},b=Hang.pose(d2).s,o={hc:[a.hc[0]-b.hc[0],a.hc[1]-b.hc[1]]};for(const q of['th','tail','ts','R','an','k','F'])o[q]=(a[q]||0)-(b[q]||0);d2.j=o;log('正吃着被吓一跳，乌鸦蹬开就跑');cnt('吓跑吃蜜');Object.assign(plan,{tE:plan.tT});const j2=hangRun(d2,plan);j2.t=0;job=j2}};return j}
// 半空接回原来的飞法，往前再滑一段落地
function hangLand(d,plan){const s0=hangSnap({...d,t:plan.tE}),s1=hangSnap({...d,t:plan.tE-.03}),dir=s0.sx>0?1:-1,v=[(s0.p[0]-s1.p[0])/.03,(s0.p[1]-s1.p[1])/.03],Va=V.ab,Vf=V.af;me.x=s0.p[0];me.y=s0.p[1];face=dir;const room=dir>0?ww-26-me.x:me.x-26,j=fly(me.x+dir*clamp(room,30,330),GY,'in'),st0=j.step,p0=[me.x,me.y],vx=v[0]*.9,TA=.95,e0=j.end;let o=null;
 j.step=(t,dt)=>{const s=st0(t,dt);msg=s.off?'飞下来':'落地';if(t<TA){const q=t*(1-t/TA)**2;s.p=[inW(s.p[0]+vx*q),Math.min(GY,s.p[1]+v[1]*q)];if(!o){o={hc:[s0.hc[0]-s.hc[0],s0.hc[1]-s.hc[1]]};for(const k of posKeys)o[k]=s0[k]-s[k];o.ab=Va-V.ab;o.af=Vf-V.af}const k=1-ease(t/.6);for(const q of posKeys)s[q]+=o[q]*k;s.hc=[s.hc[0]+o.hc[0]*k,s.hc[1]+o.hc[1]*k];V.ab+=o.ab*k;V.af+=o.af*k;s.nl=1-ease((t-.1)/.4)}return s};j.end=()=>{e0.call(j);if(N)N.busy=0;me.y=GY;C.big=clk};return j}
function hangPlan(){if(!big1())return[];const dry1=N.dead>=.6,rR=ww-N.x,rL=N.x,hd=N.co||(me.x>N.x?(rR>=620||rR>=rL?1:-1):(rL>=620||rL>=rR?-1:1)),room=hd>0?rR:rL;if(room<330)return[];const g0=hangGeo(hd);if(!g0)return[];
 const far=Math.min(room-32,640),x0=N.x+hd*far;let v='back';if(dry1&&!N.co&&(hd>0?rL:rR)>=440&&Math.random()*100<RULE.fwd)v='fwd';
 log(dry1?'乌鸦想落到干掉的空巢上':'蜂刚走，乌鸦飞上去偷吃蜜');cnt(dry1?'落干巢':'挂巢吃蜜');let d=null,pl=null;
 return[...goSide(x0,-hd,'盯着上面的蜂巢'),()=>{const g=big1()&&hangGeo(hd);if(!g||N.pq&&!N.busy&&N.dead>=1&&N.g.left<N.g.n0*.5){seq=[];return null}N.busy=1;N.pq=null;d={k:dry1?'dry':'eat',t:0,t0:0,ph:0,n:dry1?0:2+(Math.random()*3|0),f:-1,v,qn:g.qn,qf:g.qf,x:OX+N.x+hd*g.ox,y:OY+g.oy,m:hd,j:null,cw:0};if(d.n&&Math.random()<.5)d.f=Math.random()*(d.n-1)|0;
  // 从哪一刻接：离得近就晚一点接，免得要往外绕
  const c1=62.3+g.ox;while(d.t0<.75&&c1+Eat.path(d.t0)[0]>far-110)d.t0=+(d.t0+.05).toFixed(2);
  Hang.pose({...d,t:d.t0});const tT=room>=700?3.24:2.86;pl={tT,tE:dry1?(v=='fwd'?Eat.TC+1.43:Eat.TC+tT-Dry.tr):Eat.K-Eat.OFF+tT};return hangFly(d)},
  ()=>hangRun(d,pl),()=>{if(!snap)return null;const e=snap.hg||d;return hangLand({...e,cw:0,j:null},pl)},()=>{me.y=GY;C.big=clk;if(dry1){wxT=0;setTimeout0=rnd(9,18);bk=1}return null}]}
// 啄掉几格：格子空了，掉几粒渣，最后一下还会滴蜜
function bite1(d,g,r,l){const X=d.x-gx()+d.m*g[0],Y=d.y-gy()+g[1];let k=0;for(const c of N.g.L)if(c.on&&!c.eat&&hyp(c.x-X,c.y-Y)<r){c.eat=1;k++}if(k)N.g.ver++;for(let i=0;i<(l==2?6:3);i++)bits.push({x:gx()+X+rnd(-3,3),y:gy()+Y,vx:rnd(-16,30)*d.m,vy:-rnd(0,34),r:rnd(.6,1.3),c:['#E39A1F','#D59B3D','#F0B64A'][i%3],t:0});if(l==2)for(let i=0,m=1+(Math.random()*2|0);i<m;i++)drip(N.sc,N.x+X+rnd(-3,3),Y+2)}
// 干巢碰碎：离爪子越近碎得越细、裂得越早，一块块散着往下掉
function crumble(d){const g=N.g,m=d.m,q1=[(d.x-gx())+m*d.qn[0],d.y-gy()+d.qn[1]],q2=[(d.x-gx())+m*d.qf[0],d.y-gy()+d.qf[1]],near=(x,y)=>Math.min(hyp(x-q1[0],y-q1[1]),hyp(x-q2[0],y-q2[1])),fwd=d.v=='fwd',B1=g.L.filter(c=>c.on&&c.j>0&&!c.wl),S1=[];if(!B1.length)return;log('爪尖一碰，干巢整个碎了');
 for(let i=0;i<900&&S1.length<19;i++){const c=B1[Math.random()*B1.length|0],q=mix(8,21,cl(near(c.x,c.y)/70));if(S1.every(s=>hyp(s.x-c.x,s.y-c.y)>q))S1.push(c)}
 const G=S1.map(()=>[]);for(const c of B1){let b=0,bm=1e9;S1.forEach((s,i)=>{const l=hyp(c.x-s.x,(c.y-s.y)*1.1)+3.2*sin(c.x*.55+i*2)*Math.cos(c.y*.6+i);if(l<bm){bm=l;b=i}});G[b].push(c)}
 const Ps=[];for(const l of G){const left=new Set(l);while(left.size){const q=[left.values().next().value],o=[];left.delete(q[0]);while(q.length){const a=q.pop();o.push(a);for(const b of left)if(hyp(a.x-b.x,a.y-b.y)<DN){left.delete(b);q.push(b)}}let x=0,y=0;for(const c of o){c.pi=Ps.length;x+=c.x/o.length;y+=c.y/o.length}const dd=near(x,y);Ps.push({ids:o.map(c=>c.i),x,y,d:dd,t0:.05+dd/330+rnd(0,.05)})}}
 const cr=g.E.filter(e=>e.on&&g.L[e.a].on&&g.L[e.b].on&&g.L[e.a].pi!==g.L[e.b].pi).map(e=>({e,t:near(e.x,e.y)/620}));N.cb={t:0,Ps,cr,q1,m,fwd};N.dead=1;for(const q of[q1,q2])for(let i=0;i<14;i++)bits.push({x:gx()+q[0]+rnd(-4,4),y:gy()+q[1]+rnd(-5,5),vx:rnd(-95,75)*m,vy:-rnd(-10,120),r:rnd(.6,1.7),t:rnd(0,.07),c:Math.random()<.3?'#DB9A2B':'#9A8262'})}
function crumbling(d){const b=N.cb,g=N.g;b.t+=d;let v=0;b.cr=b.cr.filter(c=>c.t>b.t||(c.e.on=0,v=1,0));if(v)g.ver++;b.Ps=b.Ps.filter(p=>{if(p.t0>b.t)return true;const n0=PC.length;release(p.ids,[p.x,p.y],2);const o=PC[n0],k=1-cl(p.d/80);if(o){o.vx=((p.x-b.q1[0])*b.m/60*22+rnd(-14,14)-26*k-(b.fwd?rnd(20,95)*(1-cl(abs(p.y-52)/60)):0))*b.m;o.vy=-rnd(0,30)*k;o.w=rnd(-2.4,2.4)*(1.2+k);o.warn=1}return false});if(!b.Ps.length&&b.t>2){N.cb=null;N.st='fade';N.fs=1.3;N.busy=0}}
// ================== 蜜滴、舔蜜、喝水 ==================
let HD=[],lickCd=0;const drip=(sc,x,y)=>{if(HD.length>14)HD.shift();HD.push({sc,x,y,vy:0,r:rnd(1.7,2.7),t:0,st:0,seen:0,lick(d){this.r=Math.max(.2,this.r-d*.75)}})};
function honeyStep(d){for(const h of HD){h.t+=d;if(!h.st){h.vy+=1100*d;h.y+=h.vy*d;const H=scr[h.sc].h;if(h.y>=H){h.y=H;h.st=1}}}HD=HD.filter(h=>h.t<1200&&h.r>.25&&h.sc<scr.length);lickCd=Math.max(0,lickCd-d);
 if(lickCd||resting||!snFree()||sn.surf||sn.naked||sn.goal||sn.off||sn.run>0||sn.k<.3||!straight())return;const mx=sn.x+sn.fl*sn.k*58,ok=o=>o.sc===sn.sc&&o.st&&!o.seen&&abs(o.x-mx)<4&&!Nt.inP(o.x);use(sn.sc);
 let g=HD.find(ok),w=0;if(!g){g=FR.find(e=>ok(e)&&e.hold>8&&e.al>=1);w=1}if(!g)return;for(const o of w?FR:HD)if(o.sc===sn.sc&&abs(o.x-g.x)<(w?46:5))o.seen=1;if(Math.random()*100>RULE.lick*(w?.6:1))return;
 const t=w?{st:1,r:1,lick(){}}:g;lickCd=20;log(w?'蜗牛停下来，舔碎蜂巢上剩的蜜':'蜗牛停下来舔地上的蜜');cnt('舔蜜');take();to('lick',{lkT:t,lkD:rnd(4.2,6),lkE:0})}
const hdSvg=(i,on)=>{let o='';for(const h of HD)if(h.sc===i&&!!h.st===!!on){const x=scr[i].x0+h.x,y=scr[i].y0+h.y,a=cl((1200-h.t)/20).toFixed(1);o+=on?`<g opacity="${a}"><path d="M${n(x-h.r*1.9)} ${n(y)}Q${n(x-h.r*1.7)} ${n(y-h.r*1.25)} ${n(x)} ${n(y-h.r*1.3)}Q${n(x+h.r*1.7)} ${n(y-h.r*1.25)} ${n(x+h.r*1.9)} ${n(y)}Z" fill="#E39A1F" stroke="#8A5410" stroke-width=".5"/><path d="M${n(x-h.r*.9)} ${n(y-h.r*.75)}q${n(h.r*.4)} ${n(-h.r*.32)} ${n(h.r)} ${n(-h.r*.24)}" fill="none" stroke="#FFF0BE" stroke-width=".6" stroke-linecap="round"/></g>`:`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(h.r*.7)}" ry="${n(h.r*1.35)}" fill="#E39A1F" stroke="#8A5410" stroke-width=".4"/>`}return o};
const poolOK=()=>{const P1=Nt.Pd;return P1.st>0&&P1.st<3&&P1.g>.7&&!P1.busy};
// 停在水边喝几口；水退了、乌鸦走近了就飞回去
function*drink(b){const P1=Nt.Pd,sd=Math.random()<.5?-1:1,sc=P1.sc,at=()=>{if(!poolOK()||P1.sc!==sc||resting||b.spook||Frog1.inPool(sc))return null;const s=scr[sc],x=P1.x+sd*Nt.RX()*.97;if(!me.out&&me.sc===sc&&snap&&snap.p&&abs(snap.p[0]-x)<90&&snap.p[1]>s.h-120)return null;return[s.x0+x+sd*3,s.y0+s.h-5]};if(!at()||!(yield*go(b,at,105,1.8))){yield*back(b);return}
 log('一只蜜蜂停在水坑边喝水');cnt('蜂喝水');b.pose='sit';b.vx=b.vy=0;b.f=-sd;let t=rnd(5,9),r=.5;while(t>0){const d=yield,q=at();if(!q)break;t-=d;b.x=q[0];b.y=q[1];b.f=-sd;b.bob=.7*Math.max(0,sin(b.T*3.4));if((r-=d)<0){r=rnd(.9,1.6);const f=F;use(sc);Nt.ripple(P1.x+sd*Nt.RX()*.82,6,.6);use(f)}}b.bob=0;b.vy=-70;yield*back(b)}
// 啄地上的碎块
const heap=()=>{const L=FR.filter(e=>e.st&&e.hold>8);if(L.length<3)return null;let b=null,bn=0;for(const e of L){const k=L.filter(q=>q.sc===e.sc&&abs(q.x-e.x)<34).length;if(k>bn){bn=k;b=e}}return b};
function waxPlan(){const e0=heap();if(!e0||e0.sc!==me.sc)return[];const px=e0.x,TX=abs(L2W({p:[0,GY],sx:1,gl:H},[62,0])[0]),s=me.x<px&&px-TX>30||px+TX>ww-30?1:-1,x0=inW(px-s*TX);bk=0;log('乌鸦来啄掉下来的蜂巢');cnt('啄蜂巢');for(const e of FR)if(e.sc===me.sc)e.hold=Math.max(e.hold,45);const o=[...goSide(x0,s,'蜂走光了？过去看看'),()=>wary('左右看看，没蜂了吧')];let tg=null;
 for(let i=0;i<6;i++){o.push(()=>{tg=FR.filter(e=>e.st&&e.sc===me.sc&&abs(e.x-px)<26&&!e.go).sort(()=>Math.random()-.5)[0];if(!tg)return null;return peck(()=>[tg.x,GY-4],.7,84,'啄碎块里剩的蜜',()=>{tg.go=1;tg.hold=0;for(let j=0;j<5;j++)chip(OX+tg.x+rnd(-5,5),OY+GY-5,1.3)})});if(i%2)o.push(()=>J(.75,(u,t,s)=>{msg='仰头咂咂嘴，甜的';const k=ease(u/.25)*ease((1-u)/.3);body(s,lerp(UP,{P:-7,x:32,y:-113,R:-22},k));s.k=.12*k*(1+sin(t*22));s.bl=Math.max(s.bl,.5*k)}))}
 o.push(Peck.glee,()=>{C.big=clk;return null});return o}
// ---- 每一帧 ----
function step(d){for(const b of bits){b.t+=d;b.vy+=620*d;b.x+=b.vx*d;b.y+=b.vy*d;const s=scr[scrAt(b.x,b.y)],fl=s.y0+s.h-1;if(b.y>fl){b.y=fl;b.vy*=-.25;b.vx*=.5}}bits=bits.filter(b=>b.t<2.2);cool=Math.max(0,cool-d);if(sn.run>0)sn.run-=d;const f0=F;
 for(const b of BS){b.T+=d;const r=b.g.next(d);if(r.done)b.dead=1;if(abs(b.vx)>14&&b.pose!='sit')b.f=b.vx>0?1:-1}BS=BS.filter(b=>!b.dead);if(N&&N.cb)crumbling(d);pieces(d);honeyStep(d);
 if(N&&N.hold&&live()){use(f0);return}
 if(!N){if(E.bee&&!Wn.on&&!cool&&!night()&&!resting&&!Rn.on&&!RC&&!Rite.on)for(const p of plants)if(p.mode=='grow'&&p.b>.35&&!p.bzr&&!(p.w>0)){p.bzr=1;if(lk(Gn.rl('hive'))){found();break}}use(f0);return}
 if(N.wob)N.wob=Math.max(0,N.wob-d*1.6);N.ds+=Math.max(-d,Math.min(d*(N.st=='new'?.0165:.02),N.size-N.ds));N.dh+=(N.h-N.dh)*Math.min(1,d*.25);
 if(!live()){if(Wn.on&&N.st=='empty'){use(f0);return}fall(d);use(f0);return}
 if(!E.bee){leave('蜜蜂走了');use(f0);return}
 guards(d);if(N.st=='new'){if(N.ds>=-.002){N.ds=0;N.st='live';log('蜂巢筑好了')}use(f0);return}
 snailWatch();if(!resting&&!stormy()&&Rn.dry>=20&&!RC&&!(Rite.on&&!Rite.left())){N.life-=d;if(!night()&&!Gn.flowers())N.hT+=d;const hk=Gn.beeT();N.h=cl((N.hT-540*hk)/(780*hk));if(N.hT>1560*hk){leave();use(f0);return}if(N.life<=0){leave('住够了，蜜蜂搬家了');use(f0);return}
  if((N.fq=(N.fq??2)-d)<=0&&!night()){N.fq=rnd(3,7);const fl=plants.filter(p=>flow(p)&&p.b>.38&&!crowOn(p)&&!(p.wt>0));if(fl.length&&BS.filter(b=>b.kind=='forage').length<2&&fliers()<5)send(fl[Math.random()*fl.length|0])}
  if((N.wt=(N.wt??rnd(8,25))-d)<=0){N.wt=rnd(25,60)/LV;if(!night()&&poolOK()&&fliers()<4&&!BS.some(b=>b.kind=='drink')&&Math.random()<.6)mk(drink,{kind:'drink'})}
  if((N.next-=d)<=0&&!night()&&fliers()<3){N.next=rnd(12,30)/LV;if(!plants.some(p=>flow(p)&&p.b>.38)){if(Math.random()<.35)mk(away,{kind:'away'});else round()}}}
 use(f0)}
const send=p=>mk(b=>forage(b,p),{kind:'forage'}),round=()=>{const k=1+(Math.random()*3|0);for(let i=0;i<k&&fliers()<4;i++)mk(b=>patrol(b,rnd(6,11)),{kind:'patrol'})};
// ---- 画 ----
const qz=(v,k)=>Math.round(v*k)/k,nestSvg=()=>N.g?Bee.comb(N.g.L.filter(c=>c.on).map(c=>N.co<0?{...c,x:-c.x}:c),qz(N.dh,12),qz(N.dead,14),crackPath()):N.co?Bee.comb(Bee.cells(qz(N.ds,80),qz(N.dh,12),1),qz(N.dh,12),0):Bee.nest(qz(N.ds,80),qz(N.dh,12));
const fr1=(e,s)=>`<g transform="translate(${n(s.x0+e.x)} ${n(s.y0+e.y)}) rotate(${n(e.a*DEG)})"${e.al<1?` opacity="${e.al.toFixed(1)}"`:''}>${e.svg}</g>`;let gk=[],gh=[];
let nk='',nh='';function draw(i){let hv='',ht='',be='',hg='',hf='';if(N&&N.sc===i&&!(N.hold&&live())){const s=S0(),key=[Math.round(N.ds*80),Math.round(N.dh*12),Math.round(N.dead*14),N.g?'g'+N.g.ver:'',N.co||0].join();if(key!==nk){nk=key;nh=nestSvg()}hv=nh;const a=N.wob?1.1*N.wob*sin(T/16):0;ht=`translate(${n(s.x0+N.x+(N.co?0:a))} ${n(s.y0)})${N.co<0?' scale(-1 1)':''}|${(N.fd??1).toFixed(2)}`}
 if(FR.length){if(gk[i]!==fver){gk[i]=fver;gh[i]=FR.filter(e=>e.sc===i&&e.st).map(e=>fr1(e,scr[i])).join('')}hg=gh[i]}hg=hdSvg(i,1)+hg;hf=hdSvg(i,0)+FR.filter(e=>e.sc===i&&!e.st).map(e=>fr1(e,scr[i])).join('')+PC.filter(o=>o.sc===i).map(o=>fr1(o,scr[i])).join('');
 const B=scr[i].b,inn=(x,y)=>x>B.x-20&&x<B.x+B.width+20&&y>B.y-20&&y<B.y+B.height+20;
 for(const b of BS){if(b.hid||b.al<=.02)continue;let x=b.x,y=b.y+(b.bob||0),tf,id;if(b.pose=='back'){if(!N)continue;x=gx()+b.nq[0];y=gy()+b.nq[1];b.x=x;b.y=y;id='back';tf=`translate(${n(x)} ${n(y)}) rotate(${n(b.a+(b.wig||0))}) scale(${K})`}else{id=b.pose=='sit'?'sit':(b.pose=='dive'?'d':'f')+(Math.floor(b.T*26)%2);const r=b.pose=='sit'?0:clamp(b.vy*.09,-24,24)+clamp(abs(b.vx)*.05,0,9);tf=`translate(${n(x)} ${n(y)}) scale(${b.f*K} ${K}) rotate(${n(r)})`}if(inn(x,y))be+=`<use href="#bee_${id}" transform="${tf}"${b.al<1?` opacity="${b.al.toFixed(2)}"`:''}/>`}
 for(const b of bits)if(inn(b.x,b.y))be+=`<circle cx="${n(b.x)}" cy="${n(b.y)}" r="${n(b.r)}" fill="${b.c}" opacity="${cl((2.2-b.t)*2).toFixed(2)}"/>`;return[hv,ht,be,hg,hf]}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
return{after:p=>{for(let i=0;i<2;i++)mk(b=>after(b,i,p),{kind:'guardian',pose:'dive'})},startle,stormy,scout1:()=>mk(b=>patrol(b,rnd(6,9)),{kind:'patrol'}),get FR(){return FR},get PC(){return PC},heap,hangPlan,snap1,HD:()=>HD,big1,drink:()=>mk(drink,{kind:'drink'}),poolOK,drip,set(o){if(o.K)K=o.K;if(o.SP)SP=o.SP},
 shell,dropAt(n,x,bigAll){const g=N.g=N.g||graph(),L=g.L,a=L.filter(c=>c.on).sort((p,q)=>q.y-p.y||abs(p.x)-abs(q.x))[0],Q=[a.i],S1=new Set(Q);if(bigAll)for(const c of L)if(c.on&&c.j)S1.add(c.i);for(let i=0;i<Q.length&&S1.size<n;i++)for(const e of g.E){const k=e.a===Q[i]?e.b:e.b===Q[i]?e.a:-1;if(k>=0&&L[k].on&&L[k].j&&!S1.has(k)&&S1.size<n){S1.add(k);Q.push(k)}}const id=[...S1];let mx=0;for(const i of id)mx+=L[i].x/id.length;N.x=x-mx;release(id,[mx,0],1)},demoSnail(dir,force){if(sn.st!='gone')return;spawnS();Object.assign(sn,{st:'crawl',e:1,b:0,pop:1,surf:2,y:0,x:N.x-dir*(50*M()+130),fl:dir,flv:dir,k:.55,kk:.55});N.sw=force?1:0;give();SB.k.left=2000;SB.k.rest=0},step,draw,found,leave,poke,waxPlan,send,round,D,get N(){return N},get list(){return BS},away:()=>mk(away,{kind:'away'}),
 near:(i,sf,p)=>N&&N.sc===i&&(N.co&&sf===N.co&&scr[i].h-p<170||sf===2&&abs(N.x-p)<135||sf===0&&N.st=='empty'&&N.dead>.5&&abs(N.x-p)<120),
 hit(x,y){if(!N||N.hold||!['live','empty'].includes(N.st))return false;const a=N.co?Math.max(0,(x-gx())*N.co):x-gx(),b=y-gy(),m=M();return b>=-2&&b<78*m&&Math.pow(abs(a)/(52*m),2.1)+Math.pow(Math.max(0,b)/(78*m),2.1)<1},
 grow(){if(live())honey(3)},feed(v){if(live())honey(v)},hungry(){if(N)N.hT=1000},put(o){N={co:0,ds:0,h:0,dh:0,dead:0,clicks:0,hT:0,n:0,t:0,st:'live',life:rnd(3600,7200),next:rnd(4,9),gt:0,ang:0,y:0,wob:0,eat:0,mu:0,size:0,...o};N.ds=o.ds??N.size;N.h=N.dh=cl((N.hT-540)/780)},
 save:()=>N&&['live','new','leave','empty'].includes(N.st)?{id:scr[N.sc].id,x:N.x/scr[N.sc].w,co:N.co||0,size:N.size,hT:N.hT,clicks:N.clicks,life:N.life,e:N.st=='empty'||N.st=='leave'?1:0,age:N.age||0,dh:N.dh}:null,
 load(o,i){const co=o.co||0;if(co&&!cornerOK(i,co))return;this.put({sc:i,co,x:co?(co>0?-Bee.WX:scr[i].w+Bee.WX):Math.max(110,Math.min(scr[i].w-110,o.x*scr[i].w)),size:o.size,hT:o.hT,clicks:o.clicks,life:o.life,...(o.e?{st:'empty',ct:3,age:o.age||0,c1:o.age>84?1:0}:{})})},
 screens(map,old){BS=[];PC=[];FR=[];HD=[];fver++;if(N){N.busy=0;if(N.cb){N=null;cool=600}}if(!N)return;const j=map[N.sc]??-1;if(j<0||!live()&&N.st!='empty'){N=null;return}if(N.co){if(!cornerOK(j,N.co)){N=null;return}N.x=N.co>0?-Bee.WX:scr[j].w+Bee.WX}else N.x=Math.max(110,Math.min(scr[j].w-110,N.x/old[N.sc].w*scr[j].w));N.sc=j},
 reset(){N=null;BS=[];bits=[];FR=[];PC=[];HD=[];lickCd=0;fver++;wxT=setTimeout0=bk=0;cool=0;sn.run=0}}})();
