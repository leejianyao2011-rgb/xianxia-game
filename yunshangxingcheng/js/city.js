// 王城：圆形城墙、石桥大道、集市街、喷泉广场、冒险者协会、山顶城堡
const CT={x:0,z:-130,R:120,y:14,hz:-150,hy:40};   // 城心、半径、街面高度、城堡山
const PLAZA=[0,-60,21.5];
const cityD=(x,z)=>Math.hypot(x-CT.x,z-CT.z);
const inCity=(x,z)=>cityD(x,z)<CT.R+14||Math.abs(x)<13&&z>-14&&z<106;
// 石板路：返回 0~1
function paved(x,z){const d=cityD(x,z),hd=Math.hypot(x,z-CT.hz);let p=0;const s=(v,w)=>sst(w+.5,w-.5,Math.abs(v));
  if(d<117){p=Math.max(s(d-74,3.1),s(d-106,2.6));if(z>-84)p=Math.max(p,s(x,z>-46?13:6.4));p=Math.max(p,sst(PLAZA[2]+.6,PLAZA[2]-.6,Math.hypot(x-PLAZA[0],z-PLAZA[1])));
    const a=Math.atan2(z-CT.z,x);if(d>60)for(let i=0;i<12;i++){const b=TAU*(i+.5)/12;let q=Math.abs(((a-b+Math.PI*3)%TAU)-Math.PI)*d;p=Math.max(p,sst(2.4,1.7,q))}}
  return Math.max(p,sst(31,30,hd))}
function cityHeight(h,x,z,n){const d=cityD(x,z),hd=Math.hypot(x,z-CT.hz);
  h=mix(h,7.5+n*9,sst(235,165,d));h=mix(h,7+n*4,sst(46,20,Math.abs(x))*sst(-20,0,z)*sst(84,64,z));
  const c=sst(142,124,d);h=mix(h,CT.y,c);h=mix(h,CT.hy,sst(55,34,hd)*c);
  if(Math.abs(x)<10&&z>-118&&z<-78)h=Math.min(h,mix(h,CT.y+26*clamp((-82-z)/34)-2,sst(10,6,Math.abs(x))));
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
  // 带垛口的墙段 a→b
  function rampart(m,a,b,y0,y1,t,col=CS){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);m.push(M4.basis([dx/L,0,dz/L],[0,1,0],[-dz/L,0,dx/L],[a[0],0,a[1]]));m.set(col,13);m.box(L/2,y0,0,L+.4,y1-y0,t);m.set(CL,13);m.box(L/2,y1-2.0,0,L,.5,t+.7);
    m.set(col,13);for(const s of[-1,1]){m.box(L/2,y1,s*(t/2-.35),L,.9,.7);m.solid=false;const n=Math.round(L/2.2);for(let i=0;i<n;i++)m.box((i+.5)*L/n,y1+.9,s*(t/2-.35),1.2,.85,.7);m.solid=true}m.pop()}
  const winBox=(m,x,y,z,ry,w=.8,h=1.2,lit=R()<.22,fl=R()<.4)=>{const s=m.solid;m.solid=false;m.push(M4.t(x,y,z),M4.ry(ry));m.set(TB,9);m.box(0,-.10,.02,w+.26,h+.22,.12);m.set(lit?LIT:GLS,lit?3:2);m.box(0,0,.04,w,h,.14);m.det=true;m.set(TB,9);m.box(0,0,.08,.07,h,.12);m.box(0,h*.5,.08,w,.07,.12);
    if(fl){m.box(0,-.34,.22,w+.3,.24,.36);for(let i=0;i<4;i++){m.set(i%2?[.90,.22,.20]:[1,.62,.55],2);m.ball(-w*.42+i*w*.28,.0,.24,.15,.14,.14,5,3)}m.set([.32,.52,.24],2);m.box(0,-.14,.24,w+.2,.12,.34)}m.det=false;m.pop();m.solid=s};
  // 民居：石砌底层、木架挑楼、陡红瓦。前门朝 +z
  function house(m,x,y,z,a,w,d,fl,o={}){m.push(M4.t(x,y,z),M4.ry(a));const h1=3.1,h2=2.9*(fl-1),J=.45,stone=o.stone??R()<.25,W=w+(fl>1?J*2:0),D=d+(fl>1?J*2:0),top=h1+h2,rc=o.roof||REDS[R()*4|0],pl=mix3(PL,[.90,.74,.52],R()*.6);
    m.ao=p=>mix(.68,1,sst(y,y+2.4,p[1]));m.set(CS,13);m.box(0,-2.2,0,w,h1+2.2,d);m.ao=null;
    if(fl>1){if(stone)m.set(CL,13);else m.set(pl,2);m.box(0,h1,0,W,h2,D);m.solid=false;m.set(TB,9);for(const s of[-1,1]){for(const u of[-1,1])m.box(u*W/2,h1,s*D/2,.30,h2,.30);m.box(0,h1-.12,s*D/2,W+.3,.30,.3);m.box(0,top-.25,s*D/2,W+.3,.28,.28);m.box(s*W/2,h1-.12,0,.3,.30,D);
        if(!stone){m.det=true;for(let k=1;k<fl;k++){const yy=h1+2.9*(k-1);m.box(0,yy+1.35,s*D/2,W,.16,.16);for(const u of[-1,1]){m.push(M4.t(u*W*.36,yy+.1,s*(D/2+.02)),M4.rz(u*.42));m.box(0,0,0,.18,1.4,.12);m.pop();m.box(u*W*.20,yy,s*D/2,.18,2.8,.16);m.box(s*W/2,yy,u*D*.24,.16,2.8,.18)}m.box(s*W/2,yy+1.35,0,.16,.16,D)}m.det=false}}m.solid=true}
    // 屋顶
    const e=.55,rh=W*(o.pitch||.62),X=W/2+e,Z=D/2+e,y0=top-.35;m.set(stone?CL:pl,2);for(const s of[-1,1]){const q=[[-W/2,top,s*D/2],[W/2,top,s*D/2],[0,top+rh*.90,s*D/2]];m.poly(s>0?q:q.reverse())}
    for(const s of[-1,1]){const A=[s*X,y0,-Z],B=[s*X,y0,Z],C=[0,top+rh,Z],E=[0,top+rh,-Z],L=Math.hypot(X,top+rh-y0),q=s>0?[B,A,E,C]:[A,B,C,E];m.set(rc,4);m.poly(q,p=>[p[2],p[0]==0?L:0]);m.set(TB,2);m.poly(q.map(p=>[p[0],p[1]-.24,p[2]]).reverse());m.solid=false;for(const zz of[-Z,Z])m.poly([[s*X,y0,zz],[0,top+rh,zz],[0,top+rh-.42,zz],[s*X,y0-.34,zz]]);m.poly([A,B,[B[0],B[1]-.24,B[2]],[A[0],A[1]-.24,A[2]]]);m.solid=true}
    m.solid=false;m.set(mix3(rc,[.3,.12,.1],.35),2);m.box(0,top+rh-.12,0,.36,.26,Z*2);
    if(o.front!==false&&R()<.45){const s=R()<.5?1:-1;m.push(M4.t(s*W*.24,top+rh*.30,0),M4.ry(s*Math.PI/2));m.set(pl,2);m.box(0,-.4,0,1.5,1.5,1.6);m.set(rc,4);for(const u of[-1,1])m.poly([[u*1.05,1.0,1.1],[0,1.9,1.1],[0,1.9,-1.4],[u*1.05,1.0,-1.4]],p=>[p[2],p[0]==0?1.4:0]);m.set(pl,2);m.poly([[-.75,1.1,.8],[.75,1.1,.8],[0,1.75,.8]]);m.pop();winBox(m,s*(W*.24+.80),top+rh*.30+.1,0,s*Math.PI/2,.6,.7,undefined,false)}
    if(R()<.75){const u=R()<.5?1:-1,zz=(R()-.5)*D*.6;m.set(CD,13);m.box(u*W*.24,top+rh*.25,zz,.85,rh*.95,.85);m.set(CL,13);m.box(u*W*.24,top+rh*1.2,zz,1.1,.25,1.1)}
    // 门窗
    const n=Math.max(2,Math.round(w/2.1));for(let i=0;i<n;i++){const px=((i+.5)/n-.5)*w;if(i==(n>>1)){m.set(CL,13);m.box(px,-.05,d/2,1.7,2.55,.24);m.set(o.door||[.45,.27,.17],9);m.box(px,0,d/2+.08,1.2,2.2,.2);m.set(GOLD,8);m.ball(px+.42,1.05,d/2+.22,.07,.07,.07,6,4);m.set(CD,13);m.box(px,-.3,d/2+.55,1.9,.38,.9)}else winBox(m,px,1.05,d/2+.01,0);
      if(!o.back)for(let k=1;k<fl;k++)winBox(m,((i+.5)/n-.5)*W*.9,h1+2.9*(k-1)+.75,D/2+.02,0)}
    for(const s of[-1,1])for(let k=0;k<fl;k++)winBox(m,s*((k?W:w)/2+.01),k?h1+2.9*(k-1)+.75:1.05,(R()-.5)*d*.3,s*Math.PI/2);for(let k=0;k<fl;k++)winBox(m,(R()-.5)*w*.4,k?h1+2.9*(k-1)+.75:1.05,-((k?D:d)/2+.01),Math.PI);
    // 爬藤
    if(R()<.38){const u=R()<.5?-1:1;for(let i=0;i<9;i++){const t=i/9;m.set(mix3([.24,.44,.20],[.42,.60,.26],R()),2);m.ball(u*(w/2-.2-R()*1.2*(1-t)),.4+t*(top-.8),d/2+(t*top>h1?J:0)+.06,.42+R()*.3,.40+R()*.25,.20,6,4);if(R()<.35){m.set([.86,.20,.22],2);m.ball(u*(w/2-.4-R()*.8),.6+t*(top-1),d/2+(t*top>h1?J:0)+.24,.12,.12,.1,5,3)}}}
    m.solid=true;m.pop()}
  // 摊位：布篷、木桌、满桌货物
  function stall(m,x,z,a,k){const y=CT.y;m.push(M4.t(x,y,z),M4.ry(a));m.solid=false;const c=[[.96,.90,.74],[.24,.34,.62],[.82,.30,.22],[.92,.70,.30],[.34,.52,.40]][k%5],c2=k%2?c:[.97,.93,.82];m.set(TB,9);for(const s of[-1,1]){m.box(s*2.1,0,1.2,.13,2.5,.13);m.box(s*2.1,0,-1.2,.13,3.1,.13)}
    for(let i=0;i<8;i++){const x0=-2.4+i*.6;m.set(i%2?c:c2,7);const sg=.12*Math.sin(i/7*Math.PI);m.poly([[x0,2.5-sg,1.75],[x0+.6,2.5-sg,1.75],[x0+.6,3.15-sg,-1.35],[x0,3.15-sg,-1.35]]);m.poly([[x0,2.5-sg,1.75],[x0+.6,2.5-sg,1.75],[x0+.3,2.10-sg,1.80]])}
    m.solid=true;m.set([.56,.37,.23],9);m.box(0,.60,.85,4.1,.12,1.1);m.solid=false;m.det=true;for(const s of[-1,1])m.box(s*1.8,0,.85,.14,.62,.9);
    const goods=[[[.86,.58,.28],.19,.11],[[.83,.20,.16],.12,.12],[[.45,.62,.24],.17,.13],[[.95,.62,.20],.13,.13],[[.62,.36,.56],.12,.11]];for(let b=0;b<4;b++){const g=goods[(k+b)%5],bx=-1.5+b*1.0;m.set([.62,.43,.25],9);m.push(M4.t(bx,.72,.9));m.lathe([[.28,0],[.42,.2],[.36,.2],[.3,.08]],9);m.pop();for(let i=0;i<8;i++){const an=i*2.4,r=.24*Math.sqrt(i/8);m.set(mix3(g[0],[1,.9,.6],R()*.25),2);m.ball(bx+Math.cos(an)*r,0.94+(8-i)*.018,.9+Math.sin(an)*r,g[1]*.8,g[2]*.8,g[1]*.7,6,4)}}
    m.det=false;m.set([.50,.33,.21],9);for(const q of[-2.5,2.6]){if(R()<.3)continue;m.push(M4.t(q,0,.5));if(R()<.5)m.lathe([[.34,0],[.44,.45],[.34,.95],[0,.93]],10);else m.box(0,0,0,.8,.7,.8);m.pop()}m.solid=true;m.pop();
    const M=M4.mul(M4.t(x,y,z),M4.ry(a));list.push({k:2+k%2*0,p:M4.pt(M,[(R()-.5)*1.6,.24,.0]),yaw:a,stand:1})}
  function lamp(m,x,z,y=CT.y){m.push(M4.t(x,y,z));m.solid=false;m.set(IRN,8);m.lathe([[.32,0],[.24,.4],[.09,.6],[.07,3.0],[.2,3.1],[0,3.15]],8);m.set(LIT,3);m.box(0,3.15,0,.34,.5,.34);m.set(IRN,8);m.lathe([[.42,3.65],[.1,3.95],[0,4.2]],4);m.solid=true;m.pop()}
  function banner(m,x,y,z,a,c,L=4.2){m.push(M4.t(x,y,z),M4.ry(a));m.solid=false;m.set(TB,9);m.box(0,0,.35,1.6,.12,.12);m.set(c,7);m.poly([[-.65,0,.38],[.65,0,.38],[.65,-L,.38],[0,-L-.6,.38],[-.65,-L,.38]]);m.set(GOLD,7);m.poly([[0,-1.0,.41],[.36,-1.5,.41],[0,-2.2,.41],[-.36,-1.5,.41]]);m.solid=true;m.pop()}
  // 冒险者协会
  function guild(m,x,z,a){house(m,x,CT.y,z,a,15,10,3,{stone:false,roof:[.62,.20,.16],pitch:.55,door:[.36,.20,.13]});m.push(M4.t(x,CT.y,z),M4.ry(a));
    m.set(CL,13);for(const s of[-1,1]){m.box(s*2.0,0,6.6,.6,3.2,.6);m.set(CL,13)}m.set(TB,9);m.box(0,3.2,6.0,5.4,.35,2.4);m.set([.62,.20,.16],4);m.poly([[-3,3.5,7.5],[3,3.5,7.5],[3,4.5,5.2],[-3,4.5,5.2]],p=>[p[0],p[2]]);
    // 招牌：盾与双剑
    m.solid=false;m.push(M4.t(0,6.7,5.75));m.set(TB,9);m.box(0,-1.5,0,3.4,3.4,.2);m.set(GOLD,8);m.poly([[-1.05,1.3,.14],[-1.05,-.1,.14],[0,-1.25,.14],[1.05,-.1,.14],[1.05,1.3,.14]]);m.set([.74,.20,.18],2);m.poly([[-.86,1.12,.18],[-.86,-.04,.18],[0,-1.0,.18],[.86,-.04,.18],[.86,1.12,.18]]);for(const s of[-1,1]){m.push(M4.t(0,.1,.24),M4.rz(s*.75));m.set([.88,.91,.95],8);m.box(0,-.75,0,.17,2.2,.06);m.set(GOLD,8);m.box(0,-.80,0,.62,.13,.1);m.box(0,-1.25,0,.12,.46,.1);m.pop()}m.pop();
    // 委托板
    m.push(M4.t(5.1,0,6.4));m.solid=true;m.set(TB,9);m.box(0,.75,0,2.9,1.8,.16);m.solid=false;for(const s of[-1,1])m.box(s*1.3,0,0,.16,2.8,.16);m.set([.62,.20,.16],4);m.box(0,2.7,0,3.4,.16,.8);for(let i=0;i<9;i++){m.set(i%4==1?[.98,.86,.62]:[.98,.95,.86],2);m.push(M4.t(-1.1+(i%5)*.54,1.05+(i/5|0)*.78,.09),M4.rz((R()-.5)*.25));m.box(0,0,0,.42,.56,.03);m.pop()}m.solid=true;m.pop();
    m.pop();const M=M4.mul(M4.t(x,CT.y,z),M4.ry(a));for(const s of[-1,1]){const p=M4.pt(M,[s*5.6,8.8,5.5]);banner(m,p[0],p[1],p[2],a,s>0?[.74,.20,.18]:BL,3.6)}}
  function fountain(m,x,z){m.push(M4.t(x,CT.y,z));m.set(CL,13);m.lathe([[5.0,-.5],[5.0,.35],[4.4,.38],[4.4,.95],[3.9,.95],[3.9,.5],[0,.5]],20,{flat:1});m.set([.40,.74,.90],2);m.solid=false;m.lathe([[3.9,.78],[0,.80]],20);m.set(CL,13);m.solid=true;m.lathe([[.9,.5],[.6,1.2],[.55,2.0],[2.0,2.5],[2.1,2.75],[1.8,2.72],[0,2.6]],16);m.solid=false;m.set([.52,.82,.95],2);m.lathe([[1.8,2.7],[0,2.72]],14);m.set(CL,13);m.lathe([[.4,2.6],[.35,3.6],[.9,3.9],[.9,4.05],[0,4.0]],12);
    m.set([.70,.90,1],2);for(let i=0;i<8;i++){const a=TAU*i/8;m.tube([[Math.cos(a)*1.9,2.7,Math.sin(a)*1.9],[Math.cos(a)*2.5,2.4,Math.sin(a)*2.5],[Math.cos(a)*2.8,.8,Math.sin(a)*2.8]],.07,4)}
    // 顶上的骑士石像
    m.set([.80,.80,.74],0);m.lathe([[.42,4.0],[.34,4.8],[.2,5.2]],8);m.ball(0,5.5,0,.34);m.box(.45,4.2,.3,.1,2.0,.1);m.solid=true;m.pop()}
  function castle(m){const y=CT.hy,cz=CT.hz;const at=(x,z)=>[x,cz+z];
    const P=[];for(let i=0;i<10;i++){const a=TAU*(i+.5)/10+Math.PI/2;P.push([Math.cos(a)*30,Math.sin(a)*30])}
    P.forEach((p,i)=>{const q=P[(i+1)%10];if(i!=9)rampart(m,at(...p),at(...q),y-14,y+8,3.2);tower(m,p[0],y-10,cz+p[1],i==0||i==9?4.6:3.7,i==0||i==9?28:23+(i%3)*4,i%3==1?SLATE:REDS[0],{win:2,flag:i%2?null:[.74,.20,.18]})});
    // 城堡门
    const gz=cz+Math.sin(TAU*9.5/10+Math.PI/2)*30;m.push(M4.t(0,y,cz+P[0][1]));m.set(CS,13);m.arch(14,13,4,2.6,5.0,12);m.set(CL,13);m.box(0,12.4,0,14.6,.8,4.8);m.set(CS,13);for(let i=0;i<6;i++)for(const s of[-1,1])m.box(-6+i*2.4,13.2,s*2,1.3,1.1,.6);m.pop();
    // 主楼：层层抬高
    const blk=(x,z,w,d,h,rf,rh=.8)=>{m.push(M4.t(x,y-2,cz+z));m.set(CS,13);m.box(0,0,0,w,h+2,d);m.set(CL,13);m.box(0,h+1.2,0,w+1.2,.9,d+1.2);m.set(CS,13);m.solid=false;const n=Math.round(w/2);for(let i=0;i<n;i++)for(const s of[-1,1])m.box(-w/2+(i+.5)*w/n,h+2.1,s*(d/2+.25),w/n*.55,1,.6);const k=Math.round(d/2);for(let i=0;i<k;i++)for(const s of[-1,1])m.box(s*(w/2+.25),h+2.1,-d/2+(i+.5)*d/k,.6,1,d/k*.55);
      for(let r=0;r<Math.floor(h/7);r++)for(let i=0;i<Math.round(w/4);i++)for(const s of[-1,1]){const px=-w/2+(i+.5)*w/Math.round(w/4),py=5+r*7;m.set(CL,13);m.box(px,py-.3,s*d/2,1.7,3.3,.3);m.set(R()<.2?LIT:GLS,R()<.2?3:2);m.box(px,py,s*(d/2+.06),1.05,2.6,.3)}
      m.solid=true;if(rf){const H=w*rh,t=h+2;m.set(rf,4);for(const s of[-1,1])m.poly(s>0?[[w/2,t,d/2],[w/2,t,-d/2],[0,t+H,-d/2+2],[0,t+H,d/2-2]]:[[-w/2,t,-d/2],[-w/2,t,d/2],[0,t+H,d/2-2],[0,t+H,-d/2+2]],p=>[p[2],p[1]*1.1]);for(const s of[-1,1])m.poly(s>0?[[-w/2,t,d/2],[w/2,t,d/2],[0,t+H,d/2-2]]:[[w/2,t,-d/2],[-w/2,t,-d/2],[0,t+H,-d/2+2]],p=>[p[0],p[1]*1.1])}m.pop()};
    blk(0,-6,25,20,30,null);blk(0,-9,17,13,52,SLATE,1.25);blk(-14,2,10,13,17,REDS[1]);blk(14,1,10,14,20,REDS[0]);
    tower(m,-11,y,cz+3.5,3.7,54,REDS[0],{rh:3.2,flag:BL});tower(m,11.5,y,cz+2.5,4.4,63,REDS[1],{rh:3.0,flag:[.74,.20,.18]});tower(m,-9,y,cz-16,5.2,84,SLATE,{rh:3.4,win:4,flag:GOLD});tower(m,8,y,cz-17,3.1,98,REDS[0],{rh:4.4,win:4});tower(m,0,y+50,cz-2,2.1,18,SLATE,{rh:3.2,win:1});
    for(const s of[-1,1])banner(m,s*4.2,y+17,cz+3.1,0,s>0?BL:[.74,.20,.18],7);
    m.set([.42,.27,.17],9);m.box(0,y,cz+3.1,4.6,5.6,.5);m.set(CL,13);m.push(M4.t(0,y,cz+3.2));m.arch(7,7.4,.6,2.3,3.4);m.pop();
    // 从广场上山的大台阶
    m.set(CL,13);stairs(m,0,CT.y+.1,-82,10,CT.hy+.05,-116.5,false);for(const s of[-1,1]){m.set(CS,13);const X=s*5.9,Y0=CT.y,Y1=CT.hy;m.poly([[X+.8,Y0-4,-81],[X+.8,Y0-4,-117],[X+.8,Y1+1.1,-117],[X+.8,Y0+1.3,-81]]);m.poly([[X-.8,Y0-4,-81],[X-.8,Y0-4,-117],[X-.8,Y1+1.1,-117],[X-.8,Y0+1.3,-81]]);m.poly([[X-.8,Y0+1.3,-81],[X+.8,Y0+1.3,-81],[X+.8,Y1+1.1,-117],[X-.8,Y1+1.1,-117]]);m.poly([[X-.8,Y0-4,-81],[X+.8,Y0-4,-81],[X+.8,Y0+1.3,-81],[X-.8,Y0+1.3,-81]]);tower(m,s*8.6,CT.y,-83,2.7,s<0?17:11,s<0?REDS[0]:REDS[2],{win:2})}}
  function build(m,trees){R=rng(2027);const y=CT.y;m.ao=null;
    // 外墙与塔
    const N=36,W=i=>{const a=Math.PI/2+TAU*(i+.5)/N;return[CT.x+Math.cos(a)*CT.R,CT.z+Math.sin(a)*CT.R]};
    m.ao=p=>mix(.64,1,sst(5,20,p[1]));for(let i=0;i<N;i++)if(i!=N-1)rampart(m,W(i),W(i+1),0,y+11,6);m.ao=null;
    for(let i=0;i<N;i++){if(i==0||i==N-1)continue;if(i%3==1){const p=W(i);tower(m,p[0],0,p[1],4.3,y+15.5+(i%2)*3.5,i%6==1?REDS[i%4]:null,{win:3})}}
    // 正门
    const gz=W(0)[1];for(const s of[-1,1])tower(m,s*9.6,0,gz+1,4.6,y+19,REDS[0],{win:3,flag:s>0?BL:[.74,.20,.18]});m.push(M4.t(0,y,gz));m.set(CS,13);m.box(0,-14,0,16,14.05,8);m.arch(12,13.5,8,3.9,5.6,14);m.set(CL,13);m.box(0,12.2,0,12.6,.8,9);m.set(CS,13);for(let i=0;i<5;i++)for(const s of[-1,1])m.box(-4.8+i*2.4,13.5,s*3.7,1.3,1.2,.6);m.set(IRN,8);m.solid=false;for(let i=0;i<7;i++)m.box(-3.3+i*1.1,7.3,2,.14,2.6,.14);m.solid=true;m.pop();banner(m,-5.0,y+11,gz+4,0,BL,6);banner(m,5.0,y+11,gz+4,0,[.74,.20,.18],6);
    // 石桥大道：从山坡一直通到城门
    const z0=104,z1=gz+3.5,yb=t=>mix(37.75,y+.12,t),nb=12,w=4.6;const at=i=>[mix(z0,z1,i/nb),yb(i/nb)];
    for(let i=0;i<nb;i++){const[a,ya]=at(i),[b,yc]=at(i+1);m.set(CL,14);m.poly([[-w,ya,a],[w,ya,a],[w,yc,b],[-w,yc,b]],p=>[p[0],p[2]]);m.set(CS,13);m.ao=p=>mix(.62,1,sst(5,17,p[1]));
      for(const s of[-1,1]){const X=s*(w+.9);const q=(x,f)=>{const v=[[x,-3,a],[x,-3,b],[x,yc+f,b],[x,ya+f,a]];m.poly(x>0?v.reverse().reverse():v.reverse(),p=>[p[2],p[1]])};q(X,1.0);m.poly([[s*w,ya-.2,a],[s*w,yc-.2,b],[s*w,yc+1.0,b],[s*w,ya+1.0,a]],p=>[p[2],p[1]]);m.poly([[s*w,ya+1,a],[s*w,yc+1,b],[X,yc+1,b],[X,ya+1,a]]);
        m.solid=false;for(let k=0;k<4;k++){const t=(k+.5)/4;m.box(s*(w+.45),mix(ya,yc,t)+.95,mix(a,b,t),.9,.8,1.25)}m.solid=true;
        if(i){m.box(s*(w+2.2),-3,a,3.6,ya+3.4,4.6);if(i%3==0)tower(m,s*(w+3.6),0,a,3.4,ya+2.6,null,{win:1,seg:12});else{m.box(s*(w+3.6),ya+.4,a,.7,1.5,4.6)}}}m.ao=null}
    for(let i=1;i<nb;i+=2)for(const s of[-1,1]){const[a,ya]=at(i+.5);lamp(m,s*3.9,a,ya)}
    // 集市街与广场四周的房子
    const used=[];const put=(x,z,a,w,d,fl,o)=>{used.push([x,z,Math.max(w,d)*.5+.6]);house(m,x,y,z,a,w,d,fl,o)};
    for(const s of[-1,1]){[-20,-29.5,-39].forEach((z,i)=>put(s*17.2,z+(s>0?0:1),-s*Math.PI/2,8+R(),8.4,2+((i+(s>0))%2)))}
    guild(m,27.5,-62,-Math.PI/2);used.push([27.5,-62,10]);
    for(const[x,z,a,fl]of[[-26.5,-54,1.45,3],[-27,-65,1.60,2],[-22.5,-76,2.2,3],[22.5,-79,-2.3,3],[23,-45.5,-.95,2],[-22.5,-44.5,.95,3]])put(x,z,a,8.4,8,fl);
    // 一圈圈民居
    const ring=(r,face,dp)=>{const n=Math.floor(TAU*r/9.4);for(let i=0;i<n;i++){const a=TAU*(i+R()*.18)/n,x=CT.x+Math.cos(a)*r,z=CT.z+Math.sin(a)*r;const w=6.4+R()*1.7;const da=Math.abs((((a/TAU*12-.5)%1)+1)%1);if(Math.min(da,1-da)*TAU*r/12<w*.5+2.2)continue;if(Math.abs(x)<13&&z>-86)continue;if(Math.hypot(x-PLAZA[0],z-PLAZA[1])<PLAZA[2]+4.5)continue;if(used.some(u=>Math.hypot(u[0]-x,u[1]-z)<u[2]+4.6))continue;if(Math.hypot(x,z-CT.hz)<54)continue;
        if(R()<.05){trees.push({k:0,x,y:y-.1,z,s:.8+R()*.3,au:R()<.4});continue}put(x,z,face>0?Math.PI/2-a:-Math.PI/2-a,w,dp,R()<.35?3:2,{back:r>90})}};
    ring(64.5,1,7.4);ring(84,-1,8);ring(95.6,1,8);
    for(let i=0;i<7;i++){const a=TAU*(i+.3)/7+.4,x=Math.cos(a)*90,z=CT.z+Math.sin(a)*90;if(z>-60&&Math.abs(x)<26)continue;tower(m,x,y,z,2.4,17+i%3*4,i%2?REDS[2]:SLATE,{win:2,seg:12})}
    // 集市
    let k=0;for(const s of[-1,1])for(let z=-16;z>-44;z-=5.3)stall(m,s*8.4,z,-s*Math.PI/2,k++);for(const[a,r]of[[2.3,16],[2.72,16.2],[3.14,16],[.62,16],[.95,16.2],[4.2,16],[5.15,16]])stall(m,Math.cos(a)*r,PLAZA[1]+Math.sin(a)*r,-Math.PI/2-a,k++);
    fountain(m,PLAZA[0],PLAZA[1]);castle(m);
    for(let i=0;i<8;i++){const a=TAU*(i+.5)/8;lamp(m,Math.cos(a)*11,PLAZA[1]+Math.sin(a)*11)}for(const s of[-1,1])for(const z of[-14,-26,-38])lamp(m,s*5.7,z);
    // 街上的彩旗绳
    m.solid=false;for(const z of[-19,-28,-37]){const pts=[];for(let i=0;i<=14;i++){const t=i/14;pts.push([mix(-13,13,t),y+8.4-Math.sin(t*Math.PI)*1.8,z])}m.set(TB,2);m.tube(pts,.035,3);for(let i=0;i<14;i++){const p=mix3(pts[i],pts[i+1],.5);m.set([[.82,.26,.20],[.97,.90,.70],BL,[.93,.70,.28]][i%4],7);m.poly([[p[0]-.42,p[1],z],[p[0]+.42,p[1],z],[p[0],p[1]-.95,z]])}}
    // 推车
    m.push(M4.t(-7.5,y,-50.5),M4.ry(.7));m.set([.52,.34,.21],9);m.box(0,.75,0,2.6,.12,1.5);for(const s of[-1,1]){m.box(0,.85,s*.72,2.6,.45,.1);m.push(M4.t(-.2,.6,s*.9),M4.rx(Math.PI/2));ringSolid(m,.58,.07);m.pop()}m.set([.86,.70,.32],2);for(let i=0;i<7;i++)m.ball(-1+i*.33,1.05,(i%2-.5)*.6,.38,.3,.36,6,4);m.pop();m.solid=true;
    // 树：集市边金黄的大树，桥下和城外的灌木
    for(const[x,z,s]of[[-12.4,-46.5,1.05],[12.6,-47,1.0],[-12.6,-13.8,.8],[12.6,-13.8,.8],[-15.5,-70,.85],[14.5,-74.5,.9]])trees.push({k:0,x,y:y-.1,z,s,au:1});
    for(let i=0;i<60;i++){const s=i%2?1:-1,z=96-R()*98,x=s*(9+R()*7);trees.push({k:2,x,y:H(x,z)-.1,z,s:.7+R()*.9})}
    for(let i=0;i<90;i++){const a=R()*TAU,r=126+R()*10,x=Math.cos(a)*r,z=CT.z+Math.sin(a)*r;if(Math.abs(x)<13)continue;trees.push({k:2,x,y:H(x,z)-.1,z,s:.7+R()*1.1})}
  }
  return{build,list}})();
