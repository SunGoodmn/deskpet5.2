import os
exec(open('/home/claude/bath/gen.py').read());os.chdir('/home/claude/preen')
PINJS=r'''// 羽管：整根和正常羽毛一样长。壳箍住 [0,ed]（从根算），箍着的地方细得像筷子，壳掉到哪儿就蓬开到哪儿
const PIN=window.PIN={op:.42,puf:1};for(const k of['w','t'])PIN[k]={p:0,lo:0,wb:0,ed:1,pop:0,pv:0,slv:null};
PIN.e=p=>p<=0?1:p<.5?1-1.08*p:Math.max(0,.46*(1-(p-.5)/.5));
PIN.geo={w:{b:[-13,-47],th:Math.atan2(-1,.44)+.01,L:59,w:8.4},t:{i:5,L:82,w:12.5}};PIN.SL=.54;
function pinF(C0,w,P){const cum=[0];for(let i=1;i<C0.length;i++)cum.push(cum[i-1]+Math.hypot(C0[i][0]-C0[i-1][0],C0[i][1]-C0[i-1][1]));const LT=cum[cum.length-1],at=l=>{const s=l*LT;let i=1;while(i<cum.length-1&&cum[i]<s)i++;const h=cum[i]-cum[i-1]||1,u=(s-cum[i-1])/h,A=C0[i-1],B=C0[i],m=Math.hypot(B[0]-A[0],B[1]-A[1])||1;return{x:A[0]+(B[0]-A[0])*u,y:A[1]+(B[1]-A[1])*u,d:[(B[0]-A[0])/m,(B[1]-A[1])/m]}};
const iv=[];if(P.ed>.015)iv.push([0,P.ed]);if(P.slv!=null&&P.slv<1.02)iv.push([P.slv,P.slv+PIN.SL]);
const sq=l=>{let k=1;for(const[a,b]of iv){const d=Math.max(a-l,l-b,0);k*=ease(d/.15)}return k},pf=u=>u<.3?mix(.3,.52,u/.3):u<.62?.54:.54*Math.sqrt(Math.max(0,1-Math.pow((u-.62)/.385,2.4)));
const N=48,half=u=>{const k=sq(u);return Math.max(u>.97?.55:1.05,w*pf(u)*k*(1+P.pop*k))},pt=(q0,t)=>n(q0.x-q0.d[1]*t)+' '+n(q0.y+q0.d[0]*t);let l=[],r=[],mid=[];for(let i=0;i<=N;i++){const u=i/N,q0=at(u),h=half(u);l.push(pt(q0,h));r.push(pt(q0,-h));mid.push(pt(q0,0))}
let o=`<path d="M${l.join('L')}L${r.reverse().join('L')}Z" fill="#48547A" stroke="#8390B6" stroke-width=".9" stroke-linejoin="round"/><path d="M${mid.slice(0,-1).join('L')}" fill="none" stroke="#8390B6" stroke-width=".8" opacity=".8"/>`;
// 羽枝：越靠近箍口，越是挤在一起往外炸
let bb='';for(let u=.06;u<.95;u+=.055){const k=sq(u);if(k<.12||k>.985)continue;const q0=at(u),h=half(u)*.86,f=Math.min(.96,u+.05+.05*(1-k)),e=at(f);bb+=`M${pt(q0,0)}L${pt(e,h)}M${pt(q0,0)}L${pt(e,-h)}`}o+=`<path d="${bb}" fill="none" stroke="#8390B6" stroke-width=".55" opacity=".5"/>`;
const lo=P.lo||0;for(const[a,b]of iv){const M=Math.max(2,Math.ceil((Math.min(1,b)-a)*18)),L1=[],R1=[],E=at(1),pp=u=>{if(u<=1)return at(u);const x=(u-1)*LT;return{x:E.x+E.d[0]*x,y:E.y+E.d[1]*x,d:E.d}},M2=b>1?M+6:M,sl=a>0;for(let i=0;i<=M2;i++){const u=mix(a,b,i/M2),q0=pp(u),h=(i==M2&&b>=.99?.9:1.95)+(sl?0:lo*.5*Math.max(0,1-(b-u)*9));L1.push(pt(q0,h));R1.push(pt(q0,-h))}
let rg='';for(let u=a+.05;u<b-.02;u+=.05){const q0=pp(u);rg+=`M${pt(q0,1.6)}L${pt(q0,-1.6)}`}
o+=`<g opacity="${Math.min(1,PIN.op*(sl?1.5:1)).toFixed(2)}"><path d="M${L1.join('L')}L${R1.reverse().join('L')}Z" fill="#D3D8E2" stroke="#99A2B6" stroke-width=".6" stroke-linejoin="round"/><path d="${rg}" stroke="#99A2B6" stroke-width=".45" fill="none"/></g>`;
if(!sl&&lo>.02){const u=Math.max(.02,b-.09),A=pp(b),B=pp(u),D2=pp(Math.max(0,b-.16));o+=`<path d="M${pt(A,.6)}L${pt(pp(b-.03),-.7)}L${pt(B,.8)}L${pt(pp(Math.max(0,b-.125)),-.4)}L${pt(D2,1)}M${pt(B,.8)}L${pt(pp(Math.max(0,b-.1)),1.9)}" fill="none" stroke="#1A2030" stroke-width=".85" stroke-linejoin="round" stroke-linecap="round" opacity="${lo.toFixed(2)}"/>`}}
return o}
'''
# 放到 make 前；fold 分层：羽管 / 捋起来的那根
crow=one(crow,"function make(el){",PINJS+"function make(el){")
crow=one(crow,'<g class="fold"></g>','<g class="fold"><g class="fo"></g><g class="pw"></g></g>')
crow=one(crow,"'fold','fx',","'fold','fo','pw','fx',")
crow=one(crow,"o.fold.innerHTML=folded();","o.fo.innerHTML=folded();")
# 近侧的脚挠头时画到身体前面
crow=one(crow,"const tr=TB([-34,-41])","if(!!o.l2!==!!s.leg2){o.l2=!!s.leg2;const g=o.legs[1][0].parentNode;if(s.leg2)g.parentNode.insertBefore(g,o.nw);else g.parentNode.insertBefore(g,o.body)}\n{const cf=s.cf;let h='';if(cf&&cf.k=='w'){const i=cf.i,f=i<6?{b:[-16+i*.8,-37-i*2.6],th:Math.atan2(-1,.44)-.07+i*.035,L:64-i*5,w:7.5}:{b:[2+(i-6)*.6,-37-(i-6)*5.4],th:Math.atan2(-1,.44)-.17+(i-6)*.06,L:47+(i-6)*1.2-(i-6)**2*.35,w:9.5},a=Math.atan2(cos(f.th),sin(f.th))+cf.up/DEG;h+=bl2(f.b[0],f.b[1],a,f.L,f.w,cf.bend,'#55628A')}if(PIN.w.p<1&&!(s.pfc&&s.pfc.k=='w')){const G=PIN.geo.w,wb=PIN.w.wb/DEG,A=Math.atan2(cos(G.th),sin(G.th))+wb*.6;h+=pinF([[G.b[0],G.b[1]],[G.b[0]+cos(A)*G.L*.5,G.b[1]+sin(A)*G.L*.5],[G.b[0]+cos(A)*G.L,G.b[1]+sin(A)*G.L]],G.w,PIN.w)}o.pw.innerHTML=h}\nconst tr=TB([-34,-41])")
crow=one(crow,"o.tail.innerHTML=tl;","""{const cf=s.cf,bs=i=>{const u=(i-4)/4;return[tr[0]-sin(ta)*u*7,tr[1]+cos(ta)*u*7,ta+u*sd/2]};if(cf&&cf.k=='t'){const b=bs(cf.i);tl+=bl2(b[0],b[1],b[2]+cf.up/DEG,82,12.5,-tk/100*.22+cf.bend,'#4C5880')}if(PIN.t.p<1){const G=PIN.geo.t,b=bs(G.i),L=G.L*(s.tl||1),A=b[2]+PIN.t.wb*.6/DEG;tl+=pinF(s.pfc&&s.pfc.k=='t'?s.pfc.pts:[[b[0],b[1]],[b[0]+cos(A)*L*.5,b[1]+sin(A)*L*.5],[b[0]+cos(A)*L,b[1]+sin(A)*L]],G.w,PIN.t)}}
o.tail.innerHTML=tl;""")
# 爪子朝上时根部盖一小团毛
crow=one(crow,'<g class="nw"></g>','<path class="ht" fill="${D}" stroke="${R}" stroke-width="1.2" stroke-linejoin="round"/><g class="nw"></g>')
crow=one(crow,"'wt']","'wt','ht']")
crow=one(crow,"const tr=TB([-34,-41])","if(s.leg2){const h=TB([9,-34]),P=(x,y)=>n(h[0]+x)+' '+n(h[1]+y);o.ht.setAttribute('d',`M${P(-11,7)}C${P(-11,-5)} ${P(-4,-11)} ${P(3,-13)}L${P(6,-20)}L${P(9,-14)}L${P(14,-18)}L${P(14,-10)}C${P(15,0)} ${P(8,12)} ${P(-11,7)}Z`);o.ht.setAttribute('stroke-opacity','.55');o.ht.setAttribute('opacity',s.legk)}else o.ht.setAttribute('d','');\nconst tr=TB([-34,-41])")
crow=one(crow,"TL=24*V.tl/100,SL=27;","TL=24*V.tl/100*(i&&s.leg2?mix(1,.78,s.legk):1),SL=27*(i&&s.leg2?mix(1,.85,s.legk):1);")
crow=one(crow,'TB(i?[8-(s.fem||0),yy]:[-3,yy])','TB(i?[8-(s.fem||0),s.leg2?mix(yy,-31,s.legk):yy]:[-3,yy])')
crow=one(crow,'<path class="ht"','<g class="tb2"></g><path class="ht"')
crow=one(crow,"'wt','ht']","'wt','ht','tb2','cvf']")
crow=one(crow,'<g class="head"></g>','<g class="cvf"></g><g class="head"></g>')
crow=one(crow,"function make(el){",'''function cfeather(C,w,col){const N=C.length-1,l=[],r=[];for(let i=0;i<=N;i++){const a=C[Math.max(0,i-1)],b=C[Math.min(N,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,u=i/N,h=w*(u<.3?mix(.28,.52,u/.3):u<.72?.54:.54*Math.sqrt(Math.max(0,1-((u-.72)/.3)**2)));l.push(n(C[i][0]-dy/m*h)+' '+n(C[i][1]+dx/m*h));r.push(n(C[i][0]+dy/m*h)+' '+n(C[i][1]-dx/m*h))}
const Z=C[N],Y=C[N-1],zl=Math.hypot(Z[0]-Y[0],Z[1]-Y[1])||1;l.pop();r.pop();l.push(n(Z[0]+(Z[0]-Y[0])/zl*1.5)+' '+n(Z[1]+(Z[1]-Y[1])/zl*1.5));
return`<path d="M${l.join('L')}L${r.reverse().join('L')}Z" fill="${col}" stroke="${pal0.e}" stroke-width=".9" stroke-linejoin="round"/><path d="M${C.slice(3,-1).map(p=>n(p[0])+' '+n(p[1])).join('L')}" fill="none" stroke="${pal0.e}" stroke-width=".8" opacity=".6"/>`}
function make(el){''')
crow=one(crow,"if(!!o.l2!==!!s.leg2)","o.cvf.innerHTML=(s.fc&&s.fc.k=='w'?cfeather(s.fc.pts,s.fc.w,'#4C5880'):'')+(s.pfc&&s.pfc.k=='w'?pinF(s.pfc.pts,PIN.geo.w.w,PIN.w):'');o.tb2.innerHTML=s.tube?`<g transform=\"translate(${n(s.tube.x)} ${n(s.tube.y)}) rotate(${n(s.tube.a*DEG)})\"><rect x=\"${n(-s.tube.L/2)}\" y=\"-2\" width=\"${n(s.tube.L)}\" height=\"4\" rx=\"1.4\" fill=\"#E9ECF2\" fill-opacity=\".75\" stroke=\"#A3ABBD\" stroke-width=\".6\"/></g>`:'';\nif(!!o.l2!==!!s.leg2)")
crow=one(crow,"a,82-8*u*u,12.5","a,(82-8*u*u)*(s.tl||1),12.5")
crow=one(crow,"if(PIN.t.p<1){const G","if(s.fc&&s.fc.k=='t')tl+=cfeather(s.fc.pts,s.fc.w,'#46527A');if(PIN.t.p<1){const G")
crow=one(crow,'for(const i of[0,8,1,7,2,6,3,5,4]){','for(const i of[0,8,1,7,2,6,3,5,4]){if(i==PIN.geo.t.i&&PIN.t.p<1)continue;')
main=open('preen.js').read().replace('/*POSE*/',pose).replace('/*BLEND*/',tail)
h=open('page.html').read()
for k,t in [('CROW',crow),('FLY',f),('MAIN',main)]:h=h.replace('/*%s*/'%k,t)
open('index.html','w').write(h)
