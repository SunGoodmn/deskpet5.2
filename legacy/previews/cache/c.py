from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in(1100,390):
        g=b.new_page(viewport={'width':w,'height':850},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e.stack[:400]));g.goto('file:///home/claude/cache/index.html');g.wait_for_timeout(300)
        print(g.evaluate("""()=>{__e.run(false);const out={};for(const m of['forget','keep','','poke','flat'])for(const v of[1,3,6]){__e.Q.digs=__e.Q.rakes=v;__e.Q.pats=v-1;__e.play(m);let bad=0,mx=0,pv,seen={},M='';for(let i=0;i<12000;i++){__e.tick(12);if(m=='poke'&&i%400==0)__e.open();const q=__e.get(),s=q.snap;seen[q.msg]=1;if(pv&&pv.p[0]>-100&&s.p[0]>-100&&pv.sx==s.sx){const d=Math.hypot(s.hc[0]-pv.hc[0],s.hc[1]-pv.hc[1]);if(d>mx){mx=d;M=q.msg}}pv=s;if(i%6==0){__e.render();if(/NaN|undefined/.test(document.getElementById('sv').innerHTML))bad++}}out[m+v]=[bad,+mx.toFixed(1),M,Object.keys(seen).length]}return JSON.stringify([out,document.documentElement.scrollWidth])}"""))
        g.evaluate("()=>{__e.play('forget');for(let i=0;i<800;i++)__e.tick(12);__e.render()}");g.screenshot(path=f'/home/claude/cache/w{w}.png')
