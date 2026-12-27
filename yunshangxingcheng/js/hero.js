// 主角：米白头盔、黑脸黄眼、橙披风的小骑士。面朝 +z，身高约 1.36
// ---- 给后续系统的接口 ----
// HERO.setExpr('normal'|'surprise'|'happy'|'confused'|'battle', 秒数)  表情，秒数到了自动恢复
// HERO.act('interact', cb)      伸手互动，手伸到位时调用 cb
// HERO.attach('handR'|'handL'|'back', mesh)  挂武器/道具，mesh 为 Mesh.build() 的结果，剑尖朝 +y
// HERO.socket(name)             取挂点的世界矩阵
// HERO.armed = true             切换持剑站姿（战斗系统以后接）
// HERO.on('step'|'land'|'act', fn)
const HJ=[[0,.33,0],[0,.36,0],[0,.68,0],[.150,.605,0],[.205,.485,.005],[-.150,.605,0],[-.205,.485,.005],[.078,.31,0],[.082,.185,.005],[-.078,.31,0],[-.082,.185,.005],[-.222,.395,.02],
  [0,.92,.17],[0,.92,.17],[0,.92,.17],[0,.92,.17],[.23,1.36,.05],[.23,1.36,.05],[.245,1.0,-.07],[-.245,1.0,-.07],[0,.575,.17],[.222,.395,.02]];
const HP=[-1,0,1,1,3,1,5,0,7,0,9,6,2,2,2,2,2,2,2,2,1,4],HN_B=22;
const crv=(P,n)=>{const o=[];for(let i=0;i<=n;i++){const t=i/n*(P.length-1),k=Math.min(P.length-2,t|0),f=t-k;const a=P[Math.max(0,k-1)],b=P[k],c=P[k+1],d=P[Math.min(P.length-1,k+2)];
  o.push(b.map((_,j)=>.5*((2*b[j])+(-a[j]+c[j])*f+(2*a[j]-5*b[j]+4*c[j]-d[j])*f*f+(-a[j]+3*b[j]-3*c[j]+d[j])*f*f*f)))}return o};
function buildHero(){
  const m=new Mesh();m.solid=false;
  const W=[.835,.800,.740],W2=[.73,.66,.58],GO=[.93,.76,.50],OR=[.95,.43,.22],DK=[.235,.215,.255],BRN=[.52,.34,.23],CU=[.70,.45,.28],YE=[1.,.80,.10];
  const B=(a,b=0,w=null)=>{m.bone=a;m.bone2=b;m.w=w};
  // ---------- 头盔：从脸洞边缘一圈圈包到后脑 ----------
  B(2);const CY=.945,n=17;
  const rim=crv([[0,.076],[.052,.112],[.118,.142],[.184,.098],[.220,-.012],[.202,-.120],[.126,-.182],[0,-.198]],n);
  const sil=crv([[0,.408],[.098,.338],[.194,.228],[.262,.090],[.292,-.040],[.264,-.160],[.172,-.236],[0,-.262]],n);
  const loop=P=>[...P,...P.slice(1,-1).reverse().map(p=>[-p[0],p[1]])];const RI=loop(rim),SI=loop(sil),N=RI.length;
  const pk=y=>sst(.18,.435,y);const rings=[];const zr=y=>.232-.055*sst(.08,-.2,y),zs=y=>-.015-.075*pk(y);
  for(let k=0;k<=6;k++){const s=k/6*Math.PI/2;rings.push(RI.map((r,i)=>{const q=SI[i],a=Math.sin(s);return[mix(r[0],q[0],a),CY+mix(r[1],q[1],a),zs(q[1])+(zr(r[1])-zs(q[1]))*Math.pow(Math.cos(s),.86)]}))}
  for(let k=1;k<=6;k++){const s=k/6*Math.PI/2;rings.push(SI.map(q=>{const c=Math.pow(Math.max(0,Math.cos(s)),.80);return[q[0]*c,CY+mix(.02,q[1],c),zs(q[1])*c-.262*Math.sin(s)]}))}
  const shell=(R,col,mat,flat)=>{m.set(col,mat);const g=(k,i)=>R[clamp(k,0,R.length-1)][((i%N)+N)%N];
    const sm=(k,i)=>{let a=cross(sub(g(k,i+1),g(k,i-1)),sub(g(k+1,i),g(k-1,i)));return norm(a)};
    for(let k=0;k<R.length-1;k++)for(let i=0;i<N;i++){const q=[[k,i],[k,i+1],[k+1,i+1],[k+1,i]],p=q.map(a=>g(...a));let f=cross(sub(p[2],p[0]),sub(p[3],p[1]));f=len(f)>1e-9?norm(f):[0,0,-1];const c=[0,CY,-.02],sg=dot(f,sub(p[0],c))<0?-1:1;f=mulS(f,sg);
      const id=q.map((a,j)=>{let s=sm(...a);if(dot(s,f)<0)s=mulS(s,-1);return m.v(p[j],norm(mix3(s,f,flat)),p[j][0]*2,p[j][1]*2)});m.tri(id[0],id[1],id[2]);m.tri(id[0],id[2],id[3])}};
  shell(rings,W,7,.42);
  // 边沿厚度与洞内
  const lip=[rings[0],RI.map(r=>[r[0]*.955,CY+r[1]*.955-.002,zr(r[1])+.006]),RI.map(r=>[r[0]*.90,CY+r[1]*.90,zr(r[1])-.035])];
  m.set(W2,7);for(let k=0;k<2;k++)for(let i=0;i<N;i++){const j=(i+1)%N;m.poly([lip[k][j],lip[k][i],lip[k+1][i],lip[k+1][j]])}
  m.set([.085,.062,.066],12);{const o=lip[2],c=m.v([0,CY-.03,.196],[0,0,1]);const id=o.map(p=>m.v(p,norm([p[0]*2.2,(p[1]-CY)*2.2,.8])));for(let i=0;i<N;i++)m.tri(c,id[i],id[(i+1)%N])}
  // 额前的金色四角星
  const star=(P,c,col)=>{m.set(col,8);for(let i=0;i<P.length;i++)m.poly([c,P[i],P[(i+1)%P.length]].reverse())};
  star([[0,1.232,.146],[.022,1.140,.216],[.070,1.128,.212],[.142,1.092,.176],[.072,1.100,.222],[.024,1.098,.242],[0,1.010,.252],[-.024,1.098,.242],[-.072,1.100,.222],[-.142,1.092,.176],[-.070,1.128,.212],[-.022,1.140,.216]],[0,1.118,.262],GO);
  // 耳朵：外白内橙，前面一片金色护片
  for(const s of[1,-1]){B(s>0?18:19);const A=[s*.205,1.150,-.045],Bt=[s*.282,.985,-.030],C=[s*.200,1.030,-.165],T=[s*.352,1.225,-.175],M=[s*.318,1.090,-.080];const q=(p,c)=>{m.set(c,7);m.poly(s>0?p:p.reverse())};
    q([A,M,T].reverse(),W);q([A,Bt,M].reverse(),W);q([Bt,T,M].reverse(),GO);q([C,A,T].reverse(),GO);q([Bt,C,T].reverse(),OR);m.set(OR,7);const u=mix3(Bt,C,.12),v=mix3(Bt,T,.12);
    B(2);m.set(GO,8);m.push(M4.t(s*.280,.930,.040),M4.rz(-s*.12),M4.ry(s*.25));const fin=[[0,.095],[.050,.040],[.048,-.030],[.004,-.074],[-.040,-.030],[-.030,.045]];for(let i=0;i<6;i++){const a=fin[i],b=fin[(i+1)%6];m.poly([[s*.040,0,0],[s*.016,a[1],a[0]],[s*.016,b[1],b[0]]]);m.poly([[s*.016,a[1],a[0]],[-s*.02,a[1]*1.05,a[0]*1.05],[-s*.02,b[1]*1.05,b[0]*1.05],[s*.016,b[1],b[0]]])}m.pop()}
  // ---------- 眼睛：每种表情一套，靠骨骼缩放切换 ----------
  const EZ=.2045,EY=CY-.022;m.set(YE,3);
  const flatOval=(x,y,rx,ry,z)=>{const c=m.v([x,y,z+.007],[0,0,1]),k=[];for(let i=0;i<18;i++){const a=i/18*TAU;k.push(m.v([x+Math.cos(a)*rx,y+Math.sin(a)*ry,z-.003],[0,0,1]))}for(let i=0;i<18;i++)m.tri(c,k[i],k[(i+1)%18])};
  B(12);for(const s of[-1,1])flatOval(s*.090,EY,.031,.060,EZ-.004);
  B(13);for(const s of[-1,1])m.tube(crv([[s*.090-.042,EY-.026,EZ],[s*.090,EY+.030,EZ+.004],[s*.090+.042,EY-.026,EZ]],8),.0095,6);
  B(14);for(const s of[-1,1])m.tube([[s*.090+s*.034,EY+.032,EZ],[s*.090-s*.034,EY,EZ+.003],[s*.090+s*.034,EY-.032,EZ]],.0095,6);
  B(15);for(const s of[-1,1]){const p=[[s*.046,EY-.004],[s*.140,EY+.046],[s*.138,EY-.006],[s*.106,EY-.040],[s*.066,EY-.034]].map(q=>[q[0],q[1],EZ]);m.poly(s>0?p:p.reverse())}
  m.set([1,.66,.16],3);B(16);for(const x of[.21,.265]){m.limb([x,1.385,.05],[x+.018,1.475,.05],.010,.018,7);m.ball(x-.005,1.345,.05,.014)}
  B(17);m.tube(crv([[.20,1.435,.05],[.235,1.478,.05],[.275,1.440,.05],[.243,1.402,.05],[.238,1.372,.05]],12),.011,6);m.ball(.236,1.338,.05,.014);
  // ---------- 身体 ----------
  B(1);m.set(W,7);m.lathe([[.186,.37],[.178,.43],[.166,.50],[.160,.58],[.128,.645],[.08,.67]],20,{sz:.84});m.set(W2,7);
  // 前襟开口露出里面的深色衣服
  m.set(DK,7);m.poly([[-.020,.445,.158],[.020,.445,.158],[.052,.30,.180],[-.052,.30,.180]]);
  for(const s of[1,-1]){B(0,s>0?7:9,p=>sst(.42,.30,p[1])*.55*sst(-.02,.10,p[0]*s));m.set(W,7);const a0=s>0?-Math.PI/2:Math.PI/2+.17,a1=s>0?Math.PI/2-.17:Math.PI*1.5;m.lathe([[.214,.268],[.206,.31],[.186,.375]],12,{sz:.88,a0,a1});m.set(GO,7);m.lathe([[.216,.262],[.220,.270],[.214,.286]],12,{sz:.88,a0,a1});m.set(W2,7);m.lathe([[.206,.270],[.12,.40]],12,{sz:.86,a0,a1})}
  B(0);m.set(DK,7);m.ball(0,.315,0,.128,.075,.105,14,8);
  B(1);m.set(BRN,7);m.lathe([[.180,.398],[.188,.404],[.186,.436],[.176,.442]],20,{sz:.86});m.push(M4.rz(.20));m.lathe([[.186,.375],[.196,.380],[.194,.400],[.184,.405]].map(q=>q),20,{sz:.88});m.pop();
  m.set(GO,8);m.push(M4.t(0,.392,.162));for(const[x,y,w,h]of[[0,0,.074,.013],[0,.045,.074,.013],[-.031,0,.013,.058],[.031,0,.013,.058]])m.box(x,y,0,w,h,.018,.004);m.pop();
  for(const s of[1,-1]){m.set(CU,7);m.push(M4.t(s*.168,.352,.070),M4.ry(s*1.1));m.box(0,0,0,.075,.078,.046,.014);m.set(BRN,7);m.box(0,.046,.004,.080,.036,.050,.012);m.set(GO,8);m.ball(0,.052,.032,.008);m.pop()}
  m.set(BRN,7);for(const s of[1,-1])m.tube([[s*.088,.650,.085],[s*.075,.585,.142],[s*.118,.50,.140],[s*.160,.43,.085]],.012,5);
  // 围巾
  m.set(OR,7);const sc=(y,r,h,t)=>{m.push(M4.t(0,y,.004),M4.rx(t),M4.rz(t*.6));m.lathe([[r-.045,-h],[r,-h*.65],[r+.018,0],[r,h*.6],[r-.06,h]],22,{sz:.92});m.pop()};sc(.640,.186,.040,.10);sc(.672,.170,.036,-.06);
  m.tube(crv([[-.150,.668,.085],[-.070,.648,.160],[.020,.638,.178],[.105,.648,.152],[.160,.672,.075]],12),t=>.030+.012*Math.sin(t*Math.PI),7);
  // 胸口水晶
  B(20);m.set(GO,8);m.push(M4.t(0,.538,.182));for(let i=0;i<4;i++){const P=[[.046,0],[0,.052],[-.046,0],[0,-.052]],a=P[i],b=P[(i+1)%4];m.limb([a[0],a[1],0],[b[0],b[1],0],.0085,.0085,6)}
  m.set([.36,.88,1.],3);{const P=[[.038,0],[0,.044],[-.038,0],[0,-.044]];for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4];m.set(i%2?[.36,.86,1.]:[.62,.97,1.],3);m.poly([[0,0,.022],[a[0],a[1],.002],[b[0],b[1],.002]])}}m.pop();
  // 手臂：短袖、深色护臂、大手套
  for(const s of[1,-1]){const u=s>0?3:5,S=[s*.150,.605,0],E=[s*.205,.485,.005],Hn=[s*.222,.395,.020];B(u);m.set(W,7);m.limb([s*.128,.618,0],mix3(S,E,.72),.062,.076,12);m.set(GO,7);const c=mix3(S,E,.86);m.limb(mix3(S,E,.78),c,.078,.078,12,false);
    B(u,u+1,p=>sst(.53,.45,p[1])*.9);m.set(DK,7);m.limb(mix3(S,E,.6),E,.050,.050,10);B(u+1);m.limb(E,mix3(E,Hn,.6),.050,.058,10);m.set(CU,7);m.limb(mix3(E,Hn,.30),mix3(E,Hn,.52),.064,.066,12,false);m.set(DK,7);m.ball(Hn[0],Hn[1],Hn[2],.060,.064,.066,12,9);m.limb([Hn[0]-s*.030,Hn[1]+.010,Hn[2]+.045],[Hn[0]-s*.038,Hn[1]-.028,Hn[2]+.062],.019,.018,7);for(let i=0;i<3;i++)m.limb([Hn[0]+s*.028-s*i*.024,Hn[1]-.030,Hn[2]+.046],[Hn[0]+s*.022-s*i*.022,Hn[1]-.058,Hn[2]+.022],.018,.016,6)}
  // 腿与大靴子
  for(const s of[1,-1]){const u=s>0?7:9,x=s*.078,k=s*.082;B(u,u+1,p=>sst(.22,.16,p[1])*.9);m.set(DK,7);m.limb([x,.31,0],[k,.185,.005],.076,.070,12);B(u+1);m.limb([k,.185,.005],[k,.085,0],.070,.074,12);m.set(CU,7);m.push(M4.t(k,.160,.002));m.lathe([[.070,-.024],[.088,-.018],[.090,.012],[.084,.022],[.068,.026]],14);m.pop();
    m.set(DK,7);m.limb([k,.13,0],[k,.066,-.002],.078,.076,12);m.ball(k,.055,.040,.080,.056,.122,16,9);m.set([.14,.12,.14],2);m.push(M4.t(k,0,.034));m.lathe([[0,-.002],[.078,-.002],[.083,.020],[.07,.026]],16,{sz:1.52});m.pop()}
  return m}

const POSE0={y:0,pitch:0,roll:0,sp:0,sy:0,sr:0,hp:0,hy:0,hr:0,aLx:0,aLz:.22,eL:-.30,aRx:0,aRz:.22,eR:-.30,lL:0,kL:0,lR:0,kR:0,lz:.05,wing:0,ear:0};
const EXPR=['normal','surprise','happy','confused','battle'];
const CW=13,CR=9;
class Hero{
  constructor(){this.pose={...POSE0};this.bones=new Float32Array(32*16);this.phase=0;this.t=0;this.land=0;this.expr='normal';this.exprT=0;this.eye=[1,0,0,0,0,0];this.blink=2;this.action=null;this.armed=false;this.slots={};this.ev={};this.turn=0;
    // 披风布料
    this.cp=[];for(let r=0;r<CR;r++)for(let c=0;c<CW;c++){const L=this.rest(c,r);this.cp.push({L,p:[...L],o:[...L]})}this.cInit=false}
  on(n,f){(this.ev[n]||(this.ev[n]=[])).push(f)}
  fire(n,d,e){for(const f of this.ev[n]||[])f(d,e)}
  setExpr(e,sec=0){this.expr=EXPR.includes(e)?e:'normal';this.exprT=sec}
  act(n,cb){if(this.action)return false;this.action={n,t:0,cb,fired:false};return true}
  attach(slot,mesh){this.slots[slot]=mesh}
  socket(n){const i={handR:11,handL:21,back:1,head:2}[n];return this.W[i]}
  rest(c,r){const u=c/(CW-1)*2-1,t=r/(CR-1),a=u*mix(2.05,1.62,t),R=mix(.172,.400,Math.pow(t,.85));return[Math.sin(a)*R,mix(.655,.155,t)+.02*Math.cos(u*3)*t,-Math.cos(a)*R*.92]}
  glideT(c,r){const u=c/(CW-1)*2-1,t=r/(CR-1),s=Math.sign(u)||1,a=Math.abs(u);const w=Math.sin(this.t*6.5+t*4+a*3)*.022*t+Math.sin(this.t*2.3+a*2)*.02*a;
    return[s*(.05+a*.13+t*(.10+a*.86)),.665+t*(a*.50-.46)-t*t*a*.10+w,-.125-t*(.30-.12*a)-.07*Math.sin(a*Math.PI)*t]}
  // st: {ground,speed,vy,flying,gliding,bank,turn}
  animate(dt,st){this.t+=dt;const t=this.t,q={...POSE0},S=Math.sin,C=Math.cos;this.turn=mix(this.turn,clamp(st.turn||0,-6,6),1-Math.exp(-dt*9));const tr=this.turn;
    if(st.ground){const sp=st.speed,run=sst(3.0,6.6,sp),mv=sst(.12,1.0,sp);const f0=this.phase;this.phase+=dt*mix(2.9,1.95,run)*sp;const f=this.phase,a=mix(.60,1.12,run)*mv;{const c=.95,n=Math.floor((f-c)/Math.PI);if(mv>.3&&n!=Math.floor((f0-c)/Math.PI))this.fire('step',run,n%2==0?1:-1)} // 脚真正触地的相位（实测）
      q.lL=-S(f)*a-.10*run*mv;q.lR=S(f)*a-.10*run*mv;q.kL=(mix(.20,.45,run)+Math.max(0,C(f))*mix(.7,1.45,run))*mv;q.kR=(mix(.20,.45,run)+Math.max(0,-C(f))*mix(.7,1.45,run))*mv;
      q.aLx=S(f)*a*.95+.25*run*mv;q.aRx=-S(f)*a*.95+.25*run*mv;q.eL=mix(-.30,-1.25,run*mv);q.eR=q.eL;q.sp=mix(.04,.36,run)*mv;q.sy=S(f)*.20*mv;q.hp=-q.sp*.78;q.hr=S(f)*.045*mv;q.y=(Math.abs(C(f))*.085-.035)*mv*mix(.45,1,run);q.aLz=mix(.24,.38,mv);q.aRz=q.aLz;
      // 转向：身体往里倒，头先看过去；原地转身时小碎步
      q.roll=clamp(tr*.065,-.34,.34)*mv;q.hy=clamp(tr*.10,-.5,.5);const st0=clamp(Math.abs(tr)*.25,0,1)*(1-mv);q.lL+=S(t*17)*.4*st0;q.lR-=S(t*17)*.4*st0;q.kL+=Math.max(0,S(t*17))*.7*st0;q.kR+=Math.max(0,-S(t*17))*.7*st0;
      const id=1-mv,br=S(t*2.1);q.y+=br*.006*id;q.aLz+=br*.03*id;q.aRz+=br*.03*id;q.hy+=id*S(t*.41)*.45*sst(.25,.85,Math.abs(S(t*.19)));q.hr+=id*S(t*.31)*.05;q.ear=id*.12*Math.max(0,S(t*.9))**8;
      if(this.armed&&!run){q.aRx=mix(q.aRx,-.45,.8);q.eR=-.7;q.aRz=.35;q.sy+=.22*id;q.lL-=.22*id;q.lR+=.20*id}
      this.land=Math.max(0,this.land-dt*3.6);const l=S(Math.min(1,this.land)*Math.PI);q.y-=l*.085;q.lL-=l*.7;q.lR-=l*.7;q.kL+=l*1.35;q.kR+=l*1.35;q.sp+=l*.28;q.aLz+=l*.6;q.aRz+=l*.6;q.ear-=l*.3}
    else if(st.flying){const w=S(t*9)*.06;q.pitch=clamp(1.10-st.vy*.030,.35,1.55);q.hp=-.72;q.aLx=.35;q.aRx=.35;q.aLz=1.15;q.aRz=1.15;q.eL=q.eR=-.15;q.lL=.20+w;q.lR=.10-w;q.kL=.40-w*2;q.kR=.25+w*2;q.wing=1;q.roll=st.bank;q.ear=-.35;q.hy=clamp(tr*.08,-.35,.35)}
    else if(st.gliding){q.pitch=.42+S(t*1.7)*.05;q.hp=-.34;q.aLx=-.10;q.aRx=-.10;q.aLz=1.55+S(t*2.3)*.06;q.aRz=1.55-S(t*2.3)*.06;q.eL=q.eR=-.10;q.lL=.10+S(t*2.1)*.16;q.lR=.22-S(t*2.1)*.16;q.kL=.55;q.kR=.70;q.wing=1;q.roll=st.bank;q.ear=-.18;q.hy=clamp(tr*.09,-.4,.4)}
    else{const u=sst(-4,6,st.vy);q.lL=mix(-.30,-1.15,u);q.lR=mix(.20,.45,u);q.kL=mix(.75,1.55,u);q.kR=mix(.45,1.0,u);q.aLz=mix(1.35,.45,u);q.aRz=mix(1.35,.65,u);q.aLx=mix(-.2,-2.2,u);q.aRx=mix(-.2,.7,u);q.eL=mix(-.4,-1.0,u);q.eR=-.7;q.sp=.12;q.hp=mix(.18,-.22,u);q.roll=st.bank*.4;q.ear=mix(.45,-.2,u)}
    // 互动动作
    const A=this.action;if(A){A.t+=dt;const k=sst(0,.28,A.t)*sst(1.15,.80,A.t);q.aRx=mix(q.aRx,-1.55,k);q.aRz=mix(q.aRz,.02,k);q.eR=mix(q.eR,-.12,k);q.sp+=.14*k;q.sy+=.30*k;q.lL-=.25*k;q.hp+=.05*k;if(A.t>.42&&!A.fired){A.fired=true;A.cb&&A.cb();this.fire('act',A.n)}if(A.t>1.15)this.action=null}
    const g=1-Math.exp(-dt*(st.ground?17:9)),P=this.pose;for(const n in q)P[n]+=(q[n]-P[n])*(n=='wing'?1-Math.exp(-dt*(q.wing?7:5)):n=='ear'?1-Math.exp(-dt*12):g);
    // 表情
    if(this.exprT>0&&(this.exprT-=dt)<=0)this.expr='normal';this.blink-=dt;if(this.blink<-.13)this.blink=2+Math.random()*3.5;const bl=this.blink<0?.10:1;const e=this.expr;const tg=[e=='normal'||e=='surprise'?1:0,e=='happy'?1:0,e=='confused'?1:0,e=='battle'?1:0,e=='surprise'?1:0,e=='confused'?1:0];const ek=1-Math.exp(-dt*26);for(let i=0;i<6;i++)this.eye[i]+=(tg[i]-this.eye[i])*ek;this.eb=mix(this.eb??1,bl,1-Math.exp(-dt*45));this.big=e=='surprise'?1.16:1;return P}
  solve(root){const P=this.pose,J=HJ,W=[],E=this.eye,t=this.t;const sc=(k,y=1)=>M4.s(Math.max(k,.0001),Math.max(k*y,.0001),Math.max(k,.0001));const pop=k=>k*(1+.25*Math.sin(Math.min(k,1)*Math.PI));
    const loc=[M4.chain(M4.t(0,P.y,0),M4.rz(-P.roll*(P.wing<.5?1:0))),M4.chain(M4.rx(P.sp),M4.ry(P.sy),M4.rz(P.sr)),M4.chain(M4.ry(P.hy-P.sy),M4.rx(P.hp),M4.rz(P.hr)),M4.mul(M4.rx(P.aLx),M4.rz(P.aLz)),M4.rx(P.eL),M4.mul(M4.rx(P.aRx),M4.rz(-P.aRz)),M4.rx(P.eR),M4.mul(M4.rx(P.lL),M4.rz(P.lz)),M4.rx(P.kL),M4.mul(M4.rx(P.lR),M4.rz(-P.lz)),M4.rx(P.kR),M4.id(),
      sc(E[0]*this.big,this.eb),sc(E[1]),sc(E[2]),sc(E[3]),M4.mul(sc(pop(E[4])),M4.rz(Math.sin(t*9)*.08)),M4.mul(sc(pop(E[5])),M4.rz(Math.sin(t*4)*.12)),M4.chain(M4.rz(P.ear*.8),M4.rx(P.ear)),M4.chain(M4.rz(-P.ear*.8),M4.rx(P.ear)),M4.id(),M4.id()];
    const wr=P.wing>=.5?P.roll:0;const R0=M4.chain(root,M4.t(0,.55,0),M4.rz(-wr),M4.rx(P.pitch),M4.t(0,-.55,0));this.R0=R0;
    for(let i=0;i<HN_B;i++){const p=HP[i],o=p<0?J[i]:sub(J[i],J[p]);W[i]=M4.chain(p<0?R0:W[p],M4.t(o[0],o[1],o[2]),loc[i]);this.bones.set(M4.mul(W[i],M4.t(-J[i][0],-J[i][1],-J[i][2])),i*16)}
    this.W=W;return W}
  // 披风：绳结网格；滑翔时张成两片翼
  cape(dt,vel,floor){const T=M4.mul(this.W[1],M4.t(-HJ[1][0],-HJ[1][1],-HJ[1][2])),C=this.cp,w=sst(.12,.95,this.pose.wing);const inv=M4.invRigid(T);const a0=M4.pt(T,[0,.6,0]);
    if(!this.cInit||len(sub(a0,this.cLast))>3){for(const c of C){c.p=M4.pt(T,c.L);c.o=[...c.p]}this.cInit=true}this.cLast=a0;
    const n=2,h=Math.min(dt,.033)/n,t=this.t;const gu=.6+.4*Math.sin(t*.7);
    if(!this.cl){this.cl=[];const add2=(a,b,k)=>this.cl.push([a,b,len(sub(C[a].L,C[b].L)),k]);for(let r=0;r<CR;r++)for(let c=0;c<CW;c++){const i=r*CW+c;if(r<CR-1)add2(i,i+CW,1);if(c<CW-1)add2(i,i+1,.8);if(r<CR-2)add2(i,i+CW*2,.25);if(r<CR-1&&c<CW-1){add2(i,i+CW+1,.4);add2(i+1,i+CW,.4)}}}
    for(let s=0;s<n;s++){
      for(let r=0;r<CR;r++)for(let c=0;c<CW;c++){const q=C[r*CW+c];if(!r){q.p=M4.pt(T,q.L);q.o=[...q.p];continue}
        const fl=Math.sin(t*7.5+r*.9+c*.55)*1.3+Math.sin(t*3.1+c*1.1)*.8,k=r/(CR-1);const ax=1.4*gu-vel[0]*1.15+fl*.7*k,az=.9*gu-vel[2]*1.15+fl*.55*k,ay=-9.5-vel[1]*.9+fl*.5*k;
        for(let j=0;j<3;j++){const v=(q.p[j]-q.o[j])*.958;q.o[j]=q.p[j];q.p[j]+=v+[ax,ay,az][j]*h*h*2.2}}
      if(w<.98)for(let it=0;it<4;it++)for(const[a,b,L,k]of this.cl){const A=C[a],Bq=C[b],d=sub(Bq.p,A.p),l=len(d)||1e-5;const f=(l-L)/l*.5*k*(l<L&&k<.5?.3:1);const fa=a<CW?0:b<CW?2:1,fb=b<CW?0:a<CW?2:1;for(let j=0;j<3;j++){A.p[j]+=d[j]*f*fa;Bq.p[j]-=d[j]*f*fb}}
      for(let r=1;r<CR;r++)for(let c=0;c<CW;c++){const q=C[r*CW+c];let l=M4.pt(inv,q.p);if(w>.001){const g=this.glideT(c,r);l=mix3(l,g,w*.55)}
        // 不穿进身体、手臂和地面
        const y=l[1],R=y<.30?mix(.17,.20,sst(0,.3,y)):mix(.215,.180,sst(.30,.62,y));const rad=Math.hypot(l[0],l[2]/.92);if(rad<R&&y<.70&&w<.6){const k=R/(rad||1e-4);l[0]*=k;l[2]*=k}
        if(w<.6){const lim=.055-.05*Math.abs(l[0]);if(l[2]>lim+.10)l[2]=lim+.10}
        q.p=M4.pt(T,l);if(floor!==null&&q.p[1]<floor+.03)q.p[1]=floor+.03}}
  }
  capeMesh(d){const C=this.cp;d.n=0;const g=(r,c)=>C[clamp(r,0,CR-1)*CW+clamp(c,0,CW-1)].p;const nn=C.map((_,i)=>{const r=i/CW|0,c=i%CW;return norm(cross(sub(g(r,c+1),g(r,c-1)),sub(g(r+1,c),g(r-1,c))))});
    const put=i=>{const r=i/CW|0,c=i%CW;dv(d,C[i].p,nn[i],[.95,.41,.21],1,10,c/(CW-1)*2-1,r/(CR-1))};for(let r=0;r<CR-1;r++){if(r)put(r*CW);for(let c=0;c<CW;c++){put(r*CW+c);put((r+1)*CW+c)}if(r<CR-2)put((r+1)*CW+CW-1)}}
  tip(s){return this.cp[(CR-1)*CW+(s>0?CW-1:0)].p}
}
