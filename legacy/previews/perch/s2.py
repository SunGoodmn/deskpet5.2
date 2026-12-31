from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900});g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file:///home/claude/perch/index.html');g.wait_for_timeout(300);n=0
    for a,k,w,ts in (('snap','cabbage',0,(1.2,2.0,.5,.6,1.2,1.4,.5,.25,.35,.6,1.6,1.2)),('shake','lettuce',0,(3.2,1.2,.7,.35,.8,.9,1.2,2.5,2.0)),('snap','lettuce',1,(3.4,2.4,1.3,.5,1,2))):
        g.evaluate("([a,k,w])=>{__p.run(false);__p.Q.kind=k;__p.Q.where=w;__p.play(a);__p.run(false)}",[a,k,w])
        for t in ts:
            g.evaluate("s=>{for(let i=0;i<s*100;i++){__p.tick(10);if(i%2)__p.render()}__p.render()}",t);g.locator('#st').screenshot(path=f'e{n:02d}.png');n+=1;print(n-1,g.inner_text('#t1'))
