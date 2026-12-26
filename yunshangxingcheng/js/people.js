// 行城和花园的居民。与主角共用 HJ 关节坐标、行走曲线和 SKIN 程序。
// 顶点按绑定姿势建模。11 为手持道具，12 为眼睛，13 为鱼线或水滴。
const People=(()=>{
  const list=[],models=new Map(),pi=Math.PI,half=pi/2;
  const gold=[.99,.74,.33],ochre=[.76,.48,.23],milk=[.97,.9,.75],linen=[.84,.77,.63],
    ink=[.15,.12,.16],leather=[.39,.226,.16],wood=[.6,.35,.19],mint=[.23,.58,.53],
    sky=[.19,.77,1],steel=[.59,.68,.78],navy=[.17,.28,.49],blue=[.23,.38,.72],
    rose=[.93,.4,.4],red=[.76,.2,.18],amber=[1,.52,.14],leaf=[.37,.58,.24];
  // 帽兜、外衣、围巾、体宽、身高。骨架不随服饰改变。
  const outfits={
    elder:[milk,milk,linen,1.14,1.16], guard:[steel,navy,blue,1.09,1.09],
    smith:[ochre,wood,milk,1.29,.97], trader:[leaf,milk,milk,1.05,1.01],
    scholar:[navy,milk,blue,.98,.97], gardener:[milk,leaf,milk,.95,.93],
    fisher:[linen,linen,navy,1.08,.99], pilot:[wood,leather,amber,1.18,1.06],
    mechanic:[mint,navy,amber,1.02,.98], guild:[red,milk,red,.99,1.05],
    petal:[milk,milk,rose,.89,.85], sky:[blue,linen,navy,.96,.96],
    supply:[amber,mint,linen,1.03,.96]
  };
  let focus=null;
  function addPerson(id,name,role,text,kind,x,y,z,yaw,job='idle',town=false,end=null){
    const n={id,name,role,text,kind,p:[x,y,z],lp:[x,y,z],yaw,job,town,shop:kind==='trader'||kind==='supply',
      task:null,schedule:null,anim:job,clock:list.length*1.37,elapsed:1,d2:Infinity,
      bones:new Float32Array(14*16),local:new Float32Array(14*16),root:M4.id()};
    if(end){
      n.route={a:[x,z],b:end,target:1,wait:0};
      n.walk=new Hero();n.walk.phase=n.clock;
      n.motion={ground:true,speed:0,vy:0,turn:0};
    }
    list.push(n);
  }
  function init(){
    for(const m of models.values()) m.free();
    models.clear();list.length=0;focus=null;
    const h=12.35;
    addPerson('elder','弥灯','圣殿长老','湖畔的风息了，行城也忘了许多本领。去神庙找回风的钥石吧。','elder',0,h,-208,0);
    addPerson('market','榛子','商人','慢慢挑。行城上的小铺是我姐姐开的。','trader',13,h,-150,-half);
    addPerson('forge','栗炭','铁匠','我替行城打过一枚脚钉。三个人合抱，才刚刚够！','smith',-14,h,-185,half,'forge');
    addPerson('study','露图','研究员','石兽腹里有四个插槽。我猜，每枚钥石都能唤醒一种古老机关。','scholar',14,h,-185,-half);
    addPerson('guild','赤翎','公会向导','想去远方？从观景台向湖上滑翔。错过了行城，就去码头等它。','guild',-13,h,-150,half);
    addPerson('gate','舟矛','守卫','门后的大路通向圣殿。长老常在那里等过路的旅人。','guard',-6,h,-108,0);
    addPerson('watch','风汐','守卫','我每天都数屋顶上的旗子，风一来就数乱了。','guard',6,h,-130,pi,'patrol',false,[6,-160]);
    addPerson('bloom','朵儿','居民','我想种一棵云那么高的树。','petal',-6,h,-167,half,'chat');
    addPerson('kite','纸鸢','居民','朵儿说要种云树。我答应她，在树梢搭一间小屋。','sky',-4,h,-167,-half,'chat');
    addPerson('walker','绒绒','居民','行城经过时，连窗台的杯子也跟着跳舞。','sky',-10,h,-173,half,'stroll',false,[10,-173]);
    addPerson('seat','眠铃','居民','这里的长椅到了傍晚还是暖的。','petal',9,h,-164,pi,'sit');
    addPerson('flowers','芽芽','园丁','别踩着小花啦！听说风石醒来，花瓣能飞到城墙顶。','gardener',31,1.6,-72,half,'water');
    addPerson('fish','苇笛','渔夫','水面突然暗下来时，别急着收线，抬头看看浮岛。','fisher',36.5,1.96,8,-half,'fish');
    addPerson('caravan','松果','旅行商人','我背包里的灯，走到哪里都亮着。看看路上能用的东西吧。','trader',22,.4,6,-half,'idle',true);
    addPerson('stores','麦穗','补给员','补给到了！趁出发前把行囊整理好吧。','supply',22,.4,-6,-half,'idle',true);
    addPerson('helm','云舵','驾驶员','靠岸后，从码头的台阶就能上船。飞得够高，也能直接落到街上。','pilot',0,.4,36,pi,'steer',true);
    addPerson('engine','阿铆','维修工','看见中央台地背面的拱门了吗？沿着里面的楼梯走就是动力舱。','mechanic',-15,.4,-12,half,'repair',true);
    addPerson('deck','信羽','居民','我每天从船尾走到船头，看到的湖景从来不一样。','sky',15,.4,-10,0,'stroll',true,[15,12]);
    addPerson('bench','铃铛','居民','闭上眼，数一数石兽走了几步。','petal',18,.4,13,pi,'sit',true);
  }

  // 用双层曲面缝制帽兜。开孔是一圈倒圆角三角形，黑脸内收，外缘用浅色包边。
  function hood(m,kind,color,near){
    const helm=kind==='guard',point=kind==='elder'||kind==='guild',flop=kind==='sky';
    const n=near?24:12,ty=.933,h=point?.48:helm?.33:.292;
    const lip=helm?linen:kind==='guild'?gold:milk;
    const ring=(r,z,blend,col,mat)=>{
      const out=[];
      for(let i=0;i<n;i++){
        const a=TAU*i/n,c=Math.cos(a),s=Math.sin(a),top=Math.max(0,s);
        const x=c*mix(.21*(1-.31*s),.315*(1-(point?.49:.16)*s),blend)*r;
        const y=s*mix(.18,s>0?h:.255,blend)*r;
        const fold=blend*top**4;
        out.push(m.v([x+(flop?.08:point?.024:0)*fold,ty+y,z-.065*fold-.041*Math.max(0,-s)],
          norm([c*blend,s*blend+.07,Math.sign(z)*(1-.76*blend)]),a,.8*y,col));
      }
      if(last)for(let i=0;i<n;i++){
        const j=(i+1)%n;m.tri(last[i],out[i],out[j]);m.tri(last[i],out[j],last[j]);
      }
      last=out;
    };
    let last;
    m.bone=2;
    m.set([.07,.04,.047],12);
    ring(0,.235,0);ring(1,.213,0);
    m.set(lip,7);
    if(near)ring(1.025,.266,0,mix3(lip,leather,.33));
    ring(1.025,.274,.19);
    m.set(color,helm?8:7);
    if(near)ring(1,.227,.48);
    ring(1,.119,.88);ring(1,-.041,1);
    if(near)ring(.81,-.193,1);
    ring(.5,-.256,1);ring(0,-.287,0);
    m.set([1,.75,.13],3);m.bone=12;
    for(const s of [-1,1])m.ball(s*.086,.926,.234,.029,.057,.012,near?10:6,near?6:4);
    m.bone=2;
  }
  function make(kind,near){
    const [cap,coat,scarf]=outfits[kind],m=new Mesh(),sides=[-1,1],seg=near?16:8;
    const ball=(x,y,z,w,h=w,d=w)=>m.ball(x,y,z,w,h,d,near?8:5,near?5:3);
    const rod=(a,b,r,R=r)=>m.limb(a,b,r,R,near?8:5,false);
    const ring=(x,y,z,r,b,c)=>{
      m.push(M4.t(x,y,z),M4.rx(half));m.set(c,8);
      m.lathe([[r-b,0],[r,0],[r,b],[r-b,b],[r-b,0]],seg);m.pop();
    };
    const flower=(x,y,z,r,c)=>{
      m.set(c,7);
      for(let k=0;k<5;k++)ball(x+r*Math.cos(k*TAU/5),y+r*Math.sin(k*TAU/5),z,r*.76);
      m.set(gold,3);ball(x,y,z+r*.48,r*.65);
    };
    const mantle=['elder','guard','guild','trader','petal','scholar'].includes(kind);
    m.solid=false;hood(m,kind,cap,near);
    if(kind==='guard'){
      m.set(blue,7);m.tube([[0,1.21,0],[0,1.37,-.055],[0,1.4,-.19],[0,1.32,-.32]],t=>.089*(1-t*.88),7);
      m.set(steel,8);m.tube([[0,1.13,.25],[0,1.26,.088],[0,1.27,-.08],[0,1.18,-.21]],.027,6);
      m.set(gold,8);ball(0,1.15,.234,.029);
    }
    if(kind==='elder'||kind==='sky'){
      m.set(cap,7);m.tube([[0,1.145,0],[.035,1.28,-.04],[.14,1.32,-.09],[.26,1.275,-.15]],t=>.147*(1-t*.94),seg);
      m.set(gold,8);ball(.26,1.275,-.15,.035);
    }
    if(['scholar','smith','pilot','mechanic'].includes(kind)){
      m.set(leather,7);m.push(M4.rx(.23),M4.t(0,1.047,-.22));
      m.lathe([[.298,-.035],[.3,.035]],seg,{sz:.94});m.pop();
      for(const s of sides){
        m.push(M4.t(s*.123,1.177,.2),M4.ry(s*.25),M4.rx(-.48));
        ring(0,0,-.039,.104,.04,ochre);
        m.set(ink,8);ball(0,0,0,.077,.077,.024);
        if(near){m.set(sky,3);ball(.026,.03,.022,.012)}
        m.pop();
      }
    }
    if(['trader','supply','gardener','fisher'].includes(kind)){
      m.push(M4.t(0,1.16,-.033),M4.rx(-.14),M4.rz(.075));m.set([.92,.66,.32],7);
      const r=kind==='fisher'?.475:.443;
      m.lathe([[.23,-.015],[r,-.057],[r,.003],[.29,.05],[.245,.14],[.16,.198],[0,.223]],seg+4);
      m.set(kind==='fisher'?navy:kind==='supply'?mint:leather,7);m.lathe([[.292,.05],[.27,.11]],seg+4);
      if(near){
        m.set(gold,7);m.lathe([[r+.002,-.03],[r+.002,-.015]],24);
        if(kind==='gardener'){flower(.075,.076,.28,.041,milk);flower(.182,.084,.222,.025,rose)}
      }
      m.pop();
    }
    if(kind==='petal'&&near)for(let j=0;j<5;j++)flower(-.22+.082*j,1.088+.085*Math.sin(.64*j),.226,.031,j%2?rose:milk);

    // 衣襟、披肩、靴子及四肢
    m.bone=1;m.set(coat,7);m.lathe([[0,.249],[.224,.249],[.18,.432],[.178,.59],[.115,.675]],seg,{sz:.85});
    if(mantle){
      const c=kind==='guard'?blue:cap,shape={a0:2.52,a1:TAU+.62,sz:1.1};
      m.set(c,7);m.lathe([[.315,.19],[.285,.34],[.206,.643],[.126,.693]],seg,shape);
      m.set(gold,7);m.lathe([[.316,.179],[.317,.203]],seg,shape);
    }
    if(near){
      m.set(leather,7);m.lathe([[.196,.405],[.192,.45]],seg,{sz:.865});
      m.set(gold,8);m.box(0,.407,.166,.073,.048,.014,.005);
      m.set(wood,7);m.box(-.154,.349,.116,.095,.104,.063,.012);
      for(const s of sides){
        m.set(mantle?gold:leather,7);
        m.tube([[.133*s,.624,.099],[s*.08,.531,.139],[s*.052,.45,.16]],.012,5);
      }
    }
    m.set(scarf,7);m.push(M4.t(0,.661,0),M4.rz(.11));
    m.lathe([[.176,-.064],[.233,-.034],[.241,.014],[.211,.069],[.15,.074]],seg,{sz:.88});m.pop();
    if(near){
      m.push(M4.t(0,.58,.191),M4.rz(.785));m.set(gold,8);m.box(0,-.035,0,.07,.07,.03,.008);
      m.set(sky,3);m.box(0,-.024,.017,.048,.048,.012,.005);m.pop();
    }
    for(const s of sides){
      const a=s>0?3:5,l=s>0?7:9,hand=HJ[s>0?21:11];
      m.bone=a;m.set(kind==='smith'?linen:coat,kind==='guard'?8:7);
      m.limb(HJ[a],HJ[a+1],.077,.084,near?9:5,near);
      if(kind==='guard'){m.set(steel,8);ball(s*.175,.584,0,.095,.077,.108)}
      m.bone=a+1;m.set(leather,7);rod(HJ[a+1],hand,.064,.055);
      if(near){m.set(gold,8);rod(HJ[a+1],mix3(HJ[a+1],hand,.22),.083,.083)}
      m.set(ink,7);ball(...hand,.068,.073,.072);
      if(near)ball(hand[0]-.044*s,.407,.063,.03,.034,.028);
      m.bone=l;m.set(ink,7);rod(HJ[l],HJ[l+1],.076,.07);
      m.bone=l+1;m.set(leather,7);rod(HJ[l+1],[s*.083,.05,0],.078,.072);
      m.set(ink,7);ball(s*.086,.058,.041,.087,.062,.13);
      if(near){m.set(wood,7);rod([s*.083,.169,0],[s*.083,.197,0],.089,.086)}
    }
    m.bone=1;
    if(kind==='trader'||kind==='supply'||kind==='mechanic'){
      m.set(leather,7);m.box(0,.307,-.29,.49,.596,.304,.068);
      m.set(wood,7);m.box(0,.492,-.42,.5,.277,.102,.041);
      m.set(linen,7);rod([-.29,.918,-.33],[.29,.918,-.33],.104);
      for(const s of sides){
        m.set(ochre,7);m.box(s*.144,.376,-.473,.042,.45,.018);
        m.set(gold,8);m.box(s*.144,.472,-.486,.06,.067,.022);
      }
    }
    if(kind==='guild'){
      m.set(wood,7);rod([.241,.383,-.3],[.241,1.64,-.3],.021);
      m.set(red,7);m.box(.418,1.036,-.298,.35,.533,.024);
      m.set(gold,8);rod([.183,1.57,-.3],[.65,1.57,-.3],.022);
      m.push(M4.t(.42,1.315,-.3),M4.rz(pi/4));m.box(0,-.076,0,.152,.152,.033);m.pop();
    }
    if(kind==='fisher'){
      m.bone=0;m.push(M4.t(.5,0,0));m.set(wood,9);m.lathe([[.128,0],[.167,.282],[.145,.282],[.103,.03]],10);
      m.set(steel,8);m.lathe([[.164,.218],[.171,.239]],10);m.pop();
    }
    // 工具都在右手挂点下建模，独立于小臂旋转，可保持重力方向。
    m.bone=11;
    if(kind==='elder'||kind==='guard'){
      m.set(leather,7);rod([0,-.56,0],[0,.78,0],.021);
      m.set(gold,8);rod([0,.635,0],[0,.754,0],.052,.036);
      if(kind==='elder'){ring(0,.843,-.016,.136,.036,gold);m.set(sky,3);ball(0,.843,0,.072,.093,.072)}
      else{m.set(steel,8);rod([0,.718,0],[0,.851,0],.034,.085);rod([0,.85,0],[0,1.11,0],.085,0)}
    }
    if(kind==='smith'||kind==='mechanic'){
      m.set(wood,7);rod([0,-.115,0],[0,.29,0],.024);
      m.set(steel,8);
      if(kind==='smith')m.box(0,.174,0,.144,.143,.314,.031);
      else for(const s of sides)m.tube([[0,.218,0],[0,.278,.077*s],[0,.36,.063*s]],.032,6);
    }
    if(kind==='scholar'){
      m.set(milk,7);rod([0,-.16,0],[0,.317,0],.053);
      m.set(red,7);rod([0,.074,0],[0,.118,0],.057);
    }
    if(kind==='trader'||kind==='supply'){
      m.set(ink,8);rod([0,0,0],[0,-.19,0],.014);
      m.set(amber,3);ball(0,-.24,0,.089,.1,.089);
      m.set(ochre,8);m.lathe([[.054,-.357],[.096,-.314],[.077,-.3]],8);m.lathe([[.11,-.186],[.032,-.115]],8);
    }
    if(kind==='pilot'){
      ring(.21,0,.047,.225,.031,wood);
      m.set(gold,8);for(let i=0;i<4;i++){
        m.push(M4.t(.21,0,.06),M4.rz(pi/4*i));rod([-.286,0,0],[.286,0,0],.013);m.pop();
      }
      m.set(wood,7);ball(.21,0,.07,.064);
    }
    if(kind==='fisher'){
      m.set(wood,9);rod([0,-.107,-.088],[0,1.1,1.68],.018,.006);
      m.bone=13;m.set(linen,7);rod([0,0,0],[0,-3.65,0],.004);
      m.set(red,7);ball(0,-3.61,0,.039,.079,.039);
    }
    if(kind==='gardener'){
      m.set(mint,8);m.lathe([[0,-.223],[.124,-.223],[.1,-.045],[.065,-.02]],10);
      m.tube([[0,-.04,-.088],[0,.028,-.06],[0,.024,.07],[0,-.04,.095]],.016,6);
      rod([0,-.181,.036],[0,.016,.332],.055,.026);
      rod([0,.016,.332],[0,.046,.37],.023,.063);
      m.bone=13;m.set(sky,3);
      for(let i=0;i<9;i++)ball(.034*Math.cos(i*2.7),-i*.071,.011*i,.012,.025,.012);
    }
    return m.build();
  }

  // 直接写入连续的调色板，避免为每个关节创建临时矩阵。
  function mulInto(out,k,a,i,b,j){
    for(let c=0;c<16;c+=4){
      const v=j+c,x=b[v],y=b[v+1],z=b[v+2],w=b[v+3];
      for(let r=0;r<4;r++)out[k+c+r]=a[i+r]*x+a[i+4+r]*y+a[i+8+r]*z+a[i+12+r]*w;
    }
  }
  const tmp=M4.id();
  function joint(B,id,parent,rx=0,ry=0,rz=0,dy=0,scale=1){
    const sx=Math.sin(rx),cx=Math.cos(rx),sy=Math.sin(ry),cy=Math.cos(ry),sz=Math.sin(rz),cz=Math.cos(rz);
    const J=HJ[id],x=J[0],y=J[1],z=J[2],m=tmp;
    m[0]=cy*cz+sy*sx*sz;m[1]=cx*sz;m[2]=-sy*cz+cy*sx*sz;
    m[4]=(sy*sx*cz-cy*sz)*scale;m[5]=cx*cz*scale;m[6]=(sy*sz+cy*sx*cz)*scale;
    m[8]=sy*cx;m[9]=-sx;m[10]=cy*cx;
    m[12]=x-m[0]*x-m[4]*y-m[8]*z;
    m[13]=y-m[1]*x-m[5]*y-m[9]*z+dy;
    m[14]=z-m[2]*x-m[6]*y-m[10]*z;
    if(parent<0)B.set(m,id*16);else mulInto(B,id*16,B,parent*16,m,0);
  }
  function socket(B,id,parent,x,y,z,pitch,scale=1){
    const i=parent*16,j=id*16,c=Math.cos(pitch)*scale,s=Math.sin(pitch)*scale;
    B[j]=scale;B[j+5]=c;B[j+6]=s;B[j+9]=-s;B[j+10]=c;B[j+15]=1;
    for(let r=0;r<3;r++)B[j+12+r]=B[i+r]*x+B[i+4+r]*y+B[i+8+r]*z+B[i+12+r];
  }
  function pose(n,dt){
    const t=n.clock,B=n.local,job=n.anim,breath=Math.sin(t*2.6),wave=Math.sin(t*3.7);
    const sitting=job==='sit',talk=job==='chat'||n===focus,water=job==='water'?sst(-.2,.72,Math.sin(t*1.8)):0;
    // 巡逻和散步与小骑士共用走路周期。只给有路线的居民分配步态状态。
    const q=n.walk?n.walk.animate(Math.min(dt,.12),n.motion):POSE0;
    const seatedY=(n.town?.45:.46)/outfits[n.kind][4]-.233;
    let a=q.aRx-.045,b=q.eR,pitch=0,left=q.aLx;
    if(n.kind==='guard'||n.kind==='elder'){a=-1.25;b=-.3}
    if(n.kind==='trader'||n.kind==='supply'){a=-.91;b=-.6}
    if(n.kind==='scholar'){a=-.81;b=-.77;pitch=.37}
    if(job==='forge'||job==='repair'){
      const strike=Math.sin(t*3.1);
      a=-.89+.39*strike;b=-.69+.46*strike;pitch=.38+.79*strike;
    }
    if(job==='water'){a=-.85-water*.29;b=-.53;pitch=.15+water*.59}
    if(job==='fish'){a=-1.05+breath*.057;b=-.36;pitch=.016*breath}
    if(job==='steer'){a=left=-1.28+wave*.087;b=-.22}
    if(talk)left=-.43-.69*sst(.24,.9,wave);
    if(sitting)left=a=-.85;
    joint(B,0,-1,0,0,q.roll,sitting?seatedY:q.y);
    joint(B,1,0,q.sp+water*.16,q.sy,0,.006*breath);
    joint(B,2,1,talk?.087*wave:water*.24+.042*breath,n.look-q.sy+.074*Math.sin(t*.95),.04*Math.sin(t));
    joint(B,12,2,0,0,0,0,t%4.3<.118?.12:1);
    joint(B,3,1,left,0,talk?.45:.17);
    joint(B,4,3,job==='steer'?b:q.eL);
    joint(B,5,1,a,0,n.kind==='pilot'?0:-.17);joint(B,6,5,b);
    joint(B,7,0,sitting?-half:q.lL);joint(B,8,7,sitting?1.28+breath*.2:q.kL);
    joint(B,9,0,sitting?-half:q.lR);joint(B,10,9,sitting?1.28-breath*.2:q.kR);
    socket(B,11,6,...HJ[11],pitch);
    if(job==='fish')socket(B,13,11,0,1.1,1.68,0);
    if(job==='water')socket(B,13,11,0,.046,.37,.0,water*.74+.0001);
  }
  function patrol(n,dt,stop){
    const r=n.route,p=n.lp,q=r.target?r.b:r.a,dx=q[0]-p[0],dz=q[1]-p[2],d=Math.hypot(dx,dz);
    let v=0;
    if(!stop){
      if(r.wait>0)r.wait-=dt;
      else if(d<.02){r.wait=1.75;r.target^=1}
      else{
        const dir=Math.atan2(dx,dz);
        n.yaw=lerpAng(n.yaw,dir,1-Math.exp(-7*dt));
        v=(n.job==='patrol'?1.12:.78)*sst(0,.85,Math.cos(n.yaw-dir));
        const k=Math.min(1,v*dt/d);p[0]+=dx*k;p[2]+=dz*k;
      }
    }
    n.motion.speed=v;
  }
  function update(dt){
    const c=cam.p,T=TOWN.body;
    let request=null,priority=Infinity;
    for(const n of list){
      const p=n.p,l=n.lp;
      if(n.route)patrol(n,dt,n===focus);
      if(n.town){
        for(let j=0;j<3;j++)p[j]=T[j]*l[0]+T[4+j]*l[1]+T[8+j]*l[2]+T[12+j];
      }else{p[0]=l[0];p[1]=l[1];p[2]=l[2]}
      n.clock+=dt;n.elapsed+=dt;
      const d=n.d2=(c[0]-p[0])**2+(c[1]-p[1])**2+(c[2]-p[2])**2;
      if(d>105*105)continue;
      const dx=pl.p[0]-p[0],dz=pl.p[2]-p[2];
      const attentive=(n===focus||dx*dx+dz*dz<10)&&Math.abs(pl.p[1]-p[1])<2;
      const angle=Math.atan2(dx,dz)-n.yaw-(n.town?Math.atan2(T[8],T[10]):0);
      const target=attentive?clamp(Math.atan2(Math.sin(angle),Math.cos(angle)),-.77,.77):0;
      n.look=mix(n.look||0,target,1-Math.exp(-dt*6));
      const period=d<225?0:d<1600?1/20:1/8;
      if(n.elapsed>=period){pose(n,n.elapsed);n.elapsed=0}
      // 远处可降低摆臂更新频率，但船体变换和根节点每帧都必须更新。
      const m=n.root,o=outfits[n.kind],a=Math.sin(n.yaw)*o[3],b=Math.cos(n.yaw)*o[3];
      m[0]=b;m[2]=-a;m[5]=o[4];m[8]=a;m[10]=b;m[12]=l[0];m[13]=l[1];m[14]=l[2];
      if(n.town)mulInto(tmp,0,T,0,m,0);
      for(let j=0;j<224;j+=16)mulInto(n.bones,j,n.town?tmp:m,0,n.local,j);
      const near=d<28*28,key=n.kind+(near?1:0);
      n.mesh=models.get(key);
      if(!n.mesh){
        n.mesh=models.get(n.kind+(near?0:1));
        if(d<priority){priority=d;request=n}
      }
    }
    // 首次接近新街区时分帧生成模型。相同职业复用 VAO，阴影和主画面共用骨骼。
    if(request){
      const near=request.d2<28*28;
      request.mesh=make(request.kind,near);models.set(request.kind+(near?1:0),request.mesh);
    }
  }
  function draw(prog,o){
    const P=planes(o?.uVP||U.uVP),max=prog==='skD'?44:105;
    for(const n of list){
      const p=n.p;
      if(n.mesh&&n.d2<=max*max&&sphIn(P,p[0],p[1]+.75,p[2],n.job==='fish'?3:1.45))
        skin(prog,n.bones,n.mesh,o);
    }
  }
  function separate(p){
    for(const n of list){
      if(Math.abs(p[1]-n.p[1])>1.06)continue;
      const x=p[0]-n.p[0],z=p[2]-n.p[2],d=x*x+z*z;
      if(d>=.55*.55)continue;
      if(d<1e-8)p[0]+=.55;
      else{const k=.55/Math.sqrt(d)-1;p[0]+=x*k;p[2]+=z*k}
    }
  }
  return {init,list,update,draw,separate,focus(n){focus=n},
    // 日后可单独接任务与作息。由世界时钟离散触发，避免逐帧遍历日程。
    setHour(hour){for(const n of list)if(n.schedule)n.anim=n.schedule(hour,n)||n.job}
  };
})();
