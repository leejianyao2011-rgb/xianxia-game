'use strict';
// ---------- 渲染器 ----------
const G=(()=>{
const cv=document.getElementById('cv'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
if(!gl)return{dead:true};
const HF=!!gl.getExtension('EXT_color_buffer_float')||!!gl.getExtension('EXT_color_buffer_half_float');gl.getExtension('OES_texture_float_linear');const AN=gl.getExtension('EXT_texture_filter_anisotropic');
const NB=44,PS=60; // 骨骼上限；草地踩踏图覆盖的米数
const H='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;\n';
const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
`;
// 雾、天光：所有着色器共用
const ENV=`uniform vec3 uCam,uFog,uGlow,uSky,uAmb,uGnd,uSun,uL,uRim;uniform float uDens,uT;
vec3 fogc(vec3 d){float s=max(dot(d,uL),0.);return mix(uFog*(.78+.34*smoothstep(-.1,.5,d.y)),uGlow,clamp(pow(s,5.)*.60+pow(s,40.)*.5,0.,1.));}
float fogA(float d,float y){float x=max(d-4.,0.)*uDens,h=exp(-max(y-uCam.y+3.,0.)*.11);return clamp(1.-exp(-x*x*.72-x*.13*(.4+h)),0.,1.);}
`;
const SHD=`uniform mat4 uSVP;uniform sampler2DShadow uSh;
float sh1(vec3 w){vec3 s=(uSVP*vec4(w,1.)).xyz*.5+.5;vec2 e=abs(s.xy-.5)*2.;float m=max(e.x,e.y);if(m>1.||s.z>1.)return .8;return mix(textureLod(uSh,vec3(s.xy,s.z-.0022),0.),.8,smoothstep(.85,1.,m));}
float sh4(vec3 w){vec3 s=(uSVP*vec4(w,1.)).xyz*.5+.5;vec2 e=abs(s.xy-.5)*2.;float m=max(e.x,e.y);if(m>1.||s.z>1.)return .8;float t=1.1/float(textureSize(uSh,0).x);s.z-=.0016;
 float a=(textureLod(uSh,s+vec3(-t,-t*.4,0),0.)+textureLod(uSh,s+vec3(t*.4,-t,0),0.)+textureLod(uSh,s+vec3(t,t*.4,0),0.)+textureLod(uSh,s+vec3(-t*.4,t,0),0.))*.25;return mix(a,.8,smoothstep(.85,1.,m));}
`;
// 地图：R 高度  G 草的茂密  B 枯黄  A 到路边的距离
const MAP=`uniform sampler2D tM,tN,tP,tQ;uniform vec2 uMO,uMI;
vec4 mapAt(vec2 p){return textureLod(tM,(p-uMO)*uMI,0.);}
`;
function prog(vs,fs,def=''){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,H+def+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o)+'\n'+(H+def+s).split('\n').map((l,i)=>(i+1)+': '+l).filter((_,i)=>(gl.getShaderInfoLog(o).match(/0:(\d+)/g)||[]).some(m=>Math.abs(+m.slice(2)-i-1)<2)).join('\n'));gl.attachShader(p,o)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))console.error(gl.getProgramInfoLog(p));
 const u={};gl.useProgram(p);for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k);if(TU[k]!==undefined)gl.uniform1i(u[k],TU[k])}return{p,u}}
const TU={uSh:0,tM:1,tN:2,tG:3,tC:4,tL:5,tP:6,tQ:7};
// ---------- 角色与物件 ----------
const VS=ENV+`layout(location=0) in vec3 aP;layout(location=1) in vec4 aC;layout(location=2) in vec4 aX;layout(location=5) in vec4 aY;layout(location=6) in vec2 aU;layout(location=7) in vec4 aN;
#ifdef INST
layout(location=3) in vec4 iA;layout(location=4) in vec4 iB;
#else
uniform mat4 uB[${NB}];uniform vec3 uCloth;uniform float uWave;
#endif
uniform mat4 uVP;
out vec3 vP,vC,vO;out vec4 vX,vN;out vec3 vU;flat out vec2 vM;
void main(){vec3 w,n;vC=pow(aC.rgb,vec3(2.2));vX=aX;vU=vec3(aU,aC.a);vM=vec2(floor(aY.z*255.+.5),aY.w);float k=aX.z;
#ifdef INST
 float c=cos(iB.x),s=sin(iB.x);vec3 q=aP*vec3(1.,iB.z,1.)*iA.w;vO=q;w=vec3(c*q.x+s*q.z,q.y,c*q.z-s*q.x);n=vec3(c*aN.x+s*aN.z,aN.y,c*aN.z-s*aN.x);
 w.xz+=iB.w*w.y*vec2(c,s);
 float g=sin(uT*1.05+iA.x*.13+iA.z*.09)*.6+sin(uT*2.6+iA.x*.7+aP.y)*.22;w.xz+=vec2(.8,.5)*g*k*k*.9;w.y+=sin(uT*3.1+aP.x*5.+iA.z)*k*.05;w+=iA.xyz;vC*=iB.y;
#else
 mat4 m=uB[int(aX.x*255.+.5)];if(aY.y>.002)m=m*(1.-aY.y)+uB[int(aY.x*255.+.5)]*aY.y;
 vO=aP;w=(m*vec4(aP,1.)).xyz;n=mat3(m)*aN.xyz;
 w+=uCloth*k*k+vec3(sin(uT*7.+aP.y*6.+aP.z*5.),sin(uT*5.+aP.z*7.)*.7,cos(uT*6.+aP.x*6.+aP.z*4.))*k*uWave;
#endif
 vN=vec4(n,aN.w);vP=w;gl_Position=uVP*vec4(w,1.);}`;
const FS=NOISE+ENV+SHD+`in vec3 vP,vC,vO;in vec4 vX,vN;in vec3 vU;flat in vec2 vM;out vec4 o;
uniform sampler2D tN,tL;uniform vec3 uFlash,uEmT,uRA,uRB;uniform float uDis,uGhost,uFD,uEm,uRimK,uA2C,uMoss;uniform vec2 uRes;
uniform vec4 uPt[3];uniform vec3 uPc[3];
#ifndef INST
uniform float uFade;
#endif
float dith(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}
vec3 bump(vec3 n,vec3 P,float h,float k){vec3 a=dFdx(P),b=dFdy(P),r1=cross(b,n),r2=cross(n,a);float e=dot(a,r1);vec3 g=sign(e)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(e)*n-g*k);}
void main(){vec3 rel=vP-uCam;float d=length(rel);vec3 V=-rel/d;
#ifdef INST
 float uFade=1.;
#endif
 float fv=1.;if(uFade>0.){vec2 c=(gl_FragCoord.xy/uRes-.5)*vec2(uRes.x/uRes.y,1.);float f=smoothstep(1.2,3.6,d);if(d<uFD-.6-(1.-uFade)*7.)f=min(f,smoothstep(.08*uFade,.27*uFade,length(c-vec2(0.,.02))));fv=f;if(f<dith()*.98+.01)discard;}
 int m=int(vM.x+.5);float cov=1.;vec3 al=vC;float gloss=vX.w,leaf=0.;
 if(m==3){vec4 t=texture(tL,vU.xy,-.7);float a=(t.a-.40)/max(fwidth(t.a),.003)+.5;if(uA2C>.5){if(a<.06)discard;cov=clamp(a,0.,1.);}else if(a<.5)discard;al=mix(al,al*vec3(1.55,1.10,.42),t.b*.8)*(t.r*1.6+.06);leaf=1.;}
 float edge=0.;if(uDis>0.){float n=vn(vP.xz*5.+vP.y*4.)*.65+vn(vP.xy*11.)*.35;if(n<uDis*1.1)discard;edge=smoothstep(.12,.0,n-uDis*1.1);}
 vec3 gn=normalize(cross(dFdx(rel),dFdy(rel)));if(dot(gn,V)<0.)gn=-gn;
 vec3 n=vN.w>.3?normalize(vN.xyz):gn;if(m!=3&&dot(n,V)<0.)n=vM.y>.3?-n:normalize(n+V*(.05-dot(n,V)));
 if(m==1){ // 树皮：纹路顺着枝干走
  float fd=1./(1.+d*.05);vec2 q=vU.xy;float g=texture(tN,q*vec2(.5,.055)).r*.55+texture(tN,q*vec2(2.,.17)).g*.45,g2=texture(tN,(q+vec2(.05,0))*vec2(.5,.055)).r*.55+texture(tN,(q+vec2(.05,0))*vec2(2.,.17)).g*.45;float gr=smoothstep(.33,.63,g);al*=mix(.40,1.22,gr);
#ifndef INST
  {float g3=texture(tN,q*vec2(4.7,.46)).r*.6+texture(tN,q*vec2(9.1,1.7)).g*.4;al*=mix(1.,.62+.76*g3,.75*fd);g+=(g3-.5)*.22*fd;} // 近看才有的细裂纹
#endif
 al*=.86+.28*texture(tN,q*vec2(.5,.02)+.4).a;
  vec3 a=dFdx(rel),b=dFdy(rel),T=cross(b,n)*dFdx(q.x)+cross(n,a)*dFdy(q.x);T/=sqrt(max(dot(T,T),1e-12));n=normalize(n-T*(smoothstep(.30,.66,g2)-smoothstep(.30,.66,g))*1.15*fd);
  float up=smoothstep(.30,.85,n.y)*smoothstep(.36,.62,texture(tN,vO.xz*.21+vO.y*.05).r)*uMoss;al=mix(al,vec3(.075,.13,.035)*(.5+g),up*.85);}
 else if(m==2){ // 石头：颗粒、裂纹、顶面长苔
  vec3 a=abs(gn);vec2 q=a.y>.55?vO.xz:(a.x>a.z?vO.zy:vO.xy);vec4 s1=texture(tN,q*.17),s2=texture(tN,q*.63);float h=s1.r*.6+s2.g*.4,cr=smoothstep(.07,.0,texture(tN,q*.31+s2.rg*.05).b)*smoothstep(.55,.70,s1.g);al*=.55+.88*h;al*=.86+.28*s1.a;al*=1.-.42*cr;al*=.9+.2*s2.a;n=bump(n,rel,h-cr*.35,.09/(1.+d*.06));
  float up=smoothstep(.45,.9,n.y+(s1.g-.5)*.7);al=mix(al,vec3(.085,.135,.04)*(.45+1.1*s2.a),up*.9*uMoss);}
 else if(m==4){if(!gl_FrontFacing&&vM.y>.5)al=vec3(.50,.45,.38);al*=.90+.2*texture(tN,vO.xy*1.7+vO.z).a;} // 布料，里外两色
 else if(m==5){float g=texture(tN,vec2(vU.x*2.6,vU.y*.22)).a;al*=.62+.72*g;al*=.92+.12*sin(vU.y*150.);} // 斗笠编纹
 else if(m==6){leaf=1.;al*=.84+.34*texture(tN,vO.xy*.9+vO.z*.7).a;}
 else if(m==7){ // 鳞片：错行叠压
  vec2 s=vU.xy*vec2(2.,5.2);float ry=floor(s.y),bz=9.;vec2 bd=vec2(0.);for(int i=1;i>=0;i--){float y=ry-float(i),o=.5*mod(y,2.);vec2 q=s-vec2(floor(s.x-o)+.5+o,y+.10);float r=length(q*vec2(1.15,.72));if(r<.78&&q.y>-.2){bz=r;bd=q;}}
  float k=smoothstep(.78,.50,bz),ln=smoothstep(.80,.62,bz);al*=mix(.34,1.12,ln)*(.86+.30*texture(tN,vec2(floor(s.x)*.13,ry*.17)).a);al*=1.+.25*smoothstep(.1,.6,bd.y);
  vec3 a=dFdx(rel),b=dFdy(rel),T=cross(b,n)*dFdx(s.x)+cross(n,a)*dFdy(s.x),U=cross(b,n)*dFdx(s.y)+cross(n,a)*dFdy(s.y);float fd=.62/(1.+d*.06);n=normalize(n+(T/sqrt(max(dot(T,T),1e-12))*bd.x*1.3+U/sqrt(max(dot(U,U),1e-12))*(bd.y-.25)*.8)*fd);gloss=max(gloss,.34*k);}
 else if(m==8){float g=texture(tN,vec2(vO.x*2.6+vO.z*1.3,vO.y*2.2+vO.z*.35)).a;al*=.74+.50*g;} // 短毛
#ifndef INST
 if(m==9){vec3 fn=normalize(cross(dFdx(rel),dFdy(rel)));if(dot(fn,V)<0.)fn=-fn;bool bk=dot(n,fn)<0.;if(bk){n=-n;if(vM.y>.6)al*=.42;}n=normalize(mix(fn,n,.16));} // 主角：按三角面求法线，块面分明，只留一点点过渡
#endif
 float ndl=max(dot(n,uL),0.),sh=sh4(vP),sp=max(dot(-V,uL),0.);if(leaf>.5)ndl=(dot(n,uL)*.5+.5)*.55;
 vec3 df=vec3(ndl);
#ifndef INST
 float ink=1.;if(m==9){float w=clamp((dot(n,uL)+.06)/1.06,0.,1.);df=vec3(w*w*(.45+1.05*w));ink=smoothstep(.0,.05,dot(al,vec3(.33)))*step(.01,vU.z);}
#endif
 vec3 L=mix(uGnd,uAmb,n.y*.5+.5)*vU.z+uSun*df*sh*mix(.45,1.,vU.z);if(leaf>.5)L+=uSun*sh*(.10+.78*pow(sp,3.))*vU.z;L+=uAmb*uRimK*.62*max(dot(n,V),0.)*vU.z;
 vec3 c=al*L;
 for(int i=0;i<3;i++){vec3 r=uPt[i].xyz-vP;float q=dot(r,r);c+=al*uPc[i]*(max(dot(n,normalize(r)),0.)*.85+.15)*uPt[i].w/(1.+q*.35);}

#ifndef INST
 float RK=m==9?mix(.06,1.55,ink):1.;
#else
 const float RK=1.;
#endif
 float fr=1.-max(dot(n,V),0.),f2=fr*fr;
 c+=uRim*uRimK*f2*(.18+.5*sp+1.15*max(dot(n,uRA),0.))*(.30+al*1.7)*(.45+.55*vU.z)*RK;c+=vec3(1.,.56,.26)*uRimK*f2*max(dot(n,uRB),0.)*(.16+al)*.62*RK;
 if(gloss>.01){vec3 R=reflect(-V,n);float s=max(dot(R,uL),0.);c+=uSun*(pow(s,70.)*1.4+pow(s,10.)*.16)*gloss*(.3+.7*sh);c=mix(c,fogc(normalize(vec3(R.x,abs(R.y),R.z)))*.9,gloss*(.16+.6*pow(fr,3.)));}
 c+=vC*vX.y*uEm*uEmT;c+=uFlash*(.10+al*.8+1.15*f2);c+=vec3(.5,1.6,.5)*edge*2.;
 if(uGhost>0.){o=vec4(uFlash*(.12+fr*1.4)*uGhost,0.);return;}
 c=max(c,vec3(0.));o=vec4(mix(c,fogc(-V),fogA(d,vP.y)),cov);}`;
const SVS=VS,SFS=`in vec3 vP,vC,vO;in vec4 vX,vN;in vec3 vU;flat in vec2 vM;uniform sampler2D tL;void main(){if(int(vM.x+.5)==3&&texture(tL,vU.xy,-.5).a<.42)discard;}`;
const P={rig:prog(VS,FS),inst:prog(VS,FS,'#define INST\n'),srig:prog(SVS,SFS),sinst:prog(SVS,SFS,'#define INST\n')};
// ---------- 地面 ----------
P.gnd=prog(ENV+MAP+`layout(location=0) in vec3 aP;uniform mat4 uVP;out vec3 vP,vN;void main(){vP=aP;vec2 p=aP.xz;float e=1.;vN=vec3(mapAt(p-vec2(e,0)).r-mapAt(p+vec2(e,0)).r,2.*e,mapAt(p-vec2(0,e)).r-mapAt(p+vec2(0,e)).r);gl_Position=uVP*vec4(aP,1.);}`,
ENV+SHD+MAP+`uniform sampler2D tG,tC;uniform vec3 uG0,uG1,uD0,uD1,uMud;uniform float uWet;uniform vec4 uPt[3];uniform vec3 uPc[3];in vec3 vP,vN;out vec4 o;
vec3 lin(vec3 c){return c*c*(c*.3+.7);}
void main(){vec3 rel=vP-uCam;float d=length(rel);vec3 V=-rel/d;vec2 p=vP.xz;vec4 m=texture(tM,(p-uMO)*uMI);vec3 n=normalize(vN);
 vec4 n1=texture(tN,p*.023),n2=texture(tN,p*.14),n3=texture(tN,p*.61);
 vec4 g1=texture(tG,p*.33),g2=texture(tG,p.yx*.117+.37),c1=texture(tC,p*.42),c2=texture(tC,p.yx*.147+.21);
 float far=smoothstep(7.,30.,d);vec3 soil=lin(mix(g1.rgb,g2.rgb,.28+.3*far));float gh=mix(g1.a,g2.a,.3);
 vec3 tf=lin(mix(c1.rgb,c2.rgb,.35+.3*far));float th=c1.a;
 float den=m.g+(n2.r-.5)*.42+(n1.g-.5)*.22;float gk=smoothstep(.20,.42,den+(th-gh)*.34);
 float dry=clamp(m.b+(n1.b-.5)*.45,0.,1.);
 // 草皮颜色跟着草走，远处自然接上
 vec3 lush=mix(uG0*2.2,uG1*.62,clamp(tf.g*7.,0.,1.)),wilt=mix(uD0*2.2,uD1*.62,clamp(tf.g*7.,0.,1.));tf=mix(tf*1.15,mix(lush,wilt,dry),.62+.25*far)*(.72+.6*n1.r);
 soil*=uMud*(.70+.65*n2.r);float path=smoothstep(.6,-1.6,m.a);
 // 车辙、脚印一样的压痕和积水
 float lo=n1.r*.55+n2.g*.35+gh*.22;float pud=smoothstep(.40,.31,lo)*path*(1.-gk)*uWet;float wet=(1.-gk)*path*(.35+.65*smoothstep(.62,.40,lo))*uWet;
 soil*=mix(1.,.52,wet);vec3 al=mix(soil,tf,gk);
 vec4 q=texture(tQ,p/${PS}.);al=al*(1.-q.a)+q.rgb*(.35+1.1*n3.a);
 float bk=1./(1.+d*.10);{const float e=.018;float hx=mix(texture(tG,(p+vec2(e,0))*.33).a,texture(tC,(p+vec2(e,0))*.42).a,gk),hz=mix(texture(tG,(p+vec2(0,e))*.33).a,texture(tC,(p+vec2(0,e))*.42).a,gk),h0=mix(g1.a,c1.a,gk);vec2 mb=vec2(n2.r-.5,n2.g-.5)*.22*(1.-gk);n=normalize(n+vec3(h0-hx-mb.x,0.,h0-hz-mb.y)*mix(1.5,1.1,gk)*bk*(1.-pud*.95));}
 float sh=sh4(vP),ndl=max(dot(n,uL),0.),sp=max(dot(-V,uL),0.);
 float ao=1.-.50*gk*smoothstep(.45,1.,den)*smoothstep(26.,8.,d);
 vec3 L=(mix(uGnd,uAmb,n.y*.5+.5)+uSun*ndl*sh)*ao;L+=uSun*sh*gk*pow(sp,3.)*.30;vec3 c=al*L;
 for(int i=0;i<3;i++){vec3 r=uPt[i].xyz-vP;float k=dot(r,r);c+=al*uPc[i]*(max(dot(n,normalize(r)),0.)*.85+.15)*uPt[i].w/(1.+k*.35);}
 float fr=1.-max(dot(n,V),0.);vec3 R=reflect(-V,n);R.y=abs(R.y);float s=max(dot(R,uL),0.);
 c+=uSun*(pow(s,60.)*.34+pow(s,10.)*.030)*sh*wet*(.6+.6*pud);c=mix(c,fogc(normalize(R))*(.40+.35*sh),clamp(wet*.07+pud*.42,0.,1.)*(.16+.84*pow(fr,3.)));
 c+=q.rgb*q.a*L*step(.6,q.b)*.12;
 float f=fogA(d,vP.y);o=vec4(mix(c,fogc(-V),f),f*f*f*.7);}`);
P.wat=prog(`layout(location=0) in vec3 aP;uniform mat4 uVP;out vec3 vP;void main(){vP=aP;gl_Position=uVP*vec4(aP,1.);}`,
ENV+SHD+MAP+`in vec3 vP;out vec4 o;void main(){vec3 rel=vP-uCam;float d=length(rel);vec3 V=-rel/d;vec2 p=vP.xz;float dep=vP.y-mapAt(p).r;
 vec4 a=texture(tN,p*.055+vec2(uT*.018,uT*.006)),b=texture(tN,p*.17-vec2(uT*.03,-uT*.012)),e=texture(tN,p*.47+vec2(uT*.05,uT*.02));float k=1./(1.+d*.03);
 vec3 n=normalize(vec3((a.r+b.r*.7+e.a*.35-1.02)*.55*k,1.,(a.g+b.g*.7+e.r*.35-1.02)*.55*k));float fr=pow(1.-max(dot(n,V),0.),4.);
 vec3 c=mix(vec3(.050,.080,.062),vec3(.010,.032,.034),smoothstep(.1,1.4,dep))*(uAmb*1.4+uSun*.35);vec3 R=reflect(-V,n);R.y=abs(R.y);float sh=sh4(vP);
 c=mix(c,fogc(normalize(R))*.92,clamp(.10+fr*.85,0.,.92));float s=max(dot(R,uL),0.);c+=uSun*(pow(s,120.)*2.2+pow(s,18.)*.12)*sh;
 float fo=smoothstep(.34,.05,dep+(b.r-.5)*.35);c=mix(c,uFog*1.15,fo*.45);
 float f=fogA(d,vP.y);o=vec4(mix(c,fogc(-V),f),f*f*f*.7);}`);
// ---------- 草：一直环绕在镜头前方，密度与颜色取自地图 ----------
const GV=ENV+SHD+MAP+`uniform mat4 uVP;uniform vec3 uCR,uG0,uG1,uD0,uD1;uniform vec2 uCtr,uIn;uniform float uS;out vec3 vC;out float vA;
vec3 litF(vec3 col,vec3 w,float t,float ao){float sh=sh1(w);vec3 V=normalize(w-uCam);float ba=max(dot(V,uL),0.),ba2=ba*ba;vec3 L=mix(uGnd,uAmb,.80)*ao*1.95+uSun*sh*(.16*ao+.20*t+1.05*ba2*ba*t);
 vec3 c=col*L+uSun*sh*pow(ba,10.)*t*t*t*.035;float d=distance(w,uCam),f=fogA(d,w.y);vA=f*f*f*.7;return mix(c,fogc(V),f);}
vec2 around(vec2 r){vec2 p=r*uS;return p+floor((uCtr-p)/uS+.5)*uS;}
const vec2 WD=vec2(.85,.53);
float gustAt(vec2 p){return smoothstep(.36,.74,textureLod(tN,p*.0125-WD*uT*.034,0.).r);}
`;
P.gr=prog(GV+`layout(location=0) in vec3 aB;layout(location=1) in vec4 iA;uniform float uW,uHt,uSp;
void main(){vec2 p=around(iA.xy);float b=aB.z;vec4 r=fract(vec4(iA.z*37.1+b*.618,iA.w*91.7+b*.414,(iA.z+iA.w)*53.3+b*.732,(iA.z-iA.w)*71.9+b*.236+.5));p+=(vec2(r.w,r.x)-.5)*uSp;
 float d=distance(p,uCtr);float s=smoothstep(uS*.5,uS*.41,d)*smoothstep(uIn.x,uIn.y,d);vC=vec3(0.);vA=0.;gl_Position=vec4(2.,2.,2.,1.);if(s<.01)return;
 vec4 m=mapAt(p),n1=textureLod(tN,p*.023,0.),n2=textureLod(tN,p*.14,0.);float den=m.g+(n2.r-.5)*.42+(n1.g-.5)*.22;
 s*=smoothstep(.20+.38*r.z,.44+.38*r.z,den);if(s<.02)return;
 vec4 q=textureLod(tP,p/${PS}.,0.),k=textureLod(tQ,p/${PS}.,0.);float burn=k.a*step(k.b,.4);
 float dry=clamp(m.b+(n1.b-.5)*.5+(r.z-.5)*.3+step(.90,r.x)*.55,0.,1.);float h=uHt*s*mix(.15,.60,smoothstep(.15,1.05,den))*(.62+.76*r.w)*mix(.78,1.35,n1.r)*(1.-.72*burn);if(r.y>.955)h*=1.5;h*=mix(.58,1.,smoothstep(-3.2,.4,m.a));
 float t=aB.y,an=(r.x+r.y)*6.2832;vec2 dir=vec2(cos(an),sin(an));float bend=.22+.55*r.y;float gu=gustAt(p);
 vec2 of=dir*bend*h*t*t+WD*(.06+.50*gu)*h*t*t+vec2(sin(uT*4.6+p.x*.8+r.x*6.),cos(uT*4.1+p.y*.7+r.y*6.))*(.035+.05*gu)*h*t;
 vec2 pd=(q.xy-.5)*2.;float pa=clamp(q.z,0.,1.);of+=pd*pa*h*1.15*t;float y=h*t*(1.-.20*bend*t)*(1.-.72*pa*smoothstep(0.,.55,t));
 vec3 w=vec3(p.x+of.x,m.r+y-.03,p.y+of.y);float wd=uW*(.65+.7*r.z)*(1.+distance(w,uCam)*.012);vec2 sd=normalize(mix(vec2(-dir.y,dir.x),uCR.xz,.5)+1e-4);w.xz+=sd*aB.x*wd;
 vec3 rt=mix(uG0,uD0,dry),tp=mix(uG1,uD1,dry);tp=mix(tp,tp*vec3(1.35,1.10,.62),n2.b*.55*r.z);vec3 c=mix(rt,tp,t*(.50+.5*r.w))*(.62+.76*n1.r)*(.86+.28*r.x);c=mix(c,c*vec3(1.18,1.14,.9),gu*t*.5);c=c*(1.-k.a*.92)+k.rgb*(.5+.6*t)*.92;
 vC=litF(c,w,t,mix(.30,1.,t));gl_Position=uVP*vec4(w,1.);}`,`in vec3 vC;in float vA;out vec4 o;void main(){o=vec4(vC,vA);}`);
// 贴地小叶、蕨、野花、芒草：同样环绕镜头
P.cov=prog(GV+`layout(location=0) in vec3 aB;layout(location=1) in vec4 iA;uniform vec4 uCell[6];out vec2 vU;out float vK;
void main(){vec2 p=around(iA.xy);float d=distance(p,uCtr);float s=smoothstep(uS*.5,uS*.38,d);vC=vec3(0.);vA=0.;vU=vec2(0.);vK=0.;gl_Position=vec4(2.,2.,2.,1.);if(s<.01)return;
 vec4 m=mapAt(p),n1=textureLod(tN,p*.023,0.),n2=textureLod(tN,p*.14,0.);float den=m.g+(n2.r-.5)*.42+(n1.g-.5)*.22;float r=iA.z,r2=iA.w,cd=aB.z;
 // 种类：路边多小圆叶，草深处长蕨和芒草，零星野花
 int kd=0;if(den>.62){kd=r<.30?2:(r<.44?4:(r<.62?3:(r<.80?1:5)));}else kd=r<.55?0:(r<.86?1:3);
 float dry=clamp(m.b+(n1.b-.5)*.4,0.,1.);if(kd==3&&dry>.55)kd=4;if(kd==4&&dry<.40&&r2>.22)kd=2;float ins=smoothstep(-.4,-2.6,m.a);if(ins>.5&&(kd==2||kd==4))kd=r<.55?0:1;
 s*=smoothstep(.16,.34,den)*step(fract(r*7.3+r2*3.1),kd<2?.80:(kd==3?.34:.46));if(kd==5)s=0.;if(s<.02)return;
 vec4 q=textureLod(tP,p/${PS}.,0.),k=textureLod(tQ,p/${PS}.,0.);vec2 pd=(q.xy-.5)*2.;float pa=clamp(q.z,0.,1.),gu=gustAt(p);
 float a0=r2*6.2832+cd*2.0944+r*9.;vec2 dr=vec2(cos(a0),sin(a0)),sd=vec2(-dr.y,dr.x);float u=aB.x,v=aB.y;vec3 w=vec3(p.x,m.r,p.y);vec3 c;float t=v,ao=1.;vec4 cl=uCell[kd];
 if(kd<2){float z=(.12+.13*r2)*s*(kd==0?1.:1.3);vec2 of=dr*(.55*z*(cd>.5?1.:0.));float ht=(.03+.09*r2+.035*cd)*s;vec2 e=sd*u*z+dr*(v*2.-1.)*z;w.xz+=of+e+(pd*pa*.10+WD*gu*.03)*s;w.y+=ht*(1.-.7*pa)+dot(e,dr)*.22;c=mix(vec3(.036,.082,.022),vec3(.078,.140,.038),r2);ao=.8;t=.42;}
 else if(kd==2){float L=(.62+.50*r2)*s,W=L*.36;float el=v*(1.25-.62*v);w.xz+=dr*v*L*.86+sd*u*W+(pd*pa*.55+WD*gu*.12)*v*L;w.y+=el*L*(1.-.7*pa)-.03;c=mix(vec3(.040,.092,.022),vec3(.085,.150,.036),r2);ao=mix(.35,1.,v);}
 else{float L=(kd==3?.36+.22*r2:.90+.55*r2)*s,W=L*(kd==3?.42:.34);vec2 b=normalize(mix(sd,uCR.xz,.55));w.xz+=b*u*W+(dr*.10*cd+pd*pa*.6+WD*(.05+.25*gu)+vec2(sin(uT*3.+p.x+cd),cos(uT*2.6+p.y))*.03)*v*v*L+dr*.09*cd;w.y+=v*L*(1.-.65*pa)-.03;c=kd==3?mix(vec3(.60,.66,.70),vec3(.30,.38,.66),step(.6,r2)):mix(vec3(.20,.175,.105),vec3(.30,.255,.155),r2);ao=mix(.4,1.,v);}
 c=mix(c,mix(uD1*.7,uD1*1.1,r2),dry*(kd==3?.25:.85))*(.7+.6*n1.r);c=c*(1.-k.a*.9)+k.rgb*.9;vU=mix(cl.xy,cl.zw,vec2(u*.5+.5,1.-v));vK=float(kd);
 vC=litF(c,w,t,ao);gl_Position=uVP*vec4(w,1.);}`,
`uniform sampler2D tL;uniform float uA2C;in vec3 vC;in float vA,vK;in vec2 vU;out vec4 o;void main(){vec4 t=texture(tL,vU,-.7);float a=(t.a-.40)/max(fwidth(t.a),.003)+.5;if(uA2C>.5){if(a<.06)discard;}else if(a<.5)discard;vec3 c=vC*(t.r*1.55+.10);if(vK<2.5||vK>3.5)c*=mix(vec3(1.),vec3(1.4,1.1,.55),t.b*.6);else c*=t.b<.2?vec3(1.):(t.b>.8?vec3(1.25,.95,.25):vec3(.12,.26,.05));o=vec4(c,clamp(a,0.,1.));}`);
// 踩踏、灼烧、结霜：记在一张跟着走的小图里
P.stamp=prog(`layout(location=0) in vec4 iA;layout(location=1) in vec4 iB;uniform vec2 uC;out vec2 q;out vec4 k,z;void main(){int v=gl_VertexID%6,w=gl_VertexID/6;vec2 c=vec2(v==1||v==2||v==4?1.:-1.,v==2||v==4||v==5?1.:-1.);q=c;k=iB;z=iA;vec2 p=fract((iA.xy-uC)/${PS}.+.5)-.5;p+=uC/${PS}.;p=fract(p)+c*iA.z/${PS}.+vec2(w%3-1,w/3-1);gl_Position=vec4(p*2.-1.,0.,1.);}`,
`uniform float uMd;in vec2 q;in vec4 k,z;out vec4 o;void main(){float l=length(q);if(l>1.)discard;if(uMd<.5){float f=smoothstep(1.,.22,l)*z.w;vec2 d=clamp(q/(l+.06)*smoothstep(0.,.35,l)*(1.-k.z)+k.xy,-1.,1.);o=vec4(d*.5+.5,1.,f);}else{float f=smoothstep(1.,.55,l)*k.w;o=vec4(k.rgb*f,f);}}`);
const QV=`out vec2 v;void main(){v=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(v*2.-1.,1.,1.);}`;
P.fade=prog(QV,`in vec2 v;uniform vec2 uC;uniform float uK,uMd;out vec4 o;void main(){vec2 e=abs(fract(v-uC/${PS}.+.5)-.5)*2.;float b=smoothstep(.88,.94,max(e.x,e.y));float a=max(uK,b);o=uMd<.5?vec4(.5,.5,0.,a):vec4(0.,0.,0.,a);}`);
P.sky=prog(QV,NOISE+ENV+`in vec2 v;out vec4 o;uniform mat4 uIV;uniform float uTree;
void main(){vec4 a=uIV*vec4(v*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w);vec3 c=mix(fogc(d),uSky,smoothstep(.12,.85,d.y)*.75);float s=max(dot(d,uL),0.);
 float az=atan(d.x,d.z),m=1.;for(int i=0;i<4;i++){float f=float(i);float r=.26-.055*f+.16*vn(vec2(az*(3.+f*2.)+f*9.,f))+.05*vn(vec2(az*18.+f*5.,3.));float k=smoothstep(.008,-.02,d.y-r);
 float wb=(vn(vec2(d.y*9.+f*3.,f))-.5)*.02;float tr=smoothstep(.60,.68,vn(vec2((az+wb)*(64.-f*11.)+f*31.,2.)))*uTree*smoothstep(.95,.1,d.y);
 float lf=smoothstep(.50,.72,vn(vec2(az*(26.-f*3.)+f*7.,d.y*(19.-f*2.)))*.62+vn(vec2(az*90.+f,d.y*70.))*.38)*uTree*smoothstep(.10,.30,d.y)*smoothstep(1.1,.5,d.y);k=max(k*(1.-uTree),max(tr,lf*.75));
 vec3 hc=mix(fogc(d),uFog*.50,.08+.12*f);c=mix(c,hc,k*.9);m*=1.-k*.5;}
 c+=uGlow*(pow(s,350.)*5.+pow(s,24.)*.5);float cl=vn(d.xz/(abs(d.y)+.25)*2.+uT*.02);c*=.93+.14*cl;o=vec4(c,m);}`);
P.down=prog(QV,`in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec2 uPx;void main(){vec4 s=texture(uA,v+uPx*vec2(-1,-1))+texture(uA,v+uPx*vec2(1,-1))+texture(uA,v+uPx*vec2(-1,1))+texture(uA,v+uPx);s*=.25;float l=max(s.r,max(s.g,s.b));o=vec4(min(s.rgb,vec3(8.))*smoothstep(.85,1.9,l),s.a*min(l,1.6));}`);
P.blur=prog(QV,`in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec2 uPx;void main(){vec4 s=texture(uA,v)*.227;s+=(texture(uA,v+uPx*1.385)+texture(uA,v-uPx*1.385))*.316;s+=(texture(uA,v+uPx*3.231)+texture(uA,v-uPx*3.231))*.0703;o=s;}`);
P.rays=prog(QV,`in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec2 uC;void main(){vec2 d=(uC-v)/22.;float a=0.,w=1.;vec2 p=v;for(int i=0;i<22;i++){a+=texture(uA,p).a*w;w*=.95;p+=d;}o=vec4(a/14.);}`);
P.comp=prog(QV,`in vec2 v;out vec4 o;uniform sampler2D uA,uBl,uR;uniform vec3 uRay,uTint;uniform float uT,uSat,uAsp;void main(){vec3 c=texture(uA,v).rgb;c+=texture(uBl,v).rgb*.55;c+=uRay*texture(uR,v).r;
 c*=uTint;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,uSat);c=mix(c,c*c*(3.-2.*c),.5);
 vec2 q=(v-.5)*vec2(min(uAsp,1.),1.);c*=1.-dot(q,q)*.75;float g=fract(sin(dot(v+fract(uT),vec2(12.99,78.23)))*43758.5);o=vec4(c+(g-.5)*.022,1.);}`);
P.part=prog(`layout(location=0) in vec4 iP;layout(location=1) in vec4 iC;layout(location=2) in vec4 iS;uniform mat4 uVP;uniform vec3 uCam,uCR,uCU;uniform float uDens;out vec2 q;out vec4 c;out vec4 w;flat out float k;
void main(){vec2 u=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=u;vec3 p=iP.xyz;float L=length(iS.xyz);k=iS.w;
 if(k==2.){float a=L*6.;u=mat2(cos(a),sin(a),-sin(a),cos(a))*u;L=0.;}
 if(L>.001){vec3 ax=iS.xyz/L,sd=normalize(cross(ax,p-uCam));p+=ax*u.x*(L+iP.w)+sd*u.y*iP.w;}else p+=(uCR*u.x+uCU*u.y)*iP.w;
 float d=length(iP.xyz-uCam);c=iC;c.a*=k==3.?smoothstep(1.,6.,d)*exp(-d*uDens*.8):k==2.?smoothstep(1.6,3.6,d)*exp(-d*uDens*.7):exp(-d*uDens*.7);w=vec4(p,iP.w);gl_Position=uVP*vec4(p,1.);}`,
MAP+`in vec2 q;in vec4 c,w;flat in float k;uniform float uCov;out vec4 o;void main(){float r=dot(q,q),a,f=uCov*.7;
 if(k==2.){float e=1.-q.y*q.y;a=smoothstep(.0,.12,e*.44*(1.-.25*q.y)-abs(q.x));f=1.;a*=.72+.28*step(0.,q.x);a*=1.-.35*smoothstep(.05,.02,abs(q.x));}else if(k==3.){a=max(1.-r,0.);a*=a;f=1.;}else if(k==4.){a=smoothstep(1.,.2,r);f=.75;}else{a=max(1.-r,0.);a=a*a*a+smoothstep(.12,.0,r)*1.3;}
 a*=c.a;if(k!=2.&&w.w>.25)a*=smoothstep(0.,k==3.?.75:.22,(w.y-mapAt(w.xz).r)/w.w);if(a<.003)discard;o=vec4(c.rgb*a,a*f);}`);
P.fx=prog(`layout(location=0) in vec3 aP;layout(location=1) in vec4 aC;layout(location=2) in vec2 aU;layout(location=3) in vec4 aK;uniform mat4 uVP;out vec4 c;out vec2 u;out vec4 k;void main(){c=aC;u=aU;k=aK;gl_Position=uVP*vec4(aP,1.);}`,
NOISE+`in vec4 c;in vec2 u;in vec4 k;uniform float uT,uCov;out vec4 o;void main(){float a=c.a*smoothstep(.7,3.2,1./gl_FragCoord.w),f=max(k.w,uCov);vec3 col=c.rgb;int t=int(k.x+.5);
 if(t==1){float s=clamp(1.-u.y*u.y,0.,1.);a*=s*s;col+=vec3(1.)*pow(s,14.)*.9;}
 else if(t==2){float r=length(u);if(r>1.)discard;float e=smoothstep(.93,.98,r)+smoothstep(k.y,k.y-.02,r)*.5+.18*r;a*=e;}
 else if(t==3){float e=max(abs(u.x),0.);float b=smoothstep(.9,.97,e)+(u.y<k.y?.5:0.)+.14;a*=b;}
 else if(t==4){float r=length(u);float an=abs(atan(u.x,u.y));if(r>1.||an>k.z)discard;float e=smoothstep(.95,.985,r)+smoothstep(k.z-.05,k.z-.02,an)*.8+smoothstep(k.y,k.y-.02,r)*.5+.15;a*=e;}
 else if(t==5){float r=length(u);a*=smoothstep(1.,.86,r)*smoothstep(.55*k.y,.95,r);a*=.6+.8*vn(u*7.+uT*3.);}
 else if(t==6){a*=pow(clamp(1.-abs(u.x),0.,1.),1.6)*(1.-u.y)*(.7+.5*vn(vec2(u.x*3.+k.y,uT*.25)));}
 else if(t==9){float e=u.x*.5+.5;a*=e*e*e*.30+smoothstep(.70,.97,e)*smoothstep(1.02,.975,e)*.85;col+=vec3(.7)*smoothstep(.86,.97,e);}
 else if(t==10){float e=u.y*.5+.5;a*=e*e*.20+smoothstep(.66,.965,e)*smoothstep(1.02,.965,e)*.9;col+=vec3(.75)*smoothstep(.86,.965,e);}
 else if(t==8){float s=clamp(1.-u.x*u.x,0.,1.);a*=s*s;col+=vec3(1.)*pow(s,12.)*.8;}
 else if(t==7){float r=length(u),an=atan(u.y,u.x)+uT*k.y;if(r>1.)discard;float g=smoothstep(.03,.0,abs(r-.95))+smoothstep(.02,.0,abs(r-.7))+smoothstep(.02,.0,abs(r-.36));float s=abs(sin(an*4.));g+=step(.96,s)*step(.7,r)*step(r,.95);
  vec2 q=vec2(cos(an),sin(an))*r;g+=smoothstep(.02,.0,abs(max(abs(q.x),abs(q.y))-.48))+smoothstep(.02,.0,abs(abs(q.x)+abs(q.y)-.68));a*=clamp(g,0.,1.)+.06;}
 a=clamp(a,0.,1.5);o=vec4(max(col,0.)*a,a*f);}`);

// ---------- 缓冲 ----------
let W=0,Hh=0,fb={},scale=1,shSize=1536,msaa=4,dens=1;
const tex=(w,h,i,f,t,fl)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,i,w,h,0,f,t,null);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,fl);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return x};
const CI=()=>HF?[gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT]:[gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE];
function target(w,h){const t=tex(w,h,...CI(),gl.LINEAR),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{f,t,w,h}}
function free(o){if(!o)return;o.t&&gl.deleteTexture(o.t);o.f&&gl.deleteFramebuffer(o.f);o.r&&o.r.forEach(r=>gl.deleteRenderbuffer(r))}
function resize(){const r=Math.min(devicePixelRatio||1,2)*scale,w=Math.max(2,innerWidth*r|0),h=Math.max(2,innerHeight*r|0);if(w===W&&h===Hh)return;W=w;Hh=h;cv.width=w;cv.height=h;Object.values(fb).forEach(free);
 fb={main:target(w,h)};const mk=s=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);const a=gl.createRenderbuffer(),b=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,a);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,CI()[0],w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,a);
  gl.bindRenderbuffer(gl.RENDERBUFFER,b);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,b);const o={f,r:[a,b]};if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){free(o);return null}return o};
 fb.ms=(msaa?mk(msaa):null)||Object.assign(mk(0),{no:1});const q=(k)=>[Math.max(1,w>>k),Math.max(1,h>>k)];fb.a=target(...q(2));fb.b=target(...q(2));fb.c=target(...q(4));fb.d=target(...q(4));fb.r=target(...q(3))}
let sh;function mkShadow(){if(sh){gl.deleteTexture(sh.t);gl.deleteFramebuffer(sh.f)}const t=tex(shSize,shSize,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);sh={t,f}}
mkShadow();
// ---------- 贴图 ----------
function image(u,w,h,data,o={}){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,o.i||gl.RGBA8,w,h,0,gl.RGBA,o.t||gl.UNSIGNED_BYTE,data);const wr=o.clamp?gl.CLAMP_TO_EDGE:gl.REPEAT;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(o.mip===false)gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);else{gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(AN&&o.an)gl.texParameterf(gl.TEXTURE_2D,AN.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(o.an,gl.getParameter(AN.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))}gl.activeTexture(gl.TEXTURE0);return t}
const UT={};{const n=Tex.noise(),g=Tex.soil(),c=Tex.turf(),a=Tex.atlas();UT[2]=image(2,n.S,n.S,n.d);UT[3]=image(3,g.S,g.S,g.d,{an:8});UT[4]=image(4,c.S,c.S,c.d,{an:8});UT[5]=image(5,a.W,a.H,a.d,{clamp:1,an:4});}
const mapI={o:[0,0],i:[1,1]};function map(w,h,ox,oz,step,data){if(UT[1])gl.deleteTexture(UT[1]);UT[1]=image(1,w,h,data,{i:gl.RGBA16F,t:gl.FLOAT,clamp:1,mip:false});mapI.o=[ox-step/2,oz-step/2];mapI.i=[1/(w*step),1/(h*step)]}
// 踩踏与染色图
const PR0=192,mkT=()=>{const t=target(PR0,PR0);gl.bindTexture(gl.TEXTURE_2D,t.t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);return t};const tPush=mkT(),tTint=mkT();UT[6]=tPush.t;UT[7]=tTint.t;
function wipe(){for(const[t,c]of[[tPush,[.5,.5,0,0]],[tTint,[0,0,0,0]]]){gl.bindFramebuffer(gl.FRAMEBUFFER,t.f);gl.clearColor(...c);gl.clear(gl.COLOR_BUFFER_BIT)}gl.clearColor(0,0,0,0)}wipe();
// ---------- 网格：每顶点 36 字节 ----------
const ST=36;
function layout(){const A=(i,n,t,nr,o)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,nr,ST,o)};A(0,3,gl.FLOAT,false,0);A(1,4,gl.UNSIGNED_BYTE,true,12);A(2,4,gl.UNSIGNED_BYTE,true,16);A(5,4,gl.UNSIGNED_BYTE,true,20);A(6,2,gl.FLOAT,false,24);A(7,4,gl.BYTE,true,32)}
// 把完全相同的顶点并成一个，再用索引画。平滑的模型顶点数能少四五倍
function weld(b,n){const U=new Uint32Array(b);let cap=2;while(cap<n*2)cap*=2;const tb=new Int32Array(cap).fill(-1),id=new Uint32Array(n);let m=0;for(let i=0;i<n;i++){const o=i*9;let h=0x811c9dc5;for(let k=0;k<9;k++){h=Math.imul(h^U[o+k],16777619);h^=h>>>15}h=(h>>>0)&(cap-1);for(;;){const q=tb[h];if(q<0){tb[h]=m;if(m!==i)U.copyWithin(m*9,o,o+9);id[i]=m++;break}let k=0;const z=q*9;while(k<9&&U[z+k]===U[o+k])k++;if(k===9){id[i]=q;break}h=h+1&cap-1}}return[m,id]}
const ebuf=(id,m)=>{const e=gl.createBuffer(),s=m<65536;gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,s?new Uint16Array(id):id,gl.STATIC_DRAW);return[e,s?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT]};
function mesh(mb){const n=mb.p.length/3,b=new ArrayBuffer(n*ST),f=new Float32Array(b),u=new Uint8Array(b),s=new Int8Array(b),p=mb.p,c=mb.c,x=mb.u,q=mb.n;for(let i=0;i<n;i++){const k=i*9,o=i*ST;f[k]=p[i*3];f[k+1]=p[i*3+1];f[k+2]=p[i*3+2];for(let j=0;j<12;j++)u[o+12+j]=c[i*12+j];f[k+6]=x[i*2];f[k+7]=x[i*2+1];for(let j=0;j<4;j++)s[o+32+j]=q[i*4+j]*127}
 const[m,id]=weld(b,n),a=gl.createVertexArray(),o=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,o);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(b,0,m*ST),gl.STATIC_DRAW);layout();const[e,t]=ebuf(id,m);gl.bindVertexArray(null);return{a,n,b:o,e,t,vn:m}}
// 每帧改写的小网格（衣摆、飘带）
function dyn(max,idx){const b=new ArrayBuffer(max*ST),o=gl.createBuffer(),a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,o);gl.bufferData(gl.ARRAY_BUFFER,b.byteLength,gl.DYNAMIC_DRAW);layout();const[e,t]=ebuf(new Uint32Array(idx),max);gl.bindVertexArray(null);return{a,n:idx.length,b:o,e,t,f:new Float32Array(b),u:new Uint8Array(b),s:new Int8Array(b),max,vn:max}}
const upd=(d,n)=>{if(n!==undefined)d.n=n;gl.bindBuffer(gl.ARRAY_BUFFER,d.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,d.f)};
function instBuf(arr){const o=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,o);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);return{b:o,c:arr.length/8}}
function instances(ms,ib){const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,ms.b);layout();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ms.e);gl.bindBuffer(gl.ARRAY_BUFFER,ib.b);for(const i of[0,1]){gl.enableVertexAttribArray(3+i);gl.vertexAttribPointer(3+i,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(3+i,1)}gl.bindVertexArray(null);return{a,n:ms.n,t:ms.t,c:ib.c}}
const dispose=o=>{o.a&&gl.deleteVertexArray(o.a);o.b&&gl.deleteBuffer(o.b);o.e&&gl.deleteBuffer(o.e)};
// 地面分块：共用一份索引
const TN=32,tIdx=gl.createBuffer();{const id=[];for(let j=0;j<TN;j++)for(let i=0;i<TN;i++){const a=j*(TN+1)+i;id.push(a,a+TN+1,a+1,a+1,a+TN+1,a+TN+2)}gl.bindVertexArray(null);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,tIdx);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(id),gl.STATIC_DRAW)}
function tile(pos){const b=gl.createBuffer(),a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,pos,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,tIdx);gl.bindVertexArray(null);return{a,b}}
// 草叶网格：n 片叶，每片 s 节
const RG=RNG(1234);
function bladeSet(n,s,cnt){const v=[],id=[];for(let k=0;k<n;k++){const o=v.length/3;for(let i=0;i<s;i++){const t=i/s,w=[1,.88,.62][Math.min(2,Math.round(t*3))];v.push(-w,t,k,w,t,k)}v.push(0,1,k);for(let i=0;i<s-1;i++){const a=o+i*2;id.push(a,a+1,a+2,a+1,a+3,a+2)}const a=o+(s-1)*2;id.push(a,a+1,a+2)}
 return field(v,id,cnt)}
function field(v,id,cnt){const a=gl.createVertexArray();gl.bindVertexArray(a);const B=(d,i,sz,dv)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,sz,gl.FLOAT,false,0,0);if(dv)gl.vertexAttribDivisor(i,1)};B(v,0,3);const r=[];for(let i=0;i<cnt*4;i++)r.push(RG());B(r,1,4,1);const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(id),gl.STATIC_DRAW);gl.bindVertexArray(null);return{a,n:id.length,c:cnt}}
const FL=[{v:bladeSet(7,3,5600),S:27,W:.0125,H:1,sp:.62,in:[-2,-1],fw:6.5},{v:bladeSet(6,2,9500),S:66,W:.026,H:1.06,sp:1.25,in:[8.5,12.5],fw:24},{v:bladeSet(5,1,7000),S:140,W:.062,H:1.18,sp:2.6,in:[24,32],fw:52}];
const CV=(()=>{const v=[],id=[];for(let k=0;k<3;k++){const o=v.length/3;for(let j=0;j<3;j++)v.push(-1,j/2,k,1,j/2,k);for(let j=0;j<2;j++){const a=o+j*2;id.push(a,a+1,a+2,a+1,a+3,a+2)}}return field(v,id,2600)})();
// 粒子与特效动态缓冲
const PMAX=2600,pb=new Float32Array(PMAX*12);let pn=0;const pBuf=gl.createBuffer(),pV=gl.createVertexArray();gl.bindVertexArray(pV);gl.bindBuffer(gl.ARRAY_BUFFER,pBuf);gl.bufferData(gl.ARRAY_BUFFER,pb.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i,1)}
const FMAX=21000,fbf=new Float32Array(FMAX*13);let fn=0,split=0;const over=[];const fBuf=gl.createBuffer(),fV=gl.createVertexArray();gl.bindVertexArray(fV);gl.bindBuffer(gl.ARRAY_BUFFER,fBuf);gl.bufferData(gl.ARRAY_BUFFER,fbf.byteLength,gl.DYNAMIC_DRAW);[[3,0],[4,12],[2,28],[4,36]].forEach(([s,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,52,o)});gl.bindVertexArray(null);
// 光效总量控制：人少时原样；技能铺满时压低单个亮度，并由“发光叠加”转成“有色遮盖”，不会整屏发白
let fxL=0,fxS=0,fxK=1,fxC=0,fxT=0;const lim=t=>{fxT=t},fxEnd=()=>{fxS+=(fxL-fxS)*.3;fxL=0;fxK=1/(1+Math.max(0,fxS-55)/165);fxC=clamp((fxS-35)/260,0,.82)};
const spr=(x,y,z,s,c,a,k=0,dx=0,dy=0,dz=0)=>{if(pn>=PMAX)return;if(k===0&&s>.45){fxL+=s*s*a*1.6;a*=fxK}const i=pn++*12;pb[i]=x;pb[i+1]=y;pb[i+2]=z;pb[i+3]=s;pb[i+4]=c[0];pb[i+5]=c[1];pb[i+6]=c[2];pb[i+7]=a;pb[i+8]=dx;pb[i+9]=dy;pb[i+10]=dz;pb[i+11]=k};
const vert=(p,c,a,u,v,k)=>{if(fn<FMAX){const i=fn++*13;fbf[i]=p[0];fbf[i+1]=p[1];fbf[i+2]=p[2];fbf[i+3]=c[0];fbf[i+4]=c[1];fbf[i+5]=c[2];fbf[i+6]=a;fbf[i+7]=u;fbf[i+8]=v;fbf[i+9]=k[0];fbf[i+10]=k[1]||0;fbf[i+11]=k[2]||0;fbf[i+12]=k[3]||0}};
const len3=(a,b)=>Math.sqrt((a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2);
const quad=(a,b,c,d,col,al,k=[0],a2=al)=>{if(!fxT){fxL+=len3(a,b)*len3(a,d)*Math.max(al,a2)*(k[0]===7?.15:k[0]===5?.35:.6);al*=fxK;a2*=fxK;if(al<.015&&a2<.015)return}vert(a,col,al,-1,-1,k);vert(b,col,al,1,-1,k);vert(c,col,a2,1,1,k);vert(a,col,al,-1,-1,k);vert(c,col,a2,1,1,k);vert(d,col,a2,-1,1,k)};
// 踩踏记录
const sb=new Float32Array(64*8*2);let sn=0,tn=0;const sBuf=gl.createBuffer(),sV=gl.createVertexArray();gl.bindVertexArray(sV);gl.bindBuffer(gl.ARRAY_BUFFER,sBuf);gl.bufferData(gl.ARRAY_BUFFER,sb.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(i,1)}gl.bindVertexArray(null);
const push=(x,z,r,a=.5,dx=0,dz=0,dir=0)=>{if(sn<64)sb.set([x,z,r,a,dx,dz,dir,0],sn++*8)};
const tint=(x,z,r,c,a)=>{if(tn<64)sb.set([x,z,r,0,c[0],c[1],c[2],a],(64+tn++)*8)};
let fT=0;
function trample(c,dt){fT+=dt;const run=(t,md,off,n,k)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,t.f);gl.viewport(0,0,PR0,PR0);gl.enable(gl.BLEND);if(k>0){gl.useProgram(P.fade.p);gl.uniform2f(P.fade.u.uC,c[0],c[2]);gl.uniform1f(P.fade.u.uK,k);gl.uniform1f(P.fade.u.uMd,md);md?gl.blendFunc(gl.ZERO,gl.ONE_MINUS_SRC_ALPHA):gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3)}
  if(n){gl.useProgram(P.stamp.p);gl.uniform2f(P.stamp.u.uC,c[0],c[2]);gl.uniform1f(P.stamp.u.uMd,md);md?gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA):gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(sV);gl.bindBuffer(gl.ARRAY_BUFFER,sBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,sb,off*8,n*8);gl.drawArraysInstanced(gl.TRIANGLES,0,54,n);gl.bindVertexArray(null)}};
 gl.disable(gl.DEPTH_TEST);const f=fT>.05;run(tPush,0,0,sn,f?1-Math.exp(-1.25*fT):0);run(tTint,1,64,tn,f?1-Math.exp(-.11*fT):0);if(f)fT=0;sn=tn=0;gl.disable(gl.BLEND)}
// ---------- 帧 ----------
const env={fog:lin(0x8fa3ab),glow:lin(0xe8f0f2),sky:lin(0x9fb3c0),amb:lin(0x7a8c96),gnd:lin(0x3a4238),sun:[2,2.1,2.1],rim:[.7,.85,1],dens:.017,L:V.norm([.25,.5,.8]),ray:[.5,.55,.6],tint:[1,1,1],sat:1.05,tree:0,g0:[.010,.022,.008],g1:[.10,.19,.045],d0:[.030,.024,.012],d1:[.30,.24,.11],mud:[1,1,1],wet:1};
const cam={p:[0,3,-8],t:[0,1.5,0],fov:1.05,vp:M.id(),r:[1,0,0],u:[0,1,0],f:[0,0,1]};
const pts=[0,1,2].map(()=>({p:[0,0,0],k:0,c:[1,1,1]}));
let svp=M.id(),planes=[],lastT=0;
function setCam(){const a=W/Hh,v=M.look(cam.p,cam.t,[0,1,0]),pr=M.persp(cam.fov,a,.15,260);cam.vp=M.mul(null,pr,v);cam.r=[v[0],v[4],v[8]];cam.u=[v[1],v[5],v[9]];cam.f=[-v[2],-v[6],-v[10]];cam.asp=a;
 const m=cam.vp;planes=[[1,0],[-1,0],[1,1],[-1,1]].map(([s,r])=>{const p=[m[3]+s*m[r],m[7]+s*m[4+r],m[11]+s*m[8+r],m[15]+s*m[12+r]],l=Math.hypot(p[0],p[1],p[2]);return p.map(x=>x/l)});
 const th=Math.tan(cam.fov/2);cam.ray=(x,y)=>V.add(cam.f,V.add(V.mul(cam.r,x*th*a),V.mul(cam.u,y*th)))}
const vis=(x,y,z,r)=>{for(const p of planes)if(p[0]*x+p[1]*y+p[2]*z+p[3]<-r)return false;return true};
const project=p=>{const m=cam.vp,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w,(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w,w]};
let RA=[0,0,1],RB=[0,0,1];
function envU(u){for(const[k,v]of[['uCam',cam.p],['uFog',env.fog],['uGlow',env.glow],['uSky',env.sky],['uAmb',env.amb],['uGnd',env.gnd],['uSun',env.sun],['uL',env.L],['uRim',env.rim],['uG0',env.g0],['uG1',env.g1],['uD0',env.d0],['uD1',env.d1],['uMud',env.mud],['uRA',RA],['uRB',RB],['uCR',cam.r]])if(u[k])gl.uniform3fv(u[k],v);
 gl.uniform1f(u.uDens,env.dens);gl.uniform1f(u.uT,lastT);if(u.uWet)gl.uniform1f(u.uWet,env.wet);if(u.uVP)gl.uniformMatrix4fv(u.uVP,false,cam.vp);if(u.uSVP)gl.uniformMatrix4fv(u.uSVP,false,svp);if(u.uMO){gl.uniform2fv(u.uMO,mapI.o);gl.uniform2fv(u.uMI,mapI.i)}
 if(u.uPt){gl.uniform4fv(u.uPt,pts.flatMap(q=>[...q.p,q.k]));gl.uniform3fv(u.uPc,pts.flatMap(q=>q.c))}if(u.uA2C)gl.uniform1f(u.uA2C,msaa&&!fb.ms.no?1:0)}
const NOF=[0,0,0],ONE=[1,1,1],IDB=M.id();
function rigs(P0,list,shadow){const u=P0.u;for(const o of list){if(shadow&&o.ns)continue;gl.uniformMatrix4fv(u.uB,false,o.bones||IDB);gl.uniform3fv(u.uCloth,o.cloth||NOF);gl.uniform1f(u.uWave,o.wave||0);
 if(!shadow){gl.uniform3fv(u.uFlash,o.flash||NOF);gl.uniform1f(u.uDis,o.dis||0);gl.uniform1f(u.uRimK,o.rim??.25);gl.uniform1f(u.uEm,o.em??4);gl.uniform3fv(u.uEmT,o.emt||ONE);gl.uniform1f(u.uGhost,o.ghost||0);gl.uniform1f(u.uFade,o.fade||0);gl.uniform1f(u.uMoss,o.moss??.8)}
 gl.bindVertexArray(o.mesh.a);gl.drawElements(gl.TRIANGLES,o.mesh.n,o.mesh.t,0)}}
function insts(P0,list,shadow){for(const c of list){const q=shadow||c.near?c.hi:c.lo;gl.bindVertexArray(q.a);gl.drawElementsInstanced(gl.TRIANGLES,q.n,q.t,0,q.c)}}
const tri=()=>gl.drawArrays(gl.TRIANGLES,0,3);
const bindT=(i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)};
const bindAll=()=>{for(let i=1;i<10;i++)if(UT[i])bindT(i,UT[i]);bindT(0,sh.t)};
function frame(s,t){ // s:{rigs,ghosts,chunks,schunks,tiles,water,center,rad,fd,grass}
 resize();setCam();const dt=clamp(t-lastT,0,.1);lastT=t;
 RA=V.norm(V.add(V.add(V.mul(cam.r,.75),V.mul(cam.f,.75)),[0,.45,0]));RB=V.norm(V.add(V.add(V.mul(cam.r,-.95),V.mul(cam.f,.15)),[0,.25,0]));
 trample(s.center,dt);bindAll();
 gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);
 const R=s.rad||34,c=s.center,e=V.add(c,V.mul(env.L,70)),sv=M.mul(null,M.ortho(R,R,1,150),M.look(e,c,[0,1,0]));{const k=shSize/2;sv[12]=Math.round(sv[12]*k)/k;sv[13]=Math.round(sv[13]*k)/k}svp=sv;
 bindT(0,null);gl.bindFramebuffer(gl.FRAMEBUFFER,sh.f);gl.viewport(0,0,shSize,shSize);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
 for(const[p,l,f]of[[P.srig,s.rigs,rigs],[P.sinst,s.schunks,insts]]){gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uVP,false,svp);gl.uniform1f(p.u.uT,t);f(p,l,true)}gl.disable(gl.POLYGON_OFFSET_FILL);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb.ms.f);gl.viewport(0,0,W,Hh);gl.clearColor(0,0,0,0);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);bindT(0,sh.t);
 const a2c=()=>{gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,false)},noA=()=>{gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,true)};a2c();
 for(const[p,l,f]of[[P.rig,s.rigs,rigs],[P.inst,s.chunks,insts]]){const u=p.u;gl.useProgram(p.p);envU(u);gl.uniform2f(u.uRes,W,Hh);gl.uniform1f(u.uFD,s.fd||0);
  if(p===P.inst){gl.uniform1f(u.uRimK,.10);gl.uniform1f(u.uEm,4);gl.uniform3fv(u.uEmT,ONE);gl.uniform3fv(u.uFlash,NOF);gl.uniform1f(u.uDis,0);gl.uniform1f(u.uGhost,0);gl.uniform1f(u.uMoss,1)}f(p,l,false)}noA();
 // 地面与水
 if(s.tiles.length){gl.useProgram(P.gnd.p);envU(P.gnd.u);for(const q of s.tiles){gl.bindVertexArray(q.a);gl.drawElements(gl.TRIANGLES,TN*TN*6,gl.UNSIGNED_SHORT,0)}}
 if(s.water){gl.useProgram(P.wat.p);envU(P.wat.u);gl.bindVertexArray(s.water.a);gl.drawArrays(gl.TRIANGLES,0,s.water.n)}
 // 草
 if(s.grass!==false){const fl=Math.hypot(cam.f[0],cam.f[2])||1,fx=cam.f[0]/fl,fz=cam.f[2]/fl,u=P.gr.u;gl.useProgram(P.gr.p);envU(u);for(const q of FL){gl.uniform2f(u.uCtr,cam.p[0]+fx*q.fw,cam.p[2]+fz*q.fw);gl.uniform2fv(u.uIn,q.in);gl.uniform1f(u.uS,q.S);gl.uniform1f(u.uW,q.W/Math.sqrt(Math.max(.4,dens)));gl.uniform1f(u.uHt,q.H);gl.uniform1f(u.uSp,q.sp);gl.bindVertexArray(q.v.a);gl.drawElementsInstanced(gl.TRIANGLES,q.v.n,gl.UNSIGNED_SHORT,0,q.v.c*dens|0)}
  const w=P.cov.u;a2c();gl.useProgram(P.cov.p);envU(w);gl.uniform4fv(w.uCell,['ros0','ros1','fern','flow','reed','flow'].flatMap(k=>Tex.UV[k]));gl.uniform2f(w.uCtr,cam.p[0]+fx*12,cam.p[2]+fz*12);gl.uniform1f(w.uS,40);gl.bindVertexArray(CV.a);gl.drawElementsInstanced(gl.TRIANGLES,CV.n,gl.UNSIGNED_SHORT,0,CV.c*dens|0);noA()}
 // 天空
 {const p=P.sky;gl.useProgram(p.p);envU(p.u);const r=[cam.ray(-1,-1),cam.ray(1,-1),cam.ray(-1,1)];const x=V.mul(V.sub(r[1],r[0]),.5),y=V.mul(V.sub(r[2],r[0]),.5);gl.uniformMatrix4fv(p.u.uIV,false,new Float32Array([...x,0,...y,0,...cam.f,0,0,0,0,1]));gl.uniform1f(p.u.uTree,env.tree);gl.bindVertexArray(null);tri()}
 gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);
 if(s.ghosts.length){gl.useProgram(P.rig.p);gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ZERO,gl.ONE);rigs(P.rig,s.ghosts,false);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE_MINUS_SRC_ALPHA)}
 if(fn){split=fn;gl.useProgram(P.fx.p);gl.uniformMatrix4fv(P.fx.u.uVP,false,cam.vp);gl.uniform1f(P.fx.u.uT,t);gl.uniform1f(P.fx.u.uCov,fxC);gl.bindVertexArray(fV);gl.bindBuffer(gl.ARRAY_BUFFER,fBuf);over.forEach(f=>f());gl.bufferSubData(gl.ARRAY_BUFFER,0,fbf.subarray(0,fn*13));gl.drawArrays(gl.TRIANGLES,0,split);if(fn>split){gl.disable(gl.DEPTH_TEST);gl.drawArrays(gl.TRIANGLES,split,fn-split);gl.enable(gl.DEPTH_TEST)}}
 over.length=0;fn=0;fxEnd();
 if(pn){const p=P.part;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uVP,false,cam.vp);gl.uniform3fv(p.u.uCam,cam.p);gl.uniform3fv(p.u.uCR,cam.r);gl.uniform3fv(p.u.uCU,cam.u);gl.uniform1f(p.u.uCov,fxC);gl.uniform1f(p.u.uDens,env.dens);gl.uniform2fv(p.u.uMO,mapI.o);gl.uniform2fv(p.u.uMI,mapI.i);gl.bindVertexArray(pV);gl.bindBuffer(gl.ARRAY_BUFFER,pBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,pb.subarray(0,pn*12));gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,pn);pn=0}
 gl.bindVertexArray(null);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb.ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fb.main.f);gl.blitFramebuffer(0,0,W,Hh,0,0,W,Hh,gl.COLOR_BUFFER_BIT,gl.NEAREST);
 const pass=(p,to,src,x,y)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,to.f);gl.viewport(0,0,to.w,to.h);gl.useProgram(p.p);bindT(0,src.t);gl.uniform1i(p.u.uA,0);if(p.u.uPx)gl.uniform2f(p.u.uPx,x,y);tri()};
 pass(P.down,fb.a,fb.main,1/W,1/Hh);
 const L=project(V.add(cam.p,V.mul(env.L,100))),on=L[2]>0;let k=0;if(on){k=clamp(1.7-Math.max(Math.abs(L[0]),Math.abs(L[1])),0,1);gl.bindFramebuffer(gl.FRAMEBUFFER,fb.r.f);gl.viewport(0,0,fb.r.w,fb.r.h);gl.useProgram(P.rays.p);bindT(0,fb.a.t);gl.uniform1i(P.rays.u.uA,0);gl.uniform2f(P.rays.u.uC,L[0]*.5+.5,L[1]*.5+.5);tri()}
 pass(P.blur,fb.b,fb.a,1/fb.a.w,0);pass(P.blur,fb.a,fb.b,0,1/fb.a.h);pass(P.blur,fb.c,fb.a,1/fb.c.w,0);pass(P.blur,fb.d,fb.c,0,1/fb.c.h);pass(P.blur,fb.c,fb.d,2/fb.c.w,0);pass(P.blur,fb.d,fb.c,0,2/fb.c.h);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);pass(P.blur,fb.a,fb.d,0,0);gl.disable(gl.BLEND);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,Hh);const p=P.comp;gl.useProgram(p.p);bindT(0,fb.main.t);bindT(1,fb.a.t);bindT(2,fb.r.t);gl.uniform1i(p.u.uA,0);gl.uniform1i(p.u.uBl,1);gl.uniform1i(p.u.uR,2);gl.uniform3fv(p.u.uRay,V.mul(env.ray,k));gl.uniform3fv(p.u.uTint,env.tint);gl.uniform1f(p.u.uSat,env.sat);gl.uniform1f(p.u.uT,t%7);gl.uniform1f(p.u.uAsp,W/Hh);tri();gl.activeTexture(gl.TEXTURE0)}
const quality=(s,m,z,d=1)=>{scale=s;dens=d;if(m!==msaa){msaa=m;W=0}if(z!==shSize){shSize=z;mkShadow()}resize()};
// 只推进草地痕迹、不画面（自动测试用）
const skip=(s,t)=>{if(s){const dt=clamp(t-lastT,0,.1);lastT=t;trample(s.center,dt)}fxEnd();fn=0;pn=0;over.length=0;sn=tn=0};
return{skip,cnt:()=>[pn,fn,fxS,fxK],lim,get load(){return fxS},gl,cv,mesh,dyn,upd,instBuf,instances,dispose,tile,map,push,tint,wipe,spr,quad,vert,over,env,cam,pts,vis,project,frame,quality,setCam,NB,TN,get scale(){return scale},get w(){return W},get h(){return Hh}}
})();
