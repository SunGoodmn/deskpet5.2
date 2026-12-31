from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':950},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e.stack[:500]));g.goto('file:///home/claude/cache/index.html');g.wait_for_timeout(300);ims=[]
    W=460
    def shot(re,dt):
        g.evaluate("([r,d])=>{let i=0;const R=new RegExp(r);while(r&&!R.test(__e.get().msg)&&i++<4000)__e.tick(10);for(let i=0;i<d*100;i++)__e.tick(10);__e.render()}",[re,dt]);bx=g.locator('#sv').bounding_box()
        g.screenshot(path='t.png',clip={'x':bx['x']+bx['width']/2-W/2,'y':bx['y']+bx['height']-W*.8,'width':W,'height':W*.8});ims.append(Image.open('t.png').convert('RGB').resize((500,400)));print(len(ims),g.evaluate("__e.get().msg"))
    g.evaluate("()=>{__e.run(false);__e.Q.zoom=2.9;__e.fit();__e.play('forget')}")
    for a in [('捡起',.48),('左右',.5),('叼着',.4),('瞟',.3),('先放',.6),('啄个',.24),('',.4),('叼起种子',.33),('塞进',.05),('',.3),('扒过来',.3),('',.6),('',.5),('拍实',.15),('歪头',.7),('装作',.5),('结果',2.5),('',6)]:shot(*a)
    g.evaluate("()=>{__e.play('keep');__e.tick(1)}")
    for a in [('是这儿吧',.6),('扒开',.25),('',.4),('找到',.45),('头一甩',.25),('',.12)]:shot(*a)
    o=Image.new('RGB',(2012,((len(ims)+3)//4)*404))
    for i,m in enumerate(ims):o.paste(m,(i%4*504,i//4*404))
    o.save('m.png')
