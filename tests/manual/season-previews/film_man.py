import sys
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
P='file:///home/claude/dp/DeskPet-5.0-source/previews/snow2/index.html'
def sheet(L,n,c=4,w=440,h=280):
    o=Image.new('RGB',(c*w,-(-len(L)//c)*h));d=ImageDraw.Draw(o)
    for k,(i,t) in enumerate(L):o.paste(i.resize((w,h)),((k%c)*w,(k//c)*h));d.text(((k%c)*w+4,(k//c)*h+3),t,fill='#f80')
    o.save(n)
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:500]));g.goto(P);g.wait_for_timeout(300);ev=g.evaluate;ev("__t.stop()");L=[]
    def s(t='',z=1):
        ev("__t.show()");m=ev("(()=>{const m=Man.m,c=__t.cam();const x=window.__x=m?m.x:window.__x||__t.W()/2;return (x-c[1])*c[0]})()");w=440;x=max(0,min(1100-w,m-w/2));g.screenshot(path='/tmp/q.png',clip=dict(x=x,y=486-280,width=w,height=280));L.append((Image.open('/tmp/q.png').copy(),t))
    k=sys.argv[1]
    if k=='make':
        g.click('#make')
        t=0
        for i in range(28):ev("__t.step(48)");t+=.8;s(f'{t:.1f} n{ev("Man.m?Man.m.n+\'/\'+Man.m.rs.map(r=>r|0):0")}')
    if k=='walk':
        ev("Man.K.three=100")
        g.click('#make')
        for i in range(60):
            ev("__t.step(60)")
            if ev("!!(Man.m&&Man.m.free)"):break
        print('堆好用了',i);ev("Man.K.swing=0;Snow.lay(1.6)");g.click('#swing');ev("__t.step(30)")
        for i in range(16):ev("__t.step(8)");s(f'swing{i}')
        ev("__t.step(400)");g.click('#roll');ev("__t.step(40)")
        for i in range(8):ev("__t.step(25)");s(f'roll{i}')
    if k=='heap':
        ev("Man.K.three=0");g.click('#heap')
        for i in range(24):ev("__t.step(42)");s(f'{(i+1)*.7:.1f}')
    if k=='act':
        ev("Man.K.three=0");g.click('#make')
        for i in range(60):
            ev("__t.step(60)")
            if ev("!!(Man.m&&Man.m.free)"):break
        print('堆好用了',i+1,'秒')
        box=g.locator('#cv').bounding_box();scrn=lambda x,y:ev(f"(()=>{{const c=__t.cam();return [({x}-c[1])*c[0],486-(486-({y}))*c[0]]}})()")
        def mv(x,y):
            q=scrn(x,y);g.mouse.move(*q)
        mx=ev("Man.m.x");mv(mx+60,400);ev("__t.step(60)");s('freeze');x0=ev("Man.m.x");ev("__t.step(300)");print('装不动 移动',ev("Man.m.x")-x0,ev("Man.say()"))
        b2=ev("Man.at().c[0]");mv(*b2);g.mouse.down();g.mouse.up();mv(mx+100,b2[1]-60);ev("__t.step(35)");s('click look');ev("__t.step(120)");s('after')
        h=ev("Man.at().c[Man.m.n-1]");mv(*h);g.mouse.down()
        for i in range(12):mv(h[0]+i*7,h[1]-i*6);ev("__t.step(3)")
        for i in range(5):ev("__t.step(22)");s('head held')
        t=ev("(()=>{const o=Man.at();return [o.c[0][0],o.c[0][1]-34]})()");mv(*t);ev("__t.step(4)");g.mouse.up();ev("__t.step(6)");s('put back '+ev("Man.m.hd.st"));ev("__t.step(60)");s('fix')
        ev("__t.step(200)");h=ev("Man.at().c[Man.m.n-1]");mv(*h);g.mouse.down()
        for i in range(14):mv(h[0]-i*8,h[1]-i*3);ev("__t.step(3)")
        g.mouse.up();g.mouse.move(500,800);
        for i in range(9):ev("__t.step(42)");s('drop '+str(ev("Man.m.hd.st")))
        ev("__t.step(400)");g.click('#nose');ev("__t.step(20)");s('no nose')
        for i in range(60):
            ev("__t.step(30)")
            if ev("Man.m.stalk!=null||Man.m.free===0"):break
        for i in range(6):ev("__t.step(22)");s('fetch '+str(ev("Man.m.nose")))
        ev("__t.step(200)");g.click('#hit')
        for i in range(8):ev("__t.step(10)");s('hit '+ev("Man.say()"))
        ev("__t.step(60*10)");print(ev("Man.say()"));
        for i in range(60):
            ev("__t.step(60)")
            if ev("!!(Man.m&&Man.m.free)"):break
        g.click('#melt')
        for i in range(8):ev("__t.step(95)");s('melt')
        g.click('#mine');ev("""()=>{__t.step(60);const w=Snow.w,[a,c]=w.balls.list;let x=c.x,y=c.y;Snow.down(x,y);const go=(X,Y,n)=>{const p=x,q=y;for(let i=1;i<=n;i++){x=p+(X-p)*i/n;y=q+(Y-q)*i/n;Snow.move(x,y);Snow.step(1/60)}};go(x,y-60,30);go(a.x,y,40);go(a.x,a.y-a.radius-c.radius*.7,30);Snow.up(x,y);__t.step(200)}""");s('mine');ev("__t.step(60*9)");s('mine later');ev("__t.step(100)");s('awake '+str(ev("!!Man.m")));ev("__t.step(200)");s('awake2');print('雪人',ev("Snow.men.size"),ev("Snow.w.balls.list.length"))
    sheet(L,f'/tmp/m_{k}.png');b.close()
