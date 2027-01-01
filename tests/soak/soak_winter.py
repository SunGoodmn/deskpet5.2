# 冬天乱来：随机点、拖、存了再读、拔插屏幕、开关角色、菜单里的“现在就做”。用法 soak_winter.py 小时 布局 种子
from pathlib import Path
_ROOT = Path(__file__).resolve().parents[2]
import sys,json,importlib.util
s=importlib.util.spec_from_file_location('W',str(_ROOT / 'tests/soak/winter.py'));M=importlib.util.module_from_spec(s);s.loader.exec_module(M)
from playwright.sync_api import sync_playwright
H=float(sys.argv[1]);lay=sys.argv[2];seed=int(sys.argv[3])
JS="""async([n,L])=>{const w=__w,R=Math.random,S=window.__s||(window.__s={bad:{},ex:{},btn:0,bh:0,cur:[700,900],prev:null,k:{},errs:0,do:{},J:null,jt:0,sv:0,sc:0,t:0,mx:0});const say=(k,m)=>{S.bad[k]=(S.bad[k]||0)+1;S.ex[k]??=m};
for(let i=0;i<n;i++){S.t+=.03;try{const g=w.get();
 if(R()<.02)S.cur=[S.cur[0]+(R()-.5)*900,S.cur[1]+(R()-.5)*500];if(R()<.003&&g.snapG&&g.snapG.p)S.cur=[g.snapG.p[0],g.snapG.p[1]-30];if(R()<.004){const s=g.scr[R()*g.scr.length|0];S.cur=[s.x0+R()*s.w,s.fl-R()*60]}if(R()<.002&&w.WS[0]){const j=R()*g.scr.length|0,z=w.WS[j];if(z){const q=[...z.Snow.w.balls.list.map(b=>[b.x,b.y]),...(z.Man.m?[[z.Man.m.x,g.scr[j].h-20],[z.Man.m.x,g.scr[j].h-50]]:[]),...(z.Hw.n?[[z.Hw.n.x,40]]:[])];if(q.length){const v=q[R()*q.length|0];S.cur=[g.scr[j].x0+v[0],g.scr[j].y0+v[1]]}}}
 if(S.btn){S.cur[0]+=(R()-.5)*30;S.cur[1]+=(R()-.5)*12;if(--S.bh<0){w.up();S.btn=0}}w.cursor(...S.cur);
 if(!S.btn&&R()<.03){w.down(R()<.85?'L':'R');S.btn=1;S.bh=R()<.5?2:R()*90;const q=w.get().grab;if(q)S.k[q.t]=(S.k[q.t]||0)+1}
 if(!w.Se.k&&R()<.0006)w.Se.call('winter');if(w.Se.k&&R()<.00003)w.Se.end();if(w.Se.k&&R()<.0001)w.doIt('w_deep');
 if(R()<.0015){const K=Object.keys(w.CAN),k=R()<.7?K.filter(k=>k[1]=='_')[R()*17|0]:K[R()*K.length|0];if(k&&k!='w_deep'&&w.doIt(k))S.do[k]=(S.do[k]||0)+1}
 if(R()<.00006){const k=['veg','snail','crow','bee'][R()*4|0];w.setE(k,!w.E[k])}if(R()<.0005&&!w.Se.k)w.plantOne();if(R()<.0002&&!w.Bz.N)w.Bz.found();
 if(R()<.0001){w.load(JSON.parse(JSON.stringify(w.save())));S.sv++;S.prev=null}if(R()<.00005&&L.length>1){w.screens(R()<.5?L:L.slice(0,1+(R()*(L.length-1)|0)));S.sc++;S.prev=null}if(R()<.00005){w.rest(1)}else if(R()<.001)w.rest(0);
 w.run(.03,w.resting)}catch(e){say('报错',e.stack.slice(0,700));if(++S.errs>4)return S;w.reset();S.prev=null;continue}
 const g=w.get(),c=g.snapG,P=c&&c.p,sn=g.sn,tx=g.msg+' '+(g.logs[0]||{}).s+' '+w.Se.k+w.Se.ph+' @'+S.t.toFixed(0);
 if(P&&!isFinite(P[0]+P[1]+(c.th||0)+c.hc[0]+c.hc[1]))say('乌鸦NaN',tx);if(sn.st!='gone'&&!isFinite(sn.x+sn.y+sn.k))say('蜗牛NaN',sn.st+tx);
 if(P&&S.prev){const d=Math.hypot(P[0]-S.prev[0],P[1]-S.prev[1]),on=q=>g.scr.some(o=>q[0]>o.x0-30&&q[0]<o.x1+30&&q[1]>o.top-30&&q[1]<o.fl+40);if(d>45&&!w.OC.held&&on(P)&&on(S.prev))say('乌鸦瞬移',(d|0)+' '+S.pm+'→'+tx)}S.prev=P?[...P]:null;S.pm=g.msg;
 if(g.job===S.J&&g.job){S.jt+=.03;if(S.jt>420&&!w.resting){say('动作卡住',tx);S.jt=0}}else{S.J=g.job;S.jt=0}
 if(i%60==0&&w.Wn.on)for(const[j,z]of w.WS.entries()){const f=z.Snow.f;let mx=0;for(const v of f.depth){if(!isFinite(v)||v<0){say('雪NaN',tx);break}mx=Math.max(mx,v)}S.mx=Math.max(S.mx,mx);const m=z.Man.m;if(m&&!isFinite(m.x+m.rs[0]+m.tilt+m.h[0][0]))say('雪人NaN',tx);if(m&&(m.x<-40||m.x>g.scr[j].w+40))say('雪人出屏',tx);if(z.Snow.w.balls.list.some(b=>!isFinite(b.x+b.y+b.radius)))say('球NaN',tx);if(z.Ice.list.length>2)say('冰太多',tx);if(z.Win.shells().length>2)say('壳太多',z.Win.shells().length+tx)}
}return S}"""
with sync_playwright() as p:
    w=M.W(p,lay);w.ev("s=>{let a=s;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};__w.reset()}",seed)
    N=int(H*3600/.03);st=1000;ids={o['id'] for o in w.L}
    for i in range(0,N,st):
        S=w.ev(JS,[st,w.L]);
        if S['errs']>4:break
        w.push()
        if i%20000==0:print(i*.03/3600,json.dumps(S["bad"],ensure_ascii=False),json.dumps(S["ex"],ensure_ascii=False)[:900],w.er[:2],flush=True)
    import time;time.sleep(.3);w.push()
    print(lay,seed,json.dumps({k:S[k] for k in('bad','ex','k','do','sv','sc','mx')},ensure_ascii=False)[:3500]);print('错',w.er[:4]);print(w.ev("()=>JSON.stringify(__w.cntOf())"));w.b.close()
