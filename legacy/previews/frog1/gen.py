import json
A=lambda f:open(f).read()
h=A('../rain4/gen.py');css=h[h.index('<style>')+7:h.index('</style>')];cap=json.load(open('cap.json'))
page='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>小树蛙侧面</title>
<meta name="claude:search" content="桌宠 DeskPet 新角色小树蛙的侧面造型：坐姿、呼吸、眨眼，三种颜色，和乌鸦、蜗牛、白菜比大小。">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>'''+css+'''
#bx{height:clamp(260px,50vh,440px)}#b2{height:clamp(170px,30vh,260px);background:#26292E;overflow:hidden;border-radius:8px;margin:0 0 8px}body[data-bg=l] #b2{background:#F4F5F6}#b2 svg{display:block;width:100%;height:100%}h1{margin-bottom:12px}h2{margin:24px 0 8px}label{max-width:420px}</style></head><body data-bg="d"><div id="bx"><svg id="s1" role="img" aria-label="一只小树蛙侧面坐着，喉咙一鼓一鼓地呼吸，偶尔眨眼" viewBox="-62 -72 134 78" preserveAspectRatio="xMidYMax meet"><g id="f1"></g></svg></div>
<main><h1>小树蛙</h1>
<div class="g" id="sk"><button data-k="green" aria-pressed="true">嫩绿</button><button data-k="olive" aria-pressed="false">橄榄</button><button data-k="brown" aria-pressed="false">灰褐</button></div>
<div class="g"><button id="blink">眨眼</button><button id="flip" aria-pressed="false">朝左</button><button id="bg" aria-pressed="false">浅色桌面</button></div>
<h2>和大家比大小</h2><div id="b2"><svg id="s2" role="img" aria-label="白菜、乌鸦、小树蛙、蜗牛并排站在桌面底边，按真实比例" preserveAspectRatio="xMidYMax meet"><image id="cab" width="180" height="140"/><g id="cr"></g><g id="f2"></g><g id="sn"></g></svg></div>
<label>青蛙身长<output id="o"></output><input id="z" type="range" min="5" max="13" step=".5" value="7.5"></label></main>
<script>__SN__</script><script>__FG__</script><script>{const CAP=__CAP__,$=i=>document.getElementById(i);let skin='green',fl=1,t=0,bk=2.5,pump=0,size=7.5,last=0,lk=0,lt=0,ln=3;
$('cab').setAttribute('href',CAP.cab);$('cab').setAttribute('x',-180);$('cab').setAttribute('y',-130);$('cr').innerHTML=CAP.crow;
const small=()=>innerWidth<600;
const lay=()=>{const m=small();$('s2').setAttribute('viewBox',m?'-152 -108 318 110':'-165 -108 330 110');$('cab').style.display='';$('cr').setAttribute('transform','translate(-14 0) scale(.5) translate(-6.5 -12)');$('sn').innerHTML=`<g transform="translate(${128} 0) scale(-.5 .5)">${Snail.svg({e:1,b:0,g:1,ph:0,mv:0,rot:0,sniff:0,sw:0})}</g>`};
const draw=()=>{const u=bk<.34?Math.sin(Math.min(1,bk/.34)*Math.PI):0,bl=Math.min(1,u*1.35),q=t%5.2,th=q<3.9?(.5-.5*Math.cos(q/3.9*Math.PI*2*11))*.8*Math.min(1,q*3,(3.9-q)*3):0,br=.5-.5*Math.cos(t*Math.PI*2/2.6);
 const o={skin,bl,th,br,lk:[lk,0]};$('f1').setAttribute('transform',`scale(${fl} 1)`);$('f1').innerHTML=Frog.svg({...o,id:'a'});const K=size/10*50/89;$('f2').setAttribute('transform',`translate(${small()?62:64} 0) scale(${fl*K} ${K})`);$('f2').innerHTML=Frog.svg({...o,id:'b'})};
const out=()=>$('o').textContent=(size/10).toFixed(2).replace(/0$/,'')+' 厘米';
$('sk').onclick=e=>{const x=e.target.closest('button');if(!x)return;skin=x.dataset.k;for(const b of $('sk').children)b.setAttribute('aria-pressed',b==x);draw()};
$('blink').onclick=()=>{bk=0;if(still)loopBlink()};const tg=(id,f)=>$(id).onclick=()=>{const v=$(id).getAttribute('aria-pressed')!='true';$(id).setAttribute('aria-pressed',v);f(v);draw()};tg('flip',v=>fl=v?-1:1);tg('bg',v=>document.body.dataset.bg=v?'l':'d');$('z').oninput=e=>{size=+e.target.value;out();draw()};
let nx=3;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;const tick=d=>{t+=d;bk+=d;if(bk>nx){bk=0;nx=Math.random()<.2?.45:3+Math.random()*5}ln-=d;if(ln<0){lt=Math.random()*2.6-1.3;ln=2+Math.random()*4}lk+=(lt-lk)*Math.min(1,d*14)};
const loopBlink=()=>{let p=performance.now();const f=n=>{bk+=(n-p)/1000;p=n;draw();if(bk<.4)requestAnimationFrame(f)};requestAnimationFrame(f)};
lay();out();draw();addEventListener('resize',()=>{lay();draw()});if(!still){const f=n=>{const d=Math.min(.05,(n-last)/1000);last=n;tick(d);draw();requestAnimationFrame(f)};requestAnimationFrame(f)}}</script></body></html>'''
open('index.html','w').write(page.replace('__SN__',A('../rain4/snail.js')).replace('__FG__',A('frog.js')).replace('__CAP__',json.dumps(cap).replace('</','<\\/')))
