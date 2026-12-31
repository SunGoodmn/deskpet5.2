from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
import io
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':950},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e.stack[:500]));g.goto('file:///home/claude/sun/index.html');g.wait_for_timeout(300)
    for m in('sq','flat'):
        g.evaluate("m=>{__e.run(false);__e.Q.zoom=3;__e.Q.hold=1;__e.Q.dust=0;__e.fit();__e.play(m,'white')}",m);bx=g.locator('#sv').bounding_box();pv=None;D=[]
        for i in range(300):
            msg=g.evaluate("()=>{for(let i=0;i<5;i++)__e.tick(8);__e.render();return __e.get().msg}");im=Image.open(io.BytesIO(g.screenshot(clip=bx))).convert('L')
            if pv:D.append((sum(1 for v in ImageChops.difference(im,pv).resize((500,250)).tobytes() if v>40),i,msg))
            pv=im
        print(m,sorted(D,reverse=True)[:6])
    for w in(1100,390):
        g=b.new_page(viewport={'width':w,'height':850});g.on('pageerror',lambda e:print('ERR',e.stack[:400]));g.goto('file:///home/claude/sun/index.html');g.wait_for_timeout(300)
        print(g.evaluate("""()=>{__e.run(false);__e.Q.hold=5;__e.Q.ff=12;__e.play('');let bad=0,r=0,rn=0,seen={};for(let i=0;i<90000;i++){__e.tick(12);if(i%9000==0)__e.Q.hour=6+i/9000*1.3;if(i%6==0){const t=performance.now();__e.render();r+=performance.now()-t;rn++}seen[__e.get().msg]=1;if(i%200==0&&/NaN|undefined/.test(document.getElementById('sv').innerHTML))bad++}return JSON.stringify([bad,(r/rn).toFixed(2),Object.keys(seen).length,document.documentElement.scrollWidth])}"""))
