# 从各预览页取出定稿的动作，改成世界里能用的模块，写成 acts.js（只在改动作时需要重跑，依赖 /home/claude 下的预览源码）
import re
R='/home/claude/'
def cut(s,a,b): i=s.index(a);return s[i:s.index(b,i)]
def rp(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:110]);return s.replace(a,b)
rd=lambda p:open(R+p).read()
out=[]
# ───── 睡觉
S=cut(rd('sleep/sleep.js'),"const K=[[0,36","function play(from=0)")
S=rp(S,"if(wg>0){s.st=1;s.sw=Q.wdir+1.5*tr;s.F=1-smooth(wg);s.w=0;s.m=1}","if(wg>0){s.ow=smooth(wg);s.ost=1;s.osw=tr}")
i=S.index("nap=()=>");j=S.index("untuck=()=>");S=S[:i]+"nap=()=>{const o=J(1e9,(u,t,s,dt)=>{st=5;if(!resting)left-=dt;msg='睡着了';pose2(s,{lid:1,leg:1,pf:1,z:1,br:bre(t)*ease(left*2)});if(left<=0)o.dur=0});return o},\n"+S[j:]
S=rp(S,"msg='犯困：","st=1;msg='犯困：");S=rp(S,"msg='收起一只脚","st=2;msg='收起一只脚");S=rp(S,"msg='半睁着眼","st=3;msg='半睁着眼");S=rp(S,"msg=u<.45?'头往后转'","st=4;msg=u<.45?'头往后转'");S=rp(S,"msg='醒了，头滑出来'","st=6;msg='醒了，头滑出来'")
out.append("const Zz=(()=>{const Q={drow:1.6,wait:2.5,tuck:2,puff:70,low:6,br:3.8,sout:1.1,shold:2,wdir:4,ldir:66};let left=0,st=0;\n"+S+"""
const wakeUp=()=>[untuck,openE,stretch,shakeIt,()=>{st=0;return null}];
return{get st(){return st},set st(v){st=v},get left(){return left},stretch:()=>[()=>{const j=stretch();j.str=1;return j},shakeIt],
plan(T1){left=T1;st=1;log('乌鸦打瞌睡了');return[drowsy,legUp,doze,tuck,nap,...wakeUp()]},
wake(k=0){if(!st||st>5)return;if(st==5)left=Math.min(left,k||.25);else if(st==4){left=.1}else{const a=st;st=0;job=null;seq=a>1?[openE,shakeIt]:[shakeIt]}}}})();""")
# ───── 洗澡
B=rd('bath/bath.js')
W=cut(B,"let SH=[];const sheet","// ───── 动作")+cut(B,"let wet=0,dry=0,nR=2","let endK=1;")
W=rp(W,"q('wd').innerHTML=sheets()+m+","return[sheets()+m+").replace(' opacity=".85"/>`;q(\'ws\').innerHTML=sp}',' opacity=".85"/>`,sp]}')
assert "return[sheets()" in W and "`,sp]}" in W
W=rp(W,"const hopOut=()=>{const d=Pd.x+RX()+46<ww-20&&(face>0||Pd.x-RX()-46<20)?1:-1;","const hopOut=()=>{const d=Pd.x+RX()+46<ww-20&&(face>0||Pd.x-RX()-46<20)?1:-1;Pd.busy=0;")
W=rp(W,"msg='猛抖一下，把水甩掉'","dry=1;msg='猛抖一下，把水甩掉'")
out.append("""const Bath=(()=>{const Q={len:3,sub:33,vol:100,high:100},{Pd,HT,RX,RY,WY,inP,ripple}=Nt;let wT=90,SC=0,sipping=0;
"""+W+"""
const edge=()=>{const d=me.x<Pd.x?1:-1,a=x=>x>26&&x<ww-26,x1=Pd.x-d*(Pd.w*25+10);return a(x1)?[x1,d]:[Pd.x+d*(Pd.w*25+10),-d]};
const come=()=>{const[x1,d]=edge();return[...goSide(inW(x1),d,'走到水坑边上'),()=>Pd.st==1&&Pd.g<.9?({dur:1e9,step(){msg='在水边等着';const s=stand();s.sx=face;s.p=[me.x,GY];body(s,UP);if(Pd.st!=1||Pd.g>.9)this.dur=0;return s}}):null,()=>{if(!Pd.st||Pd.sc!==me.sc)seq=[];return null}]};
const sp=(i,w)=>()=>{const j=sip(i,w);j.sip=1;return j};
return{get wet(){return wet},set wet(v){wet=v},wash:()=>job&&job.wsh,
plan(){SC=me.sc;nR=Math.random()<.5?2:3;rd=0;C.bathAt=clk;wT=rnd(60,120);log('乌鸦去洗澡');cnt('洗澡');const w=()=>{const j=wash();j.wsh=1;return j};
 return[...come(),()=>look2(1.9,'左右看看，有没有危险'),sp(0),sp(1),()=>{Pd.busy=1;dry=0;return wade(Pd.x+4*face,'一步一步蹚进水里')},()=>look2(1.7,'站在水里，再左右看看'),sp(0,1),sp(1,1),squat,...Array.from({length:nR},(_,i)=>i?[pause,w]:[w]).flat(),rise,hopOut,shakeOff,()=>{Pd.busy=0;dry=1;C.big=clk;C.fromBath=clk;const d=me.x>ww/2?-1:1;return Math.random()<.5?(face===d?null:flip(d)):null},
  ()=>{const fl=Math.random()<.5,d=face,r=d>0?ww-me.x:me.x;if(fl&&r>200)return wrapF(fly(inW(me.x+d*rnd(180,Math.max(190,r-60))),GY),'飞走了，一路滴水');const e=r>150?d:-d;if(e!==face){seq.unshift(()=>flutterTo(inW(me.x+e*110),GY,'小飞一段'));return flip(e)}return flutterTo(inW(me.x+e*110),GY,'小飞一段')},()=>{wm='接着走路，边走边滴水';return walk(inW(me.x+face*60))}]},
drink(){SC=me.sc;log('乌鸦来喝水');return[...come(),()=>look2(1.9,'左右看看，有没有危险'),sp(0),sp(1),sp(0)]},
// 被点了：停一下看你，甩你一身水
splash:()=>J(1.7,(u,t,s,dt)=>{msg='停下来看你一眼，甩你一身水';SQ(1,lerp(LO,{P:2,x:40,y:-103,R:0},ease(t/.3)*ease((1.7-t)/.3)),s);const e=ease((t-.6)/.15)*ease((1.35-t)/.2);s.ps=46*ease(t/.25)*ease((1.7-t)/.25);s.ro=30*e*sin(t*74);s.pf=.75+.4*e;s.F=mix(1,.3,e);s.w=.19-.19*cos(t*16*PI);s.wd=.09;s.m=.9;s.an=50;V.ab=80;V.af=110;if(e>.4&&per(t,dt,40)){const p=TBw(s,[rnd(-30,40),rnd(-70,-30)]);burst(p[0],p[1],7,rnd(-60,60),30,rnd(260,430),1.5)}},()=>setWing(1)),
step(d,s){const f=F;use(SC);waterStep(d);use(f);if(dry)wet=Math.max(0,wet-d/wT);if(s&&wet>.35&&dry&&!me.wl&&s.p&&GY-s.p[1]>-3&&Math.random()<d*14*wet){SC=me.sc;drip(s)}},
draw(){if(!WD.length&&!MS.length&&!SH.length&&!spots.length)return'';const f=F;use(SC);const[a,b]=waterDraw(),o=g2(OX,OY,b+a);use(f);return o},reset(){WD=[];MS=[];SH=[];spots=[];wet=0}}})();""")
# ───── 理毛
P=rd('preen/preen.js')
W=cut(P,"let FK=[],TB2=[]","const stay=(d,m)")
W=rp(W,"PIN[k])","PIN[k])") if 0 else W
out.append("""const Preen=(()=>{const Q={puff:70,hz:13,str:3,sd:1,flake:100,puf:100,sc:9,neck:64},pick=a=>a[Math.random()*a.length|0];let SC=0;
"""+W+"""
const ACT={chest,wing:wingP,tail:tailP,scratch,pw:()=>pinA('w'),pt:()=>pinA('t')},rdy=k=>PIN[k].p<1&&(PIN[k].gl??1)>=1;
return{rdy,fluff,plan(){SC=me.sc;FK=[];TB2=[];log(rdy('w')||rdy('t')?'乌鸦理毛，掐羽管':'乌鸦理毛');cnt('理毛');const L=['chest','wing','tail','scratch'].sort(()=>Math.random()-.5).slice(0,3);if(rdy('w'))L.splice(L.indexOf('wing')+1||1,0,'pw');if(rdy('t'))L.push('pt');const o=[fluff];L.forEach((a,i)=>{if(i)o.push(glance);o.push(()=>{const j=ACT[a]();if(a[0]=='p')j.beak=1;return j})});o.push(rouse,()=>{C.big=clk;C.preen=clk;return null});return o},
fix(){for(const k of['w','t']){const p=PIN[k];p.slv=p.hold=null;p.lo=p.wb=0;if(p.p<1){p.p=p.p>=.78?.78:p.p>=.5?.5:0;p.ed=PIN.e(p.p)}}},
step(d){const f=F;use(SC);flakeStep(d);pinStep(d);use(f)},draw(){if(!FK.length&&!TB2.length)return'';const s=scr[SC];return s?g2(s.x0,s.y0,flakes()):''}}})();""")
# ───── 掉羽毛
X=rd('feather/feather.js')
W=cut(X,"let FE=[],HF=null,uid=0;","// 快进：空着");i=W.index("// 一根羽毛：C 中线");j=W.index("function feathers()");W=W[:i]+W[j:]
W=rp(W,"function shed(k,root,a,vx,wash){const L=LEN(k),f={","function shed(k,root,a,vx,wash){const L=LEN(k),f={sc:F,")
W=rp(W,"function featherStep(d){for(const f of FE){","function featherStep(d){for(const f of FE){use(f.sc);")
W=rp(W,"return FE.map(f=>`<g opacity=","return FE.map(f=>`<g transform=\"translate(${scr[f.sc].x0} ${scr[f.sc].y0})\" opacity=")
W=rp(W,"if(!dn&&s.off&&u>.42){dn=1;const G","if(!dn&&s.off&&u>.42){dn=1;GEO(s);const G")
W=rp(W,"const pick=a=>a[Math.random()*a.length|0];","") if "const pick=" in W else W
W=rp(W,"while","while",W.count("while"))
out.append("""let HC=null;const GEO=s=>{HC=HC||make(document.createElementNS('http://www.w3.org/2000/svg','g'));draw(HC,s)};
const Fe=(()=>{const wrapF=(j,txt,on)=>{const st=j.step;j.step=(t,d)=>{const s=st.call(j,t,d);msg=txt;on&&on(t/j.dur,s,t);return s};return j};const Q={fA:46,fB:110,ang:16,sp:1.5,cone:20,up:85,arc:15,slip:8,lie:40,neck:64,joy:100,Tm:15,sT:30},GAP=2400,GROW=3000,FS={w:{st:0,t:0},t:{st:0,t:0}};
"""+W+"""
const mark=k=>()=>{FS[k]={st:1,t:0};C.big=clk;return null};
const show=(k,st)=>{const P=PIN[k];if(st==1){P.p=1;P.gl=1;if(k=='w'){DROP.w=[Math.max(0,slot.w)];DROP.gw=1}else{DROP.t=[slot.t];DROP.gt=1}}else{if(k=='w'){DROP.w=[];DROP.gw=0}else{DROP.t=[];DROP.gt=0;PIN.geo.t.i=slot.t}}};
const drop=cawIt=>{if(HF){const h=HF,w=L2W(snap,[h.x,h.y]),a=snap.sx>0?h.a:PI-h.a;HF=null;const f=shed(h.k,[w[0]-cos(a)*LEN(h.k)*.5,w[1]-sin(a)*LEN(h.k)*.5],a,face*12,6);f.ph=0}if(LS&&snap)release(snap,'shake');LS=null;CUR=null};
return{FS,slot,get FE(){return FE},get HF(){return HF},get LS(){return LS},drop,left:()=>['w','t'].filter(k=>!FS[k].st),
plan(){const L=['w','t'].filter(k=>!FS[k].st);if(!L.length)return[];const k=L[Math.random()*L.length|0],big=Math.random()<.5,m=big?'walk':['fly','mid','shake'][Math.random()*3|0],to=()=>flipTo(me.x<ww/2?1:-1);log('乌鸦掉了一根'+NAME(k));cnt('掉羽毛');
 if(m=='walk')return[to,()=>strl('溜达',t=>t>.9),()=>{loosen(k,1);FS[k]={st:1,t:0};return null},dragWalk,...PLAY(),mark(k)];
 if(m=='fly')return[to,()=>{loosen(k,0,3);FS[k]={st:1,t:0};return stay(2.2,'一根羽毛松了，只露出一小截')},()=>strl('一根羽毛松了，只露出一小截',t=>t>1.4),()=>flyOff(k)(),mark(k)];
 if(m=='mid')return[to,midFly(k),mark(k)];
 return[to,()=>{loosen(k,0,3);FS[k]={st:1,t:0};return stay(1.4,'一根羽毛松了')},rouse,()=>stay(.3,'抖掉了'),...PLAY(),mark(k)]},
shake:()=>[rouse,()=>{CUR=null;return null}],glance2,
// 空着 → 冒羽管 → 长长 → 等它自己掐开
age(d){for(const k of['w','t']){const s=FS[k];if(!s.st)continue;if(s.st==1){s.t+=d;if(s.t>GAP){s.st=2;s.t=0;show(k,2);Object.assign(PIN[k],{p:0,lo:0,wb:0,ed:1,pop:0,pv:0,slv:null,hold:null,gl:0})}}else if(s.st==2){s.t+=d;PIN[k].gl=Math.min(1,Math.round(ease(s.t/GROW)*200)/200);if(s.t>=GROW){s.st=3;PIN[k].gl=1}}else if(PIN[k].p>=1){s.st=0;log('羽管全掐开了，新羽毛长好了')}}},
save:()=>({w:[FS.w.st,Math.round(FS.w.t),PIN.w.p,slot.w],t:[FS.t.st,Math.round(FS.t.t),PIN.t.p,slot.t]}),
load(o){for(const k of['w','t']){const[a,b,c,e]=o&&o[k]||[0,0,1,k=='w'?-1:3];FS[k]={st:a,t:b};slot[k]=e;Object.assign(PIN[k],{p:1,gl:1,lo:0,wb:0,ed:1,pop:0,pv:0,slv:null,hold:null});if(k=='w'){DROP.w=[];DROP.gw=0}else{DROP.t=[];DROP.gt=0}if(a==1)show(k,1);if(a>1){show(k,2);PIN[k].p=a==3?c:0;PIN[k].ed=PIN.e(PIN[k].p);PIN[k].gl=a==3?1:Math.min(1,ease(b/GROW));if(a==3&&c>=1)FS[k].st=0}}},
body(s,d){if(LS){if(snap&&snap.sx*s.sx<0)LS.kick=(LS.kick||0)-1.6;looseStep(s,d);if(LS&&LS.big&&LS.t>LS.T&&Math.abs(s.sx)>.98)release(s,'slip')}holdStep(s,d)},
step(d){const f=F;featherStep(d);use(f)},draw(){return FE.length?feathers():''},reset(){FE=[];HF=LS=CUR=null}}})();""")
# ───── 晒太阳、贴墙晒
Y=rd('sun/sun.js');Wh=rd('wall/index.html')
W=cut(Y,"function sunPose(s,{","const gone=()=>")
W=rp(W,"const stay=(d,m)=>J(d,(u,t,s)=>{msg=m;body(s,UP)});","")
i=W.index("const bask=(d,hs)=>");j=W.index("const shift=()=>");W=W[:i]+"""let start=0,hs=1,left=0,end=0,flat=0;
const bask=d=>{let bk=rnd(2,4),r=0;start=0;return J(d,(u,t,s,dt)=>{r+=((start>0?1:0)-r)*Math.min(1,dt*(start>0?14:3));start=Math.max(0,start-dt);msg=start>0?'合上嘴，看你一眼，叫一声':'背朝太阳，翼尖对着太阳，张着嘴一动不动';sunPose(s,{e:1,m:1-ease(r*1.3),t,hs,look:r});if(r<.1&&t>bk){const v=(t-bk)/.35;s.ll=Math.max(s.ll,sin(PI*cl(v)));if(v>1)bk=t+rnd(2.5,5)}})};
"""+W[j:]
W=rp(W,"const shift=()=>J(1.6,(u,t,s)=>{","const shift=()=>{const a=hs;return J(1.6,(u,t,s)=>{");W=rp(W,"hs:mix(1,-1,k),ow:1-.3*b*b,t:0});s.th+=1.1*sin(t*9)*b});","hs:mix(a,-a,k),ow:1-.3*b*b,t:0});s.th+=1.1*sin(t*9)*b},()=>{hs=-a})};")
W=rp(W,"m:1-ease(t/.4),hs:-1,","m:1-ease(t/.4),hs,");W=rp(W,"let start=0;\nconst dead","const dead")
w2=cut(Wh,"let tap=0,wing0=0;","function play(){")
out.append("""const Bask=(()=>{const Q={open:100,slip:35},UPF=()=>me.wl>0?-1:1;
"""+W+w2+"""
const lim=j=>{const st=j.step;j.step=(t,d)=>{const s=st.call(j,t,d);left-=d;if(t>2.5&&(Nt.litMe()<.22||left<=0||!E.sun)){end=1;j.dur=0}return s};return j};
const loop=()=>{if(end)return null;const j=lim(bask(rnd(24,42)));j.bask=1;seq.unshift(()=>end?null:shift(),loop);return j};
const fin=()=>{C.big=clk;C.fromBath=-1e9;C.preenSoon=clk+rnd(2,6);return null};
return{squint,poke(){if(job&&job.wall)tap=1;else{start=job&&job.flat?2.2:1.5;cawT=T+(job&&job.flat?450:300)}},
plan(){const L=Nt.Lt,sd=L.x>me.x?1:-1;left=rnd(70,170);end=0;hs=1;flat=Math.random()<.2;L.used=1;log(flat?'乌鸦趴下来晒太阳':'乌鸦去晒太阳');cnt('晒太阳');return[()=>Math.abs(L.x-me.x)>280?(sd!==face?flip(sd):null):null,()=>Math.abs(L.x-me.x)>280?wrapF(fly(inW(L.x-sd*70),GY),'看到光斑，飞过去'):null,...goSide(inW(L.x-sd*14),sd,'看到光斑，走进去'),()=>{if(Nt.litMe()<.2)seq=[];return null},squint,()=>{wm='挪两步，找个舒服的位置';return walk(inW(me.x+face*rnd(9,15)))},()=>face===Nt.side()?flip(-Nt.side()):null,...(flat?[lie,()=>{const j=lim(dead(1e3));j.flat=j.bask=1;return j},getUp]:[down,loop,up]),rouse,fin]},
wall(){left=rnd(70,170);end=0;tap=0;Nt.Lt.used=1;log('乌鸦贴着墙晒太阳');cnt('晒太阳');return[squint,cling,()=>{const j=lim(wbask(1e3));j.bask=j.wall=1;return j},unCling,rouse,fin]}}})();""")
# ───── 蚯蚓
O=rd('worm/worm.js')
W=cut(O,"const NN=22,BKL=","function play()")
W=rp(W,"},()=>{RP.shift()});","},()=>{RP.shift()});",2) if W.count("},()=>{RP.shift()});")==2 else W
out.append("""const Worm=(()=>{const Q={snap:10,live:60,stomp:40,len:1,thk:.09,wig:100,sets:3,shake:100,neck:64};let SC=0;
"""+W+"""
return{plan(only){const r=p=>Math.random()*100<p,kind=only||(r(Q.snap)?'snap':!r(Q.live)?'dead':r(Q.stomp)?'stomp':'shake');SC=me.sc;Object.assign(WM,{hole:0,em:0,D:0,q:9,a:0,stub:0,ct:1,back:0,st:0,L0:Q.len*50,dir:Math.random()<.5?'head':'tail'});RP=[];bits=[];log('乌鸦拽出一条蚯蚓');cnt('蚯蚓');const d=me.x+face*95<20||me.x+face*95>ww-20?-face:face;
 const o=[()=>d!==face?flip(d):null,()=>{cur={...UP};return tug(kind)}];if(kind=='shake')o.push(()=>watch(1.5,'蚯蚓劲很大，把头拽得一歪一歪'),...Array.from({length:Q.sets},(_,i)=>()=>shakeJ(i,Q.sets)),()=>watch(.5,'不动了'),()=>peek('歪头确认一下'),eat);
 else if(kind=='dead')o.push(()=>watch(.5,'软塌塌挂着'),()=>peek('歪头看看，不动了'),eat);else if(kind=='snap')o.push(()=>watch(.6,'嘴里只剩半截'),lookHole,eat);
 else o.push(()=>watch(1.1,'还挺有劲，换个办法'),layDown,stamp,rip,eatHalf,second,eat);o.push(()=>{WM.hole=0;RP=[];return calm(.8,'接着溜达')});return o},
get on(){return WM.hole||RP.length||bits.length||WM.stub>0},step(d,s){if(s)WM.bk=d2=>beakAt(s,d2);if(!this.on)return;const f=F;use(SC);wormStep(d);use(f)},reset(){WM.hole=0;WM.stub=0;RP=[]},
draw(){if(!this.on||!WM.bk||!scr[SC])return'';const f=F;use(SC);const h=wormDraw()+bitsDraw(),o=g2(OX,OY,`<g clip-path="url(#flc)">${h}</g>`),c=`<clipPath id="flc"><rect x="-200" y="-400" width="${ww+400}" height="${GY+400}"/></clipPath>`;use(f);return c+o}}})();""")
# ───── 藏种子
Z=rd('cache/cache.js')
W=cut(Z,"const Sd={x:0","function plant(){")+cut(Z,"const HOLD={P:-3","const grow=(d,txt)")+cut(Z,"const digUp=()=>","const say=(f,m)")+cut(Z,"const alarm=()=>","const pokeSeq=()=>")
W=rp(W,"function world(d){","function wstep(d){");W=rp(W,",Sp={t:0,on:0}","").replace("let bits=[],seed3=3;","let bits=[];")
W=rp(W,"if(Hl.fade)Hl.al=Math.max(0,Hl.al-d/2.5);","if(Hl.fade){Hl.al=Math.max(0,Hl.al-d/2.5);if(!Hl.al)clear()}if(Hl.gr){Hl.gr+=d;if(Hl.gr>7&&(Hl.m=Math.max(0,Hl.m-d/12))<=0)clear()}if(Hl.back>0&&(Hl.back-=d)<=0){Hl.back=0;Hl.op=0;Hl.busy=0;Hl.cv=.01}if(Hl.cv>0&&Hl.cv<1&&!Hl.busy&&!Hl.op&&H1.on)Hl.cv=Math.min(1,Hl.cv+d*1.6);")
W=W.replace('fill="#8a4f2a" stroke="#4f2c14"','fill="${Sd.l?\'#a98f63\':\'#8a4f2a\'}" stroke="${Sd.l?\'#6b5632\':\'#4f2c14\'}"')
W=rp(W,"},()=>{Hl.fl=1;Sd.st=3;Hl.fade=1})","},()=>{Hl.fl=1;Sd.st=3;Hl.fade=1;H1.on=0;log('小土包被踩平了，种子也没了')})")
out.append("""const Hide=(()=>{const Q={digs:3,rakes:3,pats:2,neck:64},H1={on:0,r:0,w:0,s:0,keep:0,at:0};
"""+W+"""
function clear(){Object.assign(Hl,{m:0,cv:0,fl:0,op:0,al:1,n:0,fade:0,busy:0,req:0,gr:0,back:0});if(Sd.st!=1)Sd.st=3;H1.on=0}
Sd.st=3;const DX=S*(LX-6.5),okH=h=>h>60&&h<ww-60&&Math.abs(h-ww/2)>75&&!Nt.inP(h)&&!plants.some(p=>p.sc===F&&Math.abs(PM.pos(p)[0]-h)<75);
const spotH=x0=>{for(let i=0;i<30;i++){const d=i%2?-face:face,x1=x0+d*rnd(60,90+i*8);if(x1>30&&x1<ww-30&&okH(x1+d*DX))return[x1,d]}return null};
const atHole=()=>{const d=Hl.x>ww/2?(Hl.x-DX>me.x?1:me.x>Hl.x+DX&&Hl.x+DX<ww-26?-1:1):(me.x>Hl.x+DX?-1:Hl.x-DX>26?1:-1);return[Hl.x-d*DX,d]};
return{H:H1,Hl,Sd,clear,get busy(){return Hl.m>0||Sd.st<3},live:()=>H1.on&&!Hl.op&&!Hl.busy&&!Hl.fade,
can:()=>E.veg&&!H1.on&&!(Hl.m>0)&&Sd.st==3&&PM.alive(me.sc)<2&&seeds.some(s=>s.stuck&&!s.wall&&!s.end&&!s.gone&&!s.toy&&!s.dark&&s.sc===me.sc),
plan(){const L=seeds.filter(s=>s.stuck&&!s.wall&&!s.end&&!s.gone&&!s.toy&&!s.dark&&s.sc===me.sc).sort((a,b)=>Math.abs(a.x-me.x)-Math.abs(b.x-me.x)),g=S*(66-6.5);let sd=null,x0=0,d=1,sp=null;for(const s of L.slice(0,8)){for(const e of[s.x>=me.x?1:-1,s.x>=me.x?-1:1]){const x=s.x-e*g;if(x>28&&x<ww-28){sd=s;x0=x;d=e;break}}if(sd)break}if(!sd)return[];
 const ab=()=>{seq=[];return null};
 return[...goSide(x0,d,'看中一颗种子'),()=>{if(!seeds.includes(sd)||sd.end||sd.gone)return ab();sp=spotH(me.x);if(!sp)return ab();sd.gone=sd.dead=1;Object.assign(Hl,{sc:me.sc,m:0,cv:0,fl:0,op:0,al:1,n:0,fade:0,busy:0,req:0,gr:0,back:0});Object.assign(Sd,{st:0,q:.9,k:1,x:sd.x,y:GY-2.7,l:sd.l});cur={...UP};log('乌鸦叼起一颗种子，想藏起来');return pickUp()},()=>wary('左右看看有没有人',0),()=>sp[1]!==face?(()=>{const j=flip(sp[1]),st=j.step;j.step=(t,q0)=>{const s=st.call(j,t,q0);grip(s);return s};return j})():null,()=>carry(sp[0]),()=>wary('再确认一遍',1),setDown,dig,putIn,rake,()=>{Object.assign(H1,{on:1,r:0,w:0,s:0,keep:Math.random()<.3,at:clk+rnd(50,200)});log('乌鸦把种子埋好了');cnt('藏种子');return pat()},admire,()=>wary('装作什么都没发生',0),()=>{C.big=clk;return null}]},
// 还记得：回来挖出来吃
back(){H1.keep=0;const[x,d]=atHole();return[...goSide(inW(x),d,'走回来找'),()=>{if(!H1.on){seq=[];return null}Hl.busy=1;const j=admire(),f=j.step;j.step=(t,q0)=>{const s=f.call(j,t,q0);msg='歪头想想，是这儿吧';return s};return j},digUp,takeOut,()=>{H1.on=0;log('乌鸦记得藏在哪，挖出来吃了');return toss()},()=>{Hl.fade=1;return null}]},
// 你点开土包
poke(){if(!H1.on||Hl.m<.9||Hl.cv<.98||Hl.op||Hl.busy||Hl.fade||Sd.st!=2)return false;const f=F;use(Hl.sc);Hl.op=1;Hl.busy=1;Sd.x=Hl.x;Sd.y=GY-1.6;crumbs(Hl.x,8,1,1.1);crumbs(Hl.x,8,-1,1.1);use(f);if(!E.crow||Rite.on||C.off||resting)Hl.back=10;else{Hl.n++;Hl.req=1;log('小土包被挖开了')}return true},
cover(){const last=Hl.n>=3,[x,d]=atHole();return[...goSide(inW(x),d,'乌鸦急忙赶过来'),()=>{cur={...UP};return alarm()},rake,pat,...(last?[()=>glare(1),onTop,stomp,()=>{const a={...cur};Hl.req=0;return J(1,(u,t,s)=>{msg='踩平了，这地方不要了';body(s,lerp(a,UP,ease(u*3)));s.p=[me.x,GY];s.ro=14*sin(PI*u)})}]:[()=>{Hl.req=0;Hl.busy=0;return glare(Hl.n)}])]},
abort(){if(!H1.on&&(Sd.st<3)){const x=Sd.st==2?Hl.x:Sd.x;if(Sd.st==1||Sd.st==0||Sd.st==2)seeds.push({sc:Hl.sc,x:Math.max(3,Math.min(scr[Hl.sc].w-3,x)),y:Sd.st==1?Math.min(Sd.y,scr[Hl.sc].h-1):scr[Hl.sc].h,vx:0,vy:0,l:Sd.l,g:0,fall:30,ph:rnd(0,6),age:0,r:0,from:null,stuck:Sd.st==1?0:1,wall:0});Sd.st=3;if(Hl.m>0)Hl.fade=1}else if(H1.on&&Sd.st==1)Sd.st=3,H1.on=0,Hl.fade=1},
grow(){H1.on=0;Sd.st=3;Hl.gr=1},lose(){H1.on=0;Sd.st=3;Hl.fade=1},put(sc,x,l,o){clear();Object.assign(Hl,{sc,x,m:1,cv:1,n:o.n||0});Object.assign(Sd,{st:2,x,y:scr[sc].h-1.2,k:1,l});Object.assign(H1,{on:1,r:o.r||0,w:o.w||0,s:o.s||0,keep:!!o.keep,at:clk+rnd(30,150)})},
hit(x,y){const s=scr[Hl.sc];return!!s&&H1.on&&Hl.m>.9&&Hl.cv>.98&&!Hl.busy&&Math.abs(x-s.x0-Hl.x)<15&&y>s.y0+s.h-13&&y<=s.y0+s.h+2},
seed(s){if(Sd.st==1)seedPos(s)},step(d){if(Hl.sc==null)return;const f=F;use(Hl.sc);wstep(d);use(f)},draw(){if(Hl.sc==null||!scr[Hl.sc]||!(Hl.m>0)&&Sd.st>2&&!bits.length)return['',''];const f=F;use(Hl.sc);const r=draw2(),o=[g2(OX,OY,`<g clip-path="url(#hlc)">${r[0]}</g>`)+`<clipPath id="hlc"><rect x="-200" y="-400" width="${ww+400}" height="${GY+400}"/></clipPath>`,g2(OX,OY,r[1])];use(f);return o},holding:()=>Sd.st==1}})();""")
o='\n'.join(out);o=re.sub(r"s\.mm=2;?","",o);o=o.replace("&&s.fl","&&s.fl")
open('/home/claude/desk/src/parts/acts.js','w').write(o);print(len(o))
