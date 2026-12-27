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
  return h<6?6-(6-h)*.12:h}
// ---------- 起伏的草原：没有湖，没有河，没有人工地台 ----------
function rawH(x,z){
  const n1=fbm(x*.0085+3,z*.0085+8,4)-.5,n2=fbm(x*.028+1,z*.028+5,3)-.5,n3=fbm(x*.0042+20,z*.0042+31,3)-.5;
  let h=13+n3*34+n1*20+n2*3.2;
  // 起点的山坡，正好俯瞰整座王城
  h=mix(h,38,1-sst(15,72,Math.hypot(x*.85,z-119)));
  // 往北慢慢抬高，接到雪山脚下
  h+=sst(-120,-400,z)*(16+n1*30);
  // 东西两侧的天然崖壁，边缘弯弯曲曲，留出能走上去的缓坡
  const w=sst(-150,-172,x+n3*120+n2*18)*sst(150,95,z+n1*60)*sst(-330,-250,z+n1*40);h=mix(h,h*.35+38+n1*18,w*sst(.40,.54,fbm(z*.012+7,2.5,2)+.12));
  const e=sst(158,178,x+n3*130+n2*18)*sst(80,30,z+n1*70);h=mix(h,h*.35+46+n1*20,e);
  const e2=sst(238,258,x+n1*70)*sst(-10,-60,z+n1*70);h=mix(h,82+n1*26,e2);
  h=mix(h,farH(x,z),sst(385,500,Math.max(Math.abs(x),Math.abs(z))));
  h=cityHeight(h,x,z,n1);
  // 低洼处托起来，不留水坑
  return h<6?6-(6-h)*.12:h}
const HM=new Float32Array(HN*HN);
function bakeHeight(){for(let j=0;j<HN;j++)for(let i=0;i<HN;i++)HM[j*HN+i]=rawH(-HALF+i*2,-HALF+j*2)}
function H(x,z){const u=clamp((x+HALF)/2,0,HN-1.001),v=clamp((z+HALF)/2,0,HN-1.001),i=u|0,j=v|0,f=u-i,g=v-j,o=j*HN+i;return(HM[o]*(1-f)+HM[o+1]*f)*(1-g)+(HM[o+HN]*(1-f)+HM[o+HN+1]*f)*g}
function slope(x,z,e=3){return Math.hypot(H(x+e,z)-H(x-e,z),H(x,z+e)-H(x,z-e))/(2*e)}

// ---------- 控制图：R 长草 G 土路 B 开花 ----------
const PATHS=[[[0,140],[0,122],[0,98]],[[-16,118],[-44,84],[-34,40],[-70,6],[-118,20],[-150,60],[-130,130],[-70,196],[10,222],[84,200],[112,140],[84,70],[112,16],[150,-30]]];
let CTL;
function bakeControl(){const S=1024,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,S,S);g.lineCap=g.lineJoin='round';g.translate(512,512);g.strokeStyle='#0f0';
  for(const p of PATHS){g.lineWidth=3.4;g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length-1;i++){const m=[(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2];i==p.length-2?g.quadraticCurveTo(...p[i],...p[i+1]):g.quadraticCurveTo(...p[i],...m)}g.stroke()}
  const d=g.getImageData(0,0,S,S).data,o=new Uint8Array(S*S*4);
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const k=(j*S+i)*4,x=i-512+.5,z=j-512+.5,p=d[k+1]/255;
    o[k]=(1-p)*sst(.9,.55,slope(x,z,1.5))*255;o[k+1]=p*255;o[k+2]=clamp((fbm(x*.035+40,z*.035,3)-.50)*5)*255;const pv=cityD(x,z)<119?paved(x,z):0;if(pv>.2||cityD(x,z)<118&&Math.hypot(x,z-CT.hz)>56)o[k]*=(1-pv)*.8;if(pv>.3)o[k+1]=0;o[k+3]=pv*255}
  CTL=o;return mkTex(S,S,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,o)}
const ctlAt=(x,z,c)=>CTL[(clamp(z+512,0,1023)|0)*4096+(clamp(x+512,0,1023)|0)*4+c]/255;

function buildWorld(){
  const m=new Mesh(),R=rng(77),trees=[];m.R=R;
  // ---------- 悬崖岩石：沿陡坡自动铺 ----------
  const rk=()=>mix3([.68,.66,.56],[.80,.74,.62],R());let nr=0;
  for(let z=-440;z<440;z+=6.5)for(let x=-440;x<440;x+=6.5){const X=x+(R()-.5)*5,Z=z+(R()-.5)*5;
    const s=slope(X,Z,4);if(s<1.05||inCity(X,Z)&&(Math.hypot(X,Z-CT.hz)>60||Math.abs(X)<11.5&&Z>-124))continue;let lo=1e9,hi=-1e9;for(let a=0;a<8;a++){const h=H(X+Math.cos(a*.785)*7,Z+Math.sin(a*.785)*7);lo=Math.min(lo,h);hi=Math.max(hi,h)}const h=hi-lo;if(h<7)continue;
    const w=5.9+R()*4.8+h*.08;m.set(rk(),1);m.ao=p=>mix(.62,1,sst(lo-1,lo+h*.55,p[1]));m.rock(X,(lo+hi)/2-1.5+(R()-.5)*2,Z,w,h*(.50+R()*.16)+1.5,w*(.8+R()*.4),R,15);nr++}
  m.ao=null;
  // 散落的石头
  for(let i=0;i<70;i++){const a=R()*TAU,r=60+R()*370,x=Math.cos(a)*r,z=Math.sin(a)*r;const h=H(x,z);if(inCity(x,z)||ctlAt(x,z,1)>.2||Math.hypot(x,z-112)<16)continue;const s=R()<.16?2.6+R()*3.6:.5+R()*1.5;m.set(rk(),1);m.rock(x,h+s*.15,z,s*1.2,s*.8,s,R,12,.1);nr++}
  // ---------- 浮空岛 ----------
  const isle=(cx,cy,cz,r,main)=>{m.push(M4.t(cx,cy,cz));const RR=rng(cx*7+cz|0);
    // 倒锥形岩体：一圈圈岩柱
    m.ao=p=>mix(.50,1,sst(cy-r*1.0,cy,p[1]));
    for(let k=0;k<4;k++){const q=[.86,.66,.42,.16][k],n=[Math.round(13+r*.12),10,7,3][k];for(let i=0;i<n;i++){const a=TAU*(i+RR()*.5)/n,l=r*[.30,.55,.80,1.0][k]*(.75+RR()*.4),w=r*[.23,.24,.25,.22][k];m.set(mix3([.62,.58,.50],[.76,.69,.57],RR()),1);m.rock(Math.cos(a)*r*q,-l*.97-r*.01,Math.sin(a)*r*q,w,l,w,RR,14,-.0)}}
    m.ao=null;m.set([.5,.7,.28],1);m.lathe([[r*1.0,-r*.06],[r*.98,0],[r*.72,r*.035],[0,r*.05]],30);
    for(let i=0;i<Math.round(r*.35)+5;i++){const a=RR()*TAU,q=r*(.90+RR()*.12),w=r*(.05+RR()*.06);m.set(rk(),1);m.rock(Math.cos(a)*q,-.3,Math.sin(a)*q,w,w*.8,w,RR,12)}
    m.pop();
    const n=main?26:Math.round(r*.35);for(let i=0;i<n;i++){const a=RR()*TAU,q=r*(main?.30+RR()*.52:RR()*.75);trees.push({k:RR()<.6?0:RR()<.6?1:2,x:cx+Math.cos(a)*q,y:cy+r*.02,z:cz+Math.sin(a)*q,s:.7+RR()*.5,far:main?1:0})}};
  
  // ---------- 树 ----------
  const TP=[];const ok=(x,z,d)=>{for(const t of TP)if((t[0]-x)**2+(t[1]-z)**2<d*d)return false;return true};
  const busy=(x,z)=>inCity(x,z)||Math.hypot(x,z-112)<20||ctlAt(x,z,1)>.05;
  for(let i=0;i<4200&&TP.length<900;i++){const a=R()*TAU,r=Math.sqrt(R())*470,x=Math.cos(a)*r,z=Math.sin(a)*r;const h=H(x,z);if(h<1.5||busy(x,z)||slope(x,z,2)>.62)continue;const d=fbm(x*.010+60,z*.010,3);if(d<.44+R()*.12)continue;if(!ok(x,z,3.6))continue;
    const south=z>95||x>170;const con=fbm(x*.008+5,z*.008+90,2)+(south?.16:-.14)>.55;const k=R()<.22?2:con?1:0;TP.push([x,z]);trees.push({k,x,y:h-.15,z,s:k==2?.8+R()*.9:k==1?.8+R()*.75:.75+R()*.65})}
  // 开花的树：成片长在缓坡和路边
  for(const t of trees)if(t.k==0&&!t.far&&t.s>.62&&t.y<48&&fbm(t.x*.011+210,t.z*.011+30,3)>.565)t.k=6;
  for(const[x,z,s]of[[-24,104,1.0],[24,138,1.1],[-28,58,1.1],[34,40,1.0]])trees.push({k:6,x,y:H(x,z)-.15,z,s});
  City.build(m,trees);const ghost=dropGhost(m);
  return{m,ghost,trees,nr}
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
// ---------- 互动点：现在是空的，以后往里加 ----------
const INTER=[]; // {id,name,p,r,on,beam,town}
function findFlat(x,z,rad,lo,hi){let best=[1e9,x,z];for(let r=0;r<=rad;r+=5)for(let a=0;a<12;a++){const X=x+Math.cos(a*.5236)*r,Z=z+Math.sin(a*.5236)*r,h=H(X,Z);if(h<lo||h>hi)continue;const q=slope(X,Z,7)*60+r*.3;if(q<best[0])best=[q,X,Z]}return[best[1],best[2]]}

// ---------- 分区细节：走近才生成，走远就释放 ----------
const SEC=80,BUSY=(x,z)=>inCity(x,z)||Math.hypot(x,z-112)<12||ctlAt(x,z,1)>.12;
function buildSector(i,j){
  const m=new Mesh(),R=rng(i*733+j*397+11),trees=[];m.R=R;const x0=i*SEC,z0=j*SEC;const spot=(d=2)=>{for(let k=0;k<8;k++){const x=x0+R()*SEC,z=z0+R()*SEC,h=H(x,z);if(h<.9||BUSY(x,z)||slope(x,z,d)>.55||Math.max(Math.abs(x),Math.abs(z))>440)continue;return[x,h,z]}return null};
  const rc=()=>mix3([.70,.69,.62],[.82,.77,.66],R());
  // 岩石群：一块主石带几块小石，底部长蕨草
  for(let k=0;k<5;k++){const p=spot();if(!p)continue;const s=.9+R()*R()*3.4;m.ao=q=>mix(.62,1,sst(p[1],p[1]+s*1.2,q[1]));m.set(rc(),1);m.rock(p[0],p[1]+s*.30,p[2],s*(1.0+R()*.4),s*(.8+R()*.5),s,R,17,.08);const n=2+R()*4|0;for(let q=0;q<n;q++){const a=R()*TAU,d=s*(1.0+R()*.8),t=s*(.18+R()*.34),x=p[0]+Math.cos(a)*d,z=p[2]+Math.sin(a)*d;m.set(rc(),1);m.rock(x,H(x,z)+t*.3,z,t*1.2,t*.85,t,R,12,.08)}if(s>1.6)for(let q=0;q<2;q++){const a=R()*TAU,d=s*1.25,x=p[0]+Math.cos(a)*d,z=p[2]+Math.sin(a)*d;trees.push({k:2,x,y:H(x,z)-.1,z,s:.4+R()*.35})}m.ao=null}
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
