# hive.py：点空巢、碎块吓乌鸦、空巢全流程（加快）
from pathlib import Path
_ROOT = Path(__file__).resolve().parent.parent
import json
from playwright.sync_api import sync_playwright
S=[dict(id=1,b=dict(x=0,y=0,width=1512,height=982),x0=0,x1=1512,y0=38,y1=982,top=38,fl=982,cm=50,primary=True)]
JS="""(S)=>{const w=__w,Bz=w.Bz,o={};const start=(crow,snail,veg)=>{w.screens(S);Object.assign(w.E,{veg,snail,crow,worm:0,bee:1,pool:0,sun:0});w.reset('none');w.Nt.hr=11;for(let i=0;i<200;i++)w.tick(.03)};
const logs=()=>w.get().logs.map(l=>l.s);
// 点空巢：连点，统计每次掉不掉
o.knock=[];for(let r=0;r<12;r++){start(0,0,0);Bz.load({x:.5,size:2,hT:0,clicks:0,life:9,e:1,age:400,dh:0},0);w.tick(.03);w.frame();let n=0;const n0=Bz.N.g?Bz.N.g.left:null;Bz.N.ct=1e9;while(Bz.N&&Bz.N.st=='empty'&&n<200){n++;w.cursor(756+(Math.random()-.5)*60,38+20+Math.random()*50);w.down('L');w.up();for(let i=0;i<15;i++){w.tick(.03);w.frame()}if(Bz.N&&Bz.N.g&&Bz.N.g.left<n0)break}o.knock.push([n,n0,Bz.N&&Bz.N.g?Bz.N.g.left:0])}
// 吓乌鸦
o.startle=0;o.drops=0;for(let r=0;r<20;r++){start(1,0,0);w.use(0);w.arrive(0,756);for(let i=0;i<400;i++)w.tick(.03);Bz.load({x:.5,size:2,hT:0,clicks:0,life:9,e:1,age:400,dh:0},0);Bz.N.quick=8;Bz.N.c2=1;let pv=null;for(let i=0;i<6000&&Bz.N;i++){w.tick(.03);w.frame()}const L=logs();if(L.some(x=>x.includes('跳开了')))o.startle++;if(L.some(x=>x.includes('掉下来')))o.drops++}
// 自然时长
o.dur=[];for(let r=0;r<25;r++){start(0,0,0);Bz.load({x:.5,size:2,hT:0,clicks:0,life:9,e:1,age:0,dh:0},0);let t=0,f=0;const p=Bz.PC.length;while(Bz.N&&t<3000){w.tick(.05);t+=.05;if(!f&&Bz.PC.length)f=t|0}o.dur.push([f,t|0])}
o.left=[Bz.PC.length,Bz.FR.length];for(let i=0;i<20000;i++)w.tick(.05);o.left2=[Bz.PC.length,Bz.FR.length];return o}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:600]));g.set_default_timeout(0);g.goto((_ROOT / 'app/world-sim.html').as_uri())
    print(json.dumps(g.evaluate(JS,S),ensure_ascii=False));b.close()
