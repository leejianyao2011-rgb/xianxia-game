// 落花与水花。花瓣平时躺在花树下，主角经过会被带起来、飘一阵、落到新的地方；树上也一直有零星花瓣落下
const PET={trees:[],act:new Map(),fly:[],drops:[],rip:[],ri:0,buf:new Float32Array(1700*8),n:0,rust:0};
const PMAX=1300,NEAR=52,FAR=66;
function petalInit(trees){PET.trees=trees.filter(t=>t.hue>1.5);for(let i=0;i<6;i++)PET.rip.push([0,0,-1,0])}
function petalGround(x,z){const h=H(x,z);return h<.03?.045:h+.035}
function petalSpawn(t,i,R){const s=t.s,r=Math.pow(R(),.70)*5.8*s,a=R()*TAU,x=t.x+Math.cos(a)*r+.8*s,z=t.z+Math.sin(a)*r+.4*s;const l=H(x,z)>.1?.03+R()*.15:0;return{x,y:petalGround(x,z)+l,l,z,vx:0,vy:0,vz:0,yaw:R()*TAU,tilt:(R()-.5)*.5,sp:0,s:.070+R()*.050,c:R()*3|0,air:false,t:0}}
// 花丛里带起的零散花瓣，飘完就消失
function petalPuff(p,n,vel,cols=[3,4,5]){for(let i=0;i<n&&PET.fly.length<90;i++){const a=Math.random()*TAU,v=.5+Math.random()*1.3;PET.fly.push({x:p[0]+Math.cos(a)*.3,y:p[1]+.25+Math.random()*.35,z:p[2]+Math.sin(a)*.3,vx:Math.cos(a)*v+vel[0]*.30,vy:1.2+Math.random()*1.5,vz:Math.sin(a)*v+vel[2]*.30,yaw:Math.random()*TAU,tilt:Math.random()*3,sp:3+Math.random()*4,s:.050+Math.random()*.035,c:cols[Math.random()*cols.length|0],air:true,t:0,life:2.6+Math.random()*1.4})}}
function splash(p,k,vel=[0,0,0]){const n=Math.round(10+k*24);for(let i=0;i<n&&PET.drops.length<260;i++){const a=Math.random()*TAU,o=.6+Math.random()*(1.1+k*1.5);PET.drops.push({x:p[0]+Math.cos(a)*.16,y:.05,z:p[2]+Math.sin(a)*.16,vx:Math.cos(a)*o+vel[0]*.28,vy:1.5+Math.random()*(1.5+k*2.6),vz:Math.sin(a)*o+vel[2]*.28,s:.009+Math.random()*Math.random()*(.030+k*.014),t:0})}ripple(p[0],p[2],.35+k*.65)}
function ripple(x,z,k){PET.rip[PET.ri]=[x,z,0,k];PET.ri=(PET.ri+1)%6}
function petalUpdate(dt,hero,vel,time,wingK){
  const sp=Math.hypot(vel[0],vel[2]),act=PET.act;
  if(S.frame%20==0){for(const t of PET.trees){const d=Math.hypot(t.x-hero[0],t.z-hero[2]);if(d<NEAR&&!act.has(t)){const R=rng(t.x*91+t.z*17|0),L=[],n=Math.min(Math.round(185*t.s),210);let tot=0;for(const q of act.values())tot+=q.length;if(tot+n<PMAX)for(let i=0;i<n;i++)L.push(petalSpawn(t,i,R));act.set(t,L)}else if(d>FAR)act.delete(t)}}
  const w=.35+vnoise(time*.3,2.2)*.9,kr=.55+Math.min(sp,24)*.085;let kicked=0;
  const air=p=>{p.t+=dt;const f=Math.sin(time*5+p.yaw*3+p.s*400);p.vx+=((w*1.5+f*.55)-p.vx)*dt*1.5;p.vz+=((w*.8+Math.cos(time*4.3+p.s*700)*.55)-p.vz)*dt*1.5;p.vy+=(-.85+f*.22-p.vy)*dt*2.4;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.yaw+=p.sp*dt*.5;p.tilt+=p.sp*dt};
  for(const[t,L]of act){
    if(L.length&&Math.random()<dt*1.5*w){const p=L[Math.random()*L.length|0];if(!p.air&&Math.hypot(p.x-hero[0],p.z-hero[2])>3){const a=Math.random()*TAU,r=Math.random()*3.4*t.s;p.x=t.x+Math.cos(a)*r;p.z=t.z+Math.sin(a)*r;p.y=t.y+(4.2+Math.random()*1.2)*t.s;p.vx=p.vz=0;p.vy=-.3;p.air=true;p.sp=2+Math.random()*3;p.t=0}}
    for(const p of L){if(p.air){air(p);const g=petalGround(p.x,p.z)+p.l;if(p.y<=g){p.y=g;p.air=false;p.tilt=(Math.random()-.5)*.5}}
      else if(sp>.7||wingK>.5){const dx=p.x-hero[0],dz=p.z-hero[2],d2=dx*dx+dz*dz,dy=Math.abs(p.y-hero[1]);if(d2<kr*kr&&dy<.7+sp*.09){const d=Math.sqrt(d2)||.01,k=(1-d/kr)*.7+.4;p.vx=dx/d*(.6+sp*.20)*k+vel[0]*.30*k;p.vz=dz/d*(.6+sp*.20)*k+vel[2]*.30*k;p.vy=(1.0+Math.random()*1.5+sp*.10)*k;p.sp=3+Math.random()*6;p.air=true;p.t=0;p.y+=.03;kicked++}}}}
  PET.rust-=dt;if(kicked>1&&PET.rust<=0){Snd.play('petal',{v:clamp(.04+kicked*.006,.04,.11)});PET.rust=.24}
  PET.fly=PET.fly.filter(p=>{air(p);const g=petalGround(p.x,p.z);if(p.y<g)p.y=g;return p.t<p.life});
  PET.drops=PET.drops.filter(p=>{p.t+=dt;p.vy-=9.8*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;return p.y>-.02&&p.t<1.6});
  for(const r of PET.rip)if(r[2]>=0&&(r[2]+=dt)>2.6)r[2]=-1;
  const A=PET.buf;let n=0;const put=(p,c,s,a)=>{if(n>=1700)return;const o=n++*8;A[o]=p.x;A[o+1]=p.y;A[o+2]=p.z;A[o+3]=s;A[o+4]=p.yaw||0;A[o+5]=p.tilt||0;A[o+6]=c;A[o+7]=a};
  for(const L of act.values())for(const p of L)put(p,p.c,p.s,1);for(const p of PET.fly)put(p,p.c,p.s,sst(0,.6,p.life-p.t));for(const p of PET.drops)put(p,9,p.s,.9);PET.n=n;
}
