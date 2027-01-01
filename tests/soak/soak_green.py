# 春夏秋（也夹着冬）乱来：乱点、乱拖、乱按“现在就做”、乱换季、存了再读、拔插屏幕、画面页装死。用法 soak_green.py 小时 布局 种子
from pathlib import Path
_ROOT = Path(__file__).resolve().parents[2]
import sys,json,importlib.util,time
s=importlib.util.spec_from_file_location('G',str(_ROOT / 'tests/soak/green.py'));M=importlib.util.module_from_spec(s);s.loader.exec_module(M)
from playwright.sync_api import sync_playwright
H=float(sys.argv[1]);lay=sys.argv[2];seed=int(sys.argv[3])
JS="""([n,L])=>{const R=rnd,S=window.S||(window.S={bad:{},ex:{},do:{},k:{},sea:{},btn:0,bh:0,cur:[700,900],prev:null,t:0,errs:0,sv:0,sc:0,dead:0,mxB:0,mxH:0,mxHay:0,mxT:0,over:0,on:L});const d=1/30,say=(k,m)=>{S.bad[k]=(S.bad[k]||0)+1;S.ex[k]??=m};
for(const id in VW)VW[id].Fd.quiet=1;
for(let i=0;i<n;i++){S.t+=d;try{const g=w.get();
 if(R()<.02)S.cur=[S.cur[0]+(R()-.5)*900,S.cur[1]+(R()-.5)*500];if(R()<.003&&g.snapG&&g.snapG.p)S.cur=[g.snapG.p[0],g.snapG.p[1]-30];if(R()<.012){const s=g.scr[R()*g.scr.length|0];S.cur=[s.x0+R()*s.w,s.fl-R()*60];const q=w.Gn.X.get(s.id),r=q&&q.r;if(r&&R()<.6){const a=[...(r.hp||[]).map(h=>[h[1],h[2]+6]),...(r.hx||[]).map(x=>[x,20])];if(a.length){const v=a[R()*a.length|0];S.cur=[s.x0+v[0],s.fl-v[1]]}}}
 const vat=()=>{for(const o of S.on)if(S.cur[0]>=o.x0&&S.cur[0]<o.x1&&S.cur[1]>=o.y0&&S.cur[1]<=o.y1)return[VW[o.id],S.cur[0]-o.x0,S.cur[1]-o.y0]};
 if(S.btn){S.cur[0]+=(R()-.5)*40;S.cur[1]+=(R()-.5)*30;const v=vat();if(v)v[0].Fd.move(v[1],v[2]);if(--S.bh<0){for(const id in VW)VW[id].Fd.up();w.up();S.btn=0}}w.cursor(...S.cur);
 if(!S.btn&&R()<.03){const b=R()<.88?'L':'R',v=vat();if(b=='L'&&v)v[0].Fd.down(v[1],v[2]);w.down(b);S.btn=1;S.bh=R()<.5?2:R()*70;const q=w.get().grab;if(q)S.k[q.t]=(S.k[q.t]||0)+1}
 if(!w.Se.k&&R()<.002){const k=['spring','summer','autumn','winter'][[0,1,1,2,2,2,3][R()*7|0]];w.Se.call(k);S.sea[k]=(S.sea[k]||0)+1;if(R()<.7&&k!='winter')w.Se.skip()}
 if(w.Se.k&&R()<.0002){const r=R();if(r<.3){const k=['spring','summer','autumn','winter'][R()*4|0];if(w.Se.call(k))S.sea[k]=(S.sea[k]||0)+1}else if(r<.45)w.Se.end();else w.Se.skip()}
 if(w.Se.k=='winter'&&R()<.001)w.doIt('w_deep');
 if(R()<.004){const K=Object.keys(w.CAN),G=K.filter(k=>k.startsWith('g_')),k=R()<.6?G[R()*G.length|0]:K[R()*K.length|0];if(k&&w.doIt(k))S.do[k]=(S.do[k]||0)+1}
 if(R()<.00012){const k=['veg','snail','crow','bee','hop','frog','rain'][R()*7|0];w.setE(k,!w.E[k])}if(R()<.0004)w.setE('hop',1);if(R()<.0006)w.plantOne();if(R()<.0002&&!w.Bz.N)w.Bz.found();
 if(R()<.00025){const s=JSON.parse(JSON.stringify(w.save()));S.mxB=Math.max(S.mxB,JSON.stringify(s).length);w.load(s);S.sv++;S.prev=null}
 if(R()<.00012&&L.length>1){S.on=R()<.5?L:L.slice(0,1+(R()*(L.length-1)|0));w.screens(S.on);S.sc++;S.prev=null}
 if(R()<.00012)w.rest(1);else if(R()<.002)w.rest(0);if(R()<.0002)w.pace=[.5,1,3][R()*3|0];
 if(R()<.00015)S.dead=R()*3000;if(S.dead>0)S.dead--;
 w.run(d,w.resting);const f=JSON.parse(JSON.stringify(w.frame()));for(const id in f)if(VW[id])VW[id].__q.frame(f[id]);
 if(!(S.dead>0))for(const o of S.on){const v=VW[o.id],t0=performance.now();v.Fd.frame(d,v.deskIO);S.mxT=Math.max(S.mxT,performance.now()-t0);for(const q of v.__out.splice(0))if(q[0]=='gs')w.Gn.got(o.id,JSON.parse(JSON.stringify(q[1])))}
 }catch(e){say('报错 '+(e.stack||e).split('\\n')[0],(e.stack||String(e)).slice(0,500));if(++S.errs>5)return S;w.reset();S.prev=null;continue}
 const g=w.get(),c=g.snapG,P=c&&c.p,sn=g.sn,tx=g.msg+' '+(g.logs[0]||{}).s+' '+w.Se.k+w.Se.ph+' @'+S.t.toFixed(0);
 if(P&&!isFinite(P[0]+P[1]+(c.th||0)+c.hc[0]+c.hc[1]))say('乌鸦NaN',tx);if(sn.st!='gone'&&!isFinite(sn.x+sn.y+sn.k))say('蜗牛NaN',sn.st+tx);
 if(P&&S.prev){const D=Math.hypot(P[0]-S.prev[0],P[1]-S.prev[1]),on=q=>g.scr.some(o=>q[0]>o.x0-30&&q[0]<o.x1+30&&q[1]>o.top-30&&q[1]<o.fl+40);if(D>52&&!w.OC.held&&on(P)&&on(S.prev))say('乌鸦瞬移',(D|0)+' '+S.pm+'→'+tx)}S.prev=P?[...P]:null;S.pm=g.msg;
 if(g.job===S.J&&g.job){S.jt+=d;if(S.jt>420&&!w.resting){say('动作卡住',tx);S.jt=0}}else{S.J=g.job;S.jt=0}
 if(w.Se.ph=='on'&&w.Se.left<=0){S.over+=d;S.mxO=Math.max(S.mxO||0,S.over)}else S.over=0;
 if(i%30==0){for(const[id,o]of w.Gn.X){const r=o.r;if(!r)continue;S.mxH=Math.max(S.mxH,(r.hp||[]).length);S.mxHay=Math.max(S.mxHay,r.hay||0);S.blob=Math.max(S.blob||0,(o.blob||'').length);if((r.hp||[]).some(h=>h.some(v=>v==null||!isFinite(v)))||(r.tp||[]).some(v=>v==null))say('地面NaN',tx+JSON.stringify(r).slice(0,300));if((r.hp||[]).some(h=>h[1]<-260||h[1]>2300))say('蚂蚱出屏',tx+JSON.stringify(r.hp))}
  for(const o of S.on){const F=VW[o.id].Fd._;if(F.on){for(const b of F.Hay.L)if(!isFinite(b.x+b.y)){say('草NaN',tx);break}for(const l of F.Fall.L)if(!isFinite(l.x+l.y)){say('枫叶NaN',tx);break}S.lf=Math.max(S.lf||0,F.Fall.L.length)}}
  if(w.Se.k!='winter'&&w.Gn.fires()&&!g.me.out&&(S.cf=(S.cf||0)+1)>25){say('着火乌鸦不走',tx);S.cf=0}else if(!w.Gn.fires()||g.me.out)S.cf=0}
}return S}"""
if __name__=='__main__':
    with sync_playwright() as p:
        w=M.G_(p,lay,seed);w.ev("()=>w.reset()");N=int(H*3600*30);st=2000;T=time.time()
        for i in range(0,N,st):
            S=w.ev(JS,[st,w.L])
            if S['errs']>5:break
            if i%40000==0:print(round(i/108000,2),'小时',round(time.time()-T),'秒',json.dumps(S['bad'],ensure_ascii=False)[:300],w.er()[:1],flush=True)
        for k in('J','prev','on','cur'):S.pop(k,None)
        print(lay,seed,json.dumps(S,ensure_ascii=False)[:5000]);print('错',json.dumps(w.er(),ensure_ascii=False)[:2500]);print(w.ev("()=>JSON.stringify(w.cntOf())"));w.b.close()
