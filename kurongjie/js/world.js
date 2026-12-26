'use strict';
// 第一章地图：每局按种子重新排布区域、路线与奖励
const World=(()=>{
const X0=-112,Z0=-48,GW=225,GH=417,X1=X0+GW-1,Z1=Z0+GH-1; // 1 米一格
let W=null;
// 每个地带一套光和草色：g0/g1 青草根与尖，d0/d1 枯草根与尖
const PALS={
 mist:{fog:lin(0x7f949c),glow:lin(0xe9f0f1),sky:lin(0x9fb4c0),amb:lin(0x778a92),gnd:lin(0x333b2e),sun:[2.25,2.35,2.30],rim:[.62,.84,1.05],dens:.0170,ray:[.40,.46,.50],tint:[1,1,1.02],sat:1.08,tree:.95,g0:[.010,.024,.009],g1:[.092,.165,.048],d0:[.026,.021,.011],d1:[.205,.170,.085],mud:[.95,.98,1.0],wet:1},
 dead:{fog:lin(0x667d78),glow:lin(0xc9dccb),sky:lin(0x80968f),amb:lin(0x6a807a),gnd:lin(0x2f362a),sun:[1.95,2.15,1.90],rim:[.60,.95,.82],dens:.0205,ray:[.30,.40,.35],tint:[1,1,1],sat:.98,tree:.6,g0:[.012,.022,.009],g1:[.110,.165,.050],d0:[.028,.023,.013],d1:[.245,.200,.105],mud:[.92,.95,.90],wet:.75},
 altar:{fog:lin(0x7b8b86),glow:lin(0xf4e8c6),sky:lin(0x9aa89c),amb:lin(0x7b8882),gnd:lin(0x363627),sun:[2.6,2.35,1.85],rim:[.85,.90,.80],dens:.0170,ray:[.48,.46,.36],tint:[1.01,1,.98],sat:1.08,tree:.7,g0:[.012,.024,.008],g1:[.125,.205,.044],d0:[.030,.023,.011],d1:[.270,.205,.085],mud:[1.02,.98,.92],wet:.85},
 moon:{fog:lin(0x4e6580),glow:lin(0xbcd6f2),sky:lin(0x5f7ea2),amb:lin(0x5f7898),gnd:lin(0x26323c),sun:[1.65,2.10,2.85],rim:[.55,.85,1.35],dens:.0165,ray:[.30,.42,.60],tint:[.98,1,1.05],sat:1.02,tree:.85,g0:[.008,.022,.014],g1:[.070,.150,.080],d0:[.022,.022,.016],d1:[.160,.170,.120],mud:[.88,.96,1.06],wet:1},
 gold:{fog:lin(0x8a7650),glow:lin(0xecc680),sky:lin(0x9c8a60),amb:lin(0x9a927a),gnd:lin(0x3d3524),sun:[3.0,2.3,1.30],rim:[1,.84,.50],dens:.0088,ray:[.42,.33,.17],tint:[1.02,1,.95],sat:1.02,tree:1,g0:[.016,.024,.007],g1:[.170,.205,.036],d0:[.034,.024,.010],d1:[.330,.225,.070],mud:[1.05,.95,.82],wet:.7},
 doom:{fog:lin(0x5e4640),glow:lin(0xf09a5c),sky:lin(0x6a5048),amb:lin(0x7d6c6e),gnd:lin(0x3a2820),sun:[2.9,1.55,.90],rim:[1,.55,.30],dens:.0110,ray:[.45,.27,.15],tint:[1.03,.98,.95],sat:1.05,tree:1,g0:[.016,.018,.008],g1:[.170,.150,.036],d0:[.034,.020,.010],d1:[.330,.170,.060],mud:[1.05,.90,.82],wet:.7}};
const LCOLD=V.norm([.22,.42,.88]),LGOLD=V.norm([.24,.43,1]);
function vnoise(R){const N=256,g=new Float32Array(N*N);for(let i=0;i<g.length;i++)g[i]=R();return(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const o=(j&255)*N,q=(j+1&255)*N,k=i&255,l=i+1&255,p=g[o+k],r=g[o+l],s=g[q+k],t=g[q+l];return p+(r-p)*a+(s-p)*b+(p-r-s+t)*a*b}}
const cache={};const base=(k,f)=>cache[k]||(cache[k]=f());
const NMS=[['枯木林','听雨竹坞','断碑坪','藤影沟','萤火洼','落枫台','古老祭坛','鹿鸣涧','锈剑冢','雾隐坡','朽骨林','山中歇脚处','青藤潭'],['寒鸦林','霜竹坳','沉月坪','鬼藤谷','流萤泽','断弦台','拜月祭坛','哭鹿涧','葬剑坡','照骨崖','空心林','月下歇脚处','守山门'],['黄叶林','枯荣道','残灯坪','老根沟','金鳞洼','归雁台','最后的祭坛','无声涧','千剑冢','逆光坡','叶落处','门前歇脚处','千年树妖']];
// 每重六关：小战 → 三岔 → 祭坛大战 → 三岔 → 歇脚 → 首领
function plan(R,act){const N=NMS[act],nm=R.shuf(N.slice(1,6)),nm2=R.shuf(N.slice(7,11)),
 rows=[[{type:'start',name:act?'第'+'一二三'[act]+'重入口':'秘境入口'}],[{type:'fight',name:N[0]}],
  R.shuf([{type:'fight'},{type:'nest'},{type:act||R()<.4?'elite':'event'}]).map((n,i)=>({...n,name:nm[i]})),
  [{type:'fight',name:N[6],altar:1}],
  R.shuf([{type:'elite'},{type:'event'},{type:'chest'}]).map((n,i)=>({...n,name:nm2[i]})),
  [{type:'shop',name:N[11]}],[{type:'boss',name:N[12]}]];
 const zs=[0,50,102,162,214,262,318],ns=[];
 rows.forEach((r,ri)=>r.forEach((n,i)=>{const c=r.length;n.row=ri;n.s=act*6+ri;n.x=c>1?(i-(c-1)/2)*(50+R.r(-3,3))+R.r(-3,3):ri&&ri<6?R.r(-13,13):0;n.z=zs[ri]+(c>1?R.r(-5,5)-(i===1?-4:4):0);n.r={start:9,fight:15,nest:16,elite:15.5,chest:14,event:10,shop:11,boss:27}[n.type];if(n.altar)n.r=17;n.id=ns.length;n.to=[];n.done=n.type==='start'||n.type==='shop';ns.push(n)}));
 for(const a of ns)for(const b of ns)if(b.row===a.row+1)a.to.push(b.id);
 return ns}
function build(seed,act=0){
 if(W)destroy();const R=RNG(seed),nz=vnoise(R),nodes=plan(R,act);
 const zr=x=>132+5*S(x*.045+seed%7)+2*S(x*.11),HB=z=>.03*z;
 // 路
 const paths=[];for(const a of nodes)for(const i of a.to){const b=nodes[i],P=[];if(a.row===2){const zc=zr(a.x)+15;P.push([a.x,a.z],[a.x,zr(a.x)-11],[a.x,zc]);for(let k=1;k<=7;k++){const t=k/7,u=1-t,m=(zc+b.z)/2;P.push([u*u*u*a.x+3*u*u*t*a.x+3*u*t*t*b.x+t*t*t*b.x,u*u*u*zc+3*u*u*t*m+3*u*t*t*m+t*t*t*b.z])}}
  else{const m=(a.z+b.z)/2,w=R.r(-7,7);for(let k=0;k<=9;k++){const t=k/9,u=1-t;P.push([u*u*u*a.x+3*u*u*t*(a.x+w)+3*u*t*t*(b.x-w)+t*t*t*b.x,u*u*u*a.z+3*u*u*t*m+3*u*t*t*m+t*t*t*b.z])}}paths.push({a:a.id,b:b.id,P})}
 const bridges=nodes.filter(n=>n.row===2).map(n=>({x:n.x,z:zr(n.x),L:21}));
 const PW=3.1,seg=[];for(const p of paths)for(let i=0;i<p.P.length-1;i++){const[ax,az]=p.P[i],bx=p.P[i+1][0]-ax,bz=p.P[i+1][1]-az;seg.push([ax,az,bx,bz,1/(bx*bx+bz*bz),ax+bx/2,az+bz/2,Math.hypot(bx,bz)/2])}
 // 一次算好四张格网：到路边的距离、高度、草密度、枯黄
 const N=GW*GH,sd=new Float32Array(N),hg=new Float32Array(N),dn=new Float32Array(N),dr=new Float32Array(N);
 for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=X0+i,z=Z0+j;let d=40;for(const n of nodes){const a=x-n.x,b=z-n.z;if(a*a+b*b<(n.r+d)**2||d>=0){const q=Math.sqrt(a*a+b*b)-n.r;if(q<d)d=q}}for(const s of seg){const a=x-s[5],b=z-s[6],m=s[7]+PW+d;if(a*a+b*b>m*m)continue;const u=x-s[0],v=z-s[1],t=clamp((u*s[2]+v*s[3])*s[4],0,1),q=Math.hypot(u-s[2]*t,v-s[3]*t)-PW;if(q<d)d=q}sd[j*GW+i]=d}
 const samp=(g,x,z)=>{const u=clamp(x-X0,0,GW-1.001),v=clamp(z-Z0,0,GH-1.001),i=u|0,j=v|0,a=u-i,b=v-j,o=j*GW+i,p=g[o],q=g[o+1],r=g[o+GW],s=g[o+GW+1];return p+(q-p)*a+(r-p)*b+(p-q-r+s)*a*b};
 const sdf=(x,z)=>samp(sd,x,z);
 for(const n of nodes)n.h=HB(n.z)+nz(n.x*.03+9,n.z*.03)*1.2;
 const land=(x,z)=>{const s=sdf(x,z);let h=HB(z)+nz(x*.03+9,z*.03)*1.2+(nz(x*.17,z*.17)-.5)*.5;let w=0,hh=0,m=0;for(const n of nodes){const a=x-n.x,b=z-n.z,q=n.r+7;if(a*a+b*b>q*q)continue;const k=1-smooth(n.r-1,n.r+7,Math.sqrt(a*a+b*b));if(k>0){w+=k;hh+=n.h*k;m=Math.max(m,k)}}if(w>0)h=lerp(h,hh/w,m);
  // 路面略凹，两侧先起草坎，再抬成山坡
  h+=-.10*smooth(-.4,-2.4,s)*(1-m)+.16*smooth(-.6,1.4,s)*(nz(x*.5,z*.5)*.8+.4);h+=smooth(1,20,s)*(2.2+7*nz(x*.045+40,z*.045))+smooth(18,40,s)*6*nz(x*.03,z*.03+80);return h};
 const ry=HB(132)-1.0;for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=X0+i,z=Z0+j,d=Math.abs(z-zr(x));let h=land(x,z);if(d<14)h=lerp(ry-1.7,h,smooth(3.8,11,d));hg[j*GW+i]=h}
 const ground=(x,z)=>samp(hg,x,z);
 const bridgeAt=(x,z)=>{for(const b of bridges)if(Math.abs(x-b.x)<2.9&&Math.abs(z-b.z)<b.L/2+.3)return b;return null};
 for(const b of bridges){const p=land(b.x,b.z-b.L/2),q=land(b.x,b.z+b.L/2);b.y=(p+q)/2-.1;b.s=(q-p)/b.L}
 const height=(x,z)=>{const b=bridgeAt(x,z);if(b){const q=z-b.z;return Math.max(ground(x,z),b.y+b.s*q+1.5*(1-(q/(b.L/2))**2)+.08)}return ground(x,z)};
 const zone=z=>z<26?0:z<76?1:z<142?0:z<238?2:z<285?2:3;
 // 草密度：路心露泥，路边起草，场地里东一片西一片，外面全是深草
 for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const o=j*GW+i,x=X0+i,z=Z0+j,s=sd[o];let d=smooth(-2.5,.9,s)*1.02,a=0,q=9;for(const n of nodes){const k=Math.hypot(x-n.x,z-n.z)/n.r;if(k<1&&k<q){q=k;a=n}}
  if(a){const fight=a.type!=='start'&&a.type!=='shop'&&a.type!=='event';d=Math.max(d*.9*smooth(.80,1.02,q),(a.type==='start'?.86:fight?.60:.58)+.30*smooth(.45,.92,q)+(nz(x*.19+3,z*.19)-.5)*(a.type==='start'?.34:.60));if(a.type==='boss')d=Math.min(d,.60+.4*smooth(.80,1,q))}
  else if(s<-.2)d=Math.max(d,(nz(x*.24+8,z*.24)-.62)*1.2);
  const w=Math.abs(z-zr(x));d*=smooth(3.9,6.2,w);const sl=Math.hypot(hg[Math.min(N-1,o+1)]-hg[o],hg[Math.min(N-1,o+GW)]-hg[o]);d*=1-smooth(1.1,1.7,sl);dn[o]=d;
  const zz=z+(nz(x*.06,z*.06)-.5)*22;dr[o]=clamp(lerp(.10,.60,smooth(22,32,zz)*(1-smooth(68,84,zz)))+smooth(150,175,zz)*.16+smooth(272,296,zz)*.26+(nz(x*.09+50,z*.09)-.5)*.34+smooth(8,5,w)*.25,0,1)}
 // 单件物品
 const props=[],solids=[];
 const put=(key,mk,x,z,ry2=0,s=1,o={})=>{const m=base('b_'+key,()=>G.mesh(mk())),y=o.y??height(x,z),e={key,mesh:m,bones:M.trs(x,y+(o.dy||0),z,o.rx||0,ry2,o.rz||0,s),x,y,z,R:o.R||6*s,rim:.10,wave:.12,em:o.em,fade:1,moss:o.moss??1};props.push(e);if(o.solid){solids.push([x,z,o.solid]);carve(x,z,o.solid*1.0)}return e};
 const carve=(x,z,r,k=0)=>{for(let j=Math.max(0,z-Z0-r-2|0);j<=Math.min(GH-1,z-Z0+r+2);j++)for(let i=Math.max(0,x-X0-r-2|0);i<=Math.min(GW-1,x-X0+r+2);i++){const q=Math.hypot(X0+i-x,Z0+j-z);dn[j*GW+i]*=lerp(k,1,smooth(r*.75,r*1.05+.6,q))}};
 put('gate',Bd.gate,0,13,0,1.1,{R:9});solids.push([3.7,13,.9],[-3.7,13,.9]);
 for(const b of bridges){put('br',()=>Bd.bridge(21),b.x,b.z,0,1,{y:b.y,rx:-Math.atan(b.s),R:13,moss:.3});carve(b.x,b.z-9.5,2.6,.1);carve(b.x,b.z+9.5,2.6,.1)}
 for(const s of[-1,1]){put('lan',Bd.lantern,s*5.6,8,0,1,{solid:.6});put('fence',Bd.fence,s*7,3,PI/2+.2*s,1,{R:3});put('fence',Bd.fence,s*6.6,-3,PI/2-.2*s,1,{R:3})}
 for(const n of nodes){
  if(n.altar){n.prop=put('altar',Bd.altar,n.x,n.z,0,1,{em:3});carve(n.x,n.z,5.3);for(let i=0;i<8;i++){const a=(i+.5)*PI/4,h=[6,2.2,6,3.4][i%4];put('pil'+h,()=>Bd.pillar(h),n.x+S(a)*12.6,n.z+C(a)*12.6,a,1,{solid:.85,R:8})}for(const s of[-1,1])put('lan',Bd.lantern,n.x+s*8,n.z-9,0,1.1,{solid:.6})}
  if(n.type==='fight'&&!n.altar||n.type==='elite'||n.type==='nest')for(let i=0;i<3;i++){const a=R()*6.28,r=n.r*.72;if(Math.abs(S(a))<.45)continue;R()<.5?put('log',Bd.log,n.x+S(a)*r,n.z+C(a)*r,R()*6,.9,{solid:1.3}):put('pil2.2',()=>Bd.pillar(2.2),n.x+S(a)*r,n.z+C(a)*r,a,.9,{solid:.8})}
  if(n.type==='event'){n.ev=R.i(6);const v=[0,1,2,3,0,2][n.ev];n.prop=put('ev'+v,[Bd.swords,Bd.well,Bd.stele,Bd.shrine][v],n.x,n.z+1,PI,1.15,{solid:[2,2.4,1.2,1.6][v],R:6})}
  if(n.type==='shop'){put('lan',Bd.lantern,n.x+6,n.z+2,0,1,{solid:.6});put('lan',Bd.lantern,n.x-6,n.z+2,0,1,{solid:.6});put('ev1',Bd.well,n.x+5.5,n.z-4,0,1,{solid:2.3,em:3});n.well=[n.x+5.5,n.z-4]}
  if(n.type==='boss')for(let i=0;i<10;i++){const a=i/10*6.283+.314;if(C(a)<-.8)continue;put('pil'+(i%2?6:3.4),()=>Bd.pillar(i%2?6:3.4),n.x+S(a)*24.5,n.z+C(a)*24.5,a,1.25,{solid:1.1,R:9})}
 }
 // 路上石板，半埋在泥里，左右错开；坡边偶尔有一段老篱笆
 for(const p of paths){let acc=.6,k=0;for(let i=0;i<p.P.length-1;i++){const[a,b]=[p.P[i],p.P[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);for(;acc<L;acc+=1.12,k++){const t=acc/L,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t);let ins=0;for(const n of nodes)if(Math.hypot(x-n.x,z-n.z)<n.r-3)ins=1;if(ins||bridgeAt(x,z)||Math.abs(z-zr(x))<9||nz(x*.2,z*.2)<.34)continue;const v=R.i(3),o=(R()-.5)*.5,e=.6,sx=Math.atan2(height(x+S(yaw)*e,z+C(yaw)*e)-height(x-S(yaw)*e,z-C(yaw)*e),2*e);put('slab'+v,()=>Bd.slab(v),x+o*C(yaw),z-o*S(yaw),yaw+(R()-.5)*.24,R.r(.88,1.08),{R:2,dy:-.03,rx:-sx,moss:.38});
    if(k%6===3&&R()<.5){const sd2=R()<.5?-1:1,fx=x+C(yaw)*sd2*4.3,fz=z-S(yaw)*sd2*4.3;if(sdf(fx,fz)>.4)put('fence',Bd.fence,fx,fz,yaw+PI/2+(R()-.5)*.2,1,{R:3,moss:.4})}}acc-=L}}
 // 封路荆棘
 const gates=[];for(const p of paths)for(const[ni,rev]of[[p.a,0],[p.b,1]]){const n=nodes[ni],P=rev?p.P.slice().reverse():p.P;let q=null;for(let i=0;i<P.length-1&&!q;i++){for(let t=0;t<=1;t+=.1){const x=lerp(P[i][0],P[i+1][0],t),z=lerp(P[i][1],P[i+1][1],t);if(Math.hypot(x-n.x,z-n.z)>n.r+.3){q=[x,z];break}}}if(q&&!gates.some(g=>g.n===ni&&Math.hypot(g.x-q[0],g.z-q[1])<3))gates.push({n:ni,x:q[0],z:q[1],yaw:Math.atan2(q[0]-n.x,q[1]-n.z),y:height(...q),k:0,on:0,other:rev?p.a:p.b})}
 const thorn=base('b_thorn',()=>G.mesh(Bd.thorn()));
 // 植被分块：每块两档精度，远处换简模
 const KS={bamboo:[4,Pr.bamboo,11],dead:[2,Pr.dead,8],giant:[2,Pr.giant,20],rock:[3,Pr.rock,2],bush:[2,Pr.bush,1.5],fern:[2,Pr.fern,1.2],lily:[1,Pr.lily,1]},cell=24,cells={};
 const add=(k,x,z,s,o={})=>{const v=o.v??R.i(KS[k][0]),id=k+v+'|'+Math.floor(x/cell)+'|'+Math.floor(z/cell);(cells[id]||(cells[id]={k:k+v,t:k,v,arr:[]})).arr.push(x,o.y??ground(x,z)-(o.dy||0),z,s,R()*6.283,o.tint||R.r(.82,1.12),o.sy||R.r(.9,1.15),o.lean||0)};
 // 竹丛：一丛一丛长，丛间留空透光
 for(let i=0;i<1500;i++){const x=R.r(X0+6,X1-6),z=R.r(Z0+6,Z1-6),s=sdf(x,z),k=zone(z);if(s<2.2||s>34||Math.abs(z-zr(x))<7)continue;const den=nz(x*.05+3,z*.05);if(k===1?R()>.16:k===3?R()>.22:den<.30&&R()>.35)continue;const n=k===2?R.i(4)+2:R.i(6)+4;for(let q=0;q<n;q++){const a=R()*6.28,r=Math.sqrt(R())*R.r(.9,2.3),X=x+C(a)*r,Z=z+S(a)*r;if(sdf(X,Z)<1.5)continue;add('bamboo',X,Z,R.r(.78,1.32),{lean:R.r(-.06,.06),tint:k===1?R.r(.62,.85):R.r(.8,1.15)})}if(R()<.7){const a=R()*6.28;const X=x+C(a)*2.2,Z=z+S(a)*2.2;if(sdf(X,Z)>.9)add(R()<.5?'bush':'fern',X,Z,R.r(.8,1.5),{tint:k===1?.7:R.r(.8,1.1)})}}
 for(let i=0;i<6500;i++){const x=R.r(X0+4,X1-4),z=R.r(Z0+4,Z1-4),s=sdf(x,z);if(s<1.4||s>34||Math.abs(z-zr(x))<6.5)continue;const k=zone(z),p=R(),fall=1-smooth(10,32,s)*.5;
  if(k===1){if(p<.20*fall&&s>2.2)add('dead',x,z,R.r(.8,1.5),{lean:R.r(-.07,.07)});else if(p<.23)add('rock',x,z,R.r(.3,1.5));else if(p<.27)add('bush',x,z,R.r(.6,1.1),{tint:R.r(.55,.75)})}
  else if(k===3){if(p<.062&&s>4.5&&!(z>330&&Math.abs(Math.atan2(x-nodes[nodes.length-1].x,z-318)-.235)<.36))add('giant',x,z,R.r(.75,1.25),{lean:R.r(-.03,.03)});else if(p<.09)add('rock',x,z,R.r(.4,1.8));else if(p<.20)add(R()<.6?'fern':'bush',x,z,R.r(1,1.8),{tint:1.1})}
  else{if(p<.05)add('bamboo',x,z,R.r(.7,1.25),{lean:R.r(-.07,.07)});else if(p<.085)add('rock',x,z,R.r(.4,2.0));else if(p<.15)add('bush',x,z,R.r(.7,1.35));else if(p<.24)add('fern',x,z,R.r(.7,1.3));else if(k===2&&p>.985&&s>5)add('giant',x,z,R.r(.4,.6))}}
 // 路沿的碎石
 for(let i=0;i<5200;i++){const x=R.r(X0+20,X1-20),z=R.r(Z0+10,Z1-12),s=sdf(x,z);if(s<-1.1||s>1.8||Math.abs(z-zr(x))<4.6||bridgeAt(x,z))continue;add('rock',x,z,R.r(.07,.30)*(R()<.12?2:1),{sy:R.r(.7,1)})}
 for(let i=0;i<90;i++){const x=R.r(-78,78),z=zr(x)+R.r(-5.5,5.5);if(!bridgeAt(x,z))add('lily',x,z,R.r(.7,1.3),{y:ry+.01,sy:1})}
 const chunks=Object.values(cells).map(c=>{const mk=hi=>base('p_'+c.k+hi,()=>G.mesh(KS[c.t][1](c.v,hi))),a=c.arr,two=c.t==='bamboo'||c.t==='dead'||c.t==='giant'||c.t==='rock',ib=G.instBuf(a);let x=0,y=0,z=0,n=a.length/8;for(let i=0;i<a.length;i+=8){x+=a[i];y+=a[i+1];z+=a[i+2]}const h=KS[c.t][2],hi=G.instances(mk(1),ib);return{hi,lo:two?G.instances(mk(0),ib):hi,ib,x:x/n,y:y/n+h/2,z:z/n,R:19+h*.6,t:c.t,c:n}});
 // 地图贴图与地面分块
 const md=new Float32Array(N*4);for(let i=0;i<N;i++){md[i*4]=hg[i];md[i*4+1]=dn[i];md[i*4+2]=dr[i];md[i*4+3]=sd[i]}G.map(GW,GH,X0,Z0,1,md);
 const tiles=[],T=G.TN;for(let j=0;j<GH-1;j+=T)for(let i=0;i<GW-1;i+=T){const p=new Float32Array((T+1)*(T+1)*3);let k=0,lo=1e9,hi=-1e9;for(let b=0;b<=T;b++)for(let a=0;a<=T;a++){const h=hg[(j+b)*GW+i+a];p[k++]=X0+i+a;p[k++]=h;p[k++]=Z0+j+b;lo=Math.min(lo,h);hi=Math.max(hi,h)}tiles.push({...G.tile(p),x:X0+i+T/2,y:(lo+hi)/2,z:Z0+j+T/2,R:T*.72+(hi-lo)/2})}
 const wb=new MB(2);for(let i=0;i<24;i++){const x=X0+i/24*(X1-X0),x2=X0+(i+1)/24*(X1-X0);wb.quad([x,ry,zr(x)-13],[x2,ry,zr(x2)-13],[x2,ry,zr(x2)+13],[x,ry,zr(x)+13],0x2c4a4c)}const water=G.mesh(wb);
 G.wipe();
 W={seed,act,nodes,paths,bridges,gates,thorn,tiles,water,props,solids,chunks,height,ground,sdf,zr,ry,zone,lock:null,nz};return W}
function destroy(){W.chunks.forEach(c=>{G.gl.deleteVertexArray(c.hi.a);if(c.lo!==c.hi)G.gl.deleteVertexArray(c.lo.a);G.gl.deleteBuffer(c.ib.b)});W.tiles.forEach(G.dispose);G.dispose(W.water);W=null}
// 移动约束：可走区域 + 实体圆 + 锁定场地
function move(p,r,fly){const w=W;for(let k=0;k<2;k++){let d=w.sdf(p[0],p[2])+r;if(d>0){const e=.6,gx=w.sdf(p[0]+e,p[2])-w.sdf(p[0]-e,p[2]),gz=w.sdf(p[0],p[2]+e)-w.sdf(p[0],p[2]-e),l=Math.hypot(gx,gz)||1;p[0]-=gx/l*d;p[2]-=gz/l*d}
  if(!fly)for(const s of w.solids){const x=p[0]-s[0],z=p[2]-s[1],q=s[2]+r;if(Math.abs(x)<q&&Math.abs(z)<q){const l=Math.hypot(x,z)||.01;if(l<q){p[0]+=x/l*(q-l);p[2]+=z/l*(q-l)}}}
  if(w.lock){const n=w.lock,x=p[0]-n.x,z=p[2]-n.z,l=Math.hypot(x,z),q=n.r-.6-r;if(l>q){p[0]-=x/l*(l-q);p[2]-=z/l*(l-q)}}else for(const g of w.gates)if(g.on){const x=p[0]-g.x,z=p[2]-g.z,l=Math.hypot(x,z);if(l<2.9+r&&l>.01){p[0]+=x/l*(2.9+r-l);p[2]+=z/l*(2.9+r-l)}}}
 p[1]=w.height(p[0],p[2])}
let pal=null;
function envAt(z,dt,over){const ks=[['mist','dead','mist','altar','mist'],['moon','moon','dead','moon','moon'],['altar','gold','altar','gold','gold']][W.act||0],zs=[18,48,100,165,275];let a=0;while(a<3&&z>zs[a+1])a++;const t=smooth(zs[a],zs[a+1],z),A=PALS[ks[a]],B=PALS[ks[a+1]],tg={};for(const k in A)tg[k]=Array.isArray(A[k])?V.mix(A[k],B[k],t):lerp(A[k],B[k],t);tg.L=V.norm(V.mix(LCOLD,LGOLD,smooth(200,290,z)));
 const o=over?PALS[over]:null;if(o)for(const k in o)tg[k]=o[k];const q=pal?1-Math.exp(-dt*1.4):1;pal=pal||{};for(const k in tg)pal[k]=pal[k]===undefined?tg[k]:Array.isArray(tg[k])?V.mix(pal[k],tg[k],q):lerp(pal[k],tg[k],q);Object.assign(G.env,pal);G.env.L=V.norm(pal.L)}
// 收集这一帧要画的东西
function collect(S0,c,far){const w=W,list=S0.rigs;S0.tiles=[];for(const q of w.tiles)if(Math.hypot(q.x-c[0],q.z-c[2])<far+q.R&&G.vis(q.x,q.y,q.z,q.R))S0.tiles.push(q);S0.tiles.sort((a,b)=>Math.hypot(a.x-c[0],a.z-c[2])-Math.hypot(b.x-c[0],b.z-c[2]));
 S0.water=Math.abs(w.zr(c[0])-c[2])<far+14?w.water:null;
 for(const p of w.props){const d=Math.hypot(p.x-c[0],p.z-c[2]);if(d<far*(p.R<3?.62:1)+p.R&&(G.vis(p.x,p.y+p.R*.4,p.z,p.R)||d<20)){p.ns=d>34||p.R<2.5;list.push(p)}}
 const cx=G.cam.p[0],cz=G.cam.p[2],vx=c[0]-cx,vz=c[2]-cz,vl=Math.hypot(vx,vz)||1; // 挡在镜头和主角之间的荆棘不画
 for(const g of w.gates){const gx=g.x-cx,gz=g.z-cz,gl=Math.hypot(gx,gz)||1;if(g.k>.02&&Math.hypot(g.x-c[0],g.z-c[2])<far&&gl>4&&!(gl<vl+1.5&&(gx*vx+gz*vz)/(gl*vl)>.35))list.push({mesh:w.thorn,bones:M.trs(g.x,g.y-3*(1-g.k),g.z,0,g.yaw,0,1.35),rim:.3,em:3,fade:1,moss:.4})}
 for(const q of w.chunks){const d=Math.hypot(q.x-c[0],q.z-c[2]);const f=q.t==='bush'||q.t==='fern'||q.t==='lily'?50:q.t==='rock'?70:far;if(d<f+16&&G.vis(q.x,q.y,q.z,q.R)){q.near=d<(q.t==='giant'?58:36);S0.chunks.push(q)}if(q.t!=='lily'&&q.t!=='fern'&&d<44)S0.schunks.push(q)}}
function step(dt){for(const g of W.gates)g.k=damp(g.k,g.on?1:0,5,dt)}
const seal=()=>{const w=W,act=n=>w.lock===n;for(const g of w.gates){const n=w.nodes[g.n];g.on=act(n)||n.sealed?1:0}};
return{build,move,envAt,collect,step,seal,get w(){return W},resetPal(){pal=null}}
})();
