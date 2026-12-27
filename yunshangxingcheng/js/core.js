// 基础工具：数学、噪声、WebGL 封装、网格构建器
const V=(x,y,z)=>[x,y,z];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mulS=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>Math.hypot(a[0],a[1],a[2]),norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const mix=(a,b,t)=>a+(b-a)*t,mix3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,sst=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const TAU=Math.PI*2;
const lerpAng=(a,b,t)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return a+d*t};

// 4x4 矩阵，列优先
const M4={
  id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
  t:(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]),
  s:(x,y=x,z=x)=>new Float32Array([x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1]),
  rx(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1])},
  ry(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1])},
  rz(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1])},
  chain(...m){return m.reduce((a,b)=>M4.mul(a,b))},
  basis:(x,y,z,p)=>new Float32Array([x[0],x[1],x[2],0,y[0],y[1],y[2],0,z[0],z[1],z[2],0,p[0],p[1],p[2],1]),
  persp(fov,asp,n,f){const t=1/Math.tan(fov/2);return new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])},
  ortho:(w,h,n,f)=>new Float32Array([1/w,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]),
  look(e,c,up=[0,1,0]){const z=norm(sub(e,c)),x=norm(cross(up,z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])},
  pt:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]],
  dir:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]],
  // 刚体矩阵的逆
  invRigid(m){const p=[m[12],m[13],m[14]],x=[m[0],m[1],m[2]],y=[m[4],m[5],m[6]],z=[m[8],m[9],m[10]];
    return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,p),-dot(y,p),-dot(z,p),1])}
};

// 随机与噪声
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash2(x,y){let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
function vnoise(x,y){const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*f*(f*(f*6-15)+10);g=g*g*g*(g*(g*6-15)+10);
  const a=hash2(i,j),b=hash2(i+1,j),c=hash2(i,j+1),d=hash2(i+1,j+1);return a+(b-a)*f+(c-a)*g+(a-b-c+d)*f*g}
function fbm(x,y,o=4){let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*vnoise(x,y);n+=a;a*=.5;const t=x*1.6-y*1.2;y=x*1.2+y*1.6+7.3;x=t+3.1}return s/n}
function ridged(x,y,o=5){let s=0,a=.5,n=0,w=1;for(let i=0;i<o;i++){let v=1-Math.abs(vnoise(x,y)*2-1);v*=v;s+=a*v*w;n+=a;w=clamp(v*1.6);a*=.5;const t=x*1.6-y*1.2;y=x*1.2+y*1.6+1.7;x=t+9.2}return s/n}

// WebGL
let gl;
function mkShader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s}
function mkProg(vs,fs,defs=''){
  const head='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;\n'+defs.split(' ').filter(Boolean).map(d=>'#define '+d+' 1\n').join('');
  const p=gl.createProgram(),a=mkShader(gl.VERTEX_SHADER,head+vs),b=mkShader(gl.FRAGMENT_SHADER,head+fs);
  gl.attachShader(p,a);gl.attachShader(p,b);
  ['aP','aN','aC','aUV','aB','iA','iB'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('shader '+defs+': '+(gl.getShaderInfoLog(a)||'')+(gl.getShaderInfoLog(b)||'')+(gl.getProgramInfoLog(p)||''));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
  for(let i=0;i<n;i++){const q=gl.getActiveUniform(p,i);u[q.name.replace('[0]','')]={l:gl.getUniformLocation(p,q.name),t:q.type}}
  return{p,u,set(o){for(const k in o){const q=u[k];if(!q)continue;const v=o[k];
    switch(q.t){case gl.FLOAT:gl.uniform1f(q.l,v);break;case gl.FLOAT_VEC2:gl.uniform2fv(q.l,v);break;case gl.FLOAT_VEC3:gl.uniform3fv(q.l,v);break;case gl.FLOAT_VEC4:gl.uniform4fv(q.l,v);break;
      case gl.FLOAT_MAT4:gl.uniformMatrix4fv(q.l,false,v);break;default:gl.uniform1i(q.l,v)}}return this}};
}
function mkTex(w,h,ifmt,fmt,type,data,o={}){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  gl.texImage2D(gl.TEXTURE_2D,0,ifmt,w,h,0,fmt,type,data);
  const f=o.filter||gl.LINEAR;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,o.mip?gl.LINEAR_MIPMAP_LINEAR:f);
  const w2=o.repeat?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w2);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w2);
  if(o.cmp){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)}
  if(o.mip){gl.generateMipmap(gl.TEXTURE_2D);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4)}
  return t}
function mkFBO(w,h,depth){const f=gl.createFramebuffer(),t=mkTex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);let r=null;
  if(depth){r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r)}
  return{f,t,w,h,free(){gl.deleteFramebuffer(f);gl.deleteTexture(t);if(r)gl.deleteRenderbuffer(r)}}}
function mkShadow(s){const f=gl.createFramebuffer(),t=mkTex(s,s,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null,{cmp:1});gl.bindFramebuffer(gl.FRAMEBUFFER,f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT);return{f,t,s,m:M4.id()}}

// 材质编号
const MAT={stone:0,rock:1,plain:2,glow:3,roof:4,mount:5,skin:6,cloth:7,metal:8,wood:9};

// 网格构建器：位置12 法线4 颜色4 uv8 骨骼4 = 32 字节
class Mesh{
  constructor(){this.p=[];this.n=[];this.c=[];this.uv=[];this.b=[];this.mt=[];this.i=[];this.hit=[];
    this.m=M4.id();this.st=[];this.col=[1,1,1];this.mat=0;this.bone=0;this.bone2=0;this.w=null;this.solid=true;this.ao=null;this.jit=0;this.R=rng(5)}
  push(...ms){this.st.push(this.m);for(const m of ms)this.m=M4.mul(this.m,m);return this}
  pop(){this.m=this.st.pop();return this}
  set(col,mat){this.col=col;if(mat!==undefined)this.mat=mat;return this}
  v(p,n,u=0,v=0,col){const q=M4.pt(this.m,p),d=norm(M4.dir(this.m,n));const k=this.p.length/3;this.p.push(q[0],q[1],q[2]);this.n.push(d[0],d[1],d[2]);
    const c=col||this.col;const a=this.ao?this.ao(q,d):1;this.c.push(c[0],c[1],c[2],a);this.uv.push(u,v);this.mt.push(this.mat);
    const w=this.w?this.w(p):0;this.b.push(this.bone,this.bone2,w);return k}
  tri(a,b,c){this.i.push(a,b,c);this.hit.push((this.solid?1:0)|(this.det?2:0))}
  // 平面多边形（凸），自动法线
  poly(pts,uvf){let n=[0,0,0];const o=pts[0];for(let i=1;i<pts.length-1;i++)n=add(n,cross(sub(pts[i],o),sub(pts[i+1],o)));n=norm(n);
    const t=Math.abs(n[1])>.8?[1,0,0]:norm(cross([0,1,0],n)),b=cross(n,t);
    const k=pts.map(p=>uvf?this.v(p,n,...uvf(p)):this.v(p,n,dot(p,t),Math.abs(n[1])>.8?dot(p,b):p[1]));for(let i=1;i<k.length-1;i++)this.tri(k[0],k[i],k[i+1])}
  // 倒角方块，(x,y,z) 为底面中心
  box(x,y,z,sx,sy,sz,bv=0){const a=sx/2,c=sz/2,h=sy;
    if(!bv){const k=this.skip||0,P=(i,j,k)=>[x+i*a,y+(j>0?h:0),z+k*c];let f;if(this.mat==9&&Math.max(sx,sz)>sy){const o=(x*3.7+z*5.1+y*2.3)%7;f=sx>=sz?p=>[p[1]+p[2]+o,p[0]]:p=>[p[1]+p[0]+o,p[2]]}
      const q=[[P(-1,1,1),P(1,1,1),P(1,1,-1),P(-1,1,-1)],[P(-1,-1,-1),P(1,-1,-1),P(1,-1,1),P(-1,-1,1)],[P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1)],[P(1,-1,-1),P(-1,-1,-1),P(-1,1,-1),P(1,1,-1)],[P(1,-1,1),P(1,-1,-1),P(1,1,-1),P(1,1,1)],[P(-1,-1,-1),P(-1,-1,1),P(-1,1,1),P(-1,1,-1)]];
      for(let e=0;e<6;e++)if(!(k>>e&1))this.poly(q[e],f);return}
    const b=Math.min(bv,a*.9,c*.9,h*.45);
    const P=(ax,i,j,k)=>[x+i*(ax==0?a:a-b),y+h/2+j*(ax==1?h/2:h/2-b),z+k*(ax==2?c:c-b)];
    for(const s of[-1,1]){const f=q=>this.poly(s>0?q:q.reverse());
      f([P(1,-1,s,1),P(1,1,s,1),P(1,1,s,-1),P(1,-1,s,-1)]);f([P(2,-1,-1,s),P(2,1,-1,s),P(2,1,1,s),P(2,-1,1,s)]);f([P(0,s,-1,1),P(0,s,-1,-1),P(0,s,1,-1),P(0,s,1,1)])}
    const out=q=>{const m=q.reduce(add).map(v=>v/q.length),n=cross(sub(q[1],q[0]),sub(q[2],q[0])),o=[m[0]-x,m[1]-y-h/2,m[2]-z];this.poly(dot(n,o)<0?q.reverse():q)};
    const sv=this.solid;this.solid=false;
    for(const s of[-1,1])for(const t of[-1,1]){
      out([P(0,s,t,-1),P(1,s,t,-1),P(1,s,t,1),P(0,s,t,1)]);out([P(2,-1,s,t),P(1,-1,s,t),P(1,1,s,t),P(2,1,s,t)]);out([P(0,s,-1,t),P(2,s,-1,t),P(2,s,1,t),P(0,s,1,t)]);
      for(const r of[-1,1])out([P(0,s,t,r),P(1,s,t,r),P(2,s,t,r)])}
    this.solid=sv}
  // 旋转体：剖面 [[半径,高度,可选颜色]]，flat 表示硬棱
  lathe(pr,seg=16,o={}){const a0=o.a0||0,a1=o.a1??TAU,sx=o.sx||1,sz=o.sz||1,big=this.mat==4||this.mat==13,R=big?Math.max(...pr.map(q=>q[0]))*(this.mat==4?1:.92):o.r||1;
    const ring=(q,nr,ny)=>{const k=[];for(let i=0;i<=seg;i++){const a=a0+(a1-a0)*i/seg,c=Math.cos(a),s=Math.sin(a);k.push(this.v([c*q[0]*sx,q[1],s*q[0]*sz],[c*nr/sx,ny,s*nr/sz],a*(big?R:Math.max(R,Math.abs(q[0]))),q[1],q[2]))}return k};
    const segN=j=>{const d=[pr[j+1][0]-pr[j][0],pr[j+1][1]-pr[j][1]],l=Math.hypot(...d)||1;return[d[1]/l,-d[0]/l]};
    let prev=null;
    for(let j=0;j<pr.length-1;j++){const n=segN(j);let a=n,b=n;
      if(!o.flat){if(j>0){const m=segN(j-1);if(m[0]*n[0]+m[1]*n[1]>(o.crease??.5))a=[(m[0]+n[0])/2,(m[1]+n[1])/2]}if(j<pr.length-2){const m=segN(j+1);if(m[0]*n[0]+m[1]*n[1]>(o.crease??.5))b=[(m[0]+n[0])/2,(m[1]+n[1])/2]}}
      const A=ring(pr[j],a[0],a[1]),B=ring(pr[j+1],b[0],b[1]);
      for(let i=0;i<seg;i++){if(pr[j][0]>1e-4)this.tri(A[i],B[i],A[i+1]);if(pr[j+1][0]>1e-4)this.tri(A[i+1],B[i],B[i+1])}}}
  ball(x,y,z,rx,ry=rx,rz=rx,s=12,t=8){this.push(M4.t(x,y,z),M4.s(rx,ry,rz));const p=[];for(let i=0;i<=t;i++){const a=-Math.PI/2+Math.PI*i/t;p.push([Math.max(0,Math.cos(a)),Math.sin(a)])}
    // 椭球法线近似：先按球算，再除以缩放
    const n0=this.n.length;this.lathe(p,s,{crease:-1});for(let k=n0;k<this.n.length;k+=3){}this.pop();this._fixN(n0,rx,ry,rz)}
  _fixN(k0,rx,ry,rz){const m=this.m;for(let k=k0;k<this.n.length;k+=3){let d=[this.n[k],this.n[k+1],this.n[k+2]];let l=[m[0]*d[0]+m[1]*d[1]+m[2]*d[2],m[4]*d[0]+m[5]*d[1]+m[6]*d[2],m[8]*d[0]+m[9]*d[1]+m[10]*d[2]];
      l=[l[0]/(rx*rx),l[1]/(ry*ry),l[2]/(rz*rz)];l=norm(M4.dir(m,l));this.n[k]=l[0];this.n[k+1]=l[1];this.n[k+2]=l[2]}}
  // 两点间的圆台
  limb(a,b,r0,r1,seg=8,round=true){const d=sub(b,a),L=len(d),y=norm(d),x=norm(cross(Math.abs(y[1])>.9?[0,0,1]:[0,1,0],y)),z=cross(x,y);
    this.push(M4.basis(x,y,z,a));const p=[];if(round)for(let i=0;i<=3;i++){const t=Math.PI/2*(1-i/3);p.push([Math.cos(t)*r0,-Math.sin(t)*r0])}else p.push([0,0],[r0,0]);
    if(round)for(let i=0;i<=3;i++){const t=Math.PI/2*i/3;p.push([Math.cos(t)*r1,L+Math.sin(t)*r1])}else p.push([r1,L],[0,L]);this.lathe(p,seg,{crease:round?-1:.5});this.pop()}
  // 沿曲线的管子
  tube(pts,rad,seg=6){let pr=null;for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],y=norm(sub(b,a)),x=norm(cross(Math.abs(y[1])>.95?[0,0,1]:[0,1,0],y)),z=cross(x,y),r=typeof rad=='function'?rad(i/(pts.length-1)):rad,k=[];
      for(let j=0;j<=seg;j++){const t=TAU*j/seg,n=add(mulS(x,Math.cos(t)),mulS(z,Math.sin(t)));k.push(this.v(add(pts[i],mulS(n,r)),n,t*r,i))}
      if(pr)for(let j=0;j<seg;j++){this.tri(pr[j],k[j],pr[j+1]);this.tri(pr[j+1],k[j],k[j+1])}pr=k}}
  // 带拱洞的墙，中心在原点，朝 +z
  arch(w,h,t,r,sp,n=10){const f=t/2,q=(a,b,c,d)=>{this.poly([a,b,c,d])};
    const F=(x0,y0,x1,y1)=>{q([x0,y0,f],[x1,y0,f],[x1,y1,f],[x0,y1,f]);q([x1,y0,-f],[x0,y0,-f],[x0,y1,-f],[x1,y1,-f])};
    F(-w/2,0,-r,h);F(r,0,w/2,h);
    for(let i=0;i<n;i++){const a=Math.PI*(1-i/n),b=Math.PI*(1-(i+1)/n),x0=Math.cos(a)*r,y0=sp+Math.sin(a)*r,x1=Math.cos(b)*r,y1=sp+Math.sin(b)*r;
      q([x0,y0,f],[x1,y1,f],[x1,h,f],[x0,h,f]);q([x1,y1,-f],[x0,y0,-f],[x0,h,-f],[x1,h,-f]);q([x0,y0,-f],[x1,y1,-f],[x1,y1,f],[x0,y0,f])}
    q([-r,0,f],[-r,0,-f],[-r,sp,-f],[-r,sp,f]);q([r,0,-f],[r,0,f],[r,sp,f],[r,sp,-f]);
    q([-w/2,h,f],[w/2,h,f],[w/2,h,-f],[-w/2,h,-f]);q([w/2,0,f],[w/2,0,-f],[w/2,h,-f],[w/2,h,f]);q([-w/2,0,-f],[-w/2,0,f],[-w/2,h,f],[-w/2,h,-f])}
  // 凸多面体岩石：随机平面切割方块
  rock(x,y,z,sx,sy,sz,R,cuts=16,up=0){
    let faces=[];const B=1;const P=(i,j,k)=>[i*B,j*B,k*B];
    const add4=(a,b,c,d)=>faces.push([a,b,c,d]);
    add4(P(-1,1,1),P(1,1,1),P(1,1,-1),P(-1,1,-1));add4(P(-1,-1,-1),P(1,-1,-1),P(1,-1,1),P(-1,-1,1));add4(P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1));
    add4(P(1,-1,-1),P(-1,-1,-1),P(-1,1,-1),P(1,1,-1));add4(P(1,-1,1),P(1,-1,-1),P(1,1,-1),P(1,1,1));add4(P(-1,-1,-1),P(-1,-1,1),P(-1,1,1),P(-1,1,-1));
    for(let c=0;c<cuts;c++){let n=norm([R()*2-1,(R()*2-1)*(c<cuts*.55?.35:1.1)+up,R()*2-1]);const d=.74+R()*.3+(c>cuts*.7?.12:0);
      const nf=[],cap=[];
      for(const f of faces){const o=[];for(let i=0;i<f.length;i++){const a=f[i],b=f[(i+1)%f.length],da=dot(n,a)-d,db=dot(n,b)-d;if(da<=0)o.push(a);if(da*db<0){const q=add(a,mulS(sub(b,a),da/(da-db)));o.push(q);cap.push(q)}}if(o.length>2)nf.push(o)}
      if(cap.length>2){const m=mulS(cap.reduce(add),1/cap.length),u=norm(Math.abs(n[1])>.9?cross(n,[1,0,0]):cross(n,[0,1,0])),w=cross(n,u);cap.sort((a,b)=>Math.atan2(dot(sub(a,m),w),dot(sub(a,m),u))-Math.atan2(dot(sub(b,m),w),dot(sub(b,m),u)));
        const o=[cap[0]];for(const q of cap)if(len(sub(q,o[o.length-1]))>1e-3)o.push(q);if(o.length>2&&len(sub(o[0],o[o.length-1]))<1e-3)o.pop();if(o.length>2){const nn=cross(sub(o[1],o[0]),sub(o[2],o[0]));if(dot(nn,n)<0)o.reverse();nf.push(o)}}
      faces=nf}
    this.push(M4.t(x,y,z),M4.ry(R()*TAU));for(const f of faces)this.poly(f.map(p=>[p[0]*sx,p[1]*sy,p[2]*sz]));this.pop()}
  // 打包到 GPU，cell>0 时按格子切块方便剔除
  build(cell=0){const nv=this.p.length/3,buf=new ArrayBuffer(nv*32),f=new Float32Array(buf),b=new Int8Array(buf),u=new Uint8Array(buf);
    for(let i=0;i<nv;i++){f[i*8]=this.p[i*3];f[i*8+1]=this.p[i*3+1];f[i*8+2]=this.p[i*3+2];const o=i*32;
      b[o+12]=this.n[i*3]*127;b[o+13]=this.n[i*3+1]*127;b[o+14]=this.n[i*3+2]*127;b[o+15]=this.mt[i];
      for(let k=0;k<4;k++)u[o+16+k]=clamp(this.c[i*4+k])*255;f[i*8+5]=this.uv[i*2];f[i*8+6]=this.uv[i*2+1];
      u[o+28]=this.b[i*3];u[o+29]=this.b[i*3+1];u[o+30]=this.b[i*3+2]*255}
    const cells=new Map(),I=this.i,P=this.p;
    for(let t=0;t<I.length;t+=3){const a=I[t]*3,x=P[a],z=P[a+2],dt=this.hit[t/3]>>1,g=dt?cell*.36:cell,k=cell?(Math.floor(x/g)*1000+Math.floor(z/g))*2+dt:0;let c=cells.get(k);if(!c)cells.set(k,c={d:dt,i:[],lo:[1e9,1e9,1e9],hi:[-1e9,-1e9,-1e9]});
      for(let j=0;j<3;j++){const v=I[t+j];c.i.push(v);for(let q=0;q<3;q++){const w=P[v*3+q];if(w<c.lo[q])c.lo[q]=w;if(w>c.hi[q])c.hi[q]=w}}}
    const idx=new Uint32Array(I.length);let o=0;const parts=[];for(const c of[...cells.values()].sort((a,b)=>a.d-b.d)){idx.set(c.i,o);parts.push({o:o*4,n:c.i.length,d:c.d,lo:c.lo,hi:c.hi});o+=c.i.length}
    const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);meshAttribs();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);const ib=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING),vb=gl.getParameter(gl.ARRAY_BUFFER_BINDING);gl.bindVertexArray(null);
    return{vao,parts,n:idx.length,free(){gl.deleteVertexArray(vao);gl.deleteBuffer(ib);gl.deleteBuffer(vb)}}}
}
function meshAttribs(){
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.BYTE,false,32,12);
  gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,32,16);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.FLOAT,false,32,20);
  gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,false,32,28)}

// 三角形碰撞网格
class Collider{
  constructor(ms,cell=4){this.cell=cell;this.g=new Map();const T=[];for(const m of ms)for(let t=0;t<m.i.length;t+=3)if(m.hit[t/3]&1)for(let j=0;j<3;j++){const v=m.i[t+j]*3;T.push(m.p[v],m.p[v+1],m.p[v+2])}
    this.T=new Float32Array(T);this.mt=-1;const K=[];for(const m of ms)for(let t=0;t<m.i.length;t+=3)if(m.hit[t/3]&1)K.push(m.mt?m.mt[m.i[t]]:0);this.K=new Uint8Array(K);const n=T.length/9;this.vis=new Uint32Array(n);this.tick=0;
    for(let i=0;i<n;i++){const o=i*9,x0=Math.min(T[o],T[o+3],T[o+6]),x1=Math.max(T[o],T[o+3],T[o+6]),z0=Math.min(T[o+2],T[o+5],T[o+8]),z1=Math.max(T[o+2],T[o+5],T[o+8]);
      for(let a=Math.floor(x0/cell);a<=Math.floor(x1/cell);a++)for(let b=Math.floor(z0/cell);b<=Math.floor(z1/cell);b++){const k=a*8192+b;let c=this.g.get(k);if(!c)this.g.set(k,c=[]);c.push(i)}}}
  // 球体推出；返回最大向上法线
  push(p,r){const T=this.T,C=this.cell;let up=-1,hit=false;this.tick++;this.mt=-1;
    for(let a=Math.floor((p[0]-r)/C);a<=Math.floor((p[0]+r)/C);a++)for(let b=Math.floor((p[2]-r)/C);b<=Math.floor((p[2]+r)/C);b++){const c=this.g.get(a*8192+b);if(!c)continue;
      for(const i of c){if(this.vis[i]==this.tick)continue;this.vis[i]=this.tick;const o=i*9;
        if(Math.min(T[o+1],T[o+4],T[o+7])>p[1]+r||Math.max(T[o+1],T[o+4],T[o+7])<p[1]-r)continue;
        const q=closest(T,o,p),dx=p[0]-q[0],dy=p[1]-q[1],dz=p[2]-q[2],d=dx*dx+dy*dy+dz*dz;
        if(d<r*r&&d>1e-9){const l=Math.sqrt(d),k=(r-l)/l;p[0]+=dx*k;p[1]+=dy*k;p[2]+=dz*k;hit=true;if(dy/l>up){up=dy/l;this.mt=this.K[i]}}}}
    return hit?up:-2}
}
function closest(T,o,p){const ax=T[o],ay=T[o+1],az=T[o+2],bx=T[o+3]-ax,by=T[o+4]-ay,bz=T[o+5]-az,cx=T[o+6]-ax,cy=T[o+7]-ay,cz=T[o+8]-az,px=p[0]-ax,py=p[1]-ay,pz=p[2]-az;
  const d1=bx*px+by*py+bz*pz,d2=cx*px+cy*py+cz*pz;if(d1<=0&&d2<=0)return[ax,ay,az];
  const bb=bx*bx+by*by+bz*bz,bc=bx*cx+by*cy+bz*cz,cc=cx*cx+cy*cy+cz*cz,d3=d1-bb,d4=d2-bc;if(d3>=0&&d4<=d3)return[ax+bx,ay+by,az+bz];
  const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0){const v=d1/(d1-d3);return[ax+bx*v,ay+by*v,az+bz*v]}
  const d5=d1-bc,d6=d2-cc;if(d6>=0&&d5<=d6)return[ax+cx,ay+cy,az+cz];
  const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0){const w=d2/(d2-d6);return[ax+cx*w,ay+cy*w,az+cz*w]}
  const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0){const w=(d4-d3)/((d4-d3)+(d5-d6));return[ax+bx+(cx-bx)*w,ay+by+(cy-by)*w,az+bz+(cz-bz)*w]}
  const D=1/(va+vb+vc),v=vb*D,w=vc*D;return[ax+bx*v+cx*w,ay+by*v+cy*w,az+bz*v+cz*w]}
