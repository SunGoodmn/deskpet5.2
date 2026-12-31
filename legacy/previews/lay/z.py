from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900});g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file:///home/claude/lay/index.html');g.wait_for_timeout(300);bx=g.locator('#st').bounding_box();n=0
    for w,k,a in ((0,'cabbage','topR'),(0,'lettuce','tug'),(1,'cabbage','topR'),(2,'cabbage','tug')):
        g.evaluate("([w,k,a])=>{const P=__p;P.run(false);P.Q.where=w;P.Q.kind=k;P.fit();P.play(a);P.run(false)}",[w,k,a])
        key="()=>{const G=__p.get();return [G.pl.lg!=0,G.pl.fall,G.pl.hit]}"
        g.evaluate("()=>{let i=0;while(!__p.get().pl.lg&&i++<2000)__p.tick(12),__p.render()}")
        def shot():
            global n
            g.screenshot(path=f'z{n:02d}.png',clip=bx);n+=1
        shot()
        g.evaluate("()=>{let i=0;while(!__p.get().pl.fall&&i++<2000){__p.tick(12);if(i%3==0)__p.render()}__p.render()}");shot()
        for d in (18,14,14,40,120):
            g.evaluate("d=>{for(let i=0;i<d;i++){__p.tick(12);__p.render()}}",d);shot()
