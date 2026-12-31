// ================== 枫叶被风吹（秋）：风不画，全看叶子怎么走 ==================
// 天上：一块薄片，迎风那面阻力大、侧着阻力小，歪了就往一边滑，滑快了又被掀起来——所以会一荡一荡、有时翻跟头。
// 地上：风够大就翻着滚，竖起来那一下最吃风；风一小就塌平。挂住：枯菜的外沿、蜗牛壳。
const Fall=(()=>{const{sin,cos,PI,abs,min,max,hypot,round,sign,exp}=Math,cl=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,u)=>a+(b-a)*u,ez=u=>{u=cl(u);return u*u*(3-2*u)},rnd=(a=0,b=1)=>a+Math.random()*(b-a);
const K={size:6.5,max:15,wind:1,lie:[70,150],hang:[30,80]},KS=['jz','jz','yb','tf','fx'],CS=['red','red','org','org','yel','half'];let W=0,H=0,L=[],uid=1,env={wind:()=>0,top:()=>0,deep:()=>0,rain:()=>0,obs:[]};
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hm=(a,b,u)=>'#'+hx(a).map((v,i)=>round(mix(v,hx(b)[i],u)).toString(16).padStart(2,'0')).join('');
function add(x,y,o={}){const R=K.size*5/1.75*rnd(.82,1.18),l={id:uid++,k:KS[Math.random()*KS.length|0],c:CS[Math.random()*CS.length|0],s:R/(K.size*5/1.75),x,y,vx:0,vy:0,th:rnd(0,6.28),om:rnd(-3,3),ph:rnd(.45,.9),p1:rnd(0,9),rz:rnd(0,6.28),rv:rnd(-.8,.8),cu:rnd(.15,.4),st:'fly',t:0,age:0,al:1,wet:0,ly:Math.random()<.35?0:1,sk:rnd(),life:rnd(...K.lie),seen:new Set,...o};L.push(l);return l}
const Rof=l=>K.size*5/1.75*l.s,flat=l=>round(l.th/PI)*PI;
// 从上风那头进来几片
function gust(n,dir){for(let i=0;i<n;i++)Q.push({t:rnd(.1,2.6),d:dir})}let Q=[];
const room=()=>{const A=L.filter(l=>!l.out);if(A.length>=K.max){const o=A.filter(l=>l.st=='lie').sort((a,b)=>b.age-a.age)[0];if(o)o.out=1}};
function step(d,t,pace=1){for(const q of Q)if((q.t-=d)<0){room();if(L.length<K.max+4)add(q.d>0?-22:W+22,H-rnd(14,min(150,H*.42)),{vx:q.d*rnd(150,240),vy:rnd(-30,30),om:q.d*rnd(2,9)})}Q=Q.filter(q=>q.t>=0);
 const n=max(1,Math.ceil(d/.009));for(const l of L){for(let i=0;i<n;i++)one(l,d/n,t);l.age+=d*pace;l.rot=cl(l.age/260);if(l.st=='lie'&&l.age>l.life)l.out=1;if(l.out&&l.st!='drag')l.al-=d/2.5;if(l.x<-50||l.x>W+50)l.al=0}L=L.filter(l=>l.al>0)}
function one(l,d,t){const R=Rof(l),w=env.wind(l.x,t)*K.wind,U=w*430;l.t+=d;l.wet=cl(l.wet+(env.rain(l.x)>.05?d*.5:-d/40));if(l.st=='drag'||l.st=='held')return;
 const g0=max(env.top(l.x)*.42,env.deep(l.x));
 if(l.st=='hang'){const o=l.at;if(o.gone&&o.gone()){loose(l,0);return}const p=o.pos(l),s=sin(t*6.3+l.p1)*abs(w)*1.3+w*.9;l.x+=(p[0]-l.x)*min(1,d*14);l.y+=(p[1]-l.y)*min(1,d*14);l.om+=((l.a0+s*.8-l.th)*60-l.om*6)*d;l.th+=l.om*d;l.ph+=(l.p0+.18*sin(t*4+l.p1)*abs(w)*2-l.ph)*min(1,d*5);if((l.hold-=d)<0){if(abs(w)>.2&&Math.random()<d*2)loose(l,U)}if(abs(w)>.5&&Math.random()<d*.7)loose(l,U);if(l.hold<-25)l.out=1;return}
 const lo=abs(sin(l.th))*R*.82+1.2,ht=H-l.y;
 if(l.st=='fly'){// 薄片：n 法向、s 顺着叶面。气流里带旋涡：一边往前一边打圈，叶子就画出一道道弧
  const gust=1+.35*sin(t*3.1+l.p1)+.2*sin(t*7.7+l.p1*2),pw=t*(2.2+.9*l.sk)+l.p1+l.x*.006,au=abs(U),ax=U*gust+au*.42*cos(pw)-l.vx,ay=-au*(.2+.1*l.sk)+au*.46*sin(pw)-l.vy,c=cos(l.th),s=sin(l.th),vn=-ax*s+ay*c,vt=ax*c+ay*s,kn=4.6+l.wet*-1.6,kt=.75;l.vx+=(-s*vn*kn+c*vt*kt)*d;l.vy+=(265+c*vn*kn+s*vt*kt)*d;const sp=hypot(ax,ay);
  l.om+=(-vn*vt*.0026*sign(1)-l.om*1.5+sin(t*2.7+l.p1*3)*(2+sp*.03))*d;l.om=cl(l.om,-15,15);l.th+=l.om*d;l.x+=l.vx*d;l.y+=l.vy*d;l.rz+=l.rv*d*(.5+sp*.008);l.ph+=(.7+.45*sin(t*1.3+l.p1*5)-l.ph)*min(1,d*2);catchOn(l,R);
  if(H-l.y<lo+g0&&l.vy>-20){l.y=H-lo-g0;l.st='roll';l.t=0;l.vy=0;l.vx*=.8}return}
 // 贴地
 const thr=(.13+.12*l.sk)*(1+1.3*l.wet)*(env.deep(l.x)>1?.6:1),up=abs(sin(l.th)),go=abs(w)>thr;
 if(go){if(l.st=='lie'){l.st='roll';l.t=0}const tv=U*(.42+.5*up);l.vx+=(tv-l.vx)*min(1,d*(1.4+3.4*up));const wv=l.vx/(R*.78);l.om+=(wv-l.om)*min(1,d*(3+4*up));if(!l.wet&&up>.8&&abs(l.vx)>85&&Math.random()<d*2.2){l.st='fly';l.t=0;l.vy=-rnd(60,165)*min(1.3,abs(w)*1.7);l.y-=1;return}}
 else{l.vx*=exp(-d*(env.deep(l.x)>1?1.2:5.5));const f=flat(l);l.om+=((f-l.th)*46-l.om*6.5)*d;if(l.st=='roll'&&abs(l.vx)<3&&abs(l.th-f)<.06){l.st='lie';l.t=0}}
 // 小风里只掀一下边
 if(l.st=='lie')l.om+=w*sin(t*9+l.p1)*22*d*(1-l.wet);
 l.th+=l.om*d;l.x+=l.vx*d;l.rz+=l.vx*.002*d;const deep=env.deep(l.x),q=abs(sin(l.th))*R*.82+1.2+g0+(deep>1?.7*sin(t*1.8+l.p1):0);l.y+=(H-q-l.y)*min(1,d*(l.st=='lie'?7:22));l.ph+=((l.st=='lie'?.3+.12*l.sk:.62)-l.ph)*min(1,d*3.5);catchOn(l,R)}
function loose(l,U){l.st='fly';l.t=0;l.vx=U*.3;l.vy=-20;l.at=null;l.ly=1;l.age=max(l.age,l.life*.3)}
// 碰到枯菜、蜗牛壳：每样东西只试一次，没挂住就过去
function catchOn(l,R){for(const o of env.obs){if(l.seen.has(o.id))continue;const dx=l.x-o.x;if(abs(dx)>o.w)continue;const s=l.vx>=0?-1:1;if(dx*s>o.w*.98)continue;const h=o.top(dx);if(H-l.y>h+4||h<6)continue;l.seen.add(o.id);if(Math.random()>o.p||L.filter(q=>q.at&&q.at.id==o.id).length>=(o.max||3))continue;l.st='hang';l.t=0;l.ly=1;l.hold=rnd(...K.hang);const u=dx,hh=max(5,min(h-1,H-l.y+2)),sl=(o.top(dx+3)-o.top(dx-3))/6;l.at={id:o.id,gone:o.gone,pos:()=>[o.x+u,H-hh]};l.a0=flat(l)-Math.atan(cl(sl,-2,2))*.8+rnd(-.2,.2);l.p0=rnd(.55,.95);l.om*=.3;return}}
function draw(g,l,o={}){const R=Rof(l),ct=cos(l.th),st=sin(l.th),cp=cos(l.ph),sp=sin(l.ph),q=round(l.rot*8)/8,B=Mp.COL[l.c],D=Mp.COL.dry,c=q?(l.pq===q?l.pc:(l.pq=q,l.pc=B.map((v,i)=>hm(v,D[i],q*.8)))):l.c;g.save();g.globalAlpha*=cl(l.al);g.translate(l.x,l.y);
 // 叶面 (X, Y, 法向 Z) → 侧面歪 th → 从斜上方看下去 ph
 Mp.draw(g,{k:l.k,c,R,rz:l.rz,curl:l.cu+.45*l.rot,id:l.id,m:(X,Y,Z)=>{const x=X*ct-Z*st,y=X*st+Z*ct;return[x,-y*cp+Y*sp,y*sp+Y*cp]}});g.restore()}
return{K,add,gust,step,draw,Rof,init(w,h){const dy=h-H;W=w;H=h;for(const l of L)l.y+=dy},set env(e){env=e},get env(){return env},get L(){return L},clear(){L=[];Q=[]},kick(x,r,v){for(const l of L)if(abs(l.x-x)<r&&(l.st=='lie'||l.st=='roll'||l.st=='hang')){l.st='fly';l.at=null;l.vx=v*rnd(.5,1);l.vy=-rnd(40,90);l.om=sign(v)*rnd(4,9);l.y-=2}}}})();
if(typeof module!='undefined')module.exports=Fall;
