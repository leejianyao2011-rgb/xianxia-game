// 行走小镇：模型、步态、IK。甲板为 y=0，前方为 +z
const PATH={cx:0,cz:335,rx:215,rz:78,T:330};
const ringPts=Array.from({length:160},(_,i)=>[PATH.cx+Math.cos(i/160*TAU)*PATH.rx,PATH.cz+Math.sin(i/160*TAU)*PATH.rz]);
const townRing=(x,z)=>ringPts.reduce((m,p)=>Math.min(m,Math.hypot(p[0]-x,p[1]-z)),1e9);
// 四条腿：左前 右前 左后 右后；大腿 15，小腿 17
const L1=15,L2=17,HIPS=[[-1,14],[1,14],[-1,-14],[1,-14]],HIPX=14.5,HIPY=-5.5,ANK=4.6,DECK=32.6;
const CABIN={core:[2.4,-4.7,0],use:[2.4,-9.0,-5.4]};
function buildTown(){
  const m=new Mesh(),R=rng(23),trees=[],smoke=[];m.R=R;m.bone=0;
  const CO=[.78,.58,.43],BR=[.86,.70,.42],IR=[.50,.56,.62],WOOD=[.64,.47,.32],CREAM=[.95,.90,.79];
  const ROOF=[[.22,.55,.58],[.84,.42,.30],[.90,.66,.30],[.36,.45,.66],[.55,.66,.42]];
  const EL={sx:.64,sz:1};
  // ---------- 远古巨兽的躯干 ----------
  const SA=[.80,.78,.69],SB=[.71,.70,.64],SC=[.90,.86,.75],CY=[.40,.95,1.0];
  m.ao=p=>mix(.62,1,sst(-17,-2,p[1]));m.solid=true;
  m.set(SA,11);m.lathe([[0,-15.8],[8.5,-15.4],[14.6,-13.2],[17.6,-9],[17.8,-4.6],[20.6,-3.0],[24.0,-1.9],[24.8,-1.0],[24.8,-.2],[23.6,.05]],14,{sx:.80,sz:1.04,flat:1,a0:.224,a1:TAU+.224});
  // 甲板下缘的古纹腰带
  m.set(SC,11);m.lathe([[24.6,-1.3],[25.4,-1.2],[25.4,.0],[24.4,.12]],40,{sx:.655,sz:1.0,flat:1});
  // 厚石甲：一层压一层
  m.solid=false;for(let i=0;i<30;i++){const a=TAU*(i+.5)/30,k=i%3,y=[-4.6,-8.4,-12.2][k],rr=[18.6,17.2,13.4][k];if(Math.abs(Math.sin(a))<.24&&k==1)continue;const x=Math.cos(a)*rr*.80,z=Math.sin(a)*rr*1.04;m.set(mix3(SB,SC,R()),11);m.push(M4.t(x,y,z),M4.ry(-a));m.rock(0,0,0,2.6+R()*.8,2.5+R()*.8,2.6+R()*.8,R,13);m.pop()}
  // 脊背两侧的长石板
  for(const s of[-1,1])for(let i=0;i<5;i++){m.set(mix3(SA,SC,R()),11);m.push(M4.t(s*(15.0-Math.abs(i-2)*.5),-3.1,(i-2)*7.6),M4.rz(s*-.30));m.box(0,-1.6,0,5.6,3.2,6.6,.7);m.pop()}
  // 两侧能量核心：外圈石环、金属环、发光球
  for(const s of[-1,1]){m.push(M4.t(s*14.4,-8.0,0),M4.rz(-s*Math.PI/2));m.set(SC,11);m.lathe([[5.6,-1.5],[5.9,1.4],[5.2,2.2],[4.2,2.2],[3.9,1.0]],10,{flat:1});m.set(BR,8);m.lathe([[4.0,1.2],[4.0,1.8],[3.4,1.9],[3.2,1.0]],24,{flat:1});m.set([.16,.30,.36],2);m.lathe([[3.4,1.0],[0,.6]],20);m.set(CY,3);m.ball(0,1.3,0,2.1,1.5,2.1,16,10);m.set(IR,8);for(let i=0;i<8;i++){m.push(M4.ry(TAU*i/8));m.box(4.8,1.9,0,1.5,.7,.7,.15);m.pop()}m.pop()}
  // 腹部大核心
  m.push(M4.t(0,-15.2,0));m.set(SC,11);m.lathe([[8.2,.6],[7.6,-1.2],[6.0,-1.6],[5.4,-.6]],12,{flat:1});m.set(BR,8);m.lathe([[5.5,-.6],[5.2,-1.5],[4.3,-1.6],[4.2,-.4]],26,{flat:1});m.set(CY,3);m.ball(0,-.5,0,3.8,1.7,3.8,18,10);m.pop();
  // 尾部散热口与管线
  for(let i=0;i<4;i++){m.set(IR,8);m.box(-5.4+i*3.6,-10.6,-17.6,2.4,4.4,1.6,.3);m.set(CY,3);m.box(-5.4+i*3.6,-10.0,-18.3,1.3,3.2,.35)}
  m.set(IR,8);for(const s of[-1,1])for(let k=0;k<3;k++)m.tube(crv([[s*(6+k*1.6),-14.6,-11+k],[s*(9+k*1.7),-17.2+k*.6,-5],[s*(9.5+k*1.7),-17.0+k*.6,5],[s*(6+k*1.6),-14.6,11-k]],10),.42-k*.07,6);
  // 肩胯的大圆盘
  for(const[sx,z]of HIPS){m.push(M4.t(sx*13.0,HIPY,z),M4.rz(-sx*Math.PI/2));m.set(SC,11);m.lathe([[6.2,-3],[6.2,.6],[5.4,1.5],[4.2,1.6]],12,{flat:1});m.set(BR,8);m.lathe([[4.4,1.4],[4.3,2.1],[3.2,2.2],[0,2.2]],20,{flat:1});m.pop()}
  // 颈根
  m.set(SA,11);m.rock(0,-6.8,19.4,6.0,4.4,4.6,R,14);m.solid=true;m.ao=null;
  // ---------- 动力舱：从台地背面的门进，沿楼梯下到腹中 ----------
  m.ao=()=>.98;const FLR=-9.3;m.set([.74,.79,.80],11);m.box(1.35,FLR-.5,0,14.9,.5,20.4);
  m.box(8.8,FLR,0,.6,9.3,20.4);m.box(-6.1,FLR,0,.6,9.3,20.4);m.box(1.35,FLR,10.2,14.9,9.3,.6);m.box(1.35,FLR,-10.2,14.9,9.3,.6);
  m.set([.80,.84,.84],11);for(const z of[-9.4,-3.2,3.2,9.4])for(const x of[8.1,z<-7||z>8.5?-5.4:null])if(x!==null)m.box(x,FLR,z,1.1,9.2,1.3,.2);
  m.set(IR,8);for(const z of[-6.4,0,6.4])m.box(3.4,-1.0,z,10.6,.7,.8,.1);
  // 舱顶：甲板开出楼梯口
  m.set([.74,.70,.60],0);m.box(2.05,-.32,0,8.1,.6,18.8);m.box(-5.5,-.32,0,1.0,.6,18.8);m.box(-3.5,-.32,-7.9,3.0,.6,3.0);m.box(-3.5,-.32,8.9,3.0,.6,1.0);
  m.set([.80,.75,.64],0);stairs(m,-3.5,FLR,7.6,2.7,.28,-6.4,false);
  m.set(BR,8);for(let i=0;i<5;i++)m.box(-1.9,.28,-6+i*3.4,.16,1.1,.16);m.box(-1.9,1.3,.8,.2,.14,14);m.box(-3.5,.28,8.3,3.2,1.1,.16);
  // 核心座与四个机关插槽（以后放神庙钥石）
  m.push(M4.t(CABIN.core[0],FLR,CABIN.core[2]));m.set([.86,.88,.89],11);m.lathe([[3.4,0],[3.4,.4],[2.7,.5],[2.7,1.0],[1.6,1.2],[1.3,2.2],[1.7,2.6],[0,2.6]],16,{flat:1});m.lathe([[0,6.9],[1.7,6.9],[1.3,7.4],[1.6,8.5],[2.6,9.0]],16,{flat:1});m.set(CY,3);m.ball(0,4.6,0,1.35,1.75,1.35,14,10);m.pop();
  for(const[x,z]of[[6.6,-6],[6.6,6],[-1.0,-8.2],[6.6,0]]){m.push(M4.t(x,FLR,z));m.set([.86,.88,.89],11);m.lathe([[.95,0],[.95,.3],[.6,.4],[.55,1.0],[.85,1.15],[.85,1.35],[.5,1.35],[.45,1.15],[0,1.15]],8,{flat:1});m.set([.20,.42,.50],3);m.lathe([[.45,1.18],[0,1.2]],10);m.pop()}
  // 控制台与封住的内门
  m.set(IR,8);m.push(M4.t(CABIN.use[0],FLR,CABIN.use[2]-1.9));m.box(0,0,0,2.6,1.0,.9,.12);m.push(M4.t(0,1.0,.05),M4.rx(.5));m.set([.86,.88,.89],11);m.box(0,0,0,2.7,.14,1.0,.04);m.set(CY,3);m.box(-.6,.15,0,.7,.03,.5);m.box(.6,.15,0,.7,.03,.5);m.pop();m.pop();
  m.push(M4.t(2.4,FLR,9.85));m.set([.86,.88,.89],11);m.arch(5.2,6.4,.5,1.8,3.0);m.set(BR,8);m.box(0,0,.05,3.6,4.8,.2);m.push(M4.t(0,2.7,-.15),M4.rx(Math.PI/2));m.set(IR,8);ringSolid(m,1.05,.12);m.set(CY,3);m.ball(0,0,0,.34);m.pop();m.pop();
  m.set([1,.84,.52],3);for(const z of[-6.2,6.2])m.ball(-5.2,-3.4,z,.32);m.ao=null;
  // 甲板：草地与石板街
  m.set([.50,.68,.28],1);m.lathe([[23.6,.05],[22,.25],[8.6,.28]],40,EL);m.ao=()=>.98;m.set([.86,.80,.66],0);m.lathe([[17.6,.27],[17.6,.42],[14.6,.42],[14.6,.27]],40,{...EL,flat:1});m.box(0,.05,15.5,3.4,.38,8);m.box(0,.05,-16.5,3.4,.38,8);m.ao=null;
  // 甲板护栏
  m.set(WOOD,9);const N=44,rail=[];for(let i=0;i<=N;i++){const a=TAU*i/N;rail.push([Math.cos(a)*23.7*EL.sx,1.55,Math.sin(a)*23.7])}m.solid=false;m.tube(rail,.13,5);m.tube(rail.map(p=>[p[0],.95,p[2]]),.08,4);m.solid=true;for(let i=0;i<N;i++)m.box(rail[i][0],0,rail[i][2],.26,1.75,.26);
  // 台地：两层
  const tier=(y0,y1,r,z,sx)=>{m.ao=p=>mix(.62,1,sst(y0,y0+4,p[1]));m.set([.80,.76,.66],0);m.push(M4.t(0,0,z));const dg=y0<1?.165:0;if(dg){m.lathe([[r+.5,y0-.2],[r+.1,y1-.7]],32,{sx,a0:-Math.PI/2+dg,a1:Math.PI*1.5-dg});m.lathe([[r+.1,y1-.7],[r+.5,y1-.6],[r+.5,y1],[r-.2,y1+.02]],32,{sx,crease:.7});m.push(M4.t(0,y0,-r-.1));m.arch(3.7,y1-y0-.6,.8,1.15,2.2,8);m.pop();m.set([.70,.66,.56],0);m.lathe([[r-.3,y1-.35],[0,y1-.35]],24,{sx});m.set([.80,.76,.66],0)}else m.lathe([[r+.5,y0-.2],[r+.1,y1-.7],[r+.5,y1-.6],[r+.5,y1],[r-.2,y1+.02]],32,{sx,crease:.7});m.set([.50,.68,.28],1);m.lathe([[r-.2,y1+.02],[0,y1+.12]],32,{sx});
    for(let i=0;i<Math.round(r*1.4);i++){const a=TAU*(i+.5)/Math.round(r*1.4);if(y0<1&&Math.abs(Math.cos(a))<.30)continue;m.push(M4.basis([Math.sin(a),0,-Math.cos(a)],[0,1,0],norm([Math.cos(a)/sx,0,Math.sin(a)]),[Math.cos(a)*(r+.35)*sx,y0+.3,Math.sin(a)*(r+.35)]));m.set([.92,.86,.70],0);m.arch(1.9,3.0,.35,.62,1.4,6);m.set([1,.80,.46],3);m.box(0,0,-.1,1.2,2.0,.12);m.pop()}m.pop();m.ao=null};
  tier(.2,5.2,11.2,-1.5,.72);tier(5.2,10.4,6.6,-3,.78);
  m.ao=()=>.98;m.set([.86,.80,.66],0);stairs(m,0,.4,14.6,3.0,5.25,9.4,false);m.push(M4.t(0,0,-3),M4.ry(Math.PI/2+.2));stairs(m,0,5.3,11.2,2.2,10.45,5.6,false);m.pop();m.ao=null;
  // 房子
  const house=(x,y,z,w,d,h,a,o={})=>{const wall=o.wall||mix3(CREAM,[.90,.76,.62],R()*.8),rc=o.roof||ROOF[R()*5|0];m.push(M4.t(x,y,z),M4.ry(a));m.ao=p=>1;
    m.set(mix3(wall,[.6,.55,.5],.35),0);m.box(0,-.3,0,w+.25,1.0,d+.25,.08);m.set(wall,2);m.box(0,.6,0,w,h-.6,d);
    m.set([.45,.33,.25],9);const sv=m.solid;m.solid=false;for(const sx of[-1,1])for(const sz of[-1,1])m.box(sx*w/2,.6,sz*d/2,.24,h-.6,.24);for(const sz of[-1,1]){m.box(0,h*.52,sz*d/2,w,.2,.16);m.box(0,h-.2,sz*d/2,w+.1,.24,.2)}for(const sx of[-1,1])m.box(sx*w/2,h*.52,0,.16,.2,d);
    const win=(px,py,pz,ry)=>{m.push(M4.t(px,py,pz),M4.ry(ry));m.set([1,.84,.52],3);m.box(0,0,.02,.62,.85,.06);m.set([.40,.30,.24],9);m.box(0,-.08,.05,.86,.1,.16);m.box(0,.85,.05,.82,.1,.12);m.box(-.36,0,.05,.1,.9,.1);m.box(.36,0,.05,.1,.9,.1);m.box(0,0,.07,.06,.85,.06);if(R()<.55){m.set(R()<.5?[.95,.52,.45]:[.98,.86,.52],2);for(let i=0;i<4;i++)m.ball(-.3+i*.2,-.02,.18,.11,.10,.10,5,3);m.set(WOOD,9);m.box(0,-.22,.17,.85,.16,.22)}m.pop()};
    const fl=h>4?2:1;for(let f=0;f<fl;f++){const wy=1.15+f*(h*.5);const nx=Math.max(1,Math.floor(w/1.5));for(let i=0;i<nx;i++){const px=(i+.5)/nx*w-w/2;if(!(f==0&&i==(nx>>1)))win(px,wy,d/2,0);win(px,wy,-d/2,Math.PI)}const nz=Math.max(1,Math.floor(d/1.7));for(let i=0;i<nz;i++){const pz=(i+.5)/nz*d-d/2;win(w/2,wy,pz,Math.PI/2);win(-w/2,wy,pz,-Math.PI/2)}}
    const nx=Math.max(1,Math.floor(w/1.5)),dx=((nx>>1)+.5)/nx*w-w/2;m.set([.35,.50,.50],9);m.box(dx,.0,d/2+.05,.85,1.75,.12);m.set([.92,.80,.5],8);m.ball(dx+.27,.85,d/2+.15,.06);
    m.solid=sv;
    // 双坡屋顶
    const e=.5,rh=w*.62,W=w/2+e,D=d/2+e,t=.22;const y0=h-.28;m.set(wall,2);for(const s of[-1,1])m.poly([[-w/2,h,s*d/2],[w/2,h,s*d/2],[0,h+rh*.86,s*d/2]].slice(0)[s>0?'slice':'reverse']());
    m.set(rc,4);for(const s of[-1,1]){const a0=[s*W,y0,-D],a1=[s*W,y0,D],b1=[0,h+rh,D],b0=[0,h+rh,-D],L=Math.hypot(W,h+rh-y0);const uv=q=>[q[2],q[0]==0?L:0];const q=s>0?[a1,a0,b0,b1]:[a0,a1,b1,b0];m.poly(q,uv);const dn=q.map(p=>[p[0],p[1]-t,p[2]]).reverse();m.set(mix3(rc,[.3,.2,.2],.5),2);m.poly(dn);m.poly([a0,a1,[a1[0],a1[1]-t,a1[2]],[a0[0],a0[1]-t,a0[2]]]);for(const z of[-D,D])m.poly([[s*W,y0,z],[0,h+rh,z],[0,h+rh-t*1.4,z],[s*W,y0-t,z]]);m.set(rc,4)}
    m.set(mix3(rc,[1,1,1],.25),2);m.box(0,h+rh-.1,0,.3,.24,D*2);
    if(o.chim!==0&&R()<.62){const cz=(R()-.5)*d*.5,cx=w*.24;m.set([.70,.46,.38],0);m.box(cx,h+rh*.3,cz,.6,rh*.95+.4,.6);m.set([.55,.5,.48],0);m.box(cx,h+rh*1.25+.4,cz,.8,.18,.8);const p=M4.pt(m.m,[cx,h+rh*1.25+1.2,cz]);smoke.push(p)}
    m.ao=null;m.pop()};
  // 甲板外圈街区
  for(const[z,w,d,h]of[[13.5,3.4,3.6,3.6],[8.9,3.8,3.6,5.2],[4.2,3.4,3.8,4.0],[-.6,3.9,4.2,5.6],[-5.6,3.4,3.6,3.8],[-10.2,3.8,3.8,5.0],[-14.8,3.2,3.4,3.4]])for(const s of[-1,1]){const r=Math.sqrt(Math.max(0,1-(z*z)/(23.2*23.2)))*23.2*EL.sx-2.9;if(s<0&&z==4.2)continue;house(s*r,.35,z,w+R()*.4-.2,d,h+R()*.9-.4,-s*Math.PI/2+s*z*.018)}
  // 第一层台地
  for(let i=0;i<9;i++){const a=TAU*(i+.35)/9;if(Math.sin(a)>.80)continue;house(Math.cos(a)*9.2*.72,5.3,-1.5+Math.sin(a)*9.2,2.7,2.7,3+R()*2.2,-a+Math.PI/2)}
  // 顶层：温室穹顶与大树
  house(-2.6,10.5,-5.2,3,3.2,4.2,.5,{roof:ROOF[0]});house(2.9,10.5,-4.8,2.8,3,3.4,-.6,{roof:ROOF[1]});
  trees.push({k:0,p:[0,10.2,-2.2],s:1.55},{k:0,p:[-7.5,.3,18],s:.55},{k:0,p:[7.4,.3,17.6],s:.6},{k:3,p:[-11.8,.3,4.2],s:.62},{k:2,p:[3,.3,19.6],s:.8},{k:2,p:[-3,.3,20],s:.7},{k:2,p:[2,5.2,6.4],s:.6},{k:2,p:[-3.4,5.2,6],s:.7},{k:2,p:[3.2,10.3,.6],s:.7},{k:0,p:[5.8,.3,-19],s:.5},{k:2,p:[-5,.3,-18.6],s:.9},{k:2,p:[-10.5,.3,-8.2],s:.5},{k:2,p:[8.9,.3,12],s:.5});
  // 船尾信号塔：钟楼
  m.push(M4.t(0,.3,-19.4));m.ao=groundAO(0,6);m.set([.93,.88,.76],0);m.lathe([[2.6,0],[2.6,.8],[2.1,1.2],[1.8,12],[2.5,12.6],[2.5,13.2]],14);m.set(WOOD,9);for(let i=0;i<8;i++){const a=TAU*i/8;m.box(Math.cos(a)*2.0,13.2,Math.sin(a)*2.0,.26,3.0,.26)}m.set([.96,.80,.42],8);m.lathe([[1.15,13.9],[.95,14.5],[.7,15.4],[.2,15.8],[0,15.8]],12);m.set(ROOF[0],4);m.lathe([[2.9,16.1],[1.5,18.2],[.4,20.6],[0,22]],14,{crease:.3});m.set([.92,.80,.5],8);m.ball(0,22.2,0,.3);
    m.set([1,.96,.84],3);m.push(M4.t(0,9.6,1.85),M4.rx(Math.PI/2));m.lathe([[1.25,0],[1.25,.25],[0,.3]],18,{flat:1});m.set(IR,8);m.box(0,.3,-.3,.12,.1,.8);m.box(.25,.3,0,.6,.1,.12);m.pop();m.ao=null;m.pop();
  // 大烟囱
  for(const[x,z,h,r]of[[-6.4,-12.6,17,.95],[-8.4,-11.2,13,.75]]){m.set([.72,.45,.34],0);m.push(M4.t(x,.3,z));m.lathe([[r*1.4,0],[r*1.4,1.5],[r,2],[r*.86,h],[r*1.25,h+.2],[r*1.25,h+.9],[r*.7,h+.9]],12);m.set(BR,8);for(const q of[.35,.65,.9])m.lathe([[r*1.05,h*q-.2],[r*1.14,h*q-.2],[r*1.14,h*q+.2],[r*1.0,h*q+.2]],12,{flat:1});m.pop();smoke.push([x,h+2.4,z,1])}
  // 桅杆与拼布帆
  m.set(WOOD,9);m.limb([0,.3,11.6],[0,29,10.6],.42,.20,8,false);m.solid=false;for(const[y,w]of[[13.5,8.4],[20.4,6.8],[26.2,4.6]])m.limb([-w/2,y,11.3],[w/2,y,11.3],.16,.16,6);
  const sail=(y0,y1,w0,w1,c)=>{const n=6,q=6;const P=(i,j)=>{const u=i/n*2-1,v=j/q;return[u*mix(w0,w1,v)/2,mix(y0,y1,v)-Math.sin(v*Math.PI)*0,11.5+Math.cos(u*1.5)*Math.sin(v*Math.PI)*1.9]};for(let i=0;i<n;i++)for(let j=0;j<q;j++){const k=(i*3+j*5+c)%7;m.set(k==0?[.90,.50,.38]:k==3?[.40,.66,.66]:k==5?[.94,.78,.46]:[.97,.93,.82],7);m.poly([P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)])}};
  sail(13.7,20.2,8.2,6.6,0);sail(20.6,26,6.5,4.4,2);m.solid=true;
  // 彩旗串
  m.solid=false;for(const[a,b,n]of[[[0,28,10.7],[0,19,-19.4],16],[[0,26,10.7],[9,7,-1],9],[[0,26,10.7],[-9,7,-1],9]]){const pts=[];for(let i=0;i<=n;i++){const t=i/n;pts.push([mix(a[0],b[0],t),mix(a[1],b[1],t)-Math.sin(t*Math.PI)*2.6,mix(a[2],b[2],t)])}m.set([.4,.32,.28],2);m.tube(pts,.05,3);for(let i=0;i<n;i++){const p=pts[i],q=pts[i+1],c=mix3(p,q,.5);m.set([[.93,.45,.36],[.97,.86,.55],[.35,.70,.70],[.98,.96,.90]][i%4],7);m.poly([mix3(p,q,.22),mix3(p,q,.78),[c[0],c[1]-1.05,c[2]]])}}m.solid=true;
  // 船首提灯长臂
  m.set(IR,8);const crane=[[0,.3,20.5],[0,8,22.6],[0,13,26],[0,14.6,30.5],[0,13.4,34]];m.tube(crane.flatMap((p,i)=>i<4?[p,mix3(p,crane[i+1],.5)]:[p]),t=>mix(.62,.22,t),7);m.set(BR,8);m.lathe([[1.4,.2],[1.2,1.2],[.8,1.5]].map(q=>[q[0],q[1]]).map(q=>q),12,{});m.push(M4.t(0,0,20.5));m.lathe([[1.5,.2],[1.2,1.3],[.7,1.6]],12);m.pop();
  // 以下是会动的部件，不参与碰撞
  m.solid=false;
  // 风车塔体在身体上
  const mills=[[9.6,9.2,4.6,Math.PI/2,5.4],[-10.4,10.2,4.2,-Math.PI/2,4.6]];
  mills.forEach(([x,y,z,ry,r],i)=>{m.bone=0;m.solid=true;if(i==1){m.set([.95,.90,.80],0);m.push(M4.t(-8.6,.3,4.2));m.lathe([[2.4,0],[2.3,.6],[1.6,8.6]],12);m.set(ROOF[1],4);m.lathe([[2.0,8.5],[1.2,10.4],[0,12]],12);m.pop()}else{m.set(WOOD,9);m.limb([8.0,5.6,4.4],[8.6,9.2,4.6],.4,.4,7)}m.solid=false;
    m.bone=19+i;m.set(BR,8);m.lathe([[0,-.6],[.6,-.5],[.6,.4],[.25,.8],[0,.9]].map(q=>q),10);
    for(let k=0;k<(i?4:8);k++){m.push(M4.ry(TAU*k/(i?4:8)),M4.rz(-.0));if(i){m.set(WOOD,9);m.box(r/2,0,0,r,.16,.18);m.set([.97,.93,.82],7);m.box(r*.60,.04,.55,r*.74,.07,1.0);m.set([.90,.50,.38],7);m.box(r*.92,.05,.55,r*.12,.09,1.0)}else{m.set(IR,8);m.box(r/2,0,0,r,.18,.22);m.set(BR,8);m.box(r*.72,.02,.2,r*.44,.12,1.2)}m.pop()}
    if(!i){m.set(IR,8);ringSolid(m,r*.98,.16)}});
  // 外露的大齿轮（右舷）
  const gear=(r,n)=>{m.set(BR,8);ringSolid(m,r*.86,r*.12);for(let i=0;i<n;i++){m.push(M4.ry(TAU*i/n),M4.t(r*1.03,-r*.10,0));m.box(0,0,0,r*.16,r*.2,r*.17);m.pop()}m.set(IR,8);for(let i=0;i<5;i++){m.push(M4.ry(TAU*i/5));m.box(r*.42,-r*.06,0,r*.84,r*.12,r*.12);m.pop()}m.lathe([[0,-r*.2],[r*.2,-r*.2],[r*.2,r*.2],[0,r*.2]],10,{flat:1})};
  m.bone=21;gear(4.2,18);m.bone=22;gear(2.5,11);
  // 灯笼
  m.bone=23;m.set(IR,8);m.box(0,-1.4,0,.12,1.4,.12);m.set(BR,8);m.lathe([[0,-1.3],[1.5,-1.9],[1.6,-2.2],[1.1,-2.3]],10);m.set([1,.86,.52],3);m.ball(0,-3.4,0,1.15,1.25,1.15,12,8);m.set(BR,8);m.lathe([[1.0,-4.5],[1.1,-4.8],[.4,-5.2],[0,-5.3]],10);for(let i=0;i<6;i++){m.push(M4.ry(TAU*i/6));m.tube([[1.3,-2.2,0],[1.5,-3.4,0],[1.0,-4.6,0]],.07,4);m.pop()}
  // 头：低垂的石兽头
  m.bone=24;m.ao=null;m.set(SA,11);m.rock(0,.2,2.0,3.6,3.0,3.6,R,14);m.set(SC,11);m.box(0,-2.0,6.8,7.6,5.2,8.4,1.2);m.set(SB,11);m.box(0,-1.0,11.4,6.2,3.4,3.0,.9);m.set(SC,11);m.box(0,2.6,6.0,8.6,1.4,6.4,.5);m.box(0,3.6,4.6,5.6,1.2,5.0,.45);
  for(const s of[-1,1]){m.set(IR,8);m.push(M4.t(s*3.75,.9,8.2),M4.rz(-s*Math.PI/2));m.lathe([[1.55,-.4],[1.55,.25],[1.1,.35]],10,{flat:1});m.set(CY,3);m.lathe([[1.15,.2],[.7,.42],[0,.5]],12);m.pop();m.set(SB,11);m.push(M4.t(s*3.4,3.0,1.6),M4.rz(-s*.55),M4.rx(-.55));m.lathe([[1.4,0],[1.1,2.6],[.55,5.0],[0,6.4]],7,{flat:1});m.pop();m.set(CY,3);m.box(s*1.3,1.1,12.95,.8,.45,.15);m.set(BR,8);m.box(s*3.9,-.9,5.2,.5,1.2,5.2,.12)}
  m.set([.48,.66,.28],1);m.lathe([[2.8,4.75],[1.8,5.1],[0,5.25]].map(q=>[q[0],q[1]]),12,{});
  m.bone=25;m.set(SB,11);m.box(0,-1.9,6.0,6.4,1.9,8.2,.6);m.set(IR,8);m.box(0,-1.2,1.4,7.2,1.1,1.6,.3);m.set(SC,11);for(const s of[-1,1])for(let i=0;i<3;i++)m.box(s*2.6,-.1,4.2+i*2.4,.7,.9,.9,.2);
  // 核心外转动的石环
  m.bone=26;m.set(BR,8);ringSolid(m,2.5,.16);m.set(SC,11);for(let i=0;i<4;i++){m.push(M4.ry(TAU*i/4),M4.t(2.5,-.35,0));m.box(0,0,0,.6,.7,.9,.1);m.pop()}m.bone=27;m.set(IR,8);ringSolid(m,3.0,.13);
  // 四条腿
  for(let i=0;i<4;i++){const s=HIPS[i][0];
    m.bone=1+i; // 大腿，胯在原点，沿 +y
    m.set(BR,8);m.push(M4.rx(Math.PI/2));m.lathe([[0,-4.6],[3.0,-4.6],[3.6,-4.0],[3.6,4.0],[3.0,4.6],[0,4.6]],16,{flat:1});m.pop();m.set(IR,8);m.lathe([[2.4,1],[2.2,L1-1]],10);
    m.set(SA,11);m.box(0,2.6,0,7.2,8.6,8.2,1.3);m.set(SC,11);m.box(-2.6,3.6,0,3.6,6.4,6.4,.9);m.set(SB,11);m.box(0,10.4,0,5.8,2.6,6.8,.8);m.set(CY,3);for(const q of[-1,1])m.box(0,4.6,q*4.12,.5,4.6,.12);m.set(BR,8);m.box(0,2.2,0,7.7,1.0,8.7,.25);m.set(IR,8);for(const q of[-1,1])m.limb([2.6,2,q*2.8],[2.2,L1-1.5,q*2.6],.55,.55,7);
    m.bone=5+i; // 小腿，膝在原点，沿 +y 到脚踝
    m.set(BR,8);m.push(M4.rx(Math.PI/2));m.lathe([[0,-4.4],[2.6,-4.4],[3.2,-3.8],[3.2,3.8],[2.6,4.4],[0,4.4]],16,{flat:1});m.set(SC,11);m.lathe([[1.5,4.3],[1.4,4.8],[0,4.8]],8,{flat:1});m.lathe([[0,-4.8],[1.4,-4.8],[1.5,-4.3]],8,{flat:1});m.pop();
    m.set(IR,8);m.lathe([[2.0,1],[1.9,L2-.4]],10);m.set(SC,11);m.rock(0,-1.2,0,3.9,2.7,4.0,R,14);m.set(SA,11);m.lathe([[2.9,2.6],[4.3,3.6],[4.5,6.6],[3.7,9.6],[3.2,12.0],[3.7,14.4],[3.4,15.4],[2.2,15.8]],8,{flat:1,a0:.39,a1:TAU+.39});m.set(SB,11);for(let k=0;k<4;k++){m.push(M4.ry(k*Math.PI/2+.78),M4.t(3.9,4.2+k%2,0),M4.rz(.08));m.box(0,0,0,1.5,4.8,3.4,.5);m.pop()}
    m.set(BR,8);m.lathe([[3.5,10.2],[4.1,10.3],[4.0,11.3],[3.3,11.4]],8,{flat:1,a0:.39,a1:TAU+.39});m.set(CY,3);for(let k=0;k<4;k++){m.push(M4.ry(k*Math.PI/2),M4.t(3.55,12.2,0),M4.rz(-.12));m.box(0,0,0,.2,1.7,.5);m.pop()}m.set(IR,8);for(const q of[-1,1])m.limb([-2.4,1.0,q*3.4],[-2.2,12.6,q*2.9],.50,.38,7);
    m.set([.46,.66,.27],1);m.push(M4.basis([1,0,0],[0,-1,0],[0,0,-1],[0,-2.9,0]));m.lathe([[3.0,0],[2.0,.7],[0,1.0]],12);m.pop();
    m.bone=9+i; // 脚：脚踝在原点，地面在 -ANK
    m.set(BR,8);m.ball(0,0,0,2.7,2.4,2.7,14,9);m.set(SA,11);m.lathe([[6.2,-ANK-.5],[6.6,-ANK+1.0],[5.4,-ANK+2.4],[3.6,-ANK+3.4],[2.4,-ANK+4.0]],10,{flat:1});m.set(SC,11);for(const a of[-.84,-.28,.28,.84]){m.push(M4.ry(a),M4.t(0,-ANK-.5,6.4));m.box(0,0,0,3.0,2.5,4.4,.8);m.set(SB,11);m.box(0,0,2.2,2.2,1.5,1.8,.5);m.set(SC,11);m.pop()}m.push(M4.t(0,-ANK-.5,-6));m.box(0,0,0,3.4,2.2,3.0,.7);m.pop();m.set(CY,3);for(let k=0;k<8;k++){m.push(M4.ry(TAU*k/8),M4.t(4.75,-ANK+2.75,0),M4.rz(-.85));m.box(0,0,0,.9,.14,.45);m.pop()}
    m.set([.46,.66,.27],1);for(let k=0;k<5;k++){const a=R()*TAU;m.rock(Math.cos(a)*4.7,-ANK+2.4,Math.sin(a)*4.7,1.3+R(),.45,1.2+R(),R,9)}}
  // ---------- 藤蔓：从甲板边缘和腿上垂下来 ----------
  const vine=(p,L,out,b=0)=>{m.bone=b;const n=Math.max(4,Math.round(L/1.3)),pts=[];let q=[...p];for(let i=0;i<=n;i++){pts.push([...q]);const t=i/n;q=[q[0]+out[0]*(.35*(1-t))+(R()-.5)*.55,q[1]-L/n,q[2]+out[2]*(.35*(1-t))+(R()-.5)*.55]}m.set([.30,.42,.20],2);m.tube(pts,t=>.13*(1-t*.6),4);
    for(let i=1;i<=n;i++)for(let k=0;k<4;k++){const a=R()*TAU,l=.75+R()*.7,c=pts[i],d=[Math.cos(a),-.55,Math.sin(a)],w=[-Math.sin(a)*.32,.1,Math.cos(a)*.32];m.set(mix3([.28,.52,.20],[.62,.80,.28],R()),2);const e=add(c,mulS(d,l*.5)),f=add(c,mulS(d,l));m.poly([c,add(e,w),f,sub(e,w)])}};
  for(let i=0;i<46;i++){const a=TAU*(i+R()*.8)/46,c=Math.cos(a),n=Math.sin(a);if(HIPS.some(h=>Math.hypot(c*15.8-h[0]*15.6,n*24.2-h[1])<5)&&R()<.7)continue;vine([c*24.6*.65,-.2,n*24.6],2.5+R()*R()*11,[c,0,n])}
  for(let i=0;i<4;i++){for(let k=0;k<3;k++){const a=R()*TAU;m.push(M4.basis([1,0,0],[0,-1,0],[0,0,-1],[0,0,0]));vine([Math.cos(a)*4.3,-3.6-R()*2,Math.sin(a)*4.3],4+R()*5,[Math.cos(a)*.1,0,Math.sin(a)*.1],5+i);m.pop()}}
  m.bone=0;
  const ghost=dropGhost(m);
  const body={i:[],hit:[],p:m.p,mt:m.mt};for(let t=0;t<m.i.length;t+=3)if(m.b[m.i[t]*3]==0&&m.hit[t/3]){body.i.push(m.i[t],m.i[t+1],m.i[t+2]);body.hit.push(1)}
  return{m,col:new Collider([body,ghost]),trees,smoke,mills}
}
// 小镇在 t 时刻的位置与朝向
function townPose(t){const a=t/PATH.T*TAU+3.75;const x=PATH.cx+Math.cos(a)*PATH.rx,z=PATH.cz+Math.sin(a)*PATH.rz;const dx=-Math.sin(a)*PATH.rx,dz=Math.cos(a)*PATH.rz;return{x,z,yaw:Math.atan2(dx,dz)}}
const lerpAng=(a,b,t)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return a+d*t};
// 四拍步态：左后 左前 右后 右前，任何时候至少三只脚撑地
const STEP=8.2,DUTY=.77,OFF=[.25,.75,0,.5];
function footGround(x,z,yaw){const c=Math.cos(yaw),s=Math.sin(yaw),h=(a,b)=>clamp(H(x+a*c+b*s,z-a*s+b*c),-5.5,5);const f=h(0,5),b=h(0,-5),l=h(-5,0),r=h(5,0),m=h(0,0);return{y:Math.max(m,(f+b)/2,(l+r)/2),px:clamp((b-f)/10,-.3,.3),rz:clamp((r-l)/10,-.3,.3)}}
function animTown(T,t,bones){
  const p=townPose(t);let y=0,pf=0,rl=0,sway=0;const feet=[];if(!T.fc)T.fc=new Map();
  for(let i=0;i<4;i++){const ph=t/STEP+OFF[i],k=Math.floor(ph),f=ph-k,s=HIPS[i];
    const home=c=>{const key=i*1e6+c;let v=T.fc.get(key);if(v)return v;const q=townPose((c+DUTY*.5-OFF[i])*STEP),X=s[0]*21.5,Z=s[1]*1.22,cs=Math.cos(q.yaw),sn=Math.sin(q.yaw),x=q.x+X*cs+Z*sn,z=q.z-X*sn+Z*cs,g=footGround(x,z,q.yaw);v=[x,g.y+ANK,z,q.yaw,g.px,g.rz];if(T.fc.size>64)T.fc.clear();T.fc.set(key,v);return v};
    let F=[...home(k)],lift=0,tip=0,age=f*STEP;if(f>DUTY){const g=home(k+1),u=(f-DUTY)/(1-DUTY),e=u*u*(3-2*u);lift=Math.sin(Math.PI*Math.pow(u,.85))*5.2;tip=Math.sin(u*Math.PI*2)*.32;F=F.map((v,j)=>j==3?lerpAng(v,g[3],e):mix(v,g[j],e));F[1]+=lift;age=-1}
    F.tip=tip;F.age=age;const by=F[1]-lift;y+=by/4;pf+=by*(s[1]>0?1:-1)/4;rl+=by*(s[0]>0?1:-1)/4;sway+=(f>DUTY?-s[0]*Math.sin((f-DUTY)/(1-DUTY)*Math.PI):0);feet.push(F)}
  const k=T.y===undefined?1:.035;T.y=mix(T.y??0,y,k);T.pf=mix(T.pf??0,pf,k);T.rl=mix(T.rl??0,rl,k);T.sw=mix(T.sw??0,sway,T.y===undefined?1:.05);
  const w=t/STEP*TAU;const body=M4.chain(M4.t(p.x,T.y+DECK-ANK+Math.sin(w*4)*.16,p.z),M4.ry(p.yaw),M4.t(T.sw*.55,0,0),M4.rz(clamp(T.rl*.02,-.03,.03)+T.sw*.012),M4.rx(-clamp(T.pf*.02,-.03,.03)+Math.sin(w*2)*.006));
  const put=(i,m)=>bones.set(m,i*16);put(0,body);T.body=body;T.feet=feet;
  const side=M4.dir(body,[1,0,0]),fw=M4.dir(body,[0,0,1]);
  for(let i=0;i<4;i++){const s=HIPS[i][0],fr=HIPS[i][1]>0?1:-1,h=M4.pt(body,[s*HIPX,HIPY,HIPS[i][1]]),f=feet[i],d=sub(f,h),L=clamp(len(d),6,L1+L2-.25),D=norm(d);
    // 膝盖朝外，前腿略向前、后腿略向后
    const O=add(mulS(side,s),mulS(fw,fr*.55)),pp=norm(sub(O,mulS(D,dot(O,D))));const ca=clamp((L1*L1+L*L-L2*L2)/(2*L1*L),-1,1),sa=Math.sqrt(1-ca*ca),kn=add(h,add(mulS(D,ca*L1),mulS(pp,sa*L1)));const ax=norm(cross(D,pp));
    const bas=(o,to)=>{const y=norm(sub(to,o)),x=norm(cross(y,ax)),z=cross(x,y);return M4.basis(x,y,z,o)};
    put(1+i,bas(h,kn));put(5+i,bas(kn,f));put(9+i,M4.chain(M4.t(f[0],f[1],f[2]),M4.ry(f[3]),M4.rx(f[4]+f.tip),M4.rz(f[5])))}
  const[a,b]=T.mills;put(19,M4.chain(body,M4.t(12.0,9.6,4.6),M4.rz(-Math.PI/2),M4.ry(t*.9)));put(20,M4.chain(body,M4.t(-11.3,8.4,4.2),M4.rz(Math.PI/2),M4.ry(-t*1.15)));
  put(21,M4.chain(body,M4.t(15.9,-2.6,-6.4),M4.rz(-Math.PI/2),M4.ry(t*.55)));put(22,M4.chain(body,M4.t(15.7,-2.8,.5),M4.rz(-Math.PI/2),M4.ry(-t*.55*18/11+.15)));
  put(23,M4.chain(body,M4.t(0,13.3,34),M4.rx(Math.sin(t*1.1)*.10),M4.rz(Math.cos(t*.8)*.08)));
  const hd=M4.chain(body,M4.t(0,-6.4,22.0),M4.ry(Math.sin(t*.23)*.16),M4.rx(.10+Math.sin(w*2+.6)*.05));put(24,hd);put(25,M4.chain(hd,M4.t(0,-2.2,1.4),M4.rx(.05+.05*Math.sin(t*.7)),M4.t(0,0,.4)));
  const co=M4.mul(body,M4.t(...CABIN.core));put(26,M4.chain(co,M4.rx(.5),M4.ry(t*.8)));put(27,M4.chain(co,M4.rz(.7),M4.ry(-t*.55)));
}
