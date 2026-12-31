from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in(1100,390):
        g=b.new_page(viewport={'width':w,'height':850});g.on('pageerror',lambda e:print('ERR',e.stack[:400]));g.goto('file:///home/claude/worm/index.html');g.wait_for_timeout(300)
        print(g.evaluate("""()=>{__e.run(false);const out={};for(const m of['','head','tail','stomp','snap','dead','none'])for(const L of[.7,1,1.6]){__e.Q.len=L;__e.Q.wig=L==1?100:200;__e.Q.odds=100;__e.play(m);let bad=0,far=0,st=0,mx=0,left=0,seen={};for(let i=0;i<9000;i++){__e.tick(12);const q=__e.get();seen[q.msg]=1;for(const R of q.RP){for(let k=0;k<R.n.length-1;k++){const d=Math.hypot(R.n[k].x-R.n[k+1].x,R.n[k].y-R.n[k+1].y)/R.l;mx=Math.max(mx,d);if(d>1.7)st++}if(R.n.some(p=>!(Math.abs(p.x-q.me.x)<250)))far++}if(q.msg=='美滋滋'&&q.RP.length)left++;if(i%6==0){__e.render();if(/NaN|undefined/.test(document.getElementById('wo').innerHTML))bad++}}out[m+L]=[bad,far,st,+mx.toFixed(2),left,Object.keys(seen).length]}return JSON.stringify([out,document.documentElement.scrollWidth])}"""))
