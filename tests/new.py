# 4.2 新东西：雨、水花、青蛙、枯菜、碎巢，密集触发。用法 new.py 小时 屏幕(1/3/v) 乱点(0/1)
from pathlib import Path
_ROOT = Path(__file__).resolve().parent.parent
import sys,json
from playwright.sync_api import sync_playwright
H=float(sys.argv[1]);LAY=sys.argv[2];FZ=int(sys.argv[3])
def scr(id,x,y,w,h,top=0,bot=0,primary=False):return dict(id=id,b=dict(x=x,y=y,width=w,height=h),x0=x,x1=x+w,y0=y+top,y1=y+h-bot,top=y+top,fl=y+h-bot,cm=50 if primary else 40,primary=primary)
L={'1':[scr(1,0,0,1512,982,38,0,True)],'3':[scr(1,0,0,1512,982,38,0,True),scr(2,1512,-200,1920,1080,25),scr(3,-1920,100,1920,1080,25)],'v':[scr(1,0,0,1512,982,38,0,True),scr(2,0,982,1600,900,25)]}[LAY]
JS="""async([H,L,FZ])=>{const w=__w,R=Math.random,bad={},ex={},say=(k,m)=>{bad[k]=(bad[k]||0)+1;ex[k]??=m};w.OC.set({wP:35,wT:12,wB:25,wO:18,wS:10,pj:60,pc:40,pt:15,pb:50,pm:85,wk:3.5,ch:70});w.screens(L);w.reset();const F=w.Fg,G=w.Frog1,jobs={},states={};let pf=null,js='',jt=0,errs=0,cur=[700,500],btn=0,bh=0,msS=0,msN=0,mx=0,rs=0,T0=performance.now;
const N=H*3600/.03;for(let i=0;i<N;i++){try{if(i%40==0)w.Nt.hr=(8+i*.03/900)%24;const g=w.get();
 if(i%2000==0&&w.CAN.fcrow())w.doIt('fcrow');if(i%9000==0&&!w.Rn.on)w.Rn.nx=Math.min(w.Rn.nx,63);
 if(i%700==0){const k=['fcome','fwall','fveg','fshell','fbee','fpool','fworm','fcrow','rain','pool','bhive','bgrow','seed','bloom','snail','crow','purple','sun','wpeek','bath'];const c=k[R()*k.length|0];if(c!='purple'||R()<.2)w.doIt(c)}
 if(i%900==0&&g.plants.length){const p=g.plants[R()*g.plants.length|0];if(w.PM.dryP(p))R()<.5?w.PM.snapTop(p,R()<.5?-1:1):w.PM.topple(p,R()<.5?-1:1)}
 if(i%2500==0&&g.sn.st!='gone'&&g.sn.br&&w.SB.k.st=='shell'){w.SB.k.v=(R()-.5)*3000;w.SB.k.x=w.SB.pose.x;w.SB.k.st='floor';w.SB.k.A=0}
 if(i%1500==0&&w.Bz.FR.length){const e=w.Bz.FR.find(e=>e.st);if(e)w.Wx.crush(e)}
 if(FZ){w.PM.real(.03);if(R()<.02)cur=[cur[0]+(R()-.5)*900,cur[1]+(R()-.5)*500];if(R()<.01&&G.here()){const o=g.scr[G.sc];cur=[o.x0+F.X,o.fl+F.y-5]}else if(R()<.006){const f=w.Fe.FE[0];if(f){const o=g.scr[f.sc];cur=[o.x0+f.x,o.y0+f.y]}}else if(R()<.006){const p=g.plants.find(p=>w.PM.dryP(p));if(p){const o=g.scr[p.sc];cur=[o.x0+w.PM.X0(p),o.fl-60]}}else if(R()<.004&&w.Nt.Pd.st){const o=g.scr[w.Nt.Pd.sc];cur=[o.x0+w.Nt.Pd.x,o.fl-3]}
  cur=[Math.max(L[0].x0-1900,Math.min(3400,cur[0])),Math.max(-300,Math.min(1900,cur[1]))];w.cursor(...cur);if(btn){if(--bh<0){w.up();btn=0}}else if(R()<.05){w.down(R()<.7?'L':'R');btn=1;bh=R()<.4?2:R()*140;const t=w.get().grab;if(t)states['点'+t.t]=(states['点'+t.t]||0)+1}if(R()<.0002){rs=!rs}w.run(.03,!!rs);if(R()<.00005){w.screens(R()<.5?L:L.slice(0,1));pf=null}if(R()<.0001)w.load(JSON.parse(JSON.stringify(w.save())))}
 else{const a=performance.now();w.tick(.03);const e=performance.now()-a;msS+=e;msN++;mx=Math.max(mx,e);if(e>25){const k=(w.get().logs[0]?.s||'')+'|'+F.msg;(w.__sl=w.__sl||{})[k]=(w.__sl[k]||0)+1}}
 if(i%7==0){const f=w.frame();for(const k in f)for(const q in f[k]){const s=f[k][q];const t=typeof s=='string'?s:s&&q!='sea'?JSON.stringify(s):'';if(/NaN|undefined|Infinity/.test(t))say('画面NaN',q+' '+t.slice(Math.max(0,t.search(/NaN|undefined|Infinity/)-120),t.search(/NaN|undefined|Infinity/)+60))}}
 if(G.here()&&!(G.hk&&w.Worm.FG.st)){const o=w.get().scr[G.sc],p=[o.x0+F.X,o.fl+F.y];if(!isFinite(p[0]+p[1]))say('青蛙NaN',F.job+F.msg);if(pf&&Math.hypot(p[0]-pf.p[0],p[1]-pf.p[1])>46&&!FZ)say('青蛙瞬移',Math.hypot(p[0]-pf.p[0],p[1]-pf.p[1]).toFixed(0)+' '+pf.j+'→'+F.job+' '+F.msg+' '+pf.sf+F.sf+' sc'+pf.sc+G.sc);pf={p,j:F.job,sf:F.sf,sc:G.sc};if((F.X<-160||F.X>o.w+160||F.y>300)&&!G.lvg&&F.job!='leap'&&F.job!='jump')say('青蛙出界',[F.X|0,F.y|0,F.job,F.msg].join());
   const k=F.job+'|'+F.msg;states[F.sf]=(states[F.sf]||0)+.03;if(k===js){jt+=.03;if(jt>700&&!w.resting){say('青蛙卡住',k);jt=0}}else{js=k;jt=0;jobs[F.msg]=(jobs[F.msg]||0)+1}}else pf=null;
 if(w.rc[0]&&(w.__rc=(w.__rc||0)+.03)>90){say('清场太久',w.get().msg+w.get().sn.st+G.here()+w.Nt.Pd.st);w.__rc=0}else if(!w.rc[0])w.__rc=0;
 }catch(e){say('报错',e.stack.slice(0,420)+'@'+w.get().clk);if(++errs>6)break;w.reset();pf=null}
 if(i%4000==0)await new Promise(r=>setTimeout(r))}
return{bad,ex,慢:w.__sl,次数:w.cntOf(),在:Object.fromEntries(Object.entries(states).map(([k,v])=>[k,Math.round(v)])),动作:Object.keys(jobs).length,ms:(msS/msN).toFixed(2),最慢:mx.toFixed(0),日志:w.get().logs.slice(0,6).map(l=>l.s)}}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.set_default_timeout(0);g.goto((_ROOT / 'app/world-sim.html').as_uri())
    print('==',sys.argv[1:],json.dumps(g.evaluate(JS,[H,L,FZ]),ensure_ascii=False)[:4200],flush=True);b.close()
