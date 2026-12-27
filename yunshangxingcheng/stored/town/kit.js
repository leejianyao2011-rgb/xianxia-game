// 小镇用到的建筑构件：柱子、栏杆、台阶、石环等。从旧版 world.js 原样取出
// ---------- 建筑 ----------
const ST=[.87,.86,.78],ST2=[.80,.81,.75],ST3=[.93,.90,.80],WARM=[.88,.77,.58];
const groundAO=(y0,k=5)=>p=>mix(.58,1,sst(0,1,(p[1]-y0)/k));
function column(m,x,y,z,r,h,seg=12){m.push(M4.t(x,y,z));m.box(0,0,0,r*2.9,r*.55,r*2.9,.08);m.lathe([[r*1.28,r*.5],[r*1.36,r*.75],[r*1.12,r*1.0],[r,r*1.25],[r*.96,h*.5],[r*.84,h-r*1.2],[r*.98,h-r*1.1],[r*1.30,h-r*.55]],seg);m.box(0,h-r*.55,0,r*2.9,r*.55,r*2.9,.08);m.pop()}
function balustrade(m,pts,y,step=.95){for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ya=typeof y=='function'?y(a):y,yb=typeof y=='function'?y(b):y;
    m.push(M4.basis([dx/L,(yb-ya)/L,dz/L],[0,1,0],[-dz/L,0,dx/L],[a[0],ya,a[1]]));m.box(L/2,0,0,L,.18,.62);m.box(L/2,.98,0,L,.20,.56,.05);
    const s=m.solid;m.solid=false;m.det=true;const n=Math.max(1,Math.round(L/step));for(let k=0;k<n;k++){m.push(M4.t((k+.5)*L/n,.16,0));m.lathe([[.10,0],[.17,.22],[.08,.52],[.12,.82]],6);m.pop()}m.solid=s;m.det=false;m.pop()}}
function post(m,x,y,z,s=1){m.push(M4.t(x,y,z),M4.s(s));m.box(0,0,0,.95,1.35,.95,.08);m.box(0,1.35,0,1.2,.2,1.2,.06);m.lathe([[.12,1.55],[.42,1.75],[.46,2.0],[.24,2.3],[0,2.55]],8);m.pop()}
function stairs(m,x,y0,z0,w,y1,z1,rail=true){ // 从 z0(低) 到 z1(高)
  const n=Math.max(2,Math.round((y1-y0)/.42)),dz=(z1-z0)/n,dy=(y1-y0)/n;const s=m.solid;m.solid=false;
  for(let i=0;i<n;i++)m.box(x,y0-1.2,z0+dz*(i+.5),w,dy*(i+1)+1.2,Math.abs(dz)*1.02);
  m.solid=true;const c=m.col;const k=m.i.length;m.poly([[x-w/2,y0,z0],[x+w/2,y0,z0],[x+w/2,y1,z1],[x-w/2,y1,z1]]);m.ghost=(m.ghost||[]);m.ghost.push([k,m.i.length]);m.solid=s;
  if(rail)for(const q of[-1,1]){const X=x+q*(w/2+.55);m.push();const L=Math.hypot(z1-z0,y1-y0);m.poly([[X-.5,y0-2,z0],[X-.5,y0-2,z1],[X-.5,y1+.7,z1],[X-.5,y0+.7,z0]]);m.poly([[X+.5,y0-2,z1],[X+.5,y0-2,z0],[X+.5,y0+.7,z0],[X+.5,y1+.7,z1]]);m.poly([[X-.5,y0+.7,z0],[X-.5,y1+.7,z1],[X+.5,y1+.7,z1],[X+.5,y0+.7,z0]]);m.poly([[X-.5,y0-2,z0],[X-.5,y0+.7,z0],[X+.5,y0+.7,z0],[X+.5,y0-2,z0]]);m.pop();post(m,X,y0,z0,1.1);post(m,X,y1,z1,1.1)}}
// 斜坡碰撞面不需要画出来
function dropGhost(m){if(!m.ghost)return;const kill=new Set();for(const[a,b]of m.ghost)for(let i=a;i<b;i+=3)kill.add(i);m.ghostTris=[];const I=[],h=[];for(let i=0;i<m.i.length;i+=3){if(kill.has(i))continue;I.push(m.i[i],m.i[i+1],m.i[i+2]);h.push(m.hit[i/3])}
  const g={i:[],hit:[],p:m.p,mt:m.mt};for(const i of kill){g.i.push(m.i[i],m.i[i+1],m.i[i+2]);g.hit.push(1)}m.i=I;m.hit=h;return g}
function pool(m,P,y){const L=[[0,-5],[0,y-.1],[.12,y+.02],[.7,y+.02],[.8,y-.16],[4.5,y-.16],[4.6,y-.32],[4.6,y-1.6]];const loops=L.map(([d,h])=>offsetLoop(P,d).map(p=>[p[0],h,p[1]]));const n=P.length;
  for(let k=0;k<L.length-1;k++){let u=0;const A=loops[k],B=loops[k+1];for(let i=0;i<n;i++){const j=(i+1)%n;const w=Math.hypot(A[j][0]-A[i][0],A[j][2]-A[i][2]);m.poly([A[i],A[j],B[j],B[i]],q=>[(q===A[i]||q===B[i])?u:u+w,Math.abs(L[k][1]-L[k+1][1])>.5?q[1]:(q===A[i]||q===A[j]?0:Math.abs(L[k+1][0]-L[k][0]))]);u+=w}}}
function rotunda(m,x,y,z,r,h,dome=true){m.push(M4.t(x,y,z));m.ao=groundAO(y,6);m.set(ST,0);m.lathe([[r+2.4,-1.5],[r+2.4,.35],[r+1.5,.4],[r+1.5,.8],[r+.8,.85],[r+.8,1.2],[0,1.2]],28,{flat:1});
  for(let i=0;i<8;i++){const a=TAU*(i+.5)/8;column(m,Math.cos(a)*r,1.2,Math.sin(a)*r,.55,h,10)}
  m.set(ST3,0);m.lathe([[r-.8,h+1.2],[r+.75,h+1.2],[r+.75,h+2.0],[r+1.25,h+2.15],[r+1.25,h+2.7],[r+.5,h+2.85]],28,{flat:1});
  if(dome){m.set([.62,.74,.66],0);m.lathe([[r+.5,h+2.85],[r+.35,h+4.0],[r*.82,h+5.6],[r*.48,h+7.0],[r*.16,h+7.6],[.5,h+7.7],[.6,h+8.4],[.2,h+8.9],[0,h+10.4]],28);m.lathe([[0,h+6.6],[r*.7,h+4.6],[r-.5,h+2.4],[r-.8,h+1.2]],20)}m.ao=null;m.pop()}
// 花盏高塔：塔顶托着一个小花园
function chalice(m,x,z,h,r,trees,R){const y=H(x,z)-2;m.push(M4.t(x,y,z));m.ao=groundAO(y,10);m.set(ST2,0);
  m.lathe([[r*1.25,0],[r*1.25,3],[r*1.02,4],[r*.86,h*.35],[r*.80,h*.62],[r*.92,h*.72],[r*1.45,h*.82],[r*2.15,h*.90],[r*2.35,h*.95],[r*2.35,h*.98],[r*2.2,h]],24);
  m.set(ST3,0);m.lathe([[r*.84,h*.40],[r*.98,h*.41],[r*.98,h*.43],[r*.83,h*.44]],24,{flat:1});m.lathe([[r*2.2,h],[r*2.0,h],[r*1.95,h-1.2],[0,h-.9]],24,{flat:1});m.set([.42,.62,.26],1);m.lathe([[r*2.02,h-.9],[r*1.2,h-.2],[0,h+.4]],20);
  for(let i=0;i<10;i++){const a=TAU*i/10;m.set([.30,.38,.42],2);m.push(M4.ry(-a),M4.t(r*.90,h*.52,0));m.box(0,0,0,.5,2.6,1.1);m.pop()}
  m.ao=null;m.pop();for(let i=0;i<5;i++){const a=R()*TAU,q=i?r*(.5+R()*1.1):0;trees.push({k:i?2:0,x:x+Math.cos(a)*q,y:y+h-.4,z:z+Math.sin(a)*q,s:i?1:r*.13+.35,far:1})}}
// 细长尖塔，顶上悬着石环
function spire(m,x,z,h,r){const y=H(x,z)-2;m.push(M4.t(x,y,z));m.ao=groundAO(y,12);m.set(ST2,0);m.lathe([[r*1.3,0],[r*1.3,2.5],[r*1.1,3.2],[r*1.22,h*.25],[r*1.12,h*.5],[r*.72,h*.78],[r*.34,h*.93],[r*.30,h*.95]],22);
  for(let k=0;k<3;k++)for(let i=0;i<6;i++){const a=TAU*(i+k*.5)/6,hy=h*(.30+k*.17),q=r*[1.2,1.10,.80][k];m.set([.27,.35,.42],2);m.push(M4.ry(-a),M4.t(q-.15,hy,0),M4.rz(k*.10));m.lathe([[1.0,0],[0,.02]],12,{});m.push(M4.rz(-Math.PI/2));m.lathe([[1.15,0],[1.15,.32],[.85,.36],[.80,.1],[0,.1]],14,{flat:1});m.pop();m.pop()}
  m.set(ST3,0);m.lathe([[r*.5,h*.95],[r*.62,h*.96],[r*.62,h*.975],[r*.3,h*.98]],16,{flat:1});m.push(M4.t(0,h*1.06,0),M4.rx(Math.PI/2+.25));ringSolid(m,r*1.25,r*.16);m.pop();m.set([.62,.95,1.0],3);m.ball(0,h*1.06,0,r*.34);m.ao=null;m.pop()}
function ringSolid(m,R,t,a0=0,a1=TAU){const p=[];const n=Math.ceil(40*(a1-a0)/TAU);let pr=null;for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,c=Math.cos(a),s=Math.sin(a);const P=[[R-t,-t],[R+t,-t],[R+t,t],[R-t,t]].map(([r,h])=>[c*r,h,s*r]);if(pr)for(let k=0;k<4;k++){const j=(k+1)%4;m.poly([pr[k],pr[j],P[j],P[k]],q=>{const o=pr.indexOf(q);return[(o>=0?i-1:i)*R*(a1-a0)/n,(o>=0?o:P.indexOf(q))*t]})}else if(a1-a0<TAU-.01)m.poly(P);pr=P}if(a1-a0<TAU-.01)m.poly([...pr].reverse())}
// 拱廊平台
function arcade(m,x,z,s,trees,R){const y=GY-.3,w=30,d=24,h=8.2;m.push(M4.t(x,y,z));m.ao=groundAO(y,7);m.set(ST,0);
  for(const q of[-1,1])for(let i=0;i<5;i++){m.push(M4.t(-w/2+3+i*6,0,q*(d/2-.6)));m.arch(6,h,1.2,2.0,3.6);m.pop()}
  for(const q of[-1,1])for(let i=0;i<3;i++){m.push(M4.t(q*(w/2-.6),0,(i-1)*7.2),M4.ry(Math.PI/2));m.arch(7.2,h,1.2,2.2,3.4);m.pop()}
  m.box(0,h,0,w,1.0,d);m.set(ST3,0);m.box(0,h+.55,0,w+1.4,.55,d+1.4,.12);for(let i=0;i<6;i++)for(const q of[-1,1]){m.box(-w/2+i*6,0,q*(d/2),1.3,h+.4,1.5,.12)}
  m.set([.70,.76,.52],0);m.box(0,h+1.0,0,w-2,.12,d-2);
  const Y=h+1.1;const W=w/2-.1,D=d/2-.1;m.set(ST3,0);balustrade(m,[[-W,-D],[W,-D]],Y);balustrade(m,[[-W,-D],[-W,D]],Y);balustrade(m,[[W,-D],[W,D]],Y);balustrade(m,[[-W,D],[-4,D]],Y);balustrade(m,[[4,D],[W,D]],Y);
  for(const[a,b]of[[-W,-D],[W,-D],[-W,D],[W,D],[0,-D],[-W,0],[W,0]])post(m,a,Y,b,1.05);
  m.set(ST,0);m.box(0,0,d/2+1.5,7,h+1.1,3.2);stairs(m,0,.2,d/2+15,6,h+1.1,d/2+3);m.ao=null;m.pop();
  for(let i=0;i<9;i++){const a=(R()-.5)*(w-7),b=(R()-.5)*(d-7);if(Math.abs(a)<5&&b>0)continue;trees.push({k:i<2?0:2,x:x+a,y:y+h+1.0,z:z+b,s:i<2?.62:.8+R()*.5})}}

