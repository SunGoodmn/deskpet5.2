from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':950},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e.stack[:500]));g.goto('file:///home/claude/wall/index.html');g.wait_for_timeout(300);ims=[]
    def shot(js):
        g.evaluate("()=>{"+js+";__e.render()}");bx=g.locator('#sv').bounding_box();g.screenshot(path='t.png',clip={'x':bx['x']+bx['width']-330,'y':bx['y']+40,'width':330,'height':400});ims.append(Image.open('t.png').convert('RGB'));print(g.evaluate("__e.get().msg"))
    T="const T=s=>{for(let i=0;i<s*100;i++)__e.tick(10)};"
    shot("__e.run(false);__e.Q.slip=0;__e.Q.zoom=3;__e.fit();__e.play('sq','wall');"+T+"T(1.6)")
    shot(T+"T(3)");shot(T+"__e.poke();T(.35)");shot(T+"T(.5)")
    shot("__e.Q.slip=100;__e.play('sq','page');"+T+"let i=0;while(!/滑/.test(__e.get().msg)&&i++<3000)__e.tick(10);T(.3)");shot(T+"T(.4)")
    shot("let i=0;while(!/收回/.test(__e.get().msg)&&i++<4000)__e.tick(10);"+T+"T(1)");shot(T+"T(1)")
    o=Image.new('RGB',(660*4+12,1604))
    for i,m in enumerate(ims):o.paste(m,(i%4*664,i//4*804))
    o.resize((1990,1202)).save('z.png')
