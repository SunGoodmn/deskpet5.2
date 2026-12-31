from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':850},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e.stack[:300]))
    g.goto('file:///home/claude/exit/index.html');g.wait_for_timeout(300);bx=g.locator('#sv').bounding_box();n=0
    for sd in(1,-1):
        g.evaluate("s=>{__e.run(false);__e.set(s);let i=0;while(!/临走/.test(__e.get().msg)&&i++<3000)__e.tick(10)}",sd)
        for t in (.3,.45,.45,.3,.12,.12,.12,.12,.12,.12,.12,.12)if sd>0 else(.3,.6,.7,.3,.25,.2):
            g.evaluate("t=>{for(let i=0;i<t*100;i++)__e.tick(10);__e.render()}",t);g.screenshot(path=f'f{n:02d}.png',clip={'x':bx['x']+(bx['width']-330 if sd>0 else 0),'y':bx['y'],'width':330,'height':bx['height']});n+=1
    print(g.evaluate("()=>{let m=0,w='',pv=null,nan=0;for(let i=0;i<20000;i++){__e.tick(12);const q=__e.get(),s=q.snap;if(![s.th,...s.hc,...s.p,s.gl,...s.feet.flat()].every(Number.isFinite))nan++;if(pv&&pv.sx==s.sx&&s.p[0]>-200&&pv.p[0]>-200&&s.p[0]>0&&s.p[0]<q.ww){const d=Math.max(Math.abs(s.p[0]-pv.p[0]),Math.abs(s.p[1]-pv.p[1]),Math.abs(s.th-pv.th)/2);if(d>m&&pv.p[0]>0&&pv.p[0]<q.ww){m=d;w=q.msg}}pv={p:[...s.p],th:s.th,sx:s.sx}}return [nan,m,w,__e.get().cnt]}"))
    g.evaluate("()=>{__e.set(1);for(let i=0;i<260;i++)__e.tick(12);__e.render()}");g.screenshot(path='p.png');g.set_viewport_size({'width':360,'height':740});g.wait_for_timeout(200);print(g.evaluate('document.documentElement.scrollWidth'))
