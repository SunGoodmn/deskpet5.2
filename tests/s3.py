from shot import *
with sync_playwright() as p:
    D=Desk(p,dpr=1);k=0
    def S(n,**a):
        global k;D.shot(f'/tmp/q{k:02d}.png',**a);k+=1;print(k,n,D.js("()=>[__w.Fg.job,__w.Fg.msg,__w.get().msg,__w.get().sn.st]"))
    # 枯菜 + 青蛙 + 蜗牛 + 水坑
    D.js("()=>{const w=__w;w.plantOne('cabbage');for(let i=0;i<400;i++)w.run(.0125,false);const p=w.get().plants[0];p.f=.25;p.t=1;p.mat=1;p.h=1;p.b=.0;w.doIt('snail');w.Frog1.come({sc:0})}");D.fast(6)
    D.js("()=>{__w.Frog1.do('leaf')}");D.run(9);S('叶');D.run(6);S('叶2')
    D.js("()=>{const p=__w.get().plants[0];p.b=1;p.blo=1;p.w=.46;p.wt=0}");D.run(1);
    D.js("()=>{__w.PM.snapTop(__w.get().plants[0],1)}");D.run(.5);S('折');D.run(2.5);S('折后')
    D.js("()=>__w.doIt('pool')");D.fast(12);D.js("()=>__w.Frog1.do('pool')");
    for i in range(3):D.run(1.3);S('坑')
    D.js("()=>{const w=__w;w.arrive(0,500)}");D.fast(7);D.js("()=>{__w.doIt('fcrow')}")
    for i in range(3):D.run(1.6);S('抓')
    print(D.er[:5])
