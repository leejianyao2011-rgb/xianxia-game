// 城里的人：Q 版平民、商人、卫兵、魔法师。骨架和动作与主角共用
function buildFolk(o){const m=new Mesh();m.solid=false;const SK=o.skin||[1,.84,.72],DK=[.30,.22,.20];const B=(a,b=0,w=null)=>{m.bone=a;m.bone2=b;m.w=w};const long=o.dress;
  B(2);m.set(SK,6);m.ball(0,.945,.01,.235,.225,.225,18,12);for(const s of[-1,1])m.ball(s*.232,.92,0,.035,.05,.035,7,5);m.limb([0,.62,0],[0,.76,0],.06,.06,8);
  m.set([.95,.60,.54],6);for(const s of[-1,1])m.ball(s*.140,.880,.182,.032,.018,.014,7,4);m.ball(0,.905,.236,.018,.014,.014,6,4);m.set([.62,.28,.25],2);m.tube([[-.026,.852,.218],[0,.844,.222],[.026,.852,.218]],.0055,4);
  B(12);m.set([.15,.12,.14],2);for(const s of[-1,1]){m.ball(s*.088,.930,.206,.026,.043,.018,9,7)}m.set([1,1,1],3);for(const s of[-1,1])m.ball(s*.088+.010,.946,.222,.009,.011,.005,5,4);
  // 头发
  B(2);m.set(o.hair,7);m.ball(0,1.005,-.040,.252,.215,.232,18,10);for(let i=0;i<7;i++){const u=i/6*2-1;m.ball(u*.175,1.085-Math.abs(u)*.075,.165-Math.abs(u)*.075,.066,.058,.050,7,5)}
  if(o.dress){for(const s of[-1,1])m.limb([s*.215,.98,-.02],[s*.205,.74,.01],.055,.030,8);m.limb([0,1.0,-.20],[0,.66,-.20],.13,.07,9)}if(o.beard){m.ball(0,.815,.150,.125,.085,.08,10,7)}
  if(o.hat==1){m.set(o.hc,7);m.push(M4.t(0,1.08,-.02),M4.rx(-.08));m.lathe([[.40,0],[.40,.02],[.235,.045],[.205,.17],[.12,.21],[0,.215]],18);m.pop()}
  if(o.hat==2){m.set(o.hc,7);m.ball(0,1.03,-.045,.268,.215,.245,16,9);m.ball(0,.79,-.20,.08,.06,.05,7,5)}
  if(o.hat==3){m.set([.70,.74,.80],8);m.push(M4.t(0,1.01,-.015));m.lathe([[.300,-.02],[.300,.02],[.262,.03],[.240,.14],[.13,.235],[.03,.27],[0,.36]],16);m.pop()}
  if(o.hat==4){m.set(o.hc,7);m.push(M4.t(0,1.06,-.03),M4.rx(-.16));m.lathe([[.46,-.01],[.46,.015],[.25,.05],[.17,.25],[.07,.50],[.0,.62]],18);m.set([.93,.74,.36],8);m.lathe([[.254,.045],[.262,.05],[.244,.10],[.232,.105]],18);m.pop()}
  // 身体
  B(1);m.set(o.top,7);m.lathe([[.186,.36],[.172,.46],[.158,.56],[.120,.645],[.06,.67]],16,{sz:.84});m.set(o.trim,7);m.lathe([[.185,.40],[.192,.405],[.188,.44],[.178,.445]],16,{sz:.86});m.lathe([[.10,.625],[.135,.645],[.118,.675],[.08,.675]],14);
  for(const s of[1,-1]){B(0,s>0?7:9,p=>sst(.42,.12,p[1])*(long?.35:.5)*sst(-.02,.10,p[0]*s));m.set(long?o.skirt||o.top:o.top,7);const a0=s>0?-Math.PI/2:Math.PI/2;m.lathe(long?[[.285,.075],[.275,.09],[.225,.26],[.182,.40]]:[[.222,.25],[.212,.29],[.184,.385]],10,{sz:.88,a0,a1:a0+Math.PI})}
  if(o.apron){B(1);m.set([.96,.92,.82],7);m.poly([[-.10,.56,.150],[.10,.56,.150],[.145,.27,.215],[-.145,.27,.215]].reverse());m.poly([[-.10,.56,.150],[.10,.56,.150],[.145,.27,.215],[-.145,.27,.215]])}
  if(o.robe){B(1);m.set(o.robe,7);m.lathe([[.34,.12],[.30,.30],[.215,.56],[.13,.66]],14,{sz:.95,a0:Math.PI*.78,a1:Math.PI*2.22})}
  for(const s of[1,-1]){const u=s>0?3:5,S=[s*.15,.605,0],E=[s*.205,.485,.005],Hn=[s*.222,.395,.02];B(u,u+1,p=>sst(.53,.45,p[1])*.9);m.set(o.top,7);m.limb([s*.128,.615,0],E,.060,.056,9);B(u+1);m.limb(E,mix3(E,Hn,.6),.056,.060,9);m.set(SK,6);m.ball(Hn[0],Hn[1],Hn[2],.050,.052,.052,9,7)}
  if(o.spear){B(6);m.set([.50,.33,.20],9);m.limb([-.225,-.05,.05],[-.225,1.45,.05],.016,.016,6);m.set([.86,.89,.94],8);m.push(M4.t(-.225,1.45,.05));m.lathe([[.02,0],[.055,.07],[0,.26]],4);m.pop()}
  if(o.staff){B(6);m.set([.46,.30,.20],9);m.limb([-.225,0,.05],[-.225,1.18,.05],.017,.020,6);m.set([.45,.80,1],3);m.ball(-.225,1.27,.05,.062)}
  if(o.basket){B(4);m.set([.66,.46,.26],9);m.push(M4.t(.235,.20,.06));m.lathe([[.08,0],[.125,.10],[.10,.10],[0,.05]],9);m.set([.84,.55,.28],2);m.ball(-.02,.11,0,.06,.045,.05,6,4);m.ball(.04,.11,.03,.05,.045,.045,6,4);m.pop()}
  for(const s of[1,-1]){const u=s>0?7:9,x=s*.078,k=s*.082;B(u,u+1,p=>sst(.22,.16,p[1])*.9);m.set(o.pants||DK,7);m.limb([x,.31,0],[k,.185,.005],.068,.062,8);B(u+1);m.limb([k,.185,.005],[k,.09,0],.062,.060,8);m.set([.42,.27,.18],7);m.limb([k,.11,0],[k,.06,0],.068,.068,8);m.ball(k,.046,.03,.068,.046,.10,10,6)}
  return m}
const LOOK=[
  {hair:[.42,.26,.16],top:[.36,.50,.36],trim:[.48,.32,.2],pants:[.42,.33,.26],hat:1,hc:[.80,.66,.38]},
  {hair:[.78,.46,.24],top:[.94,.88,.74],trim:[.66,.24,.22],skirt:[.66,.24,.22],dress:1,apron:1,basket:1},
  {hair:[.32,.22,.18],top:[.84,.62,.30],trim:[.42,.26,.18],apron:1,beard:1,hat:1,hc:[.52,.28,.20]},
  {hair:[.30,.24,.20],top:[.26,.36,.58],trim:[.90,.74,.38],hat:3,spear:1,pants:[.34,.36,.42]},
  {hair:[.86,.84,.90],top:[.40,.32,.60],trim:[.93,.74,.36],dress:1,skirt:[.34,.27,.54],hat:4,hc:[.34,.27,.54],staff:1,robe:[.40,.32,.60]},
  {hair:[.95,.76,.40],top:[.38,.58,.72],trim:[.95,.90,.78],dress:1,hat:2,hc:[.96,.92,.82]},
  {hair:[.24,.20,.24],top:[.72,.30,.24],trim:[.36,.24,.18],pants:[.30,.30,.36]},
  {hair:[.55,.33,.20],top:[.58,.46,.32],trim:[.34,.24,.18],beard:1,robe:[.34,.44,.34]}];
const Folk=(()=>{const L=[];let M=[];const R=rng(77);
  // 巡走路线：集市街、广场、环街、石桥
  const RT=[[[-3.4,-14],[-3.0,-40],[-8,-52],[-7,-68],[-9,-52],[-2.2,-40]],[[3.2,-40],[2.6,-13],[4.4,-14],[4.2,-40],[9,-54],[8.5,-66]],[[-1.2,8],[-1.4,96],[1.6,96],[1.4,8]],[[9,-70],[-9,-70],[-10,-52],[10,-52]],[[0,-14],[1,-44],[8.8,-56],[8.8,-66],[0,-73],[-8.8,-64],[-8.8,-55],[-1.4,-44]]];
  const gy=(x,z)=>Math.abs(x)<4.6&&z>-6.5&&z<104?mix(37.75,CT.y+.12,(104-z)/(104+7)):H(x,z);
  function add(k,p,yaw,o={}){const h=new Hero();h.phase=R()*6;h.t=R()*60;L.push({k,p:[...p],yaw,h,s:o.s||.94+R()*.12,sp:0,...o})}
  function init(){M=LOOK.map(o=>buildFolk(o).build());City.list.forEach((q,i)=>add([2,1,7,5][i%4],q.p,q.yaw));
    for(let i=0;i<38;i++){const r=RT[[0,1,4,3,0,1,4,2][i%8]],j=R()*r.length|0,k=[0,1,5,6,4,7,1,0][i%8],kid=i%7==5;add(kid?6:k,[r[j][0]+R()*2-1,0,r[j][1]+R()*2-1],0,{r,j:(j+1)%r.length,v:(kid?2.1:1.0+R()*.6),s:kid?.70:undefined,off:[R()*2-1,R()*2-1],w:0});if(kid)L[L.length-1].s=.70;else L[L.length-1].s=.94+R()*.12}
    // 聊天的人、守卫、协会门口的冒险者
    for(const[x,z,ks]of[[-5.2,-31,[1,5]],[7.4,-71,[0,7]],[-11.5,-58,[5,6]],[17.2,-66,[4,6]],[4.6,-49,[7,0]]])ks.forEach((k,i)=>add(k,[x+(i?.55:-.55),CT.y,z],i?-Math.PI/2:Math.PI/2,{chat:1}));
    for(const s of[-1,1]){add(3,[s*3.3,CT.y+.12,-5.2],0);add(3,[s*3.9,CT.hy,-117.8],0);add(3,[s*4.4,CT.y,-80.3],0)}add(4,[18.8,CT.y,-58.6],-Math.PI/2);
    for(const n of L)n.p[1]=n.r?gy(n.p[0],n.p[2]):n.p[1]}
  function update(dt){const c=S.mode=='play'?pl.p:cam.p;for(let i=0;i<L.length;i++){const n=L[i],dx=c[0]-n.p[0],dz=c[2]-n.p[2],d=n.d=Math.hypot(dx,dz);if(d>150)continue;
      const near=S.mode=='play'&&d<1.0&&Math.abs(pl.p[1]-n.p[1])<1.4;let v=0,to=n.yaw;const y0=n.yaw;
      if(n.r&&!(S.mode=='play'&&d<2.0&&Math.abs(pl.p[1]-n.p[1])<1.5)){if(n.w>0)n.w-=dt;else{const q=n.r[n.j],tx=q[0]+n.off[0],tz=q[1]+n.off[1],ex=tx-n.p[0],ez=tz-n.p[2],l=Math.hypot(ex,ez);if(l<.5){n.j=(n.j+1)%n.r.length;if(R()<.35)n.w=1+R()*4}else{v=n.v;to=Math.atan2(ex,ez);n.p[0]+=ex/l*v*dt;n.p[2]+=ez/l*v*dt;const fx=n.p[0]-PLAZA[0],fz=n.p[2]-PLAZA[1],fd=Math.hypot(fx,fz);if(fd<5.7){n.p[0]=PLAZA[0]+fx/fd*5.7;n.p[2]=PLAZA[1]+fz/fd*5.7}n.p[1]=gy(n.p[0],n.p[2])}}}
      else if(d<3.2&&S.mode=='play'&&!n.chat)to=n.base===undefined?(n.base=n.yaw,Math.atan2(dx,dz)):Math.atan2(dx,dz);else if(n.base!==undefined)to=n.base;
      n.yaw=lerpAng(n.yaw,to,1-Math.exp(-dt*6));n.sp=mix(n.sp,v,1-Math.exp(-dt*8));if(near&&d>.01){pl.p[0]+=dx/d*(.72-Math.min(d,.72));pl.p[2]+=dz/d*(.72-Math.min(d,.72))}
      n.acc=(n.acc||0)+dt;const sk=d<30?1:d<70?2:5;if((S.frame+i)%sk==0){n.h.animate(n.acc,{ground:true,speed:n.sp/n.s,vy:0,bank:0,turn:(n.yaw-y0)/dt*.5});if(n.k==3||n.k==4){n.h.pose.aRx=-.35;n.h.pose.eR=-.9;n.h.pose.aRz=.30}if(n.chat){n.h.pose.aLx=-.5-.35*Math.sin(n.h.t*2.3);n.h.pose.eL=-1.0}n.acc=0;n.h.solve(M4.chain(M4.t(...n.p),M4.ry(n.yaw),M4.s(n.s)))}}}
  function draw(prog,P,o,max){for(const n of L)if(n.d<max&&n.h.W&&sphIn(P,n.p[0],n.p[1]+.8,n.p[2],1.4))skin(prog,n.h.bones,M[n.k],o)}
  return{init,update,draw,L}})();
