// 湖畔神庙 · 归风。所有坐标从原神庙门框派生，进度只记录已经完成的步骤。
const Shrine=(()=>{
  const gold=[.99,.76,.37], light=[.54,1,1], dark=[.15,.31,.38], milk=[.94,.91,.78];
  const rotors=[[-5,3],[-5,-3],[3,-3]], end=[3,3], dirs=[[0,-1],[1,0],[0,1],[-1,0]];
  const s={stage:0,angles:[3,3,3],ring:0,aboard:false};
  let entry,origin,x,y,z,door,raft,stone,vanes,circuit,gem,wind,lit,deck,shutter,doorY=0,depart=false;
  const mat=new Float32Array(32*16);
  const at=(a,b,c)=>[x+a,y+b,z+c];
  const station=i=>at(44+rotors[i][0],0,-46+rotors[i][1]);
  function advance(n,words){
    if(n<=s.stage)return;
    s.stage=n;Journal.save();toast(words);Snd.play('chime',{v:.33});HERO.setExpr('happy',2);
    if(n===5){entry.on=true;HERO.fire('unlock',entry)}
    if(n===6)HERO.fire('socket',{slot:0,power:'wind'});
  }
  function init(){
    entry=INTER.find(k=>k.name==='湖畔神庙');origin=entry.frame;
    const p=M4.pt(origin,[0,1.7,5.1]);x=p[0];z=p[2];y=p[1]+21;
    s.start=p;s.draft=[x,z,2.6,p[1]-.5,y+10];
    doorY=s.stage>=4?6.5:0;entry.on=s.stage>=5;
    s.key=M4.pt(origin,[0,1.7,-2.6]);s.platform=at(13,0,-46);
    // 原来的铜门与星盘整体升起，碰撞跟随同一变换
    const m=new Mesh();m.set([.36,.46,.48],8);m.box(0,1.7,.4,6.8,6.5,.8);
    m.solid=false;m.push(M4.t(0,4.9,.95),M4.rx(Math.PI/2));m.set(gold,8);
    ringSolid(m,1.7,.16);ringSolid(m,.95,.11);m.set(light,3);m.ball(0,0,0,.42);m.pop();
    shutter=new Collider([m]);door=m.build();s.inv=M4.invRigid(origin);
    const g=new Mesh();g.set(gold,8);g.lathe([[.64,0],[.54,.7],[.75,.9],[0,.95]],8);
    g.set(light,3);g.lathe([[0,1.1],[.46,1.66],[0,2.24]],6,{flat:1});gem=g.build();
  }
  // 两座空中石台、导轨、接收塔。仅在试炼激活后靠近时分配。
  function load(){
    const m=new Mesh();m.ao=()=>.97;
    for(const [cx,r] of [[0,10],[44,11]]){
      m.push(M4.t(...at(cx,0,-46)));m.set(milk,11);
      m.lathe([[0,-10],[2,-8],[3,-5],[r-2,-3],[r-1,-1],[r,-.8],[r,0],[0,0]],24,{flat:1});
      m.solid=false;m.set(gold,8);ringSolid(m,r-.42,.09);
      for(let i=0;i<12;i++){
        const a=i*TAU/12;m.push(M4.ry(a),M4.t(r-.6,0,0));
        m.set(dark,8);m.box(0,-2,0,.87,2,.74,.13);m.set(light,3);m.box(.46,-1.6,0,.08,1.2,.28);
        if(i%6!==0&&i!==9&&i!==3){
          m.set(milk,11);m.lathe([[.62,0],[.4,.45],[.29,2],[.44,2.3],[0,2.36]],7);
          m.set(gold,8);m.ball(0,2.55,0,.18,.38,.18,6,4);
        }m.pop();
      }m.pop();m.solid=true;
    }
    m.solid=false;m.set(dark,8);
    for(const sign of [-1,1])m.box(x+21.5,y-1.65,z-46+sign*1.6,25,.24,.32);
    // 金色的顺风环，宝石标出前进方向
    for(let i=0;i<2;i++){
      m.push(M4.t(...at(0,11-i*2.5,-16-i*15)),M4.rx(Math.PI/2));
      m.set(gold,8);ringSolid(m,6.3,.25);m.set(light,3);ringSolid(m,5.95,.085);
      for(let j=0;j<8;j++){m.push(M4.ry(j*TAU/8));m.set(milk,11);m.box(6.3,-.45,0,.94,.9,.8,.15);
        m.set(gold,3);m.ball(6.3,.5,0,.22,.3,.22,6,4);m.pop()}
      m.pop();
    }
    m.push(M4.t(...at(44,0,-46)));
    for(const [a,b] of [...rotors,end]){
      m.push(M4.t(a,.08,b));m.set(dark,8);m.lathe([[1.36,-.1],[1.36,.08],[1.15,.16],[0,.16]],18);
      m.set(gold,8);ringSolid(m,1.26,.09);m.pop();
    }
    m.push(M4.t(...[end[0],.2,end[1]]));m.set(milk,11);m.lathe([[1,0],[.63,.5],[.4,1.9],[.7,2.12],[0,2.2]],8);
    m.set(gold,8);m.push(M4.t(0,3.45,0),M4.rx(Math.PI/2));ringSolid(m,1.2,.11);m.pop();m.pop();
    m.pop();stone=m.build(32);s.col=new Collider([m]);
    const f=new Mesh();f.set(milk,11);f.box(0,-1,0,6,1,7,.14);
    f.solid=false;f.set(gold,8);ringSolid(f,2.3,.12);f.set(light,3);ringSolid(f,1.9,.09);
    for(const a of [-1,1]){f.set(dark,8);f.box(0,-1.14,a*3.4,6.4,1.32,.43,.15);
      f.set(light,3);f.box(0,-.77,a*3.64,5.6,.23,.1)}
    raft=f.build();deck=new Collider([f]);
    const w=new Mesh();w.push(M4.t(x,0,z));
    for(const r of [1.5,2.9]){
      w.ao=q=>sst(s.start[1],s.start[1]+2,q[1])*sst(y+11,y+6,q[1]);
      w.lathe(Array.from({length:10},(_,i)=>[r*(1+i*.04),mix(s.start[1],y+11,i/9)]),18);
    }wind=w.build();
    const a=new Mesh();a.set(gold,3);a.box(0,.24,-.08,.34,.1,1.82);
    a.poly([[-.83,.35,-.52],[.83,.35,-.52],[0,.35,-1.74]]);
    a.set(dark,8);a.lathe([[.39,.29],[.3,.6],[0,.61]],8);a.set(light,3);a.ball(0,.78,0,.21);vanes=a.build();
    const b=new Mesh();b.set(light,3);ringSolid(b,5.7,.17);lit=b.build();rewire();
  }
  function unload(){
    for(const g of [stone,raft,wind,vanes,circuit,lit])g.free();
    stone=raft=wind=vanes=circuit=lit=s.col=deck=null;
  }
  function rewire(){
    const m=new Mesh();m.push(M4.t(...at(44,.02,-46)));
    let live=s.stage>=3;
    const line=(a,b,on)=>{
      m.set(on?light:dark,on?3:8);m.limb([a[0],.05,a[1]],[b[0],.05,b[1]],.105,.105,6,false);
    };
    line([-9,3],rotors[0],live);s.connected=0;
    rotors.forEach(([a,b],i)=>{
      const d=dirs[s.angles[i]],to=rotors[i+1]||end;
      live=live&&a+d[0]*(i===1?8:6)===to[0]&&b+d[1]*(i===1?8:6)===to[1];
      if(live)s.connected++;line([a,b],to,live);
    });
    if(live){m.set(light,3);m.ball(end[0],3.65,end[1],.75,1,.75)}
    circuit?.free();circuit=m.build();
    if(live)advance(4,'光回到了湖畔，去门内取风之钥石');
  }
  function update(dt){
    const p=pl.p,dist=Math.hypot(p[0]-x,p[2]-z);
    doorY=Math.min(s.stage>=4?6.5:0,doorY+dt*4);
    if(s.stage&&dist<155&&!stone)load();
    if(dist>190&&stone)unload();
    if(!stone)return;
    const u=S.time%14,old=s.platform[0];
    s.platform[0]=x+13+17*(sst(2,7,u)-sst(9,14,u));
    if(S.mode!=='play')return;
    const dx=p[0]-s.platform[0],dz=p[2]-s.platform[2];
    s.aboard=pl.ground&&Math.abs(p[0]-old)<3.02&&Math.abs(dz)<3.42&&Math.abs(p[1]-y)<.18;
    if(s.aboard)p[0]+=s.platform[0]-old;
    if(s.stage===1){
      if(Math.hypot(p[0]-x,p[2]-z)<4&&p[1]>y+7&&!s.ring){s.ring=1;toast('向前离开风柱，按住跳滑翔穿过双环')}
      if(s.ring&&pl.ground)s.ring=0;
      if(s.ring&&pl.glide){
        const i=s.ring-1;
        if(Math.abs(p[2]-z+16+i*15)<.85&&Math.hypot(p[0]-x,p[1]+.6-y-11+i*2.5)<5.96){
          if(i===0){s.ring=2;Snd.play('chime',{v:.25})}
          else advance(2,'双环亮了，搭上左岸的圆纹渡台');
        }
      }
    }
    if(s.stage===2){
      if(!s.aboard)depart=false;
      else if(s.platform[0]-x<15)depart=true;
      if(depart&&s.platform[0]-x>29.8){advance(3,'顺着蓝光，把三枚金箭指向下一座圆盘');rewire()}
    }
  }
  function push(p,r){
    let up=-2;
    if(Math.abs(p[0]-x)<12&&Math.abs(p[2]-z)<12){
      const q=M4.pt(s.inv,p);q[1]-=doorY;up=shutter.push(q,r);
      if(up>-2){q[1]+=doorY;const v=M4.pt(origin,q);for(let i=0;i<3;i++)p[i]=v[i]}
    }
    if(stone&&Math.abs(p[2]-z+46)<13){
      up=Math.max(up,s.col.push(p,r));
      const q=sub(p,s.platform),u=deck.push(q,r);
      if(u>-2){up=Math.max(up,u);for(let i=0;i<3;i++)p[i]=q[i]+s.platform[i]}
    }return up;
  }
  function draw(prog,P,o){
    const sk=prog.replace('st','sk');
    function place(g,b){mat.set(b);skin(sk,mat,g,o)}
    if(sphIn(P,...entry.p,16)){
      place(door,M4.mul(origin,M4.t(0,doorY,0)));
      if(s.stage<5)place(gem,M4.t(...s.key));
    }
    if(s.stage>=6&&sphIn(P,TOWN.body[12],TOWN.body[13],TOWN.body[14],23))
      place(gem,M4.mul(TOWN.body,M4.t(6.6,-8.84,-6)));
    if(!stone||!sphIn(P,x+20,y,z-30,59))return;
    use(prog,o);drawParts(stone,P);drawParts(circuit,P);
    place(raft,M4.t(...s.platform));
    for(let i=0;i<3;i++)place(vanes,M4.mul(M4.t(...station(i)),M4.ry(-s.angles[i]*Math.PI/2)));
    for(let i=0;i<2;i++)if(s.stage>=2||s.ring>i+1)
      place(lit,M4.mul(M4.t(...at(0,11-i*2.5,-16-i*15)),M4.rx(Math.PI/2)));
  }
  function action(){
    if(s.stage===4&&len(sub(pl.p,s.key))<2.5&&doorY>4)return {label:'取钥石',p:s.key,run:()=>advance(5,'风之钥石入袋，带去行城动力舱')};
    if(s.stage===3)for(let i=0;i<3;i++){
      const p=station(i);
      if(len(sub(pl.p,p))<2.65)return {label:'转动',p,run:()=>{
        s.angles[i]=(s.angles[i]+1)%4;rewire();Journal.save();
        if(s.stage===3)toast('能量接通 '+s.connected+' / 3　·　金箭指向下一座圆盘');
      }};
    }
    if(s.stage===5){
      const p=M4.pt(TOWN.body,CABIN.use);
      if(len(sub(pl.p,p))<3.1)return {p,label:'嵌入',run:()=>advance(6,'行城已获得风力，甲板起飞时更省能量')};
    }
  }
  function launch(){
    if(!s.stage)advance(1,'风柱升起了！升到环心高度再向前滑翔');
    s.ring=0;cam.yaw=pl.yaw=Math.PI;cam.pitch=.04;pl.v.fill(0);
    pl.p=[...s.start];pl.ground=false;pl.v[1]=10;
  }
  function target(){
    if(s.stage===1&&s.ring)return at(0,11-(s.ring-1)*2.5,-16-(s.ring-1)*15);
    if(s.stage===2)return s.platform;
    if(s.stage===3)return station(s.connected);
    if(s.stage===4)return s.key;
    if(s.stage===5)return M4.pt(TOWN.body,CABIN.use);
    return entry.p;
  }
  return {s,init,update,push,draw,action,launch,target,
    draft:()=>stone&&s.stage<4?s.draft:null,fx(){if(wind&&s.stage<4)drawParts(wind,null)}};
})();
