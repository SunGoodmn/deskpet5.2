// 水珠在乌鸦身上滚：几条顺着羽毛走的路，跟着身子、头、尾巴一起动。坐标是乌鸦本体的，单位和画法一致
const Bd=(()=>{const {sin,cos,PI,min,max,abs,hypot,cbrt}=Math,cl=v=>max(0,min(1,v)),rnd=(a=0,b=1)=>a+Math.random()*(b-a),DEG=180/PI,S=.5;
const B={op:.54,lens:.8,hi:.4,size:.85,trail:.6,num:1.7,grow:.8,spd:1,stick:1.2,spl:.7,sa:.55};
// h 头上（相对头心），b 身上，t 尾巴（0 根 1 尖）。hd：头缩进背里时不能用
const LN=[{p:[['h',-2,-21],['h',-15,-15],['h',-21,-2],['b',4,-91],['b',-16,-87],['b',-35,-74],['b',-47,-57],['t',.12,-3],['t',.55,-4],['t',1,-1]],hd:3,w:3},
 {p:[['b',14,-93],['b',-10,-84],['b',-29,-66],['b',-41,-48],['t',.2,1],['t',.7,2],['t',1,3]],w:2.6},
 {p:[['b',22,-87],['b',2,-75],['b',-18,-58],['b',-34,-42],['b',-43,-31]],w:2.4},
 {p:[['b',27,-79],['b',11,-62],['b',-7,-47],['b',-23,-34],['b',-30,-24]],w:2},
 {p:[['h',10,15],['b',41,-76],['b',45,-61],['b',38,-43],['b',22,-27],['b',14,-18]],hd:1,w:1.4},
 {p:[['h',3,-21],['h',18,-15],['h',34,-5],['h',52,5],['h',63,14]],hd:9,w:1.5}],WS=LN.reduce((a,l)=>a+l.w,0);
let bd=[],fall=[],T=0;
function frame(s){const bx=s.bx||0,by=s.by||0,A=(s.th||0)/DEG,c=cos(A),n=sin(A),pv=s.hip?[5,-36]:[20,-84],TB=(x,y)=>{x-=pv[0];y-=pv[1];return[pv[0]+bx+x*c-y*n,pv[1]+by+x*n+y*c]},hu=s.R!=null?-s.R:(s.hu||0),na=-hu*.45/DEG,hc=s.hc||[18+18*cos(na)+26*sin(na),-84+18*sin(na)-26*cos(na)],rh=-hu/DEG,tr=TB(-34,-41),ta=(155+(s.th||0)-(s.tt||0)+(s.tail||0))/DEG,o=s.p,W=(x,y)=>o?[o[0]+S*s.sx*(x-6.5),o[1]+S*(y-s.gl)]:[s.x+S*s.sx*(x+2),s.y+S*(y+92)];
 const pt=(q,f)=>{if(q[0]=='h')return W(hc[0]+q[1]*cos(rh)-(q[2]+f)*sin(rh),hc[1]+q[1]*sin(rh)+(q[2]+f)*cos(rh));if(q[0]=='b'){const p=TB(q[1],q[2]+f);return W(p[0],p[1])}const L=76*q[1],v=q[2]+f*.7;return W(tr[0]+cos(ta)*L+sin(ta)*v,tr[1]+sin(ta)*L-cos(ta)*v)};
 return{at(l,q,f){const P=LN[l].p,i=min(P.length-2,Math.floor(q)),u=q-i,a=pt(P[i],f),b=pt(P[i+1],f);return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]},len:l=>LN[l].p.length-1,q0:l=>(s.un||abs(s.ps||0)>55)?LN[l].hd||0:0,fly:(s.F??1)<.72||!!s.off,s}}
// s 乌鸦这一帧，on 雨势，gy 地面，wet 湿了多少
function step(d,s,on,wet){T+=d;Rain.K.sa=B.sa;if(!s){for(const b of bd)if(b.p)fall.push({x:b.p[0],y:b.p[1],v:0,u:0,r:b.r});bd=[]}else{const F=frame(s),K=Rain.K;
  if(F.fly){for(const b of bd)if(b.p)fall.push({x:b.p[0],y:b.p[1],v:rnd(-40,40),u:-s.sx*rnd(10,70),r:b.r});bd=[]}
  else{let n=on*(.35+K.dens*.65)*d*95;while(n>0){if(Math.random()<n){let r=Math.random()*WS,l=0;while((r-=LN[l].w)>0)l++;const q0=F.q0(l),N=F.len(l);if(q0<N-1){const q=q0+rnd(0,min(1.6,(N-q0)*.5)),f=rnd(-3,3),p=F.at(l,q,f);if(Math.random()<B.spl)Rain.spit(p[0],H-p[1]+1,Math.random()<.35?2:1,.55,0,1,H-p[1]-5);if(Math.random()<.17*B.num*(1-.6*wet)&&bd.length<(5+10*K.size)*B.num*(1-.5*wet))bd.push({l,q,f,r:rnd(.75,1.2),m:Math.random()<.3?rnd(.9,1.25):rnd(1.5,2.2),v:0,w:rnd(.1,1),t:[],id:Math.random()})}}n--}
   for(const b of bd){b.r=min(max(b.m,b.r),b.r+on*.42*d*B.grow);const N=F.len(b.l),q0=F.q0(b.l);if(b.q<q0){b.x=1;continue}const p=F.at(b.l,b.q,b.f),e=F.at(b.l,min(N-.001,b.q+.15),b.f),L=hypot(e[0]-p[0],e[1]-p[1])/.15||1,dn=(e[1]-p[1])/.15/L;b.p=p;
    if((b.w-=d*(on>.02?(b.r>1.35?1.8:1):b.r>1.7?.4:b.r>1.3?.15:0))<0){b.v=max(5,min(36,b.v+(4+34*dn)*d*b.r));b.q+=b.v*d*B.spd/L;if(Math.random()<d*1.7*B.stick&&b.v>7){b.w=on>.02?rnd(.08,.5)*B.stick:rnd(.3,.9);b.v=0}}
    if(b.q>=N-.01){b.x=1;fall.push({x:p[0],y:p[1],v:0,u:0,r:b.r})}
    b.t.push([b.q,T]);while(b.t.length&&T-b.t[0][1]>.45)b.t.shift();
    for(const c of bd)if(c!==b&&c.p&&!c.x&&hypot(c.p[0]-p[0],c.p[1]-p[1])<(b.r+c.r)*.55){b.r=min(2.4,cbrt(b.r**3+c.r**3));c.x=1;b.w=0}}
   bd=bd.filter(b=>!b.x);b0=F}}
 for(const f of fall){f.v+=620*d;f.y+=f.v*d;f.x+=f.u*d;const g=Rain.deep(f.x);if(H-f.y<=g){f.k=1;Rain.hit(f.x,0);if(g>.7)Rain.ring(f.x,0)}}fall=fall.filter(f=>!f.k)}
let b0=null,H=400;
// 抖水的时候全甩出去
const fling=()=>{for(const b of bd)if(b.p)fall.push({x:b.p[0],y:b.p[1],v:rnd(-160,-30),u:rnd(-150,150),r:b.r});bd=[]};
function drop(g,a,b,r0,st){const r=r0*B.size,rx=r*(1-.12*st),ry=r*(1+.32*st);g.beginPath();g.ellipse(a,b,rx,ry,0,0,7);g.fillStyle=`rgba(205,230,242,${B.op})`;g.fill();const q=g.createLinearGradient(0,b-ry,0,b+ry);q.addColorStop(0,`rgba(14,18,34,${.5*B.lens})`);q.addColorStop(.45,`rgba(14,18,34,${.08*B.lens})`);q.addColorStop(.6,'rgba(226,238,255,0)');q.addColorStop(1,`rgba(226,238,255,${.8*B.lens})`);g.fillStyle=q;g.fill();g.fillStyle=`rgba(255,255,255,${B.hi})`;g.beginPath();g.ellipse(a-rx*.34,b-ry*.42,rx*.2,ry*.16,-.5,0,7);g.fill()}
function draw(g,s){if(s){const F=frame(s);if(!F.fly)for(const b of bd){if(!b.p||b.q<F.q0(b.l))continue;const p=F.at(b.l,min(b.q,F.len(b.l)-.01),b.f);if(b.v>4&&b.t.length>2){g.strokeStyle=`rgba(225,241,248,${B.trail*.5})`;g.lineWidth=b.r*.8*B.size;g.lineCap='round';g.beginPath();b.t.forEach((t,i)=>{const z=F.at(b.l,min(t[0],F.len(b.l)-.01),b.f);i?g.lineTo(z[0],z[1]):g.moveTo(z[0],z[1])});g.stroke()}drop(g,p[0],p[1],b.r,min(1,b.v/24))}}for(const f of fall)drop(g,f.x,f.y,f.r*.85,1)}
return{B,step,draw,fling,reset(){bd=[];fall=[]},set H(v){H=v},get n(){return bd.length},LN,frame}})();
