from playwright.sync_api import sync_playwright
from PIL import Image
import sys
F=eval(sys.argv[1]);ZZ=float(sys.argv[2]) if len(sys.argv)>2 else 2.8
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e.stack[:500]))
    g.goto('file:///home/claude/preen/index.html');g.wait_for_timeout(300);g.evaluate('z=>{__e.Q.zoom=z;__e.fit()}',ZZ);bx=g.locator('#sv').bounding_box();ims=[]
    for a,ts,*pp in F:
        if pp:g.evaluate("p=>{for(const k of['w','t'])Object.assign(__e.PIN[k],{p,ed:p>=1?0:__e.PIN.e(p),lo:0,slv:null,hold:null})}",pp[0])
        g.evaluate("a=>__e.do(a)",a);t=0
        for x in ts:
            g.evaluate("d=>{for(let i=0;i<d*100;i++)__e.tick(10);__e.render()}",x-t);t=x
            g.screenshot(path='t.png',clip={'x':bx['x']+bx['width']/2-190,'y':bx['y']+bx['height']-370,'width':380,'height':350});ims.append(Image.open('t.png').convert('RGB').resize((500,460)))
    n=(len(ims)+3)//4;o=Image.new('RGB',(2000,n*462))
    for i,m in enumerate(ims):o.paste(m,(i%4*500,i//4*462))
    o.save('f.png')
