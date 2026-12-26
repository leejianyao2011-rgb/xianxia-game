'use strict';
// ===== 动作底层：弹簧、两段逆运动学、双足骨架、布料 =====
// 3x3 矩阵按列存：[x轴, y轴, z轴]
const Q3={
 e(rx,ry,rz){const a=Math.cos(ry),b=Math.sin(ry),c=Math.cos(rx),d=Math.sin(rx),e=Math.cos(rz),f=Math.sin(rz);return[a*e+b*d*f,c*f,-b*e+a*d*f,-a*f+b*d*e,c*e,b*f+a*d*e,b*c,-d,a*c]},
 mul(a,b){const r=new Array(9);for(let c=0;c<3;c++)for(let i=0;i<3;i++)r[c*3+i]=a[i]*b[c*3]+a[3+i]*b[c*3+1]+a[6+i]*b[c*3+2];return r},
 T:a=>[a[0],a[3],a[6],a[1],a[4],a[7],a[2],a[5],a[8]],
 v:(a,p)=>[a[0]*p[0]+a[3]*p[1]+a[6]*p[2],a[1]*p[0]+a[4]*p[1]+a[7]*p[2],a[2]*p[0]+a[5]*p[1]+a[8]*p[2]],
 // d 为骨骼方向（y 轴），h 为关节转轴（x 轴）
 f(d,h){const k=V.dot(h,d);let x=V.norm([h[0]-d[0]*k,h[1]-d[1]*k,h[2]-d[2]*k]);const z=V.cross(x,d);return[...x,...d,...z]},
 look(z,up){z=V.norm(z);let x=V.cross(up,z);if(V.len(x)<.02)x=V.cross([1,0,0],z);x=V.norm(x);const y=V.cross(z,x);return[...x,...y,...z]},
 mid(a,b,t=.5){const y=V.norm(V.mix(a.slice(3,6),b.slice(3,6),t));let z=V.mix(a.slice(6,9),b.slice(6,9),t);const x=V.norm(V.cross(y,z));z=V.cross(x,y);return[...x,...y,...z]},
};
// 两段逆运动学：返回肘/膝位置和实际够到的末端
function ik2(A,C,l1,l2,pole){let v=V.sub(C,A),L=V.len(v)||1e-4;const u=[v[0]/L,v[1]/L,v[2]/L],d=clamp(L,Math.abs(l1-l2)*1.03+1e-3,(l1+l2)*.9985),a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a)),k=V.dot(pole,u);let n=[pole[0]-u[0]*k,pole[1]-u[1]*k,pole[2]-u[2]*k];if(V.len(n)<1e-3)n=[0,0,1];n=V.norm(n);return{B:[A[0]+u[0]*a+n[0]*h,A[1]+u[1]*a+n[1]*h,A[2]+u[2]*a+n[2]*h],C:[A[0]+u[0]*d,A[1]+u[1]*d,A[2]+u[2]*d]}}
// 一组带惯性的通道。隐式积分，任何帧率都稳定
class Chan{constructor(def){this.k=Object.keys(def);this.def=def;this.x={};this.v={};this.t={};for(const k of this.k){this.x[k]=def[k].slice();this.v[k]=def[k].map(()=>0);this.t[k]=def[k].slice()}}
 step(dt,om,ze0=.82){for(const k of this.k){const ze=typeof ze0==='number'?ze0:(ze0[k]??ze0.all),w=typeof om==='number'?om:(om[k]||om.all),x=this.x[k],v=this.v[k],t=this.t[k],f=1+2*dt*ze*w,o=w*w,h=dt*o,hh=dt*h,q=1/(f+hh);for(let i=0;i<x.length;i++){const nx=(f*x[i]+dt*v[i]+hh*t[i])*q;v[i]=(v[i]+h*(t[i]-x[i]))*q;x[i]=nx}}}
 aim(p){for(const k of this.k){const s=p[k]||this.def[k],t=this.t[k];for(let i=0;i<t.length;i++)t[i]=s[i]}}
 snap(){for(const k of this.k)for(let i=0;i<this.x[k].length;i++){this.x[k][i]=this.t[k][i];this.v[k][i]=0}}}
// 关键帧：keys=[[时刻,{通道}],…]，各通道用三次曲线连起来，走弧线而不是折线
function keyed(keys,u,rest){const out={};let n=keys.length,i=0;while(i<n-2&&u>keys[i+1][0])i++;const a=keys[i],b=keys[i+1],p=keys[Math.max(0,i-1)],q=keys[Math.min(n-1,i+2)],d=b[0]-a[0],t=clamp((u-a[0])/d,0,1),t2=t*t,t3=t2*t;for(const k in rest){const A=a[1][k]||rest[k],B=b[1][k]||rest[k],P0=p[1][k]||rest[k],Q0=q[1][k]||rest[k],r=out[k]=new Array(A.length);for(let j=0;j<A.length;j++){const ma=i>0?(B[j]-P0[j])/(b[0]-p[0])*d:0,mb=i<n-2?(Q0[j]-A[j])/(q[0]-a[0])*d:0;r[j]=(2*t3-3*t2+1)*A[j]+(t3-2*t2+t)*ma+(-2*t3+3*t2)*B[j]+(t3-t2)*mb}}return out}
// 双足骨架。J 为绑定姿势关节，B 为骨骼编号。所有计算在角色自身坐标里，最后乘上根矩阵
class Biped{
 constructor(J,B,n,o={}){this.J=J;this.B=B;this.n=n;this.o=o;this.mat=new Float32Array(n*16);this.w=[];for(let i=0;i<n;i++){this.w[i]=M.id();this.mat.set(IDM,i*16)}
  const L=(a,b)=>V.len(V.sub(J[a],J[b]));this.len={arm:[L('shL','elL'),L('elL','wrL')],leg:[L('thL','knL'),L('knL','anL')]};
  const m=p=>[-p[0],p[1],p[2]];for(const k of['sh','el','wr','pa','th','kn','an'])J[k+'R']=m(J[k+'L']);
  // 绑定时每段肢体的朝向
  this.bf={};for(const s of['L','R']){const sg=s==='L'?1:-1,ep=o.elbow?[sg*o.elbow[0],o.elbow[1],o.elbow[2]]:[sg*.35,-.1,-1],kp=[0,0,1],ha=V.norm(V.cross(V.sub(J['wr'+s],J['sh'+s]),ep)),hl=V.norm(V.cross(V.sub(J['an'+s],J['th'+s]),kp));this.bf['up'+s]=Q3.T(Q3.f(V.norm(V.sub(J['el'+s],J['sh'+s])),ha));this.bf['fo'+s]=Q3.T(Q3.f(V.norm(V.sub(J['wr'+s],J['el'+s])),ha));this.bf['th'+s]=Q3.T(Q3.f(V.norm(V.sub(J['kn'+s],J['th'+s])),hl));this.bf['sn'+s]=Q3.T(Q3.f(V.norm(V.sub(J['an'+s],J['kn'+s])),hl))}
  this.P={};this.R={}}
 put(b,R,piv,pos){const o=Q3.v(R,piv),m=this.lm||(this.lm=[]);m[b]=new Float32Array([R[0],R[1],R[2],0,R[3],R[4],R[5],0,R[6],R[7],R[8],0,pos[0]-o[0],pos[1]-o[1],pos[2]-o[2],1])}
 // x: 通道；feet: {L:{p:[脚踝正下方],y:朝向,k:脚跟抬起},R}
 solve(x,feet,root){const J=this.J,B=this.B,P=this.P,Rm=this.R;let hp=V.add(J.pel,x.hp);const Rp=Q3.e(...x.hr),L=this.len.leg,mx=(L[0]+L[1])*.992;
  const ank={};for(const s of['L','R']){const f=feet[s],Rf=Q3.e(f.k||0,f.y||0,f.r||0),ball=[0,0,this.o.ball||.13],a=[0,J.anL[1],0],q=Q3.v(Rf,V.sub(a,ball)),bw=Q3.v(Q3.e(0,f.y||0,0),ball);ank[s]=V.add(f.p,V.add(bw,q));Rm['ft'+s]=Rf}
  // 腿够不到就把胯往下放，重心自然下沉
  const hy0=hp[1];for(let i=0;i<3;i++){let dr=0;for(const s of['L','R']){const h=V.add(hp,Q3.v(Rp,V.sub(J['th'+s],J.pel))),v=V.sub(ank[s],h),d=V.len(v);if(d>mx)dr=Math.max(dr,(d-mx)*Math.min(1.6,d/Math.max(.25*d,-v[1])))}if(dr<.0005)break;hp=[hp[0],hp[1]-Math.min(dr,(this.o.drop||.4)*.5),hp[2]]}
  // 下沉立刻跟上，起身慢慢回，避免胯部突然弹起
  {const d=hy0-hp[1],k=Math.exp(-(this.o.rise||9)*(this.dt||0));this.sink=Math.max(d,(this.sink||0)*k);hp=[hp[0],hy0-this.sink,hp[2]]}
  this.put(B.pel,Rp,J.pel,hp);P.pel=hp;
  const sp=V.add(hp,Q3.v(Rp,V.sub(J.spi,J.pel))),Rs=Q3.mul(Rp,Q3.e(x.sr[0]*.42,x.sr[1]*.42,x.sr[2]*.45));this.put(B.spi,Rs,J.spi,sp);const cp=V.add(sp,Q3.v(Rs,V.sub(J.che,J.spi))),Rc=Q3.mul(Rs,Q3.e(x.sr[0]*.58,x.sr[1]*.58,x.sr[2]*.55));this.put(B.che,Rc,J.che,cp);P.che=cp;Rm.che=Rc;Rm.pel=Rp;
  const Rh=Q3.e(...x.nr),Rn=Q3.mid(Rc,Rh,.45),np=V.add(cp,Q3.v(Rc,V.sub(J.nec,J.che))),hd=V.add(np,Q3.v(Rn,V.sub(J.hea,J.nec)));this.put(B.nec,Rn,J.nec,np);this.put(B.hea,Rh,J.hea,hd);P.hea=hd;Rm.hea=Rh;
  for(const s of['L','R']){const sg=s==='L'?1:-1,g=s==='L'?'l':'r',hand=x[g+'h'],l=this.len.arm;
   // 肩膀跟着手抬
   const s0=V.add(cp,Q3.v(Rc,V.sub(J['sh'+s],J.che))),dv=V.sub(hand,s0),dl=V.len(dv)||1,el=clamp(dv[1]/dl+.35,0,1.35),kf=this.o.shrug||.055,sh=V.add(s0,Q3.v(Rc,[-sg*el*kf*.35,el*kf,clamp(dv[2]/dl,-.6,1)*kf*.7]));
   let Rg=null,wr=hand;if(x[g+'b']){Rg=Q3.look(x[g+'b'],x[g+'u']);if(this.hb)Rg=Q3.mul(Rg,this.hb[s]);wr=V.sub(hand,Q3.v(Rg,V.sub(J['pa'+s],J['wr'+s])))}
   const r=ik2(sh,wr,l[0],l[1],x[g+'e']),ax=V.norm(V.cross(V.sub(r.C,sh),V.sub(r.B,sh))),pl=V.norm(V.cross(V.sub(r.C,sh),x[g+'e'])),hx=V.dot(ax,pl)>.2?ax:pl,Ru=Q3.mul(Q3.f(V.norm(V.sub(r.B,sh)),hx),this.bf['up'+s]),Rf=Q3.mul(Q3.f(V.norm(V.sub(r.C,r.B)),hx),this.bf['fo'+s]);
   this.put(B['up'+s],Ru,J['sh'+s],sh);this.put(B['fo'+s],Rf,J['el'+s],r.B);const Rq=Rg?Rg:(x[g+'t']?Q3.mul(Rf,Q3.e(...x[g+'t'])):Rf);this.put(B['ha'+s],Rq,J['wr'+s],r.C);P['sh'+s]=sh;P['el'+s]=r.B;P['wr'+s]=r.C;Rm['fo'+s]=Rf;Rm['ha'+s]=Rq;
   const h=V.add(hp,Q3.v(Rp,V.sub(J['th'+s],J.pel))),fy=feet[s].y||0,k=ik2(h,ank[s],L[0],L[1],[Math.sin(fy)*.8+sg*.10,.12,Math.cos(fy)]),hz=V.norm(V.cross(V.sub(k.C,h),V.sub(k.B,h))),kp=V.norm(V.cross(V.sub(k.C,h),[Math.sin(fy)*.8+sg*.10,.12,Math.cos(fy)])),hy=V.dot(hz,kp)>.2?hz:kp;
   this.put(B['th'+s],Q3.mul(Q3.f(V.norm(V.sub(k.B,h)),hy),this.bf['th'+s]),J['th'+s],h);this.put(B['sn'+s],Q3.mul(Q3.f(V.norm(V.sub(k.C,k.B)),hy),this.bf['sn'+s]),J['kn'+s],k.B);this.put(B['ft'+s],Rm['ft'+s],J['an'+s],k.C);P['th'+s]=h;P['kn'+s]=k.B;P['an'+s]=k.C}
  this.root=root}
 // 附属骨骼可在 solve 之后改写 lm，再统一乘根矩阵
 done(){for(let i=0;i<this.n;i++){if(this.lm[i]){this.w[i]=M.mul(null,this.root,this.lm[i]);this.mat.set(this.w[i],i*16)}}}
 at(i,p){return M.pt(this.w[i],p)}
 wp(k){return M.pt(this.root,this.P[k])}
}
// 脚步：平时脚钉在地上，离得太远才迈一步，所以不会打滑
class Feet{constructor(o){this.o=o;this.f={L:null,R:null};this.last='L'}
 reset(root,yaw,st){for(const s of['L','R'])this.f[s]={w:this.world(root,yaw,st[s]),y:yaw+st[s][2],t:1,T:.2,k:0,h:0,from:null}}
 world(root,yaw,q){const c=Math.cos(yaw),s=Math.sin(yaw),k=this.o.s;return[root[0]+(c*q[0]+s*q[1])*k,0,root[2]+(-s*q[0]+c*q[1])*k]}
 // st：{L:[x,z,yaw],R}；vel 根节点速度；go 强制迈步计划
 step(dt,root,yaw,st,vel,o={}){const thr=(o.thr??this.o.thr),T=o.T||this.o.T;for(const s of['L','R']){const f=this.f[s];f.des=this.world([root[0]+vel[0]*T*(o.lead??.55),0,root[2]+vel[1]*T*(o.lead??.55)],yaw,st[s]);f.dy=yaw+st[s][2];f.e=Math.hypot(f.des[0]-f.w[0],f.des[2]-f.w[2])+Math.abs(wrapA(f.dy-f.y))*this.o.s*.22}
  const ord=this.f.L.e>this.f.R.e?['L','R']:['R','L'];for(const s of ord){const f=this.f[s],g=this.f[s==='L'?'R':'L'];if(f.t>=1&&f.e>thr&&(g.t>=(o.over??.8)||o.force)){f.t=0;f.T=T*(.85+Math.min(.5,f.e*.12/this.o.s));f.from=[...f.w,f.y];f.lift=(o.lift||this.o.lift)*clamp(f.e/(this.o.s*.5),.45,1.25);this.last=s}
   if(f.t<1){f.t=Math.min(1,f.t+dt/f.T);const u=f.t,k=u*u*(3-2*u);f.w=[lerp(f.from[0],f.des[0],k),0,lerp(f.from[2],f.des[2],k)];f.y=f.from[3]+wrapA(f.dy-f.from[3])*k;f.h=Math.sin(Math.pow(u,.8)*Math.PI)*f.lift;f.k=u<.5?.75*Math.sin(u*2*Math.PI)*.8:-.22*Math.sin((u-.5)*2*Math.PI);if(f.t>=1){f.h=0;f.k=0;this.o.land&&this.o.land(s,f)}}else{f.h=0;f.k*=Math.exp(-14*dt)}}}
}
// ===== 布料：距离约束 + 腿部胶囊碰撞 =====
class Cloth{
 constructor(cols,rows,rest,o={}){this.c=cols;this.r=rows;const n=cols*rows;this.n=n;this.p=new Float32Array(n*3);this.q=new Float32Array(n*3);this.rest=new Float32Array(n*3);this.o=o;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)this.rest.set(rest(c,r),(r*cols+c)*3);
  const K=[],add=(a,b,lo,hi)=>{const i=a*3,j=b*3,R=this.rest;K.push([a,b,Math.hypot(R[i]-R[j],R[i+1]-R[j+1],R[i+2]-R[j+2]),lo,hi])};
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const a=r*cols+c;if(r<rows-1)add(a,a+cols,.985,1.012);if(c<cols-1){if(r)add(a,a+1,.62,r>1?(o.hx||1.03):1.03);if(r<rows-1){add(a,a+cols+1,.80,r>1&&o.hx?1.22:1.05);add(a+1,a+cols,.80,r>1&&o.hx?1.22:1.05)}}if(r<rows-2)add(a,a+2*cols,.80,1.03)}this.K=K}
 reset(m){for(let i=0;i<this.n;i++){const p=M.pt(m,[this.rest[i*3],this.rest[i*3+1],this.rest[i*3+2]]);this.p.set(p,i*3);this.q.set(p,i*3)}}
 // m：挂点矩阵；mv：整体随身体平移的位移；caps：碰撞胶囊
 step(dt,m,mv,caps,wind,floor,rot=0){const{c,r,n,p,q,K,rest,o}=this;const N=2,h=Math.min(dt,.034)/N,g=(o.g||8.2)*h*h,dr=Math.exp(-(o.drag||2.4)*h),wk=(o.wind||1)*h*h;for(let i=0;i<n;i++)for(let j=0;j<3;j++){p[i*3+j]+=mv[j];q[i*3+j]+=mv[j]}
  // 转身时整圈布跟着转大半，避免翻面
  if(rot){const a=Math.cos(rot),b=Math.sin(rot),X=m[12],Z=m[14];for(const g of[p,q])for(let i=0;i<n;i++){const x=g[i*3]-X,z=g[i*3+2]-Z;g[i*3]=X+a*x+b*z;g[i*3+2]=Z-b*x+a*z}}
  for(let i=0;i<c;i++)p.set(M.pt(m,[rest[i*3],rest[i*3+1],rest[i*3+2]]),i*3);const tg=[],od=[],ht=this.ht||(this.ht=new Uint8Array(n));for(let i=c;i<n;i++){const x=rest[i*3],z=rest[i*3+2]+.006,l=Math.hypot(x,z)||1;tg[i]=M.pt(m,[x,rest[i*3+1],rest[i*3+2]]);od[i]=[(m[0]*x+m[8]*z)/l,(m[1]*x+m[9]*z)/l,(m[2]*x+m[10]*z)/l]}
  for(let s=0;s<N;s++){ht.fill(0);for(let i=c;i<n;i++){const k=i*3,rw=(i/c|0)/(r-1),sh=(o.shape||30)*(1-rw*.72)*h*h;for(let j=0;j<3;j++){const v=(p[k+j]-q[k+j])*dr;q[k+j]=p[k+j];p[k+j]+=v+wind[j]*wk*(.4+.6*rw)*(1+.5*Math.sin(wind[3]*3.1+i*1.7+j))+(tg[i][j]-p[k+j])*sh}p[k+1]-=g}
   for(let it=0;it<5;it++){for(const[a,b,L,lo,hi]of K){const i=a*3,j=b*3,x=p[j]-p[i],y=p[j+1]-p[i+1],z=p[j+2]-p[i+2],l=Math.sqrt(x*x+y*y+z*z)||1e-6,t=l<L*lo?L*lo:l>L*hi?L*hi:0;if(!t)continue;const e=(l-t)/l,wa=a<c?0:1,wb=b<c?0:1,w=wa+wb;if(!w)continue;const ka=e*wa/w,kb=e*wb/w;p[i]+=x*ka;p[i+1]+=y*ka;p[i+2]+=z*ka;p[j]-=x*kb;p[j+1]-=y*kb;p[j+2]-=z*kb}
    if(it%2===0)for(const[A,B2,R]of caps){const dx=B2[0]-A[0],dy=B2[1]-A[1],dz=B2[2]-A[2],dd=dx*dx+dy*dy+dz*dz||1;for(let i=c;i<n;i++){const k=i*3,x=p[k]-A[0],y=p[k+1]-A[1],z=p[k+2]-A[2],t=clamp((x*dx+y*dy+z*dz)/dd,0,1),ex=x-dx*t,ey=y-dy*t,ez=z-dz*t,l=Math.sqrt(ex*ex+ey*ey+ez*ez);if(l<R*1.35){const u=od[i],q=ex*u[0]+ey*u[1]+ez*u[2];if(q<-.22*l){/* 钻到腿后面去了：从外侧绕回来 */const f=.45;p[k]+=(A[0]+dx*t+u[0]*R-p[k])*f;p[k+1]+=(A[1]+dy*t+u[1]*R-p[k+1])*f*.4;p[k+2]+=(A[2]+dz*t+u[2]*R-p[k+2])*f;ht[i]=1}else if(l<R){ht[i]=1;const f=(R-l)/(l||1e-5);p[k]+=ex*f;p[k+1]+=ey*f;p[k+2]+=ez*f}}}}
    if(floor!==undefined)for(let i=c;i<n;i++)if(p[i*3+1]<floor)p[i*3+1]=floor}
   // 离原位太远就拉回来，衣摆不会穿到身体另一侧
   for(let i=c;i<n;i++){const k=i*3,t=(i/c|0)/(r-1),mx=((o.dev0||.045)+(o.dev||.36)*t)*(ht[i]||(i>=c&&ht[i-c])||ht[i-1]||ht[i+1]?(o.hd||2.0):1),x=p[k]-tg[i][0],y=p[k+1]-tg[i][1],z=p[k+2]-tg[i][2],l=Math.sqrt(x*x+y*y+z*z);if(l>mx){const f=(l-mx)/l;p[k]-=x*f;p[k+1]-=y*f;p[k+2]-=z*f}}}}
}
// 绳索：头发、飘带、穗子。根部顺着给定方向长出来，越到梢越软，会绕开身体
class Rope{
 constructor(n,L,o={}){this.n=n;this.L=L/(n-1);this.o=o;this.p=new Float32Array(n*3);this.q=new Float32Array(n*3)}
 reset(a,d){d=V.norm(d);for(let i=0;i<this.n;i++)for(let j=0;j<3;j++)this.p[i*3+j]=this.q[i*3+j]=a[j]+d[j]*i*this.L}
 // a 根部位置；dir 根部朝向；mv 随身体平移的位移；cols 碰撞胶囊 [A,B,R]
 step(dt,a,dir,mv,wind,T,cols){const{p,q,n,L,o}=this,N=2,h=Math.min(dt,.034)/N,dr=Math.exp(-(o.drag||2.6)*h),g=(o.g||9)*h*h,wk=(o.wind||1)*h*h,st=o.stiff??.2,sp=o.soft||1.5,ph=o.ph||0,W=Math.hypot(wind[0],wind[1],wind[2]);
  for(let i=3;i<n*3;i+=3)for(let j=0;j<3;j++){p[i+j]+=mv[j];q[i+j]+=mv[j]}
  for(let s=0;s<N;s++){for(let i=1;i<n;i++){const k=i*3,t=i/(n-1);for(let j=0;j<3;j++){const v=(p[k+j]-q[k+j])*dr;q[k+j]=p[k+j];p[k+j]+=v+wind[j]*wk*(.35+t)+Math.sin(T*(3.7+j*.9)-i*.75+j*2.1+ph)*wk*(2.2+W*.55)*t}p[k+1]-=g}
   p[0]=a[0];p[1]=a[1];p[2]=a[2];
   for(let i=1;i<n;i++){const k=i*3,f=st*(1-i/n)**sp;if(f<.003)break;let x=dir[0],y=dir[1],z=dir[2];if(i>1){x=p[k-3]-p[k-6];y=p[k-2]-p[k-5];z=p[k-1]-p[k-4]}const l=Math.sqrt(x*x+y*y+z*z)||1;p[k]+=(p[k-3]+x/l*L-p[k])*f;p[k+1]+=(p[k-2]+y/l*L-p[k+1])*f;p[k+2]+=(p[k-1]+z/l*L-p[k+2])*f}
   for(let it=0;it<5;it++){if(cols&&it%2===0)for(const[A,B,R]of cols){const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],dd=dx*dx+dy*dy+dz*dz||1;for(let i=1;i<n;i++){const k=i*3,x=p[k]-A[0],y=p[k+1]-A[1],z=p[k+2]-A[2],t=clamp((x*dx+y*dy+z*dz)/dd,0,1),ex=x-dx*t,ey=y-dy*t,ez=z-dz*t,l=Math.sqrt(ex*ex+ey*ey+ez*ez);if(l<R){const f=(R-l)/(l||1e-5);p[k]+=ex*f;p[k+1]+=ey*f;p[k+2]+=ez*f}}}
    for(let i=1;i<n;i++){const k=i*3,x=p[k]-p[k-3],y=p[k+1]-p[k-2],z=p[k+2]-p[k-1],l=Math.sqrt(x*x+y*y+z*z)||1e-6,e=(l-L)/l;if(i===1){p[k]-=x*e;p[k+1]-=y*e;p[k+2]-=z*e}else{const f=e*.5;p[k]-=x*f;p[k+1]-=y*f;p[k+2]-=z*f;p[k-3]+=x*f;p[k-2]+=y*f;p[k-1]+=z*f}}}}}
}
