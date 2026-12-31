// ================== 小树蛙 ==================
// 蜗牛和蜜蜂接给青蛙用：坐标都是青蛙那块屏幕里的，地面 y=0
const Stg=(()=>{const ez=u=>{u=cl(u);return u*u*(3-2*u)};
const Sn={d:0,dv:0,get on(){return sn.st!='gone'?1:0},set on(v){},get x(){return sn.x},get fl(){return sn.fl||1},get e(){return sn.e},get st(){return'crawl'},put(){},go(st){if(st=='hide'){sn.ride=1;if(sn.br&&straight()){take();to('sunIn',{ride:1})}}else sn.ride=0},step(d){this.dv+=(-this.d*420-this.dv*15)*d;this.d+=this.dv*d},
 C(){const q=ez(sn.e),K=sn.k;return[sn.x-(sn.fl||1)*9*q*K,mix(-31,-42.4,q)*K+this.d*.5]},frame(a){const c=this.C(),r=31*sn.k-.9,b=a/180*PI;return{x:c[0]+sin(b)*r,y:c[1]-Math.cos(b)*r,th:a}},svg:()=>''};
let BS=[];const Hv={get list(){return BS},clear(){BS=[]},step(d){for(const b of BS)if(b.gone)b.al-=d*3;BS=BS.filter(b=>b.al>0)},under:()=>'',
 // 真蜜蜂的替身：没被粘住之前跟着真的走，粘住那一刻真的就没了
 real(rb){return{h:0,T:rb.T,s:rb.s,f:rb.f,al:1,z:1,_x:0,_y:0,get x(){return this.h?this._x:(this._x=rb.x-OX)},set x(v){this._x=v},get y(){return this.h?this._y:(this._y=rb.y-OY-GY)},set y(v){this._y=v},get m(){return this.h?'held':'fly'},set m(v){this.x;this.y;this.h=1;if(rb.dead||rb.al<=.02)this.al=0;rb.dead=1;BS.push(this)}}},
 over(){return BS.map(b=>`<use href="#bee_f0" transform="translate(${n(b.x)} ${n(b.y)}) scale(${n(b.f*.56*b.z)} ${n(.56*b.z)})" opacity="${n(cl(b.al))}"/>`).join('')}};
return{Sn,Hv}})();
// 小树蛙的动作。姿势单位=青蛙自己的单位（身长 89），K 换算成桌面单位；50 桌面单位=1 厘米
const Fg=(()=>{const{sin,cos,PI,hypot,min,max,abs}=Math,cl=(u,a=0,b=1)=>min(b,max(a,u)),ez=u=>{u=cl(u);return u*u*(3-2*u)},ss=(a,b,u)=>ez((u-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u,m2=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)],rnd=(a,b)=>a+Math.random()*(b-a),DG=180/PI,rot=(p,a)=>[p[0]*cos(a/DG)-p[1]*sin(a/DG),p[0]*sin(a/DG)+p[1]*cos(a/DG)],bell=u=>u<=0||u>=1?0:sin(u*PI);
const D={len:.6,far:1.6,high:45,sac:1,rate:4,notes:8,tong:1.6,fail:60};
let ck=false,HH=400,W=800,X=400,Y=0,TH=0,SF='f',PER=null,fl=1,K=.337,t=0,job=null,Q=[],o={},bk=9,nx=3,lk=[0,0],lt=[0,0],ln=1,fat=0,msg='',wm=null,sq=0,idle=0,mode='auto',home=1;
const base=()=>Frog.rest(),fw=(f,p)=>{const c=cos(f.th/DG),s=sin(f.th/DG),a=p[0]*K*f.fl,b=p[1]*K;return[f.x+c*a-s*b,f.y+s*a+c*b]},fi=(f,p)=>{const c=cos(f.th/DG),s=sin(f.th/DG),a=p[0]-f.x,b=p[1]-f.y;return[(c*a+s*b)/K/f.fl,(-s*a+c*b)/K]},here=()=>({x:X,y:Y,th:TH,fl}),w2=p=>fw(here(),p),adv=u=>{if(SF=='leaf'&&PER){PER.u=max(8,min(Veg.len()-5,PER.u+u*K*fl));Veg.load(PER.u);return}X+=cos(TH/DG)*u*K*fl;Y+=sin(TH/DG)*u*K*fl};
// 菜：侧面连成一条路，从左往右（fl=1 就是顺着走）。点 = [x,y,弧长,画在第几片前面,哪片叶子(rank,没有是0),离叶柄多远 0-1]
// F 每片叶子各自弯多少（带回弹），a 整棵点头
const Veg={x:0,a:0,v:0,w:0,F:{},P:null,cz:0,geo:null,step(d){const n=Math.ceil(d/.008);for(let i=0;i<n;i++){const e=d/n;this.v+=(-(this.a-this.w)*160-this.v*7)*e;this.a+=this.v*e;for(const k in this.F){const q=this.F[k];q.v+=(-(q.f-q.w)*330-q.v*5.2)*e;q.f+=q.v*e}}this.P=null},
 path(){if(!this.P)this.P=this.geo(this.F);return this.P},len(){const p=this.path();return p[p.length-1][2]},m(k){this.path();return this.P.m[k]},
 idx(u){const p=this.path();let i=1;while(i<p.length-1&&p[i][2]<u)i++;return i},
 at(u){const p=this.path();u=max(0,min(p[p.length-1][2],u));const i=this.idx(u),a=p[i-1],b=p[i],k=(u-a[2])/((b[2]-a[2])||1);return[mix(a[0],b[0],k),mix(a[1],b[1],k)]},
 frame(t){const h=9*K/.337,A=this.at(t.u-h),B=this.at(t.u+h),M=this.at(t.u),dx=B[0]-A[0],dy=B[1]-A[1],l=hypot(dx,dy)||1,nx=dy/l,ny=-dx/l,mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,up=max(0,(M[0]-mx)*nx+(M[1]-my)*ny),x=mx+nx*(up*.8-.7),y=my+ny*(up*.8-.7),a=this.a/DG;return{x:this.x+x*cos(a)-y*sin(a),y:x*sin(a)+y*cos(a),th:Math.atan2(dy,dx)*DG+this.a}},
 load(u){const p=this.path()[this.idx(u)];this.cz=p[3];for(const k in this.F)this.F[k].w=0;const q=this.F[p[4]];if(q)q.w=.04+.14*Math.pow(cl(p[5]),1.6);this.w=cl(p[0]/60,-1,1)*.55},off(){for(const k in this.F)this.F[k].w=0;this.w=0},
 hit(v,u){const p=this.path()[this.idx(u)],q=this.F[p[4]];if(q)q.v+=v*(.35+.65*cl(p[5]));else this.v+=v*2*(p[0]>0?1:-1);this.v+=v*3*(p[0]>0?1:-1)}};
const{Sn,Hv}=Stg;Veg.pick=()=>null;const FR=t=>({...(t.leaf!=null?Veg.frame(t.leaf):t.shell!=null?Sn.frame(t.shell):t),fl});
// 壳太圆，没站稳：往后出溜，屁股着地
function slide(){let F=null;const A=1.05,B=.27,C=.45;return{name:'leap',dur:A+B+C,f(t){const q=base();if(t<A){const u=t/A;PER.a=-fl*82*Math.pow(u,2.3);msg=u<.4?'愣住不动':'就这么滑下去了';o.lk=[0,.9];o.still=1;return q}t-=A;
 if(!F){F=here();SF='f';PER=null}if(t<B){const u=t/B;msg='啪嗒';X=F.x-fl*15*u;Y=F.y*(1-u*u);TH=F.th*(1-ez(u));q.rot=-14*u;q.ball=[-14,-3.4-3*bell(u)];Frog.plant(q);o.bl=.6;return q}t-=B;X=F.x-fl*15;Y=0;TH=0;const u=t/C;msg='一屁股坐在地上';q.y=6*cos(u*PI*1.5)*(1-u);q.rot=-14*(1-ez(u*1.6));o.bl=bell(cl(u*1.4));return Frog.plant(q)}}}
// 盯着蜂；飞进够得着的地方就算
const bv=b=>{const p=fi(here(),[b.x,b.y]),m=Frog.mouth(1);return[p[0]-m[0],p[1]-m[1]]},lurk=(b,mx=9)=>{const w={name:'sit',dur:mx,f(t){msg='蹲着不动，眼睛跟着蜜蜂';const v=bv(b),l=hypot(v[0],v[1])||1;o.lk=[1.3*v[0]/l,1.1*v[1]/l];const q=base(),k=cl((150-l)/60)*ss(0,.4,t);q.rot=cl(Math.atan2(v[1],max(20,v[0]))*DG*.3,-12,6)*k;q.y=1.5*k;if(t>.8&&l*K<44&&v[0]>25)w.dur=t;return Frog.plant(q)}};return w};
// 吃蜂：弹舌头，连蜂带舌头收回来，嘴一闭，咽
function snap(b,done){let h0=null,ra=0,held=0;const A=.16,B=.065,C=.04,E=.085,H=.45,S=.62;return{name:'gobble',dur:A+B+C+E+H+S,f(t){o.still=1;const v=bv(b);if(t<A){const u=ez(t/A);msg='瞄准';ra=cl(Math.atan2(v[1],v[0])*DG*.55,-30,12);o.lk=[1.3*cos(ra/DG),1.2*sin(ra/DG)];return PL(-3*u,3*u,ra*.4*u)}t-=A;let q;
 if(t<B){const u=t/B;msg='舌头弹出去';q=PL(mix(-3,10,u),mix(3,-1,u),mix(ra*.4,ra,u));o.op=min(1,u*2.4);o.tip=m2(mouthW(q),[b.x,b.y],ez(u));return q}t-=B;
 if(!held){held=1;b.m='held';b.vx=b.vy=0;h0=[b.x,b.y]}
 if(t<C){msg='粘住';o.op=1;o.tip=h0;return PL(10,-1,ra)}t-=C;
 if(t<E){const u=t/E;msg='收回来';q=PL(mix(10,2,u),mix(-1,0,u),mix(ra,ra*.3-3,u));o.op=1-.5*ss(.6,1,u);const p=m2(h0,mouthW(q,o.op),u*u);o.tip=p;b.x=p[0];b.y=p[1];b.z=1-.6*ss(.7,1,u);o.bl=.5*u;return q}t-=E;if(!b.gone){b.gone=1;b.al=0;done&&done()}
 const r0=ra*.3-3;if(t<H){const u=t/H;msg='一口闷';o.op=.5*(1-ss(0,.12,u));o.bl=.5*(1-ss(0,.3,u));o.th=1.5*ss(0,.15,u);return PL(2*(1-ez(u)),1.5*bell(u),r0*(1-ez(u)))}t-=H;
 {const u=t/S,z=bell(cl(u*1.15))**.6;msg='眼珠往下一压，咽了';o.bl=z;o.th=1.5*(1-ss(.35,.7,u));fat=max(fat,.3*ss(.4,.8,u));return PL(1.5*bell(u),2*bell(u),-5*bell(u))}}}}
// 吃蚂蚱：和吃蜂同一套。扑空就只有舌头出去、空着收回来
function lick(b0,done){let b=b0;const px={get x(){return b.x},set x(v){b.x=v},get y(){return b.y},set y(v){b.y=v},set m(v){b.m=v},set z(v){b.z=v},set al(v){b.al=v},get gone(){return b.gone},set gone(v){b.gone=v},vx:0,vy:0},j=snap(px,()=>{if(!b.miss)done&&done()}),f=j.f;let gone1=0;return{name:'gobble',dur:b.miss?.351:j.dur,f(t){if(b.miss&&t>.17&&!gone1){gone1=1;b.off&&b.off();b={x:b.x,y:b.y,m:'fly',miss:1}}const q=f(t);if(b.miss&&t>.2)msg='舌头粘了个空';else msg=msg.replace('蜜蜂','蚂蚱');return q},end(){Q.unshift(wait(1.6,b.miss?'扑空了，眨眨眼':'吃饱了'))}}}
// 被拿在空中的姿势，都在身体自己的坐标里。AT 是背上被捏住的那一点
const AT=[-3,-52];
const airPose=(cr,slim,T,sw=0,low=0)=>{const q={x:0,y:0,rot:0},leg=ph=>{const a=T*7.4+ph,h=[-26+sw*5,-16],hx=mix(-6,-30+20*cos(a),cr),hy=mix(50,34+15*sin(a),cr),fh=mix(78,62+38*sin(a+.9),cr);let hl=[h[0]+hx,h[1]+hy],fa=fh;if(slim>0){hl=m2(hl,[-26+cos(159/DG)*70,-16+sin(159/DG)*70],slim);fa=mix(fa,160,slim)}return{ball:[hl[0]+19.03*cos(fa/DG),hl[1]+19.03*sin(fa/DG)],fa,ta:mix(fa+mix(10,-8*sin(a),cr),158,slim)}},arm=ph=>{const a=T*7.4+ph,w=[mix(20+sw*4,24+11*cos(a),cr),mix(1,-5+7*sin(a),cr)];return{wr:m2(w,[2,-13],slim),ha:mix(mix(82,48+34*sin(a),cr),135,slim)}};
 Object.assign(q,leg(0),arm(PI));const f={...leg(PI),...arm(0)};if(low>0){const b=base();for(const o of[q,f]){o.ball=m2(o.ball,b.ball,low);o.wr=m2(o.wr,b.wr,low);o.fa=mix(o.fa,b.fa,low);o.ta=mix(o.ta,0,low);o.ha=mix(o.ha,0,low)}}return[q,f]};
const heldSvg=(h,id='h')=>{const[q,qf]=airPose(h.cr||0,h.slim||0,h.T||0,h.sw||0,h.low||0),f=h.fl||1,p=h.at||AT,c=cos(h.th/DG),z=sin(h.th/DG),a=p[0]*K*f,b=p[1]*K;return`<g transform="translate(${(h.x-(c*a-z*b)).toFixed(2)} ${(h.y-(z*a+c*b)).toFixed(2)}) rotate(${h.th.toFixed(2)}) scale(${(K*f).toFixed(4)} ${K})">${Frog.svg({q,qf,bl:h.bl||0,th:h.thr||0,br:.3,lk:h.lk||[0,0],op:h.op||0,id})}</g>`};
// 往任何一个面上跳：目标 {x,y,th}，th 是那个面的角度（底边 0，右墙 -90，左墙 90）
function leap(tg){let A=null,Bf=null,PA,PB,S,s,vx,vy,T,g=3858*K,B,rA,gone=null;const A0=.34,L2=.42,EN=[-7,-14];
 const inv=(q,p)=>{const r=rot([p[0]-(q.x||0),p[1]+28-(q.y||0)],-(q.rot||0));return[r[0],r[1]-28]},ang=(f,v)=>{const a=f.th/DG,x=(cos(a)*v[0]+sin(a)*v[1])*f.fl,y=-sin(a)*v[0]+cos(a)*v[1];return Math.atan2(y,x)*DG};
 const init=()=>{A=here();Bf=FR(tg);PB=fw(Bf,[EN[0],-28+EN[1]]);PA=fw(A,[0,-28]);for(let k=0;k<4;k++){const dx=PB[0]-PA[0],dy=PB[1]-PA[1],ax=max(6,abs(dx)),up=dy<0,h=up?-dy+max(14,ax*.22):max(ax*(tg.flat??.55)-0,8),tn=up?h/ax+.25:h/ax;T=Math.sqrt(2*max(9,ax*tn+dy)/g);vx=dx/T;vy=dy/T-.5*g*T;const v=hypot(vx,vy);s=min(74,max(26,hypot(dx,dy)/K*.34));const a=ang(A,[vx,vy])/DG;S=[cos(a)*s,min(-6,sin(a)*s)];PA=fw(A,[S[0],-28+S[1]]);B=min(.2,2*s*K/v)}rA=max(-46,min(14,ang(A,[vx,vy])+18));this_.dur=A0+B+T+L2};
 const this_={name:'leap',dur:9,f(t){if(!A){init();this.from=SF}const q=base();if(t<A0){msg='瞄准，蓄力';const u=ez(t/A0*1.12);q.x=-4*u;q.y=4.5*u;q.rot=-4*u;o.lk=[.6*u,-1.1*u];return Frog.plant(q)}t-=A0;if(this.from=='leaf'&&!this.kk){this.kk=1;Veg.hit(1.2,PER.u)}
 if(t<B){msg=this.from=='leaf'?'一个大跳':'蹬出去';const u=t/B,d=u*u;q.x=mix(-4,S[0],d);q.y=mix(4.5,S[1],d);q.rot=mix(-4,rA,ez(u));Frog.plant(q);{const hp=Frog.at(q,[-26,-16]),dr=Math.atan2(q.ball[1]-hp[1],q.ball[0]-hp[0])*DG;q.fa=max(q.fa,mix(3,dr,ss(.15,.95,u)))}const h=ss(.7,1,u);q.ta=q.fa*.45*h;q.ball=[q.ball[0],q.ball[1]-18*sin(q.ta/DG)*h];const k=ss(.2,.8,u);q.wr=m2(q.wr,Frog.at(q,[3,-14]),k);q.ha=130*k;gone={ball:inv(q,q.ball),fa:q.fa-q.rot,ta:q.ta-q.rot};return q}t-=B;if(this.from=='shell'&&!this.k2){this.k2=1;Sn.dv+=40;SF='f';PER=null}if(this.from=='leaf'&&this.kk==1){this.kk=2;Veg.off();Veg.hit(5.2,PER.u);SF='f';PER=null}
 const fA=A.th+fl*rA,fly=t=>{const u=t/T;if(tg.leaf!=null||tg.shell!=null)Bf=FR(tg);PB=fw(Bf,[EN[0],-28+EN[1]]);const z=u*u*u,P=[PA[0]+vx*t,PA[1]+vy*t+.5*g*t*t],E=[PA[0]+vx*T,PA[1]+vy*T+.5*g*T*T];P[0]+=(PB[0]-E[0])*z;P[1]+=(PB[1]-E[1])*z;const fB=Bf.th+fl*10,ph=mix(fA,fB,ss(.05,.95,u)),pv=rot([0,-28*K],ph);X=P[0]-pv[0];Y=P[1]-pv[1];TH=ph;
  const e=1-ss(.32,.88,u),bA=mix(96,159,e),bL=mix(17,s>60?72:mix(30,72,s/60),e),hl=[-26+cos(bA/DG)*bL,-16+sin(bA/DG)*bL],fa=mix(24,160,e);let F={ball:[hl[0]+19.03*cos(fa/DG),hl[1]+19.03*sin(fa/DG)],fa,ta:mix(16,150,e)};const y=1-ss(0,.22,u);if(gone&&y>0)F={ball:m2(F.ball,gone.ball,y),fa:mix(F.fa,gone.fa,y),ta:mix(F.ta,gone.ta,y)};Object.assign(q,F);
  const r=ss(.22,.7,u),p=ss(.74,1,u);q.wr=m2([3,-14],[37,-14],r);q.ha=mix(130,8,r);const hb=fi(here(),fw(Bf,[20,-4.4]));q.wr=m2(q.wr,hb,p);{const ax=q.wr[0]-17,ay=q.wr[1]+27,l=hypot(ax,ay);if(l>31)q.wr=[17+ax/l*31,-27+ay/l*31]}q.ha=mix(q.ha,-10,p);return q};
 if(t<T){msg=t<T*.45?'飞出去':'伸手，准备粘住';o.bl=.4*bell(t/T);o.inl=tg.leaf?t>T*.62:this.from=='leaf'&&t<T*.22;return fly(t)}
 if(!this.ld){this.ld=1;const a=fly(T),h=here();if(tg.leaf==null&&tg.shell==null&&!tg.th)HK.land(X,1);if(tg.leaf!=null){Veg.load(tg.leaf.u);Veg.hit(3.4,tg.leaf.u)}if(tg.shell!=null){Sn.dv+=70;tg.on&&tg.on()}Bf=FR(tg);this.lb=fi(Bf,fw(h,a.ball));this.lf=a.fa+10;this.lt=a.ta+10;SF=tg.leaf!=null?'leaf':tg.shell!=null?'shell':tg.th?'wall':'f';PER=tg.leaf?{u:tg.leaf.u}:tg.shell!=null?{a:tg.shell}:null}
 Bf=FR(tg);X=Bf.x;Y=Bf.y;TH=Bf.th;t-=T;const u=min(1,t/L2);msg=SF=='f'?'落地':SF=='shell'?'落在蜗牛壳上':SF=='leaf'?'落在菜上，叶子往下一沉':'啪，粘住了';const y=u<.3?mix(-14,6,1-(1-u/.3)**2):6*cos((u-.3)/.7*PI*1.5)*(1-(u-.3)/.7);q.x=mix(-7,0,ez(u*2.2));q.y=y;q.rot=u<.35?mix(10,-2,ez(u/.35)):-2*(1-(u-.35)/.65);const k=ss(0,.32,u);q.ball=m2(this.lb,[-14,-3.4],k);q.ball[1]-=5*bell(k);Frog.plant(q);q.fa=mix(this.lf,q.fa,k);q.ta=this.lt*(1-k);o.bl=bell(cl((u-.05)/.5))*.95;return q}};return this_}
// 爬：对角的手脚一起动，吸盘一个个揭起来再粘下去
function climb(dist,v=40,txt='一步一步往上爬'){let l=0;const ST=24,dur=abs(dist)/v,cy=v*.68/ST;return{name:'climb',dur,f(t){const dt=t-l;l=t;adv(dt*v);const am=ss(0,.18,t)*ss(0,.18,dur-t),q=base();msg=txt;q.y=1+.8*sin(t*cy*4*PI);q.rot=4*am+1.2*sin(t*cy*2*PI);const lm=ph=>{const p=((t*cy+ph)%1+1)%1;if(p<.68)return[ST*(.5-p/.68)*am,0];const u=(p-.68)/.32;return[ST*(-.5+ez(u))*am,8*bell(u)*am]};
 if(SF=='leaf'&&Math.random()<dt*9)Veg.hit(rnd(-.35,.5),PER.u);const a=lm(0),b=lm(.5),c=lm(.55),e=lm(.05);q.ball=[-14+a[0],-3.4-a[1]];q.ta=a[1]*2.2;Frog.plant(q);q.wr=[20+b[0],-4.4-b[1]];q.ha=b[1]*1.8;const q2={...q,ball:[-14+c[0],-3.4-c[1]]};Frog.plant(q2);o.qf={ball:q2.ball,fa:q2.fa,ta:c[1]*2.2,wr:[20+e[0],-4.4-e[1]],ha:e[1]*1.8};o.lk=[.9,-.2];return q}}}
// 打滑：吸盘没粘牢，慢慢往下出溜
function slip(dist){let l=0;const dur=1.5;return{name:'slip',dur,f(t){const u=t/dur,v=x=>dist*(x*x*(3-2*x)*.75+x*.25),d=v(u)-v(l);l=u;adv(-d);msg='咦，打滑了……';const q=base(),k=ss(0,.2,u)*ss(0,.2,1-u);q.x=-5*k;q.y=1.5*k;q.rot=-3*k;q.wr=[20+7*k+.8*sin(t*40)*k,-4.4];q.ball=[-14+4*k,-3.4];Frog.plant(q);o.lk=[-.9*k,.9*k];o.qf={ball:[-10*k-14*(1-k),-3.4],wr:[20+11*k,-4.4],fa:q.fa};o.bl=.15*k;return q}}}
// 跳：蹬直才离地，空中腿拖在后面再收回来，手先着地
function jump(L,hi=D.high){const th=hi/DG,s=min(74,max(20,L*.34)),S=[s*cos(th),-s*sin(th)],E=[L-7,-14],dx=max(8,E[0]-S[0]),dr=dx*Math.tan(th)+E[1]-S[1],T=.36*Math.sqrt(max(30,dr)/250),g=2*max(30,dr)/T/T,vx=dx/T,v=vx/cos(th),A=.3,B=min(.2,2*s/v),L2=.36,tot=A+B+T+L2,bent=f=>max(-30,min(20,f+18));
 const rA=min(-3,bent(-hi)*min(1,L/120));let gone=0;
 return{name:'jump',dur:tot,off:A+B,land:A+B+T,f(t){const q=base();msg='蹲低，蓄力';if(t<A){const u=ez(t/A*1.15);q.x=-4*u;q.y=4.5*u;q.rot=-3*u;o.br=1+u;return Frog.plant(q)}
  t-=A;if(t<B){msg='后腿蹬直';const u=t/B,d=u*u;q.x=mix(-4,S[0],d);q.y=mix(4.5,S[1],d);q.rot=mix(-3,rA,ez(u));Frog.plant(q);{const hp=Frog.at(q,[-26,-16]),dr=Math.atan2(q.ball[1]-hp[1],q.ball[0]-hp[0])*DG;q.fa=max(q.fa,mix(3,dr,ss(.15,.95,u)))}const h=ss(.7,1,u);q.ta=q.fa*.45*h;q.ball=[q.ball[0],q.ball[1]-18*sin(q.ta/DG)*h];const tk=Frog.at(q,[3,-14]);const k=ss(.2,.8,u);q.wr=m2(q.wr,tk,k);q.ha=130*k;gone=q;return q}
  t-=B;const fly=t=>{const u=t/T,vy=-v*sin(th)+g*t;q.x=S[0]+vx*t;q.y=S[1]-v*sin(th)*t+.5*g*t*t;const an=Math.atan2(vy,vx)*DG;q.rot=mix(rA,bent(an)*min(1,L/120),ss(0,.25,u));
   const e=1-ss(.3,.86,u),bA=mix(96,159,e),bL=mix(17,s>60?72:mix(30,72,s/60),e),hp=[-26,-16],a=q.rot,hw=Frog.at(q,hp),hl=[hw[0]+cos((bA+a)/DG)*bL,hw[1]+sin((bA+a)/DG)*bL],fa=mix(24,160,e)+a;let F={ball:[hl[0]+19.03*cos(fa/DG),hl[1]+19.03*sin(fa/DG)],fa,ta:mix(16,150,e)+a};
   // 刚离地那一下跟蹬地的姿势接上
   if(gone){const z=1-ss(0,.22,u);if(z>0){const r=[gone.ball[0]-gone.x+q.x,gone.ball[1]-gone.y+q.y];F={ball:m2(F.ball,r,z),fa:mix(F.fa,gone.fa,z),ta:mix(F.ta,gone.ta,z)}}}Object.assign(q,F);q.ball=[q.ball[0],min(q.ball[1],-3.4-18*max(0,sin(q.ta/DG)))];
   const r=ss(.22,.72,u),tk=Frog.at(q,[3,-14]),rc=Frog.at(q,[35,-9]);q.wr=m2(tk,rc,r);q.ha=mix(130,14,r)+a*.6;const p=ss(.72,1,u);q.wr=m2(q.wr,[L+20,-4.4],p);q.ha*=1-p;return q};
  if(t<T){msg=t<T*.4?'飞出去，腿拖在后面':'收腿，伸手准备落地';o.bl=.4*bell(t/T);return fly(t)}
  const a=fly(T),aB=[...a.ball],aF=a.fa,aT=a.ta;t-=T;const u=t/L2;msg='手先着地，身子压一下';const y=u<.3?mix(-14,6.5,1-(1-u/.3)**2):6.5*cos((u-.3)/.7*PI*1.5)*(1-(u-.3)/.7);q.x=mix(L-7,L,ez(u*2.2));q.y=y;q.rot=u<.35?mix(a.rot,-2,ez(u/.35)):-2*(1-(u-.35)/.65);const k=ss(0,.3,u);q.ball=m2(aB,[L-14,-3.4],k);q.ball[1]-=5*bell(k);q.wr=[L+20,-4.4];Frog.plant(q);q.fa=mix(aF,q.fa,k);q.ta=aT*(1-k);o.bl=bell(cl((u-.05)/.5))*.95;return q},end(){X+=L*K*fl}}}
// 叫：闭着嘴，肚子的气压进气囊，再弹回来
function call(){let sg=0;const N=Math.round(D.notes),r=D.rate,A=.55,B=N/r,C=.6;return{name:'call',dur:A+B+C,f(t){const q=base();let u=0,s=0,bd=0;if(t<A){u=ez(t/A);s=.42*ss(.45,1,t/A);bd=u*3.4;msg='吸一大口气'}else if(t<A+B){u=1;if(!sg){sg=1;HK.call(N,r)}const p=(t-A)*r%1,z=p<.32?1-(1-p/.32)**3:1-ss(.32,1,p);s=mix(.42,1,z);bd=mix(3.4,.4,z);msg='呱、呱、呱';o.jit=z}else{u=1-ss(.1,1,(t-A-B)/C);s=.42*(1-ez((t-A-B)/C*1.5));bd=3.4*u*.5;msg='气囊瘪回去'}q.rot=-8*u-(o.jit||0)*1.6;q.y=-1.5*u;o.sac=s*D.sac;o.br=bd;o.bl=0;o.still=1;return Frog.plant(q)}}}
// 转身：小小地跳着转过去
function turn(){let k=0;return{name:'turn',dur:.42,f(t){const u=t/.42,q=base(),h=bell(cl((u-.2)/.6));msg='转个身';q.y=u<.2?3*ez(u/.2):-13*h;q.rot=-4*h;q.ball[1]-=11*h;q.wr[1]-=12*h;Frog.plant(q);o.sx=cos(ez((u-.2)/.6)*PI);return q},end(){fl=-fl}}}
const wait=(d,m,f)=>({name:'sit',dur:d,f(t){msg=m||'蹲着';const q=base();f&&f(t,q);return f?Frog.plant(q):q}});
// 蚯蚓：一串点，头朝外；大小两号，只差粗细和长短。out=露出来的长度
// 被叼住时 hold=嘴的位置，s0=叼在哪一截，e=已经塞进嘴的比例（往两头吃）
const NN=16,BIG=56;
function mkWorm(x,big){const L=big?BIG:BIG/3;wm={x,big,L,SG:L/(NN-1),th:big?1.85:.95,out:0,goal:big?rnd(15,19):rnd(6.4,7.6),t:0,P:[],V:[],st:'peek',s0:0,e:0,s:Math.random()<.5?1:-1};for(let i=0;i<NN;i++){wm.P.push([x,4+i*wm.SG]);wm.V.push([x,4+i*wm.SG])}}
const span=w=>[w.s0*(1-w.e),w.s0+(w.L-w.s0)*w.e],inn=(w,s,a)=>s>=a[0]-1e-6&&s<=a[1]+1e-6;
function wormStep(d){const w=wm;if(!w)return;w.t+=d;const SG=w.SG;if(w.st=='peek'||w.st=='flee'){w.out+=(w.goal-w.out)*(1-Math.exp(-d*(w.st=='flee'?7:2.4)));const z=w.big?1:.36,b=w.st=='flee'?1-Math.exp(-d*16):1;for(let i=0;i<NN;i++){const s=i*SG,h=w.out-s;let p;if(h>0){const k=h/18/z;p=[w.x+(sin(w.t*1.7+k*1.4)*3.6+w.s*2.2)*z*k*k,-h*(1-.08*k)]}else p=[w.x,-h];w.P[i]=m2(w.P[i],p,b);w.V[i]=[...w.P[i]]}if(w.st=='flee'&&w.out<.5)wm=null;return}
 const n=max(1,Math.ceil(d/.008)),e=d/n,G=900;for(let z=0;z<n;z++){for(let i=0;i<NN;i++){const p=w.P[i],v=w.V[i],dm=.96,a=[(p[0]-v[0])*dm,(p[1]-v[1])*dm];w.V[i]=[...p];if(w.st=='hung')a[0]+=sin(w.t*17+i*.9)*.035;p[0]+=a[0];p[1]+=a[1]+G*e*e}
  const A=span(w);for(let j=0;j<12;j++){for(let i=0;i<NN;i++)if(inn(w,i*SG,A))w.P[i]=[...w.hold];
   if(w.s0%SG>1e-3&&w.e<.02){const i=Math.floor(w.s0/SG),a=w.P[i],b=w.P[min(NN-1,i+1)],u=w.s0/SG-i,c=m2(a,b,u),dx=w.hold[0]-c[0],dy=w.hold[1]-c[1];for(const p of[a,b]){p[0]+=dx;p[1]+=dy}}
   if(w.st=='pull')for(let i=0;i<NN;i++){const dp=i*SG-w.out;if(dp>-SG)w.P[i][0]=w.x;if(dp>0)w.P[i]=[w.x,dp]}
   for(let i=0;i<NN-1;i++){const s0=i*SG,s1=s0+SG,x=inn(w,s0,A),y=inn(w,s1,A);if(x&&y)continue;const a=w.P[i],b=w.P[i+1],l=hypot(b[0]-a[0],b[1]-a[1])||1e-3,R=x?s1-A[1]:y?A[0]-s0:SG,k=(l-R)/l,dx=(b[0]-a[0])*k,dy=(b[1]-a[1])*k,ka=x?0:y?1:.5,kb=1-ka;a[0]+=dx*ka;a[1]+=dy*ka;b[0]-=dx*kb;b[1]-=dy*kb}
   if(w.st!='pull')for(let i=0;i<NN;i++){const p=w.P[i],g=-w.th*.85;if(p[1]>g){p[1]=g;w.V[i][1]=g;w.V[i][0]+=(p[0]-w.V[i][0])*.15}}}}}
function piece(w,P,Z){const q=P.map((p,i)=>[p,Z[i]]).filter(p=>p[0][1]<7);P=q.map(a=>a[0]);Z=q.map(a=>a[1]);if(P.length<2)return'';const n=v=>v.toFixed(2),A=[],B=[],R=[],ZZ=[];for(let i=0;i<P.length-1;i++){const a=P[max(0,i-1)],b=P[i],c=P[i+1],e=P[min(P.length-1,i+2)];for(let j=0;j<4;j++){const u=j/4,f=k=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-e[k])*u*u+(3*b[k]-a[k]-3*c[k]+e[k])*u*u*u);R.push([f(0),f(1)]);ZZ.push(mix(Z[i],Z[i+1],u))}}R.push(P[P.length-1]);ZZ.push(Z[Z.length-1]);
 const wd=h=>w.th*min(1,.42+h*7,.4+(1-h)*6)*(h>.27&&h<.36?1.16:1),N=R.length-1;for(let i=0;i<=N;i++){const a=R[max(0,i-1)],b=R[min(N,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],m=hypot(dx,dy)||1,q=wd(ZZ[i])*(1+.1*sin(ZZ[i]*22-w.t*5));A.push([R[i][0]-dy/m*q,R[i][1]+dx/m*q]);B.push([R[i][0]+dy/m*q,R[i][1]-dx/m*q])}const F=p=>n(p[0])+' '+n(p[1]);let g='',c='';for(let i=0;i<N;i++){const h=ZZ[i];if(h>.27&&h<.36)c+=`M${F(A[i])}L${F(A[i+1])}L${F(B[i+1])}L${F(B[i])}Z`;else if(i)g+=`M${F(A[i])}L${F(B[i])}`}const body=`M${A.map(F).join('L')}L${B.reverse().map(F).join('L')}Z`,k=w.big?1:.62;
 return`<path d="${body}" fill="#A26A5E" stroke="#744840" stroke-width="${1.3*k}" stroke-linejoin="round" paint-order="stroke"/>${w.big?`<path d="${g}" stroke="#875449" stroke-width=".4" opacity=".5"/>`:''}<path d="${c}" fill="#C1907F" stroke="#C1907F" stroke-width="${.3*k}"/>`}
function wormSvg(){const w=wm;if(!w)return'';const Z=i=>i/(NN-1);if(w.st=='peek'||w.st=='flee'||w.st=='pull'&&w.e<.02)return piece(w,w.P,w.P.map((_,i)=>Z(i)));const A=span(w),a=[],b=[],za=[],zb=[];for(let i=0;i<NN;i++){const s=i*w.SG;if(s<A[0]-1e-6){a.push(w.P[i]);za.push(Z(i))}else if(s>A[1]+1e-6){if(!b.length){b.push(w.hold);zb.push(A[1]/w.L)}b.push(w.P[i]);zb.push(Z(i))}}if(a.length){a.push(w.hold);za.push(A[0]/w.L)}return piece(w,a,za)+piece(w,b,zb)}
const mouthW=(q,op=1)=>{const m=Frog.at(q,Frog.mouth(op));return w2(m)};
const reach=()=>66+52*D.tong; // 从身子原点到能粘着的距离（青蛙单位）
const PL=(x,y,r)=>{const q=base();q.x=x;q.y=y;q.rot=r;return Frog.plant(q)},tgt=()=>wm?[wm.x,wm.big?-wm.out*.72:-wm.out*.62]:w2([120,-14]);
const grab=(st,s0=.01)=>{wm.st=st;wm.s0=s0;wm.e=0;if(st=='hung')for(let i=0;i<NN;i++)wm.V[i]=[...wm.P[i]]};
const crouch=(t,A)=>{const u=ez(t/A);msg='盯住，慢慢压低';o.lk=[1.3,.9];o.still=1;return PL(-3*u,3*u,3*u)};
// 小的：舌头粘住，连虫带舌头收回来，嘴一闭，咽
function gobble(){let h0=null,m0=null;const A=.42,B=.07,C=.045,E=.085,H=.42,S=.6;return{name:'gobble',dur:A+B+C+E+H+S,f(t){if(t<A)return crouch(t,A);t-=A;o.still=1;let q;
 if(t<B){const u=t/B;msg='舌头弹出去';q=PL(mix(-3,12,u),mix(3,-1,u),mix(3,7,u));o.op=min(1,u*2.4);h0=tgt();o.tip=m2(mouthW(q),h0,ez(u));return q}t-=B;
 if(t<C){msg='粘住';o.op=1;o.tip=h0;if(wm&&wm.st=='peek'){grab('hung',wm.L*.3);wm.hold=[...h0]}return PL(12,-1,7)}t-=C;
 if(t<E){const u=t/E;msg='收回来';q=PL(mix(12,2,u),mix(-1,0,u),mix(7,-3,u));o.op=1-.55*ss(.6,1,u);const p=m2(h0,mouthW(q,o.op),u*u);o.tip=p;o.bl=.5*u;if(wm){wm.hold=p;wm.e=ss(.55,1,u)}return q}t-=E;wm=null;
 if(t<H){const u=t/H;msg='一口闷';o.op=.45*(1-ss(0,.12,u));o.bl=.5*(1-ss(0,.3,u));o.th=1.5*ss(0,.15,u);return PL(2*(1-ez(u)),1.5*bell(u),-3*(1-ez(u)))}t-=H;
 {const u=t/S,b=bell(cl(u*1.15))**.6;msg='眼珠往下一压，咽了';o.bl=b;o.th=1.5*(1-ss(.35,.7,u));fat=max(fat,.3*ss(.4,.8,u));return PL(1.5*bell(u),2*bell(u),-5*bell(u))}}}}
// 大的，用舌头硬拽：拉不动，脚底打滑，舌头弹回来糊自己一脸
function tug(){let h0=null,p0=null,sl=0;const A=.42,B=.08,C=.06,E=1.35,F=.075,G=.2,R=.5;const sh=(q,x)=>{q.x+=x;q.ball[0]+=x;q.wr[0]+=x;return q},SL=20;return{name:'tug',dur:A+B+C+E+F+G+R,f(t){if(t<A)return crouch(t,A);t-=A;o.still=1;let q;
 if(t<B){const u=t/B;msg='舌头弹出去';q=PL(mix(-3,14,u),mix(3,-1,u),mix(3,8,u));o.op=min(1,u*2.4);h0=tgt();o.tip=m2(mouthW(q),h0,ez(u));return q}t-=B;
 if(t<C){msg='粘住了';o.op=1;o.tip=h0;if(wm&&wm.st=='peek'){grab('pull',min(wm.out*.3,5));wm.hold=[...h0]}return PL(14,-1,8)}t-=C;
 if(t<E){const u=t/E,b=ss(0,.22,u),pl=.5+.5*sin(t*13-1.5),k=b*(.75+.25*pl);sl=SL*ss(.3,1,u);msg=u<.3?'往后拽':'拽不动，脚底打滑了';q=PL(mix(14,-9,k),mix(-1,1.5,k),mix(8,-13,k));sh(q,sl);q.x+=sin(t*55)*.6*b;const st=sin(t*26);if(u>.3){q.ball[0]+=2.2*st;q.wr[0]-=2.2*st}o.op=1;o.bl=.75*b;
  if(wm){const dir=wm.x>X?1:-1,p=[wm.x-dir*(5+6*b+1.2*pl*b),h0[1]*(1-.18*b)];wm.hold=p;wm.out=max(wm.out,min(wm.goal+1.5,hypot(p[0]-wm.x,p[1])+wm.s0+.5));p0=p;o.tip=p;o.tw=1-.35*b}return q}t-=E;
 const fc=q=>w2(Frog.at(q,[44,-60]));
 if(t<F){const u=t/F;msg='啪';if(wm&&wm.st=='pull'){wm.st='flee';wm.goal=0}q=sh(PL(mix(-9,-14,u),mix(1.5,-1,u),mix(-13,-20,u)),SL);o.op=1;const e=fc(q);o.tip=[mix(p0[0],e[0],u),mix(p0[1],e[1],u)-9*bell(u)];o.bl=.6;return q}t-=F;
 if(t<G){const u=t/G;msg='糊了自己一脸';q=sh(PL(mix(-14,-10,u),3*bell(u),mix(-20,-12,ez(u))),SL);o.op=1;o.bl=1;o.tip=fc(q);o.lap=1;return q}t-=G;
 {const u=t/R,z=ez(u);msg='收好舌头，算了';q=sh(PL(-10*(1-z),2*bell(u),-12*(1-z)),SL);const c=ss(0,.35,u);o.op=1-ss(.3,.5,u);o.bl=1-ss(.05,.4,u);if(c<1){o.tip=m2(fc(q),mouthW(q,1),c);o.lap=1}return q}},end(){X+=SL*K*fl}}}
// 大的，低头用嘴咬：叼住 → 往后一仰整条拔出来 → 两只手轮流往嘴里塞 → 咽
const BX=24,BR=17,BY=1;
function bite(){let h0=null,dx=BX,s0=0;const A=.45,B=.1,C=.12,P=.55,N=6,HT=.27,S=.95;return{name:'bite',dur:A+B+C+P+N*HT+S,f(t){if(t<A){const q=crouch(t,A);if(wm)dx=max(8,min(42,(abs(wm.x-X)/K)-(Frog.at({x:0,y:BY,rot:BR},Frog.mouth(.9))[0])+2));return q}t-=A;o.still=1;let q;
 if(t<B){const u=t/B;msg='低头扑上去';q=PL(mix(-3,dx,u),mix(3,BY,u),mix(3,BR,u));o.op=min(1,u*2);return q}t-=B;
 if(t<C){const u=t/C;msg='用嘴咬住';q=PL(dx,BY,BR);o.op=mix(1,.3,ss(0,.5,u));const m=mouthW(q,o.op);if(wm&&wm.st=='peek'){s0=cl(wm.out+m[1],2,wm.out-1);grab('pull',s0)}if(wm)wm.hold=m;o.bl=.7*u;return q}t-=C;
 if(t<P){const u=t/P,z=ss(0,.75,u);msg=u<.5?'往后仰着拔':'整条拔出来了';q=PL(mix(dx,-6,z)+sin(t*50)*.6*(1-u),mix(BY,1,z),mix(BR,-13,z));o.op=.3;o.bl=.7*(1-ss(.6,.9,u));const m=mouthW(q,.3);if(wm){wm.hold=m;if(wm.st=='pull'){wm.out=max(wm.out,wm.s0+hypot(m[0]-wm.x,m[1])*1.02,mix(wm.goal,wm.L,ss(.3,.6,u)));if(u>.6)grab('hung',wm.s0)}}return q}t-=P;
 if(t<N*HT){const i=Math.floor(t/HT),u=t/HT-i,nr=i%2==0;msg='掌心朝嘴，勾住往里塞';q=PL(-6,1,-13-2.5*bell(u));const lift=min(1,t/.14);
  // 手的路线：[腕的位置, 手的角度, 手指勾多紧]；前臂不会翻掌，靠手腕往内扣让掌心对着嘴
  const KH=[[0,34,-14,48,.25],[.3,59,-31,38,.15],[.46,58,-32,82,1],[.72,49,-36,112,1],[.84,46,-29,90,.5],[1,34,-14,48,.25]],key=u=>{let k=0;while(k<KH.length-2&&u>KH[k+1][0])k++;const a=KH[k],b=KH[k+1],z=ez((u-a[0])/(b[0]-a[0]));return a.map((v,n)=>mix(v,b[n],z))},w0=[...q.wr];
  const hand=(on,dx)=>{const k=key(on?u:0),p=Frog.at(q,[k[1],k[2]]);return{wr:m2(w0,[p[0]+dx,p[1]],lift),ha:(k[3]-13)*lift,grip:k[4]*lift,shx:cl((k[1]-34)/24)*6*lift}};
  Object.assign(q,hand(nr,0));o.qf=hand(!nr,-6);const pu=ss(.42,.72,u);o.op=.34+.3*bell(cl((u-.25)/.5));o.bl=.55*bell(cl((u-.4)/.5));o.th=.5+1*((i+pu)/N);if(wm){wm.e=max(.001,(i+pu)/N)*.999;wm.hold=mouthW(q,o.op)}fat=max(fat,.8*(i+pu)/N);return q}t-=N*HT;wm=null;
 {const u=t/S,d=ss(0,.3,u);msg='眼珠一压一压，咽下去';q=PL(-6*(1-d),1+1.5*bell(u),-13*(1-d)-4*bell(u));const w0=[20,-4.4],p=Frog.at(q,[34,-14]);q.wr=m2(p,w0,d);q.ha=35*(1-d);q.grip=.25*(1-d);o.qf={wr:[mix(p[0]-6,20,d),mix(p[1],-4.4,d)],ha:q.ha,grip:q.grip};o.op=.34*(1-ss(0,.12,u));o.bl=max(bell(cl((u-.12)/.36)),bell(cl((u-.52)/.36)))**.6;o.th=1.6*(1-ss(.5,.85,u));fat=max(fat,ss(.3,.8,u));return q}}}}
// 偷角上的巢：wx 哪面墙，yT 停在哪么高，b 那只蜂；ch 被发现
function nestRaid(wx,yT,b,ch,done){const sd=wx>0?1:-1,D0=72,go1=()=>({name:'near',dur:0,f:()=>base(),end(){const x=sd>0?W-D0:D0,d=x-X;if(abs(d)<=16)return;const q=[];if(d*fl<0)q.push(turn());q.push(jump(max(45,min(D.far*50/K,abs(d)/K))),wait(rnd(.2,.5)),go1());Q.unshift(...q)}});
 Q=[go1(),{name:'near',dur:0,f:()=>base(),end(){if((wx-X)*fl<0)Q.unshift(turn(),wait(.3))}},wait(.8,'闻到蜂了，抬头看',(t,q)=>{const u=ss(0,.3,t);q.rot=-6*u;q.y=-2*u;o.lk=[.6*u,-1.2*u]}),lazyJ(()=>leap({x:wx,y:max(-125,yT+20),th:sd>0?-90:90})),wait(.5,'粘在屏幕边上'),lazyJ(()=>climb(max(8,(Y-yT)/K),70,'慢慢往蜂巢底下爬')),wait(1.3,'停住，离巢还有一厘米',(t,q)=>{q.rot=-4*ss(0,.3,t);o.lk=[1.2,-.5]}),snap(b,done)];
 if(ch)push(wait(.32,'蜂追出来了！',(t,q)=>{o.lk=[1.3,-1.1]}),(()=>{const j=turn();j.dur=.3;const f=j.f;j.f=t=>f(t*1.4);return j})(),lazyJ(()=>leap({x:X-sd*rnd(105,140),y:0,th:0,flat:.2})),away(2,null),wait(2,'跑掉了，一下都没蜇着'));
 else push(wait(1.5,'蜂没发现'),turn(),wait(.7,'掉头看看下面'),toG(70,110),wait(1.8,'吃饱了'));job=null}
// 跳去旁边的屏幕：dx 落点（这块屏幕的坐标，可以在外面），dy 那边地面差多少；顺着墙爬去上面那块
const cross=(d,dx,dy)=>{const ed=()=>({name:'near',dur:0,f:()=>base(),end(){const x=d>0?W-34:34,e=x-X,q=[];if(abs(e)>24){if(e*fl<0)q.push(turn());q.push(jump(max(45,min(D.far*50/K,abs(e)/K))),wait(.25),ed())}else{if(d!=fl)q.push(turn());q.push(wait(.6,'看看旁边那块屏幕'),lazyJ(()=>leap({x:dx,y:dy,th:0,flat:.6})),wait(1,'跳过来了'))}Q.unshift(...q)}});act1([ed()])};
const upTo=l=>act1([lazyJ(()=>climb(l/K,80,'往上面那块屏幕爬')),stay(30,90,'爬到上面来了'),toG()]);
const push=(...a)=>Q.push(...a),face=x=>{if((x-X)*fl<0){fl0=-fl0;push(turn())}};let fl0=1;
const maxL=dir=>(dir>0?W-X-40*K-8:X-40*K-8)/K;
function hop(cm,hi){let L=(cm??D.far)*50/K;if(maxL(fl0)<L*.8+20){fl0=-fl0;push(turn())}L=min(L,max(60,maxL(fl0)));push(jump(L,hi))}
function plan(m){fl0=fl;const r=Math.random();if(m=='free'){if(SF!='f'){push(wait(rnd(2,4),'粘着歇一会儿'),toG(),wait(1));return}const v=HK.plan&&HK.plan();if(v===1)return;m=v||'sit'}if(m=='rain'){push(bask());if(r<.4)push(call(),wait(.8));else if(r<.7){hop();push(wait(.5))}return}if(m=='auto')m=r<.12?'wall':r<.18?'leaf':r<.27?'heart':r<.4?'sit':r<.62?'jump':r<.72?'call':r<.86?'small':Math.random()<.3?'big':'look';
 if(m=='sit'){push(wait(rnd(2.2,4),'蹲着，喉咙一鼓一鼓'));if(Math.random()<.5)push(wait(.9,'挪挪屁股',(t,q)=>{q.x=2*sin(t/.9*PI*2);q.y=1.2*bell(t/.9);q.rot=2*sin(t/.9*PI*2)}));if(Math.random()<.35)push(wait(1.7,'抬高身子看看',(t,q)=>{const u=ss(0,.25,t/1.7)-ss(.75,1,t/1.7);q.rot=-9*u;q.y=-3*u;o.lk=[.6*u,-1.1*u]}));if(Math.random()<.3)push(turn())}
 if(m=='jump'){push(wait(.35));hop();push(wait(rnd(.7,1.4)))}
 if(m=='call')push(wait(.4),call(),wait(rnd(1.4,2.4),'歇口气'));
 const go=(x,tol)=>({name:'near',dur:0,f:()=>base(),end(){const d=x-X;if(abs(d)<=tol)return;const q=[];if(d*fl<0)q.push(turn());q.push(jump(max(45,min(D.far*50/K,abs(d)/K))),wait(rnd(.2,.5)),go(x,tol));Q.unshift(...q)}}),look=x=>({name:'near',dur:0,f:()=>base(),end(){if((x-X)*fl<0)Q.unshift(turn(),wait(.3))}}),up=(t,q)=>{const u=ss(0,.3,t);q.rot=-6*u;q.y=-2*u;o.lk=[.6*u,-1.2*u]},down=()=>leap({x:X+(TH<0?-1:1)*rnd(55,95),y:0,th:0,flat:.25});
 const lazy=mk=>{let j=null;const r={name:'leap',dur:9,f(t){if(!j)j=mk();const q=j.f(t);r.dur=j.dur;return q},end(){j&&j.end&&j.end()}};return r};
 if(m=='wall'){if(!SOL.l&&!SOL.r){push(wait(2));return}const rt=!!SOL.r&&(X>W/2||!SOL.l),wx=rt?W:0,D0=rnd(62,92);push(go(rt?W-D0:D0,16),look(wx),wait(.8,'抬头看看墙',up),lazy(()=>leap({x:wx,y:-rnd(70,min(130,HH*.45)),th:rt?-90:90})),wait(1.1,'粘在屏幕边上'),lazy(()=>climb(min(rnd(90,190),max(30,(HH-90+Y)/K)))),wait(rnd(1.2,2),'歇着，喉咙一鼓一鼓'),slip(rnd(45,70)),lazy(()=>climb(70,85,'赶紧往上捞两把')),wait(.9,'粘牢了'),stay(60,300,'趴在屏幕边上'));if(Math.random()<.4)push(call(),wait(.8));push(turn(),wait(.9,'掉个头，看看下面',(t,q)=>{const u=ss(0,.3,t);q.rot=-5*u;q.y=-1.5*u}),lazy(down),wait(rnd(.8,1.4)));return}
 const ground=(a,b,fx)=>lazy(()=>leap({x:max(30,min(W-30,X+fl*rnd(a,b))),y:0,th:0,flat:fx}));
 if(m=='shA'||m=='shB'||m=='shC'){push({name:'near',dur:0,f:()=>base(),end(){if(!Sn.on||Sn.x<110||Sn.x>W-110||Sn.st!='crawl')Sn.put(W/2-(Math.random()<.5?-1:1)*rnd(0,60),Math.random()<.5?1:-1);
  const sd=X<Sn.x?-1:1,q=[go(Sn.x+sd*rnd(72,92),14),look(Sn.x),wait(1,'看看蜗牛',(t,q)=>{q.rot=-5*bell(t);o.lk=[1.1,.2]})];const ride=(d,m)=>wait(d,m,(t,q)=>{q.y=1+.7*sin(t*5)});
  q.push(leap({shell:0,on:()=>{if(m=='shA')Sn.go('hide')}}));
  if(m=='shC')q.push(wait(.25,'站上去了'),slide(),wait(1,'算了，走开'),turn(),wait(.3),lazy(()=>jump(max(60,min(230,maxL(fl))))));
  else if(m=='shB')q.push(ride(2.2,'蜗牛没理它，驮着接着走'));
  else q.push(wait(2.4,'蜗牛吓得缩回去了，青蛙蹲着'));
  if(m=='shB'){if(Math.random()<.5)q.push(call());q.push(ride(2.6,'蜗牛没理它，驮着接着走'),ground(80,130,.6),wait(1.3,'下来了'))}
  if(m=='shA'){if(ck=!ck)q.push({name:'near',dur:0,f:()=>base(),end(){Sn.go('peek')}},wait(3.1,'蹲久了，蜗牛探出头来'),ride(3.2,'驮着它接着走'),ground(80,130,.6),wait(1.3,'下来了'));else q.push(ground(90,140,.6),{name:'near',dur:0,f:()=>base(),end(){Sn.go('peek')}},wait(3.4,'它走了，蜗牛才出来'))}
  Q.unshift(...q)}});return}
 if(m=='bee'){push({name:'near',dur:0,f:()=>base(),end(){Hv.clear();const lf=ck=!ck,q=[];let b=null;
  const come=()=>({name:'near',dur:0,f:()=>base(),end(){const f0=fl;b=Hv.mk({x:X+f0*190,y:Y-rnd(70,120),v:62,to:()=>{const p=fw(here(),[50,-42]);return[p[0]+f0*30+14*sin(t*.9),p[1]-13+9*sin(t*1.3)]}});Q.unshift(lurk(b),snap(b))}});
  if(lf){const o1=Veg.pick('leaf'),d=o1.d,at=(k)=>mix(Veg.m(o1.t),Veg.m(o1.n),k),T=Veg.at(at(.2)),x0=max(24,min(W-24,Veg.x+T[0]-d*70));q.push(go(x0,14),look(Veg.x),wait(.5,'抬头看看叶子',up),lazy(()=>leap({leaf:{u:at(.26)}})),wait(.6,'蹲在叶子上'),turn(),wait(.5),come(),wait(1.4,'吃饱了'),ground(120,170,.75),wait(1))}
  else q.push(wait(.5),come(),wait(1.6,'吃饱了'));Q.unshift(...q)}});return}
 if(m=='nestA'||m=='nestB'){push({name:'near',dur:0,f:()=>base(),end(){Hv.clear();const sd=Math.random()<.5?1:-1,wx=sd>0?W:0;Hv.nest(wx,HH,sd);const N=Hv.N,D0=72,yT=-HH+N.b+52,b=Hv.list.find(b=>b.low),q=[go(sd>0?W-D0:D0,16),look(wx),wait(.8,'闻到蜂了，抬头看',up),lazy(()=>leap({x:wx,y:max(-125,yT+20),th:sd>0?-90:90})),wait(.5,'粘在屏幕边上'),lazy(()=>climb(max(8,(Y-yT)/K),88,'慢慢往蜂巢底下爬')),wait(1.3,'停住，离巢还有一厘米',(t,q)=>{q.rot=-4*ss(0,.3,t);o.lk=[1.2,-.5]})];
  let ch=0;q.push(snap(b,()=>{if(m=='nestB')ch=1}));
  if(m=='nestB')q.push({name:'near',dur:0,f:()=>base(),end(){for(let i=0;i<2;i++){let st=0,T0=t,px=X,py=Y;Hv.mk({x:N.x-sd*rnd(8,24),y:-HH+N.b-16,v:95,to:b=>{if(!st){px=X;py=Y-14;if(t-T0>2.6)st=1;return SF=='wall'?[px-sd*(24+i*12),py-36-i*9]:[b.hx??(b.hx=N.x-sd*rnd(20,60)),b.hy??(b.hy=-HH+N.b+rnd(50,95))]}b.end=1;return[N.x-sd*14,-HH+N.b-14]}})}}},wait(.32,'蜂追出来了！',(t,q)=>{o.lk=[1.3,-1.1]}),(()=>{const j=turn();j.dur=.3;const f=j.f;j.f=t=>f(t*1.4);return j})(),lazy(()=>leap({x:X-sd*rnd(105,140),y:0,th:0,flat:.2})),jump(260),jump(230),wait(2.2,'跑掉了，一下都没蜇着'));
  else q.push(wait(1.5,'蜂没发现'),turn(),wait(.7,'掉头看看下面'),lazy(()=>leap({x:X-sd*rnd(70,110),y:0,th:0,flat:.25})),wait(1.8,'吃饱了'));
  Q.unshift(...q)}});return}
 if(m=='leaf'||m=='heart'||m=='cross'){push({name:'near',dur:0,f:()=>base(),end(){
  // d 往里走的方向；A 上来的那片叶子（t 叶尖 n 靠里），goal 要去的地方
  if(Veg.ok&&!Veg.ok()){Q.unshift(wait(.4));return}const o=Veg.pick(m),d=o.d,at=(a,b,k)=>()=>mix(Veg.m(a),Veg.m(b),k),T=Veg.at(at(o.t,o.n,.2)()),x0=max(24,min(W-24,Veg.x+T[0]-d*rnd(60,82)));
  const to=(f,v,txt)=>lazy(()=>{const D=(f()-PER.u)/K*fl;return D<6?wait(.05):climb(D,v,txt)}),off=(a,b,fx)=>lazy(()=>leap({x:max(30,min(W-30,X+fl*rnd(a,b))),y:0,th:0,flat:fx})),end=wait(rnd(1,1.7),'叶子还在晃');
  const q=[go(x0,14),look(Veg.x),wait(.8,'抬头看看叶子',up),lazy(()=>leap({leaf:{u:at(o.t,o.n,rnd(.2,.3))()}})),wait(rnd(.9,1.4),'蹲在叶子上，等它不晃了')];
  if(o.kind=='leaf'){q.push(to(at(o.t,o.n,rnd(.28,.42)),36,'顺着叶子往里爬'),stay(120,600,'躲在叶子中间'));if(Math.random()<.4)q.push(call(),wait(.8));q.push(turn(),wait(.5),to(at(o.t,o.n,rnd(.14,.2)),38,'顺着叶子往外爬'),wait(rnd(.9,1.6),'爬到叶尖，叶子压弯了'),off(120,190,.75),end)}
  else if(o.kind=='heart'){q.push(to(at(o.n,o.n,0),46,'顺着叶子往里爬'),to(at(o.h,o.top,.35),44,'够着菜心，抓住往上爬'),wait(rnd(.5,1),'歇一下'),to(at(o.top,o.top,0),44,'沿着菜心爬到顶'),stay(110,560,'趴在菜顶上'));if(Math.random()<.6)q.push(call(),wait(1));
   if(o.t2&&Math.random()<.6)q.push(to(at(o.h2,o.top,.25),46,'从另一边下去'),to(at(o.t2,o.n2,.18),46,'爬到对面那片叶子上'),wait(rnd(1,1.6),'爬到叶尖，叶子压弯了'),off(120,190,.75),end);else q.push(off(130,180,.5),end)}
  else{q.push(to(at(o.t,o.n,o.thru?.5:1),46,'顺着叶子往里爬'));if(o.thru)q.push(to(at(o.h,o.t2,.4),85,'钻到菜里面去了'));q.push(to(at(o.h,o.t2,o.thru?.85:.9),44,o.thru?'从中间钻过去，换到对面的叶子':'换到里面那片叶子上，接着往上爬'),stay(110,560,'趴在另一片叶子上'));if(Math.random()<.5)q.push(call(),wait(.8));if(o.thru)q.push(off(120,190,.75),end);else q.push(turn(),wait(.8,'掉头看看下面'),off(90,150,.35),end)}
  Q.unshift(...q)}});return}
 if(m=='small'||m=='bigF'||m=='bigS'||m=='big'||m=='look'){const big=m!='small',how=m=='big'?(Math.random()*100<D.fail?'bigF':'bigS'):m,R=how=='bigS'?(Frog.at({x:BX,y:BY,rot:BR},Frog.mouth(.9))[0]-2)*K:reach()*K*(big?1:.95);let x=null;for(let i=0;i<40;i++){const d=(Math.random()<.5?1:-1)*rnd(max(45,R+6),max(130,R+50)),y=X+d;if(y>26&&y<W-26){x=y;break}}if(HK.wx!=null){x=HK.wx;HK.wx=null}if(x==null)x=X<W/2?min(W-26,X+R+30):max(26,X-R-30);mkWorm(x,big);push(wait(HK.wq?.3:1.3,big?'冒出来一条大的':'冒出来一条小的'));if(HK.wq){wm.out=wm.goal;HK.wq=0}face(x);push(wait(.5,'看见了',(t,q)=>{q.rot=-4*bell(t/.5)}));
  if(how=='look'){push(wait(1.6,'太大了，看一眼就算了',(t,q)=>{const u=ss(0,.2,t/1.6)-ss(.7,1,t/1.6);q.rot=-5*u;o.lk=[1.3*u,.6*u]}));push({name:'near',dur:0,f:()=>base(),end(){if(wm)wm.st='flee',wm.goal=0}});push(turn(),wait(1));return}
  push({name:'near',dur:0,f:()=>base(),end(){const gap=(abs(wm.x-X)-R)/K;if(gap>14)Q.unshift(jump(gap,38),wait(.35,'够近了'))}});push(how=='bigF'?tug():how=='bigS'?bite():gobble());push(wait(how=='bigF'?1.2:1.6,how=='bigF'?'跟没事一样':'吃饱了'))}}

// ==== 鼠标、进出场、天气 ====
const HK={land(){},off(){},plan:null,wx:null,sleepy:()=>false,call(){}};const SOL={l:1,r:1};
// 待着不动一阵子；困了就闭上眼
const stay=(a,b,txt)=>{const n=a==60?dz('froga',a,b):a>=110?dz('frogv',a,b):rnd(a,b),z=Math.random()<.35?n*rnd(.25,.5):1e9;return{name:'sit',dur:n,f(t){const q=base(),sl=ss(0,1.2,t-z)*(1-ss(n-1.4,n-.5,t)),s2=Math.max(sl,HK.sleepy()?ss(0,1,t):0);msg=s2>.5?'趴着打盹':txt;if(s2>0){q.y=3*s2;q.rot=4*s2;o.bl=s2;if(s2>.5){o.still=1;o.th=0}}return Frog.plant(q)}}};
const lazyJ=mk=>{let j=null;const r={name:'leap',dur:9,f(t){if(!j){j=mk()||wait(.05)}const q=j.f(t);r.dur=j.dur;return q},end(){j&&j.end&&j.end()}};return r};let M=null,gone=0,beh=0,mv=0;const mk=[0,0];
const HL={mx:0,my:0,x:0,y:0,sw:0,om:0,v:0};
const seat=th=>{TH=th;const c=cos(th/DG),z=sin(th/DG),a=AT[0]*K*fl,b=AT[1]*K;X=HL.x-(c*a-z*b);Y=HL.y-(z*a+c*b)};
// 被捏着背拎起来：四条腿自己垂下来，跟着手晃
function held(){let l=0,f0=null;return{name:'held',dur:1e9,f(t){const d=max(.001,t-l);l=t;if(!f0){f0=here();f0.p=fw(f0,AT);HL.x=f0.p[0];HL.y=f0.p[1];HL.sw=HL.om=HL.v=0}const k=1-Math.exp(-d*20),x0=HL.x;HL.x+=(HL.mx-HL.x)*k;HL.y+=(min(HL.my,-16)-HL.y)*k;const v=(HL.x-x0)/d,ac=max(-9000,min(9000,(v-HL.v)/d));HL.v=v;HL.om+=(-HL.sw*78-HL.om*4.6+ac*.012)*d;HL.sw=max(-1.7,min(1.7,HL.sw+HL.om*d));const b=ss(0,.22,t);seat(mix(f0.th,HL.sw*17+fl*5,b));msg='拎起来了，四条腿自己垂着';const[q,qf]=airPose(.06*b,0,t*.55,HL.sw,1-b);o.qf=qf;o.lk=[.4*sin(t*1.3),.9];return q}}}
const squash=(u,q)=>{const y=u<.3?mix(-10,7,1-(1-u/.3)**2):7*cos((u-.3)/.7*PI*1.5)*(1-(u-.3)/.7);q.y=y;q.rot=-2*(1-u);o.bl=bell(cl((u-.05)/.5))*.95;return Frog.plant(q)};
// 松手：直直掉下来，四脚着地，不会甩飞
function fall(v0=0){let l=0,v=v0,g=0,h=0,th0=null;return{name:'fall',dur:9,f(t){const d=t-l;l=t;if(th0==null)th0=TH;if(!g){v+=1250*d;h+=d;Y+=v*d;TH=th0*(1-ss(0,.16,h));if(Y>=0){Y=0;TH=0;g=t;HK.land(X,min(1.6,.5+v/700));this.dur=t+.46}msg='松手，掉下来';const[q,qf]=airPose(.3*(1-ss(-24,0,Y)),0,t,0,ss(-22,0,Y));if(!g){o.qf=qf;o.lk=[.2,1.1];return q}}msg='四脚着地';return squash(min(1,(t-g)/.44),base())}}}
// 贴着墙边或菜叶松手：直接粘住
function stick(tg){let A=null;const B=.15,C=.46;return{name:'fall',dur:B+C,f(t){if(!A)A=here();const F=FR(tg);if(t<B){const u=ez(t/B),dt=((F.th-A.th+540)%360+360)%360-180;X=mix(A.x,F.x,u);Y=mix(A.y,F.y,u);TH=A.th+dt*u;msg='伸手去够';const[q,qf]=airPose(.2*(1-u),0,t,HL.sw*(1-u),u);o.qf=qf;if(tg.leaf)o.inl=1;return q}if(!this.s){this.s=1;SF=tg.leaf?'leaf':'wall';PER=tg.leaf?{u:tg.leaf.u}:null;if(tg.leaf){Veg.load(tg.leaf.u);Veg.hit(3,tg.leaf.u)}}const G=FR(tg);X=G.x;Y=G.y;TH=G.th;msg=tg.leaf?'啪，粘在叶子上':'啪，粘在屏幕边上';return squash((t-B)/C,base())}}}
const toG=(a=55,b=95,fx=.25)=>{let j=null;const r={name:'leap',dur:9,f(t){if(!j){const s=SF=='wall'?(TH<0?-1:1):fl;let x=X+s*rnd(a,b);if(x<26||x>W-26)x=X-s*rnd(a,b);j=leap({x:max(26,min(W-26,x)),y:0,th:0,flat:fx})}const q=j.f(t);r.dur=j.dur;return q}};return r};
const busyT=()=>job&&['gobble','tug','bite'].includes(job.name),calmJ=()=>!job||['sit','near','call','sleep'].includes(job.name);
const act1=q=>{Q=q;if(calmJ())job=null};
const away=(n,x0)=>({name:'near',dur:0,f:()=>base(),end(){const w=x0==null?fl:X>=x0?1:-1;let d=w;const room=e=>e>0?W-X-16:X-16;if(room(d)<46)d=-d;const L=min(D.far*50/K*rnd(.75,1),(room(d)-4)/K),q=[];if(d!=fl)q.push(turn());q.push(jump(max(40,L),n>1?40:46));if(n>1)q.push(away(n-1,null));else q.push(wait(rnd(1.2,2),'停下来'));Q.unshift(...q)}});
// 点一下：七成跳一步，三成连跳 3–5 下；在墙上、菜上先下来
function poke(x0){if(gone||busyT()||job&&['held','fall'].includes(job.name))return false;const n=Math.random()<.7?1:3+(Math.random()*3|0);act1([...(SF!='f'?[toG()]:[]),away(n,x0)]);bk=0;return true}
function pick(x,y){if(gone||busyT())return false;if(SF=='leaf'&&PER){Veg.hit(3.5,PER.u);Veg.off()}SF='f';PER=null;beh=0;HL.mx=x;HL.my=y;Q=[];job=held();job.t=0;return true}
function letgo(){if(!job||job.name!='held')return;const n=Veg.near&&Veg.x>0?Veg.near(X,Y-8):null;let tg=null;const sh=HK.onShell&&HK.onShell(X,Y);if(sh){Q=[leap({shell:0,on(){}}),HK.ride()];job=null;return}if(n&&n.d<26)tg={leaf:{u:n.u}};else if(Y<-34&&(X<40&&SOL.l||X>W-40&&SOL.r)){const r=X>W/2;tg={x:r?W:0,y:Y,th:r?-90:90}}Q=tg?[stick(tg),tg.shell!=null?wait(.1):stay(20,90,tg.leaf?'蹲在叶子上':'粘得牢牢的'),toG(tg.leaf?80:55,tg.leaf?130:95,tg.leaf?.6:.25),wait(1.2)]:[fall(),wait(rnd(.8,1.6),'没事，蹲好了')];job=null}
// 进场：侧边跳进来 / 菜后面跳出来；离场：从近的那边跳出去
function enter(k){gone=0;Q=[];job=null;SF='f';PER=null;Y=0;TH=0;if(k=='veg'){X=Veg.x+rnd(-8,8);fl=X<W/2?1:-1;beh=1;push(wait(.9,'菜后面有动静'),toG(105,135,.55),wait(1.2,'从菜后面跳出来了'))}else{const s=k||(Math.random()<.5?1:-1);fl=s;X=s>0?-34:W+34;push(wait(.5,'快下雨了'),jump(235,44),wait(rnd(.3,.6),'从侧边跳进来'),jump(200,44),wait(1.2,'到了'))}}
function leave(){const w=X>W/2?1:-1,go=()=>({name:'near',dur:0,f:()=>base(),end(){if(X<-30||X>W+30){gone=1;Q=[wait(1e9)];msg='跳走了';return}Q.unshift(...(fl!=w?[turn(),wait(.2)]:[]),jump(D.far*50/K,42),wait(.12,'雨停了，走了'),go())}});act1([...(SF!='f'?[toG()]:[]),wait(.5,'雨停了，看看四周'),go()])}
// 跳进水坑：蹲到坑边，跳进去泡一会儿，再跳出来
function dive(px,rx){const near=()=>({name:'near',dur:0,f:()=>base(),end(){const s=X<px?-1:1,x=px+s*(rx+16),q=[],e=x-X;if(abs(e)>20){if(e*fl<0)q.push(turn());q.push(jump(max(45,min(D.far*50/K,abs(e)/K))),wait(.25),near())}else{if((px-X)*fl<0)q.push(turn());q.push(wait(.7,'盯着水坑'),jump(max(60,abs(px-s*12-X)/K),50),wait(2.6,'泡一会儿',(t,q)=>{q.y=3+.8*sin(t*2.2)}),{name:'near',dur:0,f:()=>base(),end(){const d=X<W/2?1:-1,L=[];if(d!=fl)L.push(turn());L.push(jump((rx+44)/K,46),wait(1.6,'跳出来了'));Q.unshift(...L)}})}Q.unshift(...q)}});act1([...(SF!='f'?[toG()]:[]),near()])}
// 睡觉：只在墙上、菜叶上，闭着眼
const snooze=()=>({name:'sleep',dur:1e9,f(t){const q=base(),u=ss(0,.8,t);msg='趴着睡着了';q.y=3*u;q.rot=4*u;o.bl=u;o.still=1;o.th=0;o.br=.5-.5*cos(t*PI*2/3.8);return Frog.plant(q)}});
// 淋雨：抬着头，眯着眼，很舒服
const bask=()=>{const n=rnd(3,5);return wait(n,'抬着头淋雨，很舒服',(t,q)=>{const u=ss(0,.6,t)*ss(0,.4,n-t);q.rot=-10*u;q.y=-2*u;o.lk=[.5*u,-1.2*u];o.bl=max(.45*u,o.bl||0)})};
let pose=base(),last={};
function step(d){t+=d;bk+=d;if(bk>nx){bk=0;nx=rnd(3,8)}ln-=d;if(ln<0){lt=[rnd(-1.3,1.3),rnd(-.3,.3)];ln=rnd(1.5,5)}for(const i of[0,1])lk[i]+=(lt[i]-lk[i])*min(1,d*14);if(!job||job.name=='sit'||job.name=='jump')fat=max(0,fat-d*.05);
 o={};if(!job){if(!Q.length)plan(mode);job=Q.shift();job.t=0}job.t+=d;let q=job.f(min(job.t,job.dur));if(job.off&&!job.o1&&job.t>=job.off){job.o1=1;HK.off(X)}if(job.land&&!job.l1&&job.t>=job.land){job.l1=1;HK.land(w2([q.x||0,0])[0],1)}if(beh&&job.name=='leap'&&!job.bh){job.bh=1;job.bt=1.0}if(beh&&job.bt&&job.t>job.bt)beh=0;if(job.t>=job.dur){const e=job;job=null;const fl1=fl;if(e.end)e.end();if(['jump','turn','near','tug','leap','climb','slip','fall'].includes(e.name)){o={bl:o.bl};q=base()}}
 pose=q;Veg.step(d);Sn.step(d);Hv.step(d);if((SF=='leaf'||SF=='shell')&&PER){const f=SF=='leaf'?Veg.frame(PER):Sn.frame(PER.a);X=f.x;Y=f.y;TH=f.th}wormStep(d);last=o}
function svg(){if(gone)return'';if(M&&job&&['sit','near'].includes(job.name)||M&&!job){const p=fi(here(),M),e=[37,-57],dx=p[0]-e[0],dy=p[1]-e[1],l=hypot(dx,dy)||1,v=1-ss(85,110,l*K);if(v>0){mk[0]+=(1.6*dx/l*min(1,l/14)-mk[0])*.3;mk[1]+=(1.5*dy/l*min(1,l/14)-mk[1])*.3;mv=min(1,mv+.12)}else mv=max(0,mv-.08)}else mv=max(0,mv-.08);const u=bk<.34?sin(min(1,bk/.34)*PI)*1.35:0,p=t%4.6,th=last.th!=null?last.th:last.still?0:(p<3.3?(.5-.5*cos(p/3.3*PI*2*10))*.8*min(1,p*3,(3.3-p)*3):0),br=(last.br!=null?last.br:.5-.5*cos(t*PI*2/2.6))+fat*2.2,k=last.sx??1;
 const f=Frog.svg({q:pose,bl:min(1,max(u,last.bl||0)),th,br,lk:mv>0?m2(last.lk||lk,mk,mv):last.lk||lk,sac:last.sac||0,op:last.op||0,qf:last.qf,split:!!last.qf&&!!wm,id:'f'});let tg='';if(last.tip){const m=mouthW(pose,last.op||1),a=last.tip,tw=last.tw||1,mx=(m[0]+a[0])/2+(last.lap?5*fl:0),my=(m[1]+a[1])/2+(last.lap?-1:last.tw?0:-1.5),L=`M${m[0].toFixed(2)} ${m[1].toFixed(2)}Q${mx.toFixed(2)} ${my.toFixed(2)} ${a[0].toFixed(2)} ${a[1].toFixed(2)}`;tg=`<g stroke-linecap="round" fill="none"><path d="${L}" stroke="#A6484F" stroke-width="${2.7*tw}"/><circle cx="${a[0].toFixed(2)}" cy="${a[1].toFixed(2)}" r="1.9" fill="#EC9A9B" stroke="#A6484F" stroke-width=".7"/><path d="${L}" stroke="#EC9A9B" stroke-width="${1.7*tw}"/></g>`}
 const hung=wm&&wm.st!='peek'&&wm.st!='flee',W1=wormSvg(),F=`<g transform="translate(${X.toFixed(2)} ${Y.toFixed(2)}) rotate(${TH.toFixed(2)}) scale(${(K*fl*(abs(k)<.28?.28*(k<0?-1:1):k)).toFixed(4)} ${K})">${f}</g>`;const TP=Frog.Fr.top?`<g transform="translate(${X.toFixed(2)} 0) scale(${(K*fl).toFixed(4)} ${K})">${Frog.Fr.top}</g>`:'';return(hung?'':W1)+F+(hung?W1:'')+TP+tg}
const BKP=[[37,-66],[29,-60],[15,-57],[0,-49],[-12,-40],[-20,-32],[-27,-22],[-33,-12]],skin=u=>{const i=min(BKP.length-2,Math.floor(u*(BKP.length-1))),k=u*(BKP.length-1)-i,p=m2(BKP[i],BKP[i+1],k);return w2(Frog.at(pose,[p[0]+1,p[1]+3]))};
return{HK,SOL,nestRaid,cross,upTo,act1,wait,hunt(b,done){const go=()=>({name:'near',dur:0,f:()=>base(),end(){if(b.lost){Q.unshift(wait(1.2,'蚂蚱不见了'));return}const dx=b.x-X,q=[];if(dx*fl<0)q.push(turn());const d=abs(dx);if(d>40){q.push(jump(max(34,min(D.far*50,d-24)/K)),wait(rnd(.4,.7),'蹲着，盯住蚂蚱'),go())}else if(d<15){fl0=dx>0?1:-1;q.push(jump(46),wait(.4),turn(),wait(.3,'蹲着，盯住蚂蚱'),go())}else{q.push(wait(rnd(.5,.9),'压低，盯住蚂蚱',(t,q)=>{q.y=2.4*ss(0,.4,t);q.rot=2*ss(0,.4,t)}),lick(b,done))}Q.unshift(...q)}});act1([go()])},
 snapB:b=>{act1([snap(b),wait(1.4,'吃饱了')])},lurkAt:b=>bv(b),plan(m){Q=[];if(calmJ())job=null;plan(m)},away:(n,x0)=>act1([...(SF!='f'?[toG()]:[]),away(n,x0)]),down:()=>act1([toG(),wait(1)]),get busy(){return busyT()||job&&['held','fall','leap','tug','bite'].includes(job.name)},get calm(){return calmJ()},shift(dx,dy,y0){X+=dx;Y=y0?0:Y+dy;HL.x+=dx;HL.y+=dy;HL.mx+=dx;HL.my+=dy},world(w,h){W=w;HH=h;K=D.len*50/89},get PER(){return PER},get rawX(){return X},get rawY(){return Y},pick,letgo,poke,enter,leave,dive,skin,snooze(){Q=[snooze()];if(calmJ())job=null},stickTo(tg){Q=[stick(tg)];job=null},fallFrom(x,y,th,v){SF='f';PER=null;gone=0;HL.x=x;HL.y=y;HL.sw=0;seat(th);Q=[fall(v||0)];job=null},run(n,x0){Q.push(away(n,x0))},wake(){if(job&&job.name=='sleep'){Q=[wait(.7,'醒了，眨眨眼',t=>{o.bl=bell(t/.7)*.8}),wait(1.5)];job=null;bk=0;return true}},blink(){bk=0},hold(x,y){HL.mx=x;HL.my=y},AT(at,p,H,th){const c=cos(th/DG),z=sin(th/DG),a=(AT[0]-at[0])*K*fl,b=(AT[1]-at[1])*K;return[p[0]+c*a-z*b,p[1]-H+z*a+c*b]},mouse(p){M=p},free(){mode='free'},rainy(v){mode=v?'rain':'free';if(v&&calmJ()&&SF=='f'){Q=[];job=null}},get gone(){return gone},get beh(){return beh},step,svg,set(m){mode=m;Q=[];job=null;if(wm){if(wm.st=='peek'||wm.st=='flee')wm.st='flee',wm.goal=0;else wm=null}o=last={};pose=base();if(SF!='f'||Y||TH){X=max(30,min(W-30,X));Y=0;TH=0;SF='f';PER=null;Veg.off()}if(!/^sh/.test(m))Sn.on=0;if(!/^nest|^bee/.test(m))Hv.clear()},init(w,h){const k=X/W;W=w;HH=h||400;X=w*k;K=D.len*50/89},reset(x){gone=beh=0;X=x;Y=0;TH=0;SF='f';PER=null;fl=1;Q=[];job=null;wm=null;fat=0;pose=base();last={}},size(v){D.len=v;K=v*50/89},Veg,get X(){return w2([pose.x||0,(pose.y||0)-20])[0]},get y(){return w2([pose.x||0,(pose.y||0)-20])[1]+20*K},get sf(){return SF},heldSvg,Sn,Hv,face(v){fl=v},get fl(){return fl},jumpNow(L){Q=[jump(min(L,max(60,maxL(fl))),48),lazyJ(()=>maxL(fl)<70?wait(.3):jump(min(L,maxL(fl)))),wait(3)];job=null},turnNow(){Q=[turn(),wait(9)];job=null},stare(){Q=[wait(9,'愣住了',(t,q)=>{q.rot=-7*ss(0,.3,t);q.y=1;o.lk=[1.1,-1.1];o.bl=0})];job=null},under:()=>Hv.under()+Sn.svg(),over:()=>Hv.over(),get inLeaf(){return beh||SF=='leaf'||!!last.inl},get th(){return TH},get msg(){return msg},get wm(){return wm},get job(){return job&&job.name},get pose(){return pose},get K(){return K}}})();

// ---- 菜叶上的路：真的那棵菜 ----
const FVg=(()=>{let cnt=0,RT=null,HD=null,PP=null,key='';const V=Fg.Veg,tmp=document.createElement('canvas').getContext('2d'),cut=()=>{},rnd=(a=0,b=1)=>a+Math.random()*(b-a);
let oc=null;const O0=()=>oc;
// 一片叶子的线：out=0 朝上那面（里侧），out=1 背面（外侧）；从叶柄到叶尖
const rows=(L,f,out)=>{const G=[];Cabbage.drawPlant(tmp,{...O0(),grids:G,geo:1,rng:[L.i,L.i+1],flex:{[L.rank]:f},noStem:1});let q=G[0];const ck=(out?'b':'a');if(!q||q.rank!==L.rank){const A=[];Cabbage.drawPlant(tmp,{...O0(),grids:A,geo:1,flex:{[L.rank]:f},noStem:1});q=A.find(e=>e.rank===L.rank&&!e.head&&!e.cot);if(q)L.i=q.i;else return L[ck]||[[0,-20],[0,-30],[0,-40],[0,-50],[0,-60],[0,-70]]}const n=q.NS,M=q.NU>>1,P=[],s=out?-L.sd:L.sd;for(let i=3;i<=n;i++){const a=q.g[i-1][M],b=q.g[Math.min(n,i+1)][M];let tx=b[3]-a[3],ty=b[4]-a[4];const l=Math.hypot(tx,ty)||1,nx=ty/l*s,ny=-tx/l*s,m=q.g[i][M];let h=0;for(const p of q.g[i])h=Math.max(h,(p[3]-m[3])*nx+(p[4]-m[4])*ny);h*=out?.9:.62;P.push([m[3]+nx*h,m[4]+ny*h])}smooth(P,3);return L[ck]=P};
const smooth=(P,k)=>{for(;k--;)for(let i=1;i<P.length-1;i++)P[i]=[(P[i-1][0]+2*P[i][0]+P[i+1][0])/4,(P[i-1][1]+2*P[i][1]+P[i+1][1])/4]};
// 菜心的外轮廓：从中心往四周量最远的点，左下 → 顶 → 右下
const headLine=G=>{const H=G.filter(q=>q.head),pt=[];for(const q of H)for(const r of q.g)for(let k=1;k<r.length;k++)for(let e=0;e<4;e++)pt.push([r[k-1][3]+(r[k][3]-r[k-1][3])*e/4,r[k-1][4]+(r[k][4]-r[k-1][4])*e/4]);if(!pt.length)return null;const top=Math.min(...pt.map(p=>p[1])),cy=top*.55,cx=0,N=64,R=Array(N+1).fill(0);for(const p of pt){let a=Math.atan2(p[0]-cx,-(p[1]-cy));const i=Math.round((a/2.2+1)/2*N);if(i>=0&&i<=N)R[i]=Math.max(R[i],Math.hypot(p[0]-cx,p[1]-cy))}for(let i=1;i<N;i++)if(!R[i])R[i]=(R[i-1]+R[i+1])/2;const P=R.map((v,i)=>{const a=(i/N*2-1)*2.2;return[cx+Math.sin(a)*v,cy-Math.cos(a)*v]}).filter(p=>p[1]<-22);smooth(P,5);return{P,z:Math.max(...H.map(q=>q.i))+1}};
// 从 S（往里走）跨到 T（往上走）：挑两边隔得刚好够得着的地方，用一段弧接上
const spot=(S,T)=>{let bi=S.length-1,bj=0,bd=1e9;for(let i=0;i<S.length;i++){let d=1e9,j=0;T.forEach((p,k)=>{const e=Math.hypot(p[0]-S[i][0],p[1]-S[i][1]);if(e<d){d=e;j=k}});if(d<bd){bd=d;bi=i;bj=j}if(d<12.5){bi=i;bj=j;break}}bi=Math.max(1,bi);let j=bj;while(j<T.length-2&&Math.hypot(T[j][0]-T[bj][0],T[j][1]-T[bj][1])<5)j++;return[bi,j]},link=(S,T,[bi,j])=>{const a=S[bi],b=T[j],D=Math.hypot(a[0]-b[0],a[1]-b[1]),n=(p,q)=>{const x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y)||1;return[x/l*D*.9,y/l*D*.9]},ta=n(S[bi-1],a),tb=n(b,T[j+1]),C=[];for(let k=1;k<8;k++){const u=k/8,h1=2*u**3-3*u*u+1,h2=u**3-2*u*u+u,h3=-2*u**3+3*u*u,h4=u**3-u*u;C.push([0,1].map(i=>h1*a[i]+h2*ta[i]+h3*b[i]+h4*tb[i]))}return[bi,j,C]};
// 拼整条路：side -1 从左边进、1 从右边进（右边的先当左边拼，再倒过来）
V.geo=F=>{const f=L=>F[L.rank]?F[L.rank].f:0,P=[],m={},add=(p,z,L,k)=>P.push([p[0],p[1],0,z,L?L.rank:0,k]),mk=[];const R=RT;
 const inn=(L,T,T0)=>{const S=rows(L,f(L),0).reverse(),n=S.length,key='k'+L.rank;if(!R[key])R[key]=spot(rows(L,0,0).reverse(),T0||T);const[i,j,C]=link(S,T,R[key]);return[S,i+1,j,C]};
 if(R.kind=='cross'){const A=R.A,B=R.B,sm=A.sd==B.sd,kb=sm?.5:1,cp=q=>sm?q.slice(0,R.nT):q,T=cp(rows(B,f(B),sm?1:0)),z=sm?Math.max(A.i,B.i)+1:B.i+1,[S,i,j,C]=inn(A,T,cp(rows(B,0,sm?1:0))),n=S.length;for(let k=0;k<i;k++)add(S[k],A.i+1,A,1-k/n);C.forEach((p,k)=>add(p,z,k<4?A:B,.25));for(let k=j;k<T.length;k++)add(T[k],z,B,k/T.length*kb);mk.push(['t',0],['n',i-1],['h',i+C.length],['t2',P.length-1]);if(A.sd>0){P.reverse();for(const q of mk)q[1]=P.length-1-q[1]}}
 else{const T=HD&&R.kind=='heart'?HD.P:null,z=HD?HD.z:0,A=R.A,B=R.B;if(!T){const S=rows(A,f(A),0).reverse();S.forEach((p,k)=>add(p,A.i+1,A,1-k/S.length));mk.push(['Lt',0],['Ln',S.length-1]);if(A.sd>0){P.reverse();mk.length=0;mk.push(['Rt',P.length-1],['Rn',0])}}
  else{let a=0,b=T.length-1,Q=null;if(A){const[S,i,j,C]=inn(A,T),n=S.length;for(let k=0;k<i;k++)add(S[k],A.i+1,A,1-k/n);C.forEach((p,k)=>add(p,z,k<4?A:null,.25));mk.push(['Lt',0],['Ln',i-1]);a=j}if(B){const TR=[...T].reverse(),[S,i,j,C]=inn(B,TR),n=S.length;Q=[S,i,C,n];b=T.length-1-j}const h0=P.length;let ti=0,ty=1e9;for(let k=a;k<=b;k++){if(T[k][1]<ty){ty=T[k][1];ti=P.length}add(T[k],z,null,0)}mk.push(['Lh',h0],['Top',ti],['Rh',P.length-1]);if(Q){const[S,i,C,n]=Q;[...C].reverse().forEach((p,k)=>add(p,z,k>3?B:null,.25));mk.push(['Rn',P.length]);for(let k=i-1;k>=0;k--)add(S[k],B.i+1,B,1-k/n);mk.push(['Rt',P.length-1])}}}
 for(let i=1;i<P.length;i++)P[i][2]=P[i-1][2]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);for(const[k,i]of mk)m[k]=P[i][2];P.m=m;return P};
const scan=()=>{const G=[],tp=Cabbage.drawPlant(tmp,{...O0(),grids:G,geo:1});cnt=tp.count;V.all=G.filter(q=>!q.cot&&!q.head&&Math.abs(q.sp)>.7&&q.k>.6).map(q=>{const n=q.NS,M=q.NU>>1,T=q.g[n][M];return{i:q.i,rank:q.rank,sd:q.sp>0?1:-1,h:-T[4],x:Math.abs(T[3])}}).filter(q=>q.h>30);V.L=V.all.filter(q=>q.x>40);HD=headLine(G);V.pairs=[];for(const A of V.L){for(const B of V.all)if(A!==B&&A.sd==B.sd&&B.h>A.h+8){const S=rows(A,0,0).reverse(),T0=rows(B,0,1);let nT=1;while(nT<T0.length&&Math.atan2(-(T0[nT][1]-T0[nT-1][1]),(T0[nT][0]-T0[nT-1][0])*-A.sd)<1.95)nT++;const T=T0.slice(0,nT);let d=1e9,e=0;for(let i=4;i<S.length-3;i++)T.forEach((p,k)=>{const l=Math.hypot(p[0]-S[i][0],p[1]-S[i][1]);if(l<d){d=l;e=k}});let l=0;for(let k=e+1;k<nT;k++)l+=Math.hypot(T[k][0]-T[k-1][0],T[k][1]-T[k-1][1]);if(d<13&&l>36)V.pairs.push([A,B,nT])}if(!HD)for(const B of V.L)if(B.sd!=A.sd&&Math.abs(B.rank-A.rank)<9)V.pairs.push([A,B,0])}RT=null;V.F={};V.P=null;V.pick('leaf')};
const any=a=>a[Math.random()*a.length|0];
V.pick=m=>{const L=V.L.filter(q=>q.sd<0),R=V.L.filter(q=>q.sd>0);let A,B,o;V.off();if((m=='heart'&&!HD||m=='cross')&&V.pairs.length){let nT;[A,B,nT]=any(V.pairs);RT={kind:'cross',A,B,nT};o={kind:'cross',thru:!nT,d:-A.sd,t:'t',n:'n',h:'h',t2:'t2'}}
 else{A=L.length?any(L):null;B=R.length?any(R):null;const lf=A&&(!B||Math.random()<.5);const one=m=='leaf'||!HD;if(one){A=lf?A:B;B=null}RT={kind:one?'leaf':'heart',A,B};o=lf?{d:1,t:'Lt',n:'Ln',h:'Lh',top:'Top',h2:'Rh',n2:'Rn',t2:B?'Rt':0}:{d:-1,t:'Rt',n:'Rn',h:'Rh',top:'Top',h2:'Lh',n2:'Ln',t2:A&&HD?'Lt':0};o.kind=m=='leaf'||!HD?'leaf':'heart'}
 const F={};for(const q of[A,B])if(q)F[q.rank]=V.F[q.rank]||{f:0,v:0,w:0};V.F=F;V.P=null;cut();return o};
const useP=p=>{PP=p;use(p.sc);const o=PM.opt(p);delete o.flex;delete o.sun;delete o.lost;delete o.mouth;delete o.bk;oc=o;V.x=PM.X0(p)};
const ok=p=>p&&plants.includes(p)&&!p.wall&&p.mode=='grow'&&p.t>.75&&!(p.w>0)&&!p.e&&!p.L&&!p.sk&&!p.cut&&PM.press?.p!==p;
const list=(i,x,m=1e9)=>plants.filter(p=>p.sc===i&&ok(p)&&Math.abs(PM.X0(p)-x)<m);
// 换一棵菜；V.pick 之前必须先绑好
const bind=p=>{V.off();useP(p);scan();return V.L.length>0};
V.near=(x,y)=>{let b=null;const f=F,P1=PP;for(const p of list(f,x,90)){if(!bind(p))continue;for(const A of V.L){RT={kind:'leaf',A,B:null};V.F={[A.rank]:{f:0,v:0,w:0}};V.P=null;const q=V.path();for(let i=2;i<q.length-2;i++){const d=Math.hypot(V.x+q[i][0]-x,q[i][1]-y);if(!b||d<b.d)b={d,u:q[i][2],A,p}}}}
 if(b&&b.d<26){useP(b.p);scan();const A=V.L.find(q=>q.rank===b.A.rank)||b.A;RT={kind:'leaf',A,B:null};V.F={[A.rank]:{f:0,v:0,w:0}};V.P=null;b.u=Math.max(10,Math.min(V.len()-7,b.u))}else if(P1&&ok(P1)){useP(P1);scan()}return b};
V.ok=()=>PP&&ok(PP)&&PP.sc===F;
return{V,bind,ok,list,get p(){return PP},tick(){if(PP&&plants.includes(PP)){const f=F;useP(PP);use(f)}},clear(){PP=null;V.off();V.F={}},pickOf:()=>V.pick,setPick(){}}})();
// ================== 青蛙的一天 ==================
const Frog1=(()=>{const abs=Math.abs,hyp=Math.hypot,V=Fg.Veg;let on=0,fs=0,leaveAt=1e9,will=null,q0=null,came=0,bd=[],fd=[],bz=-1e9,huntAt=0,safe=0,hk=null,th0=0,sw=0,swv=0,lx=0,grabbed=null,sd={n:0},lvg=0,cool=0,lit=0,T1=0,psv='',pst=0,ate=0,raid=null,wasRest=0,frz=0;
const E1=()=>!!E.frog,W=()=>scr[fs].w,H=()=>scr[fs].h,X=()=>Fg.X,here=()=>on&&!Fg.gone,busyC=()=>hk&&Worm.FG.st>0,free=()=>here()&&!resting&&!busyC()&&!Fg.busy&&!grabbed&&!lvg&&!RC,onG=()=>Fg.sf=='f';
const setS=i=>{fs=i;use(i);Fg.world(ww,GY);walls()};
// 哪边是真的屏幕边：隔壁有屏幕、角上有巢的那边不爬
function walls(){for(const[k,d]of[['l',1],['r',-1]])Fg.SOL[k]=PM.solid(d,GY-60)&&PM.solid(d,GY-Math.min(GY*.5,220))&&!(Bz.N&&Bz.N.sc===fs&&Bz.N.co===d)?1:0}
// ---- 来 ----
function come(k){if(here()||!E1()||resting||RC||Rite.on&&!Rite.left())return false;const L=scr.map((_,i)=>i),want=k&&k.sc!=null?k.sc:!me.out?me.sc:L[Math.random()*L.length|0];let i=want;const sides=i=>[1,-1].filter(d=>outer(-d,i));const vg=i=>FVg.list(i,0,1e9).filter(p=>{const x=PM.X0(p);return x>160&&x<scr[i].w-160});
 if(!sides(i).length&&!vg(i).length)i=L.find(i=>sides(i).length)??i;setS(i);on=1;lvg=0;bd=[];fd=[];FVg.clear();Fg.reset(W()/2);Fg.world(ww,GY);Fg.free();const v=vg(i),s=sides(i);
 if(v.length&&(!s.length||Math.random()<.35)){FVg.bind(v[Math.random()*v.length|0]);Fg.enter('veg')}else Fg.enter(s.length?s[Math.random()*s.length|0]:1);
 leaveAt=Rn.on||Rn.soon(i)<99?1e9:clk+dz('frogl',300,900);safe=clk+25;came=clk;cnt('青蛙来');log(Fg.beh?'菜后面跳出来一只小树蛙':'一只小树蛙从边上跳进来了');return true}
function gone(t){on=0;hk=null;grabbed=null;FVg.clear();if(t)log(t)}
function leave(now){if(!here())return;if(!lvg){lvg=1;if(grabbed)drop();Fg.HK.ride2=0;sn.ride=0;Fg.leave()}}
// 一场雨抽一次：六成会来，一半雨前到，一半积水后到
function arrivals(){const n=Rn.next;if(n&&n!==q0){q0=n;will=E1()&&!here()&&!Gn.noFrog()&&Math.random()*100<RULE.frog?{sc:n.sc,early:Math.random()<.5}:null;if(here())leaveAt=1e9}
 if(will&&!here()){if(will.early?Rn.soon(will.sc)<16:(Rain.P&&Rain.P.L>1.1||Nt.Pd.st&&Rn.on&&Rain.R&&Rain.R.t>25)){const w=will;will=null;come({sc:Rn.sc!=null&&Rn.on?Rn.sc:w.sc})}else if(!will.early&&Rn.dry<5&&Rn.dry>1)will=null}
 if(here()&&Rn.on)leaveAt=1e9;if(here()&&leaveAt>1e8&&!Rn.on&&Rn.soon(fs)>100&&!q0live())leaveAt=clk+dz('frogl',300,900)}
const q0live=()=>Rn.next&&!Rn.on;
// ---- 打算 ----
const vegOK=()=>FVg.list(fs,X(),700).length>0,beeOK=()=>!!raidOf(),worms=()=>Cr.list.find(w=>w.sc===fs&&w.sf===0&&!w.dead&&!w.out&&w.st!='rise'&&w.st!='flee'&&w.st!='end'&&w.o>3&&abs(w.x-X())<260&&abs(w.x-X())>30&&!Nt.inP(w.x)&&w.x>40&&w.x<W()-40);
const shellOK=()=>sn.st!='gone'&&sn.sc===fs&&!sn.surf&&!sn.naked&&sn.k>.4&&sn.br&&SB.k.st=='crawl'&&!SB.pressed&&!C.mt&&straight()&&!sn.goal&&!SB.k.goal&&sn.x>110&&sn.x<W()-110&&!(sn.run>0)&&!Nt.inP(sn.x);
const riding=()=>on&&Fg.sf=='shell';
const poolOf=()=>{const P=Nt.Pd;if(P.st&&P.st<3&&P.sc===fs&&P.g>.55&&Nt.HT()>3&&!P.busy&&C.act!='bath')return{x:P.x,rx:Nt.RX()};const q=Rain.P;return q&&Rn.sc===fs&&q.L>2.4&&!Rn.on?{x:q.x,rx:Math.min(110,q.w/2)}:null},poolOK=()=>{use(fs);return!!poolOf()};
function raidOf(){const N=Bz.N;if(!N||N.st!='live'||N.sc!==fs||!N.co||N.ds<.12||Bz.stormy())return null;const mm=mix(.27,1,Math.max(-.33,N.ds)),b=Bz.list.filter(b=>b.pose=='back'&&b.al>.6&&b.kind=='guard'&&b.nq&&!b.end).sort((a,b)=>b.nq[1]-a.nq[1])[0];return b?{wx:N.co>0?0:W(),yT:-H()+76*mm+52,b}:null}
function bigBee(){// 采蜜、喝水的蜂飞到一厘米以内
 if(clk<bz||!Fg.calm||Fg.gone||grabbed)return;for(const b of Bz.list){if(b.dead||b.hid||!['forage','drink'].includes(b.kind)||b.pose=='back'||b.al<.9)continue;const v=Fg.lurkAt({x:b.x-OX,y:b.y-OY-GY});if(v[0]>15&&hyp(v[0],v[1])*Fg.K<48&&abs(v[1])<v[0]*2.2){bz=clk+rnd(1200,1800);Fg.snapB(Stg.Hv.real(b));log('青蛙一伸舌头，吃了一只蜜蜂');cnt('青蛙吃蜂');return}}}
Fg.HK.plan=()=>{if(hk&&hk.kind)return'sit';use(fs);if(resting){return restPlan()}if(lvg)return'sit';if(Rn.at(fs,X())>.05){Fg.plan('rain');return 1}
 const q=poolOf(),w=E.worm&&worms(),L=[['sit',34],['jump',24],['call',Nt.isNight()?16:8],['wall',Fg.SOL.l||Fg.SOL.r?3:0],['veg',vegOK()?6:0],['sh',shellOK()?5:0],['worm',w?40:0],['own',E.worm&&!w&&!Cr.list.length?2.5:0],['raid',clk>bz&&beeOK()?3:0],['pool',q?8:0],['cross',scr.length>1?6:0]];let r=Math.random()*L.reduce((a,v)=>a+v[1],0),k='sit';for(const v of L)if((r-=v[1])<=0){k=v[0];break}return run(k)};
function restPlan(){if(!onG())return snz();if(Fg.SOL.l||Fg.SOL.r){Fg.plan('wall');return 1}if(vegOK()){return run('veg')}return'sit'}
const snz=()=>{Fg.snooze();return 1};
function run(k){use(fs);
 if(k=='veg'){const L=FVg.list(fs,X(),700).sort((a,b)=>abs(PM.X0(a)-X())-abs(PM.X0(b)-X())),p=L[Math.random()<.7?0:Math.random()*L.length|0];if(!p||!FVg.bind(p))return'sit';Fg.plan(p.b>.02||p.h>.9?'leaf':Math.random()<.5?'leaf':V.pairs.length&&Math.random()<.4?'cross':'heart');cnt('青蛙上菜');return 1}
 if(k=='sh'){if(!shellOK())return'sit';const r=Math.random();sn.ride=0;Fg.plan(r<.4?'shA':r<.85?'shB':'shC');cnt('青蛙跳壳');return 1}
 if(k=='worm'){const w=worms();if(!w)return'sit';const big=!w.small;if(big&&Math.random()>.3){Fg.HK.wx=w.x;Fg.plan('sit');return 1}Fg.HK.wx=w.x;Fg.HK.wq=1;w.dead=1;w.st='end';w.t=9;Fg.plan(big?'big':'small');cnt('青蛙抓蚯蚓');log(big?'青蛙想试试那条大蚯蚓':'青蛙盯上一条小蚯蚓');return 1}
 if(k=='own'){const big=Math.random()<.5;Fg.HK.wx=null;Fg.plan(big?Math.random()<.3?'big':'look':'small');return 1}
 if(k=='raid'){const r=raidOf();if(!r)return'sit';bz=clk+rnd(1200,1800);const ch=Math.random()<.3,b=Stg.Hv.real(r.b);walls();Fg.nestRaid(r.wx,r.yT,b,ch,()=>{log('青蛙从巢上偷走一只蜜蜂');cnt('青蛙偷蜂');if(ch)Bz.after(()=>here()&&onG()?null:[scr[fs].x0+Fg.X,scr[fs].y0+H()+Fg.y])});log('青蛙往蜂巢那边去了');return 1}
 if(k=='pool'){const q=poolOf();if(!q)return'sit';Fg.dive(q.x,q.rx);cnt('青蛙跳水');return 1}
 if(k=='cross')return hopScreen()?1:'jump';
 return k}
// 去旁边那块屏幕：底边跳过去；上面有屏幕就顺着墙爬上去
function hopScreen(){const s=scr[fs],o=[];for(const d of[1,-1]){const j=nbr(d>0?s.w+6:-6,s.h-20,fs);if(j>=0){const b=scr[j],dy=b.y0+b.h-s.y0-s.h,x=d>0?b.x0-s.x0+rnd(60,Math.min(150,b.w-40)):b.x1-s.x0-rnd(60,Math.min(150,b.w-40));if(abs(dy)<260)o.push([d,x,dy])}}if(!o.length)return false;const v=o[Math.random()*o.length|0];Fg.cross(...v);cnt('青蛙换屏');log('青蛙要跳去旁边那块屏幕');return true}
function rehome(){// 人已经在别的屏幕里了：换成那边的坐标
 if(!here()||lvg||grabbed||Fg.beh)return;const x=Fg.rawX,y=Fg.rawY,s=scr[fs];if(onG()&&!Fg.busy&&(x<-6||x>s.w+6||abs(y)>4)){const gx=s.x0+x,j=scr.findIndex((q,i)=>i!==fs&&gx>q.x0&&gx<q.x1&&abs(q.y0+q.h-(s.y0+s.h+y))<30);if(j<0){if(x<-6||x>s.w+6||y){Fg.shift(Math.max(30,Math.min(s.w-30,x))-x,0,1)}return}const b=scr[j];Fg.shift(s.x0-b.x0,0,1);setS(j)}
 else if(Fg.sf=='wall'&&y<-s.h-20){const gx=s.x0+Math.max(4,Math.min(s.w-4,x)),gy=s.y0+s.h+y,j=scr.findIndex((q,i)=>i!==fs&&gx>=q.x0-2&&gx<=q.x1+2&&gy>q.y0&&gy<q.y0+q.h);if(j>=0){const b=scr[j];Fg.shift(s.x0-b.x0,s.y0+s.h-b.y0-b.h);setS(j)}}}
// ---- 乌鸦和青蛙 ----
function hunt(k){if(!free()||me.out||me.sc!==fs||!free1()||!onG()||C.fq)return false;const force=k===1,catchIt=force?Math.random()<.6:Math.random()<.35;hk={kind:catchIt?(Math.random()<.7?'gulp':'hold'):'miss',seen:0,t:0};if(force)hk.kind=['gulp','hold','miss'][Math.random()*3|0];C.fk=hk.kind;C.fx=()=>Math.max(30,Math.min(W()-30,X()+Fg.fl*(facIn()?20:2)*Fg.K));C.fq='frog';C.big=Math.min(C.big,clk);log('乌鸦盯上了青蛙');cnt('乌鸦抓青蛙');return true}
const facIn=()=>(X()-me.x)*Fg.fl<0;let inn=false;
// 啄下去那一刻青蛙还在不在
const dodge=x=>!here()||!!grabbed||!onG()||abs(C.fx()-x)>34||me.sc!==fs;
function huntStep(d){const G=Worm.FG;if(!hk){if(G.st&&C.act!='frog')G.st=0;if(here()&&!Rn.on&&clk>huntAt){huntAt=clk+rnd(280,340);if(E.crow&&clk>safe&&!me.out&&me.sc===fs&&free()&&onG()&&free1()&&Math.random()<.25)hunt()}return}
 hk.t+=d;if(G.st==1){const v=(G.a[0]-lx)/d;swv+=(-sw*70-swv*5-(abs(v)<900?v*.09:0))*d;sw=Math.max(-1.6,Math.min(1.6,sw+swv*d));if(!hk.got){hk.got=1;sw=swv=0;log('青蛙被乌鸦叼住了')}}lx=G.a[0];
 if(G.st==3){G.st=0;gone('青蛙被乌鸦吃了，等下一场雨再来一只');cnt('青蛙被吃');ate=1;return}
 if(C.act=='frog'){hk.act=1;const nr=abs(me.x-X())<115&&me.sc===fs;if(nr&&!hk.seen&&free()&&Fg.calm&&onG()&&!G.st){hk.seen=1;inn=facIn();Fg.stare()}if(hk.kind=='miss'&&hk.seen==1&&msg=='盯住青蛙'){hk.seen=2;Fg.jumpNow(300);Fg.run(1,me.x)}}
 else if(G.st==1||G.st==2){if(G.st==2){G.st=0;gone('青蛙被乌鸦吃了，等下一场雨再来一只');cnt('青蛙被吃');return}release()}
 else if(hk.act||hk.t>30){if(hk.kind=='miss'&&hk.act){cnt('扑空')}if(hk.seen==1&&here()&&!G.st)Fg.away(1,me.x);hk=null}}
// 从嘴里掉下来
function release(at){const G=Worm.FG,a=at||[...G.a];G.st=0;const f=Fg.AT(AT(),a,GY,th0);if(me.sc!==fs)setS(me.sc);use(fs);Fg.fallFrom(f[0],Math.min(-2,f[1]),th0,0);Fg.run(4,me.x);hk=null;safe=clk+600;huntAt=clk+600}
const AT=()=>inn?[20,-57]:[2,-53];
function save(){if(!hk||Worm.FG.st!=1)return false;const f=F;use(me.sc);const a=Worm.save();if(a){release(a);log('你救下了青蛙');cnt('救青蛙')}use(f);return!!a}
function mouthSvg(){const G=Worm.FG,f=Fg.fl,HH=GY,T2=T/1000;if(G.st==3)return'';if(G.st==1){th0=sw*16+f*4;return Fg.heldSvg({x:G.a[0],y:G.a[1],th:th0,fl:f,cr:G.cr,T:T2,sw,at:AT(),low:cl(1-(HH-19-G.a[1])/22),lk:[Math.sin(T2*3)*1.2,.4]})}
 const nrm=a=>((a+540)%360+360)%360-180,ix=G.b[0]-G.a[0],iy=G.b[1]-G.a[1],L=hyp(ix,iy)||1,ux=ix/L,uy=iy/L,phi=Math.atan2(iy,ix)*DEG,ax=f>0?-21:201,head=Math.cos((th0+ax-phi)/DEG)>=0,want=phi+(head?0:180)-ax,v=G.v,a=Math.min(1,v/.3),e=a*a*(3-2*a),th=th0+nrm(want-th0)*e,s=-15+v*(L+42),A0=AT(),at=[A0[0]+(8-A0[0])*e,A0[1]+(-34-A0[1])*e],lift=9*Math.sin(PI*Math.min(1,v*2.4))*(v<.42?1:0),px=G.a[0]+ux*s*e,py=G.a[1]+uy*s*e-lift,B=G.b,q=(k,o)=>`${n(B[0]-uy*k-ux*o)},${n(B[1]+ux*k-uy*o)}`;
 return`<clipPath id="fgk"><polygon points="${q(-200,0)} ${q(200,0)} ${q(200,400)} ${q(-200,400)}"/></clipPath><g clip-path="url(#fgk)">${Fg.heldSvg({x:px,y:py,th,fl:f,cr:0,slim:e,T:T2,sw:0,at,bl:head?1:0})}</g>`}
// ---- 鼠标 ----
const loc=()=>[mouse[0]-scr[fs].x0,mouse[1]-scr[fs].y0-H()];
function hit(){if(!here()||busyC()||Fg.beh)return false;const m=loc();return hyp(m[0]-X(),m[1]-Fg.y+4)<Math.max(18,MINR)}
let MINR=14;const down=()=>{grabbed={t:0,p:loc(),on:0}};
function up(){const g=grabbed;grabbed=null;if(!g||!here())return;use(fs);if(g.on){drop();return}if(!Fg.wake())Fg.poke(g.p[0])}
function drop(){grabbed=null;use(fs);walls();const m=loc();Fg.letgo();safe=Math.max(safe,clk+6)}
function dragStep(d){const g=grabbed;if(!g)return;if(!here()||resting){if(g.on)drop();grabbed=null;return}let m=loc();if(!g.on){g.t+=d;if(g.t>.22||hyp(m[0]-g.p[0],m[1]-g.p[1])>4){if(riding())sn.ride=0;g.on=Fg.pick(m[0],m[1])?1:0;if(!g.on)grabbed=null;else cnt('拎青蛙')}return}
 const j=scrAt(mouse[0],mouse[1]);if(j!==fs){const a=scr[fs],b=scr[j];Fg.shift(a.x0-b.x0,a.y0+a.h-b.y0-b.h);setS(j);m=loc()}Fg.hold(m[0],Math.min(-10,m[1]))}
Fg.HK.onShell=(x,y)=>shellOK()&&hyp(x-sn.x,y+42*sn.k)<34;Fg.HK.ride=()=>Fg.wait(rnd(8,20),'坐在壳上');Fg.HK.sleepy=()=>resting;
Fg.HK.call=(n1,r)=>{if(E.snd)sd={n:sd.n+1,s:fs,N:n1,r}};
Fg.HK.land=(x,k)=>{use(fs);Wt.hit(fs,x,1.9*k);if(k>.8)for(const b of bd)b.w=0};Fg.HK.off=x=>{use(fs);Wt.hit(fs,x,.6)};
// ---- 旁边出事 ----
const near1=(o,r,t)=>{if(here()&&o.sc===fs&&onG()&&abs(X()-o.x)<r&&free()&&Fg.calm){Fg.away(2,o.x);log(t+'，青蛙吓得跳开')}};
const rolled=s=>{if(here()&&s.i===fs&&onG()&&free()&&(X()-s.x)*Math.sign(s.v)>-6&&abs(X()-s.x)<s.R+34+abs(s.v)*.07&&Fg.calm&&!cool){cool=1.2;Fg.away(1,s.x)}};
const shake=p=>{};const splashed=q=>{};
const onVeg=p=>on&&!Fg.gone&&FVg.p===p&&(Fg.sf=='leaf'||Fg.inLeaf);
// 菜没法待了：先跳开。拔起来的那棵不跳，跟着走
function vegCheck(){const p=FVg.p;if(Fg.sf!='leaf'||!p)return;if(PM.press&&PM.press.p===p)return;if(p.mode!='grow'&&plants.includes(p)&&!p.die&&!p.cut&&!(p.w>0))return;if(!FVg.ok(p)&&!Fg.busy){Fg.down();log('叶子待不住了，青蛙跳下来')}}
// 身上的水珠
function wet(d){const x=X(),I=here()&&!Fg.beh&&!busyC()?Rn.at(fs,x):0;if(I>.05&&Math.random()<I*d*70&&bd.length<11){const u=Math.random()**1.2*.9;if(u<.14&&Math.random()<.4)Fg.blink();bd.push({u,r:rnd(.5,.8),m:rnd(.85,1.35),v:0,w:rnd(.3,2)})}if(!bd.length&&!fd.length)return;
 for(const b of bd){b.r=Math.min(b.m,b.r+I*.3*d);b.w-=d*(b.r>b.m*.95?1.6:.5);if(b.w<0){b.v=Math.min(1.1,b.v+1.5*d);b.u+=b.v*d;if(Math.random()<d*2){b.w=rnd(.1,.6);b.v=0}}for(const c of bd)if(c!==b&&!c.x&&!b.x&&abs(c.u-b.u)<.035){b.r=Math.min(1.5,Math.cbrt(b.r**3+c.r**3));c.x=1;b.w=0}if(b.u>=1){b.x=1;const q=Fg.skin(1);fd.push({x:q[0],y:q[1],v:0,r:b.r})}}bd=bd.filter(b=>!b.x);
 if(['jump','held','leap','fall'].includes(Fg.job)&&bd.length&&Math.random()<d*9){const b=bd.pop(),q=Fg.skin(Math.min(1,b.u));fd.push({x:q[0],y:q[1],v:-60,vx:rnd(-50,50),r:b.r})}for(const f of fd){f.v+=620*d;f.y+=f.v*d;f.x+=(f.vx||0)*d}fd=fd.filter(f=>f.y<-1)}
const beads=()=>{let s='';for(const b of bd){const q=Fg.skin(Math.min(1,b.u)),r=b.r;s+=`<ellipse cx="${q[0].toFixed(2)}" cy="${q[1].toFixed(2)}" rx="${r.toFixed(2)}" ry="${(r*1.15).toFixed(2)}" fill="#DDF0F7" fill-opacity=".55" stroke="#2F4A1E" stroke-opacity=".35" stroke-width=".25"/><circle cx="${(q[0]-r*.3).toFixed(2)}" cy="${(q[1]-r*.4).toFixed(2)}" r="${(r*.32).toFixed(2)}" fill="#fff"/>`}for(const f of fd)s+=`<ellipse cx="${f.x.toFixed(1)}" cy="${f.y.toFixed(1)}" rx="${(f.r*.8).toFixed(2)}" ry="${(f.r*1.25).toFixed(2)}" fill="#CFE6F0" fill-opacity=".9"/>`;return s};
// ---- 每一帧 ----
function step(d){arrivals();if(!on)return;const f0=F;use(fs);Fg.world(ww,GY);if(!E1()&&!lvg)leave();
 if(Fg.gone){gone(lvg?'青蛙跳走了':'');use(f0);return}
 T1+=d;cool=Math.max(0,cool-d);if((lit-=d)<0){lit=.5;walls();
  if(free()&&Fg.calm){if(riding()&&(!(sn.st!='gone'&&sn.sc===fs&&!sn.surf&&!sn.naked&&!C.mt&&!SB.pressed&&(sn.br?SB.k.st=='crawl'&&straight():['sunIn','sunOut','crawl'].includes(sn.st)))||!me.out&&me.sc===fs&&abs(me.x-X())<120)){sn.ride=0;Fg.away(1,sn.x)}
   else if(!Rn.on&&Nt.lit(fs,0,X())>.12&&!riding()){Fg.away(2,null);if(onG())log('太阳晒过来，青蛙躲开了')}
   else if(onG()&&Nt.Pd.busy&&Nt.Pd.sc===fs&&abs(X()-Nt.Pd.x)<Nt.RX()+20)Fg.away(2,Nt.Pd.x);
   vegCheck();bigBee()}
  if(!riding())sn.ride=0;if(resting!==wasRest){wasRest=resting;if(!resting)Fg.wake()}
  if(free()&&clk>leaveAt)leave()}
 dragStep(d);huntStep(d);if(!on){use(f0);return}use(fs);
 if(Worm.FG.st>0&&hk){use(f0);return}
 if(FVg.p)FVg.tick();{const m=loc();Fg.mouse(hyp(m[0]-X(),m[1]-Fg.y)<130?m:null)}
 Fg.step(d);rehome();use(fs);wet(d);use(f0)}
function draw(){if(!on)return null;const f0=F;let v=null;if(Worm.FG.st>0&&hk){use(me.sc);const h=mouthSvg();v={h:g2(OX,OY,h),x:OX+Worm.FG.a[0],y:OY+Worm.FG.a[1],lf:0,cz:0}}
 else if(!Fg.gone){use(fs);const il=Fg.inLeaf?1:0;const vp=onVeg(FVg.p||0)?FVg.p:null,dy=vp&&vp.mode!='grow'&&vp.mode!='dead'?PM.pos(vp)[1]-GY:0;v={h:g2(OX,OY+GY+dy,Fg.svg()+beads()+Fg.over()),x:OX+X(),y:OY+GY+Fg.y+dy,lf:il&&!Fg.beh&&FVg.p?FVg.p.id:0,cz:V.cz,bh:Fg.beh?1:0}}use(f0);return v}
return{come,leave,hunt,save,dodge,hit,down,up,drop,step,draw,near1,rolled,shake,splashed,riding,here,held:()=>!!(grabbed&&grabbed.on),free,vegOK:()=>{use(fs);return vegOK()},shellOK,beeOK,poolOK,onVeg,inPool:i=>here()&&fs===i&&onG()&&Nt.Pd.sc===i&&abs(X()-Nt.Pd.x)<Nt.RX()+14,get snd(){return sd},get sc(){return fs},set minr(v){MINR=v},get hk(){return hk},get lvg(){return lvg},set safe(v){safe=v},set bz(v){bz=v},
 do(k){use(fs);const m={call:'call',wall:'wall',leaf:'veg',shell:'sh',nest:'raid',pool:'pool',worm:'own'}[k];if(k=='nest')bz=-1e9;if(!onG()){Fg.down();return}Fg.act1([]);const v=run(m);if(v!==1)Fg.plan(v)},
 screens(map,old){if(!on)return;const j=map[fs]??-1;if(grabbed)grabbed=null;hk=null;Worm.FG.st=0;FVg.clear();const x=old[fs]?Fg.rawX/old[fs].w:.5;setS(j<0?0:j);const k=Math.max(40,Math.min(ww-40,x*ww));lvg=0;Fg.reset(k);Fg.world(ww,GY);Fg.free()},
 reset(){on=0;hk=null;grabbed=null;will=null;q0=null;bd=[];fd=[];leaveAt=1e9;lvg=0;bz=-1e9;huntAt=safe=0;FVg.clear();sn.ride=0}}})();
