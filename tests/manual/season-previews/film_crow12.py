import sys,os
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
def sheet(L,n,c=4,w=440,h=280):
    o=Image.new('RGB',(c*w,-(-len(L)//c)*h));d=ImageDraw.Draw(o)
    for k,(i,t) in enumerate(L):o.paste(i.resize((w,h)),((k%c)*w,(k//c)*h));d.text(((k%c)*w+4,(k//c)*h+3),t,fill='#f80')
    o.save(n)
S={'dig':(20,14,'刨'),'snow':(20,16,'蹲'),'sleep':(16,60,'藏|犯困'),'wall':(16,24,'墙'),'man':(12,16,'飞到雪人'),'nose':(20,14,'盯上'),'full':(20,18,'睡着'),'offwall':(12,8,'贴在墙'),'shell':(16,12,'啄壳|使劲'),'poop':(12,12,'丹田'),'pthin':(16,150,'啪嗒'),'pmid':(16,150,'啪嗒'),'pthick':(16,170,'啪嗒'),'icepoop':(8,14,'丹田'),'sow':(8,90,''),'bury':(4,60,''),'dead':(4,60,''),'hit':(8,8,'')}
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:900]));g.goto(f'file://{R}/previews/crow12/index.html');g.wait_for_timeout(400);ev=g.evaluate;ev("__t.stop()")
    for k in sys.argv[1:]:
        fr,dt,wd=S[k];L=[]
        ev("([k,w])=>{if(k[0]=='p'&&k!='poop')document.getElementById(k.slice(1)).click();const B={pthin:'poop',pmid:'poop',pthick:'poop',nose:'man',full:'sleep',offwall:'wall'}[k]||k;document.getElementById(B).click();if(k=='nose')Crow.Q.carry=0;if(k=='full')Crow.Q.wall=100;if(w)for(let i=0;i<1500&&!new RegExp(w).test(Crow.msg);i++)__t.tick(1/60);__t.show()}",[k,wd])
        if k=='full':ev('Crow.A.ripe()')
        if k=='offwall':ev('__t.step(60);Crow.poke()')
        for i in range(fr):
            ev(f"__t.step({dt})");x=ev("(__t.foc()-__t.cam()[1])*__t.cam()[0]");hi=ev("__t.cam()[0]<1.95");w=440 if not hi else 700;x=max(0,min(1100-w,x-w/2));h=w*7/11;g.screenshot(path='/tmp/q.png',clip=dict(x=x,y=max(0,486-h),width=w,height=min(486,h)));L.append((Image.open('/tmp/q.png').copy(),f'{k}{i}'))
        sheet(L,f'/tmp/c_{k}.png');print(k,ev("Crow.msg"),ev("Win.said"))
