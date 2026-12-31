from shot import *
with sync_playwright() as p:
    D=Desk(p,dpr=2);k=0
    def S(n,**a):
        global k;D.shot(f'/tmp/q{k:02d}.png',**a);k+=1;print(k,n,D.js("()=>[__w.Fg.job,__w.Fg.msg,__w.Fg.sf,__w.get().msg,__w.Fg.X|0,__w.Fg.y|0,__w.FVg.V.cz]"))
    D.js("()=>{const w=__w;w.plantOne('cabbage');for(let i=0;i<400;i++)w.run(.0125,false);const p=w.get().plants[0];p.f=.45;p.t=1;p.mat=1;p.h=1;p.b=0;w.Frog1.come({sc:0})}");D.fast(5)
    D.js("()=>__w.Frog1.do('leaf')");n=0
    for i in range(400):
        D.fast(.6)
        if D.js("()=>__w.Fg.sf")=='leaf':
            D.run(.1);S('叶',x=380,w=240,h=140);n+=1
            if n>7:break
    y=620-22;D.js(f"()=>{{__w.cursor(495,{y});__w.down('L')}}")
    import time;t=time.time()
    while time.time()-t<2.4:D.run(.1)
    D.js(f"()=>__w.cursor(420,{y-60})");D.run(.6);S('拎',x=300,w=240,h=220);print(D.er)
    D.js("()=>{__w.up();__w.reset('none');__w.arrive(0,500);__w.Frog1.come({sc:0})}");D.fast(9);print(D.js("()=>[__w.CAN.fcrow(),__w.doIt('fcrow'),__w.C.fq]"))
    for i in range(14):D.fast(1);print(D.js("()=>[__w.get().msg,__w.C.act,__w.C.fq,__w.Fg.msg,__w.C.m]"))
