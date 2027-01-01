import sys,os
from playwright.sync_api import sync_playwright
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
# 用法：film_frost1.py 按钮 秒,秒,秒 [底色 0-2]
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:900]));g.on('console',lambda m:print('LOG',m.text[:200]) if m.type=='error' else 0);g.goto(f'file://{R}/previews/frost1/index.html');g.wait_for_timeout(400);ev=g.evaluate;ev("__t.stop()")
    for a in sys.argv[1:]:
        k,ts=a.split(':');bs=k.split('+')
        for x in bs:ev(f"document.getElementById('{x}').click()")
        t=0
        for s in ts.split(','):
            s=float(s);ev(f"__t.step({int((s-t)*60)})");t=s;n=f"/tmp/f_{bs[-1]}_{s:g}.png";g.screenshot(path=n,clip=dict(x=0,y=0,width=1100,height=505));print(n,ev("say.textContent"),'|',ev("st.textContent"))
