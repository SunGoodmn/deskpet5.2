from playwright.sync_api import sync_playwright
from PIL import Image
import sys
F=[(4,.36),(4,.42),(4,.46),(4,.49),(4,.51),(4,.54),(4,.58),(4,.66),(5,.5),(6,.7)]+[(8,x/3.95) for x in(.25,.4,.5,.6,.75,1.1,2,3.3,3.5,3.7)]
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e.stack[:400]))
    g.goto('file:///home/claude/sleep/index.html');g.wait_for_timeout(300);g.evaluate("()=>{__e.Q.below=1;__e.fit()}");bx=g.locator('#sv').bounding_box();o=Image.new('RGB',(2000,2000))
    for i,(a,t) in enumerate(F):
        g.evaluate("([a,t])=>__e.act(a,t)",[a,t]);g.screenshot(path='t.png',clip={'x':bx['x']+bx['width']/2-200,'y':bx['y']+bx['height']-378,'width':400,'height':378});o.paste(Image.open('t.png').convert('RGB').resize((500,472)),(i%4*500,i//4*400) if 0 else (i%4*500,i//4*400))
    o.save('f.png');g.screenshot(path='p.png')
    print(g.evaluate("()=>{__e.play();let bad=0,m=0,w='',pv;for(let i=0;i<9000;i++){__e.tick(12);const q=__e.get(),s=q.snap;if(![s.th,...s.hc,...s.p,s.gl,...s.feet.flat()].every(Number.isFinite))bad++;if(pv)for(const[a,c]of[[s.hc[0],pv.hc[0]],[s.hc[1],pv.hc[1]],[s.R,pv.R],[s.th*2,pv.th*2],[s.feet[1][0],pv.feet[1][0]],[s.feet[1][1],pv.feet[1][1]],[(s.pf||0)*20,(pv.pf||0)*20]]){const d=Math.abs(a-c);if(d>m){m=d;w=q.msg}}pv=s}return [bad,m,w]}"))
    g.set_viewport_size({'width':360,'height':740});g.wait_for_timeout(200);print(g.evaluate('document.documentElement.scrollWidth'))
