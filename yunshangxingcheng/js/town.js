// 行走小镇。局部坐标中 +z 为船首，+x 为登船侧。甲板与动力舱共用骨骼 0，无缩放。
const PATH={cx:0,cz:345,rx:181,rz:66,T:330,stop:50};
const L1=28,L2=30,HIPS=[[-1,24],[1,24],[-1,-24],[1,-24]],HIPX=24,HIPY=-10,ANK=7,DECK=52;
const CABIN={core:[2.4,-4.7,0],use:[2.4,-9.0,-5.4]};
// 在弯道加大转弯半径，避免内侧腿绕着足尖倒走。以弧长查表匀速推进。
const TOWN_ROUTE=(()=>{
  const pts=[],d=[0],n=512,R=PATH.rz,A=(PATH.rx-R)*9/8;
  for(let i=0;i<=n;i++){
    const a=TAU*i/n,x=PATH.cx+R*Math.sin(a)+A*(Math.sin(a)+Math.sin(a*3)/9),z=PATH.cz-R*Math.cos(a);
    const dx=(R+4*A/3*Math.cos(a)**2)*Math.cos(a),dz=R*Math.sin(a);
    if(i)d.push(d[i-1]+Math.hypot(x-pts[i-1][0],z-pts[i-1][1]));
    pts.push([x,z,Math.atan2(dx,dz)]);
  }
  return {pts,d,n};
})();
const townRing=(x,z)=>{
  let min=Infinity;
  for(let i=0;i<TOWN_ROUTE.n;i+=2){
    const p=TOWN_ROUTE.pts[i]; min=Math.min(min,(x-p[0])**2+(z-p[1])**2);
  }
  return Math.sqrt(min);
};
// 码头的临水面与登船桥端对接，桥下不设立柱，给机械足留出空间。
function buildDock(m){
  const ao=m.ao,solid=m.solid,bronze=[.78,.56,.30],jade=[.20,.51,.53];
  m.solid=true;
  const landings=[[139,12],[163,25],[167,25],[191,38],[195,38],[221,DECK+.4],[229,DECK+.4]];
  for(let i=1;i<landings.length;i++){
    const [z,y]=landings[i-1],[end,h]=landings[i];
    m.set(ST,0);m.ao=groundAO(y-5,6);
    if(h>y){
      stairs(m,0,y,z,6.8,h,end,false);
      for(const s of [-1,1]){
        const x=s*3.55;
        m.set(ST2,11);m.limb([x,y-.25,z],[x,h-.25,end],.54,.54,6,false);
        m.set(bronze,8);m.limb([x,y+1,z],[x,h+1,end],.12,.12,6,false);
        for(let j=0;j<=6;j++)m.box(x,mix(y,h,j/6),mix(z,end,j/6),.17,1.02,.17);
      }
      continue;
    }
    m.box(0,y-1.35,(z+end)/2,11,1.35,end-z);
    const mid=(z+end)/2;
    for(const s of [-1,1]){
      const x=4.45*s;
      m.set(ST3,11);column(m,x,-6,mid,1.38,y+5,10);
      m.set(bronze,8);m.box(x,y,mid,.3,5.7,.3);
      m.set(jade,7);m.box(x+s*.85,y+2.35,mid,1.62,3,.08);
      m.set([.95,.8,.48],8);m.box(x+s*.85,y+2.7,mid,1.62,.23,.15);
      m.set([1,.78,.36],3);m.ball(x,y+5.7,mid,.44,.68,.44,7,5);
      m.set(ST3,0);balustrade(m,[[s*5,z],[s*5,end]],y,1.4);
    }
    m.set(ST,11);m.push(M4.t(0,y-10,mid));m.arch(9,9.2,2.6,3.7,4.6,12);m.pop();
  }
  m.ao=ao;m.solid=solid;
}
function buildTown(){
  const m=new Mesh(),R=rng(23),trees=[],smoke=[];m.R=R;m.bone=0;
  const CO=[.78,.58,.43],BR=[.86,.70,.42],IR=[.50,.56,.62],WOOD=[.64,.47,.32],CREAM=[.95,.90,.79];
  const ROOF=[[.22,.55,.58],[.84,.42,.30],[.90,.66,.30],[.36,.45,.66],[.55,.66,.42]];
  // 岩壳由下向上逐层外扩。壳体只包住动力舱，不封住通往舱内的楼梯。
  const SA=[.74,.74,.66],SB=[.51,.55,.52],SC=[.92,.89,.78],CY=[.32,.95,1],DARK=[.16,.28,.32],MOSS=[.47,.67,.26];
  m.ao=p=>mix(.58,1,sst(-28,0,p[1]));
  m.set(SB,11);m.lathe([[0,-29],[14,-28],[28,-23],[37,-15],[40,-7],[46,-3],[46,.12]],32,{sx:34/46,flat:1});
  m.solid=false;
  m.set(SC,11);m.lathe([[42,-5.5],[46,-3.8],[47,-2],[47,-.8],[46,.23]],48,{sx:34/46,flat:1});
  m.set(BR,8);m.lathe([[46.8,-2.35],[47.2,-2.25],[47.2,-1.7],[46.9,-1.55]],48,{sx:34/46});
  // 每块甲片有自己的高度、倾角、包边及苔面。肩部让出髋轴位置。
  for(let i=0;i<24;i++){
    const a=TAU*(i+.5)/24,c=Math.cos(a),s=Math.sin(a);
    m.push(M4.t(c*32,-5.8-R()*1.2,s*43),M4.ry(Math.atan2(c*46,s*34)),M4.rx(-.28));
    m.set(mix3(SA,SC,R()),11);m.box(0,-2,0,8+1.8*Math.abs(c),5,4.7,.7);
    m.set(MOSS,1);m.rock(.7,3,.5,2.9+R(),.55,1.8,R,9);
    if(i%3!==0){m.set(BR,8);m.box(0,-1.9,2.35,.7,4.5,.3,.1)}
    m.pop();
    if(Math.abs(s)<.26||Math.abs(c*s)>.42)continue;
    m.set(mix3(SB,SA,R()),11);m.rock(c*24,-17,s*34,6,7+R()*2,5.5,R,14);
  }
  // 腹部主炉及右、左侧蓝光涡轮。贯穿各节的铜管通向肩部。
  m.set(SC,11);m.lathe([[13,-27.8],[12,-30],[10,-31],[8,-30]],12,{flat:1});
  m.set(CY,3);m.ball(0,-30,0,7.5,3,7.5,14,8);
  for(const s of [-1,1]){
    m.push(M4.t(s*28,-14,0),M4.rz(-s*Math.PI/2));
    m.set(SC,11);m.lathe([[11,-4],[11,3],[9,4.8],[7.6,4.8],[7,2]],12,{flat:1});
    m.set(BR,8);m.lathe([[7.8,2],[7.8,4],[6.6,4.6],[6.2,2.8]],24);
    m.set(DARK,2);m.lathe([[6.6,3.2],[0,2]],20);
    m.set(CY,3);m.ball(0,3,0,4.15,2.65,4.15,18,10);
    for(let i=0;i<12;i++){
      m.push(M4.ry(TAU*i/12));m.set(BR,8);m.box(9,4,0,2.3,1.15,1.15,.25);
      m.set(CY,3);m.box(9,5,0,1.6,.2,.45);m.pop();
    }
    m.pop();
    for(let k=0;k<3;k++){
      m.set(k===1?BR:IR,8);
      m.tube(crv([[s*(12+3*k),-13,-31],[s*(16+2*k),-25,-13],[s*(16+2*k),-25,13],[s*(12+3*k),-13,31]],12),.74-.08*k,7);
    }
    for(const z of [-24,24]){
      m.push(M4.t(s*21,HIPY,z),M4.rz(-s*Math.PI/2));
      m.set(SA,11);m.lathe([[11,-5],[11,2],[10,3.3],[7.8,3.5]],12,{flat:1});
      m.set(BR,8);m.lathe([[8,3],[8,4.2],[6,4.8],[0,4.8]],16,{flat:1});m.pop();
    }
  }
  // 背鳍、尾部排气格栅、长颈基座。
  for(let i=-2;i<=2;i++){
    m.set(IR,8);m.box(i*4,-19,-36,3.3,10,4,.7);m.set(CY,3);m.box(i*4,-17,-38,1.35,6,.42);
  }
  m.set(SA,11);m.rock(0,-12,39,11,9,10,R,15);
  m.solid=true;m.ao=null;
  // ---------- 动力舱：从台地背面的门进，沿楼梯下到腹中 ----------
  m.ao=()=>.98;const FLR=-9.3;m.set([.74,.79,.80],11);m.box(1.35,FLR-.5,0,14.9,.5,20.4);
  m.box(8.8,FLR,0,.6,9.3,20.4);m.box(-6.1,FLR,0,.6,9.3,20.4);m.box(1.35,FLR,10.2,14.9,9.3,.6);m.box(1.35,FLR,-10.2,14.9,9.3,.6);
  m.set([.80,.84,.84],11);for(const z of[-9.4,-3.2,3.2,9.4])for(const x of[8.1,z<-7||z>8.5?-5.4:null])if(x!==null)m.box(x,FLR,z,1.1,9.2,1.3,.2);
  m.set(IR,8);for(const z of[-6.4,0,6.4])m.box(3.4,-1.0,z,10.6,.7,.8,.1);
  m.set([.80,.75,.64],0);stairs(m,-3.5,FLR,7.6,2.7,.4,-6.4,false);
  m.set(BR,8);for(let i=0;i<5;i++)m.box(-1.9,.28,-6+i*3.4,.16,1.1,.16);m.box(-1.9,1.3,.8,.2,.14,14);m.box(-3.5,.28,8.3,3.2,1.1,.16);
  m.solid=false;m.det=true;
  // 返程灯线绕过楼梯底面。金箭标明出口，与控制台的蓝光分开。
  const exitPath=[[2.4,-5.4],[-1,-5.4],[-1,8.42],[-3.5,8.42],[-3.5,7.7]];
  for(let i=1;i<exitPath.length;i++){
    const [x,z]=exitPath[i-1],[a,b]=exitPath[i],L=Math.hypot(a-x,b-z);
    m.push(M4.t(x,FLR+.02,z),M4.ry(Math.atan2(a-x,b-z)));
    m.set(BR,8);m.box(0,0,L/2,.07,.015,L);
    m.set([1,.79,.34],3);
    for(let t=.5;t<L;t+=1.35){
      for(const sign of [-1,1]){
        m.push(M4.t(0,.02,t),M4.ry(sign*.78));m.box(0,0,-.15,.08,.02,.34);m.pop();
      }
    }
    m.pop();
  }
  // 核心座与四个机关插槽
  m.solid=true;m.push(M4.t(CABIN.core[0],FLR,CABIN.core[2]));m.set([.86,.88,.89],11);m.lathe([[3.4,0],[3.4,.4],[2.7,.5],[2.7,1.0],[1.6,1.2],[1.3,2.2],[1.7,2.6],[0,2.6]],16,{flat:1});m.lathe([[0,6.9],[1.7,6.9],[1.3,7.4],[1.6,8.5],[2.6,9.0]],16,{flat:1});m.set(CY,3);m.ball(0,4.6,0,1.35,1.75,1.35,14,10);m.pop();
  for(const[x,z]of[[6.6,-6],[6.6,6],[-1.0,-8.2],[6.6,0]]){m.push(M4.t(x,FLR,z));m.set([.86,.88,.89],11);m.lathe([[.95,0],[.95,.3],[.6,.4],[.55,1.0],[.85,1.15],[.85,1.35],[.5,1.35],[.45,1.15],[0,1.15]],8,{flat:1});m.set([.20,.42,.50],3);m.lathe([[.45,1.18],[0,1.2]],10);m.pop()}
  // 控制台与封住的内门
  m.set(IR,8);m.push(M4.t(CABIN.use[0],FLR,CABIN.use[2]-1.9));m.box(0,0,0,2.6,1.0,.9,.12);m.push(M4.t(0,1.0,.05),M4.rx(.5));m.set([.86,.88,.89],11);m.box(0,0,0,2.7,.14,1.0,.04);m.set(CY,3);m.box(-.6,.15,0,.7,.03,.5);m.box(.6,.15,0,.7,.03,.5);m.pop();m.pop();
  m.push(M4.t(2.4,FLR,9.85));m.set([.86,.88,.89],11);m.arch(5.2,6.4,.5,1.8,3.0);m.set(BR,8);m.box(0,0,.05,3.6,4.8,.2);m.push(M4.t(0,2.7,-.15),M4.rx(Math.PI/2));m.set(IR,8);ringSolid(m,1.05,.12);m.set(CY,3);m.ball(0,0,0,.34);m.pop();m.pop();
  m.set([1,.84,.52],3);for(const z of[-6.2,6.2])m.ball(-5.2,-3.4,z,.32);m.ao=null;
  m.det=false;
  // 矩形楼梯井以外，所有路面均铺在一张闭合甲板上。台阶用斜坡碰撞，嵌花不重复参与碰撞。
  m.set([.82,.75,.61],0);
  m.box(-5.75,-.3,0,1.5,.7,20);
  m.box(3.5,-.3,0,11,.7,20);
  m.box(-3.5,-.3,-8.2,3,.7,3.6);
  m.box(-3.5,-.3,9.2,3,.7,1.6);
  const border=[],rail=[];
  for(let i=0;i<64;i++){
    const a=TAU*i/64; border.push([34*Math.cos(a),.4,46*Math.sin(a)]);
  }
  const hole=[[-6.5,-10],[-6.5,10],[9,10],[9,-10]];
  const join=(i,j,k)=>{
    const h=hole[k],g=hole[(k+1)%4],p=[h[0],.4,h[1]],q=[g[0],.4,g[1]];
    m.poly([p,border[j%64],q]);
    for(;i>j;i--)m.poly([p,border[i%64],border[(i-1)%64]]);
  };
  // 外圈从左后角沿顺时针依次接到内圈，内圈四边等高、连续。
  join(40,24,0);join(24,8,1);join(72,56,2);join(56,40,3);
  m.set(WOOD,9);m.box(41.5,-.35,0,17,.75,5);
  // 舷梯护栏与观景步道
  for(const s of [-1,1]){
    m.set(BR,8);m.box(41.5,.58,2.37*s,16.9,.18,.2);m.box(41.5,1.38,2.37*s,16.9,.18,.2);
    for(let j=0;j<7;j++)m.box(33.35+j*2.74,.4,s*2.37,.18,1.18,.18);
    m.set(DARK,8);m.limb([26,-9,2*s],[46,-.5,2*s],.8,.42,7,false);
  }
  m.set(WOOD,9);
  for(let i=1;i<64;i++){
    const [x,y,z]=border[i];rail.push([x*.985,1.55,z*.985]);
    m.box(x*.985,y,z*.985,.24,1.25,.24);
  }
  m.tube(rail,.105,5);m.tube(rail.map(p=>[p[0],.83,p[2]]),.095,4);
  m.solid=false;
  // 石板街与镶铜罗盘广场
  m.set([.53,.69,.32],1);m.lathe([[46,.407],[33,.407]],64,{sx:34/46});
  m.ao=()=>.98; // 路面不长青苔
  m.set([.80,.74,.62],0);m.lathe([[30,.412],[24,.412]],48,{sx:.72});
  m.box(0,.38,24,5,.04,29);m.box(0,.38,-22,4.9,.04,20);
  for(const x of [-15,15])m.box(x,.38,0,4.8,.04,34);
  m.box(21,.391,0,26,.04,5.4);
  m.ao=null;
  m.push(M4.t(17,.44,0));
  m.set(CREAM,0);m.lathe([[9,0],[0,0]],32);
  m.set(BR,8);m.lathe([[8.8,.012],[8.4,.012]],32);
  m.set(ROOF[0],2);m.lathe([[7.2,.012],[6.9,.012]],32);
  for(let i=0;i<8;i++){
    m.push(M4.ry(i*TAU/8));
    for(const s of [-1,1]){
      m.set(s===1?ROOF[0]:BR,2);
      const pts=[[0,.026,0],[s*1.16,.026,2.5],[0,.026,i%2?4.4:6.8]];
      m.poly(s===1?pts.reverse():pts);
    }
    m.pop();
  }
  m.pop();m.solid=true;
  // 动力舱入口上方的晶灯，灯带沿地面引向梯口。
  m.solid=false;m.set(CY,3);
  m.ball(0,4,-13.22,.41,.57,.32,8,5);
  for(let i=0;i<11;i++)m.box(-3.5*sst(2,9,i),.435,-15+i*.82,.42,.018,.22);
  m.solid=true;
  // 台地：两层
  const tier=(y0,y1,r,z,sx)=>{m.ao=p=>mix(.62,1,sst(y0,y0+4,p[1]));m.set([.80,.76,.66],0);m.push(M4.t(0,0,z));const dg=y0<1?.165:0;if(dg){m.lathe([[r+.5,y0-.2],[r+.1,y1-.7]],32,{sx,a0:-Math.PI/2+dg,a1:Math.PI*1.5-dg});m.lathe([[r+.1,y1-.7],[r+.5,y1-.6],[r+.5,y1],[r-.2,y1+.02]],32,{sx,crease:.7});m.push(M4.t(0,y0,-r-.1));m.arch(3.7,y1-y0-.6,.8,1.15,2.2,8);m.pop();m.set([.70,.66,.56],0);m.lathe([[r-.3,y1-.35],[0,y1-.35]],24,{sx});m.set([.80,.76,.66],0)}else m.lathe([[r+.5,y0-.2],[r+.1,y1-.7],[r+.5,y1-.6],[r+.5,y1],[r-.2,y1+.02]],32,{sx,crease:.7});m.set([.50,.68,.28],1);m.lathe([[r-.2,y1+.02],[0,y1+.12]],32,{sx});
    for(let i=0;i<Math.round(r*1.4);i++){const a=TAU*(i+.5)/Math.round(r*1.4);if(y0<1&&Math.abs(Math.cos(a))<.30)continue;m.push(M4.basis([Math.sin(a),0,-Math.cos(a)],[0,1,0],norm([Math.cos(a)/sx,0,Math.sin(a)]),[Math.cos(a)*(r+.35)*sx,y0+.3,Math.sin(a)*(r+.35)]));m.set([.92,.86,.70],0);m.arch(1.9,3.0,.35,.62,1.4,6);m.set([1,.80,.46],3);m.box(0,0,-.1,1.2,2.0,.12);m.pop()}m.pop();m.ao=null};
  tier(.2,5.2,11.2,-1.5,.72);tier(5.2,10.4,6.6,-3,.78);
  m.ao=()=>.98;m.set([.86,.80,.66],0);stairs(m,0,.4,14.6,3.0,5.25,9.4,false);m.push(M4.t(0,0,-3),M4.ry(Math.PI/2+.2));stairs(m,0,5.3,11.2,2.2,10.45,5.6,false);m.pop();m.ao=null;
  // 房子
  const house=(x,y,z,w,d,h,a,o={})=>{const wall=o.wall||mix3(CREAM,[.90,.76,.62],R()*.8),rc=o.roof||ROOF[R()*5|0];m.push(M4.t(x,y,z),M4.ry(a));m.ao=p=>1;
    m.set(mix3(wall,[.6,.55,.5],.35),0);m.box(0,-.3,0,w+.25,1.0,d+.25,.08);m.set(wall,2);m.box(0,.6,0,w,h-.6,d);
    m.set([.45,.33,.25],9);const sv=m.solid;m.solid=false;for(const sx of[-1,1])for(const sz of[-1,1])m.box(sx*w/2,.6,sz*d/2,.24,h-.6,.24);for(const sz of[-1,1]){m.box(0,h*.52,sz*d/2,w,.2,.16);m.box(0,h-.2,sz*d/2,w+.1,.24,.2)}for(const sx of[-1,1])m.box(sx*w/2,h*.52,0,.16,.2,d);
    m.det=true;const win=(px,py,pz,ry)=>{m.push(M4.t(px,py,pz),M4.ry(ry));m.set([1,.84,.52],3);m.box(0,0,.02,.62,.85,.06);m.set([.40,.30,.24],9);m.box(0,-.08,.05,.86,.1,.16);m.box(0,.85,.05,.82,.1,.12);m.box(-.36,0,.05,.1,.9,.1);m.box(.36,0,.05,.1,.9,.1);m.box(0,0,.07,.06,.85,.06);if(R()<.55){m.set(R()<.5?[.95,.52,.45]:[.98,.86,.52],2);for(let i=0;i<4;i++)m.ball(-.3+i*.2,-.02,.18,.11,.10,.10,5,3);m.set(WOOD,9);m.box(0,-.22,.17,.85,.16,.22)}m.pop()};
    const fl=h>4?2:1;for(let f=0;f<fl;f++){const wy=1.15+f*(h*.5);const nx=Math.max(1,Math.floor(w/1.5));for(let i=0;i<nx;i++){const px=(i+.5)/nx*w-w/2;if(!(f==0&&i==(nx>>1)))win(px,wy,d/2,0);win(px,wy,-d/2,Math.PI)}const nz=Math.max(1,Math.floor(d/1.7));for(let i=0;i<nz;i++){const pz=(i+.5)/nz*d-d/2;win(w/2,wy,pz,Math.PI/2);win(-w/2,wy,pz,-Math.PI/2)}}
    const nx=Math.max(1,Math.floor(w/1.5)),dx=((nx>>1)+.5)/nx*w-w/2;m.set([.35,.50,.50],9);m.box(dx,.0,d/2+.05,.85,1.75,.12);m.set([.92,.80,.5],8);m.ball(dx+.27,.85,d/2+.15,.06);
    m.det=false;m.solid=sv;
    // 双坡屋顶
    const e=.5,rh=w*.62,W=w/2+e,D=d/2+e,t=.22;const y0=h-.28;m.set(wall,2);for(const s of[-1,1])m.poly([[-w/2,h,s*d/2],[w/2,h,s*d/2],[0,h+rh*.86,s*d/2]].slice(0)[s>0?'slice':'reverse']());
    m.set(rc,4);for(const s of[-1,1]){const a0=[s*W,y0,-D],a1=[s*W,y0,D],b1=[0,h+rh,D],b0=[0,h+rh,-D],L=Math.hypot(W,h+rh-y0);const uv=q=>[q[2],q[0]==0?L:0];const q=s>0?[a1,a0,b0,b1]:[a0,a1,b1,b0];m.poly(q,uv);const dn=q.map(p=>[p[0],p[1]-t,p[2]]).reverse();m.set(mix3(rc,[.3,.2,.2],.5),2);m.poly(dn);m.poly([a0,a1,[a1[0],a1[1]-t,a1[2]],[a0[0],a0[1]-t,a0[2]]]);for(const z of[-D,D])m.poly([[s*W,y0,z],[0,h+rh,z],[0,h+rh-t*1.4,z],[s*W,y0-t,z]]);m.set(rc,4)}
    m.set(mix3(rc,[1,1,1],.25),2);m.box(0,h+rh-.1,0,.3,.24,D*2);
    if(o.chim!==0&&R()<.62){const cz=(R()-.5)*d*.5,cx=w*.24;m.set([.70,.46,.38],0);m.box(cx,h+rh*.3,cz,.6,rh*.95+.4,.6);m.set([.55,.5,.48],0);m.box(cx,h+rh*1.25+.4,cz,.8,.18,.8);const p=M4.pt(m.m,[cx,h+rh*1.25+1.2,cz]);smoke.push(p)}
    m.ao=null;m.pop()};
  // 市集：右舷双铺、左舷工坊与后街民居。摊位前的净空供 NPC 交易。
  for(const side of [-1,1]){
    for(const z of [-27,-20,-12,-5,3,11,19,27]){
      if(side>0&&Math.abs(z)<16)continue;
      const x=side*(28-11*(z/30)**2);
      house(x,.4,z,5.1+R(),5.3,4.4+R()*3.6,-side*Math.PI/2+side*z*.025);
    }
    house(8*side,.4,-32,5.5,6.1,6.4,.15*side);
    house(side*10,.4,29,5.2,5.1,5.8,-side*2.6);
  }
  const stall=(z,rc)=>{
    house(27,.4,z,6.3,5,5.6,-Math.PI/2,{roof:rc,chim:0});
    m.push(M4.t(24.5,.4,z),M4.ry(-Math.PI/2));
    m.set(WOOD,9);m.box(0,0,.82,5.1,.84,1.6,.06);
    m.set(CREAM,2);m.box(0,.83,.82,5.36,.14,1.8,.05);
    for(const s of [-1,1]){m.set(WOOD,9);m.box(2.55*s,0,2.15,.13,3,.13)}
    m.solid=false;m.det=true;
    for(let i=-4;i<=4;i++){
      m.set(i%2?CREAM:rc,7);m.push(M4.t(i*.64,3.22,1.3),M4.rx(.3));
      m.box(0,0,0,.64,.1,2.8);m.pop();
      m.box(i*.64,2.56,2.64,.64,.32,.1);
      m.set(i%2?[1,.57,.23]:CY,i%2?2:3);m.ball(i*.47,1.16,1.1,.18,.22,.18,6,4);
    }
    m.det=false;m.solid=true;m.pop();
  };
  stall(6,ROOF[1]);stall(-6,ROOF[0]);
  // 机务工坊与备件箱
  m.set(WOOD,9);m.box(-17.8,.4,-12,2,.95,4,.08);
  for(const z of [-11,-13]){
    m.set(BR,8);m.push(M4.t(-17.6,1.5,z));ringSolid(m,.61,.105);m.pop();
    m.set(IR,8);m.box(-18.2,.4,z,.2,1.4,1.3);
  }
  // 船首驾驶台与环形舵轮
  m.set(WOOD,9);m.box(0,.4,37.5,4.6,.96,1.1,.15);
  m.set(BR,8);m.push(M4.t(0,1.62,37),M4.rx(Math.PI/2));ringSolid(m,.77,.088);
  for(let i=0;i<8;i++){m.push(M4.ry(TAU*i/8));m.box(.5,0,0,1.04,.085,.08);m.pop()}
  m.set(CY,3);m.ball(0,0,0,.18,.2,.18,8,5);m.pop();
  // 木椅、灯柱、成对风旗。只让可用的座椅和灯杆参与碰撞。
  for(const s of [-1,1]){
    for(const [x,z] of [[18,13],[-12,20],[7,36]]){
      m.push(M4.t(x,.4,s*z),M4.ry(s===1?Math.PI:0));m.set(WOOD,9);
      m.box(0,.32,0,2.9,.13,.79);m.box(0,.62,-.39,2.9,.38,.12);
      for(const k of [-1,1]){m.set(BR,8);m.box(k*1.2,0,-.18,.12,1.03,.24)}
      m.pop();
    }
    for(const [x,z] of [[31,4],[-12,6],[11,15],[4,26],[22,17],[-16,21]]){
      m.push(M4.t(x,.4,z*s));m.set(DARK,8);m.box(0,0,0,.17,3.8,.17);
      m.solid=false;m.det=true;
      m.set(BR,8);m.lathe([[.32,0],[.3,.4],[.1,.75]],6);
      m.lathe([[.12,3],[.38,3.15],[.25,3.22]],6);m.lathe([[.44,3.84],[.08,4.13],[0,4.32]],6);
      m.set([1,.82,.46],3);m.lathe([[.25,3.18],[.34,3.83]],6);
      m.set(s>0?ROOF[0]:ROOF[1],7);m.box(.52,1.55,0,.94,1.48,.035);
      m.set(BR,8);m.box(.52,1.72,0,.94,.115,.045);m.pop();m.det=false;m.solid=true;
    }
    for(const [x,z] of [[-14,26],[20,22],[-29,0],[29,13],[-14,15],[6,22],[5,39]]){
      trees.push({k:x===6?2:0,p:[x,.39,s*z+(z===0?s*7:0)],s:x===6?.72:.89});
    }
  }
  // 第一层台地
  for(let i=0;i<9;i++){const a=TAU*(i+.35)/9;if(Math.sin(a)>.80)continue;house(Math.cos(a)*9.2*.72,5.3,-1.5+Math.sin(a)*9.2,2.7,2.7,3+R()*2.2,-a+Math.PI/2)}
  // 顶层：温室穹顶与大树
  house(-2.6,10.5,-5.2,3,3.2,4.2,.5,{roof:ROOF[0]});house(2.9,10.5,-4.8,2.8,3,3.4,-.6,{roof:ROOF[1]});
  trees.push({k:0,p:[0,10.3,-2.2],s:1.55},{k:2,p:[2,5.2,6.4],s:.6},{k:2,p:[-3.4,5.2,6],s:.7},{k:2,p:[3.2,10.3,.6],s:.7});
  // 船尾信号塔：钟楼
  m.push(M4.t(0,.4,-34));m.ao=groundAO(0,6);m.set([.93,.88,.76],0);m.lathe([[2.6,0],[2.6,.8],[2.1,1.2],[1.8,12],[2.5,12.6],[2.5,13.2]],14);m.set(WOOD,9);for(let i=0;i<8;i++){const a=TAU*i/8;m.box(Math.cos(a)*2.0,13.2,Math.sin(a)*2.0,.26,3.0,.26)}m.set([.96,.80,.42],8);m.lathe([[1.15,13.9],[.95,14.5],[.7,15.4],[.2,15.8],[0,15.8]],12);m.set(ROOF[0],4);m.lathe([[2.9,16.1],[1.5,18.2],[.4,20.6],[0,22]],14,{crease:.3});m.set([.92,.80,.5],8);m.ball(0,22.2,0,.3);
    m.set([1,.96,.84],3);m.push(M4.t(0,9.6,1.85),M4.rx(Math.PI/2));m.lathe([[1.25,0],[1.25,.25],[0,.3]],18,{flat:1});m.set(IR,8);m.box(0,.3,-.3,.12,.1,.8);m.box(.25,.3,0,.6,.1,.12);m.pop();m.ao=null;m.pop();
  // 大烟囱
  for(const[x,z,h,r]of[[-11,-19,17,.95],[-13,-18,13,.75]]){m.set([.72,.45,.34],0);m.push(M4.t(x,.3,z));m.lathe([[r*1.4,0],[r*1.4,1.5],[r,2],[r*.86,h],[r*1.25,h+.2],[r*1.25,h+.9],[r*.7,h+.9]],12);m.set(BR,8);for(const q of[.35,.65,.9])m.lathe([[r*1.05,h*q-.2],[r*1.14,h*q-.2],[r*1.14,h*q+.2],[r*1.0,h*q+.2]],12,{flat:1});m.pop();smoke.push([x,h+2.4,z,1])}
  m.push(M4.t(0,0,10));
  // 桅杆与拼布帆
  m.set(WOOD,9);m.limb([0,.3,11.6],[0,29,10.6],.42,.20,8,false);m.solid=false;for(const[y,w]of[[13.5,8.4],[20.4,6.8],[26.2,4.6]])m.limb([-w/2,y,11.3],[w/2,y,11.3],.16,.16,6);
  const sail=(y0,y1,w0,w1,c)=>{const n=6,q=6;const P=(i,j)=>{const u=i/n*2-1,v=j/q;return[u*mix(w0,w1,v)/2,mix(y0,y1,v)-Math.sin(v*Math.PI)*0,11.5+Math.cos(u*1.5)*Math.sin(v*Math.PI)*1.9]};for(let i=0;i<n;i++)for(let j=0;j<q;j++){const k=(i*3+j*5+c)%7;m.set(k==0?[.90,.50,.38]:k==3?[.40,.66,.66]:k==5?[.94,.78,.46]:[.97,.93,.82],7);m.poly([P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)])}};
  sail(13.7,20.2,8.2,6.6,0);sail(20.6,26,6.5,4.4,2);m.solid=true;
  m.pop();
  // 彩旗串
  m.solid=false;for(const[a,b,n]of[[[0,28,20.7],[0,19,-34],16],[[0,26,20.7],[24,7,19],9],[[0,26,20.7],[-24,7,19],9]]){const pts=[];for(let i=0;i<=n;i++){const t=i/n;pts.push([mix(a[0],b[0],t),mix(a[1],b[1],t)-Math.sin(t*Math.PI)*2.6,mix(a[2],b[2],t)])}m.set([.4,.32,.28],2);m.tube(pts,.05,3);for(let i=0;i<n;i++){const p=pts[i],q=pts[i+1],c=mix3(p,q,.5);m.set([[.93,.45,.36],[.97,.86,.55],[.35,.70,.70],[.98,.96,.90]][i%4],7);m.poly([mix3(p,q,.22),mix3(p,q,.78),[c[0],c[1]-1.05,c[2]]])}}m.solid=true;
  m.push(M4.t(0,0,21));
  // 船首提灯长臂
  m.set(IR,8);const crane=[[0,.3,20.5],[0,8,22.6],[0,13,26],[0,14.6,30.5],[0,13.4,34]];m.tube(crane.flatMap((p,i)=>i<4?[p,mix3(p,crane[i+1],.5)]:[p]),t=>mix(.62,.22,t),7);m.set(BR,8);m.push(M4.t(0,0,20.5));m.lathe([[1.5,.2],[1.2,1.3],[.7,1.6]],12);m.pop();
  m.pop();
  // 以下是会动的部件，不参与碰撞
  m.solid=false;
  // 风车塔体在身体上
  const mills=[[17,9.2,18,Math.PI/2,5.4],[-19,10.2,18,-Math.PI/2,4.6]];
  mills.forEach(([x,y,z,ry,r],i)=>{m.bone=0;m.solid=true;if(i==1){m.set([.95,.90,.80],0);m.push(M4.t(-14.5,.4,18));m.lathe([[2.4,0],[2.3,.6],[1.6,8.6]],12);m.set(ROOF[1],4);m.lathe([[2.0,8.5],[1.2,10.4],[0,12]],12);m.pop()}else{m.set(WOOD,9);m.limb([12.0,.4,18],[13.6,9.2,18],.4,.4,7)}m.solid=false;
    m.bone=19+i;m.set(BR,8);m.lathe([[0,-.6],[.6,-.5],[.6,.4],[.25,.8],[0,.9]].map(q=>q),10);
    for(let k=0;k<(i?4:8);k++){m.push(M4.ry(TAU*k/(i?4:8)),M4.rz(-.0));if(i){m.set(WOOD,9);m.box(r/2,0,0,r,.16,.18);m.set([.97,.93,.82],7);m.box(r*.60,.04,.55,r*.74,.07,1.0);m.set([.90,.50,.38],7);m.box(r*.92,.05,.55,r*.12,.09,1.0)}else{m.set(IR,8);m.box(r/2,0,0,r,.18,.22);m.set(BR,8);m.box(r*.72,.02,.2,r*.44,.12,1.2)}m.pop()}
    if(!i){m.set(IR,8);ringSolid(m,r*.98,.16)}});
  // 外露的大齿轮（右舷）
  const gear=(r,n)=>{m.set(BR,8);ringSolid(m,r*.86,r*.12);for(let i=0;i<n;i++){m.push(M4.ry(TAU*i/n),M4.t(r*1.03,-r*.10,0));m.box(0,0,0,r*.16,r*.2,r*.17);m.pop()}m.set(IR,8);for(let i=0;i<5;i++){m.push(M4.ry(TAU*i/5));m.box(r*.42,-r*.06,0,r*.84,r*.12,r*.12);m.pop()}m.lathe([[0,-r*.2],[r*.2,-r*.2],[r*.2,r*.2],[0,r*.2]],10,{flat:1})};
  m.bone=21;gear(4.2,18);m.bone=22;gear(2.5,11);
  // 灯笼
  m.bone=23;m.set(IR,8);m.box(0,-1.4,0,.12,1.4,.12);m.set(BR,8);m.lathe([[0,-1.3],[1.5,-1.9],[1.6,-2.2],[1.1,-2.3]],10);m.set([1,.86,.52],3);m.ball(0,-3.4,0,1.15,1.25,1.15,12,8);m.set(BR,8);m.lathe([[1.0,-4.5],[1.1,-4.8],[.4,-5.2],[0,-5.3]],10);for(let i=0;i<6;i++){m.push(M4.ry(TAU*i/6));m.tube([[1.3,-2.2,0],[1.5,-3.4,0],[1.0,-4.6,0]],.07,4);m.pop()}
  // 护航鹿兽：层叠额甲、嵌玉眼眶、岔角与风铃。下颚独立开合。
  m.bone=24;
  m.set(SB,11);m.rock(0,-.8,3,8,7,9,R,16);
  m.set(SA,11);m.rock(0,0,11,10,8,11,R,20);
  m.set(DARK,8);m.box(0,-3.5,17,16,7,7,2);
  m.set(SC,11);m.box(0,-4,21,12,5,9,1.35);
  m.set(SB,11);m.box(0,-3,25.4,9.6,3.2,2,.85);
  m.set(BR,8);m.box(0,1.1,17,3.2,5.3,7.5,.75);
  m.set(SC,11);m.box(0,5.1,12,14.8,3.4,13,1.55);
  m.set(MOSS,1);m.rock(0,8.3,11,7.4,1.5,6,R,14);
  m.set(CY,3);m.ball(0,5.4,20.8,1.3,2,.76,8,6);
  for(const s of [-1,1]){
    m.set(DARK,8);m.box(2.9*s,-2.2,26.3,1.45,1.2,.4,.2);
    m.push(M4.t(s*6,.8,19),M4.ry(s*.65),M4.rz(s*.20));
    m.set(BR,8);m.box(0,-2.1,0,6,4.2,2,.9);
    m.set(DARK,2);m.box(0,-1.75,.86,5.5,3.6,1.3,.54);
    m.set(CY,3);m.ball(0,0,1.6,1.36,1.59,.74,10,6);
    m.set(SC,11);m.box(0,1.5,.5,8.7,2.8,4,.8);m.pop();
    m.set(SC,11);m.rock(s*8.7,-2.5,10,3.5,4.6,6.7,R,15);
    m.push(M4.t(s*10.2,.4,9),M4.rz(-s*Math.PI/2));
    m.set(BR,8);m.lathe([[3.7,-2],[4.1,.4],[3.8,1.6],[3.2,2.2],[0,2.2]],14,{flat:1});
    m.set(CY,3);ringSolid(m,3.93,.28);m.ball(0,2.2,0,1.75,.72,1.75,9,6);m.pop();
    m.set(BR,8);m.tube([[s*11,-1,9],[s*11.8,-6,9],[s*11,-10,9]],.14,5);
    m.set(CY,3);m.ball(s*11,-10,9,.68,1.7,.68,6,4);
    const horn=[[5*s,5,10],[7*s,10,9],[13*s,14,7],[16*s,18,3],[16*s,22,1]];
    m.set(SC,11);m.tube(horn,t=>2.5*(1-t)+.08,8);
    m.tube([horn[2],[14*s,18,9],[12*s,20,10]],t=>1.2*(1-t)+.08,7);
    m.set(BR,8);m.limb(horn[0],horn[1],2.92,2.2,8,false);
    m.set(CY,3);m.limb(horn[1],mix3(horn[1],horn[2],.18),2.25,1.9,8,false);
  }
  m.bone=25;m.set(SA,11);m.box(0,-3.4,9,13.2,3.35,15,1.22);
  m.set(BR,8);m.box(0,-3.6,13,14,1.5,4.6,.6);
  for(const s of [-1,1]){
    m.set(SC,11);m.tube([[6*s,-1.4,12],[7.4*s,.8,13],[8*s,3.5,14]],t=>1.4*(1-t)+.04,8);
  }
  // 核心外转动的石环
  m.bone=26;m.set(BR,8);ringSolid(m,2.5,.16);m.set(SC,11);for(let i=0;i<4;i++){m.push(M4.ry(TAU*i/4),M4.t(2.5,-.35,0));m.box(0,0,0,.6,.7,.9,.1);m.pop()}m.bone=27;m.set(IR,8);ringSolid(m,3.0,.13);
  // 四条腿
  for(let i=0;i<4;i++){const s=HIPS[i][0];
    m.bone=1+i;m.push(M4.s(1.75,L1/15,1.75)); // 大腿，胯在原点，沿 +y
    m.set(BR,8);m.push(M4.rx(Math.PI/2));m.lathe([[0,-4.6],[3.0,-4.6],[3.6,-4.0],[3.6,4.0],[3.0,4.6],[0,4.6]],16,{flat:1});m.pop();m.set(IR,8);m.lathe([[2.4,1],[2.2,14]],10);
    m.set(SA,11);m.box(0,2.6,0,7.2,8.6,8.2,1.3);m.set(SC,11);m.box(-2.6,3.6,0,3.6,6.4,6.4,.9);m.set(SB,11);m.box(0,10.4,0,5.8,2.6,6.8,.8);m.set(CY,3);for(const q of[-1,1])m.box(0,4.6,q*4.12,.5,4.6,.12);m.set(BR,8);m.box(0,2.2,0,7.7,1.0,8.7,.25);m.set(IR,8);for(const q of[-1,1])m.limb([2.6,2,q*2.8],[2.2,14.5,q*2.6],.55,.55,7);
    m.set(SA,11);m.box(0,11.8,0,6.4,1.9,7,.55);
    m.pop();m.bone=5+i;m.push(M4.s(1.65,L2/17,1.65)); // 小腿，膝在原点，沿 +y 到脚踝
    m.set(BR,8);m.push(M4.rx(Math.PI/2));m.lathe([[0,-4.4],[2.6,-4.4],[3.2,-3.8],[3.2,3.8],[2.6,4.4],[0,4.4]],16,{flat:1});m.set(SC,11);m.lathe([[1.5,4.3],[1.4,4.8],[0,4.8]],8,{flat:1});m.lathe([[0,-4.8],[1.4,-4.8],[1.5,-4.3]],8,{flat:1});m.pop();
    m.set(IR,8);m.lathe([[2.0,1],[1.9,16.6]],10);m.set(SC,11);m.rock(0,-1.2,0,3.9,2.7,4.0,R,14);m.set(SA,11);m.lathe([[2.9,2.6],[4.3,3.6],[4.5,6.6],[3.7,9.6],[3.2,12.0],[3.7,14.4],[3.4,15.4],[2.2,15.8]],8,{flat:1,a0:.39,a1:TAU+.39});m.set(SB,11);for(let k=0;k<4;k++){m.push(M4.ry(k*Math.PI/2+.78),M4.t(3.9,4.2+k%2,0),M4.rz(.08));m.box(0,0,0,1.5,4.8,3.4,.5);m.pop()}
    m.set(BR,8);m.lathe([[3.5,10.2],[4.1,10.3],[4.0,11.3],[3.3,11.4]],8,{flat:1,a0:.39,a1:TAU+.39});m.set(CY,3);for(let k=0;k<4;k++){m.push(M4.ry(k*Math.PI/2),M4.t(3.55,12.2,0),M4.rz(-.12));m.box(0,0,0,.2,1.7,.5);m.pop()}m.set(IR,8);for(const q of[-1,1])m.limb([-2.4,1.0,q*3.4],[-2.2,12.6,q*2.9],.50,.38,7);
    m.set([.46,.66,.27],1);m.push(M4.basis([1,0,0],[0,-1,0],[0,0,-1],[0,-2.9,0]));m.lathe([[3.0,0],[2.0,.7],[0,1.0]],12);m.pop();
    m.set(CY,3);m.lathe([[3.6,2],[3.6,2.61]],12);m.pop();
    m.bone=9+i;m.push(M4.s(1.47,1,1.48)); // 脚：脚踝在原点，地面在 -ANK
    m.set(BR,8);m.ball(0,0,0,3.7,4.5,3.7,14,9);m.set(SA,11);m.lathe([[6.2,-ANK-.5],[6.6,-ANK+1.0],[5.4,-ANK+2.4],[3.6,-ANK+3.4],[2.4,-ANK+4.0]],10,{flat:1});m.set(SC,11);for(const a of[-.84,-.28,.28,.84]){m.push(M4.ry(a),M4.t(0,-ANK-.5,6.4));m.box(0,0,0,3.0,3.1,4.4,.8);m.set(SB,11);m.box(0,0,2.2,2.2,1.5,1.8,.5);m.set(SC,11);m.pop()}m.push(M4.t(0,-ANK-.5,-6));m.box(0,0,0,3.4,2.2,3.0,.7);m.pop();m.set(CY,3);for(let k=0;k<8;k++){m.push(M4.ry(TAU*k/8),M4.t(4.75,-ANK+2.75,0),M4.rz(-.85));m.box(0,0,0,.9,.14,.45);m.pop()}
    m.set(BR,8);m.lathe([[4.6,-ANK+2.6],[4.7,-ANK+3.3],[3.5,-ANK+3.5]],10);
    m.set(DARK,8);m.lathe([[0,-ANK-.5],[6.2,-ANK-.5]],10);
    m.pop();m.set([.46,.66,.27],1);for(let k=0;k<5;k++){const a=R()*TAU;m.rock(Math.cos(a)*6.8,-ANK+2.4,Math.sin(a)*6.8,1.3+R(),.45,1.2+R(),R,9)}}
  // ---------- 藤蔓：从甲板边缘和腿上垂下来 ----------
  m.det=true;const vine=(p,L,out,b=0)=>{m.bone=b;const n=Math.max(4,Math.round(L/1.3)),pts=[];let q=[...p];for(let i=0;i<=n;i++){pts.push([...q]);const t=i/n;q=[q[0]+out[0]*(.35*(1-t))+(R()-.5)*.55,q[1]-L/n,q[2]+out[2]*(.35*(1-t))+(R()-.5)*.55]}m.set([.30,.42,.20],2);m.tube(pts,t=>.13*(1-t*.6),4);
    for(let i=1;i<=n;i++)for(let k=0;k<4;k++){const a=R()*TAU,l=.75+R()*.7,c=pts[i],d=[Math.cos(a),-.55,Math.sin(a)],w=[-Math.sin(a)*.32,.1,Math.cos(a)*.32];m.set(mix3([.28,.52,.20],[.62,.80,.28],R()),2);const e=add(c,mulS(d,l*.5)),f=add(c,mulS(d,l));m.poly([c,add(e,w),f,sub(e,w)])}};
  for(let i=0;i<46;i++){const a=TAU*(i+R()*.8)/46,c=Math.cos(a),n=Math.sin(a);if(HIPS.some(h=>Math.hypot(c*34-h[0]*24,n*46-h[1])<5)&&R()<.7)continue;vine([c*34.3,-.6,n*46.6],5+R()*R()*15,[c,0,n])}
  for(let i=0;i<4;i++){for(let k=0;k<3;k++){const a=R()*TAU;m.push(M4.basis([1,0,0],[0,-1,0],[0,0,-1],[0,0,0]));vine([Math.cos(a)*7,-6-R()*4,Math.sin(a)*7],6+R()*6,[Math.cos(a)*.1,0,Math.sin(a)*.1],5+i);m.pop()}}
  m.bone=0;
  const ghost=dropGhost(m);
  const body={i:[],hit:[],p:m.p,mt:m.mt};for(let t=0;t<m.i.length;t+=3)if(m.b[m.i[t]*3]==0&&(m.hit[t/3]&1)){body.i.push(m.i[t],m.i[t+1],m.i[t+2]);body.hit.push(1)}
  // 远景和反射复用同一组顶点与骨骼。将细节三角移到索引末尾，近景不损失细节。
  let end=m.hit.length;
  for(let i=0;i<end;i++)if(m.hit[i]&2){
    end--;
    for(let j=0;j<3;j++){
      const a=3*i+j,b=3*end+j,temp=m.i[a];m.i[a]=m.i[b];m.i[b]=temp;
    }
    const temp=m.hit[i];m.hit[i]=m.hit[end];m.hit[end]=temp;i--;
  }
  return {m,col:new Collider([body,ghost]),trees,smoke,mills,farCount:end*3};
}
// 进出港各 6 秒平缓加减速。时钟模 330 秒，停靠期间身体和四足都固定在世界坐标。
const lerpAng=(a,b,t)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return a+d*t};
const VOYAGE=PATH.T-PATH.stop, STEP=VOYAGE/40,DUTY=.77,OFF=[.25,.75,0,.5];
function voyageTime(t){
  const c=Math.floor(t/PATH.T),u=t-c*PATH.T-PATH.stop,r=6;
  const v=u<=0?0:u<r?u*u/(2*r):u>VOYAGE-r?VOYAGE-r-(VOYAGE-u)**2/(2*r):u-r*.5;
  return (c+v/(VOYAGE-r))*VOYAGE;
}
function routePose(t){
  const {pts,d,n}=TOWN_ROUTE;
  const s=(t/VOYAGE-Math.floor(t/VOYAGE))*d[n];
  let lo=0,hi=n;
  while(hi-lo>1){const mid=(lo+hi)>>1;if(d[mid]>s)hi=mid;else lo=mid}
  const f=(s-d[lo])/(d[hi]-d[lo]),a=pts[lo],b=pts[hi];
  return {x:mix(a[0],b[0],f),z:mix(a[1],b[1],f),yaw:lerpAng(a[2],b[2],f)};
}
function townPose(t){return routePose(voyageTime(t))}
function footGround(x,z,yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw),h=(a,b)=>H(x+a*c+b*s,z-a*s+b*c);
  const f=h(0,8),b=h(0,-8),l=h(-8,0),r=h(8,0),m=h(0,0);
  return {y:Math.max(m,(f+b)/2,(l+r)/2),px:clamp((b-f)/16,-.26,.26),rz:clamp((r-l)/16,-.26,.26)};
}
function animTown(T,t,bones){
  const phase=t%PATH.T;
  T.docked=phase<PATH.stop;
  T.dockLeft=T.docked?PATH.stop-phase:0;T.dockIn=T.docked?0:PATH.T-phase;
  const u=voyageTime(t),p=routePose(u),w=u/STEP*TAU;
  if(!T.fc)T.fc=new Map();
  const feet=T.feet||(T.feet=[[],[],[],[]]);
  let level=0;
  for(let i=0;i<4;i++){
    const ph=u/STEP+OFF[i],k=Math.floor(ph),f=ph-k,s=HIPS[i];
    const home=c=>{
      const key=4*c+i;
      let v=T.fc.get(key);if(v)return v;
      const q=routePose((c+DUTY*.5-OFF[i])*STEP),X=s[0]*34,Z=s[1]*1.15,cs=Math.cos(q.yaw),sn=Math.sin(q.yaw);
      const x=q.x+X*cs+Z*sn,z=q.z-X*sn+Z*cs,g=footGround(x,z,q.yaw);
      v=[x,g.y+ANK,z,q.yaw,g.px,g.rz];if(T.fc.size>64)T.fc.clear();T.fc.set(key,v);return v;
    };
    const F=feet[i],from=home(k);
    F.tip=0;F.age=f*STEP;
    for(let j=0;j<6;j++)F[j]=from[j];
    if(f>DUTY){
      const to=home(k+1),v=(f-DUTY)/(1-DUTY),e=sst(0,1,v);
      for(let j=0;j<6;j++)F[j]=j===3?lerpAng(from[j],to[j],e):mix(from[j],to[j],e);
      F.tip=Math.sin(v*TAU)*.22; F.age=-1;
      F[1]+=Math.sin(Math.PI*v)**2*7.7;
    }
    if(T.docked)F.age=3;
    level+=Math.max(0,F[1]-ANK)/4;
  }
  const dt=clamp(t-(T.lastTime??t),0,.1);T.lastTime=t;
  T.y=mix(T.y??level,level,1-Math.exp(-dt*1.2));
  // 内置水平悬挂。腿随地面倾斜，街道与相机不跟随步态左右摇晃。
  const suspension=sst(0,12,Math.min(phase-PATH.stop,PATH.T-phase));
  const body=M4.chain(M4.t(p.x,DECK+suspension*(T.y+.07*Math.sin(w*4)),p.z),M4.ry(p.yaw));
  const put=(i,m)=>bones.set(m,i*16);put(0,body);T.body=body;
  const side=M4.dir(body,[1,0,0]),fw=M4.dir(body,[0,0,1]);
  for(let i=0;i<4;i++){const s=HIPS[i][0],fr=HIPS[i][1]>0?1:-1,h=M4.pt(body,[s*HIPX,HIPY,HIPS[i][1]]),f=feet[i],d=sub(f,h),L=clamp(len(d),6,L1+L2-.25),D=norm(d);
    // 膝盖朝外，前腿略向前、后腿略向后
    const O=add(mulS(side,s),mulS(fw,fr*.55)),pp=norm(sub(O,mulS(D,dot(O,D))));const ca=clamp((L1*L1+L*L-L2*L2)/(2*L1*L),-1,1),sa=Math.sqrt(1-ca*ca),kn=add(h,add(mulS(D,ca*L1),mulS(pp,sa*L1)));const ax=norm(cross(D,pp));
    const bas=(o,to)=>{const y=norm(sub(to,o)),x=norm(cross(y,ax)),z=cross(x,y);return M4.basis(x,y,z,o)};
    put(1+i,bas(h,kn));put(5+i,bas(kn,f));put(9+i,M4.chain(M4.t(f[0],f[1],f[2]),M4.ry(f[3]),M4.rx(f[4]+f.tip),M4.rz(f[5])))}
  const[a,b]=T.mills;put(19,M4.chain(body,M4.t(17,9.2,18),M4.rz(-Math.PI/2),M4.ry(t*.9)));put(20,M4.chain(body,M4.t(-19,10.2,18),M4.rz(Math.PI/2),M4.ry(-t*1.15)));
  put(21,M4.chain(body,M4.t(33.9,-4.3,-10.4),M4.rz(-Math.PI/2),M4.ry(t*.55)));put(22,M4.chain(body,M4.t(34,-4.4,-3.5),M4.rz(-Math.PI/2),M4.ry(-t*.55*18/11+.15)));
  put(23,M4.chain(body,M4.t(0,13.3,55),M4.rx(Math.sin(t*1.1)*.10),M4.rz(Math.cos(t*.8)*.08)));
  const hd=M4.chain(body,M4.t(0,-13,42),M4.ry(Math.sin(t*.23)*.16),M4.rx(.10+Math.sin(w*2+.6)*.05));put(24,hd);put(25,M4.chain(hd,M4.t(0,-4.3,8.4),M4.rx(.05+.05*Math.sin(t*.7)),M4.t(0,0,.4)));
  const co=M4.mul(body,M4.t(...CABIN.core));put(26,M4.chain(co,M4.rx(.5),M4.ry(t*.8)));put(27,M4.chain(co,M4.rz(.7),M4.ry(-t*.55)));
}
