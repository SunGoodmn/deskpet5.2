from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in(1100,390):
        g=b.new_page(viewport={'width':w,'height':850},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e.stack[:400]));g.goto('file:///home/claude/snail/index.html');g.wait_for_timeout(300)
        for s in('hide','slow','eat','turn','under'):
            print(w,s,g.evaluate("""s=>{__e.run(false);__e.play(s);let bad=0,r=0,rn=0,seen={};for(let i=0;i<6000;i++){__e.tick(.03);seen[__e.get().msg]=1;if(i%15==0){const t=performance.now();__e.render();r+=performance.now()-t;rn++;if(/NaN|undefined/.test(document.getElementById('back').innerHTML+document.getElementById('front').innerHTML))bad++}}return JSON.stringify([bad,(r/rn).toFixed(1)+'ms',Object.keys(seen).length,document.documentElement.scrollWidth])}""",s))
        g.evaluate("()=>{__e.play('eat','page');for(let i=0;i<400;i++)__e.tick(.02);__e.render()}");g.screenshot(path=f'w{w}.png',full_page=True)
