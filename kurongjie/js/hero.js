'use strict';
// ===== 斗笠剑客：照参考图做的大块切面。黑脸、灰袍黑边、宽腰封、长飘带、直刃长刀；衣摆与飘带是实时物理 =====
const HB={pel:0,spi:1,che:2,nec:3,hea:4,f2:5,upL:6,foL:7,haL:8,f0:9,upR:10,foR:11,haR:12,sw:13,thL:14,snL:15,ftL:16,thR:17,snR:18,ftR:19,cuL:20,cuR:21,f3:22,hat:23,g0:24,g1:25,f1:26,toL:27,toR:28,g2:29,g3:30,thb:31,r0:32,r1:33};
const HN=34;
const HJ={pel:[0,1.0,0],spi:[0,1.12,-.012],che:[0,1.33,-.02],nec:[0,1.615,-.012],hea:[0,1.70,.004],shL:[.184,1.556,-.012],elL:[.250,1.286,-.024],wrL:[.290,1.040,.016],paL:[.303,.958,.036],thL:[.092,.968,0],knL:[.104,.530,.018],anL:[.112,.088,-.018]};
const HC={robe:0x383735,trim:0x131518,belt:0x111316,face:0x050506,skin:0x4d3a2a,leg:0x2a231d,shoe:0x211a16,pale:0x545f68,hat:0x3b352e,hatIn:0x0f0d0c,steel:0x1b2b2f,edge:0x8b9294,iron:0x15171a};
// 上身外形：[高,半宽,半厚,前后偏移,方圆指数]
const TOR=[[1.04,.148,.116,-.004,.94],[1.12,.140,.108,-.006,.92],[1.19,.138,.106,-.009,.90],[1.27,.150,.113,-.012,.86],[1.36,.168,.122,-.016,.83],[1.45,.182,.129,-.020,.79],[1.52,.178,.124,-.022,.80],[1.565,.156,.110,-.022,.84],[1.60,.122,.091,-.019,.90],[1.628,.092,.076,-.013,.96],[1.655,.068,.069,-.006,1]];
const TK=[1,2,3,4].map(k=>TOR.map(r=>[r[0],r[k]]));
const spw=(v,e)=>Math.sign(v)*Math.abs(v)**e,gsn=(x,c,s)=>Math.exp(-(((x-c)/s)**2));
// 躯干表面：a 绕身角（0 正前，正值朝左手），y 高度，off 外扩
const tor=(a,y,off=0)=>{const w=ipc(TK[0],y),d=ipc(TK[1],y),cz=ipc(TK[2],y),e=ipc(TK[3],y),s=Math.sin(a),c=Math.cos(a);let x=spw(s,e)*w,z=spw(c,e)*d;const fr=smooth(-.1,.5,c),bk=smooth(-.1,.5,-c),ax=Math.abs(x);
 let q=off+fr*.0065*gsn(ax,.078,.045)*gsn(y,1.470,.055)+bk*(.0060*gsn(ax,.088,.042)*gsn(y,1.475,.065)-.0055*gsn(x,0,.020)*gsn(y,1.39,.15));
 // 腰上收紧的碎褶、胸前斜拉的长褶
 q+=(.0052*Math.sin(a*11+Math.sin(y*21)*1.3)+.0026*Math.sin(a*25+y*33))*smooth(1.36,1.24,y)*smooth(1.0,1.2,y)+.0042*Math.sin((x*.9+y)*58+z*9)*gsn(y,1.350,.080)*(.35+.65*fr)*(1-.7*gsn(x,0,.03))+.0036*Math.sin((ax*1.35-y)*54)*gsn(y,1.50,.065)*gsn(ax,.135,.055);
 const l=Math.hypot(s,c*w/d)||1;return[x+s/l*q,y,cz+z+c/l*q*(w/d>1?1:1)]};
const torN=(a,y)=>{const e=.02,u=V.sub(tor(a+e,y),tor(a-e,y)),v=V.sub(tor(a,y+e*.4),tor(a,y-e*.4)),n=V.norm(V.cross(v,u));const p=tor(a,y);return V.dot(n,[p[0],0,p[2]+.01])<0?V.mul(n,-1):n};
// 正面指定 x 处的点与法线
const torX=(x,y,off=0)=>{const w=ipc(TK[0],y),e=ipc(TK[3],y),a=Math.asin(clamp(spw(x/w,1/e),-1,1));return[tor(a,y,off),torN(a,y)]};
const LF=[[.0345,.074],[.0130,.083],[-.0085,.077],[-.0290,.060]]; // 左手四指：[前后位置, 长度]
Mdl.hero=()=>{const b=new MB(7),J=HJ,B=HB,SM=smooth,PI2=Math.PI*2;b.vr=0;b.mt=9;
 const at=(A,D,t)=>V.add(A,V.mul(D,t)),hs=(i,j,k=0)=>{const x=Math.sin(i*12.9898+j*78.233+k*37.719)*43758.5453;return x-Math.floor(x)-.5};
 // 切面：网格很粗，对角线方向错开，法线由着色器按面求
 const lp=(f,nu,nv,o={})=>{const P=[],N=[],wu=o.wu,n=wu?nu:nu+1;for(let j=0;j<=nv;j++)P.push(Array.from({length:n},(_,i)=>f(i/nu,j/nv,i,j)));for(let j=0;j<=nv;j++)N.push(Array.from({length:n},()=>[0,0,0]));
  const F=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){if(o.cut&&o.cut(i,j))continue;const k=wu?(i+1)%nu:i+1,q=[[j,i],[j,k],[j+1,k],[j+1,i]];(hs(i,j,o.sd||3)>0?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]]).forEach(t=>F.push(t.map(x=>q[x])))}
  for(const t of F){const[a,c,d]=t.map(([j,i])=>P[j][i]);let m=V.cross(V.sub(c,a),V.sub(d,a));const g=V.mul(V.add(a,V.add(c,d)),1/3),o0=typeof o.c==='function'?o.c(g):o.c||[0,g[1],0];if(V.dot(m,V.sub(g,o0))<0)m=V.mul(m,-1);if(o.fl)m=V.mul(m,-1);for(const[j,i]of t)N[j][i]=V.add(N[j][i],m)}
  for(const t of F){const k=x=>t.map(([j,i])=>typeof x==='function'?x(i/nu,j/nv,i,j):x??1);b.tri(...t.map(([j,i])=>P[j][i]),0,null,{n:t.map(([j,i])=>N[j][i]),c:k(o.col),ao:k(o.ao)})}};
 // 沿折线的管：Q 关键点，每段一圈
 const tb=(Q,r,nu,nv,o={})=>{let x=o.up||[0,0,1];const F=[];for(let j=0;j<=nv;j++){const t=j/nv,p=crv(Q,t),d=V.norm(V.sub(crv(Q,Math.min(1,t+.04)),crv(Q,Math.max(0,t-.04))));x=V.norm(V.sub(x,V.mul(d,V.dot(x,d))));F.push([p,x,V.cross(d,x)])}
  lp((u,v,i,j)=>{const f=F[j],a=(i+(o.ph||0)*(j%2))/nu*PI2,R=r(v,a,i,j);return V.add(f[0],V.add(V.mul(f[1],Math.cos(a)*R),V.mul(f[2],Math.sin(a)*R*(o.sq||1))))},nu,nv,{wu:1,c:g=>{let m=1e9,q=F[0][0];for(const f of F){const l=V.len(V.sub(f[0],g));if(l<m){m=l;q=f[0]}}return q},...o});
  if(o.cap!==0){const j=nv,f=F[j],R=i=>{const a=(i+(o.ph||0)*(j%2))/nu*PI2,q=r(1,a,i,j);return V.add(f[0],V.add(V.mul(f[1],Math.cos(a)*q),V.mul(f[2],Math.sin(a)*q*(o.sq||1))))},c=typeof o.col==='function'?o.col(0,1,0,nv):o.col,n=V.cross(f[1],f[2]);for(let i=0;i<nu;i++)b.tri(R(i),R(i+1),f[0],0,null,{n:[n,n,n],c:[c,c,c],ao:[.6,.6,.6]})}};
 const strap=(P,N,w,h,col,ao=1)=>{const n=P.length,W=typeof w==='function'?w:()=>w,E=P.map((p,i)=>{const d=V.norm(V.sub(P[Math.min(n-1,i+1)],P[Math.max(0,i-1)])),s=V.norm(V.cross(N[i],d));return[V.add(p,V.mul(s,-W(i)/2)),V.add(V.add(p,V.mul(s,-W(i)*.36)),V.mul(N[i],h)),V.add(V.add(p,V.mul(s,W(i)*.36)),V.mul(N[i],h)),V.add(p,V.mul(s,W(i)/2))]});lp((u,v,i,j)=>E[i][j],n-1,3,{c:g=>{let m=1e9,q=0;P.forEach((p,i)=>{const l=V.len(V.sub(p,g));if(l<m){m=l;q=i}});return V.add(P[q],V.mul(N[q],-.05))},col,ao})};
 // ===== 上身：一整件灰袍 =====
 const YS=[1.07,1.17,1.255,1.335,1.405,1.490,1.572,1.610,1.640],bs=p=>{const y=p[1],s=p[0]>0?B.upL:B.upR;if(y<1.17)return[B.pel,B.spi,SM(1.05,1.16,y)];if(y<1.40)return[B.spi,B.che,SM(1.21,1.38,y)];if(y>1.60)return[B.che,B.nec,SM(1.60,1.66,y)];return[B.che,s,.42*SM(.120,.185,Math.abs(p[0]))]};
 // 两侧各留一个八点的袖窿，袖子直接从这八个点长出来，肩头没有接缝
 const tp=(i,j)=>{i=(i+12)%12;const arm=(i>=2&&i<=4||i>=8&&i<=10)&&j>=4&&j<=6,q=arm?.25:1;return tor(i/12*PI2+hs(i,j)*.24*q,YS[j]+(j&&j<8?hs(i,j,1)*.024*q:0),hs(i,j,2)*.010*q+.004)};
 b.skin=bs;lp((u,v,i,j)=>tp(i,j),12,8,{wu:1,cut:(i,j)=>(j===4||j===5)&&(i===2||i===3||i===8||i===9),c:g=>[0,g[1],-.012],col:HC.robe,ao:(u,v)=>lerp(.8,1,SM(0,.25,v))});
 // 领口：黑里子、黑领缘，斜向他左胸收住；一侧露出一线浅色中衣
 lp((u,v)=>{const y=lerp(1.462,1.650,v),w=lerp(.006,.082,Math.min(1,v*1.2));return torX(lerp(-w,w,u)+.010*(1-v),y,.012+.006*v)[0]},4,4,{c:[0,1.5,-.05],col:HC.trim});
 {const L=[[.012,1.452],[.036,1.500],[.060,1.550],[.082,1.594]],P=[],N=[],nk=[];for(const a of[1.35,2.0,2.6,Math.PI,-2.6,-2.0,-1.35]){const s=Math.sin(a),c=Math.cos(a);nk.push([[s*.083,1.640+.006*(1-c)*.5,-.010+c*.083],V.norm([s,.85,c])])}
  const sd=q=>L.map(([x,y])=>torX(q*x+(q<0?.012:.004),y,.012));const A=sd(1),C=sd(-1).reverse();for(const[p,n]of[...A,...nk,...C]){P.push(p);N.push(n)}strap(P,N,.040,.007,HC.trim);
  const W=[[-.014,1.488],[-.024,1.528],[-.036,1.572],[-.046,1.615]].map(([x,y],i)=>i<3?torX(x,y,.024):[[-.040,1.625,.076],V.norm([-.4,.3,.85])]);strap(W.map(q=>q[0]),W.map(q=>q[1]),i=>[.010,.022,.030,.034][i],.005,HC.pale)}
 // 黑色高领裹住脖子
 b.skin=p=>[B.nec,B.hea,SM(1.64,1.70,p[1])];lp((u,v,i,j)=>{const a=(i+.5*(j%2))/8*PI2,r=[.080,.062,.055,.053][j],y=[1.598,1.640,1.678,1.730][j];return[Math.sin(a)*r,y,-.008+Math.cos(a)*r*1.05]},8,3,{wu:1,c:g=>[0,g[1],-.008],col:HC.trim,ao:(u,v)=>lerp(1,.35,v)});
 // ===== 头：只有轮廓，没有五官，全黑 =====
 b.skin=null;b.b=B.hea;{const R=[[1.652,.022,.040,.022],[1.668,.042,.026,.050],[1.700,.056,.012,.074],[1.738,.066,.003,.089],[1.780,.071,-.004,.096],[1.830,.072,-.008,.098],[1.880,.052,-.010,.072],[1.905,.012,-.010,.016]];lp((u,v,i,j)=>{const[y,rx,cz,rz]=R[j],a=i/9*PI2,s=Math.sin(a),c=Math.cos(a);return[s*rx,y,cz+c*rz+(i===0&&j===3?.010:0)]},9,7,{wu:1,c:g=>[0,g[1],0],col:HC.face,ao:0})}
 // ===== 斗笠：十面尖锥，黑里子 =====
 b.b=B.hat;{const n=10,HY=1.812,HA=1.985,rb=.322,p=(i,r,y)=>{const a=(i+.35)/n*PI2;return[Math.sin(a)*r,y+(r>.2?hs(i%n,1)*.008:0),Math.cos(a)*r+.006]};
  for(let i=0;i<n;i++){const k=i+1,A=p(i,rb,HY),C=p(k,rb,HY),T=[0,HA,.006],m=V.norm(V.cross(V.sub(C,A),V.sub(T,A))),nn=m[1]<0?V.mul(m,-1):m;b.tri(A,C,T,0,null,{n:[nn,nn,nn],c:[HC.hat,HC.hat,HC.hat],ao:[1,1,1]});
   const a1=p(i,rb-.004,HY-.010),c1=p(k,rb-.004,HY-.010),o=[A[0],0,A[2]];b.quad(A,C,c1,a1,0,null,{n:[o,o,o,o],c:Array(4).fill(0x544b3e),ao:[1,1,1,1]});const T1=[0,HA-.035,.006],dn=[0,-1,0];b.tri(a1,c1,T1,0,null,{n:[dn,dn,dn],c:Array(3).fill(HC.hatIn),ao:[.55,.55,.1]})}}
 // ===== 手臂：宽袖、黑袖缘 =====
 for(const s of[-1,1]){const k=s>0?'L':'R',m=p=>[s*p[0],p[1],p[2]],SH=m(J.shL),EL=m(J.elL),WR=m(J.wrL),PA=m(J.paL),d1=V.norm(V.sub(EL,SH)),d2=V.norm(V.sub(WR,EL)),L1=V.len(V.sub(EL,SH)),L2=V.len(V.sub(WR,EL)),UP=B['up'+k],FO=B['fo'+k],CU=B['cu'+k],HA=B['ha'+k];
  b.b=0;b.skin=p=>{const e=V.dot(V.sub(p,EL),d2);if(e>.060)return[FO,CU,SM(.065,.200,e)];const a=V.dot(V.sub(p,SH),d1);if(a<.09)return[B.che,UP,SM(-.075,.070,a)];return[UP,FO,SM(-.065,.055,e)]};
  // 袖子：第 0 圈就是袖窿。每圈 [圆心, 朝外, 朝内, 前后]；i：0 正前 2 朝外 4 正后 6 腋下
  const Lp=s>0?[[2,5],[2,6],[3,6],[4,6],[4,5],[4,4],[3,4],[2,4]]:[[10,5],[10,6],[9,6],[8,6],[8,5],[8,4],[9,4],[10,4]],hg=s>0?.100:.066,nu=8;
  const RG=[null,[at(SH,d1,.034),.040,.056,.068],[at(SH,d1,.112),.056,.050,.067],[at(SH,d1,.190),.055,.050,.062],[at(EL,d2,-.012),.058,.053,.064],[at(EL,d2,.066),.065,.060,.076],[at(EL,d2,.134),.076,.070,.093],[at(EL,d2,.190),.086,.079,.107],[at(EL,d2,.190),.089,.082,.110],[at(EL,d2,.228),.095,.088,.117]];
  const pt=(i,j,o=0)=>{i=(i+8)%8;if(!j)return tp(...Lp[i]);const[c,ro,ri,rf]=RG[j],d=j<4?d1:d2,out=V.norm([s*-d[1],s*d[0],0]),fz=V.norm(V.sub([0,0,1],V.mul(d,d[2]))),a=i/8*PI2,C=Math.cos(a),S2=Math.sin(a),k=Math.min(j,7),n=j>1?hs(i,k,s+5)*.009:0,h=SM(4,7,k)*(.5-.5*C)**1.4;return V.add(V.add(c,V.mul(d,h*.034)),V.add(V.mul(fz,C*(rf+n+o)-h*hg),V.mul(out,S2*((S2>0?ro:ri)+n+o))))};
  const ctr=g=>{let q=V.sub(SH,[s*.05,0,0]),m=V.len(V.sub(q,g));for(const R of RG)if(R){const l=V.len(V.sub(R[0],g));if(l<m){m=l;q=R[0]}}return q};
  const W0=new Map();for(let i=0;i<8;i++){W0.set(pt(i,0).join(),bs(pt(i,0)));W0.set(pt(i,1).join(),[B.che,UP,i===6?.62:i===5||i===7?.70:.80])}
  b.skin=p=>{const w=W0.get(p.join());if(w)return w;const e=V.dot(V.sub(p,EL),d2);return e>.060?[FO,CU,SM(.065,.200,e)]:[UP,FO,SM(-.065,.055,e)]};
  lp((u,v,i,j)=>pt(i,j),nu,7,{wu:1,c:ctr,col:HC.robe});lp((u,v,i,j)=>pt(i,8+j),nu,1,{wu:1,c:ctr,col:HC.trim});lp((u,v,i,j)=>j?at(at(EL,d2,.10),V.sub(pt(i,6),RG[6][0]),.80):pt(i,9,-.002),nu,1,{wu:1,c:ctr,fl:1,col:HC.trim,ao:(u,v)=>lerp(.7,.1,v)});
  // 前臂、手腕、手掌是同一根管，一直连到指根
  const Hp=(x,y,z)=>[PA[0]+s*x,PA[1]+y,PA[2]+z],AR=[[at(EL,d2,.08),.040,.043],[at(EL,d2,L2*.62),.034,.037],[at(WR,d2,-.022),.029,.031],[Hp(.004,.066,-.002),.026,.034],[Hp(.005,.032,.002),.024,.043],[Hp(.004,-.002,.004),.020,.045],[Hp(.002,-.016,.004),.010,.034]];
  b.skin=p=>[FO,HA,SM(-.034,.026,V.dot(V.sub(p,WR),d2))];lp((u,v,i,j)=>{const[c,x,z]=AR[j],a=(i+.5)/6*PI2;return V.add(c,[Math.sin(a)*x*1.1,0,Math.cos(a)*z*1.1])},6,6,{wu:1,c:g=>{let q=AR[0][0],m=1e9;for(const[c]of AR){const l=V.len(V.sub(c,g));if(l<m){m=l;q=c}}return q},col:HC.skin});
  // 手指做成方块：每组两指一块，并拢就是拳头
  b.skin=null;const blk=(P,hw,th,bn,sk)=>{b.b=bn;b.skin=sk||null;const Q=P.map(p=>Hp(...p)),n=P.length-1;lp((u,v,i,j)=>{const d=V.norm(V.sub(Q[Math.min(n,j+1)],Q[Math.max(0,j-1)])),m=V.norm(V.cross(d,[0,0,1])),k=j===n?.82:1,[p,q]=[[-1,-1],[1,-1],[1,1],[-1,1]][i];return V.add(Q[j],V.add(V.mul(m,p*th*k),[0,0,q*hw*k]))},4,n,{wu:1,c:g=>{let q=Q[0],m=1e9;for(const c of Q){const l=V.len(V.sub(c,g));if(l<m){m=l;q=c}}return q},col:HC.skin});const e=Q[n],d=V.norm(V.sub(e,Q[n-1])),m=V.norm(V.cross(d,[0,0,1])),F=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>V.add(e,V.add(V.mul(m,p*th*.82),[0,0,q*hw*.82])));b.quad(...F,0,null,{n:[d,d,d,d],c:Array(4).fill(HC.skin),ao:[1,1,1,1]})};
  if(s<0){blk([[.010,.012,.026],[.027,-.008,.026],[.018,-.030,.027],[-.010,-.032,.028],[-.027,-.012,.028]],.0215,.0095,B.r0);blk([[.010,.012,-.018],[.027,-.008,-.018],[.018,-.030,-.017],[-.010,-.032,-.016],[-.027,-.012,-.016]],.0205,.0090,B.r1);blk([[-.006,.050,.030],[-.022,.030,.046],[-.022,.004,.060]],.0130,.0125,HA)}
  else{ // 四根手指各两节，关节处平滑过渡；拇指单独一根骨头
   LF.forEach(([z,L],q)=>{const f=B['f'+q],g=B['g'+q],y0=PA[1]-L*.44;blk([[.005,.012,z],[.0062,-L*.24,z],[.0055,-L*.44,z],[.0045,-L*.70,z],[.0015,-L,z]],.0101,.0105,f,p=>[f,g,SM(y0+.007,y0-.007,p[1])])});blk([[-.004,.052,.030],[-.018,.028,.046],[-.023,-.002,.050]],.0125,.0120,B.thb,p=>[HA,B.thb,SM(PA[1]+.056,PA[1]+.034,p[1])])}}
 // ===== 宽腰封：叠三道，右前侧打结 =====
 b.b=0;b.skin=p=>[B.pel,B.spi,SM(1.06,1.18,p[1])];
 for(const[y0,y1,o0,o1,t]of[[1.082,1.158,.032,.040,.010],[1.140,1.205,.044,.038,-.008],[1.188,1.256,.038,.028,.006]])lp((u,v,i,j)=>{const a=(i+.5*(j%2))/12*PI2,y=[y0,y0+.004,y1-.004,y1][j]+t*Math.sin(a+.6),o=[.018,o0,o1,.012][j];return tor(a,y,o+hs(i,j,y0*9)*.006)},12,3,{wu:1,c:g=>[0,g[1],-.008],col:HC.belt});
 {const[c,n]=torX(-.078,1.168,.050),x=V.norm(V.cross([0,1,0],n));lp((u,v,i,j)=>{const a=(i+.5)/6*PI2,r=[.55,1,.96,.5][j],z=[-.030,-.006,.020,.032][j];return V.add(c,V.add(V.add(V.mul(x,Math.cos(a)*.044*r),[0,Math.sin(a)*.074*r,0]),V.mul(n,z)))},6,3,{wu:1,c:()=>at(c,n,-.03),col:0x1b1d21});b.tri(...[[-.6,.3],[.6,.3],[0,-.6]].map(([p,q])=>V.add(V.add(c,V.mul(x,p*.03)),V.add([0,q*.05,0],V.mul(n,.032)))),0,null,{n:[n,n,n],c:Array(3).fill(0x1b1d21)});
  // 腰后飘带的根
  b.skin=null;b.b=B.spi;const K=[.070,1.168,-.150];lp((u,v,i,j)=>{const a=i/6*PI2,r=[.3,1,.3][j];return[K[0]+Math.cos(a)*.034*r,K[1]+(j-1)*.046,K[2]+Math.sin(a)*.028*r]},6,2,{wu:1,c:()=>K,col:HC.belt})}
 // ===== 腿与鞋 =====
 for(const s of[-1,1]){const k=s>0?'L':'R',K=[s*J.knL[0],J.knL[1],J.knL[2]],A=[s*J.anL[0],J.anL[1],J.anL[2]],TH=B['th'+k],SN=B['sn'+k],FT=B['ft'+k],TO=B['to'+k];
  b.b=0;b.skin=p=>p[1]>.84?[B.pel,TH,SM(1.03,.87,p[1])]:p[1]>.34?[TH,SN,SM(.595,.465,p[1])]:[SN,FT,SM(.135,.080,p[1])];
  tb([[s*.090,1.03,-.004],[s*.098,.80,.010],[K[0],.55,.018],[s*.108,.36,-.012],[A[0],.20,-.018],[A[0],.075,-.014]],(t,a,i,j)=>ipc([[0,.070],[.2,.082],[.4,.064],[.6,.056],[.8,.043],[1,.036]],t)+hs(i,j,8)*.006,7,9,{ph:.5,col:HC.leg,cap:0,ao:(u,v)=>lerp(.6,1,SM(.2,.6,v))});
  b.skin=p=>p[2]<.03?[SN,FT,SM(.150,.085,p[1])]:[FT,TO,SM(.060,.104,p[2])];const x=A[0],Z=[[-.076,.020,.034],[-.060,.034,.082],[-.010,.037,.104],[.040,.041,.070],[.095,.045,.046],[.140,.032,.032],[.172,.008,.016]];
  lp((u,v,i,j)=>{const[z,w,h]=Z[j],q=[[-1,0],[-.92,.45],[-.45,1],[.45,1],[.92,.45],[1,0]][i];return[x-s*.006*SM(.05,.17,z)+q[0]*w,q[1]*h,z]},6,6,{wu:1,c:g=>[x,.02,g[2]],col:HC.shoe})}
 // ===== 直刃长刀：黑柄、小圆护手、暗青刀脊、亮刃，斜切刀尖 =====
 {const[x,y,z]=[-J.paL[0],J.paL[1],J.paL[2]];b.skin=null;b.b=B.sw;const rod=(pr,n,col,sq=1)=>lp((u,v,i,j)=>{const a=(i+.5)/n*PI2;return[x+Math.sin(a)*pr[j][0]*sq,y+Math.cos(a)*pr[j][0],z+pr[j][1]]},n,pr.length-1,{wu:1,c:g=>[x,y,g[2]>z+.12&&pr.length===4?z+.133:g[2]],col});
  rod([[.001,-.150],[.0175,-.148],[.0185,-.10],[.0170,-.01],[.0180,.12]],6,HC.iron,.82);rod([[.012,.120],[.044,.123],[.044,.137],[.012,.140]],10,0x22262a);
  const n=5,z0=.138,z1=1.30,tp=1.385,e=.033,md=-.006;b.gl=.30;const tri=(P,c,nn)=>b.tri(...P,0,null,{n:[nn,nn,nn],c:[c,c,c]}),Q=(a,c,d,f,col,nn)=>{tri([a,c,d],col,nn);tri([a,d,f],col,nn)};
  for(const q of[-1,1])for(let i=0;i<n;i++){const a=lerp(z0,z1,i/n),c=lerp(z0,z1,(i+1)/n),k=.0085*(1-.25*i/n),K=.0085*(1-.25*(i+1)/n),p=(h,w,l)=>[x+q*w,y+h,z+l];b.gl=.14;Q(p(e,k*.45,a),p(e,K*.45,c),p(md,K,c),p(md,k,a),HC.steel,V.norm([q,.10,0]));b.gl=.55;Q(p(md,k,a),p(md,K,c),p(-e,.0006,c),p(-e,.0006,a),HC.edge,V.norm([q,-.28,0]));if(q>0){b.gl=.2;Q(p(e,k*.45,a),p(e,K*.45,c),[x-K*.45,y+e,z+c],[x-k*.45,y+e,z+a],0x39545c,[0,1,0])}
   if(i===n-1){const T=[x,y+e-.002,z+tp];b.gl=.18;tri([p(e,K*.45,c),T,p(md,K,c)],HC.steel,V.norm([q,.10,.1]));b.gl=.6;tri([p(md,K,c),T,p(-e,.0006,c)],HC.edge,V.norm([q,-.3,.2]))}}b.gl=0}
 b.b=0;b.mt=0;b.skin=null;return{mesh:G.mesh(b),h:2}};

// ===== 动作 =====
const REST={hp:[0,0,0],hr:[0,0,0],sr:[0,0,0],nr:[0,0,0],rh:[-.33,.97,.10],rb:[-.34,-.30,.90],ru:[0,1,0],re:[-.45,-.25,-1],lh:[.30,.965,.05],le:[.45,-.2,-1],lt:[0,0,0],fl:[.38,.58]};
// 站姿与各招式。坐标：x 左正右负，y 高，z 前；单位米
const KEYP={
 idle:{hp:[.018,-.024,0],hr:[.01,.16,.012],sr:[.020,.06,-.020],nr:[.10,-.20,0],rh:[-.418,1.092,.175],rb:[-.87,-.34,.36],ru:[-.25,.95,.05],re:[-.95,-.35,-.75],lh:[.312,1.048,.060],le:[.30,.0,-1],lt:[-.10,.06,.10],fl:[.92,1.12]},
 // 右上至左下的斜劈
 0:[[0,{hp:[-.03,-.02,-.04],hr:[0,-.35,.02],sr:[-.04,-.45,-.08],rh:[-.42,1.45,-.05],rb:[-.25,.45,-.85],lh:[.24,1.20,.36],le:[.8,-.5,-.4]}],
  [.17,{hp:[-.05,-.03,-.08],hr:[-.02,-.48,.04],sr:[-.10,-.66,-.12],rh:[-.36,1.80,-.20],rb:[.05,.55,-.83],ru:[-.6,.6,.5],re:[-1,.1,-.4],lh:[.20,1.34,.42],le:[.8,-.5,-.4]}],
  [.34,{hp:[.00,-.08,.08],hr:[.05,-.05,0],sr:[.10,-.04,0],rh:[-.20,1.52,.55],rb:[-.05,.30,.95],ru:[-.75,.65,.1],re:[-.9,-.3,-.4],lh:[.30,1.18,.12],le:[.8,-.4,-.7]}],
  [.46,{hp:[.04,-.14,.14],hr:[.08,.32,-.05],sr:[.22,.52,.10],rh:[.20,1.06,.58],rb:[.66,-.32,.68],ru:[-.2,.95,.3],re:[-.6,-.5,-.6],lh:[.40,1.08,-.16],le:[.7,-.2,-.8]}],
  [.62,{hp:[.05,-.15,.15],hr:[.09,.42,-.06],sr:[.26,.68,.13],rh:[.44,.86,.20],rb:[.88,-.42,-.22],ru:[.2,.95,.2],re:[-.4,-.6,-.7],lh:[.38,1.04,-.30],le:[.7,-.1,-.8]}],
  [1,{hp:[.04,-.10,.09],hr:[.05,.30,-.03],sr:[.17,.46,.08],rh:[.38,.93,.22],rb:[.84,-.44,-.12],ru:[.2,.95,.2],re:[-.4,-.6,-.7],lh:[.36,1.02,-.20]}]],
 // 左至右的横扫，反手
 1:[[0,{hp:[.04,-.08,.02],hr:[.04,.40,0],sr:[.12,.60,.06],rh:[.42,1.02,.16],rb:[.88,-.10,-.40],ru:[.1,.98,.1],re:[-.4,-.7,-.5],lh:[.16,1.28,.30],le:[.9,-.4,-.3]}],
  [.15,{hp:[.05,-.10,-.02],hr:[.03,.52,.02],sr:[.10,.80,.08],rh:[.44,1.16,.02],rb:[.72,.06,-.70],ru:[.1,.98,.1],re:[-.3,-.7,-.5],lh:[.06,1.32,.34],le:[.9,-.4,-.3]}],
  [.33,{hp:[.00,-.09,.08],hr:[.04,.05,0],sr:[.07,.06,0],rh:[.16,1.27,.62],rb:[.34,.06,.94],ru:[.05,1,0],re:[-.7,-.5,-.3],lh:[.34,1.22,.10],le:[.8,-.3,-.7]}],
  [.46,{hp:[-.04,-.09,.12],hr:[.02,-.34,.04],sr:[.00,-.50,-.08],rh:[-.34,1.34,.50],rb:[-.70,.10,.70],ru:[.05,1,0],re:[-.8,-.5,-.4],lh:[.44,1.24,-.06],le:[.6,-.2,-.9]}],
  [.62,{hp:[-.05,-.10,.12],hr:[.01,-.46,.05],sr:[-.04,-.74,-.12],rh:[-.63,1.38,.02],rb:[-.92,.18,-.34],ru:[.1,.98,.1],re:[-.6,-.6,-.6],lh:[.44,1.18,.10],le:[.6,-.2,-.9]}],
  [1,{hp:[-.03,-.07,.07],hr:[.01,-.32,.03],sr:[.00,-.50,-.07],rh:[-.57,1.26,.02],rb:[-.90,.02,-.42],ru:[.1,.98,.1],re:[-.6,-.6,-.6],lh:[.36,1.10,.12]}]],
 // 双手举刀过顶，跃起下劈
 2:[[0,{hp:[-.02,-.10,-.02],hr:[.06,-.20,.02],sr:[.08,-.28,-.04],rh:[-.36,1.40,.12],rb:[-.5,.5,-.6],lh:[-.05,1.38,.22],le:[1,-.1,-.2]}],
  [.20,{fl:[1.35,1.45],hp:[0,.13,-.06],hr:[-.10,-.02,0],sr:[-.34,-.04,0],nr:[-.12,0,0],rh:[-.055,2.02,-.06],rb:[0,.10,-1],ru:[0,1,.1],re:[-1,.15,.1],lh:[.045,2.00,-.13],le:[1,.15,.1]}],
  [.35,{fl:[1.45,1.5],hp:[0,.10,.14],hr:[.04,0,0],sr:[.04,0,0],rh:[-.045,1.82,.44],rb:[0,.62,.78],ru:[0,.78,-.62],re:[-1,.1,.1],lh:[.04,1.77,.36],le:[1,.1,.1]}],
  [.45,{fl:[1.45,1.5],hp:[0,-.24,.26],hr:[.20,0,0],sr:[.52,.03,0],nr:[.10,0,0],rh:[-.03,1.02,.70],rb:[.02,-.20,.98],ru:[0,1,.2],re:[-1,-.3,-.1],lh:[.04,1.02,.58],le:[1,-.3,-.1]}],
  [.60,{fl:[1.4,1.45],hp:[0,-.31,.27],hr:[.22,0,0],sr:[.60,.03,0],nr:[.12,0,0],rh:[-.02,.80,.62],rb:[.02,-.42,.91],ru:[0,1,.3],re:[-1,-.3,-.2],lh:[.04,.82,.51],le:[1,-.3,-.2]}],
  [1,{hp:[0,-.20,.18],hr:[.13,-.05,0],sr:[.36,-.02,0],rh:[-.10,.90,.52],rb:[-.10,-.36,.92],ru:[0,1,.2],re:[-.9,-.4,-.4],lh:[.16,.98,.36],le:[1,-.3,-.4]}]],
 // 蓄腰旋身，刀随身走一整圈
 3:[[0,{hp:[.02,-.18,.04],hr:[.08,.30,0],sr:[.24,.44,.04],rh:[.20,.92,.40],rb:[.74,-.30,.50],lh:[.34,1.10,-.05]}],
  [.15,{hp:[.05,-.25,-.02],hr:[.10,.52,.02],sr:[.26,.84,.10],rh:[.42,.96,.04],rb:[.80,-.12,-.58],ru:[.1,1,0],re:[-.3,-.8,-.4],lh:[.10,1.20,.34],le:[.9,-.4,-.3]}],
  [.34,{hp:[0,.02,.05],hr:[.03,-.02,-.06],sr:[.06,-.10,-.10],rh:[-.24,1.26,.60],rb:[-.42,.04,.90],ru:[.05,1,0],re:[-.8,-.5,-.3],lh:[.46,1.26,.04],le:[.6,-.2,-.9]}],
  [.55,{hp:[0,.07,.05],hr:[.02,-.12,-.08],sr:[.04,-.50,-.14],rh:[-.66,1.28,.14],rb:[-.99,.06,.10],ru:[.05,1,0],re:[-.6,-.7,-.4],lh:[.58,1.30,-.06],le:[.5,-.3,-.9]}],
  [.76,{hp:[-.02,-.22,.05],hr:[.12,-.22,0],sr:[.22,-.58,-.06],rh:[-.64,1.10,-.06],rb:[-.94,-.10,-.32],ru:[.1,1,0],re:[-.5,-.6,-.7],lh:[.46,1.10,.22],le:[.7,-.3,-.7]}],
  [1,{hp:[-.02,-.17,.04],hr:[.08,-.26,0],sr:[.16,-.46,-.03],rh:[-.56,.98,-.10],rb:[-.86,-.26,-.44],ru:[.1,1,0],re:[-.5,-.6,-.7],lh:[.34,1.12,.30],le:[.8,-.4,-.5]}]],
 dodge:{lt:[.30,0,-.25],fl:[.7,.9],hp:[0,-.32,.14],hr:[.42,-.10,0],sr:[.46,.20,0],nr:[.05,0,0],rh:[-.46,.98,-.34],rb:[-.30,-.02,-.95],ru:[0,1,0],lh:[.36,1.02,-.26],le:[.6,.1,-.8]},
 // 施法：剑指向前 / 剑指向天 / 俯身按地
 seal:{lt:[-.25,0,.10],fl:[-.14,1.85],hp:[-.02,-.04,-.02],hr:[0,-.28,.02],sr:[-.05,-.22,-.03],rh:[-.52,.98,-.16],rb:[-.55,-.45,-.70],lh:[.06,1.50,.50],le:[.9,-.6,-.2]},
 sky:{lt:[-.10,0,.12],fl:[-.14,1.85],hp:[0,.03,0],hr:[-.05,-.18,.02],sr:[-.20,-.10,-.06],nr:[-.34,0,0],rh:[-.50,.96,-.10],rb:[-.50,-.55,-.62],lh:[.12,2.06,.16],le:[1,-.1,-.2]},
 palm:{lt:[-.55,0,.0],fl:[-.12,-.16],hp:[.02,-.46,.10],hr:[.28,.12,0],sr:[.62,.18,0],nr:[.05,0,0],rh:[-.58,1.10,-.22],rb:[-.72,.30,-.62],lh:[.16,.40,.52],le:[.9,.1,-.5]},
 hurt:{hp:[0,-.06,-.12],hr:[-.16,.18,.05],sr:[-.38,.30,.10],nr:[-.30,.20,0],rh:[-.52,1.06,.05],rb:[-.70,-.10,.70],lh:[.46,1.26,.22],le:[.8,-.3,-.7]},
 dead:{fl:[1.35,1.4],hp:[0,-.50,.05],hr:[.16,0,0],sr:[.52,.06,.04],nr:[.72,.08,0],rh:[-.14,.88,.42],rb:[.02,-.99,.10],ru:[0,.1,1],re:[-1,.1,-.2],lh:[.08,.98,.44],le:[1,0,-.2]},
 // 抬手扶一扶笠檐
 brim:[[0,{}],[.20,{lh:[.27,1.52,.27],le:[.95,-.55,-.05],nr:[.06,-.02,0],fl:[.25,.45]}],[.34,{lh:[.186,1.790,.244],le:[.95,-.60,-.05],nr:[.15,.05,.02],sr:[.02,.06,-.02],fl:[.45,.95]}],[.62,{lh:[.190,1.780,.244],le:[.95,-.60,-.05],nr:[.23,.06,.03],sr:[.03,.06,-.02],fl:[.50,1.0]}],[.78,{lh:[.28,1.46,.25],le:[.95,-.50,-.10],nr:[.10,0,0],fl:[.30,.50]}],[1,{}]],
};
let MD_hero=null;
class HeroAnim{
 constructor(){const d=MD_hero||(MD_hero=Mdl.hero());this.mesh=d.mesh;this.bp=new Biped({...HJ},HB,HN,{ball:.115,drop:.42,shrug:.050,elbow:[.45,-.2,-1]});this.ch=new Chan(REST);this.ph=0;this.run=0;this.turn=0;this.lyaw=0;this.lp=null;this.T=0;this.air=0;this.lastSp=0;this.acc=[0,0];this.idle=0;this.bl=2;this.fc=[0,0,0,0];this.fv=[0,0,0,0];this.wv=[0,0,0];this.wl=[0,0,0];this.hp0=null;this.hv0=[0,0,0];
  this.feet=new Feet({s:1,thr:.17,T:.20,lift:.085,land:()=>{if(this.onStep)this.onStep(.5)}});
  // 衣摆：一整圈合拢的布，接缝在背后
  const CO=22,RO=8;this.co=CO;this.ro=RO;this.robe=new Cloth(CO,RO,(c,r)=>{const a=-Math.PI-c/(CO-1)*Math.PI*2,t=r/(RO-1),y=1.125-[0,.115,.235,.365,.50,.635,.75,.845][r],rx=lerp(.150,.305,t**.92),rz=lerp(.118,.290,t**.92),fl=Math.max(0,Math.sin(a)*.72-Math.cos(a)*.69)**1.6*t*t;return[Math.sin(a)*rx+fl*.21,y+fl*.07,-.006+Math.cos(a)*rz-fl*.19]},{g:9.2,drag:3.0,wind:1,shape:26,dev:.46,hx:1.45,hd:3.2});for(let q=0;q<4;q++)for(let y=1;y<RO;y++)this.robe.K.push([y*CO,y*CO+CO-1,0,1,1]);
  // 腰后两条长飘带
  this.ropes=[{r:new Rope(9,1.02,{g:3.2,drag:2.2,wind:1.3,stiff:.14,ph:0}),w:.036,at:[.078,1.180,-.170],dir:[.75,.05,-.65],b:HB.spi,k:1},{r:new Rope(8,.74,{g:4.0,drag:2.2,wind:1.2,stiff:.14,ph:2}),w:.032,at:[.066,1.158,-.170],dir:[.65,-.15,-.7],b:HB.spi,k:1}];
  this.build();this.gpool=Array.from({length:7},()=>G.dyn(this.nv,this.ix));this.gi=0;this.cuff=[[0,0,0],[0,0,0]];this.cv=[[0,0,0],[0,0,0]];this.lh=[null,null];this.hat=[0,0];this.hv=[0,0];this.fresh=1}
 // 动态网格：顶点次序、颜色、贴图坐标只写一次，之后每帧只改位置和法线
 build(){const co=this.co,RW=this.RW=[0,1,2,3,4,5,6,6.52,6.52,7],NU=co,NV=RW.length,ix=[],h=(i,j,k)=>{const x=Math.sin(i*12.9898+j*78.233+k*37.719)*43758.5453;return x-Math.floor(x)-.5};this.NU=NU;this.NV=NV;let n=NU*NV;
  const gr=(o,w,hh)=>{for(let j=0;j<hh-1;j++){if(o===0&&j===7)continue;for(let i=0;i<w-1;i++){const a=o+j*w+i,b=a+1,c=a+w,d=c+1;h(i,j,4)>0?ix.push(a,c,b,b,c,d):ix.push(a,c,d,a,d,b)}}};gr(0,NU,NV);
  for(const R of this.ropes){R.m=R.r.n+1;R.c=3;R.o=n;gr(n,R.c,R.m);n+=R.m*R.c}
  this.nv=n;this.ix=ix;const d=this.dyn=G.dyn(n,ix),f=d.f,u=d.u,s=d.s,put=(i,h,ao,ln)=>{const b=i*36;u[b+12]=h>>16&255;u[b+13]=h>>8&255;u[b+14]=h&255;u[b+15]=ao*255;u[b+16]=u[b+17]=u[b+18]=u[b+19]=u[b+20]=u[b+21]=0;u[b+22]=9;u[b+23]=ln*255;f[i*9+6]=f[i*9+7]=0;s[b+35]=127};
  // 每个点固定的一点错动，让切面大小不一
  this.jt=new Float32Array(NU*NV*2);for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const k=j*NU+i,J=Math.min(j,7),e=j===0?0:1;const I=i%(NU-1);this.jt[k*2]=h(I,J,1)*.045*e*(j<7?1:.4);this.jt[k*2+1]=h(I,J,2)*(j<7?.55:0)*e;put(k,j<8?HC.robe:HC.trim,lerp(.7,1,smooth(0,2,RW[j])),1)}
  for(const R of this.ropes)for(let k=0;k<R.m*R.c;k++)put(R.o+k,HC.belt,1,.2)}
 reset(p,yaw){this.fresh=1;this.lp=p.slice();this.lyaw=yaw;this.ch.aim(KEYP.idle);this.ch.snap();this.feet.reset(p,yaw,this.st0())}
 st0(){return{L:[.150,.100,.16],R:[-.175,-.105,-.52]}}
 // 跑步：脚按真实触地-蹬地-摆动的轨迹走
 gait(u,v){const k=clamp((v-1.5)/6,0,1),du=lerp(.60,.30,k),L=lerp(1.25,4.05,k),sl=L*du,f0=sl*lerp(.50,.40,k),lift=lerp(.13,.36,k);u=((u%1)+1)%1;if(u<du){const t=u/du;return{z:f0-sl*t,y:0,k:t>.55?smooth(.55,1,t)*lerp(.55,1.05,k):-.20*(1-smooth(0,.22,t))*(1-k*.6)}}
  const t=(u-du)/(1-du),z=lerp(f0-sl,f0,smooth(-.05,1,t)*.86+t*.14)+Math.sin(t*Math.PI)*.05;const y=lift*Math.sin(Math.min(1,t*1.16)*Math.PI)**1.0*(1-.28*t)+(t<.5?0:.0)+(t>.86?0:0);return{z,y:Math.max(0,y),k:t<.42?lerp(lerp(.55,1.05,k),.75,t/.42):lerp(.75,-.22,smooth(.42,.92,t))}}
 update(dt,P,W,o={}){this.T+=dt;const bp=this.bp,ch=this.ch,T=this.T,fr=this.fresh,yaw=P.yaw+P.spin,sp=Math.hypot(P.v[0],P.v[1]);if(!this.lp||fr){this.lp=P.p.slice();this.lyaw=P.yaw;this.feet.reset(P.p,P.yaw,this.st0())}
  const mv=V.sub(P.p,this.lp);this.lp=P.p.slice();const dy=wrapA(P.yaw-this.lyaw);this.lyaw=P.yaw;this.turn=damp(this.turn,dt>0?clamp(dy/dt,-9,9):0,10,dt);const ac=dt>0?(sp-this.lastSp)/dt:0;this.lastSp=sp;this.acc[0]=damp(this.acc[0],clamp(ac,-60,60),9,dt);
  this.gr=0;const br=Math.sin(T*1.7),br2=Math.sin(T*.63+1),K=KEYP;let tg,om,ze=.80,st=this.st0(),fo={thr:.17,T:.20},loco=0,alive=1;
  if(P.st!=='idle'&&P.st!=='run')this.idle=0;if(P.st==='atk'){const c=o.combo[P.ci],D=c.d/o.aspd,u=clamp(P.t/D,0,1);tg=keyed(K[P.ci],Math.min(1,u*1.0+.045),REST);om={all:30,rh:46,rb:46,ru:40,lh:27,re:26,le:22,nr:16,hp:34,lt:20,fl:20};ze={all:.86,lh:.62,lt:.55};
   st=[{L:[.13,-.30,.35],R:[-.14,.42,-.10]},{L:[.15,.44,.10],R:[-.15,-.34,-.65]},{L:[.12,.50,.05],R:[-.14,-.42,-.45]},{L:[.24,.22,.45],R:[-.26,-.22,-.75]}][P.ci];fo={thr:.10,T:Math.max(.10,D*c.h*.95),over:.45,lead:0,lift:.07};if(P.ci===2||P.ci===3&&u>.12&&u<.72)loco=2}
  else if(P.st==='dodge'){tg={...REST,...K.dodge};om={all:34,rh:26,lh:26,rb:26};loco=2;ze=.9}
  else if(P.st==='skill'){const g=['fire','ice','lotus','tower'].includes(P.sk)?'palm':['bolt','rain','sword','mirror','bell'].includes(P.sk)?'sky':P.sk==='wave'?1:P.sk==='blink'?'dodge':'seal';tg=g===1?keyed(K[1],clamp(.12+P.t/.42,0,1),REST):{...REST,...K[g]};om={all:26,lh:32,rh:26,rb:26};st={L:[.17,.24,.15],R:[-.18,-.20,-.60]};fo={thr:.12,T:.14}}
  else if(P.st==='hurt'){tg={...REST,...K.hurt};om={all:26,nr:34};st={L:[.16,.12,.2],R:[-.17,-.26,-.5]};fo={thr:.10,T:.13}}
  else if(P.st==='dead'){tg={...REST,...K.dead};om={all:6.5,hp:7.5,rh:8,rb:8,nr:4};ze=.92;st={L:[.15,.34,.10],R:[-.13,-.36,-.10]};fo={thr:.06,T:.3};alive=.3}
  else if(sp>.7){this.idle=0;loco=1;const k=clamp((sp-1.5)/6,0,1),L=lerp(1.25,4.05,k);this.ph=(this.ph+sp*dt/L)%1;const a=this.ph*Math.PI*2,sw=Math.sin(a+.35),ln=clamp(this.turn*.055,-.30,.30),brk=clamp(-this.acc[0]*.006,-.22,.30);
   // 重心：支撑期最低，腾空最高；胯带动，肩反向，头稳住
   const bob=-Math.cos(a*2-.55)*lerp(.018,.044,k);tg={...REST,hp:[-Math.sin(a+.3)*lerp(.022,.012,k)+ln*.10,lerp(-.03,-.075,k)+bob,.02*k],hr:[lerp(.04,.13,k)-brk*.5,Math.sin(a+.15)*lerp(.10,.20,k),-Math.sin(a+.25)*.055+ln*.55],sr:[lerp(.06,.24,k)-brk,-Math.sin(a+.05)*lerp(.20,.42,k),Math.sin(a+.1)*.05+ln*.5],nr:[lerp(.04,.10,k)+Math.cos(a*2)*.012,ln*.6,ln*.45],
    rh:[-.385+.015*Math.cos(a),1.0+bob*.8+.030*Math.sin(a*2+.8),-.20-.10*k+sw*.055],rb:[-.40+.05*sw,-.14-.06*Math.sin(a*2+.4),-.90],ru:[-.12,1,.05],re:[-.8,.05,-.7],
    lh:[.285-.055*Math.max(0,-sw)*k,1.03+.12*k*(-sw*.5+.5)+bob,.06-.34*sw*lerp(.55,1,k)],le:[.55,-.05-.25*Math.max(0,-sw),-1],lt:[.28*Math.sin(a-.55)*lerp(.4,1,k),0,-.12],fl:[.62+.22*Math.sin(a-.4),.82+.22*Math.sin(a-.8)]};om={all:22,hp:44,hr:26,sr:22,lh:21,rh:16,rb:12,nr:12,lt:20,fl:16};ze={all:.78,lh:.60,rh:.60,rb:.55,lt:.55};this.runF=[this.gait(this.ph,sp),this.gait(this.ph+.5,sp)];const s=this.ph<.5?1:0;if(s!==this.ls){this.ls=s;this.onStep&&this.onStep(k)}}
  else{const c=o.calm||0;this.idle+=dt;const bt=(this.idle-(c?4.5:7))%17,u=bt>0&&this.idle>(c?4.5:7)?bt/3.6:2;tg=u<1?{...REST,...K.idle,...keyed(K.brim,u,{...REST,...K.idle})}:{...REST,...K.idle};this.bu=u<1?u:0;tg.hp=V.add(tg.hp,[br2*.012,br*.0055,0]);tg.sr=V.add(tg.sr,[br*.014,br2*.03,br2*.012]);tg.nr=[.04+br*.012+c*.02,Math.sin(T*.37)*.16+(o.look||0),Math.sin(T*.5)*.03];tg.rh=V.add(tg.rh,[br*.006,br*.012,br2*.012]);{const s1=Math.sin(T*1.7-.9),s2=Math.sin(T*.63+.2),s3=Math.sin(T*.41);tg.lh=V.add(tg.lh,[s2*.014+s3*.008,s1*.014,-s2*.026+s1*.006]);tg.le=V.add(tg.le,[s1*.06,0,s2*.08]);tg.rh=V.add(tg.rh,[s3*.010,s1*.008,s2*.014]);const g=(T+3)%7.7,g1=smooth(0,.40,g)*smooth(.85,.45,g),g2=smooth(.45,.85,g)*smooth(1.9,1.0,g);this.gr=g1-g2*.12;tg.rb=V.add(tg.rb,[s2*.045,s1*.040+s3*.02-g1*.11+g2*.07,s3*.05]);tg.rh=V.add(tg.rh,[0,-g1*.012+g2*.016,0])}om={all:9.5,rh:7.5,rb:6.2,lh:6.8,le:6,lt:8,fl:9,nr:5,hp:10.5};ze={all:.72,lh:.46,rh:.58,rb:.52,lt:.5}}
  // 手的位置跟着重心一起沉浮
  for(const k of['rh','lh']){const h=tg[k];tg[k]=[h[0]+tg.hp[0]*.6,h[1]+(P.st==='atk'||P.st==='skill'||P.st==='dead'?0:tg.hp[1]),h[2]+(loco===1?0:tg.hp[2]*.4)]}
  ch.aim(tg);if(fr)ch.snap();if(dt>0)ch.step(dt,om,ze);const x={...ch.x};x.rb=ch.x.rb=V.norm(x.rb);
  // —— 脚 ——
  const FT=this.feet,yw=P.yaw,ry=P.p[1],loc=(w,h)=>{const dx=w[0]-P.p[0],dz=w[2]-P.p[2],c=Math.cos(yaw),s=Math.sin(yaw);return[c*dx-s*dz,h,s*dx+c*dz]},gy=(px,pz)=>clamp(W.height(px,pz)-ry,-.32,.32);const feet={};
  if(loco===1){this.air=Math.min(1,this.air+dt*9);for(const[i,s]of[[0,'L'],[1,'R']]){const g=this.runF[i],sg=s==='L'?1:-1,q=[sg*lerp(.095,.050,clamp(sp/7,0,1)),g.z+.02],w=FT.world(P.p,yw,[q[0],q[1],0]),f=FT.f[s];const e=this.air;f.w=[lerp(f.w[0],w[0],e>.98?1:.35),0,lerp(f.w[2],w[2],e>.98?1:.35)];f.y=yw+sg*.06;f.t=1;f.h=lerp(f.h,g.y,e);f.k=lerp(f.k,g.k,e);feet[s]={p:loc(f.w,gy(f.w[0],f.w[2])+f.h),y:wrapA(f.y-yaw),k:f.k}}}
  else if(loco===2){const D=P.st==='dodge',J3=P.st==='atk'&&P.ci===2,lu=J3?smooth(.30,.46,P.t/(o.combo[2].d/o.aspd)):0,q=J3?{L:[lerp(.09,.13,lu),lerp(.15,0,lu),lerp(.16,.50,lu),.05,lerp(.5,0,lu)],R:[lerp(-.11,-.15,lu),lerp(.13,0,lu),lerp(-.30,-.44,lu),-.4,lerp(1.0,.55,lu)]}:D?{L:[.10,.04,.50,.0,.1],R:[-.11,.13,-.66,-.2,.95]}:{L:[.13,.03,.10,.3,.35],R:[-.20,.10,-.16,-.6,.5]};for(const s of['L','R']){const f=FT.f[s],a=q[s],w=FT.world(P.p,yaw,[a[0],a[2],a[3]]),k=1-Math.exp(-26*dt);f.w=[lerp(f.w[0]+mv[0],w[0],k),0,lerp(f.w[2]+mv[2],w[2],k)];f.y=yaw+a[3];f.t=1;f.h=lerp(f.h,a[1],k);f.k=lerp(f.k,a[4],k);feet[s]={p:loc(f.w,gy(f.w[0],f.w[2])+f.h),y:a[3],k:f.k}}this.air=.4}
  else{this.air=0;if(P.st==='atk')fo.vel=[Math.sin(yw)*P.lunge*(1-clamp(P.t/(o.combo[P.ci].d/o.aspd*o.combo[P.ci].h),0,1)),Math.cos(yw)*P.lunge*(1-clamp(P.t/(o.combo[P.ci].d/o.aspd*o.combo[P.ci].h),0,1))];const root=fo.vel?[P.p[0]+fo.vel[0],0,P.p[2]+fo.vel[1]]:P.p;FT.step(dt,root,yw,st,[P.v[0]*.6,P.v[1]*.6],{...fo,lead:fo.vel?0:.5});for(const s of['L','R']){const f=FT.f[s],l=loc(f.w,gy(f.w[0],f.w[2])+f.h);const back=clamp((-l[2]-.24)*1.9,0,.85);feet[s]={p:l,y:wrapA(f.y-yaw),k:Math.max(f.k,P.st==='dead'&&s==='R'?1.15:back)}}}
  // 死亡时单膝跪地
  if(P.st==='dead'){feet.R.p[1]=.02}
  const root=M.trs(P.p[0],ry,P.p[2],0,yaw,0);bp.dt=dt;
  // 左腕：手臂先走，手掌后到，停下时再甩一下
  {const p=x.lh,q=this.hp0||p,vl=dt>0&&!fr?V.mul(V.sub(p,q),1/dt):[0,0,0],k=P.st==='seal'||P.st==='skill'?.35:1;this.hp0=p.slice();const t=[clamp(vl[2]*.17+vl[1]*.05,-.65,.65)*k,0,clamp(-vl[0]*.15,-.50,.50)*k];for(let j=0;j<3;j++){if(dt>0){const w=15,f=1+2*dt*.42*w,o2=w*w*dt,z2=1/(f+dt*o2);this.wv[j]=(this.wv[j]+o2*(t[j]-this.wl[j]))*z2;this.wl[j]+=this.wv[j]*dt}if(fr)this.wl[j]=this.wv[j]=0}
   x.lt=[x.lt[0]+this.wl[0]+.035*Math.sin(T*.8),x.lt[1]+.05*Math.sin(T*.53+1),x.lt[2]+this.wl[2]+.045*Math.sin(T*.67+.5)];}if(fr)bp.sink=0;bp.solve(x,feet,root);
  // —— 附属骨骼：刀、袖口、刀鞘、斗笠各自有滞后 ——
  const J=bp.J,lm=bp.lm,hr=bp.R.haR,pa=V.add(bp.P.wrR,Q3.v(hr,V.sub(J.paR,J.wrR)));bp.put(HB.sw,hr,J.paR,pa);
  for(const[i,s]of[[0,'L'],[1,'R']]){const w=M.pt(root,bp.P['wr'+s]),l=this.lh[i]||w,vel=dt>0?V.mul(V.sub(w,l),1/dt):[0,0,0];this.lh[i]=w;const cy=Math.cos(-yaw),sy=Math.sin(-yaw),v=[cy*vel[0]+sy*vel[2],vel[1],-sy*vel[0]+cy*vel[2]],c=this.cuff[i],cv=this.cv[i];for(let j=0;j<3;j++){const t=clamp(-v[j]*.021,-.115,.115)+(j===1?-.022:0)+Math.sin(T*(5+j)+i*2)*.004;if(dt>0){const a=(t-c[j])*420-cv[j]*24;cv[j]+=a*dt;c[j]+=cv[j]*dt}c[j]=clamp(c[j],-.135,.135)}const f=lm[HB['fo'+s]].slice();f[12]+=c[0];f[13]+=c[1];f[14]+=c[2];lm[HB['cu'+s]]=f}
  {const w=this.acc[0]*.0016;for(let j=0;j<2;j++){const t=j?clamp(this.turn*.012,-.10,.10):clamp(w+x.hp[1]*.05,-.10,.10);this.hv[j]+=((t-this.hat[j])*260-this.hv[j]*17)*dt;this.hat[j]+=this.hv[j]*dt}const R=Q3.mul(bp.R.hea,Q3.e(this.hat[0],0,this.hat[1])),piv=[0,1.80,.0];bp.put(HB.hat,R,piv,V.add(bp.P.hea,Q3.v(bp.R.hea,V.sub(piv,J.hea))));}
  // 手指、脚趾、眼皮、玉佩
  const pin=(bn,R,piv,par)=>bp.put(bn,R,piv,M.pt(lm[par],piv)),Hl=bp.R.haL,PL=J.paL;
  this.gs=damp(this.gs||0,this.gr,14,dt);for(const[b,z,k]of[[HB.r0,.026,.40],[HB.r1,-.018,.26]])pin(b,Q3.mul(bp.R.haR,Q3.e(0,0,-this.gs*k)),[-PL[0]-.010,PL[1]+.010,PL[2]+z],HB.haR);
  {const f=this.fc,v=this.fv,md=P.st==='idle'||P.st==='run'?1:.25,op=P.st==='idle'&&loco===0?Math.exp(-((((this.idle%9)-5.2)/.7)**2)):0;LF.forEach(([z,L],q)=>{const fl=q<2?x.fl[0]:x.fl[1],free=fl>0?1:0,ph=T*1.15-q*.55,ww=op*Math.max(0,Math.sin((this.idle%9-4.4)*1.9-q*.35)),t=fl+free*md*([-.16,-.03,-.02,.10][q]+.085*Math.sin(ph)+.05*Math.sin(T*.47+q*1.3)-ww*.55)+free*clamp(this.wv[0]*.9,-.25,.35);
    // 每根手指自己带惯性，从食指到小指依次跟上
    if(fr){f[q]=t;v[q]=0}else if(dt>0){const w=(P.st==='idle'?11:19)-q*1.6,k=1+1.2*dt*w,o2=w*w*dt,z2=1/(k+dt*o2);v[q]=(v[q]+o2*(t-f[q]))*z2;f[q]+=v[q]*dt}
    const c=f[q],R1=Q3.mul(Hl,Q3.e(0,(1.5-q)*.05*(1-clamp(c,0,1)),-c)),R2=Q3.mul(R1,Q3.e(0,0,-clamp(c*1.08+.10,-.08,1.65)));pin(HB['f'+q],R1,[PL[0]+.004,PL[1]+.004,PL[2]+z],HB.haL);pin(HB['g'+q],R2,[PL[0]+.002,PL[1]-L*.44,PL[2]+z],HB['f'+q])});
   const c=clamp(f[1],0,1.3);pin(HB.thb,Q3.mul(Hl,Q3.e(-.10+.22*c,0,.10-.26*c+.03*Math.sin(T*.9))),[PL[0]-.004,PL[1]+.046,PL[2]+.032],HB.haL)}
  for(const s of['L','R']){const f=feet[s],k=f.k||0;pin(HB['to'+s],Q3.e(k>0?Math.min(.12,k*.1):k*1.25,f.y||0,0),[J['an'+s][0],.014,.082],HB['ft'+s])}
  bp.done();
  // —— 布料 ——
  const gs=smooth(.45,1,Math.sin(T*.37+1)*Math.cos(T*.23))*(sp<1?1:.25)+(o.calm?.38:0),pel=bp.w[HB.pel],wx=Math.sin(T*.7)*.5+.8,gu=.6+.4*Math.sin(T*1.9)*Math.sin(T*.47+2),up=P.st==='skill'?9*Math.exp(-P.t*4):0,wind=[wx*2.1*gu+gs*(6.4+1.4*Math.sin(T*2.7))+(o.wind?o.wind[0]:0),up+.2+gs*1.3,1.5*gu-gs*2.4+(o.wind?o.wind[2]:0),T];
  {const k=(sp<1&&P.st!=='dead'?1:.30)*(5.6+1.6*Math.sin(T*1.3)+.9*Math.sin(T*2.9+1)),lx=.80,lz=-.62,c=Math.cos(yaw),s=Math.sin(yaw);wind[0]+=(c*lx+s*lz)*k;wind[1]+=.16*k;wind[2]+=(-s*lx+c*lz)*k}
  if(fr)this.robe.reset(pel);
  const pw=[pel[12]+pel[4]*1.12,pel[13]+pel[5]*1.12,pel[14]+pel[6]*1.12],pd=this.pw&&!fr?V.sub(pw,this.pw):[0,0,0];this.pw=pw;const m1=V.mul(pd,sp>12?.93:.868),cp=(a,b2,r)=>[bp.wp(a),bp.wp(b2),r],caps=[cp('thL','knL',.122),cp('knL','anL',.100),cp('thR','knR',.122),cp('knR','anR',.100)];for(const s of['L','R']){const x=J['an'+s][0],kw=bp.wp('kn'+s);caps.push([kw,kw,.155],[bp.at(HB['ft'+s],[x,.050,-.055]),bp.at(HB['ft'+s],[x,.040,.150]),.098])}const dyaw=wrapA(yaw-(this.wy??yaw));this.wy=yaw;this.caps=caps;if(dt>0)this.robe.step(dt,pel,m1,caps,wind,ry+.02,dyaw*.78);
  // 头发、飘带：先挂到骨骼上，再各自模拟
  const back=[-Math.sin(yaw)*(1.2+sp*.62),.9+Math.min(6.5,sp*.80),-Math.cos(yaw)*(1.2+sp*.62)],w2=V.add(wind,back),wh=[wind[0]*.62+back[0]*.75,wind[1]*.5+back[1]*.42,wind[2]*.62+back[2]*.75],tc=[[M.pt(bp.w[HB.pel],[0,1.06,-.006]),M.pt(bp.w[HB.che],[0,1.50,-.020]),.128],[bp.wp('shL'),bp.wp('shL'),.092],[bp.wp('shR'),bp.wp('shR'),.092]],tb=[tc[0]];
  for(const R of this.ropes){const m=bp.w[R.b],a=M.pt(m,R.at),d=[m[0]*R.dir[0]+m[4]*R.dir[1]+m[8]*R.dir[2],m[1]*R.dir[0]+m[5]*R.dir[1]+m[9]*R.dir[2],m[2]*R.dir[0]+m[6]*R.dir[1]+m[10]*R.dir[2]];if(fr||!R.a)R.r.reset(a,d);const mv2=R.a&&!fr?V.mul(V.sub(a,R.a),R.k===1?.70:R.k===2?.55:.80):[0,0,0];R.a=a;if(dt>0)R.r.step(dt,a,V.norm(d),mv2,R.k===0?wh:w2,T,R.k===0?tc:R.k===1?tb:null)}
  this.skin2();this.fresh=0}
 // 布和飘带直接按粗网格写进显存，切面由着色器求
 skin2(){const{NU,NV,co,ro,RW}=this,p=this.robe.p,f=this.dyn.f,s8=this.dyn.s,N=NU*NV,B=this.sm||(this.sm=new Float32Array(N*3)),Nm=this.nm||(this.nm=new Float32Array(N*3)),jt=this.jt;
  for(let j=0;j<NV;j++){const r=Math.min(ro-2,RW[j]|0),t0=RW[j]-r;for(let i=0;i<NU;i++){const k=(j*NU+i)*2,t=clamp(r+t0+jt[k+1],0,ro-1),r2=Math.min(ro-2,t|0),u=t-r2,a=(r2*co+i)*3,b=a+co*3,o=(j*NU+i)*3;for(let q=0;q<3;q++)B[o+q]=p[a+q]+(p[b+q]-p[a+q])*u}}
  for(let j=0;j<NV;j++){const a=j*NU*3,b=a+(NU-1)*3;for(let q=0;q<3;q++)B[b+q]=B[a+q]}
  const nor=()=>{for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const o=(j*NU+i)*3,l=i?o-3:o+(NU-2)*3,r=i<NU-1?o+3:o-(NU-2)*3,u=j?o-NU*3*(j===8?2:1):o,d=j<NV-1?o+NU*3*(j===7?2:1):o,ax=B[r]-B[l],ay=B[r+1]-B[l+1],az=B[r+2]-B[l+2],bx=B[d]-B[u],by=B[d+1]-B[u+1],bz=B[d+2]-B[u+2],x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,L=Math.sqrt(x*x+y*y+z*z)||1;Nm[o]=x/L;Nm[o+1]=y/L;Nm[o+2]=z/L}};nor();
  const m=this.bp.w[HB.pel];if(!this.sgn){let s=0;for(let v=NU;v<N;v++){const o=v*3;s+=Nm[o]*(B[o]-m[12]-m[4]*1.)+Nm[o+2]*(B[o+2]-m[14]-m[6]*1.)}this.sgn=s<0?-1:1}const sg=this.sgn;
  for(let v=0;v<N;v++){const o=v*3,h=(jt[v*2]+(v>=8*NU?.004:0))*sg;B[o]+=Nm[o]*h;B[o+1]+=Nm[o+1]*h;B[o+2]+=Nm[o+2]*h}
  // 避开腿，深蹲时膝盖不会戳出来
  for(const[A,C,R0]of this.caps){const R=R0*1.02,dx=C[0]-A[0],dy=C[1]-A[1],dz=C[2]-A[2],dd=dx*dx+dy*dy+dz*dz||1;for(let v=NU*2;v<N;v++){const o=v*3,x=B[o]-A[0],y=B[o+1]-A[1],z=B[o+2]-A[2],t=clamp((x*dx+y*dy+z*dz)/dd,0,1),ex=x-dx*t,ey=y-dy*t,ez=z-dz*t,l=ex*ex+ey*ey+ez*ez;if(l<R*R){const s=(ex*Nm[o]+ey*Nm[o+1]+ez*Nm[o+2])*sg,L=Math.sqrt(l)||1e-5;if(s<-.3*L){const k=sg*(R+L)*.9;B[o]+=Nm[o]*k;B[o+1]+=Nm[o+1]*k;B[o+2]+=Nm[o+2]*k}else{const k=(R-L)/L;B[o]+=ex*k;B[o+1]+=ey*k;B[o+2]+=ez*k}}}}
  for(let v=0;v<N;v++){const o=v*3,g=v*9,b=v*36+32;f[g]=B[o];f[g+1]=B[o+1];f[g+2]=B[o+2];s8[b]=Nm[o]*sg*127;s8[b+1]=Nm[o+1]*sg*127;s8[b+2]=Nm[o+2]*sg*127}
  // 飘带：中间一道折，末端斜着收尖
  for(const R of this.ropes){const q=R.r.p,n=R.r.n,mt=this.bp.w[R.b];let ux=mt[4],uy=mt[5],uz=mt[6];
   for(let j=0;j<R.m;j++){const e=j===n,i=Math.min(n-1,j),a=Math.max(0,i-1)*3,c=Math.min(n-1,i+1)*3,o=i*3,t=i/(n-1);let dx=q[c]-q[a],dy=q[c+1]-q[a+1],dz=q[c+2]-q[a+2];const L=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;dx/=L;dy/=L;dz/=L;const k=ux*dx+uy*dy+uz*dz;ux-=dx*k;uy-=dy*k;uz-=dz*k;const M2=Math.sqrt(ux*ux+uy*uy+uz*uz)||1;ux/=M2;uy/=M2;uz/=M2;
    const tw=Math.sin(this.T*1.5+t*3.6+R.r.o.ph)*.60*t+.55*t,ca=Math.cos(tw),sa=Math.sin(tw),wx=dy*uz-dz*uy,wy=dz*ux-dx*uz,wz=dx*uy-dy*ux,sx=ux*ca+wx*sa,sy=uy*ca+wy*sa,sz=uz*ca+wz*sa,vx=dy*sz-dz*sy,vy=dz*sx-dx*sz,vz=dx*sy-dy*sx,W=R.w*(e?.06:j===0?.55:1-.25*t),up=e?R.w*.8:0,ln=e?.10:0;
    for(let c=0;c<3;c++){const w=(c-1)*W+up,h=c===1&&!e?.010:0,g=(R.o+j*3+c)*9,b=(R.o+j*3+c)*36+32;f[g]=q[o]+sx*w+vx*h+dx*ln;f[g+1]=q[o+1]+sy*w+vy*h+dy*ln;f[g+2]=q[o+2]+sz*w+vz*h+dz*ln;s8[b]=vx*127;s8[b+1]=vy*127;s8[b+2]=vz*127}}}
  G.upd(this.dyn)}
 // 残影：把当前姿势、衣摆和头发一起存下来
 ghost(){const d=this.gpool[this.gi++%this.gpool.length];d.f.set(this.dyn.f);G.upd(d);return[{mesh:this.mesh,bones:this.bp.mat.slice()},{mesh:d,bones:IDM}]}
 parts(){return[{mesh:this.mesh,bones:this.bp.mat},{mesh:this.dyn,bones:IDM}]}
 blade(t){return this.bp.at(HB.sw,[-HJ.paL[0],HJ.paL[1]-.01,HJ.paL[2]+t])}
}

