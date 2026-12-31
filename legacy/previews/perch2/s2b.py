from playwright.sync_api import sync_playwright
import sys
R=[('topB','cabbage',0,(3.6,2,2,1.6,.12,.15,.4,1.2,.8)),('cling','cabbage',0,(3.4,.5,.4,1.5,3)),('bite','lettuce',0,(3.7,1,1,.7,.5,.6,1.2)),('tug','cabbage',0,(3,2.6,1,1.2,1.4,1.5,1,1.2,1))]
if len(sys.argv)>1: R=eval(sys.argv[1])
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,"height":900},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file:///home/claude/perch2/index.html');g.wait_for_timeout(300);n=0
    for a,k,w,ts in R:
        g.evaluate("([a,k,w])=>{__p.run(false);__p.Q.kind=k;__p.Q.where=w;__p.fit();__p.play(a);__p.run(false)}",[a,k,w])
        for t in ts:
            g.evaluate("s=>{for(let i=0;i<s*100;i++){__p.tick(10);if(i%3==0)__p.render()}__p.render()}",t);g.locator('#st').screenshot(path=f'e{n:02d}.png');print(n,g.inner_text('#t1'));n+=1
