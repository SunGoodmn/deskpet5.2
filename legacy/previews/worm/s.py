from playwright.sync_api import sync_playwright
from PIL import Image
import sys
F=eval(sys.argv[1]);Z=float(sys.argv[2]);W=int(sys.argv[3])
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':950},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e.stack[:500]));g.goto('file:///home/claude/worm/index.html');g.wait_for_timeout(300);ims=[]
    for m,T in F:
        g.evaluate("([m,z])=>{__e.run(false);__e.Q.zoom=z;__e.fit();__e.play(m)}",[m,Z]);bx=g.locator('#sv').bounding_box();t=0
        for x in T:
            g.evaluate("d=>{for(let i=0;i<d*100;i++)__e.tick(10);__e.render()}",x-t);t=x
            g.screenshot(path='t.png',clip={'x':bx['x']+bx['width']/2-W/2,'y':bx['y']+bx['height']-W*.8,'width':W,'height':W*.8});ims.append(Image.open('t.png').convert('RGB').resize((500,400)));print(x,g.evaluate("__e.get().msg"))
    o=Image.new('RGB',(2012,((len(ims)+3)//4)*404))
    for i,m in enumerate(ims):o.paste(m,(i%4*504,i//4*404))
    o.save('f.png')
