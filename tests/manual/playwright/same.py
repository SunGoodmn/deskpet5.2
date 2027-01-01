# 不是冬天的时候，要和装冬天以前一模一样：两份程序喂同一串随机数，逐帧比。用法 same.py 旧app 新app 小时
from pathlib import Path
_ROOT = Path(__file__).resolve().parents[3]
import sys,json
from playwright.sync_api import sync_playwright
exec(open(_ROOT / 'tests/soak/winter.py', encoding='utf-8').read().split('MOCK=')[0])
JS="""async([L,seed,H])=>{const w=__w;let a=seed,pn=0;window.__R=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};performance.now=()=>pn;const D=Date;w.OC.set({wP:35,wT:12,wB:25,wO:18,wS:10,pj:60,pc:40,pt:15,pb:50,pm:85,wk:3.5,ch:70});w.Se.auto=false;w.text="愿你取得神明的注视";w.Nt.hr=11;w.screens(L);w.reset();const o=[];let h=0;const N=H*3600/.03;const hs=s=>{for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0};
let s2=99;const r2=()=>{s2=(s2*16807)%2147483647;return s2/2147483647};let btn=0,cur=[700,900];for(let i=0;i<N;i++){pn+=30;if(r2()<.02)cur=[r2()*1500,600+r2()*380];w.cursor(...cur);if(btn){if(--btn==0)w.up()}else if(r2()<.01){w.down(r2()<.8?'L':'R');btn=3+r2()*20|0}w.tick(.03);if(i%5==0){const f=w.frame();for(const k in f)for(const q in f[k])if(!/^(w\\d|g[cbe])$/.test(q))hs(q+JSON.stringify(f[k][q]))}if(i%20000==0){o.push(h);await new Promise(r=>setTimeout(r))}}o.push(h);return[o,w.cntOf()]}"""
INI="{let a=7;Math.random=()=>window.__R();window.__R=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};const D0=Date;let n=1767000000000;Date.now=()=>n;performance.now=()=>0}"
with sync_playwright() as p:
    b=p.chromium.launch();R=[]
    for lay,seed in(('1',5),('3',6)):
        r=[]
        for d in sys.argv[1:3]:
            g=b.new_page();g.add_init_script(INI);g.set_default_timeout(0);g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.goto(f'file://{d}/world-sim.html');r.append(g.evaluate(JS,[LAY[lay],seed,float(sys.argv[3])]));g.close()
        k=next((i for i,(x,y) in enumerate(zip(r[0][0],r[1][0])) if x!=y),None);print(lay,'一样' if k is None else f'第 {k} 段起不一样',json.dumps(r[1][1],ensure_ascii=False)[:400])
    b.close()
