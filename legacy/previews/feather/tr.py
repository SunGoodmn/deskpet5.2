from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e.stack[:500]))
    g.goto('file:///home/claude/feather/index.html');g.wait_for_timeout(300);ims=[]
    for m,n in(('mid',0),('mid',1),('fly',0),('fly',1),('mid',4),('shake',0)):
        g.evaluate("([m,n])=>{__e.run(false);__e.Q.zoom=2;__e.fit();__e.play(m,n)}",[m,n])
        r=g.evaluate("""()=>{let acc='',c0='',n=0,t=0,st=[],h0=0,land=0;for(let i=0;i<2600;i++){__e.tick(10);if(i%2==0)__e.render();const f=__e.get().FE[0];if(f){if(!n)h0=f.y;t+=.01;if(f.st&&!land)land=t;if(n%16==0&&f.st!=5&&!acc.includes('#'+n))acc+=document.getElementById('fe').innerHTML;n++;if(!c0)c0=document.getElementById('a1').outerHTML.replace('id="a1"','opacity=".25"');if(f.st==5)break}}document.getElementById('fe').innerHTML=acc;document.getElementById('a1').insertAdjacentHTML('beforebegin','<g id="gh">'+c0+'</g>');return [land.toFixed(2),t.toFixed(2),__e.get().msg,Math.round(__e.get().GY-h0)]}""");print(m,n,r)
        bx=g.locator('#sv').bounding_box();g.screenshot(path='t.png',clip=bx);ims.append(Image.open('t.png').convert('RGB').resize((1000,int(bx['height']*1000/bx['width']))));g.evaluate("()=>document.getElementById('gh').remove()")
    H=ims[0].height+4;o=Image.new('RGB',(2004,3*H))
    for i,m in enumerate(ims):o.paste(m,(i%2*1004,i//2*H))
    o.save('g.png')
