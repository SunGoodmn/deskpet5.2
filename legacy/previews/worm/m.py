from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':950},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e.stack[:500]));g.goto('file:///home/claude/worm/index.html');g.wait_for_timeout(300);ims=[]
    W=420
    def shot(re,dt):
        g.evaluate("([r,d])=>{let i=0;const R=new RegExp(r);while(r&&!R.test(__e.get().msg)&&i++<4000)__e.tick(10);for(let i=0;i<d*100;i++)__e.tick(10);__e.render()}",[re,dt]);bx=g.locator('#sv').bounding_box()
        g.screenshot(path='t.png',clip={'x':bx['x']+bx['width']/2-W/2,'y':bx['y']+bx['height']-W*.8,'width':W,'height':W*.8});ims.append(Image.open('t.png').convert('RGB').resize((500,400)));print(len(ims),g.evaluate("__e.get().msg"))
    g.evaluate("()=>{__e.run(false);__e.Q.zoom=3.4;__e.fit();__e.play('stomp')}")
    for a in [('按到地上',.6),('抬脚',.15),('踩住',.15),('往上拽',.3),('再使劲',.2),('扯断',.05),('',.25),('',.5),('先吃',.1),('',.1),('',.08),('',.1),('咽下',.2),('咬住脚下',.5),('松脚',.3),('松脚',.6)]:shot(*a)
    g.evaluate("()=>__e.play('head')")
    for a in [('头往后',.05),('',.1),('',.08),('',.05),('',.05),('',.05),('',.1),('头往后',.2),('松口',.05),('',.08),('咽下',.1),('',.2)]:shot(*a)
    o=Image.new('RGB',(2012,((len(ims)+3)//4)*404))
    for i,m in enumerate(ims):o.paste(m,(i%4*504,i//4*404))
    o.save('m.png')
