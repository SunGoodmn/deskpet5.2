# 春夏秋：一个网页里同时跑后台页和几块屏幕的画面页（iframe），按假时间快进，两边互相报信。用法 green.py 布局 脚本 [种子]
from pathlib import Path
_ROOT = Path(__file__).resolve().parents[2]
import sys,json,http.server,threading,functools
from playwright.sync_api import sync_playwright
R=str(_ROOT)
exec(open(R+'/tests/soak/winter.py', encoding='utf-8').read().split('MOCK=')[0])
INI="""window.__q={};window.__out=[];window.deskIO={on:(c,f)=>{__q[c]=f},send:(c,...a)=>{if(c=='err')(top.__er=top.__er||[]).push('SIMERR '+a[0]);else if(c!='frame'){__out.push([c,...a])}}};if(window!==top){window.requestAnimationFrame=f=>{window.__raf=f;return 1};const ce=console.error.bind(console);console.error=(...a)=>{(top.__er=top.__er||[]).push(a.join(' ').slice(0,600));ce(...a)};addEventListener('error',e=>(top.__er=top.__er||[]).push('ERR '+(e.error&&e.error.stack||e.message)))}"""
HOST="""<!DOCTYPE html><body style="margin:0"><script>
let A=7;const rnd=()=>{A|=0;A=A+0x6D2B79F5|0;let t=Math.imul(A^A>>>15,1|A);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
window.boot=async(L,seed,bg)=>{A=seed;const mk=(u,w,h)=>new Promise(r=>{const f=document.createElement('iframe');f.style.cssText='border:0;display:block;width:'+w+'px;height:'+h+'px';f.onload=()=>r(f.contentWindow);f.src=u;document.body.append(f)});
 window.VW={};for(const o of L){const w=await mk('/app/world-view.html',(o.x1-o.x0)*(window.ZZ||1),(o.y1-o.y0)*(window.ZZ||1));w.document.body.style.background=bg;w.Math.random=rnd;if(!w.__q.origin)throw Error(JSON.stringify(window.__er));w.__q.origin({x:o.x0,y:o.y0,w:o.x1-o.x0,h:o.y1-o.y0,z:window.ZZ||1});w.Fd=w.__fd;w.WV_=1;VW[o.id]=w}
 const g=await mk('/app/world-sim.html',10,10);window.G=g;g.Math.random=rnd;g.__q.init({screens:L,rule:{},rm:{},odds:{wP:35,wT:12,wB:25,wO:18,wS:10,pj:60,pc:40,pt:15,pb:50,pm:85,wk:3.5,ch:70},pace:1,lively:1,text:'',season:false,snow:'mid',allday:false,world:null});window.w=g.__w;w.Nt.hr=11;w.reset('none')};
// 跑 sec 秒：后台一步 d，画面两边同步
let RT=1000;window.go=(sec,d=1/30,noview,q)=>{for(const id in VW)VW[id].Fd.quiet=q?1:0;const n=Math.round(sec/d);for(let i=0;i<n;i++){w.run(d,w.resting);flush();if(!noview)for(const id in VW){const v=VW[id],F=v.Fd;if(!q)RT+=d*1000/Object.keys(VW).length;try{q?F.frame(d,v.deskIO):v.__raf(RT)}catch(e){(window.__er=window.__er||[]).push('FD '+e.stack.slice(0,600))}for(const o of v.__out.splice(0))if(o[0]=='gs')w.Gn.got(+id,JSON.parse(JSON.stringify(o[1])))}}};
window.flush=()=>{const f=JSON.parse(JSON.stringify(w.frame()));for(const id in f)if(VW[id])VW[id].__q.frame(f[id])};
</script></body>"""
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        if s.path=='/host':
            b=HOST.encode();s.send_response(200);s.send_header('content-type','text/html');s.send_header('content-length',str(len(b)));s.end_headers();s.wfile.write(b)
        else:super().do_GET()
class G_:
    def __init__(s,p,lay='1',seed=7,bg='#3a4350',gl=1,z=1,dpr=1):
        s.sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=s.sv.serve_forever,daemon=True).start()
        s.b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] if gl else ['--disable-gpu','--disable-webgl','--disable-webgl2','--disable-3d-apis']);s.L=[{k:(v/z if k in('x0','x1','y0','y1','top','fl','cm') else {q:u/z for q,u in v.items()} if k=='b' else v) for k,v in o.items()} for o in LAY[lay]]
        s.g=s.b.new_page(viewport=dict(width=1920,height=1080),device_scale_factor=dpr);s.g.set_default_timeout(0);s.g.add_init_script(INI);s.g.goto(f'http://127.0.0.1:{s.sv.server_port}/host');s.ev('z=>window.ZZ=z',z);s.ev('([L,s,b])=>boot(L,s,b)',[s.L,seed,bg])
    def ev(s,js,a=None):return s.g.evaluate(js,a)
    def go(s,sec,d=1/30,q=0):
        while sec>0:s.ev('([s,d,q])=>go(s,d,0,q)',[min(sec,20),d,q]);sec-=20
    def shot(s,name,id=1,clip=None):
        s.ev('async id=>{const v=VW[id];for(let i=0;i<3;i++)await new Promise(r=>setTimeout(r,20))}',id);f=s.g.query_selector_all('iframe')[[o['id'] for o in s.L].index(id)];bx=f.bounding_box();c=clip or (0,0,bx['width'],bx['height']);s.g.screenshot(path=name,full_page=True,clip=dict(x=bx['x']+c[0],y=bx['y']+c[1],width=c[2],height=c[3]))
    def er(s):return s.ev('()=>(window.__er||[]).slice(0,8)')
if __name__=='__main__':
    with sync_playwright() as p:
        w=G_(p,sys.argv[1],int(sys.argv[3]) if len(sys.argv)>3 else 7);exec(open(sys.argv[2]).read());print('错',json.dumps(w.er(),ensure_ascii=False)[:3000]);w.b.close()
