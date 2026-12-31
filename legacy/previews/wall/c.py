from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in(1100,390):
        g=b.new_page(viewport={'width':w,'height':850});g.on('pageerror',lambda e:print('ERR',e.stack[:400]));g.goto('file:///home/claude/wall/index.html');g.wait_for_timeout(300)
        print(g.evaluate("""()=>{__e.run(false);__e.Q.hold=5;__e.Q.ff=12;__e.play('');let bad=0,r=0,rn=0,seen={},m={},pv;for(let i=0;i<90000;i++){__e.tick(12);if(i%313==0)__e.poke();if(i==45000){__e.Q.hour=15;__e.play('');__e.tick(12)}if(i%6==0){const t=performance.now();__e.render();r+=performance.now()-t;rn++}const q=__e.get(),s=q.snap;seen[q.msg]=1;if(i%200==0&&/NaN|undefined/.test(document.getElementById('sv').innerHTML))bad++;if(pv&&pv.sx===s.sx&&s.p[0]>-60&&pv.p[0]>-60)for(const[k,a,c]of[['x',s.p[0],pv.p[0]],['hx',s.hc[0],pv.hc[0]],['ps',(s.ps||0)/5,(pv.ps||0)/5],['ow',(s.ow||0)*50,(pv.ow||0)*50]]){const d=Math.abs(a-c);if(!m[k]||d>m[k][0])m[k]=[+d.toFixed(1),q.msg]}pv=s}return JSON.stringify([bad,(r/rn).toFixed(2),m,Object.keys(seen).length,document.documentElement.scrollWidth])}"""))
