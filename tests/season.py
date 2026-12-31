# 季节的钟、底边一排数、存档读写
from pathlib import Path
_ROOT = Path(__file__).resolve().parent.parent
import json
from playwright.sync_api import sync_playwright
MOCK="window.__q={};window.__out=[];window.deskIO={on:(c,f)=>{__q[c]=f},send:(c,...a)=>{__out.push([c,...a])}};"
SCR="[{id:1,b:{x:0,y:0,width:1512,height:982},x0:0,x1:1512,y0:38,y1:982,top:38,fl:982,cm:50,primary:true},{id:2,b:{x:1512,y:0,width:1920,height:1080},x0:1512,x1:3432,y0:25,y1:1080,top:25,fl:1080,cm:40}]"
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.set_default_timeout(0);g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.goto((_ROOT / 'app/world-sim.html').as_uri())
    print('钟',json.dumps(g.evaluate("""()=>{const w=__w,S=w.Se;w.screens(%s);w.reset('none');const r={};
     // 没有做好的季节：永远平常
     for(let i=0;i<200*3600;i++)S.step(1);r.空=[S.k,S.ph];
     for(const k of['spring','summer','autumn','winter'])S.ready.add(k);
     const run=(H,f)=>{const n={},way={},du={calm:[],in:[],on:[],out:[]};let pk=S.k,pp=S.ph,l=0,same=0,lastk=null,af={},m0=0,jump=0,pm={};for(let i=0;i<H*3600;i++){S.step(1);l++;for(const k in w.RULE)if(['spring','summer','autumn','winter'].includes(k)){const m=S.m(k);if(Math.abs(m-(pm[k]??m))>.03)jump++;pm[k]=m;if(!(m>=0&&m<=1))m0++}
       if(S.k!==pk||S.ph!==pp){du[pp].push(l);l=0;if(S.k&&S.k!==pk){n[S.k]=(n[S.k]||0)+1;if(S.k===lastk)same++;lastk=S.k;const t=pk?pk+'>'+S.k:'平常>'+S.k;af[t]=(af[t]||0)+1}pk=S.k;pp=S.ph}}
      const mm=a=>a.length?[Math.min(...a)/60|0,Math.max(...a)/60|0]:0;return{n,af,连着:same,越界:m0,跳变:jump,时长分:Object.fromEntries(Object.entries(du).map(([k,a])=>[k,mm(a)]))}};
     r.均等=run(20000);Object.assign(w.RULE,{spring:0,summer:0,autumn:0});r.只冬=run(2000);Object.assign(w.RULE,{spring:25,summer:25,autumn:0,winter:0});r.无秋冬=run(3000);Object.assign(w.RULE,{spring:0,summer:0});r.全零=run(300);Object.assign(w.RULE,{spring:25,summer:25,autumn:25,winter:25});
     S.reset();S.auto=false;r.关掉=run(300);r.手动=[S.call('winter'),S.k,S.way,S.call('winter'),S.end(),S.ph,S.call('winter'),S.end(),S.end()];S.auto=true;
     // 存取：随便什么时刻存了再读，状态一样
     let bad=0;S.reset();for(let i=0;i<400;i++){for(let j=0;j<977;j++)S.step(1);const a=JSON.stringify(S.save());S.load(JSON.parse(a));if(JSON.stringify(S.save())!==a)bad++}r.存取不符=bad;
     for(const o of[null,5,{k:'x'},{k:'winter',ph:'zz',t:1,T:2},{k:'winter',ph:'on',t:NaN,T:9},{k:'winter',ph:'on',t:1,T:1e9},{k:null,ph:'calm',t:-5,T:3}]){S.load(o);if(S.k||S.ph!='calm'||!(S.left>=7200))bad++}r.坏季节=bad;S.reset();return r}"""%SCR),ensure_ascii=False,indent=0))
    print('一排',json.dumps(g.evaluate("""()=>{const w=__w,R=w.mkRow({max:60}),r={};w.screens(%s);for(let i=0;i<900;i++)R.add(i%%2,Math.random()*1512,1.5,30);r.和=[R.sum(0),R.sum(1)].map(Math.round);r.应=675;const s=JSON.stringify(R.save());r.字数=s.length;const Q=w.mkRow({max:60});Q.load(JSON.parse(s));let e=0;for(let x=0;x<1512;x+=3)e=Math.max(e,Math.abs(Q.get(0,x)-R.get(0,x)));r.误差=+e.toFixed(3);
      const got=R.cut(0,300,400);r.挖=[+got.toFixed(1),R.get(0,350)];const a=w.get().scr,n=a.map(s=>({...s}));n[0].x1=n[0].x0+1000;w.screens(n);r.变窄=[R.of(0).length,+R.mean(0).toFixed(2)];w.screens([n[1]]);r.拔屏=[+R.mean(0).toFixed(2)];
      for(const o of[null,[],{2:'x'},{2:[1]},{2:[1e9,1]},{2:[-1,2]},{2:[3,NaN]}])Q.load(o);r.坏数据=R&&Q.sum(0);return r}"""%SCR),ensure_ascii=False))
    # 开机读档：正本坏 / 备份坏 / 全坏
    good=g.evaluate("""()=>{const w=__w;w.screens(%s);w.reset('none');w.plantOne('cabbage');w.arrive(0,500);for(let i=0;i<4000;i++)w.tick(.03);return JSON.parse(JSON.stringify(w.save()))}"""%SCR)
    print('好存档',list(good.keys()),len(json.dumps(good)))
    def boot(world,baks,n=90):
        q=b.new_page();er=[];q.on('pageerror',lambda e:er.append(str(e)[:200]));q.add_init_script(MOCK);q.goto((_ROOT / 'app/world-sim.html').as_uri())
        r=q.evaluate("""async([o,n])=>{__q.init(o);for(let i=0;i<n;i++){__q.tick(700,500);await new Promise(r=>setTimeout(r,4))}const f=__out.filter(x=>x[0]=='frame').length;return[__out.filter(x=>x[0]=='loaded').map(x=>x[1])[0],f,__w.get().plants.length,__out.filter(x=>x[0]=='err').length,__w.get().clk>0]}""",[dict(screens=json.loads(json.dumps(g.evaluate('()=>__w.get().scr.map(s=>({...s}))'))),rm={},rule={},odds=dict(wP=35,wT=12,wB=25,wO=18,wS=10,pj=60,pc=40,pt=15,pb=50,pm=85,wk=3.5,ch=70),pace=1,lively=1,text='',world=world,baks=baks),n]);q.close();return r,er
    c=lambda f:(lambda o:(f(o),o)[1])(json.loads(json.dumps(good)))
    B={'好':good,'空':None,'版本错':c(lambda o:o.update(v=9)),'菜不是列表':c(lambda o:o.update(plants=5)),'菜是空的':c(lambda o:o.update(plants=[None])),'菜的数是字':c(lambda o:o['plants'][0].update(t='abc')),'种子坏':c(lambda o:o.update(seeds=[{'id':1}])),'蜂巢坏':c(lambda o:o.update(hive={'id':1})),'紫芽坏':c(lambda o:o.update(rite={'id':1,'d':None})),'羽毛坏':c(lambda o:o.update(fe={'w':7})),'季节坏':c(lambda o:o.update(se='??')),'字符串':'hello'}
    print('读档：[用了第几份, 画了几帧, 菜, 报错, 在走]')
    for k,o in B.items():print(' ',k,'→ 备份好',*boot(o,[good,None]),'| 全坏',*boot(o,[None,None]))
    b.close()
