from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':950},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e.stack[:500]));g.goto('file:///home/claude/cache/index.html');g.wait_for_timeout(300);ims=[]
    W=460
    def shot(re,dt):
        g.evaluate("([r,d])=>{let i=0;const R=new RegExp(r);while(r&&!R.test(__e.get().msg)&&i++<4000)__e.tick(10);for(let i=0;i<d*100;i++)__e.tick(10);__e.render()}",[re,dt]);bx=g.locator('#sv').bounding_box()
        g.screenshot(path='t.png',clip={'x':bx['x']+bx['width']/2-W/2,'y':bx['y']+bx['height']-W*.8,'width':W,'height':W*.8});ims.append(Image.open('t.png').convert('RGB').resize((500,400)));print(len(ims),g.evaluate("__e.get().msg"))
    g.evaluate("()=>{__e.run(false);__e.Q.zoom=2.9;__e.fit();__e.play('flat')}")
    for a in [('点一下|被挖',.2),('挖开了',.1),('急忙',.35),('急忙',.7),('谁动',.4),('扒过来',.7),('拍实',.1),('瞪你',.7),('站到',.3),('换着踩',.2),('',.3),('',.3),('',.6),('',.8),('踩平了',.5),('没了',.8)]:shot(*a)
    o=Image.new('RGB',(2012,((len(ims)+3)//4)*404))
    for i,m in enumerate(ims):o.paste(m,(i%4*504,i//4*404))
    o.save('p.png')
