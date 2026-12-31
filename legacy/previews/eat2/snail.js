// 蜗牛二号：画法取自「蜗牛二号：动作预览」，加了抬头够菜、竖触角和咀嚼
const Snail=(()=>{const n=v=>v.toFixed(2),cl=u=>Math.max(0,Math.min(1,u)),ease=u=>{u=cl(u);return u*u*(3-2*u);},mix=(a,b,u)=>a+(b-a)*u,{sin,cos,PI,hypot}=Math;
const R=31,BODY='#DDB491',LINE='#A87A5C',FOOT='#F0D6BB',SH='#B8743C',SD='#6E3E21',SL='#E3AE6C',WV=9,EW=10;
const spiral=(()=>{let d='';const N=90;for(let i=0;i<=N;i++){const u=i/N,a=.62+u*2.55*2*PI,r=R*.985*Math.pow(1-u,.92);d+=(i?'L':'M')+n(cos(a)*r)+' '+n(sin(a)*r);}return d;})();
const band=(()=>{let d='';const N=60;for(let i=0;i<=N;i++){const u=i/N,a=1+u*1.75*2*PI,r=R*.985*Math.pow(1-(u*1.75+.06)/2.55,.92)*.83;d+=(i?'L':'M')+n(cos(a)*r)+' '+n(sin(a)*r);}return d;})();
const ribs=(()=>{let d='';for(let i=0;i<22;i++){const a=1.1+i*.262,r=R*.97,k=.985*Math.pow(1-(a+2*PI-.62)/(2.55*2*PI),.92)*R;d+=`M${n(cos(a)*r)} ${n(sin(a)*r)}Q${n(cos(a+.13)*(r+k)/2)} ${n(sin(a+.13)*(r+k)/2)} ${n(cos(a)*k)} ${n(sin(a)*k)}`;}return d;})();
const SHELL=`<circle r="${R}" fill="${SH}"/><path d="${ribs}" fill="none" stroke="${SD}" stroke-width="1" opacity=".35"/><path d="${band}" fill="none" stroke="${SL}" stroke-width="5" stroke-linecap="round" opacity=".75"/><path d="${spiral}" fill="none" stroke="${SD}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle r="${R}" fill="none" stroke="${SD}" stroke-width="2.2"/><path d="M-21 -15A26 26 0 0 1 -4 -25.5" fill="none" stroke="#FFF1DC" stroke-width="3.5" stroke-linecap="round" opacity=".7"/>`;
const LIP=`<path d="M8 30.5C20 30 30 21 31.5 8C34 14 34 27 25 32C19 35 11 34 8 30.5Z" fill="${SL}" stroke="${SD}" stroke-width="1.8" stroke-linejoin="round"/>`;
const HOLE=`<path d="M10 30C20 29 28 21 30.5 11C30 22 24 31 14 32Z" fill="#4A2A18"/>`;
const PT=[[-64,-1],[-55,-4.5],[-46,-8],[-35,-12.5],[-24,-16],[-11,-18.5],[2,-20],[13,-20.3],[24,-20.5],[35,-27],[43,-40],[53,-43],[61,-35],[60,-22],[54,-10],[53,-1],...Array.from({length:14},(_,i)=>[47-i*7.6,0])];
function closed(p){let d=`M${n(p[0][0])} ${n(p[0][1])}`;const N=p.length;for(let i=0;i<N;i++){const a=p[(i+N-1)%N],b=p[i],c=p[(i+1)%N],e=p[(i+2)%N],k=.17;d+=`C${n(b[0]+(c[0]-a[0])*k)} ${n(b[1]+(c[1]-a[1])*k)} ${n(c[0]-(e[0]-b[0])*k)} ${n(c[1]-(e[1]-b[1])*k)} ${n(c[0])} ${n(c[1])}`;}return d+'Z';}
const cen=e=>[mix(0,-9,ease(e)),mix(-R,-R*.82-17,ease(e))];
const PIV=[16,-7],MO=[59,-17],V0=[MO[0]-PIV[0],MO[1]-PIV[1]],L0=hypot(...V0),A0=Math.atan2(V0[1],V0[0]);
// 嘴够得到的位置：超出范围就夹住
function reach(x,y){const v=[x-PIV[0],y-PIV[1]],l=hypot(...v),a=Math.max(-1.30,Math.min(.10,Math.atan2(v[1],v[0]))),L=Math.max(.72*L0,Math.min(1.62*L0,l));return[PIV[0]+cos(a)*L,PIV[1]+sin(a)*L];}
function svg(s){const{e=1,ph=0,mv=0,lx=0,ly=0,rot=0,sniff=0,sw=0,chew=0,shake=0}=s,eT=ease((e-.15)/.85),eH=ease((e-.05)/.8),eS=ease((e-.55)/.45),C=cen(e),A=[9,-8];
const m=s.mouth&&e>.95?reach(...s.mouth):null,dA=m?Math.atan2(m[1]-PIV[1],m[0]-PIV[0])-A0:0,dL=m?hypot(m[0]-PIV[0],m[1]-PIV[1])/L0:1;
const up=(x,y)=>{if(!m||x<=PIV[0])return[x,y];const w=ease((x-PIV[0])/34),a=dA*w,k=mix(1,dL,w),X=x-PIV[0],Y=y-PIV[1];return[PIV[0]+(X*cos(a)-Y*sin(a))*k,PIV[1]+(X*sin(a)+Y*cos(a))*mix(k,1,.55)*1];};
const fixM=(()=>{if(!m)return[0,0];const q=up(...MO);return[m[0]-q[0],m[1]-q[1]];})();
const W=(x,y)=>{const q=up(x,y);if(!m||x<=PIV[0])return q;const w=ease((x-PIV[0])/34);return[q[0]+fixM[0]*w,q[1]+fixM[1]*w];};
const raw=PT.map(([x,y])=>{const k=x>10?eH:eT,wx=x*(1+mv*WV/100*sin(ph+x*.03));return[mix(A[0],wx,k),mix(A[1],y,k)];}),pts=raw.map(p=>W(...p)),bend=m?(s.lift??1):0;
if(bend>0){const a=pts[13],z=pts[21],q0=[pts[16][0]*.55+z[0]*.45-2,pts[16][1]*.55+z[1]*.45-2.5];for(let i=14;i<21;i++){const u=(i-13)/8,v=1-u,c=[v*v*a[0]+2*u*v*q0[0]+u*u*z[0],v*v*a[1]+2*u*v*q0[1]+u*u*z[1]];pts[i]=[mix(pts[i][0],c[0],bend),mix(pts[i][1],c[1],bend)];}}
let o='';const hd=pts[10],hd2=pts[11],fr=pts[13],tl=dA*.35;
const stalk=(p,dx,L,bk)=>{const l=L*eS*(1+.28*sniff),q=sin(ph*.7+(bk?1:0))*EW*.35+sw*(bk?.8:1.1),vx=(dx+q+lx*7)*eS,vy=(4-l+ly*4)*eS,a=tl,ex=p[0]+vx*cos(a)-vy*sin(a),ey=p[1]+vx*sin(a)+vy*cos(a);if(eS<.03)return'';const cx=p[0]+dx*.25+l*.45*sin(a),cy=p[1]-l*.5*cos(a);
return`<path d="M${n(p[0])} ${n(p[1]+5)}Q${n(cx)} ${n(cy)} ${n(ex)} ${n(ey)}" fill="none" stroke="${LINE}" stroke-width="${bk?6.2:7}" stroke-linecap="round"/><path d="M${n(p[0])} ${n(p[1]+6)}Q${n(cx)} ${n(cy)} ${n(ex)} ${n(ey)}" fill="none" stroke="${BODY}" stroke-width="${bk?3.6:4.4}" stroke-linecap="round"/><circle cx="${n(ex)}" cy="${n(ey)}" r="${n(5.2*Math.min(1,eS*1.4))}" fill="#33241D"/><circle cx="${n(ex+1.5+lx*1.5)}" cy="${n(ey-1.7+ly)}" r="1.5" fill="#fff"/>`;};
if(e>.02){o+=stalk([hd2[0]-1,hd2[1]],11,27,1);if(eS>.05)o+=`<path d="M${n(fr[0]-1)} ${n(fr[1]-4)}q${n(6*eS)} ${n(1+sin(ph*1.1)-sniff*3)} ${n(10*eS)} ${n(5+2*sin(ph*1.1)-sniff*6)}" fill="none" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/>`;
o+=`<path d="${closed(pts)}" fill="${BODY}" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/>`;
if(e>.4){const op=((e-.4)/.6).toFixed(2);let d='';for(let x=-46;x<=mix(49,14,bend);x+=5){const p=W(x*eT*(1+mv*WV/100*sin(ph+x*.03)),-2.7);d+=(d?'L':'M')+n(p[0])+' '+n(p[1]);}o+=`<path d="${d}" fill="none" stroke="${FOOT}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
if(mv>.05)for(let i=0;i<6;i++){const u=((ph*.09+i/6)%1+1)%1,p=W(mix(-42,44,u),-2.4);o+=`<circle cx="${n(p[0])}" cy="${n(p[1])}" r="2.3" fill="${LINE}" opacity="${n(.4*mv*sin(PI*u))}"/>`;}
const q=W(MO[0]-1,MO[1]);o+=m?`<ellipse cx="${n(q[0]-4.5)}" cy="${n(q[1]-2)}" rx="${n(2.2+1.6*chew)}" ry="${n(1.6+3*chew)}" fill="#7A4A36" opacity="${op}"/>`:`<path d="M${n(pts[12][0]-3)} ${n(pts[12][1]+9)}q-4 3 -8 1.4" fill="none" stroke="${LINE}" stroke-width="1.8" stroke-linecap="round" opacity="${op}"/>`;}
o+=stalk([hd[0]+2,hd[1]],4,30,0);}
return o+`<g transform="translate(${n(C[0]+shake)} ${n(C[1])}) rotate(${n(rot)})">${e<.35?HOLE:''}${SHELL}${LIP}</g>`;}
return{svg,reach,PIV,MO,R};})();
