// ================== 火（秋）：不画火苗。Burn 管什么东西烧到几成，Flame 让热气、火、烟自己流 ==================
// Burn（世界端，普通计算）：把草和草捆切成 3 单位一格，一格烤热了就着，烧完变黑、往下塌。哪儿在烧、烧多猛、地上的风往哪儿吸都从这里问。
// Flame（画面端，显卡算）：每格放出来的是可燃气，碰到热就烧，烧就发热，热就往上冲，冲上去底下的空气就补进来。气太多、烧不透就成黑烟。
const Burn=(()=>{const{sin,abs,min,max,exp,sqrt,floor,ceil,round}=Math,cl=(v,a=0,b=1)=>min(b,max(a,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)};
const D=3;let TOP=132;const K={speed:30,last:1,wind:0,ash:1.6,jump:50,keep:60,fade:240};
// 1 草 2 散稻草 3 草捆：tau 烧多少秒，hard 多难点着，gas 放多少气，sag 烧完塌多少，em 余烬红多久
const KD=[null,{tau:2,hard:1,gas:.62,sag:.8,em:.7},{tau:4.2,hard:1.15,gas:.72,sag:.86,em:4},{tau:17,hard:1.9,gas:.8,sag:.8,em:26}];
let W=0,nx=0,ny=0,k,q,m,e,g,r,ash,S,lift,AH,AD,pit,wt,sm,quiet=0,fd=1,Q=[],mat,src,col,live=0,ac=0,age=0,any=0;
function init(w,top){W=w;TOP=top||132;nx=ceil(w/D);ny=ceil(TOP/D);const n=nx*ny;k=new Uint8Array(n);q=new Float32Array(n);m=new Float32Array(n);e=new Float32Array(n);g=new Float32Array(n);r=new Float32Array(n);ash=new Float32Array(n);wt=new Float32Array(n);sm=new Float32Array(n);quiet=0;fd=1;S=new Float32Array(nx);lift=new Float32Array(nx);Q=new Float32Array(nx);mat=new Uint8Array(n*4);src=new Uint8Array(n*4);col=new Uint8Array(nx*8);AH=new Float32Array(nx);AD=new Float32Array(nx);pit=Array.from({length:nx},Math.random);for(let i=0;i<n;i++)r[i]=.65+.7*Math.random();live=any=0}
// 哪儿有东西能烧：f(格子横, 格子竖) 给 0–3。已经烧过的格子不动
// 新草捆落在烧过、或正在烧的地方：它占的那几列整个从头算；底下还有火的，先烤着
function fresh(a,b,lim=0){for(let x=max(0,floor(a/D));x<=min(nx-1,floor(b/D));x++){if(S[x]<lim)continue;let hot=lift_(x);for(let y=0;y<ny&&!hot;y++)if(g[y*nx+x]>.3)hot=1;S[x]=0;for(let y=0;y<ny;y++){const i=y*nx+x;k[i]=0;m[i]=0;e[i]=0;g[i]=0;ash[i]=0;q[i]=hot&&y<8?.7:0}}}
function fuel(f){for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const i=y*nx+x;if(q[i]>=1)continue;const v=f(x,y);if(v!=k[i]){k[i]=v;m[i]=v?1:0;if(v)ash[i]=0;if(!v)q[i]=0}else if(v&&!m[i])m[i]=1}}
const lift_=x=>{for(let y=0;y<ny;y++)if(e[y*nx+x]>.05)return 1;return 0};
function ignite(x,y,R=6){let c=0;for(let j=max(0,floor((y-R)/D));j<=min(ny-1,(y+R)/D);j++)for(let i=max(0,floor((x-R)/D));i<=min(nx-1,(x+R)/D);i++){const n=j*nx+i;if(k[n]&&m[n]>.9&&wt[n]<.25&&(i*D-x)**2+(j*D-y)**2<R*R){q[n]=1;c++}}if(c){any=1;quiet=0;fd=1}return c}
function smoulder(x,v){const i=cl(round(x/D),0,nx-1);for(let j=0;j<3;j++)for(let a=-1;a<2;a++){const n=j*nx+cl(i+a,0,nx-1);if(k[n]&&q[n]<1&&wt[n]<.2)q[n]=max(q[n],v)}}
const NB=[[-1,0,1],[1,0,1],[0,-1,2.1],[0,1,.55],[-1,-1,1.1],[1,-1,1.1],[-1,1,.3],[1,1,.3],[-2,0,.45],[2,0,.45]];
function sub(d){live=0;age+=d;let hot=0;const v=K.speed/D*d;for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const i=y*nx+x,t=k[i];if(!t)continue;const P=KD[t];if(wt[i]>0)wt[i]=max(0,wt[i]-d*.045);if(sm[i]>0)sm[i]=max(0,sm[i]-d*.9);
  if(q[i]<1){let s=0;for(const[a,b,w]of NB){const X=x+a,Y=y+b;if(X<0||Y<0||X>=nx||Y>=ny)continue;const j=Y*nx+X;if(t>1&&k[j]>1&&g[j]>.25&&wt[j]<.2)s+=.3*g[j]*min(1,w);if(e[j]>.12)s+=w*min(1,e[j]*1.6)*(a?max(.12,1-K.wind*1.7*Math.sign(a)):1)}if(s)q[i]=min(1,q[i]+v*min(s,2.4)/P.hard*r[i]*max(0,1-wt[i]*2.6));else if(q[i]>.65&&t>1&&wt[i]<.15)q[i]=min(1,q[i]+d*.14*r[i]);/* 底下有火烤着的，焖一会儿自己着 */else q[i]=max(0,q[i]-d*.02);e[i]=0;continue}
  if(m[i]>0){const tau=P.tau*(t>1?K.last:1);m[i]=max(0,m[i]-d/tau*r[i]);const u=1-m[i];e[i]=min(1,u*tau/.35)*(t==3?(.35+.65*exp(-u*2.2))*min(1,m[i]*5):min(1,m[i]*2.4))*max(.15,1-wt[i]*1.5);g[i]=1;if(e[i]>.05)live++}else{e[i]=0;g[i]=max(0,g[i]-d/P.em*r[i]);if(g[i]>.03)hot=1;if(g[i]<=0)ash[i]=min(1,ash[i]+d/(t==3?22:12))}}
 gap(d);if(!live&&!hot){quiet+=d;if(quiet>K.keep)fd=max(0,fd-d/K.fade)}
 // 每一列塌多少；每一列烧多猛
 const s0=[],w=nx;for(let x=0;x<w;x++){let a=0,b=0,c=0;for(let y=0;y<ny;y++){const i=y*w+x;if(k[i]){a+=(1-m[i])*KD[k[i]].sag;b++;c+=e[i]*KD[k[i]].gas}}s0.push(b?a/b:0);Q[x]=c}
 for(let x=0;x<w;x++){let a=0,b=0;for(let z=-4;z<=4;z++){const X=x+z;if(X>=0&&X<w){a+=s0[X]*(5-abs(z));b+=5-abs(z)}}S[x]=max(S[x],a/b)}
 // 烧完的灰：薄草只剩白白一层；草捆塌下去的地方堆得厚，里头是黑炭
 for(let x=0;x<w;x++){let a=0,thick=0,left=0;for(let y=0;y<ny;y++){const i=y*w+x;if(!k[i])continue;const v=(1-m[i])*(1-g[i]*.8);if(k[i]==1)a=max(a,v);else{thick+=v;left+=1}}const h=a*3.1+17*(1-Math.exp(-thick*(left>12?.42:.6)/17));s0[x]=h;AD[x]+=(cl((thick-1.5)/9)-AD[x])*d*.8}
 for(let x=0;x<w;x++){let a=0,b=0;for(let z=-5;z<=5;z++){const X=x+z;if(X>=0&&X<w){a+=s0[X]*(6-abs(z));b+=6-abs(z)}}AH[x]+=(max(AH[x],a/b*(.72+.56*pit[x]))-AH[x])*min(1,d*1.6)}}
// 空地：没草的地方窄于 1 厘米（K.jump），火舌舔得过去；再宽就断了
function gap(d){const on=x=>{for(let y=0;y<5;y++)if(k[y*nx+x])return 1;return 0},N=floor(K.jump/D);for(let x=0;x<nx;x++){if(Q[x]<.12)continue;for(const s of[-1,1]){if(x+s<0||x+s>=nx||on(x+s))continue;let j=x+s,c=0;while(j>=0&&j<nx&&!on(j)&&c<=N){j+=s;c++}if(j<0||j>=nx||c>N||c<2)continue;const w=max(.15,1+K.wind*1.7*s);for(let y=0;y<3;y++){const i=y*nx+j;if(k[i]&&q[i]<1){q[i]=min(1,q[i]+d*.9*w*max(0,1-wt[i]*2.6));break}}}}}
// 水：雨 f(x) 给 0–1，积水 p(x) 给多深。浇在火上冒白汽，浇透就灭；草捆要浇久一点
function water(f,p,d){for(let x=0;x<nx;x++){const X=(x+.5)*D,I=f(X),dp=p(X);if(I<=.02&&dp<=1)continue;for(let y=0;y<ny;y++){const i=y*nx+x;if(!k[i])continue;const hot=q[i]>=1&&m[i]>0;if(dp>1&&y*D<dp+6&&k[i]==1)wt[i]=1.4;wt[i]=min(1.4,wt[i]+I*d*[0,4.5,1.6,.55][k[i]]);if(hot||g[i]>.08){sm[i]=max(sm[i],min(1.3,.35+I*1.2));if(I>0||dp>1)g[i]=max(0,g[i]-(I+.4)*d*.7)}if(hot&&wt[i]>.55){q[i]=0;e[i]=0;g[i]=min(g[i],.35)}else if(!hot&&q[i]<1)q[i]*=1-min(1,I*d*2)}}}
// 湿草：这一段点不着；火到了边上只冒白烟
function damp(a,b,v){for(let x=max(0,floor(a/D));x<=min(nx-1,floor(b/D));x++){let h=0;for(const s of[-4,-2,2,4])h=max(h,Q[cl(x+s,0,nx-1)]||0);for(let y=0;y<4;y++){const i=y*nx+x;wt[i]=max(wt[i],v);if(h>.1&&y<2&&k[i])sm[i]=max(sm[i],.7)}}}
const puff=(x,y,w,R=5)=>{for(let j=max(0,floor((y-R)/D));j<=min(ny-1,(y+R)/D);j++)for(let i=max(0,floor((x-R)/D));i<=min(nx-1,(x+R)/D);i++)sm[j*nx+i]=max(sm[j*nx+i],w)};
function step(d){if(!any)return;ac=min(.1,ac+d);while(ac>1/60){ac-=1/60;sub(1/60)}}
// 给画面端的三张小图
let thin=[];function pack(){src.fill(0);for(let x=0;x<nx;x++){let c=0;for(let y=0;y<ny;y++)if(e[y*nx+x]>.05)c++;thin[x]=c>28?28/c:1}for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const i=y*nx+x,o=i*4;if(!k[i]){mat[o]=mat[o+1]=mat[o+2]=mat[o+3]=0;if(sm[i]>0){src[o+2]=max(src[o+2],min(255,sm[i]*200));sm[i]=max(0,sm[i]-.015)}continue}const P=KD[k[i]];mat[o]=q[i]*255;mat[o+1]=(1-m[i])*255;mat[o+2]=g[i]*255;mat[o+3]=k[i]==1?255*(1-m[i]):ash[i]*255;
  const Y=min(ny-1,round(y*(1-S[x])));const O=(Y*nx+x)*4;src[O]=min(255,src[O]+e[i]*P.gas*(k[i]==1?120:k[i]==2?26:23)*thin[x]);src[O+1]=max(src[O+1],e[i]>.05?min(255,e[i]*255+40):0);/* 白烟：没烧透的才白。快着还没着时冒一口；火苗下去、里头还闷着红的时候冒得最久 */const wh=(q[i]>.12&&q[i]<1?q[i]*(k[i]==1?.35:.75):0)+(q[i]>=1&&g[i]>.04?(1-min(1,e[i]*3.5))*g[i]*(k[i]==1?.18:1):0)+sm[i];src[O+2]=max(src[O+2],min(255,wh*255));if(k[i]>1)src[O+3]=min(255,src[O+3]+e[i]*(k[i]==3?42:30)*thin[x])}
 for(let x=0;x<nx;x++){let a=0,b=0;for(let z=-7;z<=7;z++){const X=x+z;if(X>=0&&X<nx){const w=8-abs(z);a+=Q[X]*w;b+=w}}lift[x]+=(a/b-lift[x])*.12;col[x*4]=S[x]*255;col[x*4+1]=min(255,255*(1-exp(-lift[x]*2.4)));/* 这一列往上抽的劲 */col[x*4+2]=min(255,lift[x]*14);const o=(nx+x)*4;col[o]=min(255,AH[x]*K.ash*fd*12);col[o+1]=AD[x]*255}return{nx,ny,mat,src,col}}
// 火把地上的空气往自己这边吸：x 处的风，正数往右。离得越近吸得越紧，到火边就往上走
function draw(x){let s=0;for(let i=0;i<nx;i+=2){const c=Q[i];if(c<.05)continue;const dx=i*D-x,a=abs(dx);if(a<260)s+=Math.sign(dx)*c*min(1,a/14)/(1+a/38)}return cl(s*.011,-1.2,1.2)}
const heat=x=>{const i=round(x/D);let s=0;for(let a=-4;a<=4;a++){const j=i+a;if(j>=0&&j<nx)s+=Q[j]}return s/9};
return{get TOP(){return TOP},fresh,water,puff,damp,wet:x=>{const i=cl(round(x/D),0,nx-1);return wt?max(wt[i],wt[i+nx]):0},get hot(){let h=0;for(let i=0;i<g.length;i++)if(g[i]>.05)h++;return h},get fd(){return fd},K,D,KD,init,fuel,ignite,smoulder,step,pack,draw,heat,get live(){return live},get any(){return any},get nx(){return nx},get ny(){return ny},get S(){return S},off(){live=any=0;fd=1},ashAt:x=>AH?AH[cl(round(x/D),0,nx-1)]:0,burnt:x=>S?S[cl(round(x/D),0,nx-1)]:0,cell:(x,y)=>{const i=floor(y/D)*nx+floor(x/D);return{g:g[i],k:k[i],q:q[i],m:m[i],e:e[i]}},spots(f){for(let i=0;i<nx*ny;i++)if(e[i]>.1)f((i%nx+.5)*D,(floor(i/nx)+.5)*D*(1-S[i%nx]),e[i],k[i])},douse(x,R){let c=0;for(let i=0;i<nx*ny;i++)if(abs((i%nx)*D-x)<R&&q[i]>=1&&m[i]>0){if(e[i]>0)c++;q[i]=0;e[i]=0;wt[i]=max(wt[i],.75);g[i]*=.3;sm[i]=1}return c}}})();

const Flame=(()=>{
const VS=`#version 300 es
in vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0,1);}`,HD=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 u;out vec4 o;uniform vec2 W;uniform float dt,t;const float swell=34.;
#define tx(s,p) textureLod(s,p,0.)
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.28+ns(p*4.3+19.)*.17;}
`;
// W 是场地多大（单位），速度按单位/秒存
const FS={
adv:`uniform sampler2D V,A;uniform float sg;void main(){o=tx(A,u-sg*dt*tx(V,u).xy/W);}`,
// 来回各走一遍，把走糊的那点补回来，火舌的边才利落
mac:`uniform sampler2D V,A,F,B;void main(){vec2 c=u-dt*tx(V,u).xy/W;vec2 s=vec2(textureSize(A,0));vec2 q=(floor(c*s-.5)+.5)/s,d=1./s;vec4 a=tx(A,q),b=tx(A,q+vec2(d.x,0)),e=tx(A,q+vec2(0,d.y)),f=tx(A,q+d);vec4 v=tx(F,u)+vec4(.4)*(tx(A,u)-tx(B,u));o=clamp(v,min(min(a,b),min(e,f)),max(max(a,b),max(e,f)));if(c.x<0.||c.x>1.||c.y>1.)o=vec4(0);}`,
// x 热 y 黑烟 z 白烟 w 还没烧的气
react:`uniform sampler2D A,E,C;uniform float eh,gasK,sootK,whK;void main(){vec4 d=tx(A,u);vec2 P=u*W;if(P.y<eh){vec4 s=tx(E,vec2(u.x,P.y/eh));float n=fb(vec2(P.x*.085,P.y*.06-t*2.2)+vec2(0,t*.7)),n2=ns(vec2(P.x*.03+3.,t*1.9)),k=smoothstep(.36,.74,n*.8+n2*.32);d.w+=s.r*gasK*dt*k*44.;d.x=max(d.x,s.g*(.12+.62*k));d.z+=s.b*dt*whK*3.*(.25+k);d.y+=s.a*sootK*dt*(.15+k)*30.;}
 float b=d.w*(1.-exp(-dt*smoothstep(.03,.2,d.x)*(3.4+7.*min(d.x,1.))));d.w-=b;d.x+=b*1.75;d.y+=b*sootK*.02;
 float big=smoothstep(.04,.42,tx(C,vec2(u.x,.25)).b);d.x-=dt*(.75*d.x+d.x*d.x*(1.7+2.4*smoothstep(.0,.3,.3-d.w))+4.2*(1.-big)*max(0.,d.x-.13));/* 小火的火苗短，离开火堆的火团很快就灭 */d.w*=exp(-dt*.25);d.y*=exp(-dt*.22);d.z*=exp(-dt*.38);float e=smoothstep(1.,.86,u.y);d.yz*=mix(exp(-dt*3.),1.,e);o=clamp(d,vec4(0),vec4(2.2,4,3,4));}`,
force:`uniform sampler2D V,A,C;uniform float up,vort,wind;float cu(vec2 q){vec2 d=1./vec2(textureSize(V,0));return tx(V,q+vec2(d.x,0)).y-tx(V,q-vec2(d.x,0)).y-tx(V,q+vec2(0,d.y)).x+tx(V,q-vec2(0,d.y)).x;}
 void main(){vec2 d=1./vec2(textureSize(V,0)),v=tx(V,u).xy;vec4 a=tx(A,u);float c=cu(u);vec2 g=vec2(abs(cu(u+vec2(d.x,0)))-abs(cu(u-vec2(d.x,0))),abs(cu(u+vec2(0,d.y)))-abs(cu(u-vec2(0,d.y))));g/=length(g)+6.;v+=dt*vort*c*vec2(g.y,-g.x);v.y+=dt*up*(min(a.x,1.3)+.075*min(a.z,1.4)+.05*min(a.y,2.));
 float hot=smoothstep(.04,.35,a.x);vec2 Q=u*W;
 // 火里的乱流：大中小三层，跟着往上走；没有它，火就成了一个个蘑菇
 vec2 n1=vec2(ns(Q*.032+vec2(0,-t*2.3)),ns(Q*.032+vec2(31,-t*2.3)))-.5,n2=vec2(ns(Q*.085+vec2(5,-t*7.)),ns(Q*.085+vec2(47,-t*7.)))-.5,n3=vec2(ns(Q*.19+vec2(9,-t*17.)),ns(Q*.19+vec2(77,-t*17.)))-.5;v+=dt*hot*(900.*n1+1500.*n2+1500.*n3)*vec2(1.,.7);
 if(v.y<0.)v.y*=exp(-dt*5.);v.y*=exp(-dt*1.1);v.x*=exp(-dt*.9);
 // 一直在烧的地方，头顶早有一股气稳稳往上抽，火舌是被它拉长的
 vec4 cl=tx(C,vec2(u.x,.25));float tall=26.+cl.b*255./14.*7.,ug=(105.+58.*sqrt(cl.b*18.))*(.6+.8*ns(vec2(Q.x*.06,t*1.7)))*smoothstep(0.,14.,Q.y+5.)*exp(-max(0.,Q.y-tall)/90.);v.y+=(max(v.y,ug)-v.y)*min(1.,dt*13.)*cl.g;v.x+=(wind*smoothstep(0.,60.,u.y*W.y+12.)-v.x)*dt*(.55+min(2.2,abs(wind)*.018));v*=exp(-dt*.35);float l=length(v);if(l>520.)v*=520./l;o=vec4(v,0,1);}`,
div:`uniform sampler2D V,A;void main(){vec2 d=1./vec2(textureSize(V,0));float l=tx(V,u-vec2(d.x,0)).x,r=tx(V,u+vec2(d.x,0)).x,b=tx(V,u-vec2(0,d.y)).y,c=tx(V,u+vec2(0,d.y)).y;if(u.y<d.y)b=-tx(V,u).y;vec4 a=tx(A,u);o=vec4(.5*(r-l+c-b)-swell*min(a.w,1.)*min(a.x,1.2),0,0,1);}`,
jac:`uniform sampler2D P,Dv;void main(){vec2 d=1./vec2(textureSize(P,0));float l=u.x<d.x?0.:tx(P,u-vec2(d.x,0)).x,r=u.x>1.-d.x?0.:tx(P,u+vec2(d.x,0)).x,b=tx(P,u-vec2(0,d.y)).x,c=u.y>1.-d.y?0.:tx(P,u+vec2(0,d.y)).x;o=vec4((l+r+b+c-tx(Dv,u).x)*.25,0,0,1);}`,
grad:`uniform sampler2D P,V,C;void main(){vec2 d=1./vec2(textureSize(P,0));float l=tx(P,u-vec2(d.x,0)).x,r=tx(P,u+vec2(d.x,0)).x,b=tx(P,u-vec2(0,d.y)).x,c=tx(P,u+vec2(0,d.y)).x;vec2 v=mix(tx(V,u).xy,.25*(tx(V,u+vec2(d.x,0)).xy+tx(V,u-vec2(d.x,0)).xy+tx(V,u+vec2(0,d.y)).xy+tx(V,u-vec2(0,d.y)).xy),.16)-.5*vec2((r-l)*.38,(c-b)*.5)*(1.-.72*tx(C,vec2(u.x,.25)).g*exp(-u.y*W.y/110.));/* 真的火前后也有空气补进来，横着吸的劲要小一点 */if(u.y<d.y)v.y=max(0.,v.y);o=vec4(v,0,1);}`,
show:`uniform sampler2D A,Sc,M,C;uniform vec4 vw;uniform float eh,red,shim,smk,bright,pale;
 vec4 scene(vec2 P){float s=tx(C,vec2(P.x/W.x,.25)).r;P.y=P.y>0.?P.y/(1.-s):P.y;vec2 q=(P-vw.xy)/vw.zw;if(q.y>1.||q.x<0.||q.x>1.)return vec4(0);vec4 c=tx(Sc,q);if(c.a<.004)return vec4(0);vec3 k=c.rgb/c.a;
  vec2 w=(vec2(ns(P*.55),ns(P*.55+40.))-.5)*5.;vec4 m=P.y<eh?tx(M,vec2((P.x+w.x)/W.x,max(P.y+w.y,1.)/eh)):vec4(0);float n=fb(P*.35),lum=dot(k,vec3(.3,.6,.1));
  k=mix(k,k*vec3(.62,.42,.24),smoothstep(.25,.95,m.r));float ch=smoothstep(.0,.34,m.g*1.25-n*.32+.06*step(.01,m.g));k=mix(k,vec3(.062,.054,.05)+lum*lum*vec3(.13,.12,.115),ch);k=mix(k,vec3(.36,.35,.34)*(.55+.7*n),min(m.a,.45)*.55*ch);
  // 余烬：黑的缝里透红，一明一暗
  float v=smoothstep(.42,.75,ns(P*.42+vec2(t*.05,-t*.09))*.6+ns(P*1.1)*.4+.12*sin(t*2.3+P.x*.09));k+=vec3(1.25,.27,.03)*m.b*ch*v*1.1;
  // 着火的那条边
  float ed=m.g*(1.-m.g)*4.;k+=vec3(1.3,.42,.06)*ed*m.b*(.25+.6*n)*.55;
  float al=c.a;if(m.a>.02)al*=1.-smoothstep(n-.12,n+.12,m.a*.78-.06);return vec4(k,al);}
 // 灰：凹凸不平的薄薄一层，像积水干了留下的土
 vec4 ashes(vec2 P){vec4 A=tx(C,vec2(P.x/W.x,.75));float h0=A.r*255./12.;if(h0<.12)return vec4(0);float X=P.x,big=ns(vec2(X*.075,3.)),mid=ns(vec2(X*.24,9.)),fin=ns(vec2(X*.8,17.)),h=h0*(.42+.62*big+.42*mid)+(.9*fin-.35)*min(1.,h0*.5);
  float a=smoothstep(h+.45,h-.45,P.y)*smoothstep(.1,.7,h);if(a<.01)return vec4(0);float dep=(h-P.y)/max(h,1.),g=fb(P*.5),gr=ns(P*2.1);
  vec3 w=mix(vec3(.74,.725,.705),vec3(.97,.96,.945),g*.75+.42*(1.-dep));w*=.9+.16*gr;w=mix(w,vec3(.22,.20,.19),smoothstep(.74,.86,ns(P*vec2(.62,.9)+31.))*.7);
  float dk=clamp(A.g*(.35+1.15*dep)*(.55+1.*ns(P*vec2(.16,.3)+5.))+.32*(1.-smoothstep(.0,.8,P.y/max(h,1.)))*.6,0.,1.);dk=smoothstep(.12,.72,dk);vec3 k=vec3(.075,.068,.064)*(.6+1.1*gr)+vec3(.05)*g;return vec4(mix(w,k,dk),a);}
 vec3 ramp(float x){vec3 c=mix(vec3(.28,.012,.004),vec3(.86,.085,.012),smoothstep(.12,.42,x));c=mix(c,vec3(1.2,.225,.022),smoothstep(.36,.78,x));c=mix(c,vec3(1.34,.6,.12),smoothstep(.72,1.25,x)*(1.-.72*red));return mix(c,vec3(1.4,1.05,.52),smoothstep(1.15,1.9,x)*(1.-.88*red));}
 void main(){vec2 P=vw.xy+u*vw.zw,q=P/W;if(P.y<0.){o=vec4(0);return;}vec2 d=1.6/W;
  // 热空气把后面的东西折弯
  vec2 G=vec2(tx(A,q+vec2(d.x,0)).x-tx(A,q-vec2(d.x,0)).x,tx(A,q+vec2(0,d.y)).x-tx(A,q-vec2(0,d.y)).x),G2=vec2(textureLod(A,q+vec2(d.x*3.,0),2.).x-textureLod(A,q-vec2(d.x*3.,0),2.).x,textureLod(A,q+vec2(0,d.y*3.),2.).x-textureLod(A,q-vec2(0,d.y*3.),2.).x);float air=textureLod(A,q,2.).x;vec2 rip=(vec2(ns(P*.13+vec2(0,-t*5.)),ns(P*.13+vec2(9,-t*5.)))-.5)*min(air*3.,.6);
  vec2 of=clamp((G*1.1+G2*2.6)+rip*1.9,-2.2,2.2)*shim;vec4 s=scene(P+of);float fr=smoothstep(2.,46.,P.y);vec2 wp=(vec2(ns(P*.10+vec2(0,-t*8.)),ns(P*.10+vec2(23,-t*8.)))-.5)*vec2(7.,9.)*fr+(vec2(ns(P*.27+vec2(3,-t*19.)),ns(P*.27+vec2(51,-t*19.)))-.5)*2.*fr;vec4 a=tx(A,q),a1=tx(A,q+wp/W);a.x=mix(a.x,a1.x,smoothstep(.02,.12,max(a.x,a1.x)));
  float gl=textureLod(A,q,4.).x*.5+textureLod(A,q,5.).x*.5,gl2=textureLod(A,q-vec2(0,10./W.y),6.).x;vec3 warm=vec3(1.25,.40,.09);
  vec3 c=s.rgb*(1.+warm*gl*1.5);float al=s.a;c*=al;vec4 as=ashes(P);as.rgb*=1.+warm*gl*.8;c=mix(c,as.rgb,as.a);al=al+(1.-al)*as.a;
  // 空的地方扭不了桌面，只留很淡的一明一暗
  float sc=dot(G*1.2+G2,vec2(.75,.5))*smoothstep(.0,.05,air)*(1.-smoothstep(.18,.45,a.x))*(1.-al)*shim;sc=clamp(sc,-.11,.11);c+=max(sc,0.)*vec3(.95,.92,.88)*.4;al+=(1.-al)*abs(sc)*.4;
  // 白烟、黑烟
  float wz=a.z*(1.-.8*smoothstep(.16,.5,a.x)),wg=textureLod(A,q+vec2(-2.,5.)/W,1.).z,wa=(1.-exp(-wz*.95))*.74,wl=clamp(.55+(wz-wg)*.9,0.,1.);c=mix(c,mix(vec3(.50,.505,.52),vec3(.86,.86,.865),wl)+warm*gl*.45,wa);al=al+(1.-al)*wa;
  float so=a.y*smk*(1.-.82*smoothstep(.16,.55,a.x)),sg=textureLod(A,q+vec2(-2.,5.)/W,1.).y*smk,sa=1.-exp(-so*1.6),lit=clamp(.4+(so-sg)*1.,0.,1.);vec3 sm=mix(vec3(.012,.011,.011),vec3(.085,.074,.07),lit)+warm*(gl*.20+gl2*.16)*(.35+.65*lit);sa=min(sa,.94);c=c*(1.-sa)+sm*sa;al=al*(1.-sa)+sa;
  // 火：薄的地方透，厚的地方亮
  vec2 wq=vec2(textureLod(A,q+vec2(5./W.x,0),1.).x-textureLod(A,q-vec2(5./W.x,0),1.).x,0);float str=fb(vec2(P.x*.15+wq.x*2.5,P.y*.034-t*3.3)),x=a.x*(.5+1.02*str),f=max(0.,x-.15),fa=1.-exp(-pow(f,1.2)*3.1);vec3 rc=ramp(x*bright);rc=mix(rc,vec3(1.2,.80,.46)*(.42+.8*dot(rc,vec3(.5,.4,.1))),pale*.75);fa*=1.-.42*pale;vec3 E=rc*1.65*fa*exp(-so*.14);float cov=fa*.76;c=c*(1.-cov)+E;al=al*(1.-cov)+min(1.,cov+.28*fa);
  vec3 ha=warm*(gl*.055+gl2*.05);c+=ha*(1.-fa);al=max(al,min(1.,max(c.r,max(c.g,c.b))*.0+al+(1.-al)*max(ha.r,0.)));
  c=1.-exp(-c*1.18);c=mix(c,c*c*(3.-2.*c),.18);al=clamp(al,0.,1.);o=vec4(min(c,vec3(al)),al);}`};
let gl=null,PR={},V,A,Pp,T0,Dv,W=0,H=0,TX={},quad=0;const K={up:1700,vort:5,gas:.75,soot:.3,red:0,shim:.3,smoke:1,white:1,pale:.5,bright:.6,/* 用户 2026-12-31 定的 */cell:4.4,dye:1.5};
const sh=(ty,s)=>{const x=gl.createShader(ty);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x)+s.slice(0,80));return x};
function tex(w,h,f,l=1,mip=0){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const F={4:[gl.RGBA16F,gl.RGBA],2:[gl.RG16F,gl.RG],1:[gl.R16F,gl.RED]}[f],L=mip?Math.min(7,Math.floor(Math.log2(Math.max(w,h)))+1):1;gl.texStorage2D(gl.TEXTURE_2D,L,F[0],w,h);const p=(a,b)=>gl.texParameteri(gl.TEXTURE_2D,a,b);p(gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:l?gl.LINEAR:gl.NEAREST);p(gl.TEXTURE_MAG_FILTER,l?gl.LINEAR:gl.NEAREST);p(gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);p(gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const b=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);return{t,b,w,h}}
const kill=o=>{if(o)for(const x of[].concat(o)){gl.deleteTexture(x.t);gl.deleteFramebuffer(x.b)}};
function start(cv){gl=cv.getContext('webgl2',{premultipliedAlpha:true,alpha:true,antialias:false,preserveDrawingBuffer:false});if(!gl||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'))){gl=null;return false}const v=sh(gl.VERTEX_SHADER,VS);for(const k in FS){const p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,sh(gl.FRAGMENT_SHADER,HD+FS[k]));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)-1;i>=0;i--){const a=gl.getActiveUniform(p,i);u[a.name]=[gl.getUniformLocation(p,a.name),a.type]}PR[k]={p,u}}quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);return true}
function size(w,h){if(!gl||w==W&&h==H)return;W=w;H=h;kill(V);kill(A);kill(Pp);kill(T0);kill(Dv);const a=Math.ceil(w/K.cell),b=Math.ceil(h/K.cell),c=Math.ceil(w/K.dye),d=Math.ceil(h/K.dye);V=[tex(a,b,2),tex(a,b,2)];Pp=[tex(a,b,1),tex(a,b,1)];Dv=tex(a,b,1);A=[tex(c,d,4,1,1),tex(c,d,4,1,1)];T0=[tex(c,d,4),tex(c,d,4)]}
function run(k,to,U){const P=PR[k];gl.useProgram(P.p);let n=0;for(const i in P.u){const[l,ty]=P.u[i],v=i=='W'?[W,H]:U[i];if(ty==gl.SAMPLER_2D){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,v.t);gl.uniform1i(l,n++)}else if(ty==gl.FLOAT)gl.uniform1f(l,v);else if(ty==gl.FLOAT_VEC2)gl.uniform2f(l,...v);else gl.uniform4f(l,...v)}gl.bindFramebuffer(gl.FRAMEBUFFER,to?to.b:null);gl.viewport(0,0,to?to.w:gl.canvas.width,to?to.h:gl.canvas.height);gl.drawArrays(gl.TRIANGLES,0,3)}
const up=(k,w,h,d,flip)=>{let o=TX[k];if(!o){o=TX[k]={t:gl.createTexture()};gl.bindTexture(gl.TEXTURE_2D,o.t);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b)}gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,o.t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,!!flip);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!flip);if(d instanceof Uint8Array)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,d);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,d);return o};
const sw=a=>{const x=a[0];a[0]=a[1];a[1]=x};
function step(dt,t,B,wind=0){if(!gl)return;gl.disable(gl.BLEND);const eh=B.ny*Burn.D,cu={dt:dt,t:t%600},E=up('src',B.nx,B.ny,B.src),Co=up('col',B.nx,2,B.col);
 run('adv',V[1],{...cu,V:V[0],A:V[0],sg:1});sw(V);run('force',V[1],{...cu,V:V[0],A:A[0],C:Co,up:K.up,vort:K.vort,wind});sw(V);
 run('div',Dv,{...cu,V:V[0],A:A[0]});for(let i=0;i<34;i++){run('jac',Pp[1],{...cu,P:Pp[0],Dv});sw(Pp)}run('grad',V[1],{...cu,P:Pp[0],V:V[0],C:Co});sw(V);
 run('adv',T0[0],{...cu,V:V[0],A:A[0],sg:1});run('adv',T0[1],{...cu,V:V[0],A:T0[0],sg:-1});run('mac',A[1],{...cu,V:V[0],A:A[0],F:T0[0],B:T0[1]});sw(A);run('react',A[1],{...cu,A:A[0],E,C:Co,eh,gasK:K.gas,sootK:K.soot,whK:K.white});sw(A);}
function show(t,B,scene,view){if(!gl)return;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,A[0].t);gl.generateMipmap(gl.TEXTURE_2D);const M=up('mat',B.nx,B.ny,B.mat),C=up('col',B.nx,2,B.col),Sc=up('sc',0,0,scene,1);run('show',null,{dt:0,t:t%600,A:A[0],Sc,M,C,vw:view,eh:B.ny*Burn.D,red:K.red,shim:K.shim,smk:K.smoke,pale:K.pale,bright:K.bright})}
function clear(){if(gl)for(const x of[...V,...A,...Pp]){gl.bindFramebuffer(gl.FRAMEBUFFER,x.b);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}}
const reset=()=>{gl=null;PR={};TX={};V=A=Pp=T0=Dv=undefined;W=H=0};
return{K,reset,start,size,step,show,clear,get ok(){return !!gl}}})();
