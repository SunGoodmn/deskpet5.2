from playwright.sync_api import sync_playwright
from PIL import Image
import sys
F=eval(sys.argv[1]);Z=float(sys.argv[2]) if len(sys.argv)>2 else 2.2;W=int(sys.argv[3]) if len(sys.argv)>3 else 0
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':950},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e.stack[:500]))
    g.goto('file:///home/claude/wall/index.html');g.wait_for_timeout(300);ims=[]
    for m,bg,hr,T in F:
        g.evaluate("([m,b,h,z])=>{__e.run(false);__e.Q.zoom=z;__e.Q.hour=h;__e.fit();__e.play(m,b)}",[m,bg,hr,Z]);bx=g.locator('#sv').bounding_box();t=0
        for x in T:
            g.evaluate("d=>{for(let i=0;i<d*100;i++)__e.tick(10);__e.render()}",x-t);t=x
            c=dict(bx)
            if W:c={'x':bx['x']+bx['width']/2-W/2,'y':bx['y']+bx['height']-W*.72,'width':W,'height':W*.72}
            g.screenshot(path='t.png',clip=c);i=Image.open('t.png').convert('RGB');ims.append(i.resize((1000,int(i.height*1000/i.width))));print(m,x,g.evaluate("__e.get().msg"))
    H=ims[0].height+4;o=Image.new('RGB',(2004,((len(ims)+1)//2)*H))
    for i,m in enumerate(ims):o.paste(m,(i%2*1004,i//2*H))
    o.save('f.png')
