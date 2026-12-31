import os
from playwright.sync_api import sync_playwright
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
with sync_playwright() as p:
    b=p.chromium.launch()
    for W in(1100,390):
        g=b.new_page(viewport={'width':W,'height':900},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:700]));g.goto(f'file://{R}/previews/crow12/index.html');g.wait_for_timeout(300)
        print(W,g.evaluate("""()=>{__t.stop();const R=Math.random,B=['dig','snow','sleep','wall','man','shell','poop','icepoop','sow','bury','dead','sweep','proll','pswing','psnow','twig','seeds','one','hit','sm','thin','mid','thick'],c={},see={},said={};let bad=0,jc=0,wj={},jm=0,px=null,py=0,mx=null,hi=0,minSeed=9,last='',pm='',stuck=0,sx=0;Crow.Q.wall=50;for(let i=0;i<60*1800;i++){
          if(R()<.0012){const k=B[R()*B.length|0];if(['seeds','one','sm','sweep','proll','pswing'].includes(k))mx=null;document.getElementById(k).click();c[k]=(c[k]||0)+1;last=k;if(['man','sm','sweep','proll','pswing'].includes(k))mx=null}
          if(R()<.0006){Crow.poke();c.点乌鸦=(c.点乌鸦||0)+1}if(R()<.0012){const s=Win.shells()[0];if(s){const z=Win.tap(s);c['敲'+z]=(c['敲'+z]||0)+1}}if(R()<.0003)Crow.A.ripe();
          __t.tick(1/60);const s=Crow.snap,x=Crow.x,y=Crow.y;see[(Crow.msg||'').slice(0,8)]=1;if(Win.said)said[Win.said]=1;
          if(s&&!isFinite(s.p[0]+s.p[1]+s.th+s.hc[0]+s.gl+(s.phi||0)))bad++;if(px!=null&&x>-60&&px>-60&&x<__t.W()+60&&Math.hypot(x-px,y-py)>22){jc++;wj[pm+'→'+Crow.msg+' '+(x-px|0)+','+(y-py|0)]=1}px=x;py=y;pm=Crow.msg;
          const m=Man.m;if(m){if(!isFinite(m.x+m.tilt))bad++;if(mx!=null&&Math.abs(m.x-mx)>7)jm++;mx=m.x}else mx=null;if(i%60==0)for(const v of Snow.f.depth){if(!isFinite(v)||v<-.01)bad++;hi=Math.max(hi,v)}if(i%400==0)__t.show()}
          let a=performance.now();for(let i=0;i<60;i++)__t.tick(1/60);const t1=(performance.now()-a)/60;a=performance.now();for(let i=0;i<60;i++)__t.show();
          return JSON.stringify({bad,乌鸦跳:jc,wj:Object.keys(wj).slice(0,8),雪人跳:jm,最高雪:hi|0,中间:+(Man.midAvg()/5).toFixed(2),印子:Win.marks.length,塔菜:Tc.stat(),c,动作:Object.keys(see),said:Object.keys(said),算毫秒:t1.toFixed(2),画毫秒:((performance.now()-a)/60).toFixed(2),宽:document.documentElement.scrollWidth},null,0)}"""))
        g.screenshot(path=f'/tmp/cs_{W}.png',full_page=True)
