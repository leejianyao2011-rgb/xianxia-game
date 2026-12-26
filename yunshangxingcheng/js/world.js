// 世界：贴图、地形、花园、遗迹、悬崖、浮空岛、树
const HALF=512,HN=513;
// ---------- 手绘笔触贴图：R 大笔触 G 细笔触 B 石缝 A 柔和噪声 ----------
let BRA=null;const brushA=(u,v)=>{const x=((u%1+1)%1*512)&511,y=((v%1+1)%1*512)&511;return BRA[(y*512+x)*4+3]/255};
function brushTexture(){
  const S=512,R=rng(11);const layer=(n,lm,wm,bg)=>{const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle=bg;g.fillRect(0,0,S,S);g.lineCap='round';
    for(let i=0;i<n;i++){const x=R()*S,y=R()*S,a=R()*.9-.45+(R()<.25?1.2:0),l=lm*(.4+R()),w=wm*(.4+R()),v=R()*255|0;g.strokeStyle=`rgba(${v},${v},${v},.42)`;
      for(const ox of[-S,0,S])for(const oy of[-S,0,S]){if(x+ox<-l*1.5||x+ox>S+l*1.5||y+oy<-l*1.5||y+oy>S+l*1.5)continue;
        for(let k=0;k<3;k++){g.lineWidth=w*(k?.3:1);const o=(k-1)*w*.4*(k?1:0);g.beginPath();g.moveTo(x+ox-Math.cos(a)*l/2-Math.sin(a)*o,y+oy-Math.sin(a)*l/2+Math.cos(a)*o);
          g.quadraticCurveTo(x+ox+Math.sin(a)*l*.12,y+oy-Math.cos(a)*l*.12,x+ox+Math.cos(a)*l/2-Math.sin(a)*o,y+oy+Math.sin(a)*l/2+Math.cos(a)*o);g.stroke()}}}
    return g.getImageData(0,0,S,S).data};
  const A=layer(1500,86,24,'#808080'),B=layer(3600,46,8,'#808080');
  const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,S,S);g.strokeStyle='#fff';g.lineCap='round';
  const line=(x0,y0,x1,y1)=>{for(const ox of[-S,0,S]){g.lineWidth=1.6+R()*1.6;g.globalAlpha=.55+R()*.45;g.beginPath();g.moveTo(x0+ox,y0);const n=5;for(let i=1;i<=n;i++)g.lineTo(x0+(x1-x0)*i/n+ox+(i<n?(R()-.5)*2.6:0),y0+(y1-y0)*i/n+(i<n?(R()-.5)*2.6:0));g.stroke()}};
  const rows=[0,58,132,190,262,318,392,448,512];
  for(let r=0;r<8;r++){const y0=rows[r],y1=rows[r+1];line(0,y0,S,y0);let x=R()*60;while(x<S-50){line(x,y0,x+(R()-.5)*5,y1);if(R()<.3){const m=(y0+y1)/2;line(x,m,x+50+R()*50,m)}x+=84+R()*110}}
  const C=g.getImageData(0,0,S,S).data;
  const pn=(x,y,p)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,h=y-j;f=f*f*(3-2*f);h=h*h*(3-2*h);const q=(a,b)=>hash2(((a%p)+p)%p+p*7,((b%p)+p)%p+p*13);return mix(mix(q(i,j),q(i+1,j),f),mix(q(i,j+1),q(i+1,j+1),f),h)};
  const D=new Uint8Array(S*S*4);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const o=(y*S+x)*4,u=x/S,v=y/S;const f=.5*pn(u*4,v*4,4)+.27*pn(u*8,v*8,8)+.14*pn(u*16,v*16,16)+.09*pn(u*32,v*32,32);
    D[o]=clamp((A[o]/255-.5)*1.25+.5)*255;D[o+1]=clamp((B[o]/255-.5)*1.25+.5)*255;D[o+2]=C[o];D[o+3]=clamp((f-.5)*1.5+.5)*255}
  BRA=D;return mkTex(S,S,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,D,{mip:1,repeat:1});
}
// 叶簇贴图：R 明暗 GB 每片叶子的倾斜 A 形状。左阔叶 右针叶
function leafTexture(){
  const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d',{willReadFrequently:true}),R=rng(4);g.clearRect(0,0,1024,512);
  const tone=(v,a)=>`rgb(${v|0},${(128+Math.cos(a)*105)|0},${(128+Math.sin(a)*105)|0})`;
  const leaf=(x,y,l,w,a,v)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=tone(v,-a+(R()-.5));g.beginPath();g.moveTo(-l*.5,0);g.quadraticCurveTo(-l*.1,-w,l*.5,0);g.quadraticCurveTo(-l*.1,w,-l*.5,0);g.fill();g.fillStyle=tone(Math.min(255,v+34),-a+.9);g.beginPath();g.moveTo(-l*.46,0);g.quadraticCurveTo(-l*.1,-w*.86,l*.48,0);g.fill();g.restore()};
  for(let i=0;i<360;i++){const t=i/360,a=R()*TAU,r=Math.pow(R(),.55)*(204-t*46),x=256+Math.cos(a)*r,y=256+Math.sin(a)*r*.94;leaf(x,y,42+R()*24,14+R()*7,a+(R()-.5)*1.9,60+t*120+R()*52)}
  for(let i=0;i<26;i++){const t=i/26,x0=768+(R()-.5)*60,y0=96+t*150,a=(R()-.5)*2.5+Math.PI/2,L=150+R()*70;for(let k=0;k<34;k++){const u=k/34,x=x0+Math.cos(a)*L*u,y=y0+Math.sin(a)*L*u*.85+u*u*24,q=a+(k%2?1:-1)*(.95-.35*u);leaf(x,y,(46+R()*18)*(1-u*.45),5.5,q,46+t*120+u*46+R()*40)}}
  const d=g.getImageData(0,0,1024,512).data,o=new Uint8Array(d.length);for(let i=0;i<d.length;i+=4){const a=d[i+3];o[i]=a>20?d[i]:120;o[i+1]=a>20?d[i+1]:128;o[i+2]=a>20?d[i+2]:128;o[i+3]=a}
  return mkTex(1024,512,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,o,{mip:1})}
// 花草图集 4x2：雏菊 橙罂粟 薰衣草 铃兰 / 狗尾草 蕨 蒲公英 三叶草
function floraTexture(){
  const T=256,c=document.createElement('canvas');c.width=T*4;c.height=T*2;const g=c.getContext('2d',{willReadFrequently:true}),R=rng(8);g.lineCap='round';
  const stem=(x0,x1,y1,col='#4f8f35',w=6)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x0,T);g.quadraticCurveTo(x0,(T+y1)/2,x1,y1);g.stroke()};
  const blade=(x,l,a,w,col)=>{g.fillStyle=col;const tx=x+Math.sin(a)*l,ty=T-Math.cos(a)*l;g.beginPath();g.moveTo(x-w,T);g.quadraticCurveTo(x-w*.4,T-l*.5,tx,ty);g.quadraticCurveTo(x+w,T-l*.4,x+w,T);g.fill()};
  const gr=['#5c9c36','#7dba3f','#4a8a3a','#93c94a'];const base=n=>{for(let i=0;i<n;i++)blade(128+(R()-.5)*120,50+R()*70,(R()-.5)*1.1,5+R()*4,gr[R()*4|0])};
  const petals=(x,y,n,l,w,c1,c2,mid,sq=.72)=>{for(let k=0;k<2;k++)for(let i=0;i<n;i++){const a=TAU*(i+k*.5)/n;g.save();g.translate(x,y);g.scale(1,sq);g.rotate(a);g.fillStyle=k?c1:c2;g.beginPath();g.ellipse(l*.58,0,l*.5*(k?.86:1),w*(k?.86:1),0,0,TAU);g.fill();g.restore()}g.fillStyle=mid;g.beginPath();g.ellipse(x,y,l*.30,l*.25,0,0,TAU);g.fill()};
  const at=(i,f)=>{g.save();g.beginPath();g.rect((i%4)*T,(i>>2)*T,T,T);g.clip();g.translate((i%4)*T,(i>>2)*T);f();g.restore()};
  at(0,()=>{base(7);for(const[x,y,l]of[[88,92,38],[172,62,42],[142,138,30]]){stem(128+(x-128)*.3,x,y);petals(x,y,9,l,9,'#ffffff','#dfe6f2','#ffc93a')}});
  at(1,()=>{base(6);for(const[x,y,l]of[[96,72,40],[176,108,34]]){stem(128,x,y);petals(x,y,5,l,24,'#ff9a4d','#ee6a34','#6a3a2a',.8)}});
  at(2,()=>{base(6);for(const[x,h]of[[78,64],[126,26],[178,56]]){stem(128+(x-128)*.4,x,h);for(let k=0;k<16;k++){const y=h+k*7.5;g.fillStyle=['#a98cf0','#8a6be0','#c7b0ff'][k%3];for(const s of[-1,1]){g.beginPath();g.ellipse(x+s*(5+k*.55),y+R()*4,8+k*.25,6,s*.5,0,TAU);g.fill()}}}});
  at(3,()=>{base(6);for(const s of[-1,1]){g.strokeStyle='#4f8f35';g.lineWidth=5;g.beginPath();g.moveTo(128,T);g.quadraticCurveTo(128+s*14,70,128+s*74,58);g.stroke();for(let k=0;k<4;k++){const x=128+s*(26+k*17),y=76-k*4+18;g.fillStyle=k%2?'#7fb6ff':'#a9d2ff';g.beginPath();g.moveTo(x-6,y);g.quadraticCurveTo(x-15,y+24,x-17,y+34);g.lineTo(x-6,y+28);g.lineTo(x,y+36);g.lineTo(x+6,y+28);g.lineTo(x+17,y+34);g.quadraticCurveTo(x+15,y+24,x+6,y);g.fill()}}});
  at(4,()=>{base(9);for(let i=0;i<6;i++){const x=44+i*34+R()*10,y=24+R()*46,a=(x-128)*.004;stem(128+(x-128)*.35,x,y+40,'#a9b04a',4);g.save();g.translate(x,y+22);g.rotate(a);for(let k=0;k<44;k++){g.strokeStyle=['#dcc878','#c3ab5c','#efe0a4'][k%3];g.lineWidth=1.7;g.beginPath();g.moveTo(0,28-k*1.3);g.lineTo((k%2?1:-1)*(6+R()*5)*Math.sin((k+6)/50*Math.PI),12-k*1.3-R()*13);g.stroke()}g.restore()}});
  at(5,()=>{for(let i=0;i<7;i++){const a=(i-3)*.36,L=168-Math.abs(i-3)*14;for(let k=2;k<18;k++){const u=k/18,x=128+Math.sin(a)*L*u+a*30*u*u,y=T-Math.cos(a)*L*u+Math.abs(a)*40*u*u,l=34*Math.sin(Math.PI*Math.min(1,u*.9+.12));for(const s of[-1,1]){g.save();g.translate(x,y);g.rotate(a+s*1.15);g.fillStyle=s>0?'#5fa23f':'#7cbb48';g.beginPath();g.ellipse(0,-l*.5,5,l*.5,0,0,TAU);g.fill();g.restore()}}}});
  at(6,()=>{base(8);for(const[x,y]of[[84,70],[170,44],[140,120]]){stem(128+(x-128)*.3,x,y,'#7aa050',4);for(let k=0;k<46;k++){const a=R()*TAU;g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=2.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*28,y+Math.sin(a)*28);g.stroke()}g.fillStyle='#fff';for(let k=0;k<30;k++){const a=R()*TAU;g.beginPath();g.arc(x+Math.cos(a)*28,y+Math.sin(a)*28,3.6,0,TAU);g.fill()}}});
  at(7,()=>{for(let i=0;i<15;i++){const x=30+R()*196,y=120+R()*96;stem(128+(x-128)*.6,x,y,'#5a9440',3.5);for(let k=0;k<3;k++){const a=TAU*k/3-.5;g.fillStyle=['#69b04a','#86c75a','#55994a'][k];g.beginPath();g.ellipse(x+Math.cos(a)*11,y+Math.sin(a)*8,12,9,a,0,TAU);g.fill()}}for(const[x,y]of[[80,96],[176,82],[130,128]]){stem(128,x,y,'#5a9440',4);petals(x,y,8,18,6,'#ffd0e2','#f59ac0','#fff0f6',.9)}});
  const d=g.getImageData(0,0,T*4,T*2).data;for(let i=0;i<d.length;i+=4)if(d[i+3]<20){d[i]=120;d[i+1]=165;d[i+2]=70}
  return mkTex(T*4,T*2,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(d.buffer),{mip:1})}

// ---------- 地形高度 ----------
const PEAKS=[[330,-1950,1050,1250],[1000,-1750,560,900],[-520,-2300,520,1000],[-1700,-1500,480,900],[1900,-900,520,900],[-2200,300,420,900],[2100,900,430,950],[700,2300,460,1000],[-900,2200,380,900]];
function farH(x,z){let h=6+(fbm(x*.0032+9,z*.0032+4,4)-.42)*46;
  for(const[a,b,H,R]of PEAKS){const d=Math.hypot(x-a,z-b)/R;if(d>=1)continue;const w=(fbm(x*.0018,z*.0018,2)-.5)*.35;const t=clamp(1-d+w*(1-d)*d*3);const r=ridged(x*.0021+a,z*.0021+b,5);h=Math.max(h,H*Math.pow(t,1.55)*(.52+.72*r)+h*.6)}
  return h}
// 花池轮廓：四角内凹、四边外鼓
function poolOutline(cx,cz,a,b,rb,rc,n=9){const q=[];const Q=[];
  for(let i=0;i<=n;i++){const t=Math.PI/2*i/n;Q.push([a+rb*Math.cos(t),rb*Math.sin(t)])}
  for(let i=0;i<=n;i++){const t=-Math.PI/2-Math.PI/2*i/n;Q.push([a+rc*Math.cos(t),b+rc*Math.sin(t)])}
  for(let i=0;i<=n;i++){const t=Math.PI/2*i/n;Q.push([rb*Math.cos(t),b+rb*Math.sin(t)])}
  const put=(x,z)=>{const l=q[q.length-1];if(!l||Math.hypot(l[0]-x,l[1]-z)>.05)q.push([x,z])};
  for(const[x,z]of Q)put(x,z);for(const[x,z]of[...Q].reverse())put(-x,z);for(const[x,z]of Q)put(-x,-z);for(const[x,z]of[...Q].reverse())put(x,-z);
  if(Math.hypot(q[0][0]-q[q.length-1][0],q[0][1]-q[q.length-1][1])<.05)q.pop();return q.map(([x,z])=>[x+cx,z+cz])}
function offsetLoop(P,d){const n=P.length;return P.map((p,i)=>{const a=P[(i+n-1)%n],b=P[(i+1)%n];const t=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...t);return[p[0]+t[1]/l*d,p[1]-t[0]/l*d]})}
function sdLoop(P,x,z){let d=1e9,s=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j],ex=b[0]-a[0],ez=b[1]-a[1],wx=x-a[0],wz=z-a[1],t=clamp((wx*ex+wz*ez)/(ex*ex+ez*ez));d=Math.min(d,Math.hypot(wx-ex*t,wz-ez*t));
  if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])s=!s}return s?-d:d}
const POOLS=[poolOutline(0,8,27,38,9,8),poolOutline(74,34,14,24,6,6),poolOutline(-74,34,14,24,6,6)];
const GY=1.6;
function rawH(x,z){
  const n1=fbm(x*.011+3,z*.011+8,4)-.5,n2=fbm(x*.03+1,z*.03+5,3)-.5;
  let h=7+n1*17+n2*3;
  // 南边的大湖和小岛
  const lk=1-sst(.72,1.08,Math.hypot((x-6)/300,(z-318)/165)+n1*.22);h=mix(h,-5.2+Math.max(0,n1*34+n2*8)*1.0,lk);
  // 观景坡
  const v=1-sst(24,74,Math.hypot(x*.80,(z-122)));h=mix(h,12,v);
  // 西侧台地
  const w=sst(-126,-139,x+n2*16)*(1-sst(36,64,z+n1*50));h=mix(h,34+n1*14,w);
  // 东侧高崖，两级
  const e=sst(120,132,x+n2*18)*(1-sst(52,86,z+n1*50));h=mix(h,40+n1*12,e);
  const e2=sst(168,184,x+n1*50)*(1-sst(-20,30,z+n1*60));h=mix(h,86+n1*18,e2);
  // 北墙后的高地
  const nn=sst(-118,-124,z)*(1-sst(120,140,x));h=mix(h,27+n1*10+sst(-200,-360,z)*16,nn*(1-w));
  // 花园平地
  const g=sst(-116,-108,x)*(1-sst(108,116,x))*sst(-122,-120,z)*(1-sst(72,96,z));h=mix(h,GY,g);
  // 在北墙内侧挖出城谷，门槛与街面齐平。两翼渐入原有高地。
  const valley=sst(-111,-115,z)*sst(-261,-238,z)*sst(92,64,Math.abs(x));
  h=mix(h,12.20,valley);
  h=mix(h,farH(x,z),sst(385,500,Math.max(Math.abs(x),Math.abs(z))));
  for(const P of POOLS){const b=P[0];if(Math.abs(x)>104||z>70||z<-56)break;const d=sdLoop(P,x,z);if(d<4.6)h=mix(-4,h,sst(1.0,2.8,d))}
  return h}
const HM=new Float32Array(HN*HN);
function bakeHeight(){for(let j=0;j<HN;j++)for(let i=0;i<HN;i++)HM[j*HN+i]=rawH(-HALF+i*2,-HALF+j*2)}
function H(x,z){const u=clamp((x+HALF)/2,0,HN-1.001),v=clamp((z+HALF)/2,0,HN-1.001),i=u|0,j=v|0,f=u-i,g=v-j,o=j*HN+i;return(HM[o]*(1-f)+HM[o+1]*f)*(1-g)+(HM[o+HN]*(1-f)+HM[o+HN+1]*f)*g}
function slope(x,z,e=3){return Math.hypot(H(x+e,z)-H(x-e,z),H(x,z+e)-H(x,z-e))/(2*e)}

// ---------- 控制图：R 长草 G 小路 B 开花 ----------
const PATHS=[[[0,97],[0,52]],[[0,52],[44,52],[48,8],[44,-40],[0,-44]],[[0,52],[-44,52],[-48,8],[-44,-40],[0,-44]],[[0,-44],[0,-66]],[[48,8],[100,8]],[[-48,8],[-100,8]],[[44,-40],[72,-60],[80,-84]],[[-44,-40],[-72,-60],[-80,-84]],[[44,52],[74,68]],[[-44,52],[-74,68]],
  [[0,134],[8,160],[34,186],[60,214]],[[0,134],[-30,150],[-70,160],[-110,150]]];
let CTL;
function bakeControl(){const S=1024,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,S,S);g.lineCap=g.lineJoin='round';g.translate(512,512);
  g.strokeStyle='#0f0';for(const p of PATHS){g.lineWidth=p===PATHS[0]||p===PATHS[3]?7:4.2;g.beginPath();g.moveTo(...p[0]);if(p.length>3)for(let i=1;i<p.length-1;i++){const m=[(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2];i==p.length-2?g.quadraticCurveTo(...p[i],...p[i+1]):g.quadraticCurveTo(...p[i],...m)}else for(const q of p.slice(1))g.lineTo(...q);g.stroke()}
  // 花园里几何形的草坪边线
  g.lineWidth=1.6;for(const s of[-1,1]){g.strokeRect(s*74-32,-32,64,26);g.strokeRect(s*74-34,68,68,20);g.beginPath();g.arc(s*74,-19,9,0,TAU);g.stroke()}
  g.fillStyle='#0f0';g.beginPath();g.arc(0,118,24,0,TAU);g.fill();
  const d=g.getImageData(0,0,S,S).data,o=new Uint8Array(S*S*4);
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const k=(j*S+i)*4,x=i-512+.5,z=j-512+.5,p=d[k+1]/255,h=H(x,z);let gr=(1-p)*sst(.9,.55,slope(x,z,1.5))*sst(1.1,2,h+.4);
    if(NOGRASS.some(b=>Math.abs(x-b[0])<b[2]&&Math.abs(z-b[1])<b[3]))gr=0;if(Math.abs(x)<106&&z<72&&z>-56)for(const P of POOLS)if(sdLoop(P,x,z)<4.8){gr=0;break}
    o[k]=gr*255;o[k+1]=p*255;o[k+2]=clamp((fbm(x*.035+40,z*.035,3)-.50)*5)*255;o[k+3]=255}
  CTL=o;return mkTex(S,S,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,o)}
const NOGRASS=[[0,-168,30,54],[0,-223,22,17],[0,-168,56,5],[0,185,7,46],[0,-86,24,28],[62,-19,17,15],[-62,-19,17,15],[80,-94,11,11],[-80,-94,11,11],[0,-117,140,7],[0,57,7,9],[0,-37,7,7]];
const ctlAt=(x,z,c)=>CTL[(clamp(z+512,0,1023)|0)*4096+(clamp(x+512,0,1023)|0)*4+c]/255;

// ---------- 建筑 ----------
const ST=[.87,.86,.78],ST2=[.80,.81,.75],ST3=[.93,.90,.80],WARM=[.88,.77,.58];
const groundAO=(y0,k=5)=>p=>mix(.58,1,sst(0,1,(p[1]-y0)/k));
function column(m,x,y,z,r,h,seg=12){m.push(M4.t(x,y,z));m.box(0,0,0,r*2.9,r*.55,r*2.9,.08);m.lathe([[r*1.28,r*.5],[r*1.36,r*.75],[r*1.12,r*1.0],[r,r*1.25],[r*.96,h*.5],[r*.84,h-r*1.2],[r*.98,h-r*1.1],[r*1.30,h-r*.55]],seg);m.box(0,h-r*.55,0,r*2.9,r*.55,r*2.9,.08);m.pop()}
function balustrade(m,pts,y,step=.95){for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ya=typeof y=='function'?y(a):y,yb=typeof y=='function'?y(b):y;
    m.push(M4.basis([dx/L,(yb-ya)/L,dz/L],[0,1,0],[-dz/L,0,dx/L],[a[0],ya,a[1]]));m.box(L/2,0,0,L,.18,.62);m.box(L/2,.98,0,L,.20,.56,.05);
    const s=m.solid;m.solid=false;m.det=true;const n=Math.max(1,Math.round(L/step));for(let k=0;k<n;k++){m.push(M4.t((k+.5)*L/n,.16,0));m.lathe([[.10,0],[.17,.22],[.08,.52],[.12,.82]],6);m.pop()}m.solid=s;m.det=false;m.pop()}}
function post(m,x,y,z,s=1){m.push(M4.t(x,y,z),M4.s(s));m.box(0,0,0,.95,1.35,.95,.08);m.box(0,1.35,0,1.2,.2,1.2,.06);m.lathe([[.12,1.55],[.42,1.75],[.46,2.0],[.24,2.3],[0,2.55]],8);m.pop()}
function stairs(m,x,y0,z0,w,y1,z1,rail=true){ // 从 z0(低) 到 z1(高)
  const n=Math.max(2,Math.round((y1-y0)/.42)),dz=(z1-z0)/n,dy=(y1-y0)/n;const s=m.solid;m.solid=false;
  for(let i=0;i<n;i++)m.box(x,y0-1.2,z0+dz*(i+.5),w,dy*(i+1)+1.2,Math.abs(dz)*1.02);
  m.solid=true;const c=m.col;const k=m.i.length;m.poly([[x-w/2,y0,z0],[x+w/2,y0,z0],[x+w/2,y1,z1],[x-w/2,y1,z1]]);m.ghost=(m.ghost||[]);m.ghost.push([k,m.i.length]);m.solid=s;
  if(rail)for(const q of[-1,1]){const X=x+q*(w/2+.55);m.push();const L=Math.hypot(z1-z0,y1-y0);m.poly([[X-.5,y0-2,z0],[X-.5,y0-2,z1],[X-.5,y1+.7,z1],[X-.5,y0+.7,z0]]);m.poly([[X+.5,y0-2,z1],[X+.5,y0-2,z0],[X+.5,y0+.7,z0],[X+.5,y1+.7,z1]]);m.poly([[X-.5,y0+.7,z0],[X-.5,y1+.7,z1],[X+.5,y1+.7,z1],[X+.5,y0+.7,z0]]);m.poly([[X-.5,y0-2,z0],[X-.5,y0+.7,z0],[X+.5,y0+.7,z0],[X+.5,y0-2,z0]]);m.pop();post(m,X,y0,z0,1.1);post(m,X,y1,z1,1.1)}}
// 斜坡碰撞面不需要画出来
function dropGhost(m){if(!m.ghost)return;const kill=new Set();for(const[a,b]of m.ghost)for(let i=a;i<b;i+=3)kill.add(i);m.ghostTris=[];const I=[],h=[];for(let i=0;i<m.i.length;i+=3){if(kill.has(i))continue;I.push(m.i[i],m.i[i+1],m.i[i+2]);h.push(m.hit[i/3])}
  const g={i:[],hit:[],p:m.p,mt:m.mt};for(const i of kill){g.i.push(m.i[i],m.i[i+1],m.i[i+2]);g.hit.push(1)}m.i=I;m.hit=h;return g}
function pool(m,P,y){const L=[[0,-5],[0,y-.1],[.12,y+.02],[.7,y+.02],[.8,y-.16],[4.5,y-.16],[4.6,y-.32],[4.6,y-1.6]];const loops=L.map(([d,h])=>offsetLoop(P,d).map(p=>[p[0],h,p[1]]));const n=P.length;
  for(let k=0;k<L.length-1;k++){let u=0;const A=loops[k],B=loops[k+1];for(let i=0;i<n;i++){const j=(i+1)%n;const w=Math.hypot(A[j][0]-A[i][0],A[j][2]-A[i][2]);m.poly([A[i],A[j],B[j],B[i]],q=>[(q===A[i]||q===B[i])?u:u+w,Math.abs(L[k][1]-L[k+1][1])>.5?q[1]:(q===A[i]||q===A[j]?0:Math.abs(L[k+1][0]-L[k][0]))]);u+=w}}}
function rotunda(m,x,y,z,r,h,dome=true){m.push(M4.t(x,y,z));m.ao=groundAO(y,6);m.set(ST,0);m.lathe([[r+2.4,-1.5],[r+2.4,.35],[r+1.5,.4],[r+1.5,.8],[r+.8,.85],[r+.8,1.2],[0,1.2]],28,{flat:1});
  for(let i=0;i<8;i++){const a=TAU*(i+.5)/8;column(m,Math.cos(a)*r,1.2,Math.sin(a)*r,.55,h,10)}
  m.set(ST3,0);m.lathe([[r-.8,h+1.2],[r+.75,h+1.2],[r+.75,h+2.0],[r+1.25,h+2.15],[r+1.25,h+2.7],[r+.5,h+2.85]],28,{flat:1});
  if(dome){m.set([.62,.74,.66],0);m.lathe([[r+.5,h+2.85],[r+.35,h+4.0],[r*.82,h+5.6],[r*.48,h+7.0],[r*.16,h+7.6],[.5,h+7.7],[.6,h+8.4],[.2,h+8.9],[0,h+10.4]],28);m.lathe([[0,h+6.6],[r*.7,h+4.6],[r-.5,h+2.4],[r-.8,h+1.2]],20)}m.ao=null;m.pop()}
// 花盏高塔：塔顶托着一个小花园
function chalice(m,x,z,h,r,trees,R){const y=H(x,z)-2;m.push(M4.t(x,y,z));m.ao=groundAO(y,10);m.set(ST2,0);
  m.lathe([[r*1.25,0],[r*1.25,3],[r*1.02,4],[r*.86,h*.35],[r*.80,h*.62],[r*.92,h*.72],[r*1.45,h*.82],[r*2.15,h*.90],[r*2.35,h*.95],[r*2.35,h*.98],[r*2.2,h]],24);
  m.set(ST3,0);m.lathe([[r*.84,h*.40],[r*.98,h*.41],[r*.98,h*.43],[r*.83,h*.44]],24,{flat:1});m.lathe([[r*2.2,h],[r*2.0,h],[r*1.95,h-1.2],[0,h-.9]],24,{flat:1});m.set([.42,.62,.26],1);m.lathe([[r*2.02,h-.9],[r*1.2,h-.2],[0,h+.4]],20);
  for(let i=0;i<10;i++){const a=TAU*i/10;m.set([.30,.38,.42],2);m.push(M4.ry(-a),M4.t(r*.90,h*.52,0));m.box(0,0,0,.5,2.6,1.1);m.pop()}
  m.ao=null;m.pop();for(let i=0;i<5;i++){const a=R()*TAU,q=i?r*(.5+R()*1.1):0;trees.push({k:i?2:0,x:x+Math.cos(a)*q,y:y+h-.4,z:z+Math.sin(a)*q,s:i?1:r*.13+.35,far:1})}}
// 细长尖塔，顶上悬着石环
function spire(m,x,z,h,r){const y=H(x,z)-2;m.push(M4.t(x,y,z));m.ao=groundAO(y,12);m.set(ST2,0);m.lathe([[r*1.3,0],[r*1.3,2.5],[r*1.1,3.2],[r*1.22,h*.25],[r*1.12,h*.5],[r*.72,h*.78],[r*.34,h*.93],[r*.30,h*.95]],22);
  for(let k=0;k<3;k++)for(let i=0;i<6;i++){const a=TAU*(i+k*.5)/6,hy=h*(.30+k*.17),q=r*[1.2,1.10,.80][k];m.set([.27,.35,.42],2);m.push(M4.ry(-a),M4.t(q-.15,hy,0),M4.rz(k*.10));m.lathe([[1.0,0],[0,.02]],12,{});m.push(M4.rz(-Math.PI/2));m.lathe([[1.15,0],[1.15,.32],[.85,.36],[.80,.1],[0,.1]],14,{flat:1});m.pop();m.pop()}
  m.set(ST3,0);m.lathe([[r*.5,h*.95],[r*.62,h*.96],[r*.62,h*.975],[r*.3,h*.98]],16,{flat:1});m.push(M4.t(0,h*1.06,0),M4.rx(Math.PI/2+.25));ringSolid(m,r*1.25,r*.16);m.pop();m.set([.62,.95,1.0],3);m.ball(0,h*1.06,0,r*.34);m.ao=null;m.pop()}
function ringSolid(m,R,t,a0=0,a1=TAU){const p=[];const n=Math.ceil(40*(a1-a0)/TAU);let pr=null;for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,c=Math.cos(a),s=Math.sin(a);const P=[[R-t,-t],[R+t,-t],[R+t,t],[R-t,t]].map(([r,h])=>[c*r,h,s*r]);if(pr)for(let k=0;k<4;k++){const j=(k+1)%4;m.poly([pr[k],pr[j],P[j],P[k]],q=>{const o=pr.indexOf(q);return[(o>=0?i-1:i)*R*(a1-a0)/n,(o>=0?o:P.indexOf(q))*t]})}else if(a1-a0<TAU-.01)m.poly(P);pr=P}if(a1-a0<TAU-.01)m.poly([...pr].reverse())}
// 拱廊平台
function arcade(m,x,z,s,trees,R){const y=GY-.3,w=30,d=24,h=8.2;m.push(M4.t(x,y,z));m.ao=groundAO(y,7);m.set(ST,0);
  for(const q of[-1,1])for(let i=0;i<5;i++){m.push(M4.t(-w/2+3+i*6,0,q*(d/2-.6)));m.arch(6,h,1.2,2.0,3.6);m.pop()}
  for(const q of[-1,1])for(let i=0;i<3;i++){m.push(M4.t(q*(w/2-.6),0,(i-1)*7.2),M4.ry(Math.PI/2));m.arch(7.2,h,1.2,2.2,3.4);m.pop()}
  m.box(0,h,0,w,1.0,d);m.set(ST3,0);m.box(0,h+.55,0,w+1.4,.55,d+1.4,.12);for(let i=0;i<6;i++)for(const q of[-1,1]){m.box(-w/2+i*6,0,q*(d/2),1.3,h+.4,1.5,.12)}
  m.set([.70,.76,.52],0);m.box(0,h+1.0,0,w-2,.12,d-2);
  const Y=h+1.1;const W=w/2-.1,D=d/2-.1;m.set(ST3,0);balustrade(m,[[-W,-D],[W,-D]],Y);balustrade(m,[[-W,-D],[-W,D]],Y);balustrade(m,[[W,-D],[W,D]],Y);balustrade(m,[[-W,D],[-4,D]],Y);balustrade(m,[[4,D],[W,D]],Y);
  for(const[a,b]of[[-W,-D],[W,-D],[-W,D],[W,D],[0,-D],[-W,0],[W,0]])post(m,a,Y,b,1.05);
  m.set(ST,0);m.box(0,0,d/2+1.5,7,h+1.1,3.2);stairs(m,0,.2,d/2+15,6,h+1.1,d/2+3);m.ao=null;m.pop();
  for(let i=0;i<9;i++){const a=(R()-.5)*(w-7),b=(R()-.5)*(d-7);if(Math.abs(a)<5&&b>0)continue;trees.push({k:i<2?0:2,x:x+a,y:y+h+1.0,z:z+b,s:i<2?.62:.8+R()*.5})}}

// 给港口的阶梯、城内街巷及门外休憩花园留出净空。
function reserved(x,z){
  return Math.abs(x)<7&&z>139&&z<230 ||
    Math.abs(x)<67&&z<-113&&z>-242 ||
    Math.abs(Math.abs(x)-38)<12&&Math.abs(z+73)<12;
}
function buildWorld(){
  const m=new Mesh(),R=rng(77),trees=[];m.R=R;
  // 池边石岸
  m.ao=()=>.98;m.set(ST3,0);POOLS.forEach(P=>pool(m,P,GY+.34));
  // 主池上的石桥与中央小岛
  m.ao=p=>mix(.6,1,sst(-1,3.2,p[1]));m.set(ST,0);
  const bridge=(z0,z1)=>{const n=16,W=5.4;const y=t=>GY+.35+Math.sin(t*Math.PI)*1.5;for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,za=mix(z0,z1,a),zb=mix(z0,z1,b);const u=t=>-.6+Math.abs(Math.sin(t*Math.PI*2))*2.2;
      const A=y(a),B=y(b),a0=Math.min(u(a),A-.7),b0=Math.min(u(b),B-.7),w=W/2;m.poly([[-w,A,za],[w,A,za],[w,B,zb],[-w,B,zb]]);m.poly([[-w,b0,zb],[w,b0,zb],[w,a0,za],[-w,a0,za]]);
      m.poly([[-w,a0,za],[-w,A,za],[-w,B,zb],[-w,b0,zb]]);m.poly([[w,b0,zb],[w,B,zb],[w,A,za],[w,a0,za]])}
    const mid=(z0+z1)/2;m.box(0,-5,mid,5.8,5.2,2.2,.2);
    for(const s of[-1,1]){const pts=[];for(let i=0;i<=8;i++)pts.push([s*2.55,mix(z0,z1,i/8)]);balustrade(m,pts,p=>y((p[1]-z0)/(z1-z0)));for(let i=0;i<=8;i+=2)post(m,s*2.55,y(i/8),mix(z0,z1,i/8),.95)}};
  bridge(55,19);bridge(-3,-39);
  m.set(ST3,0);m.push(M4.t(0,0,8));m.lathe([[13.2,-5],[12.6,1.4],[13.3,1.7],[13.3,2.35],[0,2.35]],36,{flat:1});m.set([.52,.70,.30],0);
  m.set(ST,0);m.lathe([[5.2,2.3],[5.2,3.0],[4.4,3.05],[4.4,3.5],[0,3.5]],30,{flat:1});m.pop();
  // 岛中央：悬空石环
  m.push(M4.t(0,10.6,8));m.set(ST3,0);m.push(M4.rx(Math.PI/2));ringSolid(m,6.0,.62);m.pop();m.set([.60,.95,1.0],3);m.ball(0,0,0,.95,1.35,.95,8,6);m.pop();m.set(ST3,0);
  for(let i=0;i<12;i++){const a=TAU*(i+.5)/12;if(Math.abs(Math.cos(a))<.30)continue;post(m,Math.cos(a)*12.2,2.35,8+Math.sin(a)*12.2,1.15)}
  // 观景台上的花坛
  m.ao=()=>.98;for(let i=0;i<8;i++){const a=TAU*(i+.5)/8,x=Math.cos(a)*17.6,z=118+Math.sin(a)*17.6;m.set(ST,0);m.push(M4.t(x,12.3,z));m.lathe([[1.9,0],[1.9,.5],[1.5,.6],[1.6,1.0],[1.9,1.1],[1.9,1.3],[1.6,1.3],[1.6,1.1],[0,1.1]],14,{flat:1});m.pop();trees.push(i%2?{k:2,x,y:13.2,z,s:.95}:{k:3,x,y:13.0,z,s:.42})}
  m.set(ST2,0);for(let i=0;i<16;i++){m.push(M4.t(0,12.33,118),M4.ry(TAU*(i+.5)/16));m.box(10,0,0,7.2,.07,i%2?.35:.9);m.pop()}
  // 南侧观景台：半圆栏杆和两层大台阶
  m.ao=groundAO(8,6);m.set(ST3,0);m.push(M4.t(0,0,118));m.ao=()=>.98;m.lathe([[23,2],[23,11.4],[23.8,11.7],[23.8,12.35],[0,12.35]],48,{flat:1});m.set(ST2,0);m.lathe([[15,12.35],[15,12.42],[14,12.42],[14,12.35]],40,{flat:1});m.lathe([[6,12.35],[6,12.42],[5.2,12.42],[5.2,12.35]],30,{flat:1});m.pop();
  m.set(ST3,0);for(const[a0,a1]of[[-Math.PI/2+.27,Math.PI/2-.3],[Math.PI/2+.3,Math.PI*1.5-.27]]){const pts=[],n=16;for(let i=0;i<=n;i++){const a=mix(a0,a1,i/n);pts.push([Math.cos(a)*22.4,118+Math.sin(a)*22.4])}balustrade(m,pts,12.35);for(let i=0;i<=n;i+=4)post(m,pts[i][0],12.35,pts[i][1],1.1)}
  m.set(ST,0);stairs(m,0,GY+.1,70,10.5,12.3,96);
  // 拱廊平台、圆亭
  arcade(m,62,-19,1,trees,R);arcade(m,-62,-19,-1,trees,R);
  rotunda(m,80,GY,-94,7.4,11);rotunda(m,-80,GY,-94,7.4,11);
  // 北墙
  m.ao=groundAO(GY,12);m.set(ST2,0);const top=27;
  for(const s of[-1,1]){for(let i=0;i<8;i++){const x=s*(24+i*14.5),h=top-(R()<.35?R()*3:0);m.box(x+s*7,-3,-119,14.6,h+3,9);m.set(ST3,0);m.box(x+s*7,h-1.6,-119,14.6,1.2,10.4,.2);m.set(ST2,0);
      m.box(x,-3,-113.8,3.0,top+1,3.0,.3);m.set(ST,0);m.box(x,top-3,-113.6,3.8,1.2,3.8,.2);m.box(x+s*7,-2,-114.2,14.6,6.4,1.4,.25);m.set(ST2,0);
      if(i%2==0){m.push(M4.t(x+s*7.3,8,-114.4));m.arch(8,13,.7,2.7,7);m.set([.42,.50,.52],0);m.box(0,0,-.35,5.4,10.5,.2);m.set(ST2,0);m.pop()}}}
  // 大门
  m.set(ST,0);for(const s of[-1,1]){m.box(s*18,-3,-117,9.5,45,14,.5);m.set(ST3,0);m.box(s*18,41,-117,11.5,2.2,16,.4);m.box(s*18,43.2,-117,7,3.4,10,.4);m.push(M4.t(s*18,46.6,-117));m.lathe([[3.6,0],[3.8,1],[2.6,3.2],[.6,4.2],[.5,5.2],[0,7.5]],16);m.pop();
    m.set(ST2,0);for(let k=0;k<5;k++)m.box(s*18,9+k*6,-109.8,5.4,4.2,.8,.2);m.set(ST,0)}
  m.push(M4.t(0,12,-117));m.arch(28,28,9,9.5,15,18);m.pop();m.set(ST3,0);m.box(0,40,-117,30,2.4,12,.4);m.push(M4.t(0,12,-112.2));m.arch(24,26.6,1.2,10.6,15,20);m.pop();
  // 门扇和金色星盘由 City 与碰撞体同步驱动。
  City.build(m,trees);
  // 门前高台与台阶
  m.ao=groundAO(GY,8);m.set(ST,0);m.box(0,-1,-104,40,13,18,.4);m.set(ST3,0);m.box(0,11.6,-104,41.4,.75,19.4,.2);stairs(m,0,GY+.1,-68,13,12.35,-94.4);
  for(const s of[-1,1]){balustrade(m,[[s*8.2,-94.8],[s*20,-94.8]],12.35);balustrade(m,[[s*20,-94.8],[s*20,-111]],12.35);post(m,s*20,12.35,-94.8,1.2);
    m.set(ST2,0);m.push(M4.t(s*14,0,-94.4));m.arch(11,11.4,1.0,3.0,5);m.set([.33,.42,.44],0);m.box(0,0,-.2,6,8,.2);m.pop();m.set(ST3,0);
    // 石像灯
    m.push(M4.t(s*14,12.35,-101));m.box(0,0,0,3,1.2,3,.2);m.lathe([[1.0,1.2],[.6,2.2],[.55,4.6],[1.3,5.2],[1.3,5.5]],10);m.set([1,.90,.62],3);m.ball(0,6.4,0,.75);m.set(ST3,0);for(let i=0;i<4;i++){m.push(M4.ry(i*Math.PI/2),M4.t(1.05,5.4,0));m.box(0,0,0,.25,2.2,.25);m.pop()}m.lathe([[1.7,7.5],[1.1,8.2],[.2,8.9],[0,9.6]],10);m.pop()}
  // 花园散布的石柱与断柱
  for(const s of[-1,1]){for(const z of[-50,-66]){m.set(ST,0);column(m,s*28,GY,z,1.0,11);m.set(ST3,0);m.push(M4.t(s*28,GY+11,z));m.lathe([[.8,0],[1.6,.8],[1.8,1.6],[1.5,1.6],[0,1.2]],14);m.pop();trees.push({k:2,x:s*28,y:GY+12.0,z,s:.75})}}
  for(const[x,z,h]of[[-98,66,7],[96,62,4.5],[104,-40,9],[-102,-44,5]]){m.set(ST2,0);m.push(M4.t(x,H(x,z)-.3,z));m.lathe([[1.9,0],[1.9,.8],[1.3,1.1],[1.22,h],[.7,h+.5],[0,h+.1]],14);m.pop()}
  // 高塔
  m.ao=null;chalice(m,-166,-46,46,6,trees,R);chalice(m,-196,-150,62,7.5,trees,R);chalice(m,96,-196,54,6.5,trees,R);chalice(m,-60,-210,40,5,trees,R);
  spire(m,-250,-60,74,9);spire(m,40,-262,104,13);spire(m,-116,-300,88,11);spire(m,262,120,70,9);
  // 湖区：半沉的巨环、残门
  const lake=(x,z,f)=>{const y=H(x,z);m.push(M4.t(x,y,z));m.ao=groundAO(Math.max(y,0),8);f(y);m.ao=null;m.pop()};
  lake(-70,196,y=>{m.set(ST3,0);m.push(M4.ry(.5),M4.t(0,9-y,0),M4.rx(Math.PI/2));ringSolid(m,21,1.9,-.38,Math.PI*1.72);m.pop()});
  const gate=(x,z,h,w,a,c=WARM)=>lake(x,z,()=>{m.push(M4.ry(a));m.set(c,0);for(const s of[-1,1]){column(m,s*w/2,-1,0,h*.055,h,12)}m.box(0,h-1,0,w+h*.24,h*.075,h*.17,.15);m.box(0,h-1+h*.075,0,w+h*.33,h*.05,h*.22,.15);m.pop()});
  gate(62,218,26,13,.4);gate(168,228,16,9,-.5);gate(-190,250,20,11,.9);gate(0,336,18,10,1.2);
  lake(118,206,()=>{m.set(WARM,0);m.push(M4.ry(.7),M4.rz(Math.PI/2),M4.t(1.2,-6,0));m.lathe([[1.4,0],[1.3,12],[0,12.2]],14);m.pop()});
  // ---------- 悬崖岩石：沿陡坡自动铺 ----------
  const rk=()=>mix3([.68,.66,.56],[.80,.74,.62],R());let nr=0;
  for(let z=-440;z<440;z+=6.5)for(let x=-440;x<440;x+=6.5){const X=x+(R()-.5)*5,Z=z+(R()-.5)*5;if(reserved(X,Z))continue;if(Math.abs(X)<141&&Z<-104&&Z>-138)continue;if(Math.hypot(X,Z-118)<40&&Z<142)continue;if(Math.abs(X)<104&&Z>-104&&Z<66)continue;
    const s=slope(X,Z,4);if(s<1.05)continue;let lo=1e9,hi=-1e9;for(let a=0;a<8;a++){const h=H(X+Math.cos(a*.785)*7,Z+Math.sin(a*.785)*7);lo=Math.min(lo,h);hi=Math.max(hi,h)}const h=hi-lo;if(h<7)continue;
    const w=5.9+R()*4.8+h*.08;m.set(rk(),1);m.ao=p=>mix(.62,1,sst(lo-1,lo+h*.55,p[1]));m.rock(X,(lo+hi)/2-1.5+(R()-.5)*2,Z,w,h*(.50+R()*.16)+1.5,w*(.8+R()*.4),R,15);nr++}
  m.ao=null;
  // 散落的石头
  for(let i=0;i<70;i++){const a=R()*TAU,r=60+R()*370,x=Math.cos(a)*r,z=Math.sin(a)*r;const h=H(x,z);if(reserved(x,z))continue;if(Math.abs(x)<112&&z<96&&z>-126)continue;if(h<-2||ctlAt(x,z,1)>.2||Math.hypot(x,z-118)<30)continue;const s=R()<.16?2.6+R()*3.6:.5+R()*1.5;m.set(rk(),1);m.rock(x,h+s*.15,z,s*1.2,s*.8,s,R,12,.1);nr++}
  for(const[x,z,s]of[[92,50,2.4],[-92,-6,1.8],[98,-62,3.2],[-100,20,2.4],[52,80,1.6],[-55,82,1.4]]){m.set(rk(),1);m.rock(x,GY+s*.3,z,s*1.2,s,s,R,14,.1)}
  // ---------- 浮空岛 ----------
  const falls=new Mesh();falls.solid=false;
  const isle=(cx,cy,cz,r,main)=>{m.push(M4.t(cx,cy,cz));const RR=rng(cx*7+cz|0);
    // 倒锥形岩体：一圈圈岩柱
    m.ao=p=>mix(.50,1,sst(cy-r*1.0,cy,p[1]));
    for(let k=0;k<4;k++){const q=[.86,.66,.42,.16][k],n=[Math.round(13+r*.12),10,7,3][k];for(let i=0;i<n;i++){const a=TAU*(i+RR()*.5)/n,l=r*[.30,.55,.80,1.0][k]*(.75+RR()*.4),w=r*[.23,.24,.25,.22][k];m.set(mix3([.62,.58,.50],[.76,.69,.57],RR()),1);m.rock(Math.cos(a)*r*q,-l*.97-r*.01,Math.sin(a)*r*q,w,l,w,RR,14,-.0)}}
    m.ao=null;m.set([.5,.7,.28],1);m.lathe([[r*1.0,-r*.06],[r*.98,0],[r*.72,r*.035],[0,r*.05]],30);
    for(let i=0;i<Math.round(r*.35)+5;i++){const a=RR()*TAU,q=r*(.90+RR()*.12),w=r*(.05+RR()*.06);m.set(rk(),1);m.rock(Math.cos(a)*q,-.3,Math.sin(a)*q,w,w*.8,w,RR,12)}
    if(main){m.ao=p=>mix(.6,1,sst(cy,cy+8,p[1]));
      for(let i=0;i<14;i++){const a=TAU*i/14;m.set(ST,0);m.push(M4.ry(-a),M4.t(r*.90,-3,0));m.lathe([[3.4,0],[3.4,8],[4.0,8.6],[4.0,10],[3.4,10.4],[2.4,13],[.3,14.2],[0,15.5]],12);m.pop();if(i%3!=1){const b=TAU*(i+1)/14;const A=[Math.cos(a)*r*.9,Math.sin(a)*r*.9],B=[Math.cos(b)*r*.9,Math.sin(b)*r*.9],L=Math.hypot(A[0]-B[0],A[1]-B[1]);m.push(M4.t((A[0]+B[0])/2,-3,(A[1]+B[1])/2),M4.ry(-(a+b)/2+Math.PI/2));m.box(0,0,0,L-5,7,2.6,.2);m.pop()}}
      m.push(M4.t(0,r*.03,0));m.set(ST3,0);m.lathe([[15,-1],[15,1],[13,1.05],[13,2],[11,2.05],[11,3],[0,3]],32,{flat:1});m.pop();rotunda(m,0,2+r*.03,0,8.5,13);
      m.push(M4.t(0,30,0));m.set(ST3,0);m.push(M4.rx(.18));ringSolid(m,19,.9);m.pop();m.pop();m.set([.62,.95,1],3);m.ball(0,8,0,1.8);m.ao=null}
    m.pop();
    if(main)for(const a of[.6,1.25,2.0,2.75,3.9,5.2]){const x=cx+Math.cos(a)*r*1.09,z=cz+Math.sin(a)*r*1.09,w=5+RR()*4,L=62+RR()*36;const tx=-Math.sin(a),tz=Math.cos(a);let pr=null;for(let i=0;i<=8;i++){const t=i/8,y=cy+1-L*t*t*1.0-L*.0,o=Math.sqrt(t)*3.2;const k=[];for(let j=0;j<=4;j++){const s=(j/4-.5)*w*(1+t*.5);const e=Math.sin(j/4*Math.PI);k.push(falls.v([x+tx*s+Math.cos(a)*o,y,z+tz*s+Math.sin(a)*o],[0,1,0],s,L*t*t,[(1-sst(.45,1,t))*.95,0,0]));falls.c[falls.c.length-1]=e}if(pr)for(let j=0;j<4;j++){falls.tri(pr[j],k[j],pr[j+1]);falls.tri(pr[j+1],k[j],k[j+1])}pr=k}}
    const n=main?26:Math.round(r*.35);for(let i=0;i<n;i++){const a=RR()*TAU,q=r*(main?.30+RR()*.52:RR()*.75);trees.push({k:RR()<.6?0:RR()<.6?1:2,x:cx+Math.cos(a)*q,y:cy+r*.02,z:cz+Math.sin(a)*q,s:.7+RR()*.5,far:main?1:0})}};
  isle(165,176,-318,58,true);isle(50,32,-30,7);isle(30,52,-62,8);isle(60,76,-100,9);isle(56,102,-150,10);isle(94,128,-200,9);isle(122,152,-248,8);isle(-120,96,-120,14);isle(-30,74,196,11);
  // 东崖瀑布落入崖脚
  const fall=(x,z,a,w,y0,y1)=>{const tx=Math.cos(a),tz=Math.sin(a),nx=-tz,nz=tx;let pr=null;for(let i=0;i<=10;i++){const t=i/10,y=mix(y0,y1,t),o=6*Math.pow(t,.5);const k=[];for(let j=0;j<=5;j++){const s=(j/5-.5)*w;k.push(falls.v([x+tx*s+nx*o,y,z+tz*s+nz*o],[0,1,0],s,(y0-y1)*t,[.95,0,0]));falls.c[falls.c.length-1]=Math.sin(j/5*Math.PI)}if(pr)for(let j=0;j<5;j++){falls.tri(pr[j],k[j],pr[j+1]);falls.tri(pr[j+1],k[j],k[j+1])}pr=k}};
  fall(126,-62,Math.PI/2,13,42,1.5);
  // 风石与神庙入口
  windstone(m,14,GY,-57,'花园风石');{const[a,b]=findFlat(-108,176,40,2.2,9);shrine(m,a,b,Math.atan2(-60-a,290-b),'湖畔神庙')}{const[a,b]=findFlat(-190,-80,46,24,52);shrine(m,a,b,Math.atan2(-20-a,60-b),'西崖神庙')}{const[a,b]=findFlat(205,190,46,2.2,14);windstone(m,a,H(a,b),b,'东岸风石')}
  buildDock(m);
  const ghost=dropGhost(m);
  // ---------- 树 ----------
  const TP=[];const ok=(x,z,d)=>{for(const t of TP)if((t[0]-x)**2+(t[1]-z)**2<d*d)return false;return true};
  const busy=(x,z)=>reserved(x,z)||(Math.abs(x)<106&&z<72&&z>-128)||Math.hypot(x,z-118)<27||(Math.abs(x)<9&&z<98&&z>60)||ctlAt(x,z,1)>.12||INTER.some(i=>Math.hypot(x-i.p[0],z-i.p[2])<15);
  const inTown=(x,z)=>{const e=townRing(x,z);return e<52};
  for(let i=0;i<4200&&TP.length<900;i++){const a=R()*TAU,r=40+Math.sqrt(R())*440,x=Math.cos(a)*r,z=Math.sin(a)*r;const h=H(x,z);if(h<1.5||busy(x,z)||slope(x,z,2)>.62||inTown(x,z))continue;const d=fbm(x*.010+60,z*.010,3);if(d<.44+R()*.12)continue;if(!ok(x,z,3.6))continue;
    const south=z>95||x>170;const con=fbm(x*.008+5,z*.008+90,2)+(south?.16:-.14)>.55;const k=R()<.22?2:con?1:0;TP.push([x,z]);trees.push({k,x,y:h-.15,z,s:k==2?.8+R()*.9:k==1?.8+R()*.75:.75+R()*.65})}
  // 花园里规整的树和修剪灌木
  for(const s of[-1,1]){for(const[x,z,k,S]of[[34,62,3,1],[34,-48,3,1],[98,-14,6,1],[100,54,6,1.1],[90,78,6,1],[52,74,3,.95],[104,30,3,1.1],[104,-6,3,1],[56,-52,3,.9],[16,-60,3,.85],[16,66,3,.85],[98,-74,0,.9],[60,-78,0,.8],[40,-86,3,1]])trees.push({k,x:s*x,y:H(s*x,z)-.1,z,s:S});for(let i=0;i<34;i++){const x=s*(20+R()*88),z=-105+R()*195;if(reserved(x,z)||ctlAt(x,z,0)<.6||ctlAt(x,z,1)>.05)continue;trees.push({k:2,x,y:H(x,z)-.1,z,s:.5+R()*.55})}}
  // 墙头与墙后
  for(let i=0;i<26;i++){const x=(R()-.5)*230;if(Math.abs(x)<26)continue;const z=-126-R()*9;trees.push({k:R()<.35?0:2,x,y:H(x,z)-.2,z,s:.8+R()*.4})}
  // 开花的树：成片长在缓坡和路边
  for(const t of trees)if(t.k==0&&!t.far&&t.s>.62&&t.y<30&&fbm(t.x*.011+210,t.z*.011+30,3)>.565)t.k=6;
  for(const[x,z,s]of[[-13,150,1.05],[20,152,.95],[17,168,1.1],[-46,166,1.1],[46,204,1.0],[30,178,.9]]){const h=H(x,z);if(h>1.2)trees.push({k:6,x,y:h-.15,z,s})}
  return{m,ghost,falls,trees,nr}
}
// ---------- 树的原型 ----------
// 顶点：aP=位置+叶片大小  aN=叶团中心(叶)或法线(树干)+AO  aUV=角,类型(0阔叶 1针叶 2树皮 3树冠暗芯),转角
function treeProto(kind,lod){const R=rng(kind*13+7),D=[],I=[],cards=[];let B=[];
  const V12=(p,s,n,ao,u,v,t,q)=>{D.push(p[0],p[1],p[2],s,n[0],n[1],n[2],ao,u,v,t,q);return D.length/12-1};
  const tube=(pts,rad,seg,flare=0)=>{let pr=-1;for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],y=norm(sub(b,a)),x=norm(cross(Math.abs(y[1])>.95?[0,0,1]:[0,1,0],y)),z=cross(x,y),t=i/(pts.length-1),k=D.length/12;
      for(let j=0;j<=seg;j++){const w=TAU*j/seg,n=add(mulS(x,Math.cos(w)),mulS(z,Math.sin(w)));const r=rad(t)*(flare?1+flare*Math.pow(1-t,6)*(1+.35*Math.sin(w*4+1)):1);V12(add(pts[i],mulS(n,r)),0,n,mix(1,.72,t),w,t*4,2,0)}if(pr>=0)for(let j=0;j<seg;j++)I.push(pr+j,k+j,pr+j+1,pr+j+1,k+j,k+j+1);pr=k}};
  const seg=[8,5,3][lod],stp=[7,4,2][lod];const bend=(a,b,c,rd,fl)=>{const p=[];for(let i=0;i<=stp;i++){const t=i/stp;p.push(mix3(mix3(a,b,t),mix3(b,c,t),t))}tube(p,rd,seg,fl)};
  const bl=(x,y,z,r,sy=1)=>B.push({x,y,z,r,sy});let cc=[0,5.6,0],TH=0;
  if(kind==0){bl(0,7.6,0,2.15);bl(2.1,6.4,.4,1.75);bl(-2.0,6.2,.9,1.8);bl(.3,6.0,-2.0,1.75);bl(.5,6.1,2.1,1.7);bl(-1.3,7.5,-1.3,1.45);bl(1.4,7.9,1.0,1.4);bl(-2.7,5.2,-.6,1.15);bl(2.7,5.3,-.9,1.15);bl(-.6,8.9,.3,1.25);cc=[0,5.9,0];TH=4.0}
  if(kind==4){bl(.1,11.2,0,1.5);bl(-.5,9.8,.6,1.75);bl(.9,9.0,-.4,1.8);bl(-1.2,7.9,-.5,1.7);bl(1.3,7.2,.8,1.7);bl(-.7,6.4,1.2,1.5);bl(.2,6.2,-1.3,1.6);bl(-1.8,5.6,.3,1.15);bl(1.9,5.4,-.3,1.1);cc=[0,7.6,0];TH=4.2}
  if(kind==5){bl(.4,5.5,0,1.7,.72);bl(2.4,5.2,.5,1.7,.68);bl(4.0,4.6,-.2,1.25,.7);bl(-1.9,5.4,-.4,1.8,.68);bl(-3.5,4.7,.5,1.3,.7);bl(.2,4.9,2.4,1.6,.68);bl(-.3,4.8,-2.4,1.65,.68);bl(1.9,4.5,-2.3,1.2,.7);bl(-1.7,4.5,2.3,1.2,.7);bl(.3,6.4,.2,1.3,.7);cc=[0,3.6,0];TH=2.5}
  if(kind==3){for(let i=0;i<8;i++){const t=i/7;bl((R()-.5)*.35,1.7+t*9.0,(R()-.5)*.35,mix(1.35,.50,Math.pow(t,1.3))*(i==0?.9:1),1.25)}cc=[0,4.5,0]}
  if(kind==2){bl(0,.85,0,1.10,.9);bl(1.05,.6,.35,.80,.85);bl(-.9,.6,.55,.85,.85);bl(.1,.62,-.95,.82,.85);bl(.35,.75,.95,.70,.85);cc=[0,.1,0]}
  // 树干、板根、分枝：每团树叶都有自己的枝
  if(kind==0||kind==4||kind==5){const lean=kind==5?.55:.18,top=[lean*.5,TH,.1],r0=[.52,0,0,0,.46,.55][kind];bend([0,-.7,0],[-lean,TH*.5,.12],top,t=>mix(r0,r0*.62,t),.75);
    if(lod<2)for(let i=0;i<5;i++){const a=TAU*(i+.3)/5+R()*.5;bend([Math.cos(a)*.18,.75,Math.sin(a)*.18],[Math.cos(a)*.62,.22,Math.sin(a)*.62],[Math.cos(a)*1.15,-.95,Math.sin(a)*1.15],t=>mix(r0*.42,.05,t),0)}
    if(lod<2)B.forEach((b,i)=>{const s=[top[0]*mix(.4,1,R()),TH*mix(.74,1.02,kind==4?clamp((b.y-5)/6):R()),top[2]],m=[b.x*.42+(R()-.5)*.4,mix(s[1],b.y,.42)-(kind==5?-.35:.05),b.z*.42+(R()-.5)*.4];if(kind==4&&b.y>8)s[1]=Math.min(b.y-2,TH+1.5);const w=r0*mix(.30,.46,b.r/2.1);bend(s,m,[b.x,b.y,b.z],t=>mix(w,w*.28,t));
      if(lod==0)for(let k=0;k<2;k++){const a=R()*TAU,q=mix3(m,[b.x,b.y,b.z],.35);bend(q,add(q,[Math.cos(a)*b.r*.3,b.r*.18,Math.sin(a)*b.r*.3]),add([b.x,b.y,b.z],[Math.cos(a)*b.r*.72,-b.r*.10,Math.sin(a)*b.r*.72]),t=>mix(w*.40,w*.12,t))}});
    else bend(top,[0,TH+1,0],[0,cc[1]+1,0],t=>r0*.4)}
  if(kind==3){bend([0,-.6,0],[0,1.2,0],[0,6,0],t=>mix(.26,.08,t),.6)}
  if(kind==1){bend([0,-.7,0],[.05,4,0],[0,10.6,0],t=>mix(.34,.05,t),.7)}
  // 暗芯：补住叶缝，让树冠有厚度
  const core=(c,rx,ry,rz,C,ao)=>{const S=[8,6,5][lod],Tn=[5,4,3][lod],k=D.length/12;for(let i=0;i<=Tn;i++)for(let j=0;j<=S;j++){const a=-Math.PI/2+Math.PI*i/Tn,w=TAU*j/S,d=[Math.cos(a)*Math.cos(w),Math.sin(a),Math.cos(a)*Math.sin(w)];V12([c[0]+d[0]*rx,c[1]+d[1]*ry,c[2]+d[2]*rz],0,C,ao*(.75+.25*d[1]),0,0,3,0)}for(let i=0;i<Tn;i++)for(let j=0;j<S;j++){const a=k+i*(S+1)+j,b=a+S+1;I.push(a,b,a+1,a+1,b,b+1)}};
  const card=(p,s,C,ao,t,q)=>cards.push([p,s,C,ao,t,q]);
  if(kind==1){const HT=11.2,LY=[11,8,6][lod],MB=[8,5,3][lod];for(let i=0;i<LY;i++){const t=i/(LY-1),y=mix(1.9,10.6,Math.pow(t,.92)),r=mix(2.75,.28,Math.pow(t,.86)),nb=Math.max(3,Math.round(MB*(1-t*.55)));
      for(let k=0;k<nb;k++){const a=TAU*(k+(i%2)*.5+R()*.25)/nb,q=[Math.cos(a),0,Math.sin(a)],nc=lod==0?(t<.75?3:2):lod==1?2:1;for(let j=0;j<nc;j++){const u=nc==1?.72:mix(.38,1.0,j/(nc-1)),l=r*u;card([q[0]*l,y-l*.24-u*u*.22+(R()-.5)*.12,q[2]*l],(r*.30+.30)*[1,1.5,2.4][lod]*(1-.15*j),[q[0]*l*.15,y-r*.75,q[2]*l*.15],mix(.55,1,u)*mix(.78,1,t),1,R())}}
      if(lod<2||i%2==0)core([0,y-r*.12,0],r*.52,HT/LY*.72,r*.52,[0,y-r*.8,0],.52)}
    card([0,11.0,0],.42*[1,1.2,1.5][lod],[0,9.6,0],1,1,.5)}
  else{const cnt=[250,38,96,150,230,230][kind]*[1,.40,.125][lod],bs=[.50,.76,1.28][lod],W=B.reduce((a,b)=>a+b.r*b.r,0),lo=Math.min(...B.map(b=>b.y-b.r*b.sy)),hi=Math.max(...B.map(b=>b.y+b.r*b.sy));
    for(const b of B){const n=Math.max(2,Math.round(cnt*b.r*b.r/W)),off=R()*9,C=mix3([b.x,b.y-b.r*.25,b.z],cc,.40);const dc=Math.min(1,Math.hypot(b.x-cc[0],b.y-cc[1],b.z-cc[2])/2.4);
      for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,rr=Math.sqrt(1-y*y),a=i*2.39996+off,d=[Math.cos(a)*rr,y,Math.sin(a)*rr],q=b.r*(lod==2?.62:.74+R()*.24);const p=[b.x+d[0]*q,b.y+d[1]*q*b.sy,b.z+d[2]*q];
        // 埋在别的叶团里的叶片不画
        if(lod<2&&B.some(o=>o!==b&&Math.hypot(p[0]-o.x,(p[1]-o.y)/o.sy,p[2]-o.z)<o.r*.62))continue;
        const ao=clamp(mix(.50,1,sst(lo,mix(lo,hi,.75),p[1]))*mix(.80,1,dc)*(.86+.14*d[1]));card(p,b.r*bs*(.84+R()*.34),C,ao,0,R())}
      core([b.x,b.y,b.z],b.r*.74,b.r*.74*b.sy,b.r*.74,C,mix(.42,.72,sst(lo,hi,b.y)))}}
  for(const[p,s,C,ao,t,q]of cards){const k=D.length/12;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]])V12(p,s,C,ao,u,v,t,q);I.push(k,k+1,k+2,k,k+2,k+3)}
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(D),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,48,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,48,16);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.FLOAT,false,48,32);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);
  return{vao,n:I.length}}
// ---------- 可互动的风石与神庙入口（以后接解谜） ----------
const INTER=[]; // {id,name,p,r,on,beam,town}
function windstone(m,x,y,z,name){m.push(M4.t(x,y,z));m.ao=()=>.98;m.set(ST2,11);m.lathe([[2.3,-1],[2.3,.25],[1.7,.35],[1.7,.6],[1.0,.75]],10,{flat:1});m.set(ST,11);m.lathe([[.95,.7],[.62,1.1],[.55,1.9],[.85,2.2],[.85,2.45],[0,2.45]],8,{flat:1});m.set(ST3,0);m.push(M4.t(0,3.55,0),M4.rx(Math.PI/2));ringSolid(m,.92,.13);m.pop();m.set([.45,.86,.95],3);m.ball(0,3.55,0,.36,.52,.36,8,6);m.ao=null;m.pop();INTER.push({id:INTER.length,name,p:[x,y+.2,z],r:3.6,on:false,beam:[x,y+3.5,z]})}
function shrine(m,x,z,yaw,name){const y=Math.min(H(x,z),H(x+5,z),H(x-5,z),H(x,z+5),H(x,z-5));m.push(M4.t(x,y,z),M4.ry(yaw));m.ao=()=>.98;const g=m.ao;
  m.set(ST2,11);m.box(0,-3,0,17,4.0,15,.35);m.set(ST,11);m.box(0,1.0,-.6,14,.7,12,.2);stairs(m,0,-.4,10.4,5.4,1.7,5.2,false);
  m.ao=p=>mix(.66,.98,sst(y,y+7,p[1]));m.set(ST2,11);if(name==='湖畔神庙'){
    m.box(0,1.7,-5.5,10,6.4,1);
    for(const s of [-1,1])m.box(4*s,1.7,-2.5,1.6,6.4,5);
    m.box(0,8.1,-2,10,1.5,7);
  }else m.rock(0,3.6,-3.2,5.6,5.6,3.4,m.R,24);m.set(ST,11);for(const s of[-1,1]){m.box(s*4.4,1.7,1.0,2.2,7.6,2.6,.35);m.set(ST3,11);m.box(s*4.4,9.3,1.0,3.0,.9,3.4,.2);m.set(ST,11);m.box(s*4.0,1.7,4.4,1.3,3.0,1.3,.2);m.set([.45,.86,.95],3);m.ball(s*4.0,5.2,4.4,.42,.55,.42,8,6);m.set(ST,11)}
  m.set(ST3,11);m.box(0,8.1,1.0,8.6,1.9,3.0,.3);m.set(ST2,11);m.box(0,10.0,.6,11.4,1.0,4.4,.3);m.box(0,11.0,.2,7.0,.9,3.2,.25);
  if(name!=='湖畔神庙'){m.set([.36,.46,.48],8);m.box(0,1.7,.4,6.8,6.5,.8);m.push(M4.t(0,4.9,.95),M4.rx(Math.PI/2));m.set([.93,.82,.52],8);ringSolid(m,1.7,.16);ringSolid(m,.95,.11);m.set([.45,.9,1],3);m.ball(0,0,0,.42);m.pop();}
  m.pop();m.ao=null;const M=M4.mul(M4.t(x,y,z),M4.ry(yaw)),p=M4.pt(M,[0,1.7,3.2]),b=M4.pt(M,[0,11,.4]);INTER.push({id:INTER.length,name,p,r:3.4,on:false,beam:b,frame:M})}
function findFlat(x,z,rad,lo,hi){let best=[1e9,x,z];for(let r=0;r<=rad;r+=5)for(let a=0;a<12;a++){const X=x+Math.cos(a*.5236)*r,Z=z+Math.sin(a*.5236)*r,h=H(X,Z);if(h<lo||h>hi)continue;const q=slope(X,Z,7)*60+r*.3;if(q<best[0])best=[q,X,Z]}return[best[1],best[2]]}

// ---------- 分区细节：走近才生成，走远就释放 ----------
const SEC=80,BUSY=(x,z)=>reserved(x,z)||(Math.abs(x)<108&&z<74&&z>-128)||Math.hypot(x,z-118)<30||ctlAt(x,z,1)>.12||INTER.some(i=>!i.town&&Math.hypot(x-i.p[0],z-i.p[2])<13);
function buildSector(i,j){
  const m=new Mesh(),R=rng(i*733+j*397+11),trees=[];m.R=R;const x0=i*SEC,z0=j*SEC;const spot=(d=2)=>{for(let k=0;k<8;k++){const x=x0+R()*SEC,z=z0+R()*SEC,h=H(x,z);if(h<.9||BUSY(x,z)||slope(x,z,d)>.55||Math.max(Math.abs(x),Math.abs(z))>440)continue;return[x,h,z]}return null};
  const rc=()=>mix3([.70,.69,.62],[.82,.77,.66],R());
  // 岩石群：一块主石带几块小石，底部长蕨草
  for(let k=0;k<5;k++){const p=spot();if(!p)continue;const s=.9+R()*R()*3.4;m.ao=q=>mix(.62,1,sst(p[1],p[1]+s*1.2,q[1]));m.set(rc(),1);m.rock(p[0],p[1]+s*.30,p[2],s*(1.0+R()*.4),s*(.8+R()*.5),s,R,17,.08);const n=2+R()*4|0;for(let q=0;q<n;q++){const a=R()*TAU,d=s*(1.0+R()*.8),t=s*(.18+R()*.34),x=p[0]+Math.cos(a)*d,z=p[2]+Math.sin(a)*d;m.set(rc(),1);m.rock(x,H(x,z)+t*.3,z,t*1.2,t*.85,t,R,12,.08)}if(s>1.6)for(let q=0;q<2;q++){const a=R()*TAU,d=s*1.25,x=p[0]+Math.cos(a)*d,z=p[2]+Math.sin(a)*d;trees.push({k:2,x,y:H(x,z)-.1,z,s:.4+R()*.35})}m.ao=null}
  // 遗迹碎片
  const ruin=R();if(ruin<.62){const p=spot(5);if(p){m.push(M4.t(p[0],p[1]-.3,p[2]),M4.ry(R()*TAU));m.ao=q=>mix(.62,.98,sst(p[1]-.3,p[1]+4,q[1]));const kind=R()*4|0;
      if(kind==0){for(let k=0;k<4;k++){const h=1.4+R()*5;m.set(k%2?ST2:WARM,0);m.push(M4.t((k-1.5)*3.4,0,(R()-.5)*1.2),M4.rz((R()-.5)*.12));m.lathe([[.95,0],[.95,.5],[.68,.7],[.62,h],[.40,h+.35],[0,h+.1]],11);m.pop()}m.set(WARM,0);m.push(M4.t(-1.5,.55,2.8),M4.rz(Math.PI/2),M4.rx(.3));m.lathe([[.62,-2.4],[.58,2.2],[0,2.3]],11);m.pop()}
      else if(kind==1){m.set(WARM,0);m.arch(6.4,6.2,1.3,1.7,3.0,10);m.set(ST2,0);m.box(4.2,0,0,2.2,3.4+R()*1.5,1.3,.15);m.box(-4.4,0,.2,2.6,1.6+R(),1.3,.15);m.box(2.6,0,2.6,1.6,1.0,1.2,.15)}
      else if(kind==2){m.set(ST2,11);m.box(0,-.6,0,9,1.0,7,.2);m.box(0,.4,-.4,6.6,.6,5,.15);m.set(ST,11);m.box(0,1.0,-.6,1.8,4.6+R()*2,1.2,.25);for(const s of[-1,1])m.box(s*3.2,.4,1.8,1.0,1.6+R()*1.4,1.0,.15)}
      else{m.set(ST2,0);let w=0;for(let k=0;k<5;k++){const h=1.0+R()*3.4;m.box(w,0,(R()-.5)*.3,2.5,h,1.2,.14);w+=2.55}m.set(rc(),1);m.rock(2,.4,2.3,1.3,.9,1.1,R,13)}
      m.ao=null;m.pop();for(let k=0;k<3;k++){const a=R()*TAU,x=p[0]+Math.cos(a)*5.5,z=p[2]+Math.sin(a)*5.5;if(H(x,z)>1)trees.push({k:2,x,y:H(x,z)-.12,z,s:.45+R()*.4})}}}
  // 灌木、倒木、蘑菇
  for(let k=0;k<7;k++){const p=spot();if(p)trees.push({k:2,x:p[0],y:p[1]-.1,z:p[2],s:.45+R()*.7})}
  if(R()<.45){const p=spot(4);if(p){const a=R()*TAU,L=3+R()*3,q=[p[0]+Math.cos(a)*L,0,p[2]+Math.sin(a)*L];q[1]=H(q[0],q[2])+.42;m.set([.55,.41,.29],9);m.limb([p[0],p[1]+.45,p[2]],q,.55,.40,10,false);m.set([.48,.68,.28],1);m.limb([p[0],p[1]+.72,p[2]],[q[0],q[1]+.18,q[2]],.42,.28,8,true)}}
  m.solid=false;for(let k=0;k<4;k++){const p=spot();if(!p)continue;for(let q=0;q<4;q++){const x=p[0]+(R()-.5)*1.6,z=p[2]+(R()-.5)*1.6,y=H(x,z),s=.12+R()*.2;m.set([.96,.92,.82],2);m.limb([x,y-.1,z],[x,y+s*1.5,z],s*.32,s*.26,6);m.set(q%2?[.93,.45,.32]:[.96,.74,.40],2);m.push(M4.t(x,y+s*1.4,z));m.lathe([[0,0],[s,.0],[s*.92,s*.35],[s*.5,s*.75],[0,s*.88]],9);m.pop()}}
  return{m,trees}}
// ---------- 远山环 ----------
function buildFar(){const m=new Mesh();m.solid=false;const A=720,Rn=74;m.set([1,1,1],5);const hs=[];const rad=i=>480*Math.pow(4600/480,i/(Rn-1));
  for(let i=0;i<Rn;i++)for(let j=0;j<A;j++){const r=rad(i),a=TAU*(j+(i&1)*.5)/A,x=Math.cos(a)*r,z=Math.sin(a)*r;let h=farH(x,z);if(Math.max(Math.abs(x),Math.abs(z))<511)h-=4;hs.push([x,h,z])}
  for(let i=0;i<Rn;i++)for(let j=0;j<A;j++){const g=(a,b)=>hs[clamp(a,0,Rn-1)*A+((b%A)+A)%A];const n=norm(cross(sub(g(i,j+1),g(i,j-1)),sub(g(i+1,j),g(i-1,j))));m.v(g(i,j),n[1]<0?mulS(n,-1):n)}
  for(let i=0;i<Rn-1;i++)for(let j=0;j<A;j++){const a=i*A+j,b=i*A+(j+1)%A,c=a+A,d=b+A;m.tri(a,b,c);m.tri(b,d,c)}
  return m}
