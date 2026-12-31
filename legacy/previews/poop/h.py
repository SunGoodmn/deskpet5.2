from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':950});g.goto('file:///home/claude/poop/index.html')
    print(g.evaluate("()=>{__o.run(false);__o.mode('stop');let a=null,m=0;for(let i=0;i<30000;i++){__o.tick(10);const q=__o.get(),s=q.snap;if(q.pt>.3&&q.pt<1){const h=[s.p[0]+.5*s.sx*s.hc[0],s.p[1]+.5*(s.hc[1]-s.gl)];if(!a)a=h;m=Math.max(m,Math.hypot(h[0]-a[0],h[1]-a[1]))}else a=null}return m}"))
