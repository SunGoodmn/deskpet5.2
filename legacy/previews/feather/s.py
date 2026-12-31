from playwright.sync_api import sync_playwright
from PIL import Image
import sys
k=sys.argv[1];T=eval(sys.argv[2]);Z=float(sys.argv[3]) if len(sys.argv)>3 else 2
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e.stack[:500]))
    g.goto('file:///home/claude/feather/index.html');g.wait_for_timeout(300);g.evaluate("([k,z])=>{__e.run(false);__e.Q.zoom=z;__e.fit();__e.play(k)}",[k,Z]);bx=g.locator('#sv').bounding_box();t=0;ims=[]
    for x in T:
        g.evaluate("d=>{for(let i=0;i<d*100;i++){__e.tick(10);if(i%3==0)__e.render()}__e.render()}",x-t);t=x
        g.screenshot(path='t.png',clip=bx if len(sys.argv)<5 else (lambda c:{'x':max(bx['x'],min(bx['x']+bx['width']-520,bx['x']+c*Z-260)),'y':bx['y']+bx['height']-400,'width':520,'height':400})(g.evaluate('__e.get().me.x')));m=Image.open('t.png').convert('RGB');ims.append(m.resize((1000,int(m.height*1000/m.width))));print(x,g.evaluate("__e.get().msg"))
    H=ims[0].height+4;o=Image.new('RGB',(2004,((len(ims)+1)//2)*H))
    for i,m in enumerate(ims):o.paste(m,(i%2*1004,i//2*H))
    o.save('f.png')
