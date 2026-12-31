// 翅膀从收拢到打开。收拢时和 folded() 逐根重合；肱骨、前臂、手三段骨头按角度转，肘和腕联动，每根羽毛长在自己的骨头上跟着走
const WK={S:[24,-78],
 fold:{h:[-35,40],f:[133,31],m:[-56,40]},// 角度：0 向下，负 向后，正 向前；第二个数是看上去的长度
 sq:{h:[-46,27],f:[31,31],m:[-30,19]},lie:{h:[-52,24],f:[40,26],m:[-30,17]},far:{h:[-112,14],f:[122,16],m:[-118,15]}};
function swing(k,fl,far,br){
 const B=ease(cl(k/.82)),ov=Math.max(0,k-1),op=far?WK.far:null,g=(b,i)=>far?op[b][i]:mix(WK.sq[b][i],WK.lie[b][i],fl);
 const bone=(b,u,z)=>[mix(WK.fold[b][0],g(b,0),u),mix(WK.fold[b][1],g(b,1),u)],to=(p,[a,L],t=1)=>[p[0]+sin(a/DEG)*L*t,p[1]+cos(a/DEG)*L*t];
 const sk=u=>{const h=bone('h',u),f=bone('f',u),m=bone('m',u),E=to(WK.S,h),Wr=to(E,f);return{h:[WK.S,h],f:[E,f],m:[Wr,m]}},K0=sk(0),K=sk(B),at=(Z,b,t)=>to(Z[b][0],Z[b][1],t);
 const c=PAL[far?'ftop':'top'],P=(u,v)=>[u,v],dir=Math.atan2(-1,.44)*DEG;let o='';
 // b 骨头 t 位置；x,y,a,L,w 收拢时的样子；A,L2,w2 打开时的样子；d 晚多少才滑出来
 const F=(b,t,x,y,a,L,w,A,L2,w2,col,sh,d=0)=>{const u=ease(cl((k-d)/(1-d))),r=1-B,p0=at(K0,b,t),p=at(K,b,t),gr=far?mix(.35,1,ease(k*1.6)):1;
  o+=fblade(P,[p[0]+(x-p0[0])*r,p[1]+(y-p0[1])*r],(mix(a,A,u)+(ov*40+br*.9)*(A+93)/12*(far?-1:1))/DEG,mix(L,L2,u)*gr,mix(w,w2,u),col,c.e,sh)};
 const AN2=(lo,hi,u)=>mix(lo,hi,u),pr=far?[-103,-95]:[mix(-83,-87,fl),mix(-93,-94,fl)],se=far?[-95,-88]:[mix(-94,-95,fl),mix(-104,-102,fl)];
 const fi=[0,1,1,2,2,3,3,4,5],PL=[80,86,88,87,83,78,72,66,61];
 fi.forEach((i,j)=>F('m',1-j/8*.92,-16+i*.8,-37-i*2.6,dir-4+i*2,64-i*5,7.5,mix(pr[0],pr[1],Math.pow(j/8,.9)),PL[j],10.5,c.p,1,.16*(1-j/8)));
 if(k>.02)for(let j=0;j<6;j++)F('m',.95-j/5*.85,-6+j*1.4,-42-j*4,dir-2,8,4,mix(pr[0],pr[1],(j+.8)/6),25,8.5,c.g,0,.1);
 for(let i=0;i<7;i++)F('f',.95-i/6*.95,2+i*.6,-37-i*5.4,dir-10+i*3.4,47+i*1.2-i*i*.35,9.5,mix(se[0],se[1],i/6),mix(60,52,i/6),10.5,c.s,1,.06);
 for(let i=0;i<3;i++)F('h',.85-i*.3,6,-63-i*5,dir+9+i*2.9,44-i*7,11,far?-90:-103-i*2,44-i*6,12,c.t,1);
 for(let i=0;i<7;i++)F('f',.97-i/6*1.0,12+i*.3,-40-i*6,dir-11.5+i*4.3,29,9.5,mix(se[0]+2,se[1]+2,i/6),31,10,c.g,0);
 for(let i=0;i<7;i++)F('f',.98-i/6*1.02,19,-43-i*5.8,dir-12.6+i*4.6,21,9,mix(se[0]+4,se[1]+4,i/6),20,9.5,c.m,0);
 // 肩和前缘那块小羽：跟着肘、腕拉长
 const E=K.f[0],Wr=K.m[0],T=at(K,'m',1),q=(a,b)=>n(mix(a[0],b[0],B))+' '+n(mix(a[1],b[1],B)),off=(p,x,y)=>[p[0]+x,p[1]+y];
 if(!far){o+=`<path d="M${q([27,-46],off(T,6,1))}C${q([14,-40],off(T,-3,1))} ${q([5,-52],off(E,1,14))} ${q([6,-68],off(E,1,0))}C${q([8,-84],off(E,3,-16))} ${q([22,-88],[20,-88])} ${q([29,-78],[29,-78])}C${q([34,-68],off(Wr,13,-24))} ${q([34,-54],off(Wr,9,1))} ${q([27,-46],off(T,6,1))}Z" fill="${c.l}" stroke="${c.e}" stroke-width=".9"/>`;
 let sc='';const mp=(x,y)=>{const v=cl((y+80)/34),l=[mix(E[0]+8,T[0]+1,v),mix(-72,T[1]-5,v)],r=[mix(26,Wr[0]+5,v),mix(-72,T[1]-7,v)],h=(x-10)/16;return[mix(x,mix(l[0],r[0],h),B),mix(y,mix(l[1],r[1],h),B)]};
 for(const[x,y]of[[10,-56],[10,-66],[13,-76],[17,-50],[18,-60],[19,-70],[25,-55],[26,-65]]){const z=mp(x,y);sc+=`M${n(z[0]+2)} ${n(z[1]-3.5)}Q${n(z[0]-3)} ${n(z[1])} ${n(z[0]+2)} ${n(z[1]+3.5)}`}
 o+=`<path d="${sc}" fill="none" stroke="${c.e}" stroke-width=".9" stroke-linecap="round"/>`}
 return o}
