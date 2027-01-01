from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900},device_scale_factor=3);g.on('pageerror',lambda e:print('ERR',str(e)[:500]));g.goto('file:///home/claude/dp/DeskPet-5.0-source/previews/ice1/index.html');g.wait_for_timeout(300);ev=g.evaluate
    ev("()=>{__t.stop();__t.step(700)}");
    clip=lambda:dict(x=max(0,min(550,ev("(Ice.list[0].x-__t.cam()[1])*__t.cam()[0]")-275)),y=340,width=550,height=146)
    g.screenshot(path='/tmp/z1.png',clip=clip())
    ev("()=>{document.getElementById('bg1').click();__t.step(1)}");g.screenshot(path='/tmp/z2.png',clip=clip())
    ev("()=>{document.getElementById('bg2').click();document.getElementById('jf').click();__t.step(300)}");x=ev("(__t.foc()-__t.cam()[1])*__t.cam()[0]");g.screenshot(path='/tmp/z3.png',clip=dict(x=max(0,min(550,x-275)),y=340,width=550,height=146))
    ev("()=>{document.getElementById('bg1').click();document.getElementById('jm').click();__t.step(300)}");g.screenshot(path='/tmp/z4.png',clip=dict(x=0,y=200,width=1100,height=286))
    b.close()
from PIL import Image
o=Image.new('RGB',(1650,438*3+429));y=0
for i in(1,2,3):o.paste(Image.open(f'/tmp/z{i}.png'),(0,y));y+=438
o.paste(Image.open('/tmp/z4.png').resize((1650,429)),(0,y));o.save('/tmp/z.png')
