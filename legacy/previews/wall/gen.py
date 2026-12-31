import re
src=open('/home/claude/sun/gen.py').read()
exec(src[:src.index("main=open('sun.js')")]);import os;os.chdir('/home/claude/wall')
s=open('/home/claude/sun/sun.js').read()
def r(a,b,k=1):
    global s
    assert s.count(a)==k,(s.count(a),a[:90]);s=s.replace(a,b)
r("flat:20,","slip:35,");r("['flat','趴平的几率',0,100,5,v=>v+'%']","['slip','往下滑一截的几率',0,100,5,v=>v+'%']")
r("'光斑多宽'","'光斑多长'");r("['hour','现在几点（决定光从哪边来）',6,18,.5,hm]","['hour','现在几点（上午右墙，下午左墙）',6,18,.5,hm]")
s=s.replace("'sun1'","'wall1'");r("zoom:2.2","zoom:2.6");r("hour:9,","hour:8.5,")
# 墙的坐标：沿墙方向当作 x，离墙的方向当作 y；整幅再转过去
r("const TILT=()=>(12-Q.hour)/6*52/DEG,SIDE=()=>Q.hour<=12?-1:1;","const RW=()=>Q.hour<=12,EL=()=>(12+cl((6-Math.abs(Q.hour-12))/6)*46)/DEG,TILT=()=>RW()?-EL():EL(),SIDE=()=>RW()?1:-1,UPF=()=>RW()?1:-1;let VW=600,VH=300;const WM=9,wtf=()=>RW()?`translate(${n(VW-WM)} ${n(ww)}) rotate(-90) translate(0 ${n(-GY)})`:`translate(${WM} 0) rotate(90) translate(0 ${n(-GY)})`;")
i=s.index("const SQT=()=>");j=s.index("let lastJ=null,bl0=null",i)
s=s[:i]+r'''// 贴在墙上：肚子贴墙，头朝上，爪子抠着墙，翅膀贴墙摊开，尾巴撑住
let tap=0,wing0=0;
const claws=(s,k,a=0,b=0)=>{s.feet=[0,1].map(i=>[mix(BX[i],[17,33][i]+(i?b:a),k),s.gl-Math.max(0,i?Math.abs(b):Math.abs(a))*.5*k,(i?b:a)*2])};
const clingP=(s,o)=>{sunPose(s,o);const f=o.fl||0;s.hc=[mix(s.hc[0],66,f),mix(s.hc[1],-50,f)];if(f>0)claws(s,ease(f*1.4),o.a||0,o.b||0);return s};
const cling=()=>J(3.3,(u,t,s)=>{msg=t<1.2?'肚子贴到墙上，爪子抠住':'翅膀贴着墙摊开，尾巴撑住';clingP(s,{e:ease(t/.8),fl:ease((t-.3)/1.1),m:ease((t-2.5)/.7),ow:WB((t-.9)/OPEN),t:0});s.th+=1.5*sin(t*13)*sin(PI*cl(t/1.4))});
const wbask=d=>{let bk=rnd(2,4),r=0,hold=0,sl=null,nx=rnd(2.5,5);return J(d,(u,t,s,dt)=>{if(tap){tap=0;hold=1.7}hold=Math.max(0,hold-dt);r+=((hold>0?1:0)-r)*Math.min(1,dt*(hold>0?9:3.2));
 if(!sl&&t>nx&&t<d-1.6&&hold<=0){nx=t+rnd(4,8);if(Math.random()*100<Q.slip)sl={t:0,x:me.x}}
 let a=0,b=0,look=0;if(sl){sl.t+=dt;const v=sl.t;me.x=sl.x-UPF()*11*ease(v/.32);if(v<1.05){a=7*Math.max(0,sin(v*19));b=7*Math.max(0,-sin(v*19))}look=sin(PI*cl(v/1.2));if(v>1.3)sl=null}
 msg=hold>0?'扭头看你一眼，叫一声':sl?'哎，滑下去一截，爪子扒拉两下':r>.3?'没事，接着晒':'贴在墙上，背朝太阳，一动不动';
 clingP(s,{e:1,fl:1,m:1,t,look:Math.max(r,look),a,b});const q0=Math.max(r,look*.55);if(q0>.01){s.hc=[mix(s.hc[0],58,q0),mix(s.hc[1],-88,q0)];s.R=mix(s.R,-4,q0);s.ex=.4*q0;s.ll*=1-q0;s.k*=1-q0;s.ps=mix(s.ps||0,128,ease(r*1.05));const c=1.7-hold;if(hold>0&&c>.45&&c<1.05){s.k=.95*Math.abs(sin((c-.45)/.6*2*PI));s.mm=2}}
 else if(t>bk){const v=(t-bk)/.4;s.ll=Math.max(s.ll,sin(PI*cl(v)));if(v>1)bk=t+rnd(3,6)}})};
const unCling=()=>J(2.7,(u,t,s)=>{msg=t<1.5?'合上嘴，翅膀收回来':'撑起身子';clingP(s,{e:1-ease((t-1.8)/.85),fl:1-ease((t-1)/1.1),m:1-ease(t*3),ow:1-cl((t-.1)/1.8),t:0})});
function play(){DU=[];job=null;snap=null;bl0=null;lastJ=null;cur={...UP};tap=0;Lt.x=RW()?ww*.52:ww*.48;Lt.tl=TILT();newSun();me.y=GY;face=UPF();const up1=UPF();
 if(only){Lt.g=1;Lt.st=2;Lt.dur=1e6;me.x=Lt.x-up1*4;seq=[()=>stay(.4,'爬到光里'),cling,()=>wbask(Q.hold*2),unCling,rouse,()=>stay(.6,'抖好了')];return}
 const bot=RW()?-60:ww+60,top=RW()?ww+70:-70;me.x=bot;seq=[gone,()=>{me.x=bot;wm='看到墙上有光，往上爬';return walk(Lt.x-up1*14)},squint,()=>{wm='挪两步';return walk(Lt.x-up1*2)},cling,()=>wbask(Q.hold*2),unCling,rouse,()=>{wm='接着往上爬';return walk(top)},()=>{const j=gone();j.wait=1;return j}]}
'''+s[j:]
r("const gone=()=>({dur:1e9","const gone=()=>({dur:1e9")
s=s.replace("底边慢慢亮起一块阳光","墙上慢慢亮起一块阳光")
i=s.index("if(pt&&only!=''|0)0;");j=s.index("}\nfunction fit()",i);s=s[:i]+s[j:]
i=s.index("function fit(){");j=s.index("// 背景：",i)
s=s[:i]+"""function fit(){const r=q('sv').getBoundingClientRect(),z=Math.min(Q.zoom,r.width/210,r.height/230);VW=r.width/z;VH=r.height/z;ww=VH-9;hh=400;GY=300;q('sv').setAttribute('viewBox',`0 0 ${VW} ${VH}`);q('fl').setAttribute('d',`M0 0H${WM}V${VH-9}H${VW-WM}V0H${VW}V${VH}H0Z`);me.y=GY;Lt.x=RW()?ww*.52:ww*.48;paper()}
"""+s[j:]
i=s.index("function paper(){");j=s.index("sync();const c1",i);P=s[i:j]
P=re.sub(r"\bww\b","VW",P);P=re.sub(r"\bhh\b","VH",P);P=re.sub(r"\bGY\b","(VH-9)",P);s=s[:i]+P+s[j:]
r("function render(){","function render(){const w=wtf();for(const i of['w1','w2'])q(i).setAttribute('transform',w);")
r("cl(1.25-Math.abs(x-Lt.x)/RXL()*1.1)","cl(1.3-Math.abs(x-Lt.x)/RXL()*1.1)")
i=s.index("q('sv').addEventListener('pointermove'");j=s.index("q('slow').onclick",i)
s=s[:i]+"""q('sv').addEventListener('pointerdown',e=>{const r=q('sv').getBoundingClientRect(),X=(e.clientX-r.left)*VW/r.width,Y=(e.clientY-r.top)*VH/r.height,x=RW()?ww-Y:Y,y=GY-(RW()?VW-WM-X:X-WM);if(snap&&Math.hypot(x-snap.p[0],y-(GY-22))<62)tap=1});let hr=Q.hour;q('hour').addEventListener('change',()=>{if((hr<=12)!==RW()){go();play()}hr=Q.hour});
"""+s[j:]
r("poke:()=>{start=2.2}","poke:()=>{tap=1}")
r("乌鸦晒太阳参数 ","乌鸦贴墙晒参数 ")
main=s.replace('/*POSE*/',pose).replace('/*WALK*/',walk).replace('/*MOVE*/',move).replace('/*BLEND*/',tail)
h=open('/home/claude/sun/page.html').read().replace('乌鸦晒太阳','乌鸦贴墙晒太阳')
h=re.sub(r'content="桌面宠物[^"]*"','content="桌面宠物的动作预览：阳光照在屏幕侧边，卡通乌鸦爬上去贴着墙，摊开翅膀晒背，点一下会扭头叫一声。"',h)
h=re.sub(r'<p>深色.*?</p>','<p>深色边框是屏幕的边。乌鸦晒的时候可以点它一下。</p>',h)
h=h.replace('<g id="s1"></g><g id="a0"><g id="a1"></g></g><g id="s2"></g>','<g id="w1"><g id="s1"></g><g id="a0"><g id="a1"></g></g></g><g id="w2"><g id="s2"></g></g>')
h=h.replace('<button data-m="sq">半蹲着晒</button><button data-m="flat">趴平晒</button>','<button data-m="sq">只看晒</button>').replace('height:clamp(280px,42vh,400px)','height:clamp(340px,52vh,500px)')
assert 'id="w1"' in h
for k,t in [('CROW',crow),('FLY',f),('MAIN',main)]:h=h.replace('/*%s*/'%k,t)
open('index.html','w').write(h)
