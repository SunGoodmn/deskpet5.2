from pathlib import Path
_ROOT = Path(__file__).resolve().parent.parent
import sys,json
from playwright.sync_api import sync_playwright
H=float(sys.argv[1]);FL=[int(c) for c in sys.argv[2]];fz=float(sys.argv[3]);LAY=sys.argv[4]
def scr(id,x,y,w,h,top=0,bot=0,primary=False):return dict(id=id,b=dict(x=x,y=y,width=w,height=h),x0=x,x1=x+w,y0=y+top,y1=y+h-bot,top=y+top,fl=y+h-bot,cm=50 if primary else 40,primary=primary)
L={'1':[scr(1,0,0,1512,982,38,0,True)],'3':[scr(1,0,0,1512,982,38,0,True),scr(2,1512,-200,1920,1080,25),scr(3,-1920,100,1920,1080,25)],'dock':[scr(1,0,0,1512,982,38,80,True),scr(2,-200,-1080,1920,1080,25)],'v':[scr(1,0,0,1512,982,38,0,True),scr(2,0,982,1600,900,25)]}[LAY]
JS="""async([v,s,c,H,fz,L])=>{const w=__w,R=Math.random;w.OC.set({wP:35,wT:12,wB:25,wO:18,wS:10,pj:60,pc:40,pt:15,pb:50,pm:85,wk:3.5,ch:70});w.screens(L);Object.assign(w.E,{veg:v,snail:s,crow:c});w.reset();const PM=w.PM;
const bad={},ex={},say=(k,m)=>{bad[k]=(bad[k]||0)+1;(ex[k]??=[]).length<4&&ex[k].push(m)};const acts={};let pa='';let rs=0,abs=[0,0,0],mx=[0,0,0],empty=0,emx=0,J=null,jt=0,sst='',st=0,prev=null,ps=new Map(),N=H*3600/.03,sv=0,bm=0,cs={},ss={},hold=0,tt=-999,errs=0,fr=0,by=0,kinds={},btn=0,bh=0,cur=[700,500];
for(let i=0;i<N;i++){if(i%40==0)w.Nt.hr=(8+i*.03/900)%24;try{
 if(fz){const g=w.get();PM.real(.03);if(R()<.02)cur=[cur[0]+(R()-.5)*900,cur[1]+(R()-.5)*500];if(R()<.004&&g.snapG){const c=g.snapG;cur=c.p?[c.p[0],c.p[1]-35]:[c.x,c.y]}else if(R()<.004&&g.sn.st!='gone'){const o=g.scr[g.sn.sc];cur=[o.x0+g.sn.x,o.y0+g.sn.y-15]}
  const all=[Math.min(...g.scr.map(s=>s.x0)),Math.max(...g.scr.map(s=>s.x1))];cur=[Math.max(all[0],Math.min(all[1],cur[0])),Math.max(-1000,Math.min(1200,cur[1]))];w.cursor(...cur);if(R()<.0008){const H=w.Hide.Hl,q=g.scr[H.sc??0];cur=[q.x0+(H.x||0),q.fl-3]}if(R()<.0002)rs=rs?0:1;w.rest(!!rs);
  if(btn){if(--bh<0){w.up();btn=0}}else if(R()<.03){const b=R()<.75?'L':'R';w.down(b);btn=1;bh=R()<.5?2:80+R()*80;if(w.get().grab)kinds[w.get().grab.t]=(kinds[w.get().grab.t]||0)+1}
  if(R()<.03/fz){const z=R();if(z<.5){const k=Object.keys(w.CAN);w.doIt(k[R()*k.length|0])}else if(z<.6)w.plantOne();else if(z<.7&&fz<20){const k=['veg','snail','crow'][R()*3|0];w.setE(k,!w.E[k]);v=w.E.veg;s=w.E.snail;c=w.E.crow;tt=w.get().clk}else if(z<.73){const o=JSON.parse(JSON.stringify(w.save()));w.load(o);sv++;prev=null}else if(z<.75&&L.length>1){w.screens(R()<.5?L:L.slice(0,1+(R()*(L.length-1)|0)));prev=null;bm++}}
 }
 w.tick(.03);if(i%10==0){const f=w.frame();if(i%3000==0)for(const k in f){fr++;by+=JSON.stringify(f[k]).length}}}catch(e){say('报错',e.stack.slice(0,500)+' @'+w.get().clk);if(++errs>5)break;w.reset();prev=null;continue}
 const g=w.get(),t=g.clk.toFixed(0),sn=g.sn,S=g.snapG,L0=w.get().logs[0]?.s;
 const P=S&&(S.p||[S.x,S.y]);if(P&&!isFinite(P[0]+P[1]+(S.th||0)+(S.hc?S.hc[0]+S.hc[1]:0)))say('乌鸦NaN',g.msg+t);if(sn.st!='gone'&&!isFinite(sn.x+sn.y+sn.k))say('蜗牛NaN',sn.st+t);
 if(P&&prev&&prev.a===(S.p?1:0)){const d=Math.hypot(P[0]-prev.p[0],P[1]-prev.p[1]);if(d>45&&!w.OC.held&&g.scr.some(o=>P[0]>o.x0-40&&P[0]<o.x1+40&&P[1]>o.top-50&&P[1]<o.fl+50)&&g.scr.some(o=>prev.p[0]>o.x0-40&&prev.p[0]<o.x1+40&&prev.p[1]>o.top-50))say('乌鸦瞬移',`sc${w.get().me.sc}/${prev.sc} out${w.get().me.out} F${w.get().scr.length} ${prev.p.map(Math.round)}>${P.map(Math.round)} jt${w.get().job&&w.get().job.t} ${d|0} ${prev.m}→${g.msg} ${prev.cm}${w.C.m} @${t} ${L0}`)}
 prev=P?{sc:w.get().me.sc,p:[...P],m:g.msg,cm:w.C.m,a:S.p?1:0}:null;cs[w.C.m]=(cs[w.C.m]||0)+1;if(w.C.act!==pa){pa=w.C.act;if(pa)acts[pa]=(acts[pa]||0)+1}if(!w.C.act&&w.Nt.Pd.busy&&w.C.m=='b')say('水坑一直占着',t);
 if(w.C.m=='w'){if(g.job===J){jt+=.03;if(jt>(['sleep','sun','feather'].includes(w.C.act)?1300:70)&&J&&!w.resting){say('动作卡住',g.msg+t+w.C.act);jt=0}}else{J=g.job;jt=0}}
 const q0=sn.br?'b'+w.SB.k.st:sn.st;ss[q0]=(ss[q0]||0)+1;if(q0===sst)st+=.03;else{sst=q0;st=0}if(st>420&&!w.resting&&!['bcrawl','gone','eat','crawl'].includes(sst)||st>420&&sst=='eat'||st>120&&sst=='crawl')say('蜗牛卡住',sst+' '+t+L0);
 if(sn.goal&&sn.br){sn.gt=(sn.gt||0)+.03;if(sn.gt>400&&!w.resting){say('闻到却到不了',w.SB.k.st+' '+t);sn.gt=0}}else sn.gt=0;
 if(i%30==0){const V=w.vis(),E=[v,s,c];let any=0;for(let k=0;k<3;k++){if(V[k]){any=1;abs[k]=0;if(!E[k]&&!(k==0&&w.Rite.on)&&g.clk-tt>200)say('没勾却出现',k+' '+t)}else if(E[k]){abs[k]+=.9;mx[k]=Math.max(mx[k],abs[k])}}if(!any){empty+=.9;emx=Math.max(emx,empty)}else empty=0;
  for(let j=0;j<g.scr.length;j++){const n=PM.alive(j);if(n>2)say('超过两棵',n+' '+t+L0)}if(g.seeds.length>300)say('种子太多',g.seeds.length+' '+t);
  for(const p of g.plants){if(!(p.sc<g.scr.length))say('菜没屏幕',p.sc+'');const key=[p.mode,p.t.toFixed(3),p.h.toFixed(2),p.b.toFixed(2),p.w.toFixed(2),p.e.toFixed(2),p.fix.toFixed(2),p.L?p.L.st+p.L.sb.toFixed(2):''].join(),o=ps.get(p);if(o&&o.k===key){o.n+=.9;if(o.n>600&&!o.z&&!w.resting){o.z=1;say('菜停住',key+' '+t+L0+' goal'+(sn.goal===p)+sn.st+w.SB.k.st)}}else ps.set(p,{k:key,n:0})}
  if(g.poops.length>40)say('屎太多',''+g.poops.length)}
 if(i%4000==0)await new Promise(r=>setTimeout(r))}
return{bad,ex,不在:mx.map(x=>(x/60).toFixed(1)),空:emx|0,次数:w.cntOf(),大事:acts,存取:sv,换屏:bm,乌鸦:cs,点到:kinds,帧均字节:by/fr|0}}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.set_default_timeout(0);g.goto((_ROOT / 'app/world-sim.html').as_uri())
    print('==',sys.argv[2:],json.dumps(g.evaluate(JS,[*FL,H,fz,L]),ensure_ascii=False)[:3400],flush=True);b.close()
