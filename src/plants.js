// ================== 菜和种子（沿用「屏幕边上种白菜」） ==================
const PM=(()=>{
const {sin,cos,PI,min,max,abs,hypot,exp,sign,random:rnd}=Math,S={cm:2,sec:240,hold:60,bsec:90,wsec:120,rest:90,brk:30,live:20,rot:20,open:1,frill:1.2,boltH:2.2},PX=100,px=()=>PX,CL=()=>PX*.19;
let tops=[],sn1=20,pid=0,tosses=[],bits=[],wait=0,rounds=0,press=null,held=null,trail=[],ptr={x:0,y:0};
const tmp=document.createElement('canvas').getContext('2d');
const at=(a,b)=>a>=0&&a<=ww&&b>=0&&b<=GY?0:-1;
// 旁边有屏幕的那一侧不是墙：d=1 左边，-1 右边
const solid=(d,b)=>nbr(d>0?-4:ww+4,b)<0;
const wallOK=(b,d)=>b>PX*(S.boltH+.75)&&b<GY-PX*.6&&solid(d,b)&&solid(d,b-PX*1.5);
const FREE={hand:1,air:1,sink:1},isCorner=p=>p.wall&&p.f>=1;
const pos=p=>FREE[p.mode]?[p.x,p.y]:p.wall?[p.wall>0?0:ww,p.f*GY]:[min(ww-PX*.3,max(PX*.3,p.f*ww)),GY];
const setGround=(p,a)=>{const c=a<PX*.55&&solid(1,GY-6)&&solid(1,GY-PX*1.4)?1:ww-a<PX*.55&&solid(-1,GY-6)&&solid(-1,GY-PX*1.4)?-1:0;if(c){p.wall=c;p.f=1}else{p.wall=0;p.f=a/ww}};
const mk=o=>{const p={t:0,h:0,b:0,w:0,rel:0,air:0,seed:sn1++,mode:'grow',re:0,cut:0,clod:0,tilt:0,roots:0,k:0,e:0,fix:0,wall:0,f:.5,rv:0,L:null,wt:0,sc:F,id:++pid,...o};p.sd=p.f*ww<290?1:p.f*ww>ww-290?-1:rnd()<.5?-1:1;return p};
const doomed=p=>p.mode=='dead'||p.die,done=p=>p.list&&p.rel>=p.list.length&&p.air<=0;
const alive=(i=F)=>plants.filter(p=>p.sc===i&&!doomed(p)&&!(p.w>0)&&(!p.cut||p.dec)).length+tosses.filter(t=>t.p.sc===i).length+(Rite.on&&RS===i?1:0)+((Hide.H.on||Hide.Sd.st<3)&&Hide.Hl.sc===i?1:0);
const busy=p=>p===sn.goal||p===EP||p.wt>0||(p.L&&['broken','re'].includes(p.L.st));
function spot(a,b){const c=[[GY-b,0]];for(const d of[1,-1]){const lo=PX*(S.boltH+.75),hi=GY-PX*.6,y=min(hi,max(lo,b));if(lo<hi&&solid(d,y)&&solid(d,y-PX*1.5))c.push([d>0?a:ww-a,d,y])}const w=c.sort((u,v)=>u[0]-v[0])[0];if(w[1])return{wall:w[1],f:w[2]/GY};const o={};setGround(o,a);return o}
function sow(a,b,kind){const p=mk({...spot(a,b),kind:kind||(rnd()<.5?'cabbage':'lettuce')}),[u,v]=pos(p);tosses.push({a,b,u,v,p,k:0,d:p.kind=='lettuce'?2.4:.7})}
const canPull=p=>p.mode=='grow'&&p.w<=0&&p.t>=(p.re?.5:.42)&&EP!==p;
// ---- 枯菜：左键按满 2 秒掰倒，右键按满 2 秒折断花茎 ----
const dryP=p=>p.w>=.455&&['grow','dead'].includes(p.mode)&&!p.L,canSnap=p=>dryP(p)&&p.b>=1&&!p.sk&&!(p.wall&&!isCorner(p)&&0),HOLD=2000;
const crowOff=p=>{if(EP===p||p.wt>0){p.wt=0;C.tasks=C.tasks.filter(t=>t.p!==p);if(EP===p){log('乌鸦吓得先飞走了');dropCrow()}}};
const spill=p=>{if(p.mode=='dead'||p.die&&p.ns)return;use(p.sc);if(!p.list&&p.w<.47)p.w=.475;p.rv=1.01;release(p)};
const straw=(p,x,y,n)=>{for(let i=0;i<n;i++)bits.push({sc:p.sc,gy:GY,x:x+(rnd()-.5)*10,y:y+(rnd()-.5)*8,vx:(rnd()-.5)*110,vy:-20-rnd()*80,t:0,k:1})};
function topple(p,dir){if(!plants.includes(p)||!dryP(p))return false;crowOff(p);spill(p);use(p.sc);const[a,b]=pos(p);p.dir=dir||(rnd()<.5?-1:1);p.dry1=1;p.die=1;p.rv=1.01;
 if(p.wall&&!isCorner(p)){const w=p.wall;snapF(p);Object.assign(p,{mode:'air',x:a+w*PX*.35,y:b,wall:0,vx:w*60,vy:-30,cut:1,dec:1,dir:w});log('墙上的枯菜被掰下来了')}
 else{if(p.wall){p.dir=p.wall;p.wall=0;p.f=a/ww||.02;p.f=min(.97,max(.03,p.f));snapF(p)}p.mode='lie';p.k=.31;p.age=0;for(let i=0;i<12;i++)bits.push({sc:F,gy:GY,x:a+(rnd()-.5)*28,y:b-3,vx:(rnd()-.5)*160,vy:-40-rnd()*90,t:0});log('枯菜整棵被掰倒了')}cnt('掰倒枯菜');return true}
function snapTop(p,dir){if(!plants.includes(p)||!canSnap(p))return false;crowOff(p);const bx=.62*(dir||1);spill(p);p.sk={t:0,a:Math.atan(.8)*(dir||1),av:3.2*(dir||1),dir:dir||1,hang:1};cutTop(p);use(p.sc);const[a,b]=pos(p),q=p.sk.top;if(q)straw(p,a+q.P0[0],b+q.P0[1],7);log('枯花茎“咔”地折断了');cnt('折断枯花');return true}
// 断下来的上半截：单独切出来，当一根硬的东西掉
const TX=300,TY=290,TW=600,TH=320;
function cutTop(p){let P0=[0,0];const o={...opt(p),noLeaf:1,bx:0,brk:{a:0,dry:1,up:1,low:0,bx:0,pt:(x,y)=>P0=[x-TX,y-TY]}},c=document.createElement('canvas');c.width=TW;c.height=TH;const g=c.getContext('2d',{willReadFrequently:true});g.translate(TX,TY);Cabbage.drawPlant(g,o);g.setTransform(1,0,0,1,0,0);g.clearRect(0,P0[1]+TY+9,TW,TH);const D=g.getImageData(0,0,TW,TH).data,L=[];let mx=0,my=0;for(let y=0;y<TH;y+=4)for(let x=0;x<TW;x+=4)if(D[(y*TW+x)*4+3]>70){L.push([x-TX,y-TY]);mx+=x-TX;my+=y-TY}
 if(!L.length){p.sk.top=null;return}const G0=[mx/L.length,my/L.length];delete o.brk.pt;delete o.lost;delete o.sun;p.sk.top={id:++pid,o,P0:P0.map(v=>+v.toFixed(1)),G0:G0.map(v=>+v.toFixed(1)),L:L.map(q=>[q[0]-G0[0],q[1]-G0[1]])}}
const lowT=(b,a)=>{const c=cos(a),s=sin(a);let m=-1e9;for(const q of b.L){const y=q[0]*s+q[1]*c;if(y>m)m=y}return m};
function stepSnap(p,dt){const s=p.sk;if(!s||!s.hang)return;s.t+=dt;const g=s.dir*2.45;s.av+=((g-s.a)*52-s.av*5.5)*dt;s.a+=s.av*dt;if(s.t<.95)return;s.hang=0;const q=s.top;s.top=null;if(!q)return;use(p.sc);const[x0,y0]=pos(p),c=cos(s.a),z=sin(s.a),dx=q.G0[0]-q.P0[0],dy=q.G0[1]-q.P0[1];Object.assign(q,{sc:p.sc,x:x0+q.P0[0]+dx*c-dy*z,y:y0+q.P0[1]+dx*z+dy*c,a:s.a,w:s.av*.6,vx:s.dir*62,vy:10,sq:0,dr:s.dir,t:0,p});tops.push(q)}
function stepTops(dt,f){for(const b of tops){if(b.rest){b.t+=dt;b.lf=(b.lf||0)+dt;continue}use(b.sc);b.vy+=900*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.w*dt;const l=lowT(b,b.a)*(1-.5*ez(b.sq));b.x=min(ww-14,max(14,b.x));if(b.y-GY+l>=-.5){b.sq=min(1,b.sq+dt/.75);b.y=GY-l;b.vy*=b.vy>60?-.18:0;b.vx*=exp(-dt*4);const g=b.dr*1.62-b.a;b.w+=g*46*dt;b.w*=exp(-dt*8.5);if(abs(b.w)<.05&&abs(g)<.04&&b.sq>=1)b.rest=1}b.lo=max(0,b.y-GY+lowT(b,b.a))}
 const T0=RM.veg*Gn.rot();for(const b of tops)b.al=1-max(0,min(1,((b.lf||0)-T0)/8));while(tops.length>5)tops.shift();tops=tops.filter(b=>b.al>0)}
// 枯了以后留多久：到快要淡掉的地方停住等
function wither(p,f){const T0=RM.veg*Gn.rot(),r=T0<63?63/T0:1;if(p.w>=.86&&p.w<.88&&(p.rm=(p.rm||0)+f)<T0-60&&!(plants.filter(q=>q.w>=.5).length>6&&plants.find(q=>q.w>=.5)===p)){p.w=.87;return}p.w=min(1,p.w+f/S.wsec*(p.w>.47?r:1))}
const why=p=>EP===p?'乌鸦正站在上面，拔不动':p.w>0||doomed(p)?'已经枯了，拔不动':p.mode!='grow'?'还没站稳，先别拔':'还太小，长到莲座期才能拔';
function hit(gx,gy){for(let i=plants.length-1;i>=0;i--){const p=plants[i];if(p.fz)continue;const o=scr[p.sc],a=gx-o.x0,b=gy-o.y0,w=p.w>=.4||p.b?300:210;use(p.sc);{const[px,py]=pos(p);if(Math.abs(a-px)>w||b>py+130||b<py-290)continue}sprite(tmp,p,1);const d=p.dr;if(!d||!p.c||a<d.x||b<d.y||a>d.x+d.w||b>d.y+d.h)continue;const g=p.c.getContext('2d').getImageData((a-d.x-4)*d.q,(b-d.y-4)*d.q,8*d.q,8*d.q).data;for(let k=3;k<g.length;k+=4)if(g[k]>60)return p}return null}
function snapF(p,from){p.sn=(p.sn||0)+1;p.from=from||0;p.c=null;p.key=''}
function pull(p){use(p.sc);const[a,b]=pos(p),P=PX,onWall=p.wall&&!isCorner(p),broke=onWall||rnd()*100<S.brk,X=(use(p.sc),a)+(p.wall?p.wall*P*.35:0),free={mode:'hand',sc:p.sc,x:X,y:b,wall:0,vx:0,vy:0};let h;
 if(sn.goal===p){sn.goal=null;if(['sniff','come','eat','done'].includes(sn.st))scareS()}p.wt=0;C.tasks=C.tasks.filter(t=>t.p!==p);
 if(broke){h=mk({kind:p.kind,seed:p.seed,t:p.t,h:p.h,b:p.b,re:p.re,e:p.e,fix:p.fix,side:p.side,cut:1,...free,f:0,stump:p});snapF(h,p.id);Object.assign(p,{re:1,t:.34,h:0,b:0,w:0,e:0,fix:0,seed:sn1++,mode:'grow',list:null,c:null,key:'',dr:null,L:null,mat:0,blo:0,rip:0});plants.push(h);log('菜被拔断了，根留在原地')}
 else{snapF(p);Object.assign(p,free,{clod:1,L:null});h=p;log('菜连根带土拔出来了');plants.splice(plants.indexOf(p),1);plants.push(p)}
 for(let i=0;i<9;i++)bits.push({sc:F,gy:GY,x:X+(rnd()-.5)*P*.3,y:b-2,vx:(rnd()-.5)*140,vy:-60-rnd()*120,t:0});h.gx=X-ptr.x+scr[p.sc].x0;h.gy=b+scr[p.sc].y0-ptr.y-P*.28;held=h;trail=[[performance.now(),ptr.x,ptr.y]];return h}
function drop(){if(!held)return;const p=held,now=performance.now(),l=trail.filter(q=>now-q[0]<90);let vx=0,vy=0;if(l.length>1){const a=l[0],z=l[l.length-1],d=max(16,z[0]-a[0])/1000;vx=(z[1]-a[1])/d;vy=(z[2]-a[2])/d}const m=min(1,1700/(hypot(vx,vy)||1));p.vx=vx*m;p.vy=vy*m;p.mode='air';held=null}
// ---- 种子 ----
function release(p){
 if(!p.list){const l=Cabbage.drawPlant(tmp,{t:1,b:1,w:.47,wall:p.wall,floor:isCorner(p)?1:0,re:p.re,kind:p.kind,seed:p.seed,px:PX,boltH:S.boltH}).slice().map((v,i)=>({x:v.x,y:v.y,h:v.h,i})).sort((a,b)=>a.h-b.h);if(!l.length)return;p.list=l.filter((_,i)=>p.kind=='lettuce'?i%2==0:i%3==0);p.gust=(rnd()<.5?-1:1)*(25+rnd()*70);p.rel=0;p.air=0;batch++}
 const rl=max(p.rv,p.L?p.L.rel:0);while(p.rel<p.list.length&&(p.w>.47+.28*p.list[p.rel].h||p.w>=1||p.list[p.rel].h<rl)){const q0=p.list[p.rel++],q=p.L&&p.L.tips&&p.L.tips[q0.i]||q0,[a,b]=pos(p),l=p.kind=='lettuce',g=p.gust*(.4+rnd()*1.1);
  const X=min(ww-1,max(1,a+q.x)),Y=min(GY-1,max(1,b+q.y));p.air++;seeds.push({sc:F,x:X,y:Y,l,g,vx:l?0:(rnd()-.5)*150+g,vy:l?-8-rnd()*18:-50-rnd()*70,ph:rnd()*6.3,fall:l?24+rnd()*14:0,age:0,from:p,r:0})}}
const land=(s,wall)=>{s.stuck=1;s.wall=wall;s.age=0;if(s.from){s.from.air--;s.from=null}};
// 所有植株都撒完、所有种子都落地，才开始统一等；等到点只发一颗
// 份数：普通 1，碰过水或晒过 3，两样都有 5；乌鸦藏的在这上面再加 2
const share=q=>1+(q.wt?2:0)+(q.su?2:0);
function rule(f){const rest=seeds.filter(s=>s.stuck&&!s.end&&!s.gone),hid=Hide.live();if(!rest.length&&!hid){wait=0;return}
 if(tosses.length||held||Rite.on||plants.some(p=>!doomed(p)&&!done(p))||seeds.some(s=>!s.stuck&&!s.gone)||Hide.Hl.busy||Hide.Sd.st<2){wait=0;return}
 wait+=f;if(wait<(rest.length&&rest.every(s=>s.wind)?5:S.rest*Gn.rest()))return;wait=0;
 const gap=q=>min(999,...plants.filter(p=>p.sc===q.sc).map(p=>{use(p.sc);const[a,b]=pos(p);return hypot(a-q.x,b-q.y)}));let c=rest.filter(q=>gap(q)>PX*1.2&&alive(q.sc)<2);if(!c.length)c=rest;
 const H=Hide.H,h=hid?{hid:1,wt:H.w,su:H.s}:null,L=h?[...c,h]:c,sh=q=>share(q)+(q.hid?2:0);let r=rnd()*L.reduce((a,q)=>a+sh(q),0),k=L[L.length-1];for(const q of L)if((r-=sh(q))<=0){k=q;break}
 for(const q of rest){q.end=q===k?'grow':'fade';q.age=0}
 if(k===h&&h){use(Hide.Hl.sc);const p=mk({kind:Hide.Sd.l?'lettuce':'cabbage'});setGround(p,Hide.Hl.x);plants.push(p);Hide.grow();log('乌鸦藏的那颗种子发芽了');cnt('藏的发芽')}
 else{log(`${rest.length} 颗种子里，有一颗发芽了`);if(h&&++H.r>=3){Hide.lose();log('藏的种子三轮没发芽，小土包没了')}}}
function stepSeed(s,dt){use(s.sc);s.age+=dt;if(s.q)s.q=max(0,s.q-dt*9);if(s.stuck||s.gone)return;
 if(s.fly){s.vy+=420*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.x<8||s.x>ww-8){s.vx*=-.5;s.x=max(8,min(ww-8,s.x))}if(s.y>=GY){s.y=GY;if(s.vy>30){s.vy*=-.35;s.vx*=.55}else{s.fly=0;land(s,0)}}return}
 if(s.age>60)s.vy=170;
 if(s.l){const t=T/1000,tx=s.g+sin(t*1.1+s.ph)*26,ty=s.fall+sin(t*1.9+s.ph)*12;s.vx+=(tx-s.vx)*dt*1.4;s.vy+=(ty-s.vy)*dt*1.4;s.r=s.vx*.006+sin(t*2+s.ph)*.15}
 else{s.vy+=230*dt;s.vx*=1-.25*dt;s.vy=min(s.vy,170)}
 const a=s.x+s.vx*dt,b=s.y+s.vy*dt;if(at(a,b)>=0){s.x=a;s.y=b;return}
 const nb=nbr(a,b);if(nb>=0){const o=scr[F],q=scr[nb];s.x=a+o.x0-q.x0;s.y=b+o.y0-q.y0;s.sc=nb;return}
 if(b>GY){s.x=min(ww,max(0,s.x));s.y=GY;return land(s,0)}
 if(a<0||a>ww){const wall=a<0?1:-1;if(wallOK(s.y,wall)){s.x=wall>0?0:ww;return land(s,wall)}s.vx*=-.4;s.g*=-.5;s.x=min(ww-1,max(1,s.x));if(s.age>60)s.y=min(GY,b);return}
 s.vy=abs(s.vy)*.4;s.y=max(1,s.y)}
function shape(x,l,k=0){if(l){for(const[c,w]of[['rgba(110,122,116,.6)',1.9],['rgba(255,255,255,.95)',.9]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(0,0);x.lineTo(0,-7);for(let i=-4;i<=4;i++){x.moveTo(0,-7);x.lineTo(sin(i*.3)*8,-7-cos(i*.3)*7)}x.stroke()}x.fillStyle='#a98f63';x.strokeStyle='#6b5632';x.lineWidth=.5;x.beginPath();x.ellipse(0,2,1.6,4,0,0,7);x.fill();x.stroke()}
 else if(k){x.fillStyle='#180d1e';x.strokeStyle='#060309';x.lineWidth=.45;x.beginPath();x.arc(0,0,2.1,0,7);x.fill();x.stroke();x.fillStyle='rgba(176,150,192,.8)';x.beginPath();x.arc(-.7,-.8,.6,0,7);x.fill()}
 else{x.fillStyle='#8a4f2a';x.strokeStyle='#4f2c14';x.lineWidth=.7;x.beginPath();x.arc(0,0,2.6,0,7);x.fill();x.stroke()}}
function drawSeed(x,s){if(s.gone)return;x.save();x.translate(s.x,s.y);x.globalAlpha=s.end=='fade'?max(0,1-s.age/3):1;if(s.stuck){if(s.dark)x.translate(0,-2);else{x.rotate(s.wall?s.wall*PI/2*.8:s.l?1.1*(s.ph>3?1:-1):0);x.translate(0,-3)}}else x.rotate(s.r||0);if(s.k!=null&&s.k<1)x.scale(s.k,s.k);if(s.q)x.scale(1+.35*s.q,1-.4*s.q);shape(x,s.l,s.dark);x.restore()}
// ---- 甩出去 ----
function flyP(p,dt){const low=p.clod?CL():0;let left=dt;while(left>1e-6){const d=min(.006,left);left-=d;p.vy+=2200*d;const m=PX*.2,a=p.x+p.vx*d;const nb=a<m||a>ww-m?nbr(a+(a<m?-m:m),p.y):-1;if(nb>=0&&(a<0||a>ww)){const o=scr[F],q=scr[nb];p.x=a+o.x0-q.x0;p.y+=o.y0-q.y0;p.sc=nb;use(nb)}else if((a<m||a>ww-m)&&nb<0){p.x=min(ww-m,max(m,p.x));p.vx=0}else p.x=a;const b=p.y+p.vy*d;if(b>=GY-low){const nd=nbr(p.x,GY+4);if(nd>=0){const o=scr[F],q=scr[nd];p.x+=o.x0-q.x0;p.y=b+o.y0-q.y0;p.sc=nd;use(nd);p.y=max(4,p.y);continue}p.y=GY-low;if(p.vy>200)Wt.hit(p.sc,p.x,min(1.8,.8+p.vy/1600));touch(p);return}if(b<0&&p.vy<0){p.vy=0;p.y=max(0,p.y);continue}p.y=b}}
function touch(p){const full=plants.filter(q=>q!==p&&q.sc===p.sc&&!doomed(q)&&!(q.w>0)&&(!q.cut||q.dec)).length+tosses.filter(t=>t.p.sc===p.sc).length+(Rite.on&&RS===p.sc?1:0)>=2;
 for(let i=0;i<(p.clod?12:0);i++)bits.push({sc:F,gy:GY,x:p.x+(rnd()-.5)*PX*.4,y:GY-3,vx:(rnd()-.5)*160,vy:-30-rnd()*90,t:0});
 if(p.clod){p.mode='sink';p.k=0;p.y0=p.y;p.jolt=1;if(full){p.wilt=1;log('这块屏幕已经有两棵了，移过来的活不成')}}
 else{const v=sign(p.vx)||(rnd()<.5?-1:1);p.dir=p.x<PX*1.3?1:ww-p.x<PX*1.3?-1:v;p.mode='lie';p.k=0;p.age=0;p.f=p.x/ww;p.wall=0;p.jolt=1;
  if(!p.dec){p.dec=1;p.die=full||rnd()*100>=S.live?1:0;if(!p.die&&p.stump&&plants.includes(p.stump)&&rnd()*100<S.rot)p.stump.mode='dead';log(p.die?(full?'已经有两棵了，断菜活不成':'断菜没活，慢慢枯掉'):'断菜要重新扎根了')}}}
const ez=k=>k*k*(3-2*k);
const rebirth=p=>{p.bites=null;p.sco=p.scg=p.sok=0;p.mat=p.blo=p.rip=p.bz=p.bzd=p.bzr=0};
function stepPlant(p,f,dt){if(p.fz)return;use(p.sc);if(p.sk)stepSnap(p,dt);use(p.sc);
 if(p.wob)p.wob=max(0,p.wob-dt/.5);if(p.jolt)p.jolt=max(0,p.jolt-dt/.35);if(p.wt>0)p.wt=max(0,p.wt-f);if(p.rv>0&&p.rv<1.01){p.rv+=dt*2;}
 if(p.L){pl=p.L;const k=EP;EP=p;plantStep(dt);EP=k;if(pl.again){pl.again=0;p.L=null;p.blo=0}pl=EP?EP.L:null}
 switch(p.mode){
 case'grow':if(press&&press.p===p){if(p.list)release(p);return}if(p.list)release(p);if(busy(p))return;
  if(p.e>0){p.fix=min(1,p.fix+f*Nt.boost(p)/(240*max(.05,p.e)));if(p.fix>=1){p.e=p.fix=0;p.h=0;rebirth(p);log('菜把叶子补齐了')}return}
  if(p.t<1){p.t=min(1,p.t+f*Nt.boost(p)*(p.re?.66:1)*Gn.fast()/S.sec);return}
  if(!p.mat){p.mat=1;p.h=0;onMature(p);return}
  if(p.h<1){p.h=min(1,p.h+f/S.hold);return}
  if(p.b<1){p.b=min(1,p.b+f/(S.bsec*Gn.bolt()));return}
  if(!p.blo){p.blo=1;onBloom(p);if(p.wt)return}
  if(p.bz>0){p.bz-=f;return}
  if(!p.rip&&p.w>=.455){p.rip=1;onRipe(p);if(p.wt)return}
  wither(p,f);if(p.w>.47)release(p);break;
 case'dead':wither(p,f);break;
 case'hand':{const j=scrAt(ptr.x,ptr.y);if(j!==p.sc){const o=scr[p.sc],q=scr[j];p.x+=o.x0-q.x0;p.y+=o.y0-q.y0;p.sc=j}use(j);const o=scr[j];let a=ptr.x-o.x0+p.gx,b=min(GY-(p.clod?CL():0),max(4,ptr.y-o.y0+p.gy));const m=PX*.2;if(solid(1,b))a=max(m,a);if(solid(-1,b))a=min(ww-m,a);const k=1-exp(-dt*22);p.x+=(a-p.x)*k;p.y+=(b-p.y)*k;break}
 case'air':flyP(p,dt);break;
 case'sink':p.k=min(1,p.k+dt/.45);p.y=p.y0+CL()*ez(p.k);if(p.k>=1){p.clod=0;setGround(p,p.x);p.sd=p.x<290?1:p.x>ww-290?-1:p.sd;if(p.wall)snapF(p);p.mode=p.wilt?'dead':'grow'}break;
 case'lie':{p.k=min(1,p.k+dt/.9);const u=p.k,e=u<.6?(u/.6)**2:1-.10*sin((u-.6)/.4*PI)*(1-(u-.6)/.4*.3);p.tilt=p.dir*1.35*e;if(u<1)break;p.age+=f;
   if(p.die){if(!p.dry1)p.ns=1;wither(p,f)}else{p.lt=(p.lt||0)+dt;p.roots=min(1,max(p.roots,min(p.age/25,p.lt/2.5)));if(p.roots>=1){p.mode='rise';p.k=0}}break}
 case'rise':p.k=min(1,p.k+dt/2.6);p.tilt=p.dir*1.35*(1-ez(p.k));if(p.k>=1){p.tilt=0;p.roots=0;p.cut=0;setGround(p,p.f*ww);p.sd=p.f*ww<290?1:p.f*ww>ww-290?-1:1;if(p.wall)snapF(p);p.mode='grow';log('断菜长出新根，站起来了')}break}}
const HAND={hand:1,air:1,sink:1};
function step(dt,f){for(const p of plants.slice())if(!HAND[p.mode])stepPlant(p,f,dt);for(const s of seeds)stepSeed(s,dt);rule(f);stepTops(dt,f);
 for(const s of seeds)if(s.end=='grow'&&s.age>.6&&!s.dead){use(s.sc);const p=mk({kind:rnd()<.5?'cabbage':'lettuce'});if(s.wall)Object.assign(p,{wall:s.wall,f:s.y/GY});else setGround(p,s.x);plants.push(p);s.dead=1}
 seeds=seeds.filter(s=>!s.dead&&!(s.gone&&s!==Peck.aim)&&!(s.end=='fade'&&s.age>3));
 plants=plants.filter(p=>{const k=p.w<1||(!doomed(p)&&!(p.list&&p.rel>=p.list.length));if(!k&&sn.goal===p)sn.goal=null;return k||EP===p});
 for(const s of tosses){s.k+=dt/s.d;if(s.k>=1)plants.push(s.p)}tosses=tosses.filter(s=>s.k<1);
 for(const b of bits){b.t+=dt;b.vy+=700*dt;b.x+=b.vx*dt;b.y+=b.vy*dt}bits=bits.filter(b=>b.t<.9&&b.y<b.gy+2)}
// 手里和空中的用真实时间
function real(dt){for(const p of plants.slice())if(HAND[p.mode])stepPlant(p,dt,dt)}
// ---- 画 ----
function opt(p){const cn=isCorner(p),R=(v,k)=>Math.round(v*k)/k,o={t:R(p.t,1500),b:R(p.b,750),w:R(p.w,750),wall:p.wall,floor:cn?1:0,re:p.re,cut:p.cut,clod:p.clod?1:0,tilt:R(p.tilt,60),roots:R(p.roots,20),ns:p.ns||p.mode=='dead'?1:0,cL:9,cR:9,boltH:S.boltH,kind:p.kind,seed:p.seed,px:PX,open:R(S.open*(p.op1??1)*Nt.foldO(),50),frill:S.frill,e:R(p.e,2000),fix:R(p.fix,500),side:p.side||1,rel:R(max(p.rv,0),100)};
 if(p.fa)o.fallen=R(p.fa,9);if(p.bites&&p.kind=='cabbage'&&!(p.w>.3))o.bites=p.bites;if(p.sco>.02){o.sco=R(p.sco,8);o.scg=p.sok?0:p.scg}
 if(!p.wall&&!p.tilt){const[a]=pos(p),l=a/PX,r=(ww-a)/PX;if(l<1&&solid(1,GY-6))o.cL=R(l,40);if(r<1&&solid(-1,GY-6))o.cR=R(r,40)}
 if(sn.goal===p&&sn.st=='eat'&&sn.mo){o.mouth={x:+sn.mo.x.toFixed(1),y:+sn.mo.y.toFixed(1)};if(sn.lay)o.bk=1}{const u=Nt.sunOf(p);if(u)o.sun=u}
 {const V=Fg.Veg;if(Frog1.onVeg(p)){let q=null;for(const k in V.F){const v=R(V.F[k].f,70);if(v)(q=q||{})[k]=v}if(q)o.flex=q}}
 if(p.sk)o.brk={a:p.sk.hang?R(p.sk.a,60):0,dry:1,up:p.sk.hang?1:0,low:1,bx:0};if(p.lost&&!(p.w>.1))o.lost=p.lost;
 if(press&&press.p===p&&press.dry){const e0=min(1,max(0,(performance.now()-press.t-200)/(HOLD-200))),e=e0**1.35,j=e0>.55?.014*sin(performance.now()*.047)*(e0-.55):0;if(press.dry=='R')o.bx=R(press.dir*(.62*e+j*2),200);else if(!p.wall||cn)o.tilt=R(press.dir*(.36*e+j),300)}
 const l=p.L;if(l){o.rel=max(o.rel,l.rel);if(l.ripe){o.lay={a:l.la,sq:l.sq,fr:l.fr}}else o.bx=l.bx;if(l.broke)o.brk={a:l.a*l.dir,dry:l.dry,up:l.fade,low:1,bx:0};if(l.st=='re'){o.sb=l.sb;o.stub=1-ease(l.sb/.35)}}return o}
function tipsTo(p,t){if(p.L&&t&&t.top){const[a,b]=pos(p);p.L.tip=[a+t.top.x,b+t.top.y];p.L.stk=t.at.map(v=>[a+v[0],b+v[1]]);p.L.tips=t}if(sn.goal===p&&t){sn.E=t.eat||null;sn.nL=t.n||sn.nL}}
const probe=p=>{use(p.sc);const t=Cabbage.drawPlant(tmp,opt(p));tipsTo(p,t);return t};
function sprite(x,p,q){use(p.sc);const P=PX,[a,b]=pos(p),fr=FREE[p.mode],cn=isCorner(p),o=opt(p),key=JSON.stringify(o)+q;
 const tall=P*(o.b?S.boltH+.5:1.5),wide=o.tilt||o.lay||o.brk||o.bx,w=wide?2*max(tall,P*1.6)*1.15:P*4,up=tall+(p.wall?P*.3:0),dn=p.clod?P*.4:p.wall&&!cn?P*(o.lay?2.4:.7):p.cut?4:0;
 if(p.key!==key||!p.c){p.key=key;const c=p.c||(p.c=document.createElement('canvas')),g=c.getContext('2d',{willReadFrequently:true});c.width=w*q;c.height=(up+dn)*q;g.scale(q,q);g.translate(w/2,up);if(p.wall){g.beginPath();g.rect(p.wall>0?0:-w,-up,w,up+dn);g.clip()}tipsTo(p,Cabbage.drawPlant(g,o))}
 p.dr={x:a-w/2,y:b-up,w,h:up+dn,q};
 let sx=1,sy=1,ox=0,oy=0,rt=0;if(press&&press.p===p&&!press.dry){const e=min(1,(performance.now()-press.t)/2000)*(press.ok?1:.15);if(p.wall&&!cn){sx=1+.13*e;rt=p.wall*.05*e}else sy=1+.17*e,sx=1-.05*e;ox=sin(performance.now()*.06)*2.4*e*e;oy=-3*e}
 if(p.wob){const v=sin((1-p.wob)*20)*p.wob;p.wall&&!cn?rt+=v*.04:(sy*=1+v*.05,rt+=v*.03)}if(p.jolt){const v=sin((1-p.jolt)*PI)*p.jolt;sy*=1-v*.12;sx*=1+v*.06}
 x.save();x.translate(a+ox,b+oy);x.rotate(rt);x.scale(sx,sy);x.globalAlpha=(1-max(0,p.w-.88)/.12);x.drawImage(p.c,-w/2,-up,w,up+dn);x.restore();}
// 给画面窗口的数据：坐标都换成全局的
function data(p){use(p.sc);const[a,b]=pos(p),o=opt(p),cn=isCorner(p),S0=scr[p.sc];let sx=1,sy=1,ox=0,oy=0,rt=0;
 if(press&&press.p===p&&!press.dry){const e=min(1,(performance.now()-press.t)/2000)*(press.ok?1:.15);if(p.wall&&!cn){sx=1+.13*e;rt=p.wall*.05*e}else sy=1+.17*e,sx=1-.05*e;ox=sin(performance.now()*.06)*2.4*e*e;oy=-3*e}
 if(p.wob){const v=sin((1-p.wob)*20)*p.wob;p.wall&&!cn?rt+=v*.04:(sy*=1+v*.05,rt+=v*.03)}if(p.jolt){const v=sin((1-p.jolt)*PI)*p.jolt;sy*=1-v*.12;sx*=1+v*.06}if(p.wsq){sx*=1-.045*p.wsq;sy*=1+.06*p.wsq}
 if(Frog1.onVeg(p))rt+=Fg.Veg.a/57.3;const cd=p.scg>=1&&p.sco>.5?ez((p.sco-.5)*2):0;if(cd){sy*=1-.5*cd;sx*=1+.04*cd}return{id:p.id,sn:p.sn||0,from:p.from||0,o,cn,x:a+S0.x0,y:b+S0.y0,gy:GY+S0.y0,l:S0.x0,r:S0.x1,fr:FREE[p.mode]?1:0,sx,sy,ox,oy,rt,al:(1-max(0,p.w-.88)/.12)*(p.sfd?1-p.sfd:1)}}
return{clearTops(){tops=[]},X0:p=>p.wall?(p.wall>0?0:scr[p.sc].w):FREE[p.mode]?p.x:p.f*scr[p.sc].w,topple,snapTop,dryP,canSnap,get tops(){return tops},HOLD,data,get bits(){return bits},solid,S,PX,mk,pos,isCorner,setGround,doomed,done,alive,busy,sow,hit,canPull,why,pull,drop,step,real,opt,probe,shape,tmp,rebirth,flyP,
 get press(){return press},set press(v){press=v},get held(){return held},set held(v){held=v},get trail(){return trail},ptr,get wait(){return wait},get tosses(){return tosses},reset(){tops=[];tosses=[];bits=[];wait=0;press=held=null}}})();
