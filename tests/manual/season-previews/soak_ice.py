from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for W in(1100,390):
        g=b.new_page(viewport={'width':W,'height':900},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:700]));g.goto('file:///home/claude/dp/DeskPet-5.0-source/previews/ice1/index.html');g.wait_for_timeout(300)
        print(W,g.evaluate("""()=>{__t.stop();const R=Math.random,B=['slip','glide','peck','drink','bath','shell','ball','man','scald','spring','jm','jf','pond','thaw'],c={},see={},st={};let bad=0,jc=0,jm=0,wj='',px=null,mx=null,inW=0,mw=0,hi=0,down=0,lastb='';for(let i=0;i<60*1500;i++){
          if(R()<.0016){const k=B[R()*B.length|0];document.getElementById(k).click();c[k]=(c[k]||0)+1;px=mx=null;lastb=k;if(k=='slip'&&document.getElementById('snow').ariaPressed)0}
          if(!down&&R()<.001){const b=Snow.w.balls.list[0],m=Man.m;const q=b?[b.x,b.y]:m?Man.at().c[0]:[R()*__t.W(),__t.H()-4];if(b?Snow.down(...q):Man.down(...q)){down=40;window.wh=b?1:0;window.tq=q;c.按=(c.按||0)+1}}else if(down){tq=[Math.max(5,Math.min(__t.W()-5,tq[0]+(R()-.5)*30)),__t.H()-20-R()*60];wh?Snow.move(...tq):Man.move(...tq);if(!--down)wh?Snow.up(...tq):Man.up()}
          __t.tick(1/60);const s=Crow.snap,x=Crow.x;see[(Crow.msg||'').slice(0,7)]=1;for(const p of Ice.list)st[p.kind+p.st]=1;
          if(s&&!isFinite(s.p[0]+s.p[1]+s.th+s.hc[0]+s.gl))bad++;if(px!=null&&x>-60&&px>-60&&Math.abs(x-px)>14){jc++;wj=Crow.msg+'/'+(x-px|0)+lastb}px=x;const m=Man.m;if(m){if(!isFinite(m.x+m.tilt))bad++;if(mx!=null&&Math.abs(m.x-mx)>7)jm++;mx=m.x;if(Ice.wet(m.x)&&Ice.hot(m.x)<-m.rs[0])mw++}else mx=null;for(const p of Ice.list)if(!isFinite(p.t+p.g+p.fog))bad++;let q=0;if(i%60==0){for(const v of Snow.f.depth)q=Math.max(q,v);hi=Math.max(hi,q)}if(i%400==0)__t.show()}
          document.getElementById('jm').click();for(let i=0;i<600;i++)__t.tick(1/60);let a=performance.now();for(let i=0;i<60;i++)__t.tick(1/60);const t1=(performance.now()-a)/60;a=performance.now();for(let i=0;i<60;i++)__t.show();
          return JSON.stringify({bad,乌鸦跳:jc,wj,雪人跳:jm,雪人在水里帧:mw,最高雪:hi|0,雾团:Ice.puffs,c,动作:Object.keys(see),阶段:Object.keys(st),算毫秒:t1.toFixed(2),画毫秒:((performance.now()-a)/60).toFixed(2),宽:document.documentElement.scrollWidth})}"""))
        g.screenshot(path=f'/tmp/is_{W}.png',full_page=True)
