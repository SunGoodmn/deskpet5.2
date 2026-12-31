import os
from playwright.sync_api import sync_playwright
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
with sync_playwright() as p:
    b=p.chromium.launch()
    for W in(1100,390):
        g=b.new_page(viewport={'width':W,'height':900},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:700]));g.goto(f'file://{R}/previews/frost1/index.html');g.wait_for_timeout(500)
        print(W,g.evaluate("""()=>{__t.stop();const R=Math.random,B=['all','in','leaf','snow1','out','full','shake','hcrow','hman','hshell','seal','done','half','small','tap','knock','warm','gnaw','v0','v1','v2','v3','fast'],c={},see={},hv={};let bad=0,mxT=0,mxS=0,nT=0,sT=0,nS=0,sS=0,mb=0,big=0;const bj={};let old=new Map();
          for(let i=0;i<60*400;i++){if(R()<.0016){const k=B[R()*B.length|0];document.getElementById(k).click();c[k]=(c[k]||0)+1;old.clear()}if(R()<.002){const L=Fr.list;const t=L[R()*L.length|0];if(t)t.hive?Hw.poke():Fr.shake(t)}
           let a=performance.now();__t.tick(1/60);a=performance.now()-a;sT+=a;nT++;if(a>40)big++;mxT=Math.max(mxT,a);
           const s=Crow.snap;if(s&&!isFinite(s.p[0]+s.p[1]+s.th))bad++;for(const t of Fr.list){if(!isFinite(t.fr+t.rt+t.k))bad++;for(const q of t.ic)if(!isFinite(q.g+q.l)||q.g<0)bad++}for(const q of Hw.bees){if(!isFinite(q.x+q.y))bad++;const o=old.get(q);if(o&&Math.hypot(q.x-o[0],q.y-o[1])>9)bj[q.pose]=(bj[q.pose]||0)+1;old.set(q,[q.x,q.y])}mb=Math.max(mb,Hw.bees.length);if(i%60==0)for(const v of Snow.f.depth)if(!isFinite(v)||v<-.01)bad++;
           if(i%30==0){a=performance.now();__t.show();a=performance.now()-a;sS+=a;nS++;mxS=Math.max(mxS,a);see[say.textContent.slice(0,9)]=1;hv[(Hw.said||'').slice(0,8)]=1}}
          return JSON.stringify({bad,蜂跳:bj,最多蜂:mb,算均:+(sT/nT).toFixed(2),算最慢:mxT|0,超40毫秒次数:big,画均:+(sS/nS).toFixed(2),画最慢:mxS|0,c,see:Object.keys(see),hv:Object.keys(hv),宽:document.documentElement.scrollWidth})}"""))
        g.evaluate("full.click();v0.click();bg1.click();__t.step(30)");g.screenshot(path=f'/tmp/fs_{W}.png',full_page=True)
