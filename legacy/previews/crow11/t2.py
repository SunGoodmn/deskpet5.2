from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':900,'height':800});er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]))
    g.goto('file:///home/claude/desk/previews/crow11/index.html');bb=g.locator('#bx').bounding_box()
    for i in range(300):
        g.wait_for_timeout(60)
        if '四处' in g.inner_text('#say'):break
    q=g.evaluate("document.getElementById('a1').getBoundingClientRect().toJSON()");g.mouse.click(q['x']+q['width']*.5,q['y']+q['height']*.5);g.wait_for_timeout(250);print(g.inner_text('#say'));g.wait_for_timeout(2500);print(g.inner_text('#say'))
    g.click('[data-k=feather]');g.wait_for_timeout(5000)
    f=g.evaluate("(()=>{const f=__w.Fe.FE.find(f=>f.st==5),m=document.getElementById('w').getScreenCTM();return[f.x*m.a+m.e,f.y*m.d+m.f]})()")
    g.mouse.move(*f);g.mouse.down();g.wait_for_timeout(260);g.mouse.move(f[0]+60,f[1]-150,steps=10);g.wait_for_timeout(500);print(g.inner_text('#say'),g.evaluate("__w.Fe.FE.map(f=>f.st)"));g.screenshot(path='/tmp/fe.png',clip=dict(x=0,y=0,width=900,height=bb['height']));g.mouse.up();g.wait_for_timeout(300);print(g.inner_text('#say'),g.evaluate("__w.Fe.FE.map(f=>f.st)"));g.wait_for_timeout(3500);print(g.evaluate("__w.Fe.FE.map(f=>[f.st,f.y|0])"))
    # 乌鸦正走过去玩时拿走
    print(g.evaluate("""(()=>{__c('feather',0);__a(3);let n=0,bad=0;for(let r=0;r<12;r++){__w.C.fq='feather';let f=null;for(let k=0;k<200;k++){const m=__a(.1);if(/走过去看看|落稳/.test(m[2])){const L=__w.Fe.FE.filter(f=>f.st!=9);for(const q of L)__w.Fe.grabF(q,q.x,200);n++;__a(1);for(const q of L)__w.Fe.freeF(q);break}}const z=__a(6);if(__w.Fe.FE.some(f=>!isFinite(f.x+f.y+f.a)))bad++}return[n,bad,__a(8)]})()"""))
    g.set_viewport_size({'width':390,'height':780});g.wait_for_timeout(300);print(g.evaluate('document.documentElement.scrollWidth'),er)
    g.set_viewport_size({'width':900,'height':800});g.goto('file:///home/claude/desk/previews/frog9/index.html');g.wait_for_timeout(300);print(g.evaluate("""(()=>{const K=['side','veg','pool','rain','sleep','out','held'],bad={};let s='';for(let i=0;i<220;i++){const a=Math.random();let w;if(a<.5){w=K[Math.random()*7|0];s=__q(w,0)}else if(a<.7){w='poke';Fg.poke(Fg.X+Math.random()-.5)}else if(a<.85){w='drag';if(Fg.pick(Fg.X,Fg.y)){Fg.hold(Math.random()*500,-Math.random()*250);__q(0,Math.random());Fg.letgo()}}else{w='wake';Fg.wake()}for(let k=0;k<12;k++){s=__q(0,.2);if(/NaN|undef/.test(s)||!Fg.gone&&!isFinite(Fg.X+Fg.y))bad['nan '+w]=1;if(!Fg.gone&&(Fg.X<-60||Fg.X>625||Fg.y>14))bad[w+' '+(Fg.X|0)+' '+(Fg.y|0)+' '+Fg.job]=1}}return bad})()"""))
    g.set_viewport_size({'width':390,'height':780});g.wait_for_timeout(400);g.evaluate("__t('rain',7)");g.screenshot(path='/tmp/mob.png');print(g.evaluate('document.documentElement.scrollWidth'),er);b.close()
