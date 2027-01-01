from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for W in(1100,390):
        g=b.new_page(viewport={'width':W,'height':900},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:600]));g.goto('file:///home/claude/dp/DeskPet-5.0-source/previews/snow2/index.html');g.wait_for_timeout(300)
        print(W,g.evaluate("""()=>{__t.stop();const R=Math.random,B=['make','heap','roll','swing','nose','hit','melt','mine','wake'],seen={},c={};let bad=0,down=0,px=null,jump=0,mj='';Man.K.three=50;for(let i=0;i<60*1500;i++){
          if(R()<.0012){const k=B[R()*B.length|0];if(!(k=='make'||k=='heap')||R()<.3){document.getElementById(k).click();c[k]=(c[k]||0)+1;px=null}}
          const m=Man.m;if(!down&&R()<.002&&m){const o=Man.at(),h=o.c[m.n-1],q=R()<.6?h:o.c[0];Man.ptr=q;if(Man.down(...q)){down=20+R()*200|0;c.按=(c.按||0)+1}}else if(down){const a=[m?m.x+(R()-.5)*220:300,__t.H()-R()*200];if(R()<.1)window.tp=a;if(window.tp)Man.move(...tp);if(--down==0){Man.up();Man.ptr=null}}else if(R()<.002)Man.ptr=R()<.5?[R()*__t.W(),__t.H()-60]:null;
          Snow.step(1/60);Man.step(1/60);const n=Man.m;const s=Man.say();seen[s.slice(0,6)]=1;if(n){if(!isFinite(n.x+n.lift+n.tilt+n.h[0][0]+n.h[1][1]+n.rs[0]))bad++;if(px!=null&&Math.abs(n.x-px)>6){jump++;mj=s}px=n.x;if(n.x<0||n.x>__t.W())bad++}else px=null;if(i%400==0)__t.show()}
          let a=performance.now();for(let i=0;i<60;i++){Snow.step(1/60);Man.step(1/60);__t.show()}return JSON.stringify({bad,jump,mj,c,看到:Object.keys(seen),每帧毫秒:((performance.now()-a)/60).toFixed(2),宽:document.documentElement.scrollWidth})}"""))
    b.close()
