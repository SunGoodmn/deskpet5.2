# 画面端乱跑：两页联动，随机触发+乱点，看报错与每帧耗时
from shot import *
import random
with sync_playwright() as p:
    D=Desk(p,1300,760,2)
    D.v.evaluate("()=>{window.__m=[];const f=__q.frame;}")
    D.js("()=>{const w=__w;w.E.snd=1;w.RULE.snap=60;w.reset();}")
    for r in range(110):
        D.js("""()=>{const w=__w,R=Math.random,k=Object.keys(w.CAN).filter(k=>w.CAN[k]()&&!['purple','leave','rainx','fgo'].includes(k));for(let i=0;i<2;i++)w.doIt(k[R()*k.length|0]);if(R()<.3&&!w.Rn.on)w.Rn.now({size:.9,wide:16,mode:'pop',x:600});if(R()<.05)w.doIt('purple');
          const p=w.get().plants.find(p=>w.PM.dryP(p));if(p&&R()<.5)R()<.5?w.PM.snapTop(p,1):w.PM.topple(p,-1);const e=w.Bz.FR.find(e=>e.st);if(e&&R()<.5)w.Wx.crush(e);
          for(let i=0;i<300;i++)w.run(.0125,false);w.cursor(R()*1300,500+R()*260);w.down(R()<.7?'L':'R')}""")
        D.run(.5);D.js("()=>__w.up()")
        if r%18==5:D.shot(f'/tmp/v{r:03d}.png',h=420)
    print(D.er[:6],D.js("()=>__w.cntOf()"))
    # 大雨里的画面耗时
    D.js("()=>{const w=__w;w.reset('none');w.Rn.now({size:.95,wide:20,mode:'pop',x:650});for(let i=0;i<900;i++)w.run(.0125,false)}");D.run(1)
    print(D.v.evaluate("()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>{if(++n>90)r(((performance.now()-t)/90).toFixed(1)+'ms/帧');else requestAnimationFrame(f)};f()})"))
