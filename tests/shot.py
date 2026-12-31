from pathlib import Path
_ROOT = Path(__file__).resolve().parent.parent
import sys,json,time
from playwright.sync_api import sync_playwright
MOCK="window.__q={};window.__out=[];window.deskIO={on:(c,f)=>{__q[c]=f},send:(c,...a)=>{__out.push([c,...a])}};"
class Desk:
    def __init__(s,p,W=1100,H=620,dpr=1):
        s.W,s.H=W,H;s.b=p.chromium.launch();s.er=[]
        s.sim=s.b.new_page();s.sim.on('pageerror',lambda e:s.er.append('sim '+str(e)[:400]));s.sim.goto((_ROOT / 'app/world-sim.html').as_uri())
        s.v=s.b.new_page(viewport={'width':W,'height':H},device_scale_factor=dpr);s.v.on('pageerror',lambda e:s.er.append('view '+str(e)[:400]));s.v.on('console',lambda m:s.er.append('con '+m.text[:300]) if m.type=='error' else None)
        s.v.add_init_script(MOCK);s.v.goto((_ROOT / 'app/world-view.html').as_uri());s.v.evaluate("document.body.style.background='#26292E'")
        s.v.evaluate(f"__q.origin({{x:0,y:0,w:{W},h:{H},z:1}})")
        s.sim.evaluate(f"""()=>{{const w=__w;w.screens([{{id:1,b:{{x:0,y:0,width:{W},height:{H}}},x0:0,x1:{W},y0:0,y1:{H},top:0,fl:{H},cm:50,primary:true}}]);w.OC.set({{wP:35,wT:12,wB:25,wO:18,wS:10,pj:60,pc:40,pt:15,pb:50,pm:85,wk:3.5,ch:70}});w.reset('none');w.Nt.hr=11}}""")
        s.t0=0
    def js(s,c):return s.sim.evaluate(c)
    # 跑 t 秒，画面同步；real 让画面自己的动画也走
    def run(s,t,step=.05,real=True):
        n=max(1,round(t/step))
        for i in range(n):
            f=s.sim.evaluate(f"()=>{{for(let i=0;i<{max(1,round(step/.0125))};i++)__w.run(.0125,false);return __w.frame()[1]||null}}")
            s.v.evaluate("f=>{if(f)__q.frame(f);return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}",f)
    def fast(s,t):
        s.sim.evaluate(f"()=>{{for(let i=0;i<{round(t/.0125)};i++)__w.run(.0125,false)}}");s.run(.1)
    def shot(s,n,h=330,x=0,w=None):
        s.v.screenshot(path=n,clip=dict(x=x,y=s.H-h,width=w or s.W,height=h))
