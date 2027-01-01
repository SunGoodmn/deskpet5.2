from shot import *
with sync_playwright() as p:
    D=Desk(p,dpr=1);k=0
    def S(n,**a):
        global k;D.shot(f'/tmp/q{k:02d}.png',**a);k+=1;print(k,n,D.js("()=>[__w.Fg.job,__w.Fg.msg,__w.Fg.sf,__w.get().msg,__w.get().sn.st,__w.get().plants.map(p=>p.mode).join()]"))
    D.js("()=>{const w=__w;w.plantOne('cabbage');for(let i=0;i<400;i++)w.run(.0125,false);const p=w.get().plants[0];p.f=.45;p.t=1;p.mat=1;p.h=1;p.b=0;w.Frog1.come({sc:0})}");D.fast(5)
    D.js("()=>__w.Frog1.do('leaf')")
    for i in range(60):
        D.fast(1)
        if D.js("()=>__w.Fg.sf")=='leaf':break
    D.run(2);S('叶');D.fast(4);D.run(.3);S('叶2')
    # 拔菜，青蛙跟着
    q=D.js("()=>{const w=__w,g=w.get(),p=g.plants[0];return [w.PM.X0(p),g.scr[0].fl]}");x,y=q
    D.js(f"()=>{{__w.cursor({x},{y-22});__w.down('L')}}");print(D.js("()=>__w.get().grab"))
    D.v.wait_for_timeout(100)
    import time;t=time.time()
    while time.time()-t<2.4:D.run(.1)
    D.js(f"()=>__w.cursor({x-200},{y-150})");D.run(.6);S('拎着菜');D.js("()=>__w.up()");D.run(.9);S('放下');D.run(2);S('放下后')
    D.js("()=>{__w.reset('none');__w.doIt('snail')}");D.fast(12);D.js("()=>{__w.Frog1.come({sc:0})}");D.fast(6);D.js("()=>__w.Frog1.do('shell')");D.run(3);S('壳');D.run(2);S('壳2')
    D.js("()=>{__w.reset('none');__w.arrive(0,500);__w.Frog1.come({sc:0})}");D.fast(9);D.js("()=>{__w.OC.set({});const r=Math.random;Math.random=()=>r()*.3+.0;__w.doIt('fcrow');}");
    for i in range(6):D.run(1.1);S('抓')
    print(D.er[:5])
