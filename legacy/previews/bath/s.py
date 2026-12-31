from playwright.sync_api import sync_playwright
from PIL import Image
import sys
K=int(sys.argv[2]) if len(sys.argv)>2 else 0;Z=float(sys.argv[3]) if len(sys.argv)>3 else 2
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e.stack[:500]))
    g.goto('file:///home/claude/bath/index.html');g.wait_for_timeout(300);g.evaluate("()=>{__e.run(false);__e.Q.rounds=2;__e.Q.end=2;__e.Q.zoom=%s;__e.sync();__e.fit();__e.play(%d)}"%(Z,K));bx=g.locator('#sv').bounding_box()
    T=eval(sys.argv[1]);o=Image.new('RGB',(2200,((len(T)+2)//3)*560));t=0
    for i,x in enumerate(T):
        g.evaluate("d=>{for(let i=0;i<d*100;i++)__e.tick(10);__e.render()}",x-t);t=x
        g.screenshot(path='t.png',clip={'x':bx['x']+(150 if Z<3 else 220),'y':bx['y']+bx['height']-(300 if Z<3 else 340),'width':bx['width']-(300 if Z<3 else 440),'height':(300 if Z<3 else 340)});m=Image.open('t.png').convert('RGB').resize((733,int(733*(300 if Z<3 else 340)/(bx['width']-(300 if Z<3 else 440)))));o.paste(m,(i%3*733,i//3*(m.height+4)));print(x,g.evaluate('__e.get().msg'),g.evaluate('__e.get().W.length'))
    o.crop((0,0,2200,((len(T)+2)//3)*(m.height+4))).save('f.png')
