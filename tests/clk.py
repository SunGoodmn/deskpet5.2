# clk.py：每个状态下点乌鸦一下，看反应
from pathlib import Path
_ROOT = Path(__file__).resolve().parent.parent
import json
from playwright.sync_api import sync_playwright
L=[dict(id=1,b=dict(x=0,y=0,width=1512,height=982),x0=0,x1=1512,y0=38,y1=982,top=38,fl=982,cm=50,primary=True)]
JS="""([L])=>{const w=__w,out=[];w.screens(L);const C=w.C;const run=(s,f)=>{for(let i=0;i<s*50;i++){w.idle=0;w.tick(.02);if(i%5==0)w.frame();if(f&&f(i))return i/50}return -1};
for(const [k,cond] of [['bath','翅膀拍水'],['bath','仰头咽'],['bath','左右看看，有'],['bask','翼尖对着'],['bask','像死了'],['wall','贴在墙上，背'],['sleep','睡着'],['sleep','犯困'],['sleep','收起一只'],['stretch','撑到头'],['feather','叼着走两步'],['feather','边走边慢慢'],['pin','晃两下'],['worm','还在使劲'],['poke','塞进坑里'],['snail','嘴横过来|壳就横过来'],['snail','嘴横过来|壳就横过来'],['snail','嘴横过来|壳就横过来'],['three','.']]){let o={k,cond};try{
 for(let tr=0;tr<14;tr++){w.setE('snail',1);w.E.pool=w.E.sun=1;w.reset('none');w.Nt.hr=k=='wall'?16:9;w.use(0);w.arrive(0,700);run(6);const g=w.get();C.poopAt=C.meetAt=C.fun=1e9;C.big=-1e9;run(1);
 if(k=='bask'||k=='wall'){let n=0;do{w.Nt.Lt.st=0;w.Nt.sun(1)}while(!!w.Nt.Lt.wall!==(k=='wall')&&n++<300);w.Nt.Lt.g=.8;C.fq='bask'}else if(k=='pin'){w.Fe.load({w:[3,0,0,2],t:[0,0,1,3]});C.fq='preen'}else if(k=='worm'){C.wk='shake';C.fq='worm'}
 else if(k=='poke'){for(let i=0;i<5;i++)w.get().seeds.push({sc:0,x:600+i*40,y:g.scr[0].h,stuck:1,wall:0,l:false,ph:1,age:0,r:0});C.rolled=1e9;C.fq='hide'}
 else if(k=='snail'){w.start('snail');run(8);Object.assign(w.Q||{},{});C.fq='meet'}else if(k!='three')w.doIt(k);
 let hit=0;const rx=new RegExp(cond);run(k=='snail'?40:60,()=>{if(rx.test(w.get().msg)&&!(k=='snail'&&!(w.get().sn.st=='held'&&w.get().sn.lk>.98))){hit=1;return true}});if(!hit)continue;
 if(k=='three'){w.caught();run(.3);w.caught();run(.3)}else run(k=='snail'?0:.5);w.caught();const M=[];let nan=0,l='';const back=run(90,()=>{const G=w.get(),S=G.snapG;if(G.msg.replace(/\\d+/g,'')!=l){l=G.msg.replace(/\\d+/g,'');if(M.length<16)M.push(l)}if(S){const P=S.p||[S.x,S.y];if(!isFinite(P[0]+P[1]+(S.R||0)))nan++}return C.m=='b'&&!C.act&&!C.goB&&!C.mt});
 Object.assign(o,{M,back,nan,sn:w.get().sn.st,log:w.get().logs.slice(0,3).map(x=>x.s)});break}}catch(e){o.err=e.stack.slice(0,500)}out.push(o)}return out}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.set_default_timeout(0);g.goto((_ROOT / 'app/world-sim.html').as_uri())
    for o in g.evaluate(JS,[L]):print(json.dumps(o,ensure_ascii=False)[:640])
    b.close()
