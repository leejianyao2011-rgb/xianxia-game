// 星钟城。石墙、街基、可碰撞的建筑轮廓加入原世界批次。
// 近景小物按街区流入独立批次。门上的两半星盘和门扇共用骨骼位移。
const City=(()=>{
  const Y=12.35, PI=Math.PI, sides=[-1,1];
  const brass=[.98,.74,.37], oak=[.41,.26,.22], dark=[.22,.27,.34], pane=[.34,.51,.60],
    ivory=[1,.94,.80], ember=[1,.76,.39], mint=[.52,1,1], marine=[.18,.49,.56],
    red=[.79,.26,.24], indigo=[.27,.36,.61], grass=[.33,.57,.32];
  const bones=new Float32Array(32), chunks=new Map(), mats=[M4.id(),M4.id()];
  let door, progress=0, gap=0;

  // 每个工作项只做一件小物或一座房子的细部，逐帧摊平生成开销。
  function detail(x,y,z,ry,fn){
    const i=Math.floor(x/36),j=Math.floor(z/36),key=i*100+j;
    let c=chunks.get(key);
    if(!c){
      c={x:i*36+18,z:j*36+18,parts:[],cursor:0};
      chunks.set(key,c);
    }
    c.parts.push(m=>{m.push(M4.t(x,y,z),M4.ry(ry));fn(m);m.pop()});
  }
  function stream(){
    if(!chunks.size)return;
    const p=S.mode==='play'?pl.p:cam.p;
    let next=null,best=1e9;
    for(const c of chunks.values()){
      const d=(p[0]-c.x)**2+(p[2]-c.z)**2+Math.max(0,p[1]-40)**2;
      if(d>136*136 && c.cursor){
        if(c.gpu)c.gpu.free();
        c.mesh=c.gpu=null;c.cursor=0;
      }
      if(d<100*100&&!c.gpu&&d<best){best=d;next=c}
    }
    if(!next)return;
    const c=next,start=performance.now();
    if(!c.mesh){c.mesh=new Mesh();c.mesh.solid=false;c.mesh.ao=()=>.98}
    do{c.parts[c.cursor++](c.mesh)}while(c.cursor<c.parts.length&&performance.now()-start<1.2);
    if(c.cursor===c.parts.length){c.gpu=c.mesh.build();c.mesh=null}
  }
  function init(){
    const m=new Mesh();
    for(const s of sides){
      m.bone=s>0?1:0;
      m.set([.32,.57,.59],8).box(s*4.8,12,-118,9.6,25.5,1.2);
      for(let i=0;i<4;i++){
        const y=13+i*5.7;
        m.set([.57,.73,.69],8).box(s*4.9,y,-118,7.2,4.9,1.78,.24);
        m.set([.41,.62,.60],8).box(s*4.9,y+.39,-118,6.5,4.1,1.92,.17);
        m.set(brass,8).box(s*4.9,y-.2,-118,8.9,.2,1.73);
      }
      m.set(brass,8).box(s*.4,12,-118,.36,24.3,1.97);
      for(const front of sides){
        m.push(M4.t(0,26,-118+front*1.38),M4.rx(PI/2));
        const a=-s*PI/2+PI/2;
        m.set(brass,8);ringSolid(m,4.6,.34,a-PI/2,a+PI/2);ringSolid(m,2.6,.24,a-PI/2,a+PI/2);
        for(let i=-1;i<2;i++){
          m.push(M4.ry(a+PI*i/3));m.box(3.64,-.14,0,2,.28,.35);m.pop();
        }
        m.pop();
        m.set(mint,3).ball(s*.65,26,-118+front*1.38,.61,1.14,.55,10,6);
      }
    }
    door=m.build();progress=gap=0;
    bones.set(mats[0]);bones.set(mats[1],16);
  }
  function update(dt){
    stream();
    // 从两侧走近均可开启。开到底保持畅通，避免回程或镜头被夹。
    if(progress>=1||S.mode!=='play')return;
    const p=pl.p;
    if(!progress&&(Math.abs(p[0])>11||Math.abs(p[2]+118)>19||p[1]>37||p[1]<10))return;
    if(!progress)toast('星钟城 · 正门开启');
    progress=clamp(progress+dt/2.2);
    gap=9.8*sst(0,1,progress);
    bones[12]=-gap;bones[28]=gap;
  }
  function draw(prog,P,o){
    if(door&&(!P||sphIn(P,0,25,-118,24)))skin(prog==='st'?'sk':prog==='stD'?'skD':'skC',bones,door,o);
    if(prog==='stC')return;
    let bound=false;
    for(const c of chunks.values())if(c.gpu){
      if(!bound){use(prog,o);bound=true}
      drawParts(c.gpu,P,92);
    }
  }
  function push(p,r){
    if(progress>=1||p[1]<12-r||p[1]>37.5+r||Math.abs(p[0])>9.6+r)return -2;
    const dz=p[2]+118;
    if(Math.abs(dz)>1+r)return -2;
    const overlap=gap-Math.abs(p[0]);
    if(overlap>r)return -2;
    const depth=1+r-Math.abs(dz);
    if(overlap>0 && overlap<r && depth>r-overlap)p[0]=Math.sign(p[0])*Math.max(0,gap-r);
    else p[2]+=dz<0?-depth:depth;
    return 0;
  }

  // 小镇纹章是金色罗盘星。供旗帜、广场、圣殿共用。
  function star(m,r,mat=brass){
    m.set(mat,2);
    for(let k=0;k<8;k++){
      m.push(M4.rz(k*PI/4));
      m.poly([[-r*.19,r*.19,0],[0,0,0],[r*.19,r*.19,0],[0,r*(k%2?.66:1),0]]);
      m.pop();
    }
  }
  function banner(m,x,y,z,color,s=1){
    m.push(M4.t(x,y,z),M4.s(s));
    m.set(brass,8).box(0,0,0,2.4,.13,.13);
    m.set(color,7).poly([[-.9,.06,0],[-.9,-3.2,.27],[0,-4,.32],[.9,-3.2,.27],[.9,.06,0]]);
    for(const a of sides)m.set(brass,2).poly([[a*.83,.05,.02],[a*.83,-3.2,.3],[a*.74,-3.2,.3],[a*.74,.05,.02]]);
    m.push(M4.t(0,-1.8,.21),M4.rx(-.09));star(m,.65,ivory);m.pop();m.pop();
  }
  function lamp(m,x,y,z){
    m.push(M4.t(x,y,z));
    m.set(dark,8).lathe([[.34,0],[.32,.31],[.14,.6],[.095,2.9],[.38,3.1]],7);
    m.solid=false;
    m.set(ember,3).lathe([[.24,3.09],[.35,3.83],[.28,3.91]],6);
    m.set(marine,8).lathe([[.46,3.84],[.47,3.96],[.13,4.21],[0,4.53]],6,{flat:1});
    m.solid=true;m.pop();
    detail(x,y,z,0,m=>{
      for(let k=0;k<6;k++){m.push(M4.ry(k*PI/3));m.set(dark,8).tube([[.244,3.06,0],[.36,3.88,0]],.028,4);m.pop()}
      m.set(brass,8).lathe([[.14,2.5],[.2,2.64],[.13,2.7]],6);
    });
  }
  function bench(m,x,y,z,ry){
    m.push(M4.t(x,y,z),M4.ry(ry));
    m.set([.66,.41,.24],9).box(0,.33,0,3,.13,.83);
    for(const s of sides)m.set(dark,8).box(s*1.12,0,0,.13,.36,.62);
    m.set(oak,9).box(0,.57,-.38,3,.45,.13);
    m.pop();
    detail(x,y,z,ry,m=>{
      for(const s of sides){
        m.set(dark,8).tube([[s*1.29,.43,.31],[s*1.29,.65,.23],[s*1.29,.69,-.26],[s*1.29,1.1,-.42]],.056,5);
        m.set(brass,8).ball(s*1.29,1.1,-.42,.076,.09,.076,6,3);
      }
      m.set([.76,.48,.23],9).box(0,1,-.38,3,.07,.15);
    });
  }
  function bed(m,x,y,z,r=1.55){
    m.push(M4.t(x,y,z));
    m.set(ST3,0).lathe([[r,0],[r,.4],[r+.08,.47],[r+.08,.56],[r-.13,.56],[r-.13,.42],[0,.42]],10,{flat:1});
    m.solid=false;m.set(grass,2).lathe([[r-.09,.48],[r*.72,.77],[0,.96]],10);
    m.solid=true;m.pop();
    detail(x,y,z,0,m=>{
      const colors=[[1,.51,.46],[1,.80,.33],ivory,[.93,.38,.51]];
      for(let i=0;i<26;i++){
        const a=i*2.4,t=Math.sqrt(i/26),X=t*r*.96*Math.sin(a),Z=t*r*.96*Math.cos(a),h=1.07-t*t*.41;
        m.set(colors[(i+(Math.abs(x)|0))%4],2).ball(X,h,Z,.18,.13,.17,5,3);
        m.set(ember,2).ball(X,h+.11,Z,.073,.041,.073,4,2);
      }
    });
  }
  function garden(m,trees,s){
    // 风石两侧的花廊，向外的低台留出湖景视线。
    const x=s*40,z=-73,y=GY+.35;
    m.push(M4.t(x,GY,z));m.set(ST3,0).lathe([[8.2,-.15],[8.2,.35],[0,.35]],24,{flat:1});
    m.set(ST,0);for(let i=0;i<6;i++){
      const a=TAU*i/6+.23;
      column(m,Math.sin(a)*4.7,.35,Math.cos(a)*4.7,.28,5.7,8);
    }
    m.set(ivory,0).lathe([[4.28,6],[5.14,6],[5.54,6.4],[5.46,6.52]],12,{flat:1});
    m.set(marine,4).lathe([[0,6.4],[5.7,6.43],[4.1,6.95],[1.55,8.6],[0,10.1]],12);
    m.set(brass,8).lathe([[.38,9.65],[.41,9.91],[.15,10.23],[0,11.3]],8);
    m.pop();
    bench(m,x,y,z-3,0);bench(m,x+s*3,y,z,-s*PI/2);
    bed(m,s*32.7,GY,-72,1.35);
    for(const v of sides){
      bed(m,x+v*3.7,y,z+5.2,1.21);
      lamp(m,x+v*2.7,y,z+6.55);
      trees.push({x:x+v*9,y:GY-.1,z:z-7.7,k:6,s:.86});
    }
    bench(m,s*10,Y,-99,0);
    for(const dz of [-48,-62])bed(m,s*9,GY,dz);
  }
  function turret(m,x,y,z,r,h,color){
    m.push(M4.t(x,y,z));m.set(ST3,0).lathe([[r*1.12,0],[r,1.2],[r,h-.75],[r*1.2,h],[r*1.2,h+.25]],12);
    m.set(color,4).lathe([[0,h],[r*1.31,h+.22],[r*.85,h+r*.8],[r*.34,h+r*2.23],[0,h+r*3.38]],12);
    m.solid=false;
    for(let i=0;i<8;i++){
      m.push(M4.ry(i*PI/4));
      m.set(pane,2).box(0,h-r*1.55,r*.97,r*.43,r*.95,.12);
      m.set(ember,3).box(0,h-r*1.45,r*.98,r*.1,r*.76,.13);
      m.pop();
    }
    m.set(brass,8).lathe([[r*.23,h+r*2.68],[r*.23,h+r*3.03],[0,h+r*3.86]],8);
    m.solid=true;m.pop();
  }
  function facade(m,w,d,h,kind,roof){
    const f=d/2;
    m.set(oak,9).box(0,0,f+.02,2.36,3.2,.22);
    m.set([.26,.42,.43],9).box(0,0,f+.14,1.94,2.91,.11);
    m.set(brass,8).ball(.65,1.18,f+.24,.11,.11,.11,6,4);
    m.set(brass,8).box(0,3.21,f+.25,2.68,.13,.54);
    m.push(M4.t(0,h+1.48,f+.12),M4.rx(PI/2));
    m.set(oak,9).lathe([[1,-.24],[1,.16],[.81,.16],[.81,.04]],12);
    m.set(pane,2).lathe([[.84,.06],[0,.06]],12);m.pop();
    m.push(M4.t(0,h+1.48,f+.28));star(m,.8);m.pop();
    for(const s of sides){
      m.set(oak,9).box(s*(w*.5-.2),.62,f,.23,h-.62,.27);
      m.set(oak,9).limb([s*w*.48,h,f],[0,h+w*.42,f],.13,.13,5,false);
      if(kind==='公会')banner(m,s*w*.34,h-.28,f+.31,red,1.29);
      if(kind==='商店'){
        m.set(oak,9).box(s*4.2,0,f+2.9,.11,3.26,.11);
        m.set([.69,.42,.25],9).box(s*2.91,0,f+2,2.5,.98,1.28);
        for(let i=0;i<4;i++)for(let j=0;j<2;j++){
          m.set([red,ember,grass,ivory][i],2).ball(s*(2+i*.56),1.04,f+1.8+j*.46,.24,.22,.23,6,4);
        }
      }
    }
    if(kind==='商店')for(let i=0;i<9;i++){
      const x=i-4;
      m.set(i%2?ivory:roof,7).poly([[x-.5,4.28,f],[x-.5,3.25,f+3.3],[x+.5,3.25,f+3.3],[x+.5,4.28,f]]);
      m.poly([[x-.5,3.25,f+3.3],[x-.5,2.86,f+3.3],[x,2.62,f+3.3],[x+.5,2.86,f+3.3],[x+.5,3.25,f+3.3]]);
    }
    if(kind==='公会'){
      for(const s of sides){
        m.push(M4.t(0,5.3,f+.5),M4.rz(.67*s));
        m.set(brass,8).box(0,-1.62,0,.19,1.28,.21);
        m.box(0,-.57,0,1.34,.21,.22);
        m.set(ivory,2).poly([[-.19,-.36,.1],[.19,-.36,.1],[.19,1.24,.1],[0,1.83,.1],[-.19,1.24,.1]]);
        m.pop();
      }
    }
    if(kind==='铁匠'){
      m.push(M4.t(2.8,0,f+2.1));m.set(dark,8).lathe([[1,0],[1,.81],[1.16,1],[.9,1]],9);
      m.set([1,.42,.12],3).lathe([[.95,.93],[.84,1.05],[0,1.06]],9);
      for(let i=0;i<5;i++)m.set(ember,3).ball(Math.sin(i)*.43,1.06,Math.cos(i)*.43,.15,.17,.19,5,3);
      m.pop();m.set(dark,8).box(-2,.22,f+1.2,.71,.78,.76);
      m.box(-2,.96,f+1.2,1.55,.3,.79,.11);
    }
    if(kind==='研究所'){
      m.push(M4.t(0,5.67,f+.33),M4.rx(PI/2));m.set(brass,8);
      for(let j=0;j<12;j++){
        m.push(M4.ry(j*PI/6));m.box(1.41,-.14,0,.44,.27,.33);m.pop();
      }
      ringSolid(m,1.13,.18);m.set(mint,3).ball(0,0,0,.61,.42,.61);m.pop();
    }
  }
  function house(m,x,z,ry,w,d,h,roof,kind='住宅'){
    const f=d/2,a=w/2,rise=w*.52;
    m.push(M4.t(x,Y,z),M4.ry(ry));
    m.set(ST2,0).box(0,-.32,0,w+.24,.96,d+.24);
    m.set(kind==='住宅'?ivory:ST3,0).box(0,.6,0,w,h-.6,d);
    for(const s of sides){
      m.poly([[-a,h,s*f],[a,h,s*f],[0,h+rise,s*f]]);
    }
    // 屋檐向外舒展，脊线上翘。瓦片纹理按斜面长度展开。
    for(const s of sides){
      const A=[s*(a+1),h-.31,-f-.89],B=[s*(a+1),h-.31,f+.89],
        C=[s*(a*.72),h+rise*.2,f+.68],D=[s*(a*.72),h+rise*.2,-f-.68],
        E=[0,h+rise+.17,f+.86],F=[0,h+rise+.17,-f-.86];
      const uv=q=>[q[2],Math.hypot(q[0]-A[0],q[1]-A[1])];
      m.set(roof,4).poly(s>0?[B,A,D,C]:[A,B,C,D],uv);
      m.poly(s>0?[C,D,F,E]:[D,C,E,F],uv);
      m.set(oak,9).box(A[0],h-.51,0,.19,.28,d+1.79);
    }
    m.set(brass,8).box(0,h+rise-.02,0,.33,.32,d+1.85);
    m.set(ST2,0).box(a*.46,h+rise*.39,-f*.52,1.15,rise*.58,1.19);
    m.set(ST,0).box(a*.46,h+rise*.97,-f*.52,1.46,.33,1.53);
    m.solid=false;
    for(let side=0;side<4;side++){
      m.push(M4.ry(side*PI/2));
      const b=side%2?a:f,v=side%2?f:a;
      for(let i=0;i<(h>6?2:1);i++){
        const wy=i?h*.51+.37:1.35;
        for(const s of sides){
          const wx=v*.58*s;
          m.set(pane,2).box(wx,wy,b,1.26,1.88,.16);
          m.set(ember,3).box(wx,wy+.18,b+.1,.98,1.52,.06);
          m.set(oak,9).box(wx,wy+.09,b+.16,.105,1.76,.09);
          m.box(wx,wy+1.13,b+.16,1.16,.097,.09);
          m.set(ivory,0).box(wx,wy-.09,b+.12,1.66,.17,.44);
        }
      }
      m.pop();
    }
    m.set(oak,9).box(0,h*.5,0,w+.3,.21,d+.32);
    m.pop();m.solid=true;
    detail(x,Y,z,ry,m=>facade(m,w,d,h,kind,roof));
  }
  function temple(m){
    // 挑空圣殿可由正门走入。双侧回廊通往星盘，无需传送。
    const y=Y+4,z=-226;
    m.set(ST3,0).box(0,Y-.24,z,38,4.24,24);
    stairs(m,0,Y,-209,14,y,-214);
    m.push(M4.t(0,y,z));
    m.set(ST,0).box(0,0,-11.51,34,21,1);
    for(const s of sides){
      m.set(ST,0).box(s*15,0,0,1,21,22);
      m.set(ST3,0).push(M4.t(0,0,s*9.74));m.arch(31,20,.94,6.5,11,16);m.pop();
      for(const x of [7.6,12.7])column(m,x*s,.01,11,.88,20,10);
      banner(m,s*10,16,10.72,indigo,2.12);
      for(let j=0;j<4;j++){
        const zz=-7.5+j*5;
        m.set(ST3,0);column(m,s*12,0,zz,.66,19.6,8);
        m.set(pane,2).box(s*14.45,3,zz,.28,12,3.8);
        m.set([.56,.8,.92],3).box(s*14.26,4,zz,.19,10,2.8);
        m.set(brass,8).box(s*14.12,3.3,zz,.23,11,.13);
        m.box(s*14.12,11,zz,.23,.15,3.3);
      }
      turret(m,s*16,0,8,3.33,24,indigo);
      turret(m,s*13,0,-8,3.93,28,marine);
    }
    m.set(ST3,0).box(0,19.5,0,34,1.8,24);
    m.set(brass,8).box(0,20,0,34.6,.36,24.46);
    m.set(ST3,0).lathe([[12.4,21.3],[11.4,22.2],[11.38,25.6],[12.1,26.1]],24);
    m.set(marine,4).lathe([[12.1,26.09],[11.55,29.7],[9.38,33],[6,35.7],[2.22,37.2],[0,37.5]],24);
    m.set(brass,8).lathe([[2.3,37],[2.4,37.5],[1.4,38.3],[.94,40.6],[0,41.75]],12);
    m.push(M4.t(0,45.7,0),M4.rx(PI/2));ringSolid(m,5.4,.25);m.set(mint,3).ball(0,0,0,1.84);m.pop();
    m.solid=false;
    for(let i=0;i<12;i++){
      m.push(M4.ry(i*PI/6));m.set(pane,2).box(11.25,22,0,.32,3.3,2.56);
      m.set(brass,8).tube([[11.76,26.08,0],[11.34,29.73,0],[9.29,33,0],[5.99,35.78,0],[2.26,37.35,0]],.17,5);
      m.pop();
    }
    m.set(brass,8).push(M4.t(0,19.78,12.26),M4.rx(PI/2));ringSolid(m,2.74,.19);m.pop();
    m.push(M4.t(0,19.78,12.36));star(m,2.68);m.pop();
    // 导引星盘
    m.set([.29,.42,.62],7).box(0,.01,1,7,.03,21.8);
    m.push(M4.t(0,8,-10.7),M4.rx(PI/2));m.set(brass,8);ringSolid(m,6.4,.3);
    m.set(mint,3);ringSolid(m,4.69,.073);m.pop();
    m.push(M4.t(0,8,-10.31));star(m,5);m.pop();
    m.solid=true;m.push(M4.t(0,0,-4));m.set(ST,11).lathe([[2.8,0],[2.8,.46],[1.34,1.12],[1.81,1.45],[0,1.45]],12);
    m.set(mint,3).ball(0,3.4,0,.89,1.34,.89,7,4);
    m.pop();m.pop();
  }
  function build(m,trees){
    chunks.clear();
    m.ao=()=>.98;m.set(ST3,0);
    m.box(0,-1,-119,26.8,Y+1,12.6);
    m.box(0,Y-.47,-169.64,59,.47,89.42);
    m.box(0,Y-.47,-168,110,.455,8);
    for(const s of sides){
      garden(m,trees,s);
      m.set([.65,.70,.65],0).box(s*7.36,Y,-168,.8,.03,84);
      m.set(brass,8).box(s*6.86,Y,-168,.12,.034,84);
      m.set(ST3,0).box(s*42,Y-.44,-171,6,.44,67);
      for(const z of [-134,-156,-178,-199]){
        lamp(m,s*8,Y,z);bed(m,s*10,Y,z);
        trees.push({x:s*12,y:Y-.3,z,k:6,s:z===-156?.82:.91});
      }
      bench(m,s*9,Y,-164,PI);bench(m,s*10,Y,-189,0);
      for(const z of [-161,-174]){
        bed(m,s*16,Y,z,2.03);
        lamp(m,s*18.7,Y,z);
      }
      m.ao=groundAO(Y-.8,4);
      house(m,s*22,-150,-s*PI/2,12,11, s<0?10:7.8,s<0?red:marine,s<0?'公会':'商店');
      house(m,s*22,-185,-s*PI/2,12,11,s<0?7.9:10,s<0?[.62,.32,.26]:indigo,s<0?'铁匠':'研究所');
      if(s<0){turret(m,-17,Y,-143.8,2.38,13,red);turret(m,-24,Y,-191,1.48,12,dark)}
      else{
        turret(m,24,Y,-191,2.58,14,indigo);
        m.push(M4.t(22,Y+19,-185));m.set(brass,8);
        for(let i=0;i<3;i++){m.push(M4.rx(i*PI/3+.6));ringSolid(m,4.49,.15);m.pop()}
        m.set(mint,3).ball(0,0,0,1.34);m.pop();
      }
      for(let i=0;i<4;i++){
        const z=[-143,-155,-181,-196][i];
        house(m,s*49,z,-s*PI/2,7.8+i%2,6.7,5.4+2.1*(i%2),[red,indigo,marine,[.8,.47,.25]][s>0?i:3-i]);
        trees.push({x:s*36,y:Y-.24,z,k:i%2?6:3,s:.86});
      }
      house(m,s*32,-207,-s*.31,10,8,8.6,s<0?marine:red);
      m.ao=()=>.98;
      for(const z of [-139,-162,-174,-201])lamp(m,s*39.6,Y,z);
      // 不遮挡原来高塔的街尾小花园
      for(let i=0;i<6;i++)trees.push({x:s*(55+Math.sin(i)*2.9),y:Y-.18,z:-145-i*14,k:i%2?1:6,s:1.2});
    }
    m.solid=false;m.push(M4.t(0,Y+.045,-168));m.set(brass,8);ringSolid(m,6.42,.039);
    m.push(M4.rx(-PI/2));star(m,6.22,[.34,.53,.58]);m.pop();m.pop();
    m.solid=true;temple(m);m.ao=null;
  }
  return {init,build,update,draw,push,mt:8,get open(){return progress===1}};
})();
