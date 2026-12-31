from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':900,'height':800});er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]))
    g.goto('file:///home/claude/desk/previews/crow11/index.html');g.wait_for_timeout(300);print(er);bx=g.locator('#bx');k=0
    def s():
        global k;bx.screenshot(path=f'/tmp/k{k:02d}.png');k+=1
    g.evaluate("__c('hold',1)")
    for i in range(1500):
        r=g.evaluate("__a(.03)")
        if '掉了' in r[2]:break
    print(i,r);s()
    for d in(.12,.25,.5,.7,1.4):print(g.evaluate(f"[__a({d}),Fg.job,Fg.X,Fg.y,Fg.msg,__f()]"));s()
    g.evaluate("__c('feather',1)");print(g.evaluate("__a(3)"));s()
    for d in(1.5,1.2,1.7,1.2,2.5):print(g.evaluate(f"[__a({d}),__w.Fe.FE.map(f=>[f.st,f.x|0,f.y|0])]"));s()
    # 多轮：救 12 次
    print(g.evaluate("(()=>{let bad=0,ok=0;for(let i=0;i<10;i++){__c('hold',1);let s=0;for(let k=0;k<600;k++){const r=__a(.04);if(!isFinite(Fg.X+Fg.y)||Fg.X<-40||Fg.X>__w.scrW+0)bad++;if(r[2].includes('掉了'))s=1;if(s&&r[1]=='')  {ok++;break}}}return[bad,ok]})()"));print(er);b.close()
