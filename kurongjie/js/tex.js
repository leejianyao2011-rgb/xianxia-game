'use strict';
// ===== 程序生成的贴图：噪声、泥地、草皮、叶片图集 =====
// 全部在载入时用画布画出来，不下载任何图片
const Tex=(()=>{
const TAU=Math.PI*2;
// 可无缝平铺的噪声
function tileNoise(seed){const R=RNG(seed),N=64,g=new Float32Array(N*N);for(let i=0;i<g.length;i++)g[i]=R();
 return(x,y,per)=>{let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const m=(v)=>((v%per)+per)%per,q=(p,r)=>g[(m(r)&63)*N+(m(p)&63)],q00=q(i,j),q10=q(i+1,j),q01=q(i,j+1),q11=q(i+1,j+1);return q00+(q10-q00)*a+(q01-q00)*b+(q00-q10-q01+q11)*a*b}}
// R 大块起伏  G 另一组起伏  B 细胞裂纹  A 细颗粒
function noise(){const S=256,d=new Uint8Array(S*S*4),n1=tileNoise(3),n2=tileNoise(8),n3=tileNoise(15),R=RNG(77),pt=[];for(let i=0;i<64;i++)pt.push([(i%8+R())/8,((i>>3)+R())/8]);
 const fb=(n,u,v,p,o)=>{let s=0,a=.5,t=0;for(let k=0;k<o;k++){s+=a*n(u*p,v*p,p);t+=a;a*=.55;p*=2}return s/t};
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S,v=y/S,k=(y*S+x)*4;d[k]=clamp((fb(n1,u,v,4,5)-.5)*1.75+.5,0,1)*255;d[k+1]=clamp((fb(n2,u,v,5,5)-.5)*1.75+.5,0,1)*255;
  let a=9,b=9;const ci=u*8|0,cj=v*8|0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=pt[((cj+j+8)%8)*8+(ci+i+8)%8];let dx=q[0]-u,dy=q[1]-v;dx-=Math.round(dx);dy-=Math.round(dy);const l=Math.sqrt(dx*dx+dy*dy)*8;if(l<a){b=a;a=l}else if(l<b)b=l}
  d[k+2]=clamp((b-a)*1.6,0,1)*255;d[k+3]=clamp((fb(n3,u,v,16,3)-.5)*1.6+.5,0,1)*255}
 return{d,S}}
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h||w;return[c,c.getContext('2d',{willReadFrequently:true})]};
// 画在四周也重复一遍，保证能无缝平铺
const wrapD=(S,x,y,r,f)=>{for(const a of[0,-S,S])for(const b of[0,-S,S])if(x+a>-r&&x+a<S+r&&y+b>-r&&y+b<S+r)f(x+a,y+b)};
function merge(col,hgt,S){const a=col.getImageData(0,0,S,S).data,b=hgt.getImageData(0,0,S,S).data,o=new Uint8Array(a.length);for(let i=0;i<a.length;i+=4){o[i]=a[i];o[i+1]=a[i+1];o[i+2]=a[i+2];o[i+3]=b[i]}return{d:o,S}}
const lance=(c,x,y,a,L,w)=>{c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(L*.32,-w,L,0);c.quadraticCurveTo(L*.32,w,0,0);c.fill();c.restore()};
// 湿泥地：底土、碎石、落竹叶、细枝。alpha 存高度
function soil(){const S=512,[c,x]=canvas(S),[c2,h]=canvas(S),R=RNG(5),n=tileNoise(21),im=x.createImageData(S,S),ih=h.createImageData(S,S);
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){const u=i/S,v=j/S,k=(j*S+i)*4;let a=0,w=.5,p=4;for(let o=0;o<6;o++){a+=w*n(u*p+o*7,v*p+o*3,p);w*=.6;p*=2}a=a/1.24;const f=(a-.5)*1.7,g=n(u*32,v*32,32)-.5;im.data[k]=78+f*52+g*20;im.data[k+1]=68+f*46+g*17;im.data[k+2]=54+f*38+g*13;im.data[k+3]=255;ih.data[k]=ih.data[k+1]=ih.data[k+2]=clamp(96+f*110+g*30,0,255);ih.data[k+3]=255}
 x.putImageData(im,0,0);h.putImageData(ih,0,0);
 for(let i=0;i<620;i++){const r=1.2+R()**4*11,X=R()*S,Y=R()*S,a=R()*TAU,e=.6+R()*.35,l=60+R()*70|0;wrapD(S,X,Y,r+4,(X,Y)=>{x.fillStyle='rgba(18,15,12,.5)';x.beginPath();x.ellipse(X+r*.18,Y+r*.25,r*1.12,r*e*1.12,a,0,TAU);x.fill();x.fillStyle=`rgb(${l+12},${l+8},${l})`;x.beginPath();x.ellipse(X,Y,r,r*e,a,0,TAU);x.fill();x.fillStyle=`rgba(${l+60},${l+58},${l+52},.55)`;x.beginPath();x.ellipse(X-r*.22,Y-r*.25,r*.55,r*e*.5,a,0,TAU);x.fill();h.fillStyle=`rgba(${190+r*3|0},0,0,1)`;h.beginPath();h.ellipse(X,Y,r,r*e,a,0,TAU);h.fill()})}
 for(let i=0;i<46;i++){const X=R()*S,Y=R()*S,a=R()*TAU,L=16+R()*42;wrapD(S,X,Y,L,(X,Y)=>{x.strokeStyle=`rgba(${54+R()*30|0},${42+R()*22|0},30,.9)`;x.lineWidth=1+R()*1.6;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(a+.3)*L*.5,Y+Math.sin(a+.3)*L*.5,X+Math.cos(a)*L,Y+Math.sin(a)*L);x.stroke()})}
 const LC=[[128,106,62],[150,126,76],[104,84,52],[92,98,52],[138,96,54],[82,70,46]];
 for(let i=0;i<210;i++){const X=R()*S,Y=R()*S,a=R()*TAU,L=16+R()*26,w=2.2+R()*2.4,q=LC[R()*LC.length|0],k=.62+R()*.5;wrapD(S,X,Y,L,(X,Y)=>{x.fillStyle='rgba(12,10,8,.42)';lance(x,X+1.4,Y+1.8,a,L,w*1.15);x.fillStyle=`rgb(${q.map(v=>v*k|0)})`;lance(x,X,Y,a,L,w);x.strokeStyle='rgba(230,210,160,.28)';x.lineWidth=.7;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(a)*L*.9,Y+Math.sin(a)*L*.9);x.stroke();h.fillStyle='rgba(176,0,0,1)';lance(h,X,Y,a,L,w)})}
 return merge(x,h,S)}
// 草皮：从上往下看的短草、小圆叶、苔藓。先深后浅一层层盖
function turf(){const S=512,[c,x]=canvas(S),[c2,h]=canvas(S),R=RNG(9);x.fillStyle='rgb(26,34,18)';x.fillRect(0,0,S,S);h.fillStyle='rgb(40,0,0)';h.fillRect(0,0,S,S);
 for(let i=0;i<500;i++){const X=R()*S,Y=R()*S,r=5+R()*16,l=.5+R()*.6;wrapD(S,X,Y,r,(X,Y)=>{x.fillStyle=`rgba(${34*l|0},${52*l|0},${22*l|0},.5)`;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill()})}
 const N=6400;for(let i=0;i<N;i++){const t=i/N,X=R()*S,Y=R()*S,a=R()*TAU,L=8+R()*17,w=.9+R()*1.3,k=.34+t*.72+R()*.14,y=R();const r=(44+y*40)*k,g=(74+y*26)*k,b=(30+y*8)*k;wrapD(S,X,Y,L,(X,Y)=>{x.fillStyle=`rgb(${r|0},${g|0},${b|0})`;lance(x,X,Y,a,L,w);h.fillStyle=`rgb(${60+t*170|0},0,0)`;lance(h,X,Y,a,L,w)})}
 for(let i=0;i<150;i++){const X=R()*S,Y=R()*S,r=3.2+R()*4.2,a=R()*TAU,k=.8+R()*.45;wrapD(S,X,Y,r*3,(X,Y)=>{for(let q=0;q<3;q++){const A=a+q*2.094,cx=X+Math.cos(A)*r,cy=Y+Math.sin(A)*r;x.fillStyle='rgba(8,12,6,.5)';x.beginPath();x.arc(cx+1,cy+1.4,r*.98,0,TAU);x.fill();x.fillStyle=`rgb(${62*k|0},${104*k|0},${44*k|0})`;x.beginPath();x.arc(cx,cy,r*.94,0,TAU);x.fill();x.fillStyle=`rgba(${120*k|0},${156*k|0},${84*k|0},.5)`;x.beginPath();x.arc(cx-r*.2,cy-r*.2,r*.45,0,TAU);x.fill();h.fillStyle='rgb(230,0,0)';h.beginPath();h.arc(cx,cy,r,0,TAU);h.fill()}})}
 return merge(x,h,S)}
// 叶片图集：R 明暗  G 备用  B 色相偏移  A 形状
const AW=2048,AH=1024,CELL={bam0:[0,0,512],bam1:[512,0,512],bam2:[1024,0,512],fern:[1536,0,512],ros0:[0,512,256],ros1:[256,512,256],bush0:[512,512,512],bush1:[1024,512,512],vine:[1536,512,256],reed:[1792,512,256],flow:[0,768,256],twig:[256,768,256],moss:[1536,768,256],sign:[1792,768,256]};
const UV={};for(const k in CELL){const[a,b,s]=CELL[k];UV[k]=[(a+2)/AW,(b+2)/AH,(a+s-2)/AW,(b+s-2)/AH]}
function atlas(){const[c,x]=canvas(AW,AH),R=RNG(41),G=(v,b)=>`rgb(${clamp(v,0,1)*255|0},128,${clamp(b,0,1)*255|0})`;
 const cell=(k,f)=>{const[a,b,s]=CELL[k];x.save();x.beginPath();x.rect(a+3,b+3,s-6,s-6);x.clip();x.translate(a,b);f(s);x.restore()};
 const leaf=(X,Y,a,L,w,v,b,rib=.25)=>{x.fillStyle=G(v,b);lance(x,X,Y,a,L,w);x.save();x.translate(X,Y);x.rotate(a);x.fillStyle=G(v*.72,b);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(L*.32,w,L,0);x.lineTo(0,0);x.fill();x.strokeStyle=G(v+rib,b);x.lineWidth=Math.max(.8,w*.13);x.beginPath();x.moveTo(0,0);x.lineTo(L*.9,0);x.stroke();x.restore()};
 const stem=(P,w,v)=>{x.strokeStyle=G(v,.5);x.lineWidth=w;x.lineCap='round';x.beginPath();P.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0],p[1]));x.stroke()};
 // 竹叶：枝条从左侧伸出，叶子三五成簇下垂，簇与簇之间留空；先画后层（暗），再画前层（亮）
 for(const k of['bam0','bam1','bam2'])cell(k,s=>{const main=[];let X=6,Y=s*(.38+R()*.06),a=-.20+R()*.12;for(let i=0;i<8;i++){main.push([X,Y]);X+=Math.cos(a)*s*.105;Y+=Math.sin(a)*s*.105;a+=.06+R()*.05}
  const tw=[];for(let i=1;i<8;i++){const m=main[i],sd=i%2?1:-1,A=sd*(.30+R()*.65)+.15,L=s*(.05+R()*.11);tw.push([m,[m[0]+Math.cos(A)*L,m[1]+Math.sin(A)*L]])}tw.push([main[7],main[7]]);
  for(let lay=0;lay<2;lay++){if(lay)stem(main,3.2,.42);tw.forEach(([m,e],i)=>{if(!lay&&i%2)return;const o=lay?[0,0]:[(R()-.5)*s*.12,s*(.02+R()*.05)],q=[e[0]+o[0],e[1]+o[1]];stem([m,q],1.7,.42);const n=(lay?4:3)+(R()*2|0),mid=lerp(.55,1.45,R());for(let j=0;j<n;j++){const b=mid+(j-(n-1)/2)*(.38+R()*.16)+(R()-.5)*.1,l=s*(.15+R()*.10);leaf(q[0],q[1],b,l,l*.082+1.4,(lay?.72:.40)+(R()-.5)*.26,R()*.8)}})}});
 // 蕨叶
 cell('fern',s=>{for(let k=0;k<2;k++){const P=[];let X=s*.5,Y=s-8,a=-PI/2+(k?.1:-.02);for(let i=0;i<22;i++){P.push([X,Y,a]);X+=Math.cos(a)*s*.042;Y+=Math.sin(a)*s*.042;a+=.018}
  P.forEach((p,i)=>{const t=i/21,L=s*.34*Math.min(1,.35+t*4)*(1-Math.max(0,t-.16)/.86)**.85;if(i>1)for(const d of[-1,1]){const A=p[2]+d*(1.32-t*.3),n=9;for(let j=1;j<=n;j++){const q=j/n,bx=p[0]+Math.cos(A)*L*q,by=p[1]+Math.sin(A)*L*q;leaf(bx,by,A+d*.5,L*.24*(1-q*.6),3.4*(1-q*.45),(k?.74:.42)+t*.12+R()*.1,.3+R()*.3,.1);leaf(bx,by,A-d*.8,L*.22*(1-q*.6),3.2*(1-q*.45),(k?.64:.38)+t*.1,.3+R()*.3,.1)}stem([[p[0],p[1]],[p[0]+Math.cos(A)*L,p[1]+Math.sin(A)*L]],1.4,.5)}});stem(P,3,.5)}});
 // 贴地小叶丛（俯视）
 for(const k of['ros0','ros1'])cell(k,s=>{const n=k==='ros0'?26:17;for(let i=0;i<n;i++){const t=i/n,A=R()*TAU,r=s*(.40*(1-t)+.04),X=s/2+Math.cos(A)*r,Y=s/2+Math.sin(A)*r,q=s*(k==='ros0'?.075:.11)*(.75+R()*.5),v=.42+t*.4+R()*.14,b=R()*.5;stem([[s/2,s/2],[X,Y]],1.6,.34);x.fillStyle='rgba(30,128,90,.55)';x.beginPath();x.arc(X+2,Y+3,q*1.02,0,TAU);x.fill();x.fillStyle=G(v,b);if(k==='ros0'){x.beginPath();x.moveTo(X,Y);x.arc(X,Y,q,A+PI+.35,A+PI-.35+TAU);x.fill();x.strokeStyle=G(v+.2,b);x.lineWidth=.9;for(let j=0;j<5;j++){const g=A+(j-2)*.62;x.beginPath();x.moveTo(X-Math.cos(A)*q*.3,Y-Math.sin(A)*q*.3);x.lineTo(X+Math.cos(g)*q*.85,Y+Math.sin(g)*q*.85);x.stroke()}}
   else{x.save();x.translate(X,Y);x.rotate(A);x.beginPath();x.moveTo(-q*.7,0);x.bezierCurveTo(-q*.8,-q*1.05,q*.6,-q*.95,q*1.35,0);x.bezierCurveTo(q*.6,q*.95,-q*.8,q*1.05,-q*.7,0);x.fill();x.strokeStyle=G(v+.22,b);x.lineWidth=1.1;x.beginPath();x.moveTo(-q*.7,0);x.lineTo(q*1.1,0);x.stroke();x.restore()}}});
 // 灌木、树冠叶簇
 for(const k of['bush0','bush1'])cell(k,s=>{for(let i=0;i<14;i++){const A=R()*TAU;stem([[s/2,s*.55],[s/2+Math.cos(A)*s*.3,s/2+Math.sin(A)*s*.3]],2.4,.3)}const n=k==='bush0'?150:190;for(let i=0;i<n;i++){const t=i/n,A=R()*TAU,r=s*.40*Math.sqrt(R())*(1-t*.12),X=s/2+Math.cos(A)*r,Y=s/2+Math.sin(A)*r,L=s*(k==='bush0'?.10:.075)*(.7+R()*.6),up=clamp(.5-(Y-s/2)/s,0,1);leaf(X,Y,A+(R()-.5)*1.7,L,L*(k==='bush0'?.30:.40),.24+t*.42+up*.22+(R()-.5)*.12,R()*.8,.16)}});
 cell('vine',s=>{for(let q=0;q<3;q++){let X=s*(.28+q*.22),Y=0;const P=[];for(let i=0;i<16;i++){P.push([X,Y]);X+=(R()-.5)*7;Y+=s*(.055+q*.006)}stem(P,1.8,.4);P.forEach((p,i)=>{if(i)for(const d of[-1,1])if(R()<.8)leaf(p[0],p[1],PI/2+d*(.5+R()*.6),s*.075*(1-i*.03),4.2,.45+R()*.35,R()*.6)})}});
 // 芒草：细秆，松散的穗子由很多细丝组成
 cell('reed',s=>{for(let q=0;q<4;q++){const P=[];let X=s*(.44+q*.04),Y=s-4,A=-PI/2+(q-1.5)*.15;for(let i=0;i<16;i++){P.push([X,Y,A]);X+=Math.cos(A)*s*.060;Y+=Math.sin(A)*s*.060;A+=(q-1.4)*.022+.006}stem(P,1.5,.5);for(const j of[2,4])leaf(P[j][0],P[j][1],P[j][2]+(j%4?.5:-.5),s*.26,2.6,.5,.4,.1);
  x.lineCap='round';for(let i=9;i<16;i++)for(let j=0;j<15;j++){const p=P[i],d=j%2?1:-1,g=p[2]+d*(.12+R()*.42)+.16,l=s*(.05+R()*.07)*(1.2-(i-9)*.08);x.strokeStyle=G(.62+R()*.38,.85+R()*.15);x.lineWidth=.9+R()*.7;x.beginPath();x.moveTo(p[0],p[1]);x.quadraticCurveTo(p[0]+Math.cos(g-d*.1)*l*.6,p[1]+Math.sin(g-d*.1)*l*.6,p[0]+Math.cos(g+d*.12)*l,p[1]+Math.sin(g+d*.12)*l+2);x.stroke()}}});
 cell('flow',s=>{for(let i=0;i<11;i++){const X=s*(.16+R()*.68),Y=s*(.12+R()*.45);stem([[s*.5+(X-s/2)*.25,s-4],[X,Y]],1.5,.34);if(R()<.6)leaf(lerp(s*.5,X,.5),lerp(s,Y,.5),-PI/2+(R()-.5)*1.8,s*.14,4,.5,.3);const r=s*.035*(.8+R()*.5);for(let k=0;k<5;k++){const A=k*TAU/5+R();x.fillStyle=`rgb(250,255,${10+R()*20|0})`;x.beginPath();x.ellipse(X+Math.cos(A)*r,Y+Math.sin(A)*r*.8,r*.72,r*.46,A,0,TAU);x.fill()}x.fillStyle='rgb(235,255,255)';x.beginPath();x.arc(X,Y,r*.42,0,TAU);x.fill()}});
 cell('twig',s=>{const br=(X,Y,a,L,w,d)=>{const e=[X+Math.cos(a)*L,Y+Math.sin(a)*L];stem([[X,Y],e],w,.5+R()*.2);if(d>0)for(let i=0;i<3;i++)br(lerp(X,e[0],.45+i*.27),lerp(Y,e[1],.45+i*.27),a+(R()-.5)*1.7,L*(.5+R()*.2),w*.62,d-1)};br(s/2,s-4,-PI/2,s*.36,4.5,4)});
 cell('moss',s=>{for(let i=0;i<20;i++){let X=s*(.08+i*.045),Y=0;const n=5+R()*9|0;for(let j=0;j<n;j++){leaf(X,Y,PI/2+(R()-.5)*.5,s*.10,3.4,.42+R()*.36,.4+R()*.4,.05);leaf(X,Y,PI/2+(R()-.5)*1.5,s*.06,2.4,.36+R()*.3,.4+R()*.4,.05);X+=(R()-.5)*6;Y+=s*.062}}});
 // 匾额题字
 cell('sign',s=>{x.fillStyle='rgb(230,128,60)';x.textAlign='center';x.textBaseline='middle';x.font=`400 ${s*.50|0}px "STKaiti","Kaiti SC","KaiTi","BiauKai","Noto Serif SC","Noto Serif CJK SC",serif`;x.fillText('枯',s*.26,s*.52);x.fillText('榮',s*.75,s*.52)});
 // 透明处补上平均色，避免缩小后叶缘发黑
 const a=x.getImageData(0,0,AW,AH).data,o=new Uint8Array(a.length);for(let i=0;i<a.length;i+=4){const t=a[i+3];o[i]=t>8?a[i]:120;o[i+1]=t>8?a[i+1]:128;o[i+2]=t>8?a[i+2]:90;o[i+3]=t}return{d:o,W:AW,H:AH}}
const PI=Math.PI;
return{noise,soil,turf,atlas,UV}})();
