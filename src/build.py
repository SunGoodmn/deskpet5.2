# 从源码拼出 ../app/。parts/made/ 是早期预览页转换好的成品片段，直接用，不再需要 previews/
import re,os,shutil
os.chdir(os.path.dirname(os.path.abspath(__file__)))
A='../app/';os.makedirs(A,exist_ok=True);rd=lambda f:open(f,encoding='utf-8').read()
F={'NATURE':'parts/nature.js','PLANTS':'plants.js','ACTS':'parts/acts.js','TAIL':'tail.js','CRAWLER':'parts/crawler.js','BEES':'parts/bees.js','RK':'parts/rk.js','SEASON':'parts/season.js','RAIN':'parts/rainw.js','GREEN':'green.js','FROG':'parts/frogw.js'}
def sub(m):
    n=m[1]
    if n=='RAIN':return rd('parts/rain.js')+rd('parts/splash.js')+rd('parts/rainw.js')
    if n=='WINTER':return rd('parts/icecr.js')+'\n'+rd('parts/wincr.js').replace('/*POOP*/',rd('parts/made/poop.js'))+'\n'+rd('winter.js')
    if n=='CRX':return rd('parts/crhop.js')+rd('parts/crash.js')+'CrAsh.fling=(x,d)=>Gn.fling(x,d);\n'
    if n=='FROG':return rd('parts/frogw.js')+rd('parts/wx.js')
    return rd(F.get(n,f'parts/made/{n.lower()}.js'))
# 白菜的画法：早期片段里带着旧的一份，换成 src/cabbage.js（多了落叶）
def cab(s):
    c=rd('cabbage.js');a=c[c.index('const Cabbage'):c.index('\n})();',c.index('const Cabbage'))];i=s.index('const Cabbage');return s[:i]+a+s[s.index('\n})();',i):]
# 冬天的零件：一次管一块屏幕，包成 mkWinter()，要几份造几份。算的那页和画的那页用同一份代码
P5=''.join(rd(f'parts/{n}.js')+'\n' for n in('snow','man','ice','win','tacai','frost','hivew'))
WIN=rd('parts/made/snowcore.js')+'''\nconst mkWinter=()=>{
'''+P5+'''const lb=Snow.layer.back,lf=Snow.layer.front,ws={Snow,Man,Ice,Win,Tc,Fr,Hw,crow:null,hit:null};
Snow.layer.back=g=>{Fr.back(g);Ice.draw(g);Win.back(g);lb&&lb(g)};Snow.layer.front=g=>{lf&&lf(g);Win.front(g);Hw.front(g);Fr.front(g)};
Snow.layer.land=p=>Ice.land(p)||Tc.land(p)||Fr.land(p)||(ws.crow?ws.crow(p):0);Snow.layer.pre=Ice.pre;Snow.layer.post=Ice.post;Man.env=Ice;
Fr.hooks.hit=(x,y,p)=>{if(ws.hit&&ws.hit(x,y))return'砸到乌鸦，它吓一跳';if(Man.m&&Man.bonk(x,y,p.big?2:1))return'砸到雪人，掉了一小块雪';for(const b of Snow.w.balls.list)if(Math.hypot(x-b.x,y-b.y)<b.radius)return b.core?'砸在壳上，壳没事':'砸在雪球上';return 0};
return ws};
'''
# 春夏秋的地面：零件都包在 Fd 里面，不和外面重名
FD=rd('field.js').replace('/*PARTS*/',''.join(rd(f'parts/{n}.js')+'\n' for n in('grass','hopper','turf','wild','hopw','maple','fall','nib','bale','hay','butt','fire','sunrain')))
w=re.sub(r'/\*(FLY|BODY|MEET|NATURE|LAY|PECK|POOP|EXIT|PLANTS|ACTS|BLEND|TAIL|CRAWLER|BEES|RK|RAIN|FROG|SEASON|WINTER|GREEN|CRX)\*/',sub,rd('world.js'))
open(A+'world-sim.js','w',encoding='utf-8',newline='\n').write(cab(rd('parts/made/before-sim.js'))+rd('parts/bee.js')+';\n'+WIN+rd('parts/hang.js')+rd('parts/frog.js')+rd('parts/dist.js')+rd('parts/sunrain.js')+w+'\n;'+rd('sim-io.js'))
open(A+'world-view.js','w',encoding='utf-8',newline='\n').write(cab(rd('parts/made/before-view.js'))+rd('parts/bee.js')+';\n'+WIN+rd('parts/hang.js')+rd('parts/rain.js')+rd('parts/vegwet.js')+rd('parts/beads.js')+rd('parts/snbeads.js')+rd('parts/croak.js')+rd('winview.js')+rd('parts/dist.js')+FD+rd('view.js'))
shutil.copy('parts/tray.png',A+'tray.png');shutil.copy('parts/dist.js',A+'dist.js');shutil.copy('parts/font.css',A+'font.css')
for x in('snail-pet.js','snail-preload.js','snail.html'): shutil.copy('../legacy/old/app/'+x,A+x)
for x in('settings.html','settings.js','text.html','text.js','settings-preload.js'):
    if os.path.exists(A+x):os.remove(A+x)
for x in('main.js','world-preload.js','world-sim.html','world-view.html','package.json','table.js','panel.html','panel.js','panel-th.js','panel-preload.js'): shutil.copy(x,A+x)
h=rd(A+'world-view.html');open(A+'world-view.html','w',encoding='utf-8',newline='\n').write(h.replace('<!--SUN-->',rd('parts/sundefs.svg')))
print(os.path.getsize(A+'world-sim.js')//1024,os.path.getsize(A+'world-view.js')//1024,'KB')
