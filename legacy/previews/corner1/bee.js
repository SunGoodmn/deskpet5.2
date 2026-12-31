// 蜜蜂和蜂巢的画法。单位：50 = 1 厘米
const Bee=(()=>{const {sin,cos,PI,abs,min,max,floor,hypot,sqrt}=Math,f=v=>+v.toFixed(2),mix=(a,b,t)=>a+(b-a)*t,cl=v=>max(0,min(1,v));
let uid=0;
// 两种画风：0 写实一点，1 圆一点
const ST=[{ab:'#D8973A',bd:'#3B2718',hair:'#EBCB8E',th:'#A97C47',thd:'#7A5630',hd:'#6A4A31',ln:'#6B4A30',lg:'#8A6240',lw:.7,k:1},{ab:'#F2B632',bd:'#3A2A1C',hair:'#F9DE93',th:'#E0A23C',thd:'#A9752A',hd:'#6A4A31',ln:'#70492A',lg:'#8A6034',lw:.95,k:1.18}];
const wing=(x,y,a,l,w,o=.62)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><path d="M0 0C${f(l*.25)} ${f(-w)} ${f(l*.8)} ${f(-w*1.05)} ${f(l)} ${f(-w*.28)}C${f(l*1.02)} ${f(w*.35)} ${f(l*.5)} ${f(w*.42)} 0 0Z" fill="#DCEBF3" fill-opacity="${o}" stroke="#8FA6B4" stroke-width=".45" stroke-linejoin="round"/><path d="M0 0Q${f(l*.5)} ${f(-w*.55)} ${f(l*.93)} ${f(-w*.32)}M${f(l*.36)} ${f(-w*.36)}L${f(l*.62)} ${f(w*.12)}M${f(l*.55)} ${f(-w*.44)}L${f(l*.8)} ${f(-w*.02)}" fill="none" stroke="#8FA6B4" stroke-width=".32" opacity=".8"/></g>`;
const leg=(p,w,c)=>`<path d="M${p.map(q=>f(q[0])+' '+f(q[1])).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const hs=i=>{const v=sin(i*127.1+11.7)*43758.5453;return v-floor(v)};
// 绒毛：一圈短毛边，里面顺着往后倒的细毛
const fuzz=(x,y,r,s)=>{let d='',e='';const N=46;for(let i=0;i<=N*2;i++){const a=i*PI/N,q=r+(i%2?1.05+.5*hs(i):.1);d+=(i?'L':'M')+f(x+cos(a)*q)+' '+f(y+sin(a)*q)}for(let i=0;i<26;i++){const a=hs(i)*2*PI,q=sqrt(hs(i+40))*r*.86,px=x+cos(a)*q,py=y+sin(a)*q;if(sin(a)*q>r*.5)continue;e+=`M${f(px)} ${f(py)}l${f(-1.25-.5*hs(i+9))} ${f(-.25+.7*(hs(i+20)-.5))}`}return`<path d="${d}Z" fill="${s.th}" stroke="${s.thd}" stroke-width=".35" stroke-linejoin="round"/><path d="${e}" stroke="${s.hair}" stroke-width=".5" stroke-linecap="round" opacity=".75"/>`};
// 肚子：从根部 (0,0) 往 -x 长；带环纹
const abdomen=(s,L,W)=>{const id='ab'+(++uid),d=`M1.2 ${f(-W*.72)}C${f(-L*.3)} ${f(-W*1.12)} ${f(-L*.78)} ${f(-W*.95)} ${f(-L)} ${f(W*.12)}C${f(-L*.8)} ${f(W*.98)} ${f(-L*.3)} ${f(W*1.1)} 1.2 ${f(W*.72)}Z`;let o=`<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${s.ab}"/><g clip-path="url(#${id})">`;[.2,.43,.65,.86].forEach((u,i)=>{const x=-L*u,w=L*(i==3?.3:.115);o+=`<path d="M${f(x)} ${f(-W*1.3)}Q${f(x-L*.09)} 0 ${f(x)} ${f(W*1.3)}h${f(-w)}Q${f(x-w-L*.09)} 0 ${f(x-w)} ${f(-W*1.3)}Z" fill="${s.bd}"/><path d="M${f(x+.35)} ${f(-W*1.3)}Q${f(x-L*.09+.35)} 0 ${f(x+.35)} ${f(W*1.3)}" fill="none" stroke="${s.hair}" stroke-width=".7" opacity=".85"/>`});return o+`<path d="M0 ${f(-W*.62)}Q${f(-L*.5)} ${f(-W*.98)} ${f(-L*.9)} ${f(-W*.1)}" fill="none" stroke="#fff" stroke-width="1.1" opacity=".28"/></g><path d="${d}" fill="none" stroke="${s.ln}" stroke-width="${s.lw}" stroke-linejoin="round"/>`};
// 侧面。pose: sit 停着、fly 飞、dive 冲过来
function side(st,pose,wa=0){const s=ST[st],r=st,k=s.k,fl=pose!='sit',L=r?11.5:13.5,W=r?6.1:5,drop=pose=='sit'?6:pose=='dive'?-10:20;let o='';
 const hx=r?9.6:9.2,hy=r?-.2:.6;
 if(fl){o+=wing(1.2,-4.6,-118-wa,13.5,4.6,.38)+wing(-.4,-4.2,-150-wa*.8,9.6,3.8,.34)}else o+=wing(.6,-4.2,-172,15,3.6,.45);
 const G=8.6;if(pose=='sit')o+=leg([[4.6,3],[7,5.6],[7.8,G]],.95,s.lg)+leg([[2,3.6],[1.6,6.4],[2.8,G]],.95,s.lg)+leg([[-.6,3.4],[-4.4,5.6],[-5.6,G]],1.25,s.lg);
 else if(pose=='fly')o+=leg([[4.6,3],[6.8,5.4],[5.4,7.4]],.95,s.lg)+leg([[2,3.6],[2.6,6.8],[.8,8.8]],.95,s.lg)+leg([[-.4,3.4],[-1.4,7.4],[-3.6,10]],1.25,s.lg);
 else o+=leg([[4.6,3],[8,5],[10.4,4.6]],.95,s.lg)+leg([[2,3.6],[3.4,6.4],[1,7.6]],.95,s.lg)+leg([[-.4,3.4],[-3,5.6],[-6.4,5.4]],1.25,s.lg);
 o+=`<g transform="translate(-1.6 .4) rotate(${-drop})">${pose=='dive'?`<path d="M${f(-L)} .8l-2.8 .5" stroke="${s.ln}" stroke-width=".8" stroke-linecap="round"/>`:''}${abdomen(s,L,W)}</g>`;
 const tr=r?5.9:5.1;o+=fuzz(2.4,-.9,tr,s)+`<path d="M${f(2.4-tr*.8)} ${f(-.9+tr*.55)}A${tr} ${tr} 0 0 0 ${f(2.4+tr*.75)} ${f(-.9+tr*.6)}" fill="none" stroke="${s.thd}" stroke-width="1.3" opacity=".5"/>`;
 const hr=r?[4.7,4.7]:[3.5,4.2];o+=`<path d="M${f(hx+1.6)} ${f(hy-hr[1]*.8)}L${f(hx+3.6)} ${f(hy-hr[1]-2.6)}L${f(hx+7)} ${f(hy-hr[1]-1.4)}M${f(hx+.5)} ${f(hy-hr[1]*.85)}L${f(hx+1.4)} ${f(hy-hr[1]-3.4)}L${f(hx+4.6)} ${f(hy-hr[1]-3.8)}" fill="none" stroke="${s.ln}" stroke-width=".75" stroke-linecap="round" stroke-linejoin="round"/>`;
 o+=`<ellipse cx="${hx}" cy="${hy}" rx="${hr[0]}" ry="${hr[1]}" fill="${r?s.ab:s.hd}" stroke="${s.ln}" stroke-width="${s.lw*.8}"/>`+(r?`<ellipse cx="${hx+1.2}" cy="${hy-.5}" rx="1.75" ry="2.3" fill="#241812"/><circle cx="${hx+1.8}" cy="${hy-1.4}" r=".75" fill="#fff"/><path d="M${hx+1.8} ${hy+2.8}q1 .5 1.7 -.4" fill="none" stroke="${s.ln}" stroke-width=".55" stroke-linecap="round"/>`:`<ellipse cx="${hx+.3}" cy="${hy-.7}" rx="1.9" ry="2.9" fill="#1C120C"/><ellipse cx="${hx+.7}" cy="${hy-1.9}" rx=".6" ry=".85" fill="#C9B79E" opacity=".9"/><path d="M${hx+2.2} ${hy+3.1}l.9 1.7" stroke="${s.ln}" stroke-width=".9" stroke-linecap="round"/>`);
 o+=fl?wing(2.4,-4.9,-98-wa,16,5.2)+wing(.8,-4.6,-132-wa*.8,11,4.2,.5):wing(2.2,-4.8,-166,16.5,4.1)+wing(1,-4.2,-178,11,3,.5);
 return`<g transform="rotate(${pose=='dive'?16:pose=='fly'?-6:0}) scale(${k})">${o}</g>`}
// 从背上看：趴在巢上爬
function back(st){const s=ST[st],r=st,L=r?11:13,W=r?5.8:4.8;let o='';for(const d of[-1,1])o+=leg([[3.5,d*3],[6.6,d*5.6],[9.2,d*6.4]],.9,s.lg)+leg([[1.5,d*3.6],[1.2,d*7],[2.6,d*9]],.9,s.lg)+leg([[-.5,d*3.2],[-3.6,d*6.6],[-6.6,d*8.2]],1.15,s.lg);
 o+=`<g transform="translate(-2 0)">${abdomen(s,L,W)}</g>`+fuzz(2.2,0,r?5.2:4.6,s);
 o+=`<path d="M9.6 -1.2L12 -2.6L14.4 -1.8M9.6 1.2L12 2.6L14.4 1.8" fill="none" stroke="${s.ln}" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="8.2" cy="0" rx="${r?3:2.4}" ry="${r?4.3:3.7}" fill="${r?s.ab:s.hd}" stroke="${s.ln}" stroke-width="${s.lw*.8}"/><ellipse cx="8.4" cy="-2.7" rx="1.3" ry="1.5" fill="#1C120C"/><ellipse cx="8.4" cy="2.7" rx="1.3" ry="1.5" fill="#1C120C"/>`;
 return`<g transform="scale(${s.k})">${o}${wing(.6,-2.4,188,14.5,3.8,.5)}<g transform="scale(1 -1)">${wing(.6,-2.4,188,14.5,3.8,.5)}</g></g>`}
// ───── 蜂巢：一片半圆的蜡，一格一格加出来。每格记着“长到多大时才有它”
const R=2.75;
const h2=(i,j)=>{const v=sin(i*12.9898+j*78.233+(i*j)*.731)*43758.5453;return v-floor(v)};
const dX=R*sqrt(3),dY=R*1.5,rad=(x,y)=>Math.pow(Math.pow(abs(x)/50,2.15)+Math.pow(y/76,2.15),1/2.15);
const CELLS=(()=>{const o=[];for(let j=0;j<22;j++)for(let i=-14;i<=14;i++){const x=(i+(j%2)*.5)*dX,y=R*.55+j*dY,z=h2(i,j);o.push({x,y,v:rad(x-2.5*sin(y*.045),y)+.035*(z-.5),z,z2:h2(j+40,i-9),j})}return o.filter(c=>c.v<=1)})();
// 角上的巢：顶边和侧边两面都粘着。墙在 x=WX，右半边和中间那种一样；墙在右边时整个翻过来画
const WX=-20,CELLC=(()=>{const o=[];for(let j=0;j<23;j++)for(let i=-6;i<=14;i++){const x=(i+(j%2)*.5)*dX,y=R*.55+j*dY,z=h2(i+3,j+50);if(x<WX+R*.8)continue;const q=max(0,x);o.push({x,y,v:rad(q-1.6*sin(y*.045)*min(1,q/12),y*(1-.05*cl(-x/20)))+.035*(z-.5),z,z2:h2(j+70,i-9),j,...(x<WX+R*.8+dX*.98?{wl:1}:{})})}return o.filter(c=>c.v<=1)})();
const tidy=L=>{for(let k=0;k<2;k++)L=L.filter(c=>c.j==0||L.filter(q=>q!==c&&hypot(q.x-c.x,q.y-c.y)<dX*1.1).length>(c.wl?1:2));return L};
const hex=(x,y,r)=>{let d='';for(let i=0;i<6;i++){const a=PI/6+i*PI/3;d+=(i?'L':'M')+f(x+cos(a)*r)+' '+f(y+sin(a)*r)}return d+'Z'};
const hx3=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.substr(i,2),16),parseInt(b.substr(i,2),16),t)).toString(16).padStart(2,'0')).join('');
// size 0..1；h 缺花程度 0..1；dead 0..1 废弃以后干掉的程度
function cells(size,h=0,co=0){const m=mix(.27,1,size);if(m<.04)return[];return tidy((co?CELLC:CELLS).filter(c=>c.v<=m)).map(c=>{const u=c.v/m,d=hypot((co?(c.x+8)*.92:c.x)/(50*m),(c.y/76-.5*m)/(.72*m))+.05*(c.z-.5);let k=u>.87?'new':d<.36&&size>.25?'brood':c.y/76<(.24+.05*sin(c.x*.16))*m?'cap':'honey';if(k=='brood'&&c.z2<.16)k='empty';if(k=='honey'&&c.z2<.12)k='empty';if(h>0&&(k=='cap'||k=='honey')&&c.z*.55+u*.45<h*1.05)k='empty';if(h>.5&&k=='brood'&&c.z2<(h-.4)*1.3)k='empty';return{...c,k,k0:k}})}
// 风干：蜜一格格干掉，零星剩几格
const dry=(c,dead)=>c.eat?'empty':dead<=0?c.k0:c.z<.075?'rest':dead>c.z2*.9+.05?'empty':c.k0;
const FILL={cap:'#EDC878',honey:'#E39A1F',brood:'#B98147',new:'#F4DFA6',empty:'#8C5A28',rest:'#C98A25'};
function draw(L,h=0,dead=0){const pale=cl(h*.55),dull=c=>hx3(hx3(c,'#C9B892',pale),'#8B7A66',dead*.72),wax=dull('#D59B3D'),edge=hx3(hx3('#6E4517','#7A6243',pale),'#4B4037',dead),by={};for(const c of L)(by[c.k]=by[c.k]||[]).push(c);let o=`<path d="${L.map(c=>hex(c.x,c.y,R*1.02)).join('')}" fill="${edge}" stroke="${edge}" stroke-width="2.4" stroke-linejoin="round"/><path d="${L.map(c=>hex(c.x,c.y,R*1.02)).join('')}" fill="${wax}" stroke="${wax}" stroke-width=".8" stroke-linejoin="round"/>`;
 for(const k in by){const c=dull(FILL[k]);o+=`<path d="${by[k].map(c=>hex(c.x,c.y,R*(k=='cap'||k=='brood'?.86:.78))).join('')}" fill="${k=='empty'&&dead?'#54463A':c}"/>`;if(k=='honey'||k=='rest')o+=`<path d="${by[k].map(c=>`M${f(c.x-R*.42)} ${f(c.y-R*.12)}q${f(R*.12)} ${f(-R*.34)} ${f(R*.46)} ${f(-R*.36)}`).join('')}" fill="none" stroke="#FFF0BE" stroke-width=".6" stroke-linecap="round" opacity=".85"/>`;if(k=='empty')o+=`<path d="${by[k].map(c=>`M${f(c.x-R*.6)} ${f(c.y-R*.3)}L${f(c.x)} ${f(c.y-R*.66)}L${f(c.x+R*.6)} ${f(c.y-R*.3)}`).join('')}" fill="none" stroke="${dead?'#33291F':'#5E3A17'}" stroke-width=".6" opacity=".75"/>`;if(k=='cap'||k=='brood')o+=`<path d="${by[k].map(c=>`M${f(c.x-R*.3)} ${f(c.y-R*.34)}h${f(R*.5)}`).join('')}" stroke="#fff" stroke-width=".5" opacity="${k=='cap'?.55:.25}" stroke-linecap="round"/>`}
 return o}
const root=(L,h,dead)=>{const T=L.filter(c=>c.j==0);if(!T.length)return'';const c=hx3(hx3('#A86E27','#A08559',h*.55),'#6B5C4D',dead*.8),e=hx3('#5E3B14','#4B4037',dead);let o='',a=0;for(let i=1;i<=T.length;i++)if(i==T.length||T[i].x-T[i-1].x>dX*1.5){const x0=T[a].x-R-2,x1=T[i-1].x+R+2,m=(x0+x1)/2;o+=`<path d="M${f(x0)} 0Q${f(mix(x0,m,.35))} 3.2 ${f(m)} 3.4Q${f(mix(x1,m,.35))} 3.2 ${f(x1)} 0Z" fill="${c}" stroke="${e}" stroke-width=".9"/>`;a=i}
 // 粘在侧墙上的那条蜡
 const V=L.filter(c=>c.wl).sort((p,q)=>p.y-q.y);for(let i=1,b=0;i<=V.length;i++)if(i==V.length||V[i].y-V[i-1].y>dY*2.6){const y0=V[b].j?V[b].y-R-2:0,y1=V[i-1].y+R+2.500,w=WX+R*1.500;o+=`<path d="M${f(WX)} ${f(y0)}Q${f(w)} ${f(y0+3)} ${f(w+.6)} ${f(mix(y0,y1,.45))}Q${f(w)} ${f(y1-4)} ${f(WX)} ${f(y1)}Z" fill="${c}" stroke="${e}" stroke-width=".9"/>`;b=i}return o};
const nest=(size,h=0)=>{const L=cells(size,h);return root(L,h,0)+draw(L,h,0)};
// 已经在风干的：格子是现成的一份，加上裂缝。cr 是一串线段
const comb=(L,h,dead,cr,w=1.25)=>root(L,h,dead)+draw(L.map(c=>({...c,k:dry(c,dead)})),h,dead)+(cr?`<path d="${cr}" fill="none" stroke="#0E0803" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity=".92"/>`:'');
const bit=(L,h,dead)=>draw(L.map(c=>({...c,k:dry(c,dead)})),h,dead);
const defs=()=>[['sit',side(0,'sit')],['back',back(0)],['f0',side(0,'fly',-14)],['f1',side(0,'fly',62)],['d0',side(0,'dive',-14)],['d1',side(0,'dive',62)]].map(([k,g])=>`<g id="bee_${k}">${g}</g>`).join('');
return{defs,side,back,nest,comb,bit,cells,draw,R,WX}})();
