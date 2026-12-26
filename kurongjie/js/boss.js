'use strict';
// ===== 千年树妖：全身由老根缠成的巨怪。一侧枯死生角，一侧还长着活树 =====
const BB={pel:0,spi:1,che:2,nec:3,hea:4,jaw:5,upL:6,foL:7,haL:8,fgL:9,upR:10,foR:11,haR:12,fgR:13,thL:14,snL:15,ftL:16,thR:17,snR:18,ftR:19};
const BJ={pel:[0,6.0,-.1],spi:[0,6.9,-.1],che:[0,8.5,-.05],nec:[0,10.6,.65],hea:[0,10.9,1.15],shL:[3.05,10.15,0],elL:[4.45,7.35,-.10],wrL:[4.85,4.35,.95],paL:[4.95,3.35,1.30],thL:[1.25,5.7,0],knL:[1.85,3.25,.55],anL:[2.0,.85,-.10]};
const CORE=[0,8.32,2.02]; // 胸口的光核
Mdl.boss=()=>{const b=new MB(177),R=b.R,B=BB,J=BJ,WD=[0x574a3e,0x62554a,0x4b4038,0x6a5c4d],LT=0x84705a,OLD=[0x54553f,0x474d38],DK=0x1d1813,GL=0x4dff6a,sm=smooth;b.vr=.05;
 const pal=()=>{const r=R();return r<.13?LT:r<.32?OLD[R()*2|0]:WD[R()*4|0]};
 // 平滑取样
 const cr=(P,t)=>{const n=P.length-1,f=clamp(t,0,1)*n,i=Math.min(n-1,f|0),u=f-i,a=P[Math.max(0,i-1)],c=P[i],d=P[i+1],e=P[Math.min(n,i+2)],u2=u*u,u3=u2*u;return c.map((_,k)=>.5*(2*c[k]+(d[k]-a[k])*u+(2*a[k]-5*c[k]+4*d[k]-e[k])*u2+(3*c[k]-a[k]-3*d[k]+e[k])*u3))};
 // 一根老根：两头收细，中段起伏
 const root=(P,r,o={})=>{const n=(o.n||9)+1,pts=[],rd=[],ao=[];for(let i=0;i<n;i++){const t=i/(n-1);pts.push(cr(P,t));rd.push(Math.max(.012,r*(o.tip?1-t**(o.pw||1.15)*.97:lerp(.62,1,Math.sin(t*PI)**.6))*(1+(R()-.5)*(o.nz??.22))));ao.push(o.ao?lerp(o.ao[0],o.ao[1],t):lerp(.55,1,Math.sin(t*PI)**.5))}b.set({mt:1});b.tube(pts,rd,o.s||9,o.c||pal(),{sm:1,open:!o.tip&&!o.cap,uk:2,aoT:ao,sway:o.sway,rib:o.rib??.07,cull:o.ax?(p,n)=>{const c=o.ax(p),d=V.sub(p,c);return V.dot(V.norm(d),V.norm(n))<-.42}:null});b.set({mt:0})};
 // 一段肢体：暗色芯子，外面缠一圈根
 const limb=(P,n,sr,o={})=>{const N=(o.N||8)+2,st=[];let up=o.up||[0,0,1];for(let j=0;j<N;j++){const t=j/(N-1),c=cr(P,t),d=V.norm(V.sub(cr(P,Math.min(1,t+.04)).slice(0,3),cr(P,Math.max(0,t-.04)).slice(0,3)));let x=V.norm(V.cross(up,d));const y=V.cross(d,x);up=y;st.push([c,x,y])}
  b.set({mt:1});b.tube(st.map(s=>s[0].slice(0,3)),st.map(s=>s[0][3]*.80),9,DK,{sm:1,aoT:st.map(()=>.35)});b.set({mt:0});
  for(let i=0;i<n;i++){const a0=(i+R()*.55)/n*6.2832,tw=(o.tw||.6)*(.6+R()*.8)*(i%3===2?-.7:1),w1=.16+R()*.30,ph=R()*6,k=2+R()*3,thin=i%5===4,rr=sr*(thin?.42:.78+R()*.55),t0=R()*.07,t1=1-R()*.07,pts=[],rd=[],ao=[],M2=N;for(let j=0;j<M2;j++){const t=lerp(t0,t1,j/(M2-1)),f=t*(N-1),q=Math.min(N-2,f|0),u=f-q,A=st[q],D=st[q+1],c=V.mix(A[0],D[0],u),x=V.norm(V.mix(A[1],D[1],u)),y=V.norm(V.mix(A[2],D[2],u)),a=a0+tw*t+w1*Math.sin(k*t+ph),r=c[3]*(thin?1.08:.90+.14*Math.sin(t*5+ph*2));pts.push(V.add(c.slice(0,3),V.add(V.mul(x,Math.cos(a)*r),V.mul(y,Math.sin(a)*r))));const e=Math.sin(j/(M2-1)*PI)**.5;rd.push(rr*lerp(.45,1,e)*(1+(R()-.5)*.24));ao.push(lerp(.45,thin?1:.92,e))}b.set({mt:1});b.tube(pts,rd,thin?5:9,thin?OLD[i%2]:pal(),{sm:1,open:1,uk:2,aoT:ao,rib:.08,cull:(p,n,t)=>{const c=cr(P,lerp(t0,t1,t)).slice(0,3);return V.dot(V.norm(V.sub(p,c)),V.norm(n))<-.40}});b.set({mt:0})}};
 // 裂缝里的绿光：杏仁形亮核，两侧有根包边
 const eye=(c,n,u,L,W)=>{n=V.norm(n);u=V.norm(V.sub(u,V.mul(n,V.dot(u,n))));const s=V.cross(u,n);b.set({em:L>.6?.36:.5,mt:0});b.vr=.02;const m=8;for(let i=0;i<m;i++){const f=t=>{const a=t/m*6.2832;return V.add(c,V.add(V.mul(u,Math.cos(a)*L),V.mul(s,Math.sin(a)*W*(1-.35*Math.abs(Math.cos(a))))))};b.tri(V.add(c,V.mul(n,W*.55)),f(i),f(i+1),GL)}b.set({em:0});b.vr=.05;for(const q of[-1,1])root([V.add(c,V.mul(u,L*1.35)),V.add(V.add(c,V.mul(u,L*.5)),V.add(V.mul(s,q*W*1.25),V.mul(n,W*.35))),V.add(V.add(c,V.mul(u,-L*.5)),V.add(V.mul(s,q*W*1.25),V.mul(n,W*.35))),V.add(c,V.mul(u,-L*1.4))],W*.42,{n:7,s:6})};
 const horn=(P,r,tw=1)=>{root(P,r,{tip:1,n:10,s:8,ao:[.6,1],c:R()<.5?LT:WD[3],pw:1.0});if(tw)for(let i=0;i<2;i++){const t=.35+i*.24,p=cr(P,t),d=V.norm(V.sub(cr(P,t+.1),p)),a=V.norm(V.add(d,[(R()-.5)*1.7,.3+R()*.4,(R()-.5)*1.7])),l=.45+R()*.6;root([p,V.add(p,V.mul(a,l*.5)),V.add(p,V.add(V.mul(a,l),[0,l*.35,0]))],r*.34,{tip:1,n:5,s:5,ao:[.8,1]})}};
 const card=(c,n,sz,cell,col,sway=.2)=>{n=V.norm(n);const u=V.norm(V.add([0,1,0],[(R()-.5)*.9,0,(R()-.5)*.9])),r=V.norm(V.cross(u,n));b.card(V.add(c,V.mul(u,-sz*.5)),V.mul(r,sz*.5),V.mul(u,sz),cell,col,V.norm(V.add(n,[0,.6,0])),sway*.5,sway)};
 // 嵌在身上的旧剑：以前来挑战的人留下的
 const sword=(p,d,L)=>{d=V.norm(d);const e=V.add(p,V.mul(d,L*.62)),h=V.add(p,V.mul(d,L)),s=V.norm(V.cross(d,[.3,.2,1]));b.set({mt:0,gl:.5});b.tube([V.add(p,V.mul(d,-.3)),e],[.085,.10],4,R()<.5?0x7f8c90:0x75614e,{sq:.28});b.set({gl:0});b.box(e,[.42,.09,.12],0x8a7034,{rz:Math.atan2(-d[0],d[1])});b.tube([e,h],[.045,.05],6,0x4a241f);b.ico(h,.075,0x8a7034,{jit:0});b.tube([h,V.add(h,[.1,-.35,.05]),V.add(h,[.12,-.75,.1])],[.03,.05,.07],4,0xa8342a,{sway:.45})};
 const mir=p=>[-p[0],p[1],p[2],...p.slice(3)];
 // ===== 躯干 =====
 const TS=p=>p[1]<7.25?[B.pel,B.spi,sm(6.2,7.2,p[1])]:[B.spi,B.che,sm(7.8,9.0,p[1])];b.skin=TS;
 {const Y=[[5.1,1.10,.95,-.1],[6.0,1.32,1.06,-.1],[6.9,1.12,.92,-.1],[7.8,1.52,1.12,-.05],[8.8,2.12,1.36,0],[9.7,2.62,1.50,0],[10.35,2.35,1.38,.0],[10.85,1.35,1.05,.25]],at=(t,a,k)=>{const c=cr(Y,t);return[Math.sin(a)*c[1]*k,c[0],c[3]+Math.cos(a)*c[2]*k]};
  b.set({mt:1});for(let j=0;j<9;j++)for(let i=0;i<14;i++){const q=(j,i)=>at(j/9,i/14*6.2832,.86);b.quad(q(j,i),q(j,i+1),q(j+1,i+1),q(j+1,i),DK,null,{ao:[.3,.3,.3,.3]})}b.set({mt:0});
  const n=30;for(let i=0;i<n;i++){const a0=(i+R()*.6)/n*6.2832,tw=(R()-.5)*.9,w1=.10+R()*.18,ph=R()*6,k=3+R()*3,P=[];for(let j=0;j<10;j++){const t=lerp(R()*.05,.97,j/9);P.push(at(t,a0+tw*t+w1*Math.sin(k*t+ph),.93+.10*Math.sin(t*6+ph)))}root(P,.20+R()*.13,{n:10,ax:p=>[0,p[1],-.05]})}}
 // 胸前交叉的大根
 for(const s of[-1,1])for(let k=0;k<4;k++){const z=((k*2+(s>0?1:0))%3)*.11,y=-k*.40;root([[s*2.75,10.25+y*.3,.75],[s*1.75,9.55+y*.75,1.52+z],[s*.55,8.75+y*.95,1.66+z],[-s*.55,7.95+y*.85,1.42+z],[-s*1.15,7.05+y*.6,.95],[-s*1.25,6.3+y*.4,.5]],.30-.035*k,{n:14,s:8,c:k===1?LT:undefined})}
 for(const s of[-1,1]){for(let k=0;k<4;k++)root([[s*(.30+.12*k),10.25-.1*k,1.05],[s*(1.05+.18*k),9.75-.28*k,1.55],[s*(1.95+.10*k),8.95-.30*k,1.30],[s*(2.10-.05*k),8.05-.30*k,.65],[s*(1.6-.05*k),7.2-.2*k,.2]],.22,{n:10});
  for(let k=0;k<3;k++)root([[s*(.16+.30*k),8.0-.1*k,1.28-.10*k],[s*(.20+.32*k),7.2,1.06-.12*k],[s*(.14+.30*k),6.3,1.06-.12*k],[s*(.10+.26*k),5.3,.95-.1*k]],.15,{n:8})}
 // 腰下垂根
 b.skin=null;b.set({b:B.pel});for(let i=0;i<13;i++){const a=i/13*6.2832+.2,x=Math.sin(a)*1.25,z=-.1+Math.cos(a)*1.05,l=1.3+R()*1.5;root([[x,6.2,z],[x*1.12,5.4,z*1.15],[x*1.05+(R()-.5)*.4,5.4-l*.5,z*1.1],[x+(R()-.5)*.6,5.4-l,z]],.17,{tip:1,n:8,s:6,sway:.35})}
 b.skin=TS;eye([0,8.32,2.00],[0,.04,1],[.30,1,0],.74,.33);eye([-.62,7.22,1.18],[-.4,0,1],[.25,1,0],.34,.13);eye([.55,7.02,1.16],[.4,0,1],[-.3,1,0],.30,.12);eye([.1,6.35,1.10],[0,0,1],[.2,1,0],.30,.11);eye([1.75,8.75,1.42],[.7,.1,1],[.5,1,0],.36,.13);eye([-1.85,9.05,1.45],[-.7,.1,1],[-.5,1,0],.40,.14);
 // ===== 肩、臂、爪 =====
 for(const s of[-1,1]){const k=s>0?'L':'R',m=p=>[s*p[0],...p.slice(1)],SH=m(J.shL),EL=m(J.elL),WR=m(J.wrL),PA=m(J.paL),UP=B['up'+k],FO=B['fo'+k],HA=B['ha'+k],FG=B['fg'+k],d1=V.norm(V.sub(EL,SH)),d2=V.norm(V.sub(WR,EL)),live=s>0;
  b.skin=p=>[B.che,UP,sm(-1.15,.75,V.dot(V.sub(p,SH),d1)+Math.max(0,(Math.abs(p[0])-3.0))*.35)];
  limb([[1.7,10.15,-.15,.95],[2.7,10.55,-.05,1.22],[3.55,10.05,.0,1.22],[3.95,9.0,-.03,1.0]].map(m),16,.27,{tw:1.1});
  for(let i=0;i<5;i++){const a=i*1.25;root([[1.2,10.3+.15*Math.sin(a),-.7+.35*i],[2.3,11.15+.12*Math.cos(a),-.75+.36*i],[3.6,10.95,-.6+.30*i],[4.35,9.9,-.35+.18*i]].map(m),.24,{n:9})}
  // 枝角：枯侧更长更凶，活侧短些，被叶子盖住
  const hl=live?.78:1.12,H=(P,r,t)=>horn(P.map((p,i)=>m(i?V.add(P[0],V.mul(V.sub(p,P[0]),hl)):p)),r,t);
  H([[2.9,11.2,-.25],[3.45,12.3,-.55],[3.45,13.5,-.65],[2.85,14.5,-.45],[2.95,15.4,-.05]],.44,1);H([[3.8,10.8,-.35],[4.9,11.5,-.75],[5.8,12.4,-.75],[6.7,12.45,-.35]],.34,1);H([[2.1,11.1,.35],[2.15,12.1,.65],[1.65,12.9,.75],[1.75,13.6,.95]],.25,0);H([[3.2,11.1,-.9],[3.7,12.0,-1.6],[4.5,13.0,-1.9],[4.6,14.0,-1.7]],.30,1);
  b.skin=p=>{const e=V.dot(V.sub(p,EL),d2);return e>-1.1?[UP,FO,sm(-.62,.55,e)]:[B.che,UP,sm(-1.15,.75,V.dot(V.sub(p,SH),d1))]};
  limb([[3.35,9.85,0,.98],[3.95,8.65,-.05,.88],[4.42,7.45,-.10,.80]].map(m),12,.24,{tw:.8});eye(m([4.55,8.75,.62]),m([.75,.1,.8]),[.1,1,0],.40,.14);
  b.skin=p=>{const e=V.dot(V.sub(p,WR),d2);return e>-1.4?[FO,HA,sm(-.45,.40,e)]:[UP,FO,sm(-.62,.55,V.dot(V.sub(p,EL),d2))]};
  limb([[4.40,7.65,-.12,.80],[4.62,6.65,.20,1.14],[4.76,5.55,.55,1.16],[4.85,4.45,.92,.90]].map(m),16,.27,{tw:-.9,N:10});eye(m([5.05,6.35,1.18]),m([.45,.2,1]),[0,1,-.3],.52,.18);eye(m([5.75,5.45,.75]),m([1,.1,.3]),[0,1,-.3],.42,.14);
  b.skin=p=>[UP,FO,sm(-.75,.70,V.dot(V.sub(p,EL),d2))];limb([[4.05,8.55,-.05,.86],[4.40,7.62,-.12,.94],[4.62,6.55,.20,1.12]].map(m),9,.22,{tw:.5,N:7});b.skin=p=>{const e=V.dot(V.sub(p,WR),d2);return e>-1.4?[FO,HA,sm(-.45,.40,e)]:[UP,FO,sm(-.62,.55,V.dot(V.sub(p,EL),d2))]};
  H([[4.95,7.35,-.55],[5.75,7.85,-1.15],[6.15,8.9,-1.40],[5.75,9.9,-1.25]],.36,1);H([[5.45,6.35,-.25],[6.25,6.65,-.65],[6.75,7.45,-.75]],.25,0);H([[4.6,7.3,-.85],[4.7,7.7,-1.7],[4.9,8.5,-2.2]],.24,0);
  // 掌与四爪一拇
  const f=V.norm(m([.10,-.94,.33])),bk=[s,0,0],wv=V.norm(V.cross(f,[1,0,0])),KN=V.add(PA,V.mul(f,.35));b.skin=p=>{const e=V.dot(V.sub(p,KN),f);return e>.05?[HA,FG,sm(.05,.62,e)]:[FO,HA,sm(-.45,.40,V.dot(V.sub(p,WR),d2))]};
  limb([[4.85,4.60,.86,.84],[4.93,3.80,1.14,.82],[4.99,3.05,1.40,.64]].map(m),11,.22,{tw:.3,N:7});
  for(let i=0;i<4;i++){const q=(i-1.5),b0=V.add(V.add(PA,V.mul(wv,q*.44)),V.mul(f,.10)),pt=(l,c,w)=>V.add(b0,V.add(V.add(V.mul(f,l),V.mul(bk,-c)),V.mul(wv,q*w)));root([pt(-.2,-.05,0),pt(.55,-.12,.10),pt(1.15,.05,.17),pt(1.6,.32,.20)],.27,{n:7,s:8,cap:1,ao:[.6,1]});b.ico(pt(.62,-.12,.11),.26,WD[3],{d:1,s:[1,.8,1],jit:.12});b.set({mt:1});b.tube([pt(1.25,.10,.18),pt(1.6,.28,.21),pt(2.05,.62,.23),pt(2.42,1.10,.22)],[.23,.20,.12,.012],7,0xb39468,{sm:1,uk:2});b.set({mt:0});b.tube([pt(1.22,.08,.18),pt(1.34,.13,.19)],[.27,.26],8,WD[1],{sm:1,open:1})}
  {const b0=V.add(V.add(PA,V.mul(wv,.55)),V.mul(f,-.35)),pt=(l,c,w)=>V.add(b0,V.add(V.add(V.mul(f,l),V.mul(bk,-c)),V.mul(wv,w)));root([pt(-.1,.1,-.1),pt(.35,.35,.45),pt(.85,.75,.68)],.26,{n:6,s:8,cap:1});b.set({mt:1});b.tube([pt(.7,.62,.64),pt(1.1,1.0,.72),pt(1.35,1.5,.68)],[.21,.14,.012],7,0xb39468,{sm:1,uk:2});b.set({mt:0})}}
 // ===== 腿与根足 =====
 for(const s of[-1,1]){const k=s>0?'L':'R',m=p=>[s*p[0],...p.slice(1)],TH=m(J.thL),KN=m(J.knL),AN=m(J.anL),T=B['th'+k],N=B['sn'+k],F=B['ft'+k],d1=V.norm(V.sub(KN,TH)),d2=V.norm(V.sub(AN,KN));
  b.skin=p=>{const e=V.dot(V.sub(p,KN),d2);return e>-1.0?[T,N,sm(-.55,.50,e)]:[B.pel,T,sm(-.85,.75,V.dot(V.sub(p,TH),d1))]};limb([[1.10,6.15,0,1.18],[1.50,4.95,.25,1.22],[1.84,3.45,.52,.88]].map(m),15,.27,{tw:.8});eye(m([2.35,4.95,1.18]),m([.6,.1,1]),[.1,1,0],.46,.16);horn([[2.05,3.7,1.15],[2.5,4.15,1.75],[2.65,4.95,1.75]].map(m),.27,0);
  b.skin=p=>[T,N,sm(-.75,.70,V.dot(V.sub(p,KN),d2))];limb([[1.62,4.55,.30,1.10],[1.86,3.42,.52,.96],[1.93,2.35,.32,.98]].map(m),9,.22,{tw:-.5,N:7});b.skin=p=>[B.pel,T,sm(-1.1,.9,V.dot(V.sub(p,TH),d1))];for(let i=0;i<7;i++){const a=(i/6-.5)*3.4;root([[.75+Math.sin(a)*.55,6.9,Math.cos(a)*.95],[1.25+Math.sin(a)*.95,6.0,Math.cos(a)*1.15],[1.5+Math.sin(a)*1.1,4.9,.2+Math.cos(a)*1.15]].map(m),.24,{n:8})}
  b.skin=p=>{const e=p[1];return e<1.7?[N,F,sm(1.35,.55,e)]:[T,N,sm(-.55,.50,V.dot(V.sub(p,KN),d2))]};limb([[1.86,3.50,.52,.88],[1.93,2.50,.34,1.0],[1.98,1.45,.0,.80],[2.0,.60,-.10,.86]].map(m),13,.25,{tw:-.7});
  b.skin=null;b.set({b:F});for(const[a,l]of[[-.95,2.1],[-.38,2.7],[.12,2.9],[.62,2.6],[1.25,2.0],[2.7,1.6],[-2.6,1.7]]){const x=2.0+Math.sin(a)*.3,z=-.1+Math.cos(a)*.3,dx=Math.sin(a),dz=Math.cos(a);root([[x,.95,z],[x+dx*l*.35,.55,z+dz*l*.35],[x+dx*l*.7+dz*.12,.20,z+dz*l*.7],[x+dx*l,-.02,z+dz*l]].map(m),.40,{tip:1,n:8,s:8,ao:[.6,.9]})}}
 // ===== 颈、面具、冠 =====
 b.skin=p=>[B.che,B.hea,sm(-1.0,1.35,p[2]+(p[1]-10.6)*.35)];for(let i=0;i<17;i++){const a=(i/17-.5)*4.6,x=Math.sin(a),y=Math.cos(a);root([[x*1.75,10.35+y*.35,-.75+.55*(1-y)],[x*1.25,11.05+y*.42,-.15+.3*(1-y)],[x*.85,11.35+y*.48,.65],[x*.60,11.45+y*.45,1.25]],.25,{n:8})}
 b.skin=null;b.set({b:B.hea,mt:1});b.vr=.035;
 {const RW=[[12.55,.50,1.50,1.05],[12.18,.78,1.95,1.10],[11.84,.94,2.20,1.24],[11.50,.74,2.00,1.42],[11.12,.63,2.32,1.52],[10.62,.47,2.56,1.74],[10.14,.33,2.66,1.98],[9.80,.19,2.54,2.14]],X=[-1,-.70,-.34,0,.34,.70,1],Zk=[0,.52,.86,1,.86,.52,0],g=RW.map(([y,w,zr,zs])=>X.map((x,i)=>[x*w,y+(i===3?-.03:0)+Math.abs(x)*.05,lerp(zs,zr,Zk[i])]));
  // 面具：整块老木雕成，左右有刀痕，侧面包到脑后
  const ZK=[[0,1],[.34,.86],[.70,.52],[1,0]],mk=(x,v)=>{const[y,w,zr,zs]=crv(RW,v),a=Math.abs(x),k=ipc(ZK,a),cv=.030*Math.abs(Math.sin(a*8.5+v*3))**.6*sm(.06,.25,a)*sm(1,.8,a)*sm(0,.1,v)+.018*Math.sin(v*26+a*3)*gsm(a,.55,.3);return[x*w,y-.03*sm(.10,0,a)+a*.05,lerp(zs,zr,k)-cv+.05*gsm(a,0,.07)*sm(.30,.42,v)*sm(1,.85,v)]};function gsm(x,c,s){return Math.exp(-(((x-c)/s)**2))}
  b.surf((u,v)=>mk(u*2-1,v),22,26,{c:[0,11.4,-.5],col:(u,v)=>{const a=Math.abs(u*2-1),t=.5+.5*Math.sin(a*17+v*9);return[16,8,0].reduce((o,s)=>o|(lerp(0x866c50>>s&255,0xac9068>>s&255,t*.7+.3*(1-a))|0)<<s,0)},uv:(u,v)=>[u*2,v*3.6],ao:(u,v)=>lerp(1,.72,Math.abs(u*2-1)**2)});
  for(const s of[-1,1])b.surf((u,v)=>{const p=mk(s,v),q=[p[0]*.78,p[1]+.1,p[2]-.85];return V.mix(p,q,u)},5,14,{c:[0,11.4,.2],col:0x5d4c3b,uv:(u,v)=>[u*.6,v*3.6],ao:(u,v)=>lerp(.75,.25,u)});
  b.set({mt:0});for(const s of[-1,1]){b.set({em:.62});b.vr=.02;const e=[[.15,11.36,2.16],[.40,11.44,2.02],[.72,11.76,1.70],[.45,11.62,2.02]].map(p=>[s*p[0],p[1],p[2]+.05]);b.quad(...e,0x7dff7a);b.set({em:.30});b.tube([[s*.36,11.36,2.10],[s*.33,11.0,2.18],[s*.22,10.6,2.44],[s*.20,10.3,2.50]],[.035,.028,.020,.006],4,GL);b.set({em:0});b.vr=.05;
   root([[s*.05,11.46,2.34],[s*.42,11.78,2.24],[s*.95,12.30,1.62],[s*1.45,12.95,1.0],[s*1.62,13.75,.72]],.19,{tip:1,n:9,s:8,c:LT,ao:[.9,1]});root([[s*.62,11.36,1.86],[s*.92,11.10,1.35],[s*1.15,11.35,.75],[s*1.5,11.85,.25]],.15,{tip:1,n:7,s:7,ao:[.8,1]});root([[s*.55,10.9,1.86],[s*.80,10.5,1.40],[s*1.05,10.55,.85]],.13,{tip:1,n:6,s:6})}
  // 额间天眼
  b.set({em:.6});b.vr=.02;b.quad([0,12.36,1.86],[-.085,12.08,2.09],[0,11.80,2.29],[.085,12.08,2.09],0x9dff8a);b.set({em:0});b.vr=.05;root([[-.04,12.5,1.75],[-.17,12.08,2.08],[-.06,11.72,2.30]],.07,{n:6,s:6});root([[.04,12.5,1.75],[.17,12.08,2.08],[.06,11.72,2.30]],.07,{n:6,s:6})}
 // 上齿与下颌
 for(const s of[-1,1])for(let i=0;i<4;i++){const t=i/4,x=s*lerp(.20,.50,t),y=lerp(9.86,10.62,t),z=lerp(2.36,1.86,t);b.tube([[x,y+.08,z],[x*.94,y-.26,z+.03]],[.055,.004],5,0xd8c49a,{open:1})}
 b.set({b:B.jaw});for(const s of[-1,1]){root([[s*.58,11.0,1.15],[s*.50,10.45,1.55],[s*.30,9.95,1.98],[s*.05,9.62,2.26]],.17,{n:8,s:7,cap:1,c:WD[1]});for(let i=0;i<4;i++){const t=i/4,x=s*lerp(.12,.42,t),y=lerp(9.72,10.35,t),z=lerp(2.22,1.72,t);b.tube([[x,y,z],[x*.95,y+.27,z+.04]],[.05,.004],5,0xd8c49a,{open:1})}}b.set({em:.55});b.quad([-.34,10.35,1.62],[.34,10.35,1.62],[.14,9.78,2.05],[-.14,9.78,2.05],GL);b.set({em:0});
 for(let i=0;i<13;i++){const x=(i-6)*.11,l=1.5+R()*1.5-Math.abs(x)*.8;root([[x,10.0+Math.abs(x)*.5,1.92-Math.abs(x)*.55],[x*1.3,9.5,2.15-Math.abs(x)*.5],[x*1.25+(R()-.5)*.2,9.5-l*.5,2.10],[x*1.0+(R()-.5)*.3,9.5-l,1.95]],.095,{tip:1,n:7,s:5,sway:.4,c:i%3?undefined:OLD[1]})}
 // 根冠：向后上方炸开
 b.set({b:B.hea});for(let r=0;r<3;r++)for(let i=0;i<9;i++){const a=(i/8-.5)*2.5+(R()-.5)*.16,x=Math.sin(a),y=Math.cos(a),l=(1.7+R()*1.1+(r===1?.7:0))*(.72+.45*y),bx=[x*.78,12.05+y*.42,1.42-r*.50],d=V.norm([x*.62,.95,-.22-r*.42]);root([bx,V.add(bx,V.mul(d,l*.4)),V.add(bx,V.add(V.mul(d,l*.8),[0,-.02,-.16*l])),V.add(bx,V.add(V.mul(d,l*1.1),[x*.1,.06*l,-.38*l]))],.21-.02*r,{tip:1,n:8,s:7,ao:[.55,1],c:(i+r)%3===0?LT:undefined})}
 // ===== 活侧：背上长出的小树、藤蔓、蘑菇、草叶 =====
 b.skin=null;b.set({b:B.che});const G2=[0x55753a,0x688440,0x44632f,0x7a8c42];root([[1.0,10.2,-1.1],[1.55,11.5,-1.75],[1.25,12.7,-2.1],[2.05,13.9,-2.0]],.46,{n:9,s:9,cap:1});for(const P of[[[1.4,12.2,-2.0],[.6,13.2,-2.3],[.3,14.3,-2.1]],[[1.6,13.1,-2.05],[2.8,13.7,-2.3],[3.6,14.6,-2.0]],[[2.05,13.8,-2.0],[2.2,14.8,-1.9],[1.7,15.6,-1.8]]]){root(P,.20,{tip:1,n:7,s:6});for(let q=0;q<6;q++){const p=cr(P,.55+q*.09);card(V.add(p,[(R()-.5)*1.1,(R()-.2)*.8,(R()-.5)*1.1]),[R()-.5,.8,R()-.2],1.5+R()*.8,'bush'+(q&1),G2[R()*4|0],.45)}}
 for(let i=0;i<16;i++){const a=R()*3.1,x=2.2+R()*1.9,z=-.8+R()*1.9,y=11.15-.35*Math.abs(x-3)-.2*Math.abs(z);card([x,y+.15,z],[.3,1,.3],.8+R()*.7,i%4===3?'fern':'bush'+(i&1),G2[R()*4|0],.25)}
 for(let i=0;i<7;i++){const x=1.8+i*.42,z=.9+(i%3)*.12;b.card([x,10.6-.25*Math.abs(x-3),z],[.45,0,.05],[0,-1.7-R()*1.3,.12],'vine',0x6d8a3c,[0,.4,1],.1,.8)}for(let i=0;i<8;i++){const x=-1.5-R()*2.4,z=-.6+R()*1.6;b.card([x,10.95-.3*Math.abs(x+3),z],[.5,0,.2],[0,-.9-R()*.7,.05],'moss',0x7b7f4e,[0,.6,1],.05,.4)}
 for(let i=0;i<6;i++){const x=2.0+i*.36,y=10.95-.22*Math.abs(x-3),z=.75-.1*i,h=.26+R()*.22;b.tube([[x,y,z],[x+.03,y+h,z+.05]],[.055,.045],6,0xd9cba8,{sm:1});b.lathe([[.001,y+h-.02],[.22,y+h],[.16,y+h+.12],[.001,y+h+.18]],8,(q,j)=>j?0x5ea89a:0x9fdccb,{x:x+.03,z:z+.05,sm:1})}
 for(const s of[-1,1]){b.set({b:B['fo'+(s>0?'L':'R')]});for(let i=0;i<(s>0?9:4);i++){const y=7.2-i*.32,a=-.6+R()*2.2,r=1.18;card([s*(4.6+Math.sin(a)*r*.9),y,.25+Math.cos(a)*r],[s*Math.sin(a),.5,Math.cos(a)],.55+R()*.35,s>0?(i%2?'ros0':'bush0'):'moss',s>0?G2[i%4]:0x7b7f4e,.12)}b.set({b:B['th'+(s>0?'L':'R')]});for(let i=0;i<5;i++){const y=5.6-i*.42,a=-.4+R()*1.6;card([s*(1.5+Math.sin(a)*1.25),y,.25+Math.cos(a)*1.25],[s*Math.sin(a),.5,Math.cos(a)],.55+R()*.3,s>0?'ros0':'moss',s>0?G2[i%4]:0x74794a,.1)}}
 // ===== 红绳黄符与旧剑 =====
 b.skin=TS;{const N=26,P=[];for(let i=0;i<=N;i++){const a=i/N*6.2832;P.push([Math.sin(a)*1.62,7.45+.30*Math.sin(a+.5)-.12*Math.cos(a*2),-.08+Math.cos(a)*1.40])}b.tube(P,.075,6,0x8f3024,{sm:1,open:1});for(let i=0;i<11;i++){const a=(i/11-.5)*4.6,x=Math.sin(a)*1.68,z=-.08+Math.cos(a)*1.47,y=7.40+.30*Math.sin(a+.5)-.12*Math.cos(a*2),t=[Math.cos(a),0,-Math.sin(a)],n=[Math.sin(a),0,Math.cos(a)],w=.20,h=.92,q=(u,v,o)=>V.add([x,y-v*h,z],V.add(V.mul(t,u*w),V.mul(n,(o||0)+v*.10)));b.quad(q(-1,0),q(1,0),q(1,1),q(-1,1),0xd3ae55,[0,0,.5,.5]);for(const[u0,v0,u1,v1]of[[-.55,.16,.55,.21],[-.08,.12,.08,.84],[-.5,.40,.5,.45],[-.6,.62,-.1,.67],[.1,.60,.6,.65],[-.4,.80,.4,.85]])b.quad(q(u0,v0,.012),q(u1,v0,.012),q(u1,v1,.012),q(u0,v1,.012),0x9c2a20,[v0*.5,v0*.5,v1*.5,v1*.5])}}
 b.skin=null;b.set({b:B.che});sword([-2.45,11.35,.35],[-.25,1,.35],1.9);sword([-3.25,11.15,-.1],[-.6,1,.05],1.7);sword([-1.55,9.75,1.45],[-.35,.35,1],1.6);sword([.95,9.35,1.60],[.45,.55,.9],1.5);sword([-1.1,11.0,-1.2],[-.3,1,-.7],2.1);sword([.2,10.8,-1.4],[.15,1,-.8],1.9);sword([-2.1,10.6,-1.3],[-.7,.8,-.7],1.8);b.set({b:B.upR});sword([-4.35,8.9,.55],[-.7,.35,.8],1.5);b.set({b:B.foL});sword([5.25,6.1,1.10],[.4,.5,1],1.5);b.set({b:B.thR});sword([-2.1,4.7,1.25],[-.5,.45,1],1.4);
 return{mesh:G.mesh(b),h:15,biped:1}};
// ===== 树妖的动作 =====
const BREST={hp:[0,-.55,0],hr:[.08,0,0],sr:[.30,0,0],nr:[.14,0,0],rh:[-5.0,3.5,2.0],rb:[-.10,-.92,.38],ru:[-1,0,.12],re:[-.6,.1,-1],lh:[5.0,3.5,2.0],lb:[.10,-.92,.38],lu:[1,0,.12],le:[.6,.1,-1],jw:[.04],cl:[.18,.18]};
const BMIR=q=>{const m=v=>v&&[-v[0],v[1],v[2]],a=v=>v&&[v[0],-v[1],-v[2]];const o={};if(q.hp)o.hp=m(q.hp);if(q.hr)o.hr=a(q.hr);if(q.sr)o.sr=a(q.sr);if(q.nr)o.nr=a(q.nr);for(const[x,y]of[['r','l'],['l','r']])for(const k of['h','b','u','e'])if(q[x+k])o[y+k]=m(q[x+k]);if(q.jw)o.jw=q.jw;if(q.cl)o.cl=[q.cl[1],q.cl[0]];return o};
// 每招两到三个大姿势：蓄力、命中、收势
const BP={
 roar:{hp:[0,-.10,-.2],hr:[-.06,0,0],sr:[-.26,0,0],nr:[-.42,0,0],rh:[-6.5,7.6,1.4],rb:[-.55,.35,.75],ru:[-.7,.1,-.7],lh:[6.5,7.6,1.4],lb:[.55,.35,.75],lu:[.7,.1,-.7],jw:[.62],cl:[-.25,-.25]},
 slamW:{hp:[0,.25,-.9],hr:[-.10,0,0],sr:[-.42,0,0],nr:[-.10,0,0],rh:[-1.7,15.8,-.6],rb:[.05,.75,-.65],ru:[0,.65,.75],re:[-1,.2,.1],lh:[1.7,15.8,-.6],lb:[-.05,.75,-.65],lu:[0,.65,.75],le:[1,.2,.1],jw:[.4],cl:[.5,.5]},
 slamH:{hp:[0,-1.9,1.6],hr:[.34,0,0],sr:[.92,0,0],nr:[.34,0,0],rh:[-1.5,.75,9.2],rb:[0,-.35,.94],ru:[0,.94,.35],re:[-1,.3,-.2],lh:[1.5,.75,9.2],lb:[0,-.35,.94],lu:[0,.94,.35],le:[1,.3,-.2],jw:[.5],cl:[.35,.35]},
 sweepW:{hp:[-.5,-1.1,-.4],hr:[.12,-.38,.02],sr:[.38,-.78,-.10],nr:[.16,.10,0],rh:[-7.6,6.4,-3.2],rb:[-.75,.10,-.65],ru:[-.2,.95,.2],re:[-.4,.5,-1],lh:[2.4,5.2,4.8],lb:[-.3,-.5,.8],lu:[.6,.6,.4],jw:[.35],cl:[-.2,.2]},
 sweepM:{hp:[0,-2.1,1.5],hr:[.36,-.02,0],sr:[.90,-.02,0],nr:[.26,.02,0],rh:[-1.6,1.9,11.0],rb:[.15,-.22,.96],ru:[-.45,.88,.2],re:[-.8,.6,-.2],lh:[5.0,4.6,-.6],lb:[.3,-.8,-.4],lu:[1,0,0],jw:[.6],cl:[-.15,.2]},
 sweepE:{hp:[.6,-1.7,1.0],hr:[.26,.40,-.04],sr:[.66,.72,.12],nr:[.22,-.08,0],rh:[6.4,2.9,6.6],rb:[.92,-.12,.30],ru:[-.1,.98,.1],re:[-.2,.8,-.2],lh:[4.8,5.2,-3.0],lb:[.3,-.6,-.7],lu:[1,0,0],jw:[.4],cl:[.1,.2]},
 rootW:{hp:[-.3,.05,-.4],hr:[-.04,-.18,0],sr:[-.20,-.30,-.06],nr:[.10,.1,0],rh:[-3.4,14.6,1.2],rb:[-.05,.30,.95],ru:[0,.95,-.3],re:[-1,.2,-.1],lh:[4.8,4.2,2.6],jw:[.3],cl:[.1,.2]},
 rootH:{hp:[.2,-2.7,1.2],hr:[.30,.10,0],sr:[.80,.16,.04],nr:[.06,0,0],rh:[-2.4,.25,7.4],rb:[0,-.97,.25],ru:[-.2,.25,.95],re:[-1,.5,-.2],lh:[4.4,1.2,4.6],lb:[.1,-.75,.65],lu:[.5,.6,.6],jw:[.25],cl:[.05,.25]},
 sky:{hp:[0,-.05,-.4],hr:[-.10,0,0],sr:[-.36,0,0],nr:[-.72,0,0],rh:[-5.6,14.9,.8],rb:[-.30,.90,.30],ru:[0,.3,-.95],re:[-1,-.2,-.3],lh:[5.6,14.9,.8],lb:[.30,.90,.30],lu:[0,.3,-.95],le:[1,-.2,-.3],jw:[.66],cl:[-.3,-.3]},
 stompW:{hp:[.9,.15,-.3],hr:[-.06,.08,.10],sr:[-.10,.10,-.18],nr:[.22,0,0],rh:[-6.8,8.6,.2],rb:[-.8,.2,.5],ru:[-.3,.9,-.2],lh:[6.6,9.4,.6],lb:[.8,.3,.5],lu:[.3,.9,-.2],jw:[.45],cl:[-.1,-.1]},
 stompH:{hp:[-.2,-1.7,.7],hr:[.20,0,0],sr:[.52,0,0],nr:[.24,0,0],rh:[-5.6,2.2,3.4],rb:[-.3,-.6,.75],ru:[-.6,.7,.3],lh:[5.6,2.2,3.4],lb:[.3,-.6,.75],lu:[.6,.7,.3],jw:[.5],cl:[.1,.1]},
 beamW:{hp:[0,-.9,-.3],hr:[.14,0,0],sr:[.62,0,0],nr:[.42,0,0],rh:[-1.3,8.6,3.4],rb:[.75,.35,.55],ru:[-.3,.3,.9],re:[-1,-.1,-.1],lh:[1.3,8.6,3.4],lb:[-.75,.35,.55],lu:[.3,.3,.9],le:[1,-.1,-.1],jw:[.1],cl:[.6,.6]},
 beamA:{hp:[0,-.85,1.0],hr:[.02,0,0],sr:[-.10,0,0],nr:[-.10,0,0],rh:[-6.6,6.6,-2.0],rb:[-.6,-.2,-.75],ru:[-.7,.6,.3],re:[-.3,.6,-1],lh:[6.6,6.6,-2.0],lb:[.6,-.2,-.75],lu:[.7,.6,.3],le:[.3,.6,-1],jw:[.62],cl:[-.2,-.2]},
 leapW:{hp:[0,-2.9,-.3],hr:[.30,0,0],sr:[.66,0,0],nr:[.04,0,0],rh:[-5.0,2.6,-3.0],rb:[-.2,-.7,-.7],ru:[-1,0,0],lh:[5.0,2.6,-3.0],lb:[.2,-.7,-.7],lu:[1,0,0],jw:[.15],cl:[.4,.4]},
 leapA:{hp:[0,-.2,.2],hr:[.16,0,0],sr:[-.10,0,0],nr:[.30,0,0],rh:[-3.6,14.2,1.6],rb:[-.1,.6,.8],ru:[0,.8,-.6],re:[-1,.2,0],lh:[3.6,14.2,1.6],lb:[.1,.6,.8],lu:[0,.8,-.6],le:[1,.2,0],jw:[.6],cl:[-.2,-.2]},
 kneel:{hp:[0,-3.1,.5],hr:[.20,0,0],sr:[.74,.06,.04],nr:[.66,.06,0],rh:[-3.4,.7,5.6],rb:[-.1,-.5,.85],ru:[-.3,.85,.4],lh:[4.6,2.0,3.0],lb:[.1,-.9,.4],lu:[1,0,.1],jw:[.30],cl:[.1,.3]},
};
class BossAnim{
 constructor(rigMesh,s){this.mesh=rigMesh;this.s=s;const bp=this.bp=new Biped({...BJ},{...BB},20,{ball:1.05,drop:2.6,shrug:.55,rise:2.6,elbow:[.6,.1,-1]});
  // 手掌的绑定朝向：指尖朝下，掌心朝内
  bp.hb={};this.ax={};for(const k of['L','R']){const sg=k==='L'?1:-1,f=V.norm([sg*.10,-.94,.33]);bp.hb[k]=Q3.T(Q3.look(f,[sg,0,0]));this.ax[k]=V.norm(V.cross(f,[-sg,0,0]))}
  this.ch=new Chan(BREST);this.T=0;this.feet=new Feet({s,thr:1.0,T:.68,lift:1.75,land:(k,f)=>this.land&&this.land(k,f)});this.first=1;this.open=0;this.jolt=0}
 st0(){return{L:[2.15,.55,.18],R:[-2.15,-.45,-.22]}}
 update(e,dt,P,W){this.T+=dt;if(this.first&&!this.feet.f.L)this.feet.reset(e.p,e.yaw,this.st0());const bp=this.bp,ch=this.ch,T=this.T,pos=e.p,yaw=e.yaw,br=Math.sin(T*1.15),b2=Math.sin(T*.47+1);let tg={...BREST},om={all:4.2},ze=.86,st=this.st0(),fo={thr:1.0,T:.68,lead:.85},fy=[0,0],free=0;
  const w=e.st==='wind'?clamp(e.t/e.a.w,0,1):-1,a=e.st==='act'?clamp(e.t/e.a.d,0,1):-1,r=e.st==='rec'?clamp(e.t/e.rt,0,1):-1,K=e.ak,sd=e.side||1,F=q=>sd<0?BMIR(q):q,go=(q,o)=>{tg={...BREST,...q};om=o};
  // 头一直盯着玩家
  const ly=clamp(wrapA(Math.atan2(P.p[0]-pos[0],P.p[2]-pos[2])-yaw),-.75,.75),ld=Math.hypot(P.p[0]-pos[0],P.p[2]-pos[2]),lp=clamp(Math.atan2(9-1.2,ld)*.62,.05,.62);
  if(e.dead){go(BP.kneel,{all:2.2});tg.nr=[.95,0,.10];tg.jw=[.10];st={L:[1.9,1.6,.1],R:[-1.9,-1.9,-.1]};fo={thr:.4,T:.5}}
  else if(e.st==='rise')return this.rise(e,dt,P,W);
  else if(e.st==='rage'){go(BP.roar,{all:4.5,jw:9,nr:6});tg.nr=[-.52+.03*Math.sin(T*31),Math.sin(T*2.2)*.16,0];tg.sr=[-.34+Math.sin(T*27)*.012,Math.sin(T*2.2)*.10,0]}
  else if(e.broken>0){go(BP.kneel,{all:4.6});tg.sr=V.add(tg.sr,[br*.03,0,0]);st={L:[1.9,1.7,.1],R:[-1.9,-1.9,-.1]};fo={thr:.4,T:.4}}
  else if(w>=0||a>=0||r>=0&&r<.72&&K!=='call'){
   if(K==='slam'){if(w>=0&&w<.86)go(BP.slamW,{all:4.6,hp:4});else go(BP.slamH,{all:13,rh:17,lh:17,rb:17,lb:17});st={L:[2.4,1.7,.1],R:[-2.4,-.8,-.2]};fo={thr:.7,T:.5}}
   if(K==='sweep'){if(w>=0&&w<.90)go(F(BP.sweepW),{all:4.8});else if(w>=0||a>=0&&a<.42)go(F(BP.sweepM),{all:15,rh:21,lh:21});else go(F(BP.sweepE),{all:9,rh:12,lh:12});st=sd>0?{L:[2.3,1.9,.1],R:[-2.4,-.7,-.3]}:{L:[2.4,-.7,.3],R:[-2.3,1.9,-.1]};fo={thr:.7,T:.5}}
   if(K==='roots'){if(w>=0&&w<.78)go(BP.rootW,{all:5});else{go(BP.rootH,{all:13,rh:18});tg.sr=V.add(tg.sr,[Math.sin(T*18)*.012,0,0])}st={L:[2.3,1.5,.1],R:[-2.2,-1.5,-.2]};fo={thr:.6,T:.45}}
   if(K==='rain'){go(BP.sky,{all:4.4,jw:8});if(a>=0){tg.rh=V.add(tg.rh,[Math.sin(T*3)*.4,Math.cos(T*3.4)*.3,0]);tg.lh=V.add(tg.lh,[Math.sin(T*3+1)*.4,Math.cos(T*3.4+1)*.3,0]);tg.nr=[-.74+Math.sin(T*24)*.012,Math.sin(T*1.6)*.12,0]}}
   if(K==='wave'){if(w>=0&&w<.93){go(BP.stompW,{all:4.8});fy[1]=smooth(.05,.75,w)*4.6}else{go(BP.stompH,{all:14});fy[1]=w>=0?lerp(4.6,0,smooth(.93,1,w)):0}st={L:[2.3,-.3,.2],R:[-2.0,1.1,-.1]};fo={thr:.8,T:.4}}
   if(K==='call'){go(BP.roar,{all:4.8,jw:9});tg.nr=[-.40+.02*Math.sin(T*30),0,0]}
   if(K==='beam'){if(w>=0&&w<.80)go(BP.beamW,{all:4.6});else if(r<0){go(BP.beamA,{all:8});tg.sr=V.add(tg.sr,[Math.sin(T*26)*.010,0,0])}st={L:[2.5,1.2,.25],R:[-2.5,-.9,-.3]};fo={thr:.8,T:.5}}
   if(K==='leap'){if(w>=0)go(BP.leapW,{all:5.5});else if(a>=0&&a<.80){go(BP.leapA,{all:9});free=1}else go(BP.slamH,{all:16,rh:20,lh:20});if(a>=.8||r>=0)st={L:[2.7,.9,.3],R:[-2.7,.4,-.3]};fo={thr:.6,T:.3}}
   if(K==='claw'){const h=a>=0?a:0,first=a<.5;const G=q=>first?q:BMIR(q);if(w>=0&&w<.82)go(BP.sweepW,{all:6.5});else if(a>=0&&(a<.20||a>.52&&a<.72))go(G(BP.sweepM),{all:17,rh:23,lh:23});else if(a>=0&&a<.52)go({...BP.sweepE,...{lh:[7.2,7.6,-2.4],lb:[.75,.2,-.6],lu:[.2,.95,.2]}},{all:10});else go(G(BP.sweepE),{all:9});st=first?{L:[2.3,1.7,.1],R:[-2.4,-.6,-.3]}:{L:[2.4,-.5,.3],R:[-2.3,2.0,-.1]};fo={thr:.6,T:.34}}
  }else{ // 站立与走动：呼吸、换重心
   const m=e.mv||0;tg.hp=[b2*.22,-.55+br*.10-.15*m,.15*m];tg.sr=[.30+br*.030+.06*m,b2*.05,-b2*.03];tg.rh=[-5.0+b2*.2,3.6+br*.16,2.0-.5*m];tg.lh=[5.0+b2*.2,3.6+br*.16,2.0-.5*m];tg.jw=[.05+.05*Math.max(0,br)];tg.cl=[.18+.10*br,.18-.10*br];
   if(m>.1){const f=this.feet.f,lf=f.L.t<1?Math.sin(f.L.t*PI):0,rt=f.R.t<1?Math.sin(f.R.t*PI):0,k=lf-rt;tg.hp[0]+=-k*.75;tg.hr=[.12,k*.16,-k*.085];tg.sr[1]=-k*.36;tg.sr[2]=k*.15;tg.rh=V.add(tg.rh,[0,Math.abs(k)*.5,k*2.7]);tg.lh=V.add(tg.lh,[0,Math.abs(k)*.5,-k*2.7]);tg.hp[1]+=.30*(lf+rt)-.25}}
  if(!e.dead&&e.st!=='rage'&&!(K==='rain'&&(w>=0||a>=0)))tg.nr=[Math.max(tg.nr[0]*.5,0)+lp*(tg.sr[0]<0?.8:1),ly,tg.nr[2]];
  if(this.first){ch.aim(tg);ch.snap();this.feet.reset(pos,yaw,st);bp.sink=0}
  ch.aim(tg);if(dt>0)ch.step(dt,om,ze);
  // 落脚震动：身体往下一沉
  this.jolt*=Math.exp(-5*dt);
  const FT=this.feet;if(this.first||free){for(const s of['L','R']){const f=FT.f[s],q=st[s],wp=FT.world(pos,yaw,[q[0],q[1],0]);f.w=[wp[0],0,wp[2]];f.y=yaw+q[2];f.t=1;f.h=0;f.k=.5}}else FT.step(dt,pos,yaw,st,e.vel||[0,0],fo);
  const s=this.s,ry=pos[1]+(e.air||0),loc=(w0,h)=>{const dx=(w0[0]-pos[0])/s,dz=(w0[2]-pos[2])/s,c=Math.cos(yaw),q=Math.sin(yaw);return[c*dx-q*dz,h,q*dx+c*dz]},feet={};for(const[i,k]of[[0,'L'],[1,'R']]){const f=FT.f[k],g=clamp((W.height(f.w[0],f.w[2])-pos[1])/s,-.8,.8),l=loc(f.w,free?-.6:g+f.h/s+fy[i]);feet[k]={p:l,y:wrapA(f.y-yaw),k:free?.7:clamp(f.k*.6+(fy[i]>.3?.35:0)+clamp((-l[2]-1.9)*.35,0,.6),-.3,.9)}}
  this.finish(e,dt,feet,ry);this.first=0}
 finish(e,dt,feet,ry){const bp=this.bp,x=this.ch.x,s=this.s;for(const k of['rb','lb','ru','lu'])x[k]=V.norm(x[k]);x.hp[1]-=this.jolt;bp.dt=dt;bp.solve(x,feet,M.trs(e.p[0],ry,e.p[2],0,e.yaw,0,s));x.hp[1]+=this.jolt;
  const J=bp.J,lm=bp.lm,Rj=Q3.mul(bp.R.hea,Q3.e(clamp(x.jw[0],-.05,.85),0,0)),pv=[0,11.05,1.15];bp.put(BB.jaw,Rj,pv,V.add(bp.P.hea,Q3.v(bp.R.hea,V.sub(pv,J.hea))));
  for(const[i,k]of[[1,'L'],[0,'R']]){const an=clamp(x.cl[i],-.6,1.1),u=this.ax[k],c=Math.cos(an),q=Math.sin(an),t=1-c,[a,b,d]=u,Rq=[t*a*a+c,t*a*b+q*d,t*a*d-q*b,t*a*b-q*d,t*b*b+c,t*b*d+q*a,t*a*d+q*b,t*b*d-q*a,t*d*d+c],Rh=bp.R['ha'+k],kn=V.add(J['pa'+k],V.mul(V.norm([k==='L'?.10:-.10,-.94,.33]),.30));bp.put(BB['fg'+k],Q3.mul(Rh,Rq),kn,V.add(bp.P['wr'+k],Q3.v(Rh,V.sub(kn,J['wr'+k]))))}
  bp.done()}
 // 出场：先破土伸出两只爪子，撑着地把身体拔出来，站直，咆哮
 rise(e,dt,P,W){const ch=this.ch,t=e.t+.8,s=this.s,y=e.p[1];let hp,rh,lh,sr,nr,jw=.05,hr=.1,rb=[0,-.45,.9],ru=[0,.9,.45],om={all:9};const up=smooth(1.05,2.75,t),st=smooth(2.55,3.35,t),ro=smooth(3.05,3.5,t);
  hp=[0,lerp(lerp(-15.5,-2.6,up),-.2,st),lerp(.8,-.2,st)];sr=[lerp(.62,-.28,st)+Math.sin(this.T*4)*.02*(1-st),0,Math.sin(t*3.1)*.06*(1-st)];nr=[lerp(lerp(.5,.05,up),-.45,ro),0,0];const g=(t0)=>lerp(-4.5,.55,smooth(t0,t0+.22,t))+Math.sin(clamp((t-t0)/.34,0,1)*PI)*2.6;
  rh=[-3.9,g(.42),5.4];lh=[3.9,g(.80),5.2];if(st>0){rh=V.mix(rh,BP.roar.rh,st);lh=V.mix(lh,BP.roar.lh,st);rb=V.mix(rb,BP.roar.rb,st);ru=V.mix(ru,BP.roar.ru,st)}jw=lerp(.08,.66,ro);const m=v=>[-v[0],v[1],v[2]];
  const tg={...BREST,hp,hr:[lerp(.25,-.05,st),0,0],sr,nr,rh,lh,rb,ru,lb:m(rb),lu:m(ru),jw:[jw],cl:[lerp(.35,-.2,st),lerp(.35,-.2,st)],re:[-1,.5,-.3],le:[1,.5,-.3]};ch.aim(tg);if(this.first){ch.snap();this.feet.reset(e.p,e.yaw,this.st0());this.bp.sink=0;this.first=0}if(dt>0)ch.step(dt,om,.9);
  if(t>.62&&!this.h1){this.h1=1;this.burst&&this.burst(-3.9,5.4)}if(t>1.0&&!this.h2){this.h2=1;this.burst&&this.burst(3.9,5.2)}if(t>1.1&&t<2.7)this.burst&&Math.random()<dt*14&&this.burst((Math.random()-.5)*6,(Math.random()-.5)*5,.5);
  const q=this.st0(),fy=Math.min(0,this.ch.x.hp[1]+3.0),feet={};for(const k of['L','R'])feet[k]={p:[q[k][0],fy,q[k][1]],y:q[k][2],k:0};this.finish(e,dt,feet,y)}
 core(){return this.bp.at(BB.che,CORE)}
 head(){return this.bp.at(BB.hea,[0,11.4,2.2])}
 palm(k){const p=BJ.paL;return this.bp.at(BB['ha'+k],k==='L'?p:[-p[0],p[1],p[2]])}
}
