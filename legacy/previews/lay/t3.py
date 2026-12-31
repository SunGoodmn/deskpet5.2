from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':700,'height':700});g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file:///home/claude/lay/index.html');g.wait_for_timeout(300)
    for w,k in ((0,'cabbage'),(1,'cabbage'),(1,'lettuce'),(2,'lettuce')):
      for a in ('topR','tug','give','bite'):
        print(w,k,a,g.evaluate("""([w,k,a])=>{const P=__p;P.run(false);P.Q.where=w;P.Q.kind=k;P.Q.look=4;P.fit();P.play(a);P.run(false);let a0=null,j=[],nan=0,t=0,i=0;while(t<30){P.tick(12);if(i++%4==0)P.render();t+=.012;const G=P.get(),s=G.snap;if(!isFinite(s.p[0]+s.p[1]+s.th+(s.hc?s.hc[0]:0)))nan++;if(a0){const d=Math.hypot(s.p[0]-a0.p[0],s.p[1]-a0.p[1]),q=Math.abs(s.th-a0.th);if((d>16||q>14)&&a0.sx*s.sx>0)j.push(G.msg.slice(0,8)+' '+d.toFixed(0)+' '+q.toFixed(0))}a0={p:[...s.p],th:s.th,sx:s.sx};if(!G.job&&!G.seq.length)break}
     return [t.toFixed(1),'nan',nan,P.get().pl.st,P.get().seeds.length,j.slice(0,4).join('|')].join(' ')}""",[w,k,a]),flush=True)
