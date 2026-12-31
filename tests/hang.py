# 新挂巢动作：连续性、NaN、报错。参数：H
from pathlib import Path
_ROOT = Path(__file__).resolve().parent.parent
import json,sys
from playwright.sync_api import sync_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 1512
S=[dict(id=1,b=dict(x=0,y=0,width=W,height=982),x0=0,x1=W,y0=38,y1=982,top=38,fl=982,cm=50,primary=True)]
JS="""([S,N])=>{const w=__w,Bz=w.Bz,o={r:[],jump:{},th:{},nan:0};Object.assign(w.RULE,{hang:0,wax:100});
for(let r=0;r<N;r++){w.screens(S);Object.assign(w.E,{veg:1,snail:1,crow:1,worm:1,bee:1,pool:0,sun:0});w.reset('none');w.Nt.hr=11;w.use(0);const W=S[0].x1;w.arrive(0,60+Math.random()*(W-120));for(let i=0;i<400;i++)w.tick(.02);
const dry=r%2,co=[0,0,1,-1][(r>>1)%4];Bz.load({x:.12+Math.random()*.76,co,size:.8+Math.random()*.2,hT:0,clicks:0,life:9,e:1,age:dry?235:0,dh:0},0);w.tick(.02);let pv=null,t=0,lm='',seen=0;const lg=new Set(),ms=[];const scare=r%5==4;let sc=0,mn=1e9;
while(t<60){if(!w.C.fq&&!seen&&w.free1())w.C.fq='hang';w.tick(.016);t+=.016;w.frame();const g=w.get(),s=g.snapG;if(w.C.act=='hang')seen=1;for(const l of g.logs)lg.add(l.s);if(scare&&s&&s.hg&&s.hg.t>4&&!sc){sc=1;w.caught()}
if(s){const P=s.p||[s.x,s.y];if(!isFinite(P[0]+P[1]+(s.th||0)+(s.hc?s.hc[0]:0)))o.nan++;if(pv&&w.C.act=='hang'){const c=s=>{const a=(s.th||0)*Math.PI/180,x=-20,y=29;return[s.p[0]+.5*s.sx*(20+x*Math.cos(a)-y*Math.sin(a)-6.5),s.p[1]+.5*(-84+x*Math.sin(a)+y*Math.cos(a)-s.gl)]};if(s.p&&pv.p&&(Math.abs(s.sx)==1&&Math.abs(pv.sx)==1)){const a=c(s),b=c(pv),D=Math.hypot(a[0]-b[0],a[1]-b[1]),k=lm+'→'+g.msg;if(D>12)o.jump[k]=Math.max(o.jump[k]||0,D|0);const dt=Math.abs(s.th-pv.th);if(dt>6&&s.sx==pv.sx)o.th[k]=Math.max(o.th[k]||0,dt|0)}}pv=JSON.parse(JSON.stringify(s));if(g.msg!=lm)ms.push(g.msg+'@'+t.toFixed(1));lm=g.msg;if(s.hg)mn=Math.min(mn,P[1])}else pv=null;if(seen&&!w.C.act&&t>30)break}
o.r.push([dry,co,seen,[...lg].filter(x=>/巢|蜜|吓/.test(x)).join('；'),ms.filter(m=>1).slice(-14).join(' ')])}return o}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:600]));g.on('console',lambda m:print('C',m.text[:100]) if m.type in('warning','error') else 0);g.set_default_timeout(0);g.goto((_ROOT / 'app/world-sim.html').as_uri())
    o=g.evaluate(JS,[S,16]);print(o['jump'],o['th'],o['nan']);[print(x) for x in o['r']];b.close()
