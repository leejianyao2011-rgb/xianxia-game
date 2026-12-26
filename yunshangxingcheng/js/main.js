// 主循环：渲染、操作、镜头
const Q=new URLSearchParams(location.search),$=id=>document.getElementById(id);
const cv=$('c');
let PR={},TX={},FB={},SH=[],GEO={},W,TOWN,HERO,world,mesh={},ready=false;
const cam={p:[0,30,170],t:[0,0,0],fov:.96,yaw:Math.PI,pitch:.20,dist:6.2,V:null,P:null,VP:null};
const S={time:0,dusk:0,duskT:0,scale:1,refl:true,gn:170,fn:112,mode:'title',ui:true,q:'auto',frame:0};
const pl={p:[0,12.4,112],v:[0,0,0],yaw:Math.PI,ground:false,en:1,fly:0,glide:false,flying:false,jumpT:0,bank:0,onTown:false,air:0};
const DAY={sun:[-.52,.60,.56],uSunCol:[1.09,1.05,.93],uShCol:[.58,.73,.86],uSkyTop:[.10,.47,.84],uSkyMid:[.30,.70,.94],uSkyHor:[.76,.92,.96],uFogCol:[.62,.83,.95],uFogSun:[.98,.97,.88]};
const DUS={sun:[-.80,.31,.42],uSunCol:[1.24,.93,.68],uShCol:[.60,.58,.80],uSkyTop:[.30,.42,.80],uSkyMid:[.60,.58,.86],uSkyHor:[.99,.77,.79],uFogCol:[.79,.69,.86],uFogSun:[1.02,.74,.58]};
let U={};
function palette(){const k=S.dusk,o={};for(const n in DAY)if(n!='sun')o[n]=mix3(DAY[n],DUS[n],k);o.uSun=norm(mix3(DAY.sun,DUS.sun,k));o.uDusk=k;o.uTime=S.time;U=o}

const status=(t,f)=>{$('lt').textContent=t;$('lb').style.width=(f*100|0)+'%'};
const tick=()=>new Promise(r=>setTimeout(r,16));
async function boot(){
  gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!Q.get('t')});
  if(!gl){status('这个浏览器不支持 WebGL2，打不开 3D 画面',0);return}
  status('调颜料',.05);await tick();
  const sm={uBrush:0,uS0:1,uS1:2,uS2:3,uHgt:4,uNrm:5,uCtl:6,uLeaf:7,uCloud:8,uRefl:9,uT:10,uB:11,uFlora:13};
  const P=(n,v,f,d)=>{const p=mkProg(v,f,d);gl.useProgram(p.p);p.set(sm);PR[n]=p};
  P('st',VS_STATIC,FS_STATIC);P('stC',VS_STATIC,FS_STATIC,'CLIP');P('stD',VS_STATIC,FS_DEPTH);await tick();
  P('sk',VS_STATIC,FS_STATIC,'SKIN');P('skC',VS_STATIC,FS_STATIC,'SKIN CLIP');P('skD',VS_STATIC,FS_DEPTH,'SKIN');await tick();
  P('te',VS_TERRAIN,FS_TERRAIN);P('teC',VS_TERRAIN,FS_TERRAIN,'CLIP');P('tr',VS_TREE,FS_TREE);P('trC',VS_TREE,FS_TREE,'CLIP');P('trD',VS_TREE,FS_TREE,'DEPTH');await tick();
  P('gr',VS_GRASS,FS_GRASS);P('fl',VS_FLORA,FS_FLORA);P('pt',VS_PET,FS_PET);P('sky',VS_FULL,FS_SKY);P('wa',VS_WATER,FS_WATER);P('cb',VS_FULL,FS_CLOUDBAKE);P('cl',VS_CLOUD,FS_CLOUD);P('clC',VS_CLOUD,FS_CLOUD,'CLIP');
  P('fx',VS_FX,FS_FX);P('fxC',VS_FX,FS_FX,'CLIP');P('mo',VS_MOTE,FS_MOTE);P('bi',VS_BIRD,FS_BIRD);P('br',VS_FULL,FS_BRIGHT);P('bl',VS_FULL,FS_BLUR);P('po',VS_FULL,FS_POST);
  status('画笔触',.15);await tick();TX.brush=brushTexture();TX.leaf=leafTexture();TX.flora=floraTexture();
  status('堆山挖湖',.28);await tick();bakeHeight();status('铺路种草',.45);await tick();
  TX.hgt=mkTex(HN,HN,gl.R16F,gl.RED,gl.FLOAT,HM);
  const nm=new Uint8Array(HN*HN*4);for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){const g=(a,b)=>HM[clamp(b,0,HN-1)*HN+clamp(a,0,HN-1)];const n=norm([g(i-1,j)-g(i+1,j),4,g(i,j-1)-g(i,j+1)]);const o=(j*HN+i)*4;nm[o]=(n[0]*.5+.5)*255;nm[o+1]=(n[2]*.5+.5)*255}
  TX.nrm=mkTex(HN,HN,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,nm);TX.ctl=bakeControl();
  status('砌花园和高墙',.56);await tick();world=buildWorld();mesh.w=world.m.build(110);mesh.falls=world.falls.build();S.tris=world.m.i.length/3;
  world.col=new Collider([world.m,world.ghost]);
  // 花树下的草矮一些，落花才看得见
  for(const t of world.trees)if(t.k==6){const r=5.6*t.s;for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){const d=Math.hypot(i,j)/r;if(d>1)continue;const o=((t.z+j+512|0)*1024+(t.x+i+512|0))*4;if(CTL[o]>150)CTL[o]=mix(118,CTL[o],sst(.45,1,d))}}
  gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,TX.ctl);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,1024,1024,gl.RGBA,gl.UNSIGNED_BYTE,CTL);world.m=world.ghost=world.falls=null;
  status('立起雪山',.70);await tick();mesh.far=buildFar().build(1400);
  status('造行走小镇',.80);await tick();TOWN=buildTown();INTER.push({id:INTER.length,name:'动力舱',town:true,lp:CABIN.use,p:[0,0,0],r:3,on:false});mesh.town=TOWN.m.build();S.townTris=TOWN.m.i.length/3;TOWN.m=null;TOWN.bones=new Float32Array(32*16);
  status('缝主角的衣服',.90);await tick();const hm=buildHero();mesh.hero=hm.build();S.heroTris=hm.i.length/3;HERO=new Hero();
  City.init();People.init();Journal.init();Shrine.init();
  terrainGeo();treeGeo();cloudGeo();miscGeo();
  SH=[mkShadow(1536),mkShadow(2048),mkShadow(1024)];
  bindTex();status('放云',.95);await tick();bakeClouds();
  palette();animTown(TOWN,S.mode==='title'?0:S.time-(S.departure||0),TOWN.bones);staticShadow();resize();
  status('撒野花',.98);await tick();{const m=S.mode;S.mode='play';for(let i=0;i<9;i++)updateSectors(true);S.mode=m}
  cam.yaw=Math.PI;HERO.on('step',onStep);HERO.animate(.016,{ground:true,speed:0,vy:0,bank:0});
  ready=true;$('load').classList.add('off');$('title').classList.remove('off');
  if(!Q.get('t'))requestAnimationFrame(loop);
}
function bindTex(){const b=(u,t)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t)};b(0,TX.brush);b(1,SH[0].t);b(2,SH[1].t);b(3,SH[2].t);b(4,TX.hgt);b(5,TX.nrm);b(6,TX.ctl);b(7,TX.leaf);b(13,TX.flora);if(TX.cloud)b(8,TX.cloud);if(FB.refl)b(9,FB.refl.t);gl.activeTexture(gl.TEXTURE10)}

// ---------- 几何准备 ----------
function terrainGeo(){const n=32,v=[],ix=[];const id=(i,j)=>j*(n+1)+i;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)v.push(i*2,j*2,0);
  const edge=[];for(let i=0;i<=n;i++)edge.push([i,0],[i,n],[0,i],[n,i]);const sk=new Map();for(const[i,j]of edge){const k=id(i,j);if(!sk.has(k)){sk.set(k,v.length/3);v.push(i*2,j*2,5)}}
  const lods=[];for(const s of[1,2,4]){const o=ix.length;for(let j=0;j<n;j+=s)for(let i=0;i<n;i+=s){const a=id(i,j),b=id(i+s,j),c=id(i,j+s),d=id(i+s,j+s);ix.push(a,c,b,b,c,d)}
    for(let i=0;i<n;i+=s)for(const[a,b]of[[id(i,0),id(i+s,0)],[id(i,n),id(i+s,n)],[id(0,i),id(0,i+s)],[id(n,i),id(n,i+s)]])ix.push(a,b,sk.get(a),b,sk.get(b),sk.get(a));lods.push({o:o*2,n:ix.length-o})}
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.enableVertexAttribArray(5);gl.vertexAttribDivisor(5,1);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
  const ch=[];for(let b=0;b<16;b++)for(let a=0;a<16;a++){let lo=1e9,hi=-1e9;for(let j=0;j<=32;j+=2)for(let i=0;i<=32;i+=2){const h=HM[(b*32+j)*HN+a*32+i];lo=Math.min(lo,h);hi=Math.max(hi,h)}ch.push({x:-512+a*64,z:-512+b*64,lo:[-512+a*64,lo-4,-512+b*64],hi:[-448+a*64,hi+1,-448+b*64]})}
  GEO.te={vao,ib,lods,ch}}
function treeGeo(){GEO.tp=[0,1,2,3,4,5].map(k=>[0,1,2].map(l=>treeProto(k,l)));GEO.ti=gl.createBuffer();const R=rng(9);
  const pick=t=>t.k!=0||t.s<.6?t.k:[0,0,4,5,5][R()*5|0];GEO.trees=world.trees.map(t=>t.k==6?{k:t.s>1?5:0,x:t.x,y:t.y,z:t.z,s:t.s,rot:R()*TAU,hue:2,sx:1,ph:R()}:({k:pick(t),x:t.x,y:t.y,z:t.z,s:t.s,rot:R()*TAU,hue:R()*R(),sx:.88+R()*.24,ph:R()}));petalInit(GEO.trees);GEO.tt=TOWN.trees.map(t=>({k:t.k,p:t.p,s:t.s,rot:R()*TAU,hue:R()*.3,sx:1,ph:R()}));GEO.ta=new Float32Array((GEO.trees.length+1200)*8)}
function cloudGeo(){const R=rng(31),c=[];
  for(let i=0;i<27;i++){const a=(i+R()*.7)/27*TAU,r=1000+R()*1700,s=(230+R()*300)*(Math.cos(a-4.88)>.93||Math.cos(a-4.02)>.90?.55:1);c.push([Math.cos(a)*r,(Math.cos(a-4.88)>.93||Math.cos(a-4.02)>.90?s*.35:70+s*.45+R()*R()*420),Math.sin(a)*r,s,R()*8|0,.72+R()*.3,1])}
  for(let i=0;i<9;i++){const a=R()*TAU,r=360+R()*380,s=46+R()*62;c.push([Math.cos(a)*r,100+R()*150,Math.sin(a)*r,s,R()*8|0,.75,.97])}
  // 花园四周的低雾
  for(const[x,y,z,s]of[[-64,36,-150,30],[72,40,-158,34],[150,146,-268,44],[112,150,-340,50],[215,150,-350,46],[-150,44,-100,24]])c.push([x,y,z,s,R()*8|0,.72,.80]);
  GEO.clouds=c;GEO.cb=gl.createBuffer();const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,-1,0,1,1,0,-1,1,0]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,GEO.cb);for(const[l,o]of[[5,0],[6,16]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,o);gl.vertexAttribDivisor(l,1)}GEO.cv=vao;GEO.ca=new Float32Array(160*8)}
const DRAFTS=[[0,8,4.4,2,72],[30,-62,4,53,150],[-36,196,4.5,1,84]];
function miscGeo(){GEO.empty=gl.createVertexArray();{const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,PET.buf.byteLength,gl.DYNAMIC_DRAW);for(const[l,o]of[[5,0],[6,16]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,o);gl.vertexAttribDivisor(l,1)}GEO.pt={v,b}}
  const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());const w=[];const r=[0,40,300,1500,5200];for(let k=0;k<4;k++)for(let i=0;i<24;i++){const a=TAU*i/24,b=TAU*(i+1)/24,p=(q,t)=>[Math.cos(t)*q,0,Math.sin(t)*q];w.push(...p(r[k],a),...p(r[k+1],a),...p(r[k+1],b),...p(r[k],a),...p(r[k+1],b),...p(r[k],b))}gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(w),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);GEO.wa={v,n:w.length/3};
  const m=new Mesh();for(const[x,z,R,a,b]of DRAFTS){m.push(M4.t(x,0,z));for(const q of[1,.62]){const k=m.c.length;const p=[];for(let i=0;i<=8;i++)p.push([R*q*(1+i*.05),mix(a,b,i/8),[1,1,1]]);const n0=m.p.length/3;m.lathe(p,14);for(let i=n0;i<m.p.length/3;i++){const t=(m.p[i*3+1]-a)/(b-a);m.c[i*4+3]=sst(0,.08,t)*sst(1,.6,t)}}m.pop()}mesh.draft=m.build();
  // 动态条带：飘带用静态格式，拖尾用特效格式
  const dyn=n=>{const vao=gl.createVertexArray(),b=gl.createBuffer(),buf=new ArrayBuffer(n*32);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,buf.byteLength,gl.DYNAMIC_DRAW);meshAttribs();return{vao,b,buf,f:new Float32Array(buf),i:new Int8Array(buf),u:new Uint8Array(buf),n:0}};
  GEO.rib=dyn(CR*(CW*2+2));GEO.trail=dyn(400);GEO.tr=[0,1].map(()=>[]);for(const k of INTER)if(k.beam){const q=new Mesh();q.push(M4.t(...k.beam));const p=[];for(let i=0;i<=6;i++)p.push([.55+i*.05,i*14,[1,1,1]]);q.lathe(p,10);q.lathe(p.map(a=>[a[0]*2.4,a[1],a[2]]),12);for(let i=0;i<q.p.length/3;i++)q.c[i*4+3]=Math.pow(1-(q.p[i*3+1]-k.beam[1])/84,1.5)*(i<77?1:.45);q.pop();k.mesh=q.build()}
  gl.bindVertexArray(null)}
function dv(d,p,n,c,a,mat,u=0,v=0){const o=d.n*8,b=d.n*32;d.f[o]=p[0];d.f[o+1]=p[1];d.f[o+2]=p[2];d.i[b+12]=n[0]*127;d.i[b+13]=n[1]*127;d.i[b+14]=n[2]*127;d.i[b+15]=mat;d.u[b+16]=c[0]*255;d.u[b+17]=c[1]*255;d.u[b+18]=c[2]*255;d.u[b+19]=a*255;d.f[o+5]=u;d.f[o+6]=v;d.n++}
function bakeClouds(){const w=1536,h=768;const f=mkFBO(w,h,false);bindTex();gl.bindFramebuffer(gl.FRAMEBUFFER,f.f);gl.viewport(0,0,w,h);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(PR.cb.p);gl.bindVertexArray(GEO.empty);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,f.t);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);TX.cloud=f.t;gl.activeTexture(gl.TEXTURE10);gl.enable(gl.DEPTH_TEST)}

// ---------- 帧缓冲 ----------
let MS=null;
function resize(){const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight;const dpr=Math.min(devicePixelRatio||1,2.2);let W0=w*dpr,H0=h*dpr;const cap=S.q=='low'?1.0e6:2.15e6,k=Math.min(1,Math.sqrt(cap/(W0*H0)))*S.scale;const X=Math.max(320,Math.round(W0*k)),Y=Math.max(180,Math.round(H0*k));
  if(FB.w==X&&FB.h==Y)return;FB.w=X;FB.h=Y;cv.width=X;cv.height=Y;for(const n of['main','b1','b2','refl'])if(FB[n])FB[n].free();if(MS){gl.deleteFramebuffer(MS.f);gl.deleteRenderbuffer(MS.c);gl.deleteRenderbuffer(MS.d)}
  gl.activeTexture(gl.TEXTURE12);FB.main=mkFBO(X,Y,false);const bx=X>>2,by=Y>>2;FB.b1=mkFBO(bx,by,false);FB.b2=mkFBO(bx,by,false);FB.refl=mkFBO(Math.round(X*.42),Math.round(Y*.42),true);
  const s=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));MS={f:gl.createFramebuffer(),c:gl.createRenderbuffer(),d:gl.createRenderbuffer()};gl.bindFramebuffer(gl.FRAMEBUFFER,MS.f);
  gl.bindRenderbuffer(gl.RENDERBUFFER,MS.c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.RGBA8,X,Y);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,MS.c);
  gl.bindRenderbuffer(gl.RENDERBUFFER,MS.d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.DEPTH_COMPONENT24,X,Y);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,MS.d);bindTex()}

// ---------- 剔除 ----------
function planes(m){const r=i=>[m[i],m[4+i],m[8+i],m[12+i]],a=r(3),o=[];for(let i=0;i<3;i++){const b=r(i);o.push(a.map((v,k)=>v+b[k]),a.map((v,k)=>v-b[k]))}return o}
function boxIn(P,lo,hi){for(const p of P)if(p[0]*(p[0]>0?hi[0]:lo[0])+p[1]*(p[1]>0?hi[1]:lo[1])+p[2]*(p[2]>0?hi[2]:lo[2])+p[3]<0)return false;return true}
function sphIn(P,x,y,z,r){for(const p of P){const l=p.l||(p.l=Math.hypot(p[0],p[1],p[2]));if(p[0]*x+p[1]*y+p[2]*z+p[3]<-r*l)return false}return true}
const use=(n,o)=>{const p=PR[n];gl.useProgram(p.p);p.set(U);if(o)p.set(o);return p};
function drawParts(M,P,maxD){gl.bindVertexArray(M.vao);let s=-1,e=-1;const f=()=>{if(s>=0){gl.drawElements(gl.TRIANGLES,(e-s)/4,gl.UNSIGNED_INT,s);S.dc++}};for(const q of M.parts){let ok=!P||boxIn(P,q.lo,q.hi);const mD=q.d?95:maxD;if(ok&&mD){const dx=Math.max(q.lo[0]-cam.p[0],0,cam.p[0]-q.hi[0]),dz=Math.max(q.lo[2]-cam.p[2],0,cam.p[2]-q.hi[2]);if(dx*dx+dz*dz>mD*mD)ok=false}if(!ok)continue;if(q.o==e)e=q.o+q.n*4;else{f();s=q.o;e=q.o+q.n*4}S.tc+=q.n/3}f()}
function drawTerrain(prog,P,bias,o){const g=GEO.te,L=[[],[],[]];for(const c of g.ch){if(!boxIn(P,c.lo,c.hi))continue;const dx=Math.max(c.lo[0]-cam.p[0],0,cam.p[0]-c.hi[0]),dz=Math.max(c.lo[2]-cam.p[2],0,cam.p[2]-c.hi[2]),d=Math.hypot(dx,dz);L[clamp((d<96?0:d<230?1:2)+bias,0,2)].push(c.x,c.z,0,0)}
  use(prog,o);gl.bindVertexArray(g.vao);gl.bindBuffer(gl.ARRAY_BUFFER,g.ib);const all=new Float32Array([...L[0],...L[1],...L[2]]);gl.bufferData(gl.ARRAY_BUFFER,all,gl.DYNAMIC_DRAW);let off=0;for(let i=0;i<3;i++){const n=L[i].length/4;if(!n)continue;gl.vertexAttribPointer(5,4,gl.FLOAT,false,0,off*16);gl.drawElementsInstanced(gl.TRIANGLES,g.lods[i].n,gl.UNSIGNED_SHORT,g.lods[i].o,n);S.dc++;S.tc+=g.lods[i].n/3*n;off+=n}}
// 树：先统计每种每级，再一次写入
function drawTrees(prog,P,o,force=-1,maxD=1e9,town=true){const L=Array.from({length:18},()=>[]);const c=cam.p;
  const put=(t,x,y,z,r)=>{const d=Math.hypot(x-c[0],y-c[1],z-c[2]);if(d>maxD||(t.k==2&&d>210)||!sphIn(P,x,y+5*t.s,z,8*t.s))return;const l=force>=0?force:d<34*S.lodK?0:d<105*S.lodK?1:2;L[t.k*3+l].push(x,y,z,t.s,r,t.hue,t.sx,t.ph)};
  for(const t of GEO.trees)put(t,t.x,t.y,t.z,t.rot);if(SECT)for(const q of SECT.values())for(const t of q.trees)put(t,t.x,t.y,t.z,t.rot);if(town&&TOWN.body)for(const t of GEO.tt){const p=M4.pt(TOWN.body,t.p);put(t,p[0],p[1],p[2],t.rot+Math.atan2(TOWN.body[8],TOWN.body[10]))}
  const A=GEO.ta;let n=0;const of=[];for(const q of L){of.push(n);A.set(q,n*8);n+=q.length/8}if(!n)return;use(prog,o);gl.bindBuffer(gl.ARRAY_BUFFER,GEO.ti);gl.bufferData(gl.ARRAY_BUFFER,A.subarray(0,n*8),gl.DYNAMIC_DRAW);
  for(let i=0;i<18;i++){const k=L[i].length/8;if(!k)continue;const g=GEO.tp[i/3|0][i%3];gl.bindVertexArray(g.vao);gl.bindBuffer(gl.ARRAY_BUFFER,GEO.ti);for(const[l,b]of[[5,0],[6,16]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,of[i]*32+b);gl.vertexAttribDivisor(l,1)}gl.drawElementsInstanced(gl.TRIANGLES,g.n,gl.UNSIGNED_SHORT,0,k);S.dc++;S.tc+=g.n/3*k}}
S.lodK=1;S.dc=S.tc=0;

// ---------- 阴影 ----------
const BIAS=new Float32Array([.5,0,0,0,0,.5,0,0,0,0,.5,0,.5,.5,.5,1]);
function lightM(c,r,d,res){const s=U.uSun;let v=M4.look(add(c,mulS(s,d*.5)),c);const o=M4.pt(v,[0,0,0]),t=2*r/res;v=M4.mul(M4.t(Math.round(o[0]/t)*t-o[0],Math.round(o[1]/t)*t-o[1],0),v);return M4.mul(M4.ortho(r,r,1,d),v)}
function lightAxes(){const v=M4.look(U.uSun,[0,0,0]);return{uRight:[v[0],v[4],v[8]],uUp:[v[1],v[5],v[9]]}}
function beginSh(i){const s=SH[i];gl.bindFramebuffer(gl.FRAMEBUFFER,s.f);gl.viewport(0,0,s.s,s.s);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,3)}
function staticShadow(){const vp=lightM([0,15,0],410,1500,2048);U.uM1=M4.mul(BIAS,vp);beginSh(1);const o={uVP:vp};use('stD',o);drawParts(mesh.w,null);const sv=cam.p;drawTrees('trD',planes(vp),{...o,...lightAxes()},2,1e9,false);gl.disable(gl.POLYGON_OFFSET_FILL)}
function skin(prog,bones,M,o){const p=use(prog,o);gl.uniformMatrix4fv(p.u.uBones.l,false,bones);gl.bindVertexArray(M.vao);const n=M===mesh.town&&(prog==='skC'||Math.hypot(cam.p[0]-TOWN.body[12],cam.p[2]-TOWN.body[14])>210)?TOWN.farCount:M.n;gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,0);S.dc++;S.tc+=n/3}
function drawCape(up){const d=GEO.rib;gl.bindVertexArray(d.vao);if(up){gl.bindBuffer(gl.ARRAY_BUFFER,d.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,d.buf)}gl.drawArrays(gl.TRIANGLE_STRIP,0,d.n);S.dc++}
// 挂在手上、背上的道具
const slotB=new Float32Array(32*16);function drawSlots(prog,o){for(const n in HERO.slots){const M=HERO.slots[n];if(!M)continue;slotB.set(HERO.socket(n),0);skin(prog,slotB,M,o)}}
// ---------- 分区加载：每帧最多生成一块，走远释放显存 ----------
const SECT=new Map(),sk=(i,j)=>i+','+j;let secMs=0;
function updateSectors(force){const c=S.mode=='play'?pl.p:cam.p,ci=Math.floor(c[0]/SEC),cj=Math.floor(c[2]/SEC),D=S.q=='low'?1:2;let best=null,bd=1e9;
  for(let a=-D;a<=D;a++)for(let b=-D;b<=D;b++){const i=ci+a,j=cj+b;if(Math.abs(i+.5)*SEC>440||Math.abs(j+.5)*SEC>440||SECT.has(sk(i,j)))continue;const d=Math.hypot((i+.5)*SEC-c[0],(j+.5)*SEC-c[2]);if(d<bd){bd=d;best=[i,j]}}
  if(best&&(force||S.frame%3==0)){const t=performance.now(),q=buildSector(...best),R=rng(best[0]*31+best[1]);SECT.set(sk(...best),{i:best[0],j:best[1],mesh:q.m.i.length?q.m.build():null,col:new Collider([q.m]),trees:q.trees.map(t=>({...t,rot:R()*TAU,hue:R()*R(),sx:.88+R()*.24,ph:R()}))});secMs=Math.max(secMs,performance.now()-t)}
  for(const[k,q]of SECT)if(Math.max(Math.abs(q.i-ci),Math.abs(q.j-cj))>D+1){q.mesh&&q.mesh.free();SECT.delete(k)}return!!best}
function drawSectors(prog,P,o){let u=false;for(const q of SECT.values()){if(!q.mesh)continue;if(!u){use(prog,o);u=true}drawParts(q.mesh,P)}}
let wmt=-1;function wpush(p,r){let up=world.col.push(p,r);wmt=world.col.mt;
  const door=City.push(p,r),trial=Shrine.push(p,r);
  if(door>up){up=door;wmt=City.mt}
  if(trial>up){up=trial;wmt=0}
  // 分区废墟可能越界，按最大外延预留 16 米，减少镜头反复查询。
  const edge=16+r, east=Math.floor((p[0]+edge)/SEC),south=Math.floor((p[2]+edge)/SEC);
  for(let i=Math.floor((p[0]-edge)/SEC);i<=east;i++)for(let j=Math.floor((p[2]-edge)/SEC);j<=south;j++){const q=SECT.get(sk(i,j));if(q){const u=q.col.push(p,r);if(u>up){up=u;wmt=q.col.mt}}}return up}
function dynShadows(showHero,view){
  const tb=TOWN.body,tc=[tb[12],tb[13]-14,tb[14]];
  // 仅当行城及投影可见时更新独立阴影图。沿背光方向保留黄昏长影。
  const reach=85/U.uSun[1];
  const visible=sphIn(view,...tc,104)||sphIn(view,tc[0]-U.uSun[0]*reach*.5,tc[1]-26,tc[2]-U.uSun[2]*reach*.5,104+reach*.5);
  U.uTownSh=visible?1:0;
  if(visible){
    const vt=lightM(tc,94,320,1024);U.uM2=M4.mul(BIAS,vt);beginSh(2);
    skin('skD',TOWN.bones,mesh.town,{uVP:vt});drawTrees('trD',planes(vt),{uVP:vt,...lightAxes()},2,1e9,true);
  }
  const f=norm([cam.t[0]-cam.p[0],0,cam.t[2]-cam.p[2]]),R=46;const c=add(S.mode=='play'?pl.p:add(cam.p,mulS(norm(sub(cam.t,cam.p)),30)),mulS(f,R*.62));const v0=lightM(c,R,420,1536);U.uM0=M4.mul(BIAS,v0);beginSh(0);const P=planes(v0);use('stD',{uVP:v0});drawParts(mesh.w,P);drawTrees('trD',P,{uVP:v0,...lightAxes()},1,1e9,false);
  drawSectors('stD',P,{uVP:v0});
  const sh={uVP:v0};City.draw('stD',P,sh);Shrine.draw('stD',P,sh);People.draw('skD',sh);
  if(showHero){skin('skD',HERO.bones,mesh.hero,{uVP:v0});use('stD',{uVP:v0});drawCape(true);drawSlots('skD',{uVP:v0})}
  gl.disable(gl.POLYGON_OFFSET_FILL)}

// ---------- 云 ----------
const PUFF=[];const puff=(p,s,n=1,sp=.25)=>{for(let i=0;i<n&&PUFF.length<24;i++){const a=Math.random()*TAU;PUFF.push({p:[p[0]+Math.cos(a)*sp,p[1]+.08,p[2]+Math.sin(a)*sp],s,t:0,L:.55+Math.random()*.25,k:Math.random()*8|0})}};
function drawClouds(prog,o,lim){const L=[];const c=cam.p,A=GEO.ca,sr=U.uSun;for(const k of GEO.clouds){const dx=k[0]-c[0],dz=k[2]-c[2];const far=k[3]>140;const x=k[0]+(far?0:Math.sin(S.time*.02+k[3])*6);L.push([x,k[1],k[2],k[3],k[4],(-dz*sr[0]+dx*sr[2])>0?-1:1,k[5],k[6],dx*dx+dz*dz+(k[1]-c[1])**2])}
  if(TOWN.body)TOWN.smoke.forEach((p,i)=>{if(!p[3]&&i%3)return;const big=p[3]?1:.5;for(let j=0;j<(p[3]?6:3);j++){const n=p[3]?6:3,a=(S.time*(p[3]?.075:.11)+j/n+i*.37)%1;const q=M4.pt(TOWN.body,p);const s=big*(1.6+a*8);const x=q[0]+a*17*big+2*Math.sin(j*2.1+i),y=q[1]+a*20*big+s*.2,z=q[2]+a*9*big;L.push([x,y,z,s,(i*3+j)%8,1,1,.72*sst(0,.12,a)*sst(1,.35,a),(x-c[0])**2+(y-c[1])**2+(z-c[2])**2])}});
  if(TOWN.feet)TOWN.feet.forEach((f,i)=>{if(f.age<0||f.age>2)return;const a=f.age/2,wet=f[1]-ANK<.2;for(let j=0;j<7;j++){const w=TAU*(j+i*.3)/7,rr=6.5+a*6.5,s=(1.6+a*3.2)*(wet?.8:1),x=f[0]+Math.cos(w)*rr,z=f[2]+Math.sin(w)*rr,y=Math.max(f[1]-ANK,0)+.8+a*2.4*(1-a*.4);L.push([x,y,z,s,(j+i*2)%8,1,1,.62*(1-a)*sst(0,.08,a),(x-c[0])**2+(y-c[1])**2+(z-c[2])**2])}});
  for(const q of PUFF){const a=q.t/q.L,s=q.s*(.6+a*1.6);L.push([q.p[0],q.p[1]+a*q.s*.7,q.p[2],s,q.k,1,1,.55*(1-a),(q.p[0]-c[0])**2+(q.p[1]-c[1])**2+(q.p[2]-c[2])**2])}
  L.sort((a,b)=>b[8]-a[8]);const n=Math.min(L.length,160);for(let i=0;i<n;i++)for(let j=0;j<8;j++)A[i*8+j]=L[i][j];
  use(prog,o);gl.bindVertexArray(GEO.cv);gl.bindBuffer(gl.ARRAY_BUFFER,GEO.cb);gl.bufferData(gl.ARRAY_BUFFER,A.subarray(0,n*8),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLES,0,6,n);S.dc++}

function axes(v){return{uRight:[v[0],v[4],v[8]],uUp:[v[1],v[5],v[9]]}}
function invVP(V,P){ // 只用于天空方向
  const a=P[0],b=P[5],c=P[10],d=P[14];const ip=new Float32Array([1/a,0,0,0,0,1/b,0,0,0,0,0,1/d,0,0,-1,c/d]);return M4.mul(M4.invRigid(V),ip)}
function skyPass(V,P){const R=V.slice();R[12]=R[13]=R[14]=0;use('sky',{uIVP:invVP(R,P)});gl.depthFunc(gl.LEQUAL);gl.depthMask(false);gl.bindVertexArray(GEO.empty);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);gl.depthFunc(gl.LESS)}
const scenePlanes=(vp)=>planes(vp);
function render(){
  S.dc=S.tc=0;const asp=FB.w/FB.h;const fov=asp<1?Math.min(1.35,cam.fov*1.28):cam.fov;const V=M4.look(cam.p,cam.t),P=M4.persp(fov,asp,.3,6500),VP=M4.mul(P,V);
  U.uCam=cam.p;U.uTime=S.time;U.uVP=VP;const hero=S.mode=='play';
  const pr=planes(VP);dynShadows(hero,pr);
  gl.clearColor(...U.uFogCol,1);
  const below=cam.p[1]<.05;
  // 倒影：把世界沿水面翻过来画一遍小图
  const refl=S.refl&&!below&&cam.p[1]<120;
  if(refl){const F=FB.refl,mir=M4.s(1,-1,1);gl.bindFramebuffer(gl.FRAMEBUFFER,F.f);gl.viewport(0,0,F.w,F.h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const VR=M4.mul(V,mir),vp=M4.mul(P,VR),pr=planes(vp);const c0=cam.p;const mc=[c0[0],-c0[1],c0[2]];const o={uVP:vp,uCam:mc};
    use('stC',o);drawParts(mesh.w,pr,330);drawParts(mesh.far,pr);drawTerrain('teC',pr,1,o);City.draw('stC',pr,o);Shrine.draw('stC',pr,o);if(sphIn(pr,TOWN.body[12],TOWN.body[13],TOWN.body[14],98))skin('skC',TOWN.bones,mesh.town,o);if(hero)skin('skC',HERO.bones,mesh.hero,o);
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);const ax=axes(VR);drawTrees('trC',pr,{...o,...ax},2,300);
    // 天空：反射镜头的射线
    {const R=VR.slice();R[12]=R[13]=R[14]=0;const Vn=V.slice();Vn[12]=Vn[13]=Vn[14]=0;const iv=M4.mul(mir,invVP(Vn,P));use('sky',{uIVP:iv});gl.depthFunc(gl.LEQUAL);gl.depthMask(false);gl.bindVertexArray(GEO.empty);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS)}
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);const sv=cam.p;drawClouds('clC',{...o,uCam:c0});gl.disable(gl.BLEND);gl.depthMask(true)}
  // 主画面
  gl.bindFramebuffer(gl.FRAMEBUFFER,MS.f);gl.viewport(0,0,FB.w,FB.h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const ax=axes(V);
  if(hero){skin('sk',HERO.bones,mesh.hero);use('st');drawCape();drawSlots('sk')}
  use('st');drawParts(mesh.w,pr);drawSectors('st',pr);City.draw('st',pr);Shrine.draw('st',pr);People.draw('sk');
  if(sphIn(pr,TOWN.body[12],TOWN.body[13],TOWN.body[14],98))skin('sk',TOWN.bones,mesh.town);
  gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);drawTrees('tr',pr,ax);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  drawTerrain('te',pr,0);
  use('gr',{uHero:[pl.p[0],pl.p[1],pl.p[2],hero?sst(6,26,Math.hypot(...pl.v)):0],uGN:S.gn,uGS:.42});if(cam.p[1]-H(cam.p[0],cam.p[2])<40){gl.bindVertexArray(GEO.empty);gl.drawArraysInstanced(gl.TRIANGLES,0,9,S.gn*S.gn);S.dc++;S.tc+=S.gn*S.gn*3}
  if(cam.p[1]-H(cam.p[0],cam.p[2])<34){gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);use('fl',{uHero:[pl.p[0],pl.p[1],pl.p[2],hero?sst(6,26,Math.hypot(...pl.v)):0],uFN:S.fn,uFS:.62,uRight:ax.uRight});gl.bindVertexArray(GEO.empty);gl.drawArraysInstanced(gl.TRIANGLES,0,6,S.fn*S.fn);S.dc++;gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE)}
  use('st');drawParts(mesh.far,pr);use('bi');gl.bindVertexArray(GEO.empty);gl.drawArraysInstanced(gl.TRIANGLES,0,12,27);
  skyPass(V,P);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  {const F=[];for(const f of TOWN.feet)F.push(f[0],f[2],f.age,f[1]-ANK<.2?1:0);use('wa',{uHasRefl:refl?1:0,uFeet:F,uRip:PET.rip.flat()})}gl.bindVertexArray(GEO.wa.v);gl.drawArrays(gl.TRIANGLES,0,GEO.wa.n);S.dc++;
  if(PET.n){use('pt',ax);gl.bindVertexArray(GEO.pt.v);gl.bindBuffer(gl.ARRAY_BUFFER,GEO.pt.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,PET.buf.subarray(0,PET.n*8));gl.drawArraysInstanced(gl.TRIANGLES,0,6,PET.n);S.dc++}
  use('fx',{uKind:0});drawParts(mesh.falls,null);
  drawClouds('cl');
  use('fx',{uKind:1});drawParts(mesh.draft,null);Shrine.fx();for(const k of INTER)if(k.on&&k.mesh)drawParts(k.mesh,null);
  if(hero&&GEO.trail.n>3){use('fx',{uKind:2});const d=GEO.trail;gl.bindVertexArray(d.vao);gl.bindBuffer(gl.ARRAY_BUFFER,d.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,d.buf);gl.drawArrays(gl.TRIANGLE_STRIP,0,d.n)}
  use('mo',{uPx:FB.h/Math.tan(fov/2)*.5*2});gl.bindVertexArray(GEO.empty);gl.drawArrays(gl.POINTS,0,220);
  gl.disable(gl.BLEND);gl.depthMask(true);
  // 合成
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,MS.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,FB.main.f);gl.blitFramebuffer(0,0,FB.w,FB.h,0,0,FB.w,FB.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);
  gl.disable(gl.DEPTH_TEST);const full=(prog,t,tgt,w,h,o)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,tgt);gl.viewport(0,0,w,h);gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,t);const p=PR[prog];gl.useProgram(p.p);p.set(o);gl.bindVertexArray(GEO.empty);gl.drawArrays(gl.TRIANGLES,0,3)};
  const a=FB.b1,b=FB.b2;full('br',FB.main.t,a.f,a.w,a.h,{uD:[1/FB.w,1/FB.h]});full('bl',a.t,b.f,b.w,b.h,{uD:[1.3/a.w,0]});full('bl',b.t,a.f,a.w,a.h,{uD:[0,1.3/a.h]});full('bl',a.t,b.f,b.w,b.h,{uD:[3/a.w,0]});full('bl',b.t,a.f,a.w,a.h,{uD:[0,3/a.h]});
  gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_2D,a.t);full('po',FB.main.t,null,FB.w,FB.h,{uRes:[FB.w,FB.h],uDusk:S.dusk});
  gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_2D,null);gl.enable(gl.DEPTH_TEST);gl.bindVertexArray(null)}

// ---------- 操作 ----------
const key={},joy={id:-1,x:0,y:0,ox:0,oy:0},look={id:-1,x:0,y:0,t:0},btn={jump:false,fly:false};
addEventListener('keydown',e=>{if(e.repeat)return;if(Journal.open){if(e.code==='Escape'||e.code==='KeyE')Journal.close();return}if(S.mode==='play'&&e.code==='KeyJ'){Journal.book();return}if(e.code=='KeyE')useIt();key[e.code]=1;if(e.code=='Space'){btn.jump=true;pressJump();e.preventDefault()}if(e.code.startsWith('Shift'))btn.fly=true;if(S.mode=='tour')setMode('play')});
addEventListener('keyup',e=>{key[e.code]=0;if(e.code=='Space')btn.jump=false;if(e.code.startsWith('Shift'))btn.fly=false});
cv.addEventListener('pointerdown',e=>{if(S.mode=='tour'){setMode('play');return}if(S.mode!='play')return;try{cv.setPointerCapture(e.pointerId)}catch(_){ }if(e.pointerType!='mouse'&&e.clientX<innerWidth*.45&&joy.id<0){joy.id=e.pointerId;joy.ox=e.clientX;joy.oy=e.clientY;joy.x=joy.y=0;const j=$('joy');j.style.left=e.clientX+'px';j.style.top=e.clientY+'px';j.classList.add('on')}else if(look.id<0){look.id=e.pointerId;look.x=e.clientX;look.y=e.clientY}});
cv.addEventListener('pointermove',e=>{if(e.pointerId==joy.id){let x=(e.clientX-joy.ox)/52,y=(e.clientY-joy.oy)/52;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;$('nub').style.transform=`translate(${x*34}px,${y*34}px)`}
  else if(e.pointerId==look.id){const k=e.pointerType=='mouse'?.0042:.0062;cam.yaw-=(e.clientX-look.x)*k;cam.pitch=clamp(cam.pitch+(e.clientY-look.y)*k*.8,-.75,1.25);look.x=e.clientX;look.y=e.clientY;look.t=S.time}});
const up=e=>{if(e.pointerId==joy.id){joy.id=-1;joy.x=joy.y=0;$('joy').classList.remove('on');$('nub').style.transform=''}if(e.pointerId==look.id)look.id=-1};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{cam.dist=clamp(cam.dist*(1+e.deltaY*.001),2.6,14);e.preventDefault()},{passive:false});
function hold(id,n,f){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){ }btn[n]=true;b.classList.add('on');f&&f()});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>{btn[n]=false;b.classList.remove('on')});b.addEventListener('contextmenu',e=>e.preventDefault())}
$('bUse').addEventListener('pointerdown',e=>{e.preventDefault();useIt()});$('bFace').onclick=()=>{const L=EXPR;S.fi=((S.fi||0)+1)%L.length;HERO.setExpr(L[S.fi]);$('bFace').textContent='表情 '+['正常','惊讶','开心','疑惑','战斗'][S.fi]};
hold('bJump','jump',pressJump);hold('bFly','fly');
function pressJump(){pl.jumpT=.14}
document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(!e.target.closest('#card'))e.preventDefault()},{passive:false});
function blur0(){
  for(const k in key)key[k]=0;
  btn.jump=btn.fly=false;pl.jumpT=0;joy.id=look.id=-1;joy.x=joy.y=0;
  $('joy').classList.remove('on');$('nub').style.transform='';
  $('bFly').classList.remove('on');$('bJump').classList.remove('on');
}addEventListener('blur',blur0);

// ---------- 主角物理 ----------
let townPrev=null;
function stepPlayer(dt){
  let ix=(key.KeyD||key.ArrowRight?1:0)-(key.KeyA||key.ArrowLeft?1:0)+joy.x,iz=(key.KeyW||key.ArrowUp?1:0)-(key.KeyS||key.ArrowDown?1:0)-joy.y;const il=Math.min(1,Math.hypot(ix,iz));if(il>.05){const l=Math.hypot(ix,iz);ix=ix/l*il;iz=iz/l*il}else ix=iz=0;
  const sy=Math.sin(cam.yaw),cy=Math.cos(cam.yaw);const wish=[sy*iz-cy*ix,0,cy*iz+sy*ix];
  // 站在小镇上时跟着小镇走
  if(pl.onTown&&townPrev){const l=M4.pt(M4.invRigid(townPrev),pl.p),q=M4.pt(TOWN.body,l);const dy=lerpAng(0,Math.atan2(TOWN.body[8],TOWN.body[10])-Math.atan2(townPrev[8],townPrev[10]),1);
    pl.p=q;pl.yaw+=dy;cam.yaw+=dy;
    if(dy)pl.v=M4.dir(M4.ry(dy),pl.v)}
  pl.jumpT-=dt;const v=pl.v;const trial=Shrine.draft(),inside=d=>Math.hypot(pl.p[0]-d[0],pl.p[2]-d[1])<d[2]+1.2&&pl.p[1]>d[3]-3&&pl.p[1]<d[4];const draft=trial&&inside(trial)?trial:DRAFTS.find(inside);
  pl.flying=btn.fly&&pl.en>0&&(!pl.ground||pl.fly>.12);if(btn.fly)pl.fly+=dt;else pl.fly=0;
  if(btn.fly&&pl.ground&&pl.fly>0&&pl.fly<.10){v[1]=6.5;pl.ground=false;pl.p[1]+=.08}
  const turn=(to,k)=>{const o=pl.yaw;pl.yaw=lerpAng(pl.yaw,to,1-Math.exp(-dt*k));let d=(pl.yaw-o)/dt;pl.bank=mix(pl.bank,clamp(d*.42,-.9,.9),1-Math.exp(-dt*5))};
  if(pl.flying){const cp=clamp(-cam.pitch+.18,-1.1,1.0);let hd=[sy*Math.cos(cp),Math.sin(cp),cy*Math.cos(cp)];if(il>.2){const a=Math.atan2(ix,Math.max(iz,.0)+1e-3)*.8;const c=Math.cos(-a),s=Math.sin(-a);hd=[hd[0]*c+hd[2]*s,hd[1],-hd[0]*s+hd[2]*c]}
    const sp=24;for(let i=0;i<3;i++)v[i]+=(hd[i]*sp-v[i])*(1-Math.exp(-dt*3.2));if(btn.jump)v[1]+=16*dt;if(pl.onTown&&Shrine.s.stage===6)pl.windUntil=S.time+8;
    pl.en-=dt/11*(Journal.data.charm?.8:1)*(pl.windUntil>S.time?.5:1);turn(Math.atan2(v[0],v[2]),7);pl.glide=false}
  else if(pl.ground){const sp=il>.1&&!HERO.action?mix(2.2,7.4,sst(.25,.95,il)):0;const k=1-Math.exp(-dt*11);v[0]+=(wish[0]/(il||1)*sp-v[0])*k;v[2]+=(wish[2]/(il||1)*sp-v[2])*k;pl.en=Math.min(1,pl.en+dt*.9);if(il>.1)turn(Math.atan2(wish[0],wish[2]),12);else pl.bank*=.9;pl.glide=false;
    if(pl.jumpT>0){v[1]=8.2;pl.ground=false;pl.jumpT=0;pl.p[1]+=.05;pl.air=.25}else v[1]=Math.min(v[1],0)-22*dt}
  else{pl.glide=btn.jump&&(v[1]<1.2||pl.glide);if(pl.glide){pl.en=Math.min(1,pl.en+dt*.05);const f=[Math.sin(pl.yaw),0,Math.cos(pl.yaw)];const sp=il>.1?12.5:8.5;if(il>.1)turn(Math.atan2(wish[0],wish[2]),2.6);else pl.bank*=.95;const k=1-Math.exp(-dt*1.6);v[0]+=(f[0]*sp-v[0])*k;v[2]+=(f[2]*sp-v[2])*k;v[1]+=(-1.9-v[1])*(1-Math.exp(-dt*3))}
    else{v[1]-=19*dt;const k=1-Math.exp(-dt*2.2);if(il>.1){v[0]+=(wish[0]*7.4-v[0])*k;v[2]+=(wish[2]*7.4-v[2])*k;turn(Math.atan2(wish[0],wish[2]),6)}else{v[0]*=1-dt*.5;v[2]*=1-dt*.5;pl.bank*=.95}v[1]=Math.max(v[1],-38)}}
  if(draft&&!pl.flying){if(draft===trial)v[1]=mix(v[1],13,1-Math.exp(-dt*7));else v[1]+=((btn.jump||pl.glide?17:9)-v[1])*(1-Math.exp(-dt*2.4));if(il<.1){const k=1-Math.exp(-dt*3);v[0]+=((draft[0]-pl.p[0])*1.5-v[0])*k;v[2]+=((draft[1]-pl.p[2])*1.5-v[2])*k}pl.ground=false;pl.en=Math.min(1,pl.en+dt*.8)}
  // 世界边缘的风
  const mR=Math.max(Math.abs(pl.p[0]),Math.abs(pl.p[2]));if(mR>470){v[0]-=Math.sign(pl.p[0])*Math.max(0,Math.abs(pl.p[0])-470)*dt*3;v[2]-=Math.sign(pl.p[2])*Math.max(0,Math.abs(pl.p[2])-470)*dt*3}if(pl.p[1]>290)v[1]-=(pl.p[1]-290)*dt*2;
  const n=Math.max(1,Math.ceil(len(v)*dt/.22));const was=pl.ground;const vy0=v[1];pl.ground=false;let onT=false;const nearT=TOWN.body&&Math.hypot(pl.p[0]-TOWN.body[12],pl.p[2]-TOWN.body[14])<80&&pl.p[1]>TOWN.body[13]-36;
  for(let s=0;s<n;s++){const old=[...pl.p],ov=[...v];pl.p=add(pl.p,mulS(v,dt/n));let up=-2;for(const h of[.36,.92]){const c=[pl.p[0],pl.p[1]+h,pl.p[2]];const u=wpush(c,.35);if(u>-2){up=Math.max(up,h<.5?u:-1);if(h<.5&&u>.55)pl.mt=wmt;const d=[c[0]-pl.p[0],c[1]-pl.p[1]-h,c[2]-pl.p[2]];pl.p=add(pl.p,d);const l=len(d);if(l>1e-5){const N=mulS(d,1/l),k=dot(v,N);if(k<0){v[0]-=N[0]*k;v[1]-=N[1]*k;v[2]-=N[2]*k}}}}
    if(nearT){const iv=TOWN.inverse;for(const h of[.36,.92]){const w=[pl.p[0],pl.p[1]+h,pl.p[2]],c=M4.pt(iv,w),c0=[...c];const u=TOWN.col.push(c,.35);if(u>-2){if(h<.5&&u>.55){up=Math.max(up,u);onT=true;pl.mt=TOWN.col.mt}const d=M4.dir(TOWN.body,sub(c,c0));pl.p=add(pl.p,d);const l=len(d);if(l>1e-5){const N=mulS(d,1/l),k=dot(v,N);if(k<0){v[0]-=N[0]*k;v[1]-=N[1]*k;v[2]-=N[2]*k}}}}}
    // 矮台阶：被挡住时抬脚试一步
    const mvx=ov[0]*dt/n,mvz=ov[2]*dt/n,ml=Math.hypot(mvx,mvz);if(was&&up<.55&&up>-2&&ml>.004&&((pl.p[0]-old[0])*mvx+(pl.p[2]-old[2])*mvz)/ml<ml*.8){
      const iv=nearT?TOWN.inverse:null;const free=q=>{for(const h of[.40,.92]){const c=[q[0],q[1]+h,q[2]],c1=[...c];wpush(c,.33);if(len(sub(c,c1))>.012)return false;if(iv){const e=M4.pt(iv,c1),e0=[...e];TOWN.col.push(e,.33);if(len(sub(e,e0))>.012)return false}}return true};
      const k=(ml+.05)/ml;const q=[old[0]+mvx*k,old[1]+.46,old[2]+mvz*k];if(free(q)){for(let i=0;i<9;i++){const w=[q[0],q[1]-.05,q[2]];if(!free(w))break;q[1]=w[1]}pl.p=q;v[0]=ov[0];v[2]=ov[2];v[1]=0;up=1;if(nearT&&pl.onTown)onT=true}}
    if(up>.55)pl.ground=true;
    const g=Math.max(H(pl.p[0],pl.p[2]),-.15);if(pl.p[1]<=g+.02||(was&&up<=.55&&vy0<=0&&!pl.flying&&pl.p[1]-g<.28)){pl.p[1]=g;if(v[1]<0)v[1]=0;pl.ground=true;pl.mt=-1}}
  if(was&&!pl.ground&&vy0<=0&&v[1]<=.01&&!pl.flying&&pl.jumpT<=0){pl.coy=(pl.coy||0)+dt;if(pl.coy<.12)pl.ground=true}else pl.coy=0;
  if(pl.ground&&!was&&vy0<-5){HERO.land=1;landFx(vy0);HERO.fire('land',vy0);if(vy0<-24)HERO.setExpr('confused',1.8)}if(pl.ground)pl.onTown=onT||(pl.onTown&&was&&pl.coy>0&&nearT);
  else if(!nearT||pl.flying||pl.glide||pl.p[1]<TOWN.body[13]-12)pl.onTown=false;
  // 在小镇上站定时锁住脚下位置，不会慢慢滑
  if(pl.onTown&&pl.ground&&il<.05&&was&&Math.hypot(v[0],v[2])<.35){if(!pl.anc)pl.anc=M4.pt(M4.invRigid(TOWN.body),pl.p);else pl.p=M4.pt(TOWN.body,pl.anc)}else pl.anc=null;
  pl.en=clamp(pl.en)}
// ---------- 互动 ----------
let near=null,toastT=0;const toast=t=>{$('toast').textContent=t;$('toast').classList.add('on');toastT=3.2};
function interact(dt){near=null;let bd=1e9;for(const k of INTER){if(k.town)k.p=M4.pt(TOWN.body,k.lp);const d=len(sub(pl.p,k.p));if(d<k.r&&d<bd&&!k.on){bd=d;near=k}}near=Shrine.action()||Journal.nearby()||near;
  const b=$('bUse'),label=near?.label||(near?.name==='湖畔神庙'?'唤风':'触碰');
  if(b.textContent!==label)b.textContent=label;
  b.classList.toggle('off',!near||!!HERO.action||!pl.ground||Journal.open);Journal.hud();if(toastT>0&&(toastT-=dt)<=0)$('toast').classList.remove('on');
  if(pl.onTown&&!S.metTown){S.metTown=1;HERO.setExpr('surprise',2)}}
function useIt(){
  if(S.mode!=='play'||Journal.open)return;
  if(near&&pl.ground&&!HERO.action&&(near.run||near.name==='湖畔神庙')){
    const k=near;if(!k.run&&Shrine.s.stage>=4){toast('铜门已打开，走进门内取钥石');return}
    pl.yaw=Math.atan2(k.p[0]-pl.p[0],k.p[2]-pl.p[2]);
    HERO.act('interact',()=>{if(len(sub(k.p,pl.p))<4)(k.run||Journal.trial)()});return
  }
  if(!near||HERO.action||!pl.ground)return;const k=near,t=k.town?M4.pt(TOWN.body,[k.lp[0],k.lp[1],k.lp[2]-2]):k.beam;pl.yaw=Math.atan2(t[0]-pl.p[0],t[2]-pl.p[2]);HERO.act('interact',()=>{k.on=true;HERO.setExpr('happy',2.6);Snd.play('chime',{v:.34});const n=INTER.filter(q=>q.on).length;toast(k.name+' 已唤醒　'+n+' / '+INTER.length);HERO.fire('unlock',k)})}
// ---------- 脚下是什么 ----------
// 返回 grass dirt stone water wood metal
function surface(){const m=pl.mt;if(m!=-1&&m!==undefined)return m==1?'grass':m==9?'wood':m==8?'metal':'stone';const h=H(pl.p[0],pl.p[2]);if(h<-.05)return'water';if(h<.95||ctlAt(pl.p[0],pl.p[2],1)>.42)return'dirt';return ctlAt(pl.p[0],pl.p[2],0)>.3?'grass':slope(pl.p[0],pl.p[2],1.5)>.7?'stone':'dirt'}
const inFlowers=()=>pl.mt==-1&&ctlAt(pl.p[0],pl.p[2],0)>.72&&brushA(pl.p[0]*.0062+.13,pl.p[2]*.0062+.13)>.56;
let foot=1;function onStep(r){foot=-foot;const s=surface(),sd=[Math.cos(pl.yaw)*foot*.10,0,-Math.sin(pl.yaw)*foot*.10],p=add(pl.p,sd);Snd.step(s,r,foot);
  if(s=='water'){splash(p,.12+r*.55,pl.v);if(r>.5)puff([p[0],.02,p[2]],.22,1,.1)}else if(s=='dirt'&&r>.4)puff(p,.20,1,.12);
  if(s=='grass'&&inFlowers()&&r>.3){petalPuff(p,2+Math.round(r*3),pl.v);if(Math.random()<.5)Snd.play('petal',{v:.10})}}
function landFx(vy){const k=clamp(-vy/22),s=surface();if(s=='water'){splash(pl.p,.6+k*1.6,pl.v);Snd.play('splash',{v:.28+.34*k});puff(pl.p,.5,4,.4)}else{Snd.play('land',{v:.18+.34*k});Snd.step(s,1);puff(pl.p,.42,s=='grass'?3:5,.35);if(s=='grass'&&inFlowers())petalPuff(pl.p,12,pl.v)}}
// 每帧的声音状态：风、张翼、贴水飞、石兽落脚
let skim=0,wasWing=0,nTree=0,footAge=[];
function ambience(dt){const play=S.mode=='play',c=play?pl.p:cam.p,sp=play?Math.hypot(...pl.v):0,wing=play?HERO.pose.wing:0,fl=play&&(pl.flying||pl.glide);
  if(S.frame%24==0){let n=0;for(const t of GEO.trees)if(t.k!=2&&Math.abs(t.x-c[0])<20&&Math.abs(t.z-c[2])<20&&Math.abs(t.y-c[1])<14)n++;nTree=clamp(n/9)}
  const lp=pl.onTown&&play?M4.pt(M4.invRigid(TOWN.body),pl.p):null;Snd.tick({t:S.time,h:Math.max(0,c[1]-Math.max(H(c[0],c[2]),0)),sp,wing,trees:nTree,indoor:!!lp&&lp[1]<4&&lp[1]>-11&&Math.abs(lp[0])<8.4&&Math.abs(lp[2])<11.5&&(lp[1]<-.5||Math.hypot(lp[0]/.72,lp[2]+1.5)<11)});
  if(play){if(fl&&!wasWing)Snd.play('cloth',{v:.22});wasWing=fl;
    if(!pl.ground&&pl.p[1]<1.7&&H(pl.p[0],pl.p[2])<-.2&&sp>10&&(skim-=dt)<=0){skim=.075;splash(pl.p,.28,mulS(pl.v,1.3));if(Math.random()<.34)Snd.play('water',{v:.13,r:1.15})}}
  TOWN.feet.forEach((f,i)=>{const a=footAge[i];if(a!==undefined&&a<0&&f.age>=0){const d=Math.hypot(f[0]-c[0],f[2]-c[2],(f[1]-c[1])*.6),k=1/(1+(d/34)**2);if(k>.03&&S.mode!='title'){const fw=norm(sub(cam.t,cam.p)),pan=clamp(((f[2]-c[2])*fw[0]-(f[0]-c[0])*fw[2])/(d+12),-1,1);Snd.play('stomp',{v:.55*k,pan});if(f[1]-ANK<.2)Snd.play('splash',{v:.40*k,pan,r:.72,dl:.04})}}footAge[i]=f.age})}
function camBlocked(p){if(p[1]<H(p[0],p[2])+.35)return true;const q=[...p];if(wpush(q,.28)>-2)return true;if(TOWN.body&&Math.hypot(p[0]-TOWN.body[12],p[2]-TOWN.body[14])<80&&p[1]>TOWN.body[13]-36){const c=M4.pt(TOWN.inverse,p);if(TOWN.col.push(c,.28)>-2)return true}return false}
let camD=6,focus=null;
function followCam(dt){const sp=Math.hypot(...pl.v);if(look.id<0&&(joy.id>=0||pl.flying)&&S.time-look.t>1.2&&!pl.flying&&sp>2){const d=lerpAng(cam.yaw,pl.yaw,1)-cam.yaw;if(Math.abs(d)<2.2)cam.yaw+=d*(1-Math.exp(-dt*.7))}
  const f0=[pl.p[0],pl.p[1]+1.12,pl.p[2]];if(!focus||len(sub(f0,focus))>12)focus=f0;const k=1-Math.exp(-dt*(pl.ground?16:13));focus=mix3(focus,f0,pl.onTown?1:k);
  const cp=Math.cos(cam.pitch),dir=[-Math.sin(cam.yaw)*cp,Math.sin(cam.pitch),-Math.cos(cam.yaw)*cp];const want=cam.dist*(1+(pl.flying?.34:pl.glide?.24:0));let D=want;for(let d=.8;d<want;d+=.4)if(camBlocked(add(focus,mulS(dir,d)))){D=Math.max(.9,d-.3);break}
  camD=D<camD?mix(camD,D,1-Math.exp(-dt*24)):mix(camD,D,1-Math.exp(-dt*2.6));const rt=[-Math.cos(cam.yaw),0,Math.sin(cam.yaw)];
  cam.p=add(focus,mulS(dir,camD));cam.t=add(focus,[0,.10,0]);cam.fov=mix(cam.fov,.98+.20*sst(9,25,sp),1-Math.exp(-dt*3))}

// ---------- 巡游镜头 ----------
const SHOTS=[
  {a:[-16,19.5,150],b:[8,21,140],t:[0,13,-40],t2:[4,15,-60],f:.95},
  {a:[-46,3.4,214],b:[-20,4.6,206],town:[0,4,0],f:.92},
  {a:[70,16,60],b:[52,26,66],t:[4,9,-60],t2:[10,18,-90],f:.95},
  {a:[96,3.0,196],b:[84,5.0,180],t:[70,30,-60],t2:[90,44,-90],f:.98},
  {a:[92,204,-238],b:[128,196,-226],t:[165,176,-318],t2:[165,178,-318],f:.95},
  {a:[0,0,0],b:[0,0,0],deck:1,f:.98}];
let shot={i:0,t:0};const DUR=11;
function tourCam(dt,i,u){const s=SHOTS[i],e=u;let p=mix3(s.a,s.b,e),t;if(s.deck){const B=TOWN.body;p=M4.pt(B,[mix(64,48,e),mix(30,45,e),mix(89,71,e)]);t=M4.pt(B,[0,7,0])}else if(s.town){t=add([TOWN.body[12],TOWN.body[13],TOWN.body[14]],[0,-8,0])}else t=mix3(s.t,s.t2,e);p[1]=Math.max(p[1],H(p[0],p[2])+1);cam.p=p;cam.t=t;cam.fov=s.f}
function setMode(m){if(S.mode==='title')S.departure=S.time;S.mode=m;document.body.dataset.mode=m;$('title').classList.toggle('off',m!='title');shot.t=0;$('fade').style.opacity=0;if(m=='play'){focus=null;blur0()}}

// ---------- 拖尾与飘带 ----------
function strips(dt){HERO.capeMesh(GEO.rib);
  const tr=GEO.trail;tr.n=0;const sp=Math.hypot(...pl.v),al=sst(9,20,sp)*(pl.ground?0:1)*HERO.pose.wing;[1,-1].forEach((b,k)=>{const L=GEO.tr[k];const p=[...HERO.tip(b)];L.unshift({p,a:al});while(L.length>34)L.pop();let first=true;for(let i=0;i<L.length-1;i++){const q=L[i],T=norm(sub(L[i+1].p,q.p)),v=norm(sub(cam.p,q.p)),S0=norm(cross(T,v)),w=.020*(1-i/L.length)+.003,a=q.a*(1-i/L.length)*.6;if(first){dv(tr,sub(q.p,mulS(S0,w)),[0,1,0],[1,1,1],0,2);first=false}dv(tr,sub(q.p,mulS(S0,w)),[0,1,0],[1,1,1],a,2);dv(tr,add(q.p,mulS(S0,w)),[0,1,0],[1,1,1],a,2);if(i==L.length-2)dv(tr,add(q.p,mulS(S0,w)),[0,1,0],[1,1,1],0,2)}})}

// ---------- 画质自适应 ----------
const perf={acc:0,n:0,last:0,good:0,max:1,drops:[],fps:60,hold:2};
function adapt(ms){if(ms>250)return;perf.acc+=ms;perf.n++;if(perf.acc<900)return;const ft=perf.acc/perf.n;perf.fps=1000/ft;$('fps').textContent=Math.round(perf.fps)+' 帧 · '+FB.w+'×'+FB.h;perf.acc=perf.n=0;if(perf.hold>0){perf.hold--;return}if(S.q!='auto')return;
  if(ft>19.2){const d=perf.drops;d.push(ft);
    // 连降两次都没变快，说明是系统锁帧（比如省电模式），就把清晰度还回去
    if(d.length>2&&d[d.length-1]>d[d.length-3]*.95){S.scale=perf.max=1;S.refl=true;perf.hold=1e9;resize();return}
    if(S.scale>.62){S.scale=Math.max(.6,S.scale*.86);perf.max=S.scale*1.08}else if(S.refl)S.refl=false;else{S.gn=110;S.fn=76;S.lodK=.8}perf.good=0;perf.hold=1;resize()}
  else if(ft<17.4&&++perf.good>8&&S.scale<Math.min(1,perf.max)){S.scale=Math.min(1,perf.max,S.scale*1.05);perf.good=0;perf.hold=1;resize()}}
function setQ(q){S.q=q;S.scale=1;perf.max=1;perf.drops=[];perf.hold=2;S.refl=q!='low';S.gn=q=='low'?110:q=='high'?196:170;S.fn=q=='low'?76:q=='high'?130:112;S.lodK=q=='low'?.7:q=='high'?1.35:1;$('bQ').textContent='画质 '+{auto:'自动',high:'高',low:'流畅'}[q];resize();try{localStorage.setItem('xc-q',q)}catch(_){}}

// ---------- 循环 ----------
function update(dt){S.time+=dt;S.frame++;
  if(S.dusk!=S.duskT){const d=S.duskT-S.dusk;S.dusk=Math.abs(d)<dt/2.8?S.duskT:S.dusk+Math.sign(d)*dt/2.8;const m1=U.uM1;palette();U.uM1=m1;if(S.frame%5==0||S.dusk==S.duskT)staticShadow()}
  townPrev=TOWN.body;animTown(TOWN,S.mode==='title'?0:S.time-(S.departure||0),TOWN.bones);
  TOWN.inverse=M4.invRigid(TOWN.body);
  City.update(dt);People.update(dt);Shrine.update(dt);
  if(S.mode!=='play'&&pl.onTown&&townPrev)pl.p=M4.pt(TOWN.body,pl.anc||M4.pt(M4.invRigid(townPrev),pl.p));
  for(let i=PUFF.length-1;i>=0;i--)if((PUFF[i].t+=dt)>PUFF[i].L)PUFF.splice(i,1);updateSectors();ambience(dt);petalUpdate(dt,S.mode=='play'?pl.p:cam.p,S.mode=='play'?pl.v:[0,0,0],S.time,0);
  if(S.mode=='play'){const y0=pl.yaw;stepPlayer(dt);People.separate(pl.p);pl.turn=(lerpAng(y0,pl.yaw,1)-y0)/dt;interact(dt);const v=pl.v,sp=Math.hypot(v[0],v[2]);HERO.animate(dt,{ground:pl.ground,speed:sp,vy:v[1],flying:pl.flying,gliding:pl.glide,bank:pl.bank,turn:pl.turn});HERO.solve(M4.chain(M4.t(...pl.p),M4.ry(pl.yaw)));HERO.cape(dt,pl.onTown&&townPrev?v:v,pl.ground?pl.p[1]:null);followCam(dt);strips(dt);
    $('en').style.strokeDashoffset=(1-pl.en)*207}
  else{shot.t+=dt/DUR;if(shot.t>=1){shot.t=0;shot.i=(shot.i+1)%SHOTS.length}const u=shot.t;$('fade').style.opacity=Math.max(sst(.94,1,u),sst(.05,0,u));tourCam(dt,shot.i,u)}}
let lt=0;
function loop(t){requestAnimationFrame(loop);const ms=t-lt;lt=t;if(document.hidden||!ready)return;const dt=clamp(ms/1000,.001,.05);update(dt);render();adapt(ms)}
addEventListener('resize',()=>ready&&resize());new ResizeObserver(()=>ready&&resize()).observe(cv);
addEventListener('pointerdown',()=>Snd.init(),true);addEventListener('touchend',()=>Snd.init(),true);addEventListener('keydown',()=>Snd.init(),true);
const sndBtn=v=>{Snd.setOn(v);$('bSnd').textContent=v?'声音 开':'声音 关';try{localStorage.setItem('xc-snd',v?1:0)}catch(_){}};$('bSnd').onclick=()=>sndBtn(!Snd.on);{let v=null;try{v=localStorage.getItem('xc-snd')}catch(_){}if(v==='0')sndBtn(false)}
$('go').onclick=()=>{Snd.init();setMode('play');setTimeout(()=>$('tip').classList.add('gone'),14000)};$('bTour').onclick=()=>setMode(S.mode=='tour'?'play':'tour');
$('bSun').onclick=()=>{S.duskT=S.duskT?0:1;$('bSun').textContent=S.duskT?'黄昏':'晴天'};$('bQ').onclick=()=>setQ({auto:'high',high:'low',low:'auto'}[S.q]);
$('bHide').onclick=()=>{document.body.classList.add('clean')};$('show').onclick=()=>document.body.classList.remove('clean');
$('bTown').onclick=()=>{setMode('play');const p=M4.pt(TOWN.body,[28,.7,0]);pl.p=p;pl.v=[0,0,0];pl.onTown=true;pl.anc=null;pl.flying=pl.glide=false;HERO.action=null;pl.yaw=Math.atan2(TOWN.body[8],TOWN.body[10])-Math.PI/2;cam.yaw=pl.yaw;cam.pitch=.12;focus=null;pl.ground=true};
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;$('load').classList.remove('off');status('画面被系统收回了，请刷新页面',0)});
boot().then(()=>{let q='auto';try{q=localStorage.getItem('xc-q')||'auto'}catch(_){}if(ready&&q!='auto')setQ(q)}).catch(e=>{console.error(e);$('load').classList.remove('off');status('出错了：'+String(e.message||e).slice(0,160),0)});
