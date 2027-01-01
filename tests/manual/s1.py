from shot import *
with sync_playwright() as p:
    D=Desk(p);k=0
    def S(**a):
        global k;D.shot(f'/tmp/q{k:02d}.png',**a);k+=1
    D.js("()=>{const w=__w;w.plantOne('cabbage');for(let i=0;i<400;i++)w.run(.0125,false);const p=w.get().plants[0];p.f=.3;p.t=1;p.mat=1;p.b=1;p.h=1;p.blo=1;w.arrive(0,700)}");D.fast(8);S()
    D.js("()=>{__w.Rn.now({size:.95,wide:18,mode:'pop',x:400});__w.Rain.R.t=9}");D.run(12);S();print(D.js("()=>[__w.get().msg,__w.Rk.state,__w.Bath.wet,Object.keys(__w.get().plants[0].lost||{}).length]"))
    D.run(14);S();D.js("()=>__w.Rn.stop()");D.run(17);S()
    D.js("()=>{__w.Frog1.come({sc:0})}");D.run(1.6);S();D.run(4);S();print(D.js("()=>[__w.Fg.job,__w.Fg.msg,__w.Fg.X]"),D.er[:6])
