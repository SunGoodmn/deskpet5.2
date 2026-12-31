# 在 frog8/act.js 上加：拎、松手落下、粘墙/粘叶、点了逃跑、进出场、淋雨、跳水坑、看鼠标、睡觉
s=open('../frog8/act.js').read()
def R(a,b,c=1):
    global s
    assert s.count(a)==c,(s.count(a),a[:90]);s=s.replace(a,b)
R("return{name:'jump',dur:tot,f(t){","return{name:'jump',dur:tot,off:A+B,land:A+B+T,f(t){")
R("if(!this.ld){this.ld=1;const a=fly(T),h=here();","if(!this.ld){this.ld=1;const a=fly(T),h=here();if(tg.leaf==null&&tg.shell==null&&!tg.th)HK.land(X,1);")
R("let pose=base(),last={};",r'''
// ==== 鼠标、进出场、天气 ====
const HK={land(){},off(){}};let M=null,gone=0,beh=0;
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
function letgo(){if(!job||job.name!='held')return;const n=Veg.near&&Veg.x>0?Veg.near(X,Y-8):null;let tg=null;if(n&&n.d<26)tg={leaf:{u:n.u}};else if(Y<-34&&(X<40||X>W-40)){const r=X>W/2;tg={x:r?W:0,y:Y,th:r?-90:90}}Q=tg?[stick(tg),wait(rnd(2.5,4),tg.leaf?'蹲在叶子上':'粘得牢牢的'),toG(tg.leaf?80:55,tg.leaf?130:95,tg.leaf?.6:.25),wait(1.2)]:[fall(),wait(rnd(.8,1.6),'没事，蹲好了')];job=null}
// 进场：侧边跳进来 / 菜后面跳出来；离场：从近的那边跳出去
function enter(k){gone=0;Q=[];job=null;SF='f';PER=null;Y=0;TH=0;if(k=='veg'){X=Veg.x+rnd(-8,8);fl=X<W/2?1:-1;beh=1;push(wait(.9,'菜后面有动静'),toG(105,135,.55),wait(1.2,'从菜后面跳出来了'))}else{const s=k||(Math.random()<.5?1:-1);fl=s;X=s>0?-34:W+34;push(wait(.5,'快下雨了'),jump(235,44),wait(rnd(.3,.6),'从侧边跳进来'),jump(200,44),wait(1.2,'到了'))}}
function leave(){const w=X>W/2?1:-1,go=()=>({name:'near',dur:0,f:()=>base(),end(){if(X<-30||X>W+30){gone=1;Q=[wait(1e9)];msg='跳走了';return}Q.unshift(...(fl!=w?[turn(),wait(.2)]:[]),jump(D.far*50/K,42),wait(.12,'雨停了，走了'),go())}});act1([...(SF!='f'?[toG()]:[]),wait(.5,'雨停了，看看四周'),go()])}
// 跳进水坑：蹲到坑边，跳进去泡一会儿，再跳出来
function dive(px,rx){const near=()=>({name:'near',dur:0,f:()=>base(),end(){const s=X<px?-1:1,x=px+s*(rx+16),q=[],e=x-X;if(abs(e)>20){if(e*fl<0)q.push(turn());q.push(jump(max(45,min(D.far*50/K,abs(e)/K))),wait(.25),near())}else{if((px-X)*fl<0)q.push(turn());q.push(wait(.7,'盯着水坑'),jump(max(60,abs(px-s*12-X)/K),50),wait(2.6,'泡一会儿',(t,q)=>{q.y=3+.8*sin(t*2.2)}),{name:'near',dur:0,f:()=>base(),end(){const d=X<W/2?1:-1,L=[];if(d!=fl)L.push(turn());L.push(jump((rx+44)/K,46),wait(1.6,'跳出来了'));Q.unshift(...L)}})}Q.unshift(...q)}});act1([...(SF!='f'?[toG()]:[]),near()])}
// 睡觉：只在墙上、菜叶上，闭着眼
const snooze=()=>({name:'sleep',dur:1e9,f(t){const q=base(),u=ss(0,.8,t);msg='趴着睡着了';q.y=3*u;q.rot=4*u;o.bl=u;o.still=1;o.th=0;o.br=.5-.5*cos(t*PI*2/3.8);return Frog.plant(q)}});
// 淋雨：抬着头，眯着眼，很舒服
const bask=()=>{const n=rnd(3,5);return wait(n,'抬着头淋雨，很舒服',(t,q)=>{const u=ss(0,.6,t)*ss(0,.4,n-t);q.rot=-10*u;q.y=-2*u;o.lk=[.5*u,-1.2*u];o.bl=max(.45*u,o.bl||0)})};
let pose=base(),last={};''')
R("function plan(m){fl0=fl;const r=Math.random();if(m=='auto')","function plan(m){fl0=fl;const r=Math.random();if(m=='free'){if(SF!='f'){push(wait(rnd(2,4),'粘着歇一会儿'),toG(),wait(1));return}m=r<.6?'sit':r<.85?'jump':'call'}if(m=='rain'){push(bask());if(r<.4)push(call(),wait(.8));else if(r<.7){hop();push(wait(.5))}return}if(m=='auto')")
R("if(job.t>=job.dur){const e=job;","if(job.off&&!job.o1&&job.t>=job.off){job.o1=1;HK.off(X)}if(job.land&&!job.l1&&job.t>=job.land){job.l1=1;HK.land(w2([q.x||0,0])[0],1)}if(beh&&job.name=='leap'&&!job.bh){job.bh=1;job.bt=1.0}if(beh&&job.bt&&job.t>job.bt)beh=0;if(job.t>=job.dur){const e=job;")
R("'climb','slip'].includes(e.name)","'climb','slip','fall'].includes(e.name)")
R("function svg(){const u=","function svg(){if(gone)return'';if(M&&job&&['sit','near'].includes(job.name)||M&&!job){const p=fi(here(),M),e=[37,-57],dx=p[0]-e[0],dy=p[1]-e[1],l=hypot(dx,dy)||1,v=1-ss(85,110,l*K);if(v>0){mk[0]+=(1.6*dx/l*min(1,l/14)-mk[0])*.3;mk[1]+=(1.5*dy/l*min(1,l/14)-mk[1])*.3;mv=min(1,mv+.12)}else mv=max(0,mv-.08)}else mv=max(0,mv-.08);const u=")
R("lk:last.lk||lk,sac","lk:mv>0?m2(last.lk||lk,mk,mv):last.lk||lk,sac")
R("split:!!last.qf&&!!wm","split:!!last.qf&&!!wm")
s=s.replace("let M=null,gone=0,beh=0;","let M=null,gone=0,beh=0,mv=0;const mk=[0,0];")
R("return{D,step,svg,","""const BKP=[[37,-66],[29,-60],[15,-57],[0,-49],[-12,-40],[-20,-32],[-27,-22],[-33,-12]],skin=u=>{const i=min(BKP.length-2,Math.floor(u*(BKP.length-1))),k=u*(BKP.length-1)-i,p=m2(BKP[i],BKP[i+1],k);return w2(Frog.at(pose,[p[0]+1,p[1]+3]))};
return{HK,pick,letgo,poke,enter,leave,dive,skin,snooze(){Q=[snooze()];if(calmJ())job=null},stickTo(tg){Q=[stick(tg)];job=null},fallFrom(x,y,th,v){SF='f';PER=null;gone=0;HL.x=x;HL.y=y;HL.sw=0;seat(th);Q=[fall(v||0)];job=null},run(n,x0){Q.push(away(n,x0))},wake(){if(job&&job.name=='sleep'){Q=[wait(.7,'醒了，眨眨眼',t=>{o.bl=bell(t/.7)*.8}),wait(1.5)];job=null;bk=0;return true}},blink(){bk=0},hold(x,y){HL.mx=x;HL.my=y},mouse(p){M=p},free(){mode='free'},rainy(v){mode=v?'rain':'free';if(v&&calmJ()&&SF=='f'){Q=[];job=null}},get gone(){return gone},get beh(){return beh},step,svg,""")
R("get inLeaf(){return SF=='leaf'||!!last.inl}","get inLeaf(){return beh||SF=='leaf'||!!last.inl}")
R("reset(x){X=x;","reset(x){gone=beh=0;X=x;")
open('act.js','w').write(s)
