# 小蚯蚓 + 乌鸦一口闷：对 parts/crawler.js、parts/acts.js、world.js 的补丁。装程序时直接调用 apply(src目录)
def apply(D):
    rd=lambda f:open(f).read()
    def R(s,a,b,c=1):
        assert s.count(a)==c,(s.count(a),a[:90]);return s.replace(a,b)
    p=D+'/parts/crawler.js';s=rd(p)
    s=R(s,"const Cr=(()=>{const YG=2.3,abs=Math.abs;let L=56,SP=11,TK=.92,","const Cr=(()=>{const abs=Math.abs;let YG=2.3,L=56,SP=11,TK=.92,LB=56,SB=11,TB=.92,ZG=1,ZH=1,")
    s=R(s,"return o})(),A=(AR.length-1)*.5,AX=AR[AR.length-1][0];","return o})(),A1=(AR.length-1)*.5,AX1=AR[AR.length-1][0];let A=A1,AX=AX1,ED=AX1+4.4;\n"
      "// 大小两号：小的长三分之一、粗一半，别的一律照旧。算哪条就先 siz(哪条)\n"
      "const siz=w=>{const k=w&&w.small;ZG=k?.5:1;ZH=k?.42:1;L=k?LB/3:LB;SP=k?SB*.62:SB;TK=k?TB*.5:TB;YG=2.3*ZG;A=A1*ZG;AX=AX1*ZG;ED=AX+4.4*ZG};")
    s=R(s,"const arc=q=>{if(q<=0)return[0,q];const i=Math.min(AR.length-2,Math.floor(q*2)),t=Math.min(1,q*2-i);return[mix(AR[i][0],AR[i+1][0],t),mix(AR[i][1],AR[i+1][1],t)]};",
      "const arc=q=>{if(q<=0)return[0,q];q/=ZG;const i=Math.min(AR.length-2,Math.floor(q*2)),t=Math.min(1,q*2-i);return[mix(AR[i][0],AR[i+1][0],t)*ZG,mix(AR[i][1],AR[i+1][1],t)*ZG]};")
    s=R(s,"const e=q-A-D,RR=4.4,","const e=q-A-D,RR=4.4*ZG,")
    s=R(s,"-Math.max(0,e-RR*PI/2)]},ED=AX+4.4;","-Math.max(0,e-RR*PI/2)]};")
    s=R(s,"const h={sc:w.sc,sf:w.sf,x:p,m:g,t:0,on:1}","const h={sc:w.sc,sf:w.sf,x:p,m:g,t:0,on:1,z:w.small?.58:1}")
    s=R(s,"seed:rnd(0,9),look:rnd(1.8,4),","seed:rnd(0,9),small:Math.random()*100<RULE.small,look:rnd(1.8,4),")
    s=R(s,"hs:[],...o};WS.push(w);","hs:[],...o};if(w.small){w.h1*=.42;w.ph0=1}siz(w);WS.push(w);")
    s=R(s,"const w=mk(i,sf,x,{kind});if(kind=='hunt')","const w=mk(i,sf,x,o.small!=null?{kind,small:o.small}:{kind});if(kind=='hunt')")
    s=R(s,"function scare(w,txt){if(","function scare(w,txt){const z0=SZ;siz(SZ=w);scare1(w,txt);siz(SZ=z0)}\nlet SZ=null;function scare1(w,txt){if(")
    s=R(s,"cl(o/12);let a;","cl(o/12/ZH);let a;")
    s=R(s,"u**1.1*cl(o/6)+(","u**1.1*cl(o/6/ZH)+(");s=R(s,"*u*cl(o/6);\n  else a=","*u*cl(o/6/ZH);\n  else a=");s=R(s,"u**1.1*cl(o/5)+.24*sin(T*1.1+w.seed-u*1.5)*u*cl(o/6);","u**1.1*cl(o/5/ZH)+.24*sin(T*1.1+w.seed-u*1.5)*u*cl(o/6/ZH);")
    s=R(s,"wv=1.45*w.mv*","wv=1.45*ZH*w.mv*")
    s=R(s,"if(w.lift>.01&&s<17&&q>A*.7&&q<A+w.D+2){const k=(1-s/17)**1.7;y+=w.lift*k*(8+2.4*sin(w.T*2.1));x-=w.lift*k*(3+3*sin(w.T*1.3+1))}if(w.sq)y+=w.sq*1.6*",
      "if(w.lift>.01&&s<17*ZH&&q>A*.7&&q<A+w.D+2){const k=(1-s/17/ZH)**1.7;y+=ZH*w.lift*k*(8+2.4*sin(w.T*2.1));x-=ZH*w.lift*k*(3+3*sin(w.T*1.3+1))}if(w.sq)y+=ZH*w.sq*1.6*")
    s=R(s,"if(sw)y+=sw*(","if(sw)y+=ZH*sw*(")
    s=R(s,"if(w.lean2&&s<12)y+=Math.max(-.5,w.lean2)*(1-s/12)**1.4;","if(w.lean2&&s<12*ZH)y+=ZH*Math.max(-.5,w.lean2)*(1-s/12/ZH)**1.4;")
    s=R(s,"function one(w,d){use(w.sc);","function one(w,d){use(w.sc);siz(SZ=w);")
    s=R(s,"Math.min(9,w.h1);w.o+=","Math.min(9*ZH,w.h1);w.o+=")
    s=R(s,"w.o+=(6-w.o)*Math.min(1,d*2)","w.o+=(6*ZH-w.o)*Math.min(1,d*2)")
    s=R(s,"function bodySvg(w){const ct=","function bodySvg(w){siz(w);const ct=")
    s=R(s,"let o=Worm.bodyOf(w.P,w.M,L,ct,","let o=Worm.bodyOf(w.P,w.M,L,ct,",1)
    s=R(s,"w=(7+3*(h.on?m:1))*(1+.45*fl),k=2.7*m,","w=(7+3*(h.on?m:1))*(1+.45*fl)*(h.z||1),k=2.7*m*(h.z||1),")
    s=R(s,"return{set(o){if(o.L)L=o.L;if(o.SP)SP=o.SP;if(o.TK)TK=o.TK},","return{set(o){if(o.L)LB=o.L;if(o.SP)SB=o.SP;if(o.TK)TB=o.TK;siz(SZ)},")
    s=R(s,"seq=[...Worm.plan('',s)]}","seq=[...(w0.small?Worm.nip(s):Worm.plan('',s))]}")
    open(p,'w').write(s)
    p=D+'/parts/acts.js';s=rd(p)
    s=R(s,"const N=R.length-1,T0=Q.thk*25*ct,","const zo=ct<.66?.6:1,N=R.length-1,T0=Q.thk*25*ct,")
    s=R(s,'fill="#7A4C44" stroke="#744840" stroke-width="1.5"','fill="#7A4C44" stroke="#744840" stroke-width="${1.5*zo}"')
    s=R(s,"if(!ring&&i)rg+=","if(!ring&&i&&zo==1)rg+=")
    s=R(s,"o+=body2(P,M,R.a*.9,1+.1*R.a,R.pt,","o+=body2(P,M,R.a*.9,(1+.1*R.a)*(R.z||1),R.pt,")
    s=R(s,"const eat=()=>{const j=throwJ();",r'''// 小蚯蚓：一啄就整条出来，顺势仰头，落进嘴里，咽。不拽、不断、洞里不留
const nip=()=>{let got=0,c0=null,ln=0;const T1=.4,T2=.5,T3=.6,up=lerpP(REST,tugP(0,0),.6);return J(1.75,(u,b,s)=>{s.ex=.4;s.ey=.7;
 if(b<T1){msg='小的，瞄准';setP(s,lerpP(REST,up,ease(b/(T1-.04))));return}
 if(b<T2){const v=(b-T1)/(T2-T1);msg='一啄';setP(s,lerpP(up,tugP(0,0),v*v));s.k=.32*sin(PI*Math.min(1,v*1.15+.1));return}
 if(b<T3){const v=(b-T2)/(T3-T2);msg='一啄';setP(s,tugP(0,0));s.k=.05;s.hit=[v,TXG];if(!got){got=1;Object.assign(WM,{hole:0,L0:Q.len*50/3,q:5,em:9,a:1,hx:L2W({p:[me.x,GY],sx:face,gl:H},[TXG,0])[0]});ln=WM.L0}if(got==1&&v>.5){got=2;const b0=bits.length;pop(ln,{z:.5});bits.length=Math.min(bits.length,b0+4)}return}
 const z=b-T3,R=R0(),UPB={P:-14,x:19,y:-117,R:-46},OP={P:-9,x:26,y:-117,R:-40};c0=c0||{...cur};
 msg=z<.2?'整条叼出来，顺势一仰':z<.4?'一口闷':'咽了';
 const A=z<.2?lerp(c0,UPB,ease(z/.2)):z<.36?lerp(UPB,OP,ease((z-.2)/.16)):z<.72?OP:lerp(OP,UP,ease((z-.72)/.4));body(s,A);
 s.k=z<.15?.06:z<.21?mix(.06,.6,ease((z-.15)/.06)):z<.33?.6:z<.39?mix(.6,0,ease((z-.33)/.06)):0;if(R){R.q=5+ease((z-.17)/.17)*(ln+BKL);if(z>.37)RP.shift()}
 s.tail+=7*sin(PI*cl(z/.3));const y=sin(PI*cl((z-.42)/.3));s.hc[1]+=3*y;s.gl=H-2.5*y;s.pf=.4*y;s.bl=Math.max(s.bl,.9*y);s.ex=.3;s.ey=-.2})};
const eat=()=>{const j=throwJ();''')
    s=R(s,"miss(){SC=me.sc;Object.assign(WM,",'''nip(dd){SC=me.sc;Object.assign(WM,{hole:0,em:0,stub:0,q:5,dir:'head',ct:1});RP=[];bits=[];log('乌鸦一口闷了条小蚯蚓');cnt('小蚯蚓');const d=dd||(me.x+face*95<20||me.x+face*95>ww-20?-face:face);return[()=>d!==face?flip(d):null,()=>{cur={...UP};return nip()},()=>{RP=[];return calm(.5,'接着溜达')}]},
miss(){SC=me.sc;Object.assign(WM,''')
    open(p,'w').write(s)
    p=D+'/world.js';s=rd(p)
    s=R(s,"RULE={hive:25,","RULE={small:50,hive:25,")
    s=R(s,"return act('worm',Worm.plan(C.wk));","return act('worm',C.wk!='big'&&Math.random()*100<RULE.small?Worm.nip():Worm.plan(C.wk=='big'?'':C.wk));")
    open(p,'w').write(s)
