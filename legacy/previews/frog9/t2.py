from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':900,'height':800},device_scale_factor=2);er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]))
    g.goto('file:///home/claude/desk/previews/frog9/index.html');g.wait_for_timeout(4500);bb=g.locator('#bx').bounding_box();k=0
    st=lambda:g.evaluate("(()=>{const r=document.getElementById('sv').getBoundingClientRect(),Z=r.width/__w()[0];return[r.left+Fg.X*Z,r.bottom+(Fg.y-2)*Z-5*Z,Z,Fg.job,Fg.msg,Fg.sf,Fg.y]})()")
    def shot(cx,cy,w=150):
        global k;x=max(0,min(900-w,cx-w/2));y=max(0,min(bb['height']-w,cy-w/2));g.screenshot(path=f'/tmp/h{k:02d}.png',clip=dict(x=x,y=y,width=w,height=w));k+=1
    def drag(tx,ty):
        x,y=st()[:2];g.mouse.move(x,y);g.mouse.down();g.mouse.move((x+tx)/2,(y+ty)/2,steps=6);g.mouse.move(tx,ty,steps=8);g.wait_for_timeout(700)
    print(st()[3:]);x,y=st()[:2];g.mouse.move(x-60,y-50);g.wait_for_timeout(500);shot(x,y)
    drag(500,200);print(st()[3:]);shot(500,220)
    g.mouse.up();g.wait_for_timeout(120);print(st()[3:]);g.wait_for_timeout(900);print(st()[3:])
    drag(890,200);g.mouse.up();g.wait_for_timeout(500);print(st()[3:]);shot(870,200)
    g.wait_for_timeout(300);x,y=st()[:2];g.mouse.click(x,y);g.wait_for_timeout(2500);print('墙上点一下',st()[3:])
    g.wait_for_timeout(800);w=g.evaluate('__w()');Z=st()[2];L=max(w[3],key=lambda q:q[1]);lx=(w[2]+L[0]*L[1]*.75)*Z;ly=bb['height']-(L[2]+4)*Z
    drag(lx,ly);g.mouse.up();g.wait_for_timeout(700);print('叶',L,st()[3:]);shot(lx,ly,200)
    g.wait_for_timeout(5000);print(st()[3:]);g.click('[data-k=sleep]');g.wait_for_timeout(2200);print(st()[3:]);x,y=st()[:2];shot(x,y);g.mouse.click(x,y);g.wait_for_timeout(300);print(st()[3:])
    g.wait_for_timeout(3000);g.click('[data-k=rain]');g.wait_for_timeout(7000);x,y=st()[:2];shot(x,y);print(st()[3:])
    g.click('[data-k=rain]');g.click('[data-k=out]');g.wait_for_timeout(9000);print(g.evaluate('Fg.gone'),st()[3:])
    # 乱点
    print(g.evaluate("""(()=>{let bad=0,mx=0;const K=['side','veg','pool','rain','sleep','out','held'];for(let i=0;i<400;i++){const a=Math.random();if(a<.5)__t(K[Math.random()*7|0],0);else if(a<.7)Fg.poke(Fg.X+Math.random()-.5);else if(a<.85){if(Fg.pick(Fg.X,Fg.y)){Fg.hold(Math.random()*500,-Math.random()*250);__t(0,Math.random());Fg.letgo()}}else Fg.wake();for(let k=0;k<20;k++){const x=Fg.X,y=Fg.y;__t(0,.1);if(!isFinite(Fg.X+Fg.y+Fg.th)||/NaN/.test(document.getElementById('w').innerHTML))bad++;if(!Fg.gone&&(Fg.X<-60||Fg.X>620||Fg.y>12))bad+=100}}return bad})()"""))
    g.set_viewport_size({'width':390,'height':780});g.wait_for_timeout(300);g.evaluate("__t('rain',2)");g.screenshot(path='/tmp/mob.png');print(g.evaluate('document.documentElement.scrollWidth'),er);b.close()
