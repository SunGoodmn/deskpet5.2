from playwright.sync_api import sync_playwright
from PIL import Image
import sys
A=eval(sys.argv[1]);kind=sys.argv[2];wh=int(sys.argv[3]);Z=float(sys.argv[4])
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e.stack[:500]));g.goto('file:///home/claude/eat3/index.html');g.wait_for_timeout(300);ims=[]
    g.evaluate("([k,w,z])=>{__e.run(false);__e.S.kind=k;__e.S.zoom=z;__e.setw(w);__e.fit();__e.A.all();__e.render()}",[kind,wh,Z])
    g.click('[data-k=%s]'%kind);g.evaluate("()=>{__e.run(false);__e.A.all()}");t=0
    for x in A:
        g.evaluate("d=>{for(let i=0;i<d*30;i++){__e.step(1/30);__e.render()}}",x-t);t=x
        bx=g.locator('#st').bounding_box();W=300;c={'x':bx['x']+(bx["width"]*.50-W/2 if wh!=1 else 0),'y':bx['y']+bx['height']-W*.62-(0 if wh!=1 else 60),'width':W,'height':W*.62}
        g.screenshot(path='t.png',clip=c);ims.append(Image.open('t.png').convert('RGB').resize((660,409)));print(x,g.inner_text('#t1'))
    o=Image.new('RGB',(1992,((len(ims)+2)//3)*413),'white')
    for i,m in enumerate(ims):o.paste(m,(i%3*664,i//3*413))
    o.save('z.png')
