import sys
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
def sheet(L,n,c=4,w=440,h=280):
    o=Image.new('RGB',(c*w,-(-len(L)//c)*h));d=ImageDraw.Draw(o)
    for k,(i,t) in enumerate(L):o.paste(i.resize((w,h)),((k%c)*w,(k//c)*h));d.text(((k%c)*w+4,(k//c)*h+3),t,fill='#f80')
    o.save(n)
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:700]));g.goto('file:///home/claude/dp/DeskPet-5.0-source/previews/ice1/index.html');g.wait_for_timeout(400);ev=g.evaluate;ev("__t.stop()")
    def film(name,fr,dt,setup='',w=440,c=4,bg=None):
        L=[]
        if setup:ev(setup)
        for i in range(fr):
            ev(f"__t.step({dt})");x=ev("(__t.foc()-__t.cam()[1])*__t.cam()[0]");x=max(0,min(1100-w,x-w/2));g.screenshot(path='/tmp/q.png',clip=dict(x=x,y=486-w*7/11,width=w,height=w*7/11));L.append((Image.open('/tmp/q.png').copy(),f'{name}{i}'))
        sheet(L,f'/tmp/i_{name}.png',c)
    for k in sys.argv[1:]:
        if k=='slip':film(k,24,6,"()=>{document.getElementById('slip').click();for(let i=0;i<900&&!/一脚/.test(document.getElementById('say').textContent);i++)__t.step(3)}")
        if k=='glide':film(k,16,7,"()=>{document.getElementById('glide').click();for(let i=0;i<900&&!/点/.test(document.getElementById('say').textContent);i++)__t.step(3);__t.step(40)}")
        if k=='peck':film(k,28,16,"()=>{document.getElementById('peck').click();for(let i=0;i<900&&!/歪头/.test(document.getElementById('say').textContent);i++)__t.step(3)}")
        if k=='spring':film(k,20,85,"()=>{document.getElementById('spring').click()}",560)
        if k=='bath':film(k,16,60,"()=>{document.getElementById('jm').click();document.getElementById('bath').click();for(let i=0;i<900&&!/蹚/.test(document.getElementById('say').textContent);i++)__t.step(3)}")
        if k=='shell':film(k,12,14,"()=>document.getElementById('shell').click()",560)
        if k=='melt':film(k,16,22,"()=>document.getElementById('melt').click()")
        if k=='ball':film(k,8,18,"()=>document.getElementById('ball').click()",560)
        if k=='man':film(k,28,6,"()=>{document.getElementById('man').click();__t.step(118)}")
        if k=='scald':film(k,12,22,"()=>{document.getElementById('scald').click();__t.step(20)}")
        if k=='thaw':film(k,12,60,"()=>{document.getElementById('thaw').click();__t.fol='spring'}",560)
