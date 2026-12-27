// 王城：圆形城墙、集市大街、喷泉广场、冒险者协会、山顶城堡（可走进大厅）
const CT={x:0,z:-60,R:205,y:14,hz:-110,hy:36,hr:62};   // 城心、半径、街面高度、城堡山的中心/高度/山顶半径
const PLAZA=[0,30,34],GATE=CT.z+CT.R,STAIR=[-3,-49];     // 广场、城门 z、城堡大台阶的下端与上端 z
const ROOM={c:[0,CT.hy+10,-114],h:[15.7,10.4,24.9]};     // 城堡大厅的范围，室内光照用
const cityD=(x,z)=>Math.hypot(x-CT.x,z-CT.z);
const inCity=(x,z)=>cityD(x,z)<CT.R+26||Math.abs(x)<9&&z>120&&z<275;
const RINGS=[[192,4.4],[156,4.6],[120,4.2]],NR=14;
// 石板路：返回 0~1
function paved(x,z){const d=cityD(x,z),hd=Math.hypot(x,z-CT.hz);let p=0;const s=(v,w)=>sst(w+.5,w-.5,Math.abs(v));
  if(d<CT.R){for(const[r,w]of RINGS)p=Math.max(p,s(d-r,w));if(hd<93)p=0;p=Math.max(p,s(hd-97,5.2));if(z>PLAZA[1])p=Math.max(p,s(x,15.5));if(z>-22&&z<=PLAZA[1])p=Math.max(p,s(x,13));p=Math.max(p,sst(PLAZA[2]+.6,PLAZA[2]-.6,Math.hypot(x-PLAZA[0],z-PLAZA[1])));
    if(d>112&&d<196){const a=Math.atan2(z-CT.z,x);for(let i=0;i<NR;i++){const b=Math.PI/2+TAU*(i+.5)/NR,q=Math.abs(((a-b+Math.PI*5)%TAU)-Math.PI)*d;if(hd>97)p=Math.max(p,sst(4.0,3.2,q))}}}
  if(x>28&&x<39)p=Math.max(p,s(z-30,7));if(z<STAIR[0]&&z>-72)p=Math.max(p,s(x,10));if(z>GATE-12&&z<GATE+16)p=Math.max(p,s(x,8));
  return Math.max(p,sst(CT.hr-3,CT.hr-4,hd))}
function cityHeight(h,x,z,n){const d=cityD(x,z),hd=Math.hypot(x,z-CT.hz);
  h=mix(h,13.2+n*7,sst(330,232,d));h=mix(h,CT.y-.02,sst(60,16,Math.abs(x))*sst(120,150,z)*sst(330,280,z));
  h=mix(h,CT.y,sst(CT.R+20,CT.R+9,d));if(d<CT.R+10)h=mix(h,CT.hy,sst(CT.hr+25,CT.hr+1,hd));
  // 台阶底下的山体压到踏面以下；台阶脚正好与街面齐平，不留坑
  if(Math.abs(x)<13&&z>STAIR[1]&&z<STAIR[0]+40){const c=CT.y+Math.max(0,(STAIR[0]-z)/(STAIR[0]-STAIR[1])*(CT.hy-CT.y)-1.6);h=Math.min(h,mix(h,c,sst(13,9.6,Math.abs(x))))}
  return h}
const City=(()=>{
  const CS=[.87,.79,.61],CD=[.72,.66,.52],CL=[.94,.88,.72],TB=[.34,.21,.14],PL=[.95,.88,.72],GLS=[.17,.24,.31],LIT=[1,.80,.42],BL=[.24,.33,.55],IRN=[.26,.27,.31],GOLD=[.93,.74,.36];
  const REDS=[[.83,.34,.19],[.76,.28,.17],[.88,.42,.22],[.70,.30,.21]],SLATE=[.27,.36,.50];
  const list=[];let R;
  // 圆塔：石身、挑檐、垛口、尖顶
  function tower(m,x,y,z,r,h,roof,o={}){const det=m.det;m.push(M4.t(x,y,z));m.set(o.col||CS,13);const e=r*1.22,ph=r*.42+.7;m.lathe([[r*1.10,-6],[r*1.06,h*.06],[r,h*.12],[r*.97,h-ph*1.6],[e,h-ph*.7],[e,h+ph*.6],[e-.5,h+ph*.6],[e-.5,h],[0,h]],o.seg||16,{crease:.4});
    m.set(CL,13);m.lathe([[r*.98,h*.55],[r*1.06,h*.56],[r*1.06,h*.575],[r*.97,h*.585]],o.seg||16,{flat:1});
    const n=Math.max(8,Math.round(e*2.6));m.solid=false;m.set(o.col||CS,13);for(let i=0;i<n;i++){m.push(M4.ry(TAU*i/n),M4.t(e-.25,h+ph*.6,0));m.box(0,0,0,.5,.75,TAU*e/n*.55);m.pop()}
    // 挑檐下的小托石和窗
    m.det=true;for(let i=0;i<n;i++){m.push(M4.ry(TAU*(i+.5)/n),M4.t(r*1.05,h-ph*1.45,0));m.box(0,0,0,r*.26,ph*.7,.34);m.pop()}m.det=det;
    for(let k=0;k<(o.win??3);k++)for(let i=0;i<4;i++){const wy=h*(.24+k*.2);m.push(M4.ry(TAU*(i+k*.5)/4+.4),M4.t(r*.985,wy,0));m.set(CL,13);m.box(0,-.2,0,.26,2.2,1.25);m.set(GLS,2);m.box(.08,0,0,.2,1.7,.72);m.pop()}
    if(roof){const H=r*(o.rh||2.5);m.set(roof,4);m.lathe([[e*1.12,h+ph*.6+.55],[e*.80,h+ph*.6+H*.30],[e*.38,h+ph*.6+H*.72],[.12,h+ph*.6+H]],o.seg||16,{crease:.2});m.set(CD,2);m.lathe([[e*1.12,h+ph*.6+.55],[0,h+ph*.6+.9]],12);m.set(GOLD,8);m.lathe([[.1,h+ph*.6+H-.2],[.3,h+ph*.6+H+.3],[.07,h+ph*.6+H+.6],[0,h+ph*.6+H+2.4]],6);
      if(o.flag){m.set(o.flag,7);const y1=h+ph*.6+H+2.2;m.poly([[0,y1,0],[2.6,y1-.5,.3],[0,y1-1.1,0]])}}
    m.solid=true;m.pop()}
  // 真台阶：z0 下端，z1 上端；每级 0.24 高，踏面盖一层看不见的坡面，走起来不卡
  function flight(m,x,y0,z0,w,y1,z1,side){const n=Math.max(2,Math.round((y1-y0)/.33)),dz=(z1-z0)/n,dy=(y1-y0)/n,sv=m.solid;m.solid=false;
    for(let i=0;i<n;i++){const a=z0+dz*i,b=a+dz,t=y0+dy*(i+1);if(side)m.box(x,y0-1,(a+b)/2,w,t-y0+1,Math.abs(dz)*1.01);else{m.set(CL,14);const e=b+Math.sign(dz)*.08,q=[[x-w/2,t,a],[x+w/2,t,a],[x+w/2,t,e],[x-w/2,t,e]];m.poly(dz<0?q:q.reverse());const rz=(y0,y1,z,W)=>{const f=[[x-W/2,y0,z],[x+W/2,y0,z],[x+W/2,y1,z],[x-W/2,y1,z]];m.poly(dz<0?f:f.reverse())},u=Math.sign(dz);m.set([.50,.43,.36],2);rz(t-dy,t-.13,a+u*.06,w);m.set([.97,.92,.80],2);rz(t-.13,t,a,w);m.set([.42,.36,.31],2);const g=[[x-w/2,t-.13,a+u*.06],[x+w/2,t-.13,a+u*.06],[x+w/2,t-.13,a],[x-w/2,t-.13,a]];m.poly(dz<0?g:g.reverse())}}
    m.set(CL,14);m.solid=true;const k=m.i.length,o=-dz*.5;m.poly([[x-w/2,y0,z0+o],[x+w/2,y0,z0+o],[x+w/2,y1,z1+o],[x-w/2,y1,z1+o]]);m.poly([[x-w/2,y1,z1+o],[x+w/2,y1,z1+o],[x+w/2,y1,z1-o],[x-w/2,y1,z1-o]]);if(side){for(const e of[-1,1]){const X=x+e*w/2;m.poly([[X,y0,z0],[X,y0,z1],[X,y1,z1]])}m.poly([[x-w/2,y0,z1],[x+w/2,y0,z1],[x+w/2,y1,z1],[x-w/2,y1,z1]])}(m.ghost=m.ghost||[]).push([k,m.i.length]);m.solid=sv}
  // 墙段 a→b，沿逆时针方向，外侧在 -z：外侧高垛口，内侧矮栏，中间留 7 米走道
  function rampart(m,a,b,y0,y1,t,o={}){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),c=o.col||CS;m.push(M4.basis([dx/L,0,dz/L],[0,1,0],[-dz/L,0,dx/L],[a[0],0,a[1]]));
    if(o.gate){m.push(M4.t(L/2,y0,0));m.set(c,13);m.arch(L+.4,y1-y0,t,o.gate,o.sp,14);m.pop()}else{m.set(c,13);m.box(L/2,y0,0,L+.8,y1-y0-.02,t)}
    m.set(CL,13);m.solid=false;for(const s of[-1,1])m.box(L/2,y1-1.9,s*t/2,L,.6,.7);m.solid=true;m.set(CL,14);m.poly([[-.5,y1,t/2],[L+.5,y1,t/2],[L+.5,y1,-t/2],[-.5,y1,-t/2]],p=>[p[0],p[2]]);
    m.set(c,13);for(const s of[-1,1]){if(s==(o.open||0))continue;const out=s==(o.out||-1);m.box(L/2,y1,s*(t/2-.4),L+.6,out?1.1:.75,.8);if(!out)continue;m.solid=false;const n=Math.round(L/2.9);for(let i=0;i<n;i++)m.box((i+.5)*L/n,y1+1.1,s*(t/2-.4),1.6,1.0,.8);m.solid=true}m.pop()}
  const winBox=(m,x,y,z,ry,w=.9,h=1.3,lit=R()<.22,fl=R()<.4)=>{const s=m.solid,d0=m.det;m.solid=false;m.push(M4.t(x,y,z),M4.ry(ry));const q=(a,b,c,e,f)=>m.poly([[a,c,f],[b,c,f],[b,e,f],[a,e,f]]);m.set(TB,9);q(-w/2-.14,w/2+.14,-.12,h+.12,.05);m.set(lit?LIT:GLS,lit?3:2);q(-w/2,w/2,0,h,.08);m.det=true;m.set(TB,9);for(const u of[-1,1])m.box(u*(w/2+.07),-.1,.06,.16,h+.2,.16);m.box(0,h,.06,w+.3,.16,.18);m.box(0,-.16,.09,w+.34,.15,.26);m.box(0,0,.08,.07,h,.06);m.box(0,h*.5,.08,w,.07,.06);
    if(fl){m.box(0,-.36,.24,w+.3,.24,.36);for(let i=0;i<4;i++){m.set(i%2?[.90,.22,.20]:[1,.62,.55],2);m.ball(-w*.42+i*w*.28,.0,.26,.15,.14,.14,5,3)}m.set([.32,.52,.24],2);m.box(0,-.14,.26,w+.2,.12,.34)}m.det=d0;m.pop();m.solid=s};
  // 民居：石砌底层、木架挑楼、陡红瓦。前门朝 +z
  function house(m,x,y,z,a,w,d,fl,o={}){m.push(M4.t(x,y,z),M4.ry(a),M4.s(1.2));const h1=3.1,h2=2.9*(fl-1),J=.45,stone=o.stone??R()<.25,W=w+(fl>1?J*2:0),D=d+(fl>1?J*2:0),top=h1+h2,rc=o.roof||REDS[R()*4|0],pl=mix3(PL,[.90,.74,.52],R()*.6);
    m.ao=p=>mix(.68,1,sst(y,y+2.4,p[1]));m.set(CS,13);m.box(0,-2.2,0,w,h1+2.2,d);m.ao=null;
    if(fl>1){if(stone)m.set(CL,13);else m.set(pl,2);m.box(0,h1,0,W,h2,D);m.solid=false;m.det=true;m.set(TB,9);for(const s of[-1,1]){for(const u of[-1,1])m.box(u*W/2,h1,s*D/2,.30,h2,.30);m.box(0,h1-.12,s*D/2,W+.3,.30,.3);m.box(0,top-.25,s*D/2,W+.3,.28,.28);m.box(s*W/2,h1-.12,0,.3,.30,D);
        if(!stone){m.det=true;for(let k=1;k<fl;k++){const yy=h1+2.9*(k-1);m.box(0,yy+1.35,s*D/2,W,.16,.16);for(const u of[-1,1]){m.push(M4.t(u*W*.36,yy+.1,s*(D/2+.02)),M4.rz(u*.42));m.box(0,0,0,.18,1.4,.12);m.pop();m.box(u*W*.20,yy,s*D/2,.18,2.8,.16);m.box(s*W/2,yy,u*D*.24,.16,2.8,.18)}m.box(s*W/2,yy+1.35,0,.16,.16,D)}}}m.det=false;m.solid=true}
    // 屋顶
    const e=.55,rh=W*(o.pitch||.62),X=W/2+e,Z=D/2+e,y0=top-.35;m.set(stone?CL:pl,2);for(const s of[-1,1]){const q=[[-W/2,top,s*D/2],[W/2,top,s*D/2],[0,top+rh*.90,s*D/2]];m.poly(s>0?q:q.reverse())}
    for(const s of[-1,1]){const A=[s*X,y0,-Z],B=[s*X,y0,Z],C=[0,top+rh,Z],E=[0,top+rh,-Z],L=Math.hypot(X,top+rh-y0),q=s>0?[B,A,E,C]:[A,B,C,E];m.set(rc,4);m.poly(q,p=>[p[2],p[0]==0?L:0]);m.set(TB,2);m.poly(q.map(p=>[p[0],p[1]-.24,p[2]]).reverse());m.solid=false;for(const zz of[-Z,Z])m.poly([[s*X,y0,zz],[0,top+rh,zz],[0,top+rh-.42,zz],[s*X,y0-.34,zz]]);m.poly([A,B,[B[0],B[1]-.24,B[2]],[A[0],A[1]-.24,A[2]]]);m.solid=true}
    m.solid=false;m.set(mix3(rc,[.3,.12,.1],.35),2);m.box(0,top+rh-.12,0,.36,.26,Z*2);
    if(o.front!==false&&R()<.45){const s=R()<.5?1:-1;m.push(M4.t(s*W*.24,top+rh*.30,0),M4.ry(s*Math.PI/2));m.set(pl,2);m.box(0,-.4,0,1.5,1.5,1.6);m.set(rc,4);for(const u of[-1,1])m.poly([[u*1.05,1.0,1.1],[0,1.9,1.1],[0,1.9,-1.4],[u*1.05,1.0,-1.4]],p=>[p[2],p[0]==0?1.4:0]);m.set(pl,2);m.poly([[-.75,1.1,.8],[.75,1.1,.8],[0,1.75,.8]]);m.pop();winBox(m,s*(W*.24+.80),top+rh*.30+.1,0,s*Math.PI/2,.6,.7,undefined,false)}
    if(R()<.75){const u=R()<.5?1:-1,zz=(R()-.5)*D*.6;m.set(CD,13);m.box(u*W*.24,top+rh*.25,zz,.85,rh*.95,.85);m.set(CL,13);m.box(u*W*.24,top+rh*1.2,zz,1.1,.25,1.1)}
    // 门窗
    m.det=true;const n=Math.max(2,Math.round(w/2.1));for(let i=0;i<n;i++){const px=((i+.5)/n-.5)*w;if(i==(n>>1)){m.set(CL,13);m.box(px,-.05,d/2,1.7,2.55,.24);m.set(o.door||[.45,.27,.17],9);m.box(px,0,d/2+.08,1.2,2.2,.2);m.set(GOLD,8);m.ball(px+.42,1.05,d/2+.22,.07,.07,.07,6,4);m.set(CD,13);m.box(px,-.3,d/2+.55,1.9,.38,.9)}else{m.det=false;winBox(m,px,1.05,d/2+.01,0);m.det=true}
      m.det=false;if(!o.back)for(let k=1;k<fl;k++)winBox(m,((i+.5)/n-.5)*W*.9,h1+2.9*(k-1)+.75,D/2+.02,0);m.det=true}
    m.det=false;
    for(const s of[-1,1])for(let k=0;k<fl;k++)winBox(m,s*((k?W:w)/2+.01),k?h1+2.9*(k-1)+.75:1.05,(R()-.5)*d*.3,s*Math.PI/2);for(let k=0;k<fl;k++)winBox(m,(R()-.5)*w*.4,k?h1+2.9*(k-1)+.75:1.05,-((k?D:d)/2+.01),Math.PI);
    // 爬藤
    m.det=true;if(R()<.38){const u=R()<.5?-1:1;for(let i=0;i<9;i++){const t=i/9;m.set(mix3([.24,.44,.20],[.42,.60,.26],R()),2);m.ball(u*(w/2-.2-R()*1.2*(1-t)),.4+t*(top-.8),d/2+(t*top>h1?J:0)+.06,.42+R()*.3,.40+R()*.25,.20,6,4);if(R()<.35){m.set([.86,.20,.22],2);m.ball(u*(w/2-.4-R()*.8),.6+t*(top-1),d/2+(t*top>h1?J:0)+.24,.12,.12,.1,5,3)}}}
    m.det=false;m.solid=true;m.pop()}
  // 摊位：布篷、木桌、满桌货物
  function stall(m,x,z,a,k){const y=CT.y;m.push(M4.t(x,y,z),M4.ry(a),M4.s(1.12));m.solid=false;const c=[[.96,.90,.74],[.24,.34,.62],[.82,.30,.22],[.92,.70,.30],[.34,.52,.40]][k%5],c2=k%2?c:[.97,.93,.82];m.set(TB,9);for(const s of[-1,1]){m.box(s*2.1,0,1.2,.13,2.5,.13);m.box(s*2.1,0,-1.2,.13,3.1,.13)}
    for(let i=0;i<8;i++){const x0=-2.4+i*.6;m.set(i%2?c:c2,7);const sg=.12*Math.sin(i/7*Math.PI);m.poly([[x0,2.5-sg,1.75],[x0+.6,2.5-sg,1.75],[x0+.6,3.15-sg,-1.35],[x0,3.15-sg,-1.35]]);m.poly([[x0,2.5-sg,1.75],[x0+.6,2.5-sg,1.75],[x0+.3,2.10-sg,1.80]])}
    m.solid=true;m.set([.56,.37,.23],9);m.box(0,.60,.85,4.1,.12,1.1);m.solid=false;m.det=true;for(const s of[-1,1])m.box(s*1.8,0,.85,.14,.62,.9);
    const goods=[[[.86,.58,.28],.19,.11],[[.83,.20,.16],.12,.12],[[.45,.62,.24],.17,.13],[[.95,.62,.20],.13,.13],[[.62,.36,.56],.12,.11]];for(let b=0;b<4;b++){const g=goods[(k+b)%5],bx=-1.5+b*1.0;m.set([.62,.43,.25],9);m.push(M4.t(bx,.72,.9));m.lathe([[.28,0],[.42,.2],[.36,.2],[.3,.08]],9);m.pop();for(let i=0;i<8;i++){const an=i*2.4,r=.24*Math.sqrt(i/8);m.set(mix3(g[0],[1,.9,.6],R()*.25),2);m.ball(bx+Math.cos(an)*r,0.94+(8-i)*.018,.9+Math.sin(an)*r,g[1]*.8,g[2]*.8,g[1]*.7,6,4)}}
    m.det=false;m.set([.50,.33,.21],9);for(const q of[-2.5,2.6]){if(R()<.3)continue;m.push(M4.t(q,0,.5));if(R()<.5)m.lathe([[.34,0],[.44,.45],[.34,.95],[0,.93]],10);else m.box(0,0,0,.8,.7,.8);m.pop()}m.solid=true;m.pop();
    const M=M4.mul(M4.t(x,y,z),M4.ry(a));list.push({p:M4.pt(M,[(R()-.5)*1.6,.24,.0]),yaw:a,stand:1})}
  function lamp(m,x,z,y=CT.y){m.push(M4.t(x,y,z));m.solid=false;m.set(IRN,8);m.lathe([[.32,0],[.24,.4],[.09,.6],[.07,3.0],[.2,3.1],[0,3.15]],8);m.set(LIT,3);m.box(0,3.15,0,.34,.5,.34);m.set(IRN,8);m.lathe([[.42,3.65],[.1,3.95],[0,4.2]],4);m.solid=true;m.pop()}
  function banner(m,x,y,z,a,c,L=4.2){m.push(M4.t(x,y,z),M4.ry(a));m.solid=false;m.set(TB,9);m.box(0,0,.35,1.6,.12,.12);m.set(c,7);m.poly([[-.65,0,.38],[.65,0,.38],[.65,-L,.38],[0,-L-.6,.38],[-.65,-L,.38]]);m.set(GOLD,7);m.poly([[0,-1.0,.41],[.36,-1.5,.41],[0,-2.2,.41],[-.36,-1.5,.41]]);m.solid=true;m.pop()}
  // 冒险者协会
  function guild(m,x,z,a){house(m,x,CT.y,z,a,17,12,3,{stone:false,roof:[.62,.20,.16],pitch:.55,door:[.36,.20,.13]});m.push(M4.t(x,CT.y,z),M4.ry(a),M4.s(1.2),M4.t(0,0,1));
    m.set(CL,13);for(const s of[-1,1]){m.box(s*2.0,0,6.6,.6,3.2,.6);m.set(CL,13)}m.set(TB,9);m.box(0,3.2,6.0,5.4,.35,2.4);m.set([.62,.20,.16],4);m.poly([[-3,3.5,7.5],[3,3.5,7.5],[3,4.5,5.2],[-3,4.5,5.2]],p=>[p[0],p[2]]);
    // 招牌：盾与双剑
    m.solid=false;m.push(M4.t(0,6.7,5.75));m.set(TB,9);m.box(0,-1.5,0,3.4,3.4,.2);m.set(GOLD,8);m.poly([[-1.05,1.3,.14],[-1.05,-.1,.14],[0,-1.25,.14],[1.05,-.1,.14],[1.05,1.3,.14]]);m.set([.74,.20,.18],2);m.poly([[-.86,1.12,.18],[-.86,-.04,.18],[0,-1.0,.18],[.86,-.04,.18],[.86,1.12,.18]]);for(const s of[-1,1]){m.push(M4.t(0,.1,.24),M4.rz(s*.75));m.set([.88,.91,.95],8);m.box(0,-.75,0,.17,2.2,.06);m.set(GOLD,8);m.box(0,-.80,0,.62,.13,.1);m.box(0,-1.25,0,.12,.46,.1);m.pop()}m.pop();
    // 委托板
    m.push(M4.t(5.1,0,6.4));m.solid=true;m.set(TB,9);m.box(0,.75,0,2.9,1.8,.16);m.solid=false;for(const s of[-1,1])m.box(s*1.3,0,0,.16,2.8,.16);m.set([.62,.20,.16],4);m.box(0,2.7,0,3.4,.16,.8);for(let i=0;i<9;i++){m.set(i%4==1?[.98,.86,.62]:[.98,.95,.86],2);m.push(M4.t(-1.1+(i%5)*.54,1.05+(i/5|0)*.78,.09),M4.rz((R()-.5)*.25));m.box(0,0,0,.42,.56,.03);m.pop()}m.solid=true;m.pop();
    m.pop();const M=M4.mul(M4.t(x,CT.y,z),M4.ry(a));for(const s of[-1,1]){const p=M4.pt(M,[s*8.2,10.6,8.2]);banner(m,p[0],p[1],p[2],a,s>0?[.74,.20,.18]:BL,3.6)}}
  function fountain(m,x,z){m.push(M4.t(x,CT.y,z),M4.s(1.5));m.set(CL,13);m.lathe([[5.0,-.5],[5.0,.35],[4.4,.38],[4.4,.95],[3.9,.95],[3.9,.5],[0,.5]],20,{flat:1});m.set([.40,.74,.90],2);m.solid=false;m.lathe([[3.9,.78],[0,.80]],20);m.set(CL,13);m.solid=true;m.lathe([[.9,.5],[.6,1.2],[.55,2.0],[2.0,2.5],[2.1,2.75],[1.8,2.72],[0,2.6]],16);m.solid=false;m.set([.52,.82,.95],2);m.lathe([[1.8,2.7],[0,2.72]],14);m.set(CL,13);m.lathe([[.4,2.6],[.35,3.6],[.9,3.9],[.9,4.05],[0,4.0]],12);
    m.set([.70,.90,1],2);for(let i=0;i<8;i++){const a=TAU*i/8;m.tube([[Math.cos(a)*1.9,2.7,Math.sin(a)*1.9],[Math.cos(a)*2.5,2.4,Math.sin(a)*2.5],[Math.cos(a)*2.8,.8,Math.sin(a)*2.8]],.07,4)}
    // 顶上的骑士石像
    m.set([.80,.80,.74],0);m.lathe([[.42,4.0],[.34,4.8],[.2,5.2]],8);m.ball(0,5.5,0,.34);m.box(.45,4.2,.3,.1,2.0,.1);m.solid=true;m.pop()}
  // ---------- 城堡 ----------
  let doorM,doorC,open=0,creak=0;const DZ=-89.8;
  function castle(m){const y=CT.hy,cz=CT.hz,P=[];for(let i=0;i<12;i++){const a=TAU*(i+.5)/12+Math.PI/2;P.push([Math.cos(a)*56,cz+Math.sin(a)*56])}
    P.forEach((p,i)=>{const q=P[(i+1)%12];if(i!=11)rampart(m,p,q,y-20,y+10,4.5);tower(m,p[0],y-16,p[1],i==0||i==11?6.4:5.2,i==0||i==11?39:32+(i%3)*4,i%3==1?SLATE:REDS[0],{win:2,flag:i%2?null:[.74,.20,.18]})});
    m.push(M4.t(0,y-.3,P[0][1]));m.set(CS,13);m.arch(30,17,6,4.6,7.5,16);m.set(CL,13);m.box(0,15.4,0,30,.8,7);m.set(CS,13);for(let i=0;i<9;i++)for(const s of[-1,1])m.box(-12+i*3,17,s*2.7,1.7,1.3,.7);m.pop();for(const s of[-1,1])banner(m,s*7.5,y+13,P[0][1]+3.1,0,s>0?BL:[.74,.20,.18],7);
    // 主楼：真正中空的大厅，外墙厚 2.4
    const W=36,D=54,F=-87,B=F-D,mz=(F+B)/2,HT=26;m.set(CS,13);m.push(M4.t(0,y-.2,F-1.2));m.arch(W,HT,2.4,3.6,6.0,14);m.pop();for(const s of[-1,1])m.box(s*(W/2-1.2),y-.2,mz,2.4,HT,D-4.8);m.box(0,y-.2,B+1.2,W,HT,2.4);
    m.set(CL,13);for(const h of[HT-.6,12])for(const s of[-1,1]){m.box(s*W/2,y+h,mz,1.0,.9,D+1);m.box(0,y+h,mz+s*D/2,W+1,.9,1.0)}
    for(const s of[-1,1])for(let i=0;i<6;i++){const z=F-6-i*8.4;m.set(CL,13);m.box(s*(W/2+.5),y-2,z+4.2,1.6,HT-2,1.8,.2);m.set(CL,13);m.box(s*W/2,y+5,z,.4,8.2,2.9);m.set(GLS,2);m.box(s*(W/2+.1),y+5.4,z,.4,7.2,2.0)}
    m.set(CL,13);m.push(M4.t(0,y,F+.3));m.arch(9.4,11.2,1.0,3.6,6.0,14);m.pop();for(const s of[-1,1]){banner(m,s*8.6,y+17,F+.1,0,s>0?BL:[.74,.20,.18],8);m.set(CL,13);m.box(s*13,y+13,F+.1,2.4,6,.4);m.set(LIT,3);m.box(s*13,y+13.4,F+.2,1.5,5.0,.4)}
    const blk=(x,z,w,d,yb,h,rf,rh=.8)=>{m.push(M4.t(x,yb,z));m.set(CS,13);m.box(0,0,0,w,h,d);m.set(CL,13);m.box(0,h-.8,0,w+1.2,.9,d+1.2);m.set(CS,13);m.solid=false;const n=Math.round(w/2.6),k=Math.round(d/2.6);for(let i=0;i<n;i++)for(const s of[-1,1])m.box(-w/2+(i+.5)*w/n,h+.1,s*(d/2+.25),w/n*.55,1.1,.7);for(let i=0;i<k;i++)for(const s of[-1,1])m.box(s*(w/2+.25),h+.1,-d/2+(i+.5)*d/k,.7,1.1,d/k*.55);
      for(let q=0;q<Math.floor((h-3)/7);q++)for(const[l,ry,off]of[[w,0,d],[d,Math.PI/2,w]])for(let i=0;i<Math.round(l/5);i++)for(const s of[-1,1]){m.push(M4.ry(ry),M4.t(-l/2+(i+.5)*l/Math.round(l/5),3+q*7,s*off/2));m.set(CL,13);m.box(0,-.3,0,2.0,3.8,.4);const li=R()<.2;m.set(li?LIT:GLS,li?3:2);m.box(0,0,0,1.25,3.0,.55);m.pop()}
      m.solid=true;if(rf){const H=w*rh,t=h;m.set(rf,4);for(const s of[-1,1])m.poly(s>0?[[w/2,t,d/2],[w/2,t,-d/2],[0,t+H,-d/2+2],[0,t+H,d/2-2]]:[[-w/2,t,-d/2],[-w/2,t,d/2],[0,t+H,d/2-2],[0,t+H,-d/2+2]],p=>[p[2],p[1]*1.1]);for(const s of[-1,1])m.poly(s>0?[[-w/2,t,d/2],[w/2,t,d/2],[0,t+H,d/2-2]]:[[w/2,t,-d/2],[-w/2,t,-d/2],[0,t+H,-d/2+2]],p=>[p[0],p[1]*1.1])}m.pop()};
    m.set(CL,14);m.box(0,y+HT-1.2,mz,W-.4,1.2,D-.4);
    blk(0,mz-1,28,40,y+HT-.2,15,null);blk(0,mz-3,19,26,y+HT+14,19,SLATE,1.2);for(const s of[-1,1])blk(s*30,mz-2,14,30,y-2,20,s>0?REDS[0]:REDS[1]);
    tower(m,-21.5,y-2,F+1,5.2,52,REDS[0],{rh:3.1,flag:BL,win:4});tower(m,21.5,y-2,F+1,5.8,60,REDS[1],{rh:3.0,flag:[.74,.20,.18],win:4});tower(m,-20,y-2,B-3,7.0,92,SLATE,{rh:3.3,win:4,flag:GOLD});tower(m,18,y-2,B-4,4.4,112,REDS[0],{rh:4.2,win:4});tower(m,0,y+HT+30,mz-3,3.0,24,SLATE,{rh:3.2,win:1});
    for(let i=0;i<6;i++)for(const s of[-1,1])lamp(m,s*6.5,-60-i*4.6,y);
    // ----- 大厅里面 -----
    const fl=y+.04,iz=F-2.4;m.solid=true;m.set([.86,.80,.68],14);m.poly([[-15.6,fl,iz+2.8],[15.6,fl,iz+2.8],[15.6,fl,B+2.4],[-15.6,fl,B+2.4]],p=>[p[0]*1.4,p[2]*1.4]);
    m.set([.58,.46,.36],9);m.poly([[-15.6,y+20,B+2.4],[15.6,y+20,B+2.4],[15.6,y+20,iz],[-15.6,y+20,iz]],p=>[p[2],p[0]]);
    m.solid=false;m.set([.72,.14,.14],7);m.poly([[-2.6,fl+.02,iz],[2.6,fl+.02,iz],[2.6,fl+.02,-131],[-2.6,fl+.02,-131]]);m.set(GOLD,7);for(const s of[-1,1])m.poly([[s*2.35-.12,fl+.03,iz],[s*2.35+.12,fl+.03,iz],[s*2.35+.12,fl+.03,-131],[s*2.35-.12,fl+.03,-131]]);
    for(let i=0;i<6;i++){const z=-95-i*7.4;for(const s of[-1,1]){m.solid=true;m.set(CL,13);m.push(M4.t(s*9.2,y,z));m.lathe([[1.5,0],[1.5,.7],[1.12,1.0],[1.0,1.4],[.96,13.6],[1.5,14.6],[1.7,15.4],[0,15.4]],14,{crease:.4});m.pop();m.solid=false;m.set(TB,9);m.push(M4.t(s*9.2,y+15.4,z),M4.rz(s*.62));m.box(0,0,0,.7,6.2,.8);m.pop();
        // 壁灯与彩窗
        const wz=z+3.7;m.set(IRN,8);m.box(s*15.2,y+4.4,z,.7,.3,.3);m.set(LIT,3);m.ball(s*14.8,y+5.0,z,.26,.42,.26,8,6);m.set(CL,13);m.box(s*15.5,y+5,wz,.35,8.6,3.0);m.box(s*15.4,y+13.4,wz,.4,.5,3.5);for(let k=0;k<4;k++)for(let u=0;u<2;u++){m.set([[.55,.78,.96],[.96,.82,.46],[.90,.46,.40],[.52,.80,.62]][(k+u+i)%4],3);m.box(s*15.3,y+5.4+k*1.9,wz-.6+u*1.2,.2,1.75,1.05)}
        if(i%2==0){m.push(M4.t(s*7.95,y+12.6,z),M4.ry(-s*Math.PI/2));m.set(i%4?BL:[.74,.20,.18],7);m.poly([[-.8,0,.1],[.8,0,.1],[.8,-4.4,.1],[0,-5.2,.1],[-.8,-4.4,.1]]);m.set(GOLD,7);m.poly([[0,-1.2,.13],[.45,-1.9,.13],[0,-2.8,.13],[-.45,-1.9,.13]]);m.pop()}}
      m.set(TB,9);m.box(0,y+18.6,z,31,1.0,.9)}
    for(const z of[-98,-114,-130]){m.push(M4.t(0,y+12,z));m.set(IRN,8);ringSolid(m,3.0,.13);ringSolid(m,1.6,.09);for(let k=0;k<4;k++){m.push(M4.ry(k*Math.PI/4));m.box(0,-.05,0,6.0,.1,.14);m.pop()}m.box(0,0,0,.1,7,.1);for(let k=0;k<12;k++){const a=TAU*k/12;m.set([.96,.92,.80],2);m.box(Math.cos(a)*3,.12,Math.sin(a)*3,.16,.4,.16);m.set(LIT,3);m.ball(Math.cos(a)*3,.68,Math.sin(a)*3,.11,.19,.11,6,4)}m.pop()}
    // 王座台
    m.solid=true;m.set(CL,14);for(let i=0;i<3;i++)m.box(0,y,-137.5+i*-.35+0*i,18-i*2.4,.3*(i+1),10-i*1.7);m.solid=false;m.set([.72,.14,.14],7);m.poly([[-2.2,y+.93,-133.6],[2.2,y+.93,-133.6],[2.2,y+.93,-138.6],[-2.2,y+.93,-138.6]]);
    m.solid=true;m.push(M4.t(0,y+.9,-136.5),M4.s(1.4));m.set(GOLD,8);m.box(0,0,0,2.6,.9,2.0,.12);m.box(0,0,-1.0,2.8,4.4,.5,.12);for(const s of[-1,1]){m.box(s*1.25,.9,.1,.4,.8,1.8,.08);m.push(M4.t(s*1.3,4.4,-1.0));m.lathe([[.26,0],[.34,.3],[.1,.7],[0,1.0]],8);m.pop()}m.solid=false;m.set([.72,.14,.14],7);m.box(0,.9,.1,2.0,.16,1.6);m.box(0,1.1,-.72,2.0,2.9,.1);m.set([.52,.82,.98],3);m.ball(0,4.1,-.7,.24);m.pop();
    m.set([.74,.20,.18],7);m.poly([[-4.2,y+15,-138.5],[4.2,y+15,-138.5],[4.2,y+5.6,-138.5],[0,y+4.2,-138.5],[-4.2,y+5.6,-138.5]]);m.set(GOLD,7);m.poly([[0,y+13.4,-138.4],[1.7,y+10.8,-138.4],[0,y+7.2,-138.4],[-1.7,y+10.8,-138.4]]);m.solid=true;
    // 从广场上山的大台阶：三段，中间两个平台
    const[z0,z1]=STAIR,L=z0-z1,RS=CT.hy-CT.y,w=16;m.ao=null;let yy=CT.y,zz=z0;for(let i=0;i<3;i++){const run=(L-8)/3;m.set(CL,14);flight(m,0,yy,zz,w,yy+RS/3,zz-run);yy+=RS/3;zz-=run;if(i<2){m.poly([[-w/2,yy,zz],[w/2,yy,zz],[w/2,yy,zz-4],[-w/2,yy,zz-4]],p=>[p[0],p[2]]);zz-=4}}
    m.set(CL,14);m.poly([[-w/2,yy+.03,zz],[w/2,yy+.03,zz],[w/2,yy+.03,zz-6],[-w/2,yy+.03,zz-6]],p=>[p[0],p[2]]);
    for(const s of[-1,1]){const X=s*(w/2+.9);m.set(CS,13);let ya=CT.y,za=z0+1.4;const seg=(a,b,p,q)=>{const lo=CT.y-2,v=(x)=>[[x,lo,a],[x,lo,b],[x,q,b],[x,p,a]];m.poly(v(X-.9));m.poly(v(X+.9).reverse());m.poly([[X-.9,p,a],[X+.9,p,a],[X+.9,q,b],[X-.9,q,b]])};const run=(L-8)/3;m.poly([[X-.9,CT.y-2,za],[X+.9,CT.y-2,za],[X+.9,ya+1.3,za],[X-.9,ya+1.3,za]]);let zc=z0,yc=CT.y;seg(za,z0,ya+1.3,ya+1.3);for(let i=0;i<3;i++){seg(zc,zc-run,yc+1.3,yc+RS/3+1.3);zc-=run;yc+=RS/3;if(i<2){seg(zc,zc-4,yc+1.3,yc+1.3);m.set(CL,13);m.box(X,yc,zc-2,2.6,2.1,2.6,.15);lamp(m,X,zc-2,yc+2.1);m.set(CS,13);zc-=4}}seg(zc,zc-5,yc+1.3,yc+1.3);
      tower(m,s*15.5,CT.y,z0-3,4.2,s<0?25:17,s<0?REDS[0]:REDS[2],{win:3})}
    // 会开的双扇大门
    const d=new Mesh();d.set([.44,.27,.16],9);for(let i=0;i<4;i++)d.box(.45+i*.9,0,0,.88,9.6,.34);d.set(IRN,8);for(const h of[1.2,4.4,7.6])d.box(1.8,h,0,3.6,.34,.46);d.set(GOLD,8);d.push(M4.t(3.1,3.6,.3),M4.rx(Math.PI/2));ringSolid(d,.3,.06);d.pop();for(const h of[1.35,4.55,7.75])for(let i=0;i<4;i++)d.ball(.45+i*.9,h,.24,.09);doorM=d.build();const c=new Mesh();c.box(0,0,0,7.4,10,.5);doorC=new Collider([c])}
  const nearDoor=()=>S.mode=='play'&&Math.hypot(pl.p[0],pl.p[2]-DZ)<11&&Math.abs(pl.p[1]-CT.hy)<8;
  function update(dt){const o=nearDoor()?1:0,p=open;open=clamp(open+(o?1:-1)*dt/1.3);if((p==0&&open>0)||(p==1&&open<1)){Snd.play('wood',{v:.45,r:.42});Snd.play('land',{v:.25,r:.7})}}
  function push(p,r){if(open>.55||Math.abs(p[0])>5||Math.abs(p[2]-DZ)>2||Math.abs(p[1]-CT.hy)>12)return-2;const q=[p[0],p[1]-CT.hy,p[2]-DZ],u=doorC.push(q,r);if(u>-2){p[0]=q[0];p[1]=q[1]+CT.hy;p[2]=q[2]+DZ}return u}
  const dB=new Float32Array(32*16);function draw(prog,P,o){if(!sphIn(P,0,CT.hy+5,DZ,9))return;const e=open*open*(3-2*open);for(const s of[-1,1]){dB.set(M4.chain(M4.t(-s*3.62,CT.hy,DZ),M4.ry(s>0?e*1.62:Math.PI-e*1.62)),0);skin(prog,dB,doorM,o)}}
  const inside=p=>Math.abs(p[0]-ROOM.c[0])<ROOM.h[0]&&Math.abs(p[1]-ROOM.c[1])<ROOM.h[1]+.6&&Math.abs(p[2]-ROOM.c[2])<ROOM.h[2];
  function build(m,trees){R=rng(2027);const y=CT.y;m.ao=null;
    // 外墙：连续宽走道，塔楼靠在墙外，不挡路
    const N=48,W=i=>{const a=Math.PI/2+TAU*(i+.5)/N;return[CT.x+Math.cos(a)*CT.R,CT.z+Math.sin(a)*CT.R]},TOP=y+13,ST=[5,17,30,42];
    m.ao=p=>mix(.64,1,sst(y-6,y+4,p[1]));for(let i=0;i<N;i++)rampart(m,W(i),W(i+1),i==N-1?y-.05:y-9,TOP,9,{out:-1,open:ST.includes(i)?1:0,gate:i==N-1?5.2:0,sp:6.6});m.ao=null;
    for(let i=0;i<N;i++){if(i%3==1&&i!=N-1&&i>1){const a=Math.PI/2+TAU*(i+.5)/N,r=5.4,q=CT.R+4.5+r-.9;tower(m,CT.x+Math.cos(a)*q,y-10,CT.z+Math.sin(a)*q,r,33+(i%2)*5,i%6==1?REDS[i%4]:null,{win:3})}}
    // 上城墙的楼梯，四处，贴着墙内侧
    for(const i of ST){const A=W(i),B=W(i+1),dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz);m.push(M4.basis([dz/L,0,-dx/L],[0,1,0],[dx/L,0,dz/L],[A[0],0,A[1]]));m.set(CL,14);flight(m,-6.7,y,1.5,4.4,TOP,L-1.5,true);m.pop()}
    // 正门两座塔
    const gz=W(0)[1];for(const s of[-1,1]){tower(m,s*14.2,y-6,gz+8.4,7.2,40,REDS[0],{win:3,flag:s>0?BL:[.74,.20,.18]});banner(m,s*6.4,y+11.4,gz+4.6,0,s>0?BL:[.74,.20,.18],6)}m.solid=false;m.set(IRN,8);for(let i=0;i<9;i++)m.box(-4.4+i*1.1,y+8.6,gz,.16,3.2,.16);m.solid=true;
    // 房子
    const used=[];const put=(x,z,a,w,d,fl,o)=>{used.push([x,z,Math.max(w,d)*.62+.4]);house(m,x,y,z,a,w,d,fl,o)};
    for(const s of[-1,1])[118.4,107,82.4,71].forEach((z,i)=>put(s*22.2,z,-s*Math.PI/2,8.5+R()*.4,8.6,2+((i+(s>0))%2)));
    guild(m,45,30,-Math.PI/2);used.push([45,30,14]);
    for(const[x,z,a,fl]of[[-43,20,Math.PI/2,3],[-42.5,33,1.62,2],[-39.5,42.5,1.9,3],[39.5,43,-1.9,2],[36.5,8,-.95,3],[-35.5,6,.95,2],[-24.5,-6,.35,3],[24.5,-6,-.35,2]])put(x,z,a,8.4,8,fl);
    const ring=(r,face)=>{const n=Math.floor(TAU*r/11.6);for(let i=0;i<n;i++){const a=TAU*(i+R()*.12)/n,x=CT.x+Math.cos(a)*r,z=CT.z+Math.sin(a)*r,w=7.4+R()*1.6;const da=Math.abs((((a-Math.PI/2)/TAU*NR-.5)%1+1)%1);if(r>112&&Math.min(da,1-da)*TAU*r/NR<w*.6+3.6)continue;if(Math.abs(x)<(z>PLAZA[1]?29:21)&&z>-20)continue;if(Math.hypot(x-PLAZA[0],z-PLAZA[1])<PLAZA[2]+7)continue;if(used.some(u=>Math.hypot(u[0]-x,u[1]-z)<u[2]+5.6))continue;const hd=Math.hypot(x,z-CT.hz);if(hd<109)continue;
        if(R()<.06){trees.push({k:0,x,y:y-.1,z,s:.9+R()*.4,au:R()<.4});for(let k=0;k<3;k++)trees.push({k:2,x:x+R()*6-3,y:y-.1,z:z+R()*6-3,s:.6+R()*.5});continue}put(x,z,face>0?Math.PI/2-a:-Math.PI/2-a,w,7.6,R()<.35?3:2)}};
    ring(180.5,1);ring(167.5,-1);ring(144.5,1);ring(131.5,-1);ring(108.5,1);ring(86,1);
    for(let i=0;i<12;i++){const a=TAU*(i+.5)/12+.2,x=Math.cos(a)*138,z=CT.z+Math.sin(a)*138;if(z>-20&&Math.abs(x)<40||Math.hypot(x,z-CT.hz)<108||used.some(u=>Math.hypot(u[0]-x,u[1]-z)<u[2]+2.6))continue;tower(m,x,y,z,3,24+i%3*5,i%2?REDS[2]:SLATE,{win:3,seg:12})}
    // 集市
    let k=0;for(const s of[-1,1])for(const z of[121,115,109,103,86.5,80.5,74.5,68.5])stall(m,s*11.4,z,-s*Math.PI/2,k++);for(const a of[2.0,2.3,2.62,.52,.84,1.14,3.65,3.95,5.5,5.8])stall(m,Math.cos(a)*27,PLAZA[1]+Math.sin(a)*27,-Math.PI/2-a,k++);
    fountain(m,PLAZA[0],PLAZA[1]);castle(m);
    for(let i=0;i<10;i++){const a=TAU*(i+.5)/10;lamp(m,Math.cos(a)*18,PLAZA[1]+Math.sin(a)*18)}for(const s of[-1,1])for(let z=130;z>66;z-=16)lamp(m,s*7.6,z);
    for(const[r]of RINGS)for(let i=0;i<Math.round(r/6);i++){const a=TAU*i/Math.round(r/6),x=Math.cos(a)*(r-3.4),z=CT.z+Math.sin(a)*(r-3.4);if(Math.hypot(x,z-CT.hz)<92||Math.hypot(x,z-PLAZA[1])<36||Math.abs(x)<17&&z>0)continue;m.det=true;lamp(m,x,z);m.det=false}
    // 彩旗绳
    m.solid=false;for(let z=128;z>66;z-=10){const pts=[];for(let i=0;i<=18;i++){const t=i/18;pts.push([mix(-17.5,17.5,t),y+10-Math.sin(t*Math.PI)*2.2,z])}m.set(TB,2);m.tube(pts,.04,3);for(let i=0;i<18;i++){const p=mix3(pts[i],pts[i+1],.5);m.set([[.82,.26,.20],[.97,.90,.70],BL,[.93,.70,.28]][i%4],7);m.poly([[p[0]-.5,p[1],z],[p[0]+.5,p[1],z],[p[0],p[1]-1.1,z]])}}
    // 推车
    for(const[x,z,a]of[[-12,57,.7],[13,-6,2.2],[-6,152,1.2]]){m.push(M4.t(x,y,z),M4.ry(a),M4.s(1.2));m.set([.52,.34,.21],9);m.box(0,.75,0,2.6,.12,1.5);for(const s of[-1,1]){m.box(0,.85,s*.72,2.6,.45,.1);m.push(M4.t(-.2,.6,s*.9),M4.rx(Math.PI/2));ringSolid(m,.58,.07);m.pop()}m.set([.86,.70,.32],2);for(let i=0;i<7;i++)m.ball(-1+i*.33,1.05,(i%2-.5)*.6,.38,.3,.36,6,4);m.pop()}m.solid=true;
    for(const[x,z,s]of[[-16,61,1.2],[16,61,1.2],[-31,24,.95],[31,17,1.0],[-16.5,3,1.05],[16.5,3,1.05]])trees.push({k:0,x,y:y-.1,z,s,au:1});
    for(let i=0;i<150;i++){const a=R()*TAU,r=CT.R+17+R()*14,x=Math.cos(a)*r,z=CT.z+Math.sin(a)*r;if(Math.abs(x)<26&&z>0)continue;trees.push({k:2,x,y:H(x,z)-.1,z,s:.7+R()*1.1})}
  }
  return{build,list,update,push,draw,inside,mt:9}})();
