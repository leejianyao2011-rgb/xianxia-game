// 着色器。所有颜色直接按"画面上看到的颜色"来调，不走线性空间
const G_COMMON=`
uniform mat4 uVP;uniform vec3 uCam;uniform float uTime,uDusk,uClip;
uniform vec3 uSun,uSunCol,uShCol,uSkyTop,uSkyMid,uSkyHor,uFogCol,uFogSun;
uniform sampler2D uBrush;
`;
const G_LIGHT=`
uniform sampler2DShadow uS0,uS1,uS2;uniform mat4 uM0,uM1,uM2;uniform float uTownSh;uniform vec3 uRoomC,uRoomH;
float tap(sampler2DShadow s,vec3 c,float r){return (texture(s,c+vec3(r,r*.4,0))+texture(s,c+vec3(-r*.4,r,0))+texture(s,c+vec3(-r,-r*.4,0))+texture(s,c+vec3(r*.4,-r,0)))*.25;}
float inside(vec3 c){vec3 q=abs(c-.5)*2.;return 1.-smoothstep(.86,.98,max(q.x,max(q.y,q.z)));}
float shadowAt(vec3 P,vec3 N){
  float s=1.;
  vec3 c1=(uM1*vec4(P+N*.9,1)).xyz;float i1=inside(c1);
  vec3 c0=(uM0*vec4(P+N*.14,1)).xyz;float i0=inside(c0);
  if(i0<1.&&i1>0.)s=mix(1.,tap(uS1,c1,.0006),i1);
  if(i0>0.)s=mix(s,tap(uS0,c0,.0009),i0);
  if(uTownSh>0.){vec3 c2=(uM2*vec4(P+N*.35,1)).xyz;vec3 q=abs(c2-.5);if(max(q.x,max(q.y,q.z))<.49)s=min(s,tap(uS2,c2,.001));}
  // 云影慢慢飘过大地
  float cl=texture(uBrush,P.xz*.0011+uTime*.0011).a*.65+texture(uBrush,P.xz*.0033-uTime*.0016).a*.35;
  return s*mix(1.,.35,smoothstep(.56,.68,cl)*(1.-uDusk*.6));
}
// 手绘式受光：明暗交界被笔触打散，暗部偏冷
vec3 paint(vec3 base,vec3 N,vec3 P,float ao,float br,float soft){
  float l=smoothstep(-.14-soft,.46,dot(N,uSun)+(br-.5)*.30);
  if(l>0.)l*=shadowAt(P,N);
  vec3 sh=uShCol*(.90+.16*N.y-.05*N.x)*mix(.60,1.,ao);
  // 城堡大厅里：烛光暖色，不吃太阳
  vec3 rq=abs(P-uRoomC)-uRoomH;float ind=smoothstep(.5,-.1,max(rq.x,max(rq.y,rq.z)));
  if(ind>0.){vec3 lp=vec3(P.x,P.y-uRoomC.y-2.6,mod(P.z-uRoomC.z+8.,16.)-8.);float g=exp(-dot(lp,lp)*.010);vec3 wl=vec3(abs(P.x)-14.6,P.y-uRoomC.y+4.9,mod(P.z+95.+3.7,7.4)-3.7);g+=.55*exp(-dot(wl,wl)*.09);
    vec3 L1=normalize(vec3(-P.x*.05,1.1,.45));sh=mix(sh,(vec3(.66,.60,.62)+vec3(.46,.31,.12)*g)*(.80+.28*smoothstep(-.4,.7,dot(N,L1)+(br-.5)*.25))*mix(.62,1.,ao),ind);l*=1.-ind;}
  sh+=(1.-ind)*vec3(.10,.13,.03)*max(-N.y*.6+.2,0.)*(1.-uDusk*.5);
  vec3 c=base*mix(sh,uSunCol*mix(.82,1.,ao),l);
  c+=base*base*vec3(.32,.10,-.04)*l*(1.-l)*1.3;
  return c;
}
vec3 fog(vec3 c,vec3 P){
  vec3 d=P-uCam;float L=length(d);d/=max(L,.001);
  float f=1.-exp(-pow(L*.00060,1.12));
  f*=mix(1.,.55,smoothstep(0.,700.,P.y));
  float s=pow(max(dot(d,uSun),0.),5.);
  return mix(c,mix(uFogCol,uFogSun,s*.7),clamp(f,0.,.80));
}
`;
const G_SKY=`
vec3 sky(vec3 d,float full){
  float y=max(d.y,0.);
  vec3 c=mix(uSkyHor,uSkyMid,smoothstep(0.,.20,y));c=mix(c,uSkyTop,smoothstep(.12,.78,y));
  float s=max(dot(d,uSun),0.);
  c+=uFogSun*(pow(s,7.)*.16+pow(s,60.)*.22);
  // 巨大的星球
  vec3 pd=normalize(vec3(-.66,.42,-.86));vec3 px=normalize(cross(vec3(.25,1,.1),pd)),py=cross(pd,px);
  float R=.235;vec2 q=vec2(dot(d,px),dot(d,py))/R;float r2=dot(q,q);
  if(dot(d,pd)>0.&&r2<1.){
    float z=sqrt(1.-r2);vec3 n=vec3(q,z);
    float lat=q.y*1.02;float wob=texture(uBrush,vec2(q.x*.10,lat*.12)).a-.5;
    float b=lat*3.1+wob*.9;
    float t1=texture(uBrush,vec2(q.x*.07+b*.02,b*.10)).a,t2=texture(uBrush,vec2(q.x*.10,b*.20)).r;
    vec3 band=mix(vec3(.88,.92,.97),vec3(.55,.70,.90),smoothstep(-.3,.6,sin(b*2.6)+(t1-.5)*1.5));
    band=mix(band,vec3(.96,.93,.88),smoothstep(.35,.95,sin(b*5.1+1.)+(t2-.5)*1.4)*.6);
    vec3 sl=normalize(vec3(dot(uSun,px)+.1,dot(uSun,py)+.35,.62));
    float l=smoothstep(-.15,.75,dot(n,sl)+(t1-.5)*.22);
    vec3 pc=mix(c*.93,mix(band,band*vec3(1.14,.90,.96),uDusk),.42+.56*l);
    pc+=vec3(.20,.22,.24)*pow(1.-z,2.)*l;
    float e=smoothstep(1.,.965,sqrt(r2));
    c=mix(c,pc,e*smoothstep(-.02,.26,d.y));full*=1.-e;
  }
  if(full>.05&&d.y>.01){
    // 高空的卷云笔触
    vec2 u=d.xz/(d.y+.16);
    float a=texture(uBrush,u*vec2(.045,.12)+uTime*.0006).a,b=texture(uBrush,u*vec2(.11,.33)+vec2(.3,uTime*.0009)).r;
    float m=smoothstep(.52,.74,a+(b-.5)*.34)*smoothstep(.02,.22,d.y)*(1.-smoothstep(.30,.62,d.y))*full;
    vec3 cc=mix(vec3(.93,.97,1.),mix(vec3(.72,.60,.80),vec3(1.05,.80,.78),smoothstep(.35,.75,b)),uDusk);
    c=mix(c,cc,m*mix(.34,.85,uDusk));
  }
  return c;
}
`;
// 地形取样与地面颜色，草也用同一个函数，保证颜色接得上
const G_GROUND=`
uniform sampler2D uHgt,uNrm,uCtl;
float hgt(vec2 p){return textureLod(uHgt,((p+512.)*.5+.5)/513.,0.).r;}
vec4 ctl(vec2 p){return textureLod(uCtl,(p+512.)/1024.,0.);}
vec3 gnrm(vec2 p){vec3 n;n.xz=texture(uNrm,((p+512.)*.5+.5)/513.).rg*2.-1.;n.y=sqrt(max(1.-dot(n.xz,n.xz),.02));return n;}
vec3 grassCol(vec2 p,float b1,float b2){
  float a=texture(uBrush,p*.0041).a,b=texture(uBrush,p*.017+.37).a;
  vec3 c=mix(vec3(.36,.66,.24),vec3(.62,.80,.25),smoothstep(.36,.64,a+(b1-.5)*.25));
  c=mix(c,vec3(.80,.82,.33),smoothstep(.56,.76,b+(b2-.5)*.2)*.62);
  c=mix(c,vec3(.27,.58,.30),smoothstep(.58,.36,b)*.38);
  return c*(.95+.11*b1);
}
`;
// 近景细节：石块、瓦片、裂纹。px 是一个像素约合多少米，远了自动淡掉，不闪
const G_DET=`
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec2 hs2(vec2 p){float a=hs(p+.37);return vec2(a,hs(p.yx+a*9.1+5.3));}
vec3 bump(vec3 P,vec3 n,float h){vec3 dx=dFdx(P),dy=dFdy(P);float a=dFdx(h),b=dFdy(h);vec3 r1=cross(dy,n),r2=cross(n,dx);float d=dot(dx,r1);vec3 g=(a*r1+b*r2)*sign(d);float l=length(g),m=abs(d)*1.2;if(l>m)g*=m/l;return normalize(max(abs(d),1e-9)*n-g);}
// 错缝砌石：x 到边的距离(米) y 编号 z 石块内高度(米) w 离顶(米)
vec4 brick(vec2 u,vec2 b){float r=floor(u.y/b.y),fy=u.y/b.y-r;float x=u.x/b.x+hs(vec2(r,3.7))*7.;float i=floor(x),f=x-i;
  float a=(hs(vec2(i,r))-.5)*.5,c=1.+(hs(vec2(i+1.,r))-.5)*.5;
  if(f<a){c=a;i-=1.;a=-1.+(hs(vec2(i,r))-.5)*.5;}else if(f>c){i+=1.;a=c;c=2.+(hs(vec2(i+1.,r))-.5)*.5;}
  vec2 e=vec2(min(f-a,c-f)*b.x,min(fy,1.-fy)*b.y);float q=.10;float d=e.x<q&&e.y<q?q-length(q-e):min(e.x,e.y);
  return vec4(d,hs(vec2(i*1.7+.5,r*2.3+.9)),fy*b.y,(1.-fy)*b.y);}
// 不规则块：x 到缝的距离 y 编号 zw 指向块心
vec4 cellv(vec2 q){vec2 ic=floor(q),f=q-ic;float d1=9.,d2=9.,id=0.;vec2 to=vec2(0);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=vec2(i,j),w=ic+c,r=c+.5+(hs2(w)-.5)*.74-f;float e=dot(r,r);if(e<d1){d2=d1;d1=e;id=hs(w+.71);to=r;}else if(e<d2)d2=e;}return vec4(sqrt(d2)-sqrt(d1),id,to);}
float cov(float w,float px,float d){return (1.-smoothstep(max(w-px,0.),w+px,d))*min(1.,w*1.8/px);}
`;
const VS_STATIC=G_COMMON+`
layout(location=0) in vec3 aP;layout(location=1) in vec4 aN;layout(location=2) in vec4 aC;layout(location=3) in vec2 aUV;layout(location=4) in vec4 aB;
#ifdef SKIN
uniform mat4 uBones[32];
#endif
out vec3 P;out vec3 N;out vec4 C;out vec2 U;flat out int M;
void main(){
  vec3 n=aN.xyz;
#ifdef SKIN
  float w=aB.z/255.;mat4 m=uBones[int(aB.x+.5)];if(w>0.)m=m*(1.-w)+uBones[int(aB.y+.5)]*w;
  P=(m*vec4(aP,1)).xyz;N=mat3(m)*n;
#else
  P=aP;N=n;
#endif
  C=aC;U=aUV;M=int(aN.w+.5);
  gl_Position=uVP*vec4(P,1);
}`;
const FS_DEPTH=`void main(){}`;
const FS_STATIC=G_COMMON+G_LIGHT+G_DET+`
in vec3 P;in vec3 N;in vec4 C;in vec2 U;flat in int M;out vec4 o;
vec4 tri(vec3 p,vec3 n,float s){vec3 a=abs(n);return a.y>a.x&&a.y>a.z?texture(uBrush,p.xz*s):a.x>a.z?texture(uBrush,p.zy*s):texture(uBrush,p.xy*s);}
void main(){
#ifdef CLIP
  if(P.y<-.05)discard;
#endif
  vec3 n=normalize(N);vec3 base=C.rgb;float ao=C.a;vec3 v=normalize(uCam-P);
  float ds=length(uCam-P),px=ds*.00105+.0004;vec3 ng=n;
  vec4 t1=tri(P,n,.055),t2=tri(P,n,.015);float br=t1.r*.35+t2.r*.65;float soft=0.;
  if(M==0){ // 石材：大块笔触、石缝、雨痕、苔藓
    vec4 k=texture(uBrush,U*.125);
    float wall=1.-smoothstep(.55,.8,abs(n.y));
    float line=mix(0.,k.b,wall)+(1.-wall)*k.b*.5;
    base*=.92+.13*br;
    base=mix(base,base*vec3(1.02,.94,.82),smoothstep(.40,.75,t2.a)*.7);
    base=mix(base,base*vec3(.86,.97,.95),smoothstep(.55,.25,t2.a)*.6);
    float drip=texture(uBrush,vec2(U.x*.11,U.y*.014)).g;base*=1.-wall*.12*smoothstep(.48,.78,drip);
    {float l2=1.-smoothstep(.008,.035,px);vec4 f=tri(P,n,.62);base*=mix(1.,.86+.26*f.g,l2);base*=1.-.34*smoothstep(.70,.77,f.a+(f.r-.5)*.2)*l2;base*=1.-.40*(1.-smoothstep(.003,.008+px*.5,abs(tri(P,n,.23).a-.5)))*l2*step(.5,t2.g);n=mix(n,bump(P,n,f.r*.022),l2*.8);}
    float mo=smoothstep(.62,.9,n.y+(t2.a-.5)*1.3+(t1.g-.5)*.5)*step(.35,n.y);
    base=mix(base,mix(vec3(.46,.68,.27),vec3(.66,.79,.34),t1.r),mo*C.a*step(.995,C.a));
  }else if(M==1){ // 岩石：凿面、裂缝、层理、地衣，顶上长草
    vec3 a=abs(n);vec2 q=a.y>a.x&&a.y>a.z?P.xz:a.x>a.z?P.zy:P.xy;q+=(t1.rg-.5)*.55;float flatf=smoothstep(.6,.85,n.y);
    float l1=1.-smoothstep(.10,.34,px),l2=1.-smoothstep(.014,.055,px);
    vec4 k=tri(P*vec3(1,.45,1),n,.026),v1=cellv(q*vec2(.30,.40)),v2=l2>0.?cellv(q*vec2(1.05,1.35)+v1.y*17.):vec4(1,.5,0,0);
    base*=.90+.22*br;base=mix(base,base*vec3(1.10,.95,.80),smoothstep(.35,.8,t2.a)*.8);base=mix(base,base*vec3(.84,1.0,.86),smoothstep(.55,.2,t2.a)*.55);
    base*=mix(1.,.84+.30*v1.y,l1)*mix(1.,.90+.20*v2.y,l2);
    vec3 j1=vec3(hs2(vec2(v1.y*91.,3.)),fract(v1.y*7.7))-.5,j2=vec3(hs2(vec2(v2.y*83.,7.)),fract(v2.y*5.3))-.5;n=normalize(n+j1*.95*l1+j2*.55*l2);
    float e1=v1.x*2.8,e2=v2.x*.85;base+=base*.20*(smoothstep(.16,.07,e1)*l1+.6*smoothstep(.07,.03,e2)*l2)*step(.0,n.y+.3);
    base=mix(base,base*vec3(.44,.40,.40),clamp(cov(.030,px,e1)*l1*.85+cov(.010,px,e2)*l2*.62,0.,1.));
    float st=P.y*.95+t2.a*3.+t1.r*.5,sl=abs(fract(st)-.5);base*=1.-(1.-flatf)*l1*.20*smoothstep(.055,.0,sl)*smoothstep(.42,.62,k.a);
    base*=1.-.12*smoothstep(.55,.80,k.r);base*=mix(1.,.90+.2*texture(uBrush,q*.55).g,l2);
    float li=smoothstep(.70,.74,texture(uBrush,q*.31+.2).a+(t1.g-.5)*.10)*l2;base=mix(base,mix(vec3(.80,.82,.62),vec3(.92,.80,.46),step(.6,v1.y)),li*.55);
    float gm=ng.y+(t1.r-.5)*.45+(t2.a-.5)*.4+(texture(uBrush,P.xz*.21+P.y*.13).r-.5)*.55+(texture(uBrush,q*.8).g-.5)*.30*l2-smoothstep(.10,.0,e2)*.10*l2;float g=smoothstep(.60,.67,gm);
    base*=1.-.34*smoothstep(.46,.60,gm)*(1.-g)*l1;n=normalize(mix(n,ng,g*.7));
    base=mix(base,mix(vec3(.34,.60,.24),vec3(.68,.80,.30),smoothstep(.3,.7,t2.a+(t1.r-.5)*.4))*(.84+.32*texture(uBrush,P.xz*.75).g),g);
  }else if(M==3){float f=.88+.12*sin(uTime*2.1+P.x*3.+P.y);o=vec4(fog(base*(1.05+.35*uDusk)*f,P),1);return;
  }else if(M==4){ // 圆头瓦：一片压一片，每片颜色不同
    vec2 u=vec2(U.x/.36,U.y/.42);float rw=floor(u.y),fy=u.y-rw,x=u.x+.5*mod(rw,2.),fx=fract(x);if(fy<.42*(2.*fx-1.)*(2.*fx-1.)){rw-=1.;fy+=1.;x=u.x+.5*mod(rw,2.);fx=fract(x);}
    float id=hs(vec2(floor(x),rw)+.3),lf=1.-smoothstep(.05,.20,px),l2=1.-smoothstep(.012,.05,px),dB=fy-.42*(2.*fx-1.)*(2.*fx-1.),o2=2.*fract(x+.5)-1.,dT=1.+.42*o2*o2-fy,dS=min(fx,1.-fx);
    base*=.86+.26*br;base*=mix(1.,.80+.36*id,mix(.25,1.,lf));base=mix(base,base*vec3(.70,.66,.70),step(.92,id)*lf);base=mix(base,base*vec3(1.16,1.18,.92),step(id,.07)*lf);
    base*=1.-.40*smoothstep(.50,.0,dT)*lf;base+=base*vec3(.34,.30,.24)*smoothstep(.10,.16,dB)*smoothstep(.36,.18,dB)*l2;base*=mix(1.,.92+.16*texture(uBrush,U*vec2(.9,.35)).g,l2);
    float ln=max(cov(.05,px*2.6,dB),cov(.035,px*2.6,dS)*.7);base=mix(base,base*vec3(.40,.34,.36),ln*lf*.85);n=normalize(n+normalize(vec3(dFdx(P)*dFdx(U.x)+dFdy(P)*dFdy(U.x))+1e-6)*(fx-.5)*.55*l2);
    float ms=smoothstep(.60,.72,t2.a+(id-.5)*.22+(t1.r-.5)*.2)*step(C.b,C.r);base=mix(base,vec3(.50,.58,.28)*(.8+.4*t1.g),ms*.42*(.4+.6*lf));
  }else if(M==5){ // 远山：朝上的面积雪，陡面露岩
    vec4 a=tri(P,n,.0010),b=tri(P,n,.0030);
    float snow=smoothstep(.34,.50,n.y+(b.r-.5)*.30+(a.r-.5)*.22+smoothstep(250.,900.,P.y)*.25-smoothstep(330.,90.,P.y)*.9);
    vec3 rk=mix(vec3(.62,.66,.72),vec3(.74,.70,.66),a.a)*(.88+.24*b.r);
    base=mix(rk,mix(vec3(.86,.91,.98),vec3(1.,.995,.98),smoothstep(-.1,.65,dot(n,normalize(vec3(-.8,.35,.3)))+(b.r-.5)*.5)),snow);
    vec3 low=mix(vec3(.38,.60,.32),vec3(.62,.74,.34),smoothstep(.35,.65,a.a));low=mix(low,vec3(.22,.44,.30),smoothstep(.52,.62,b.a)*.7);
    base=mix(low,base,smoothstep(40.,210.,P.y+(b.r-.5)*110.+(1.-n.y)*160.));
    br=b.r*.6+a.r*.4;
    float l=smoothstep(-.02,.5,dot(n,uSun)+(br-.5)*.32);
    o=vec4(fog(base*mix(uShCol*1.10,uSunCol,l),P),1);return;
  }else if(M==6){soft=.35;br=.5;
    float rim=pow(1.-max(dot(n,v),0.),3.);base+=vec3(.16,.08,.05)*rim;
  }else if(M==7){soft=.12;br=mix(.5,texture(uBrush,U*.9).r,.35);base*=.95+.1*br;
#ifndef SKIN
    if(px<.02){float wv=1.-smoothstep(.004,.02,px);base*=1.-wv*.05*(step(.5,fract(U.x*46.))+step(.5,fract(U.y*46.)));base*=1.-wv*.10*smoothstep(.55,.8,texture(uBrush,vec2(U.x*.34,U.y*.05)).g);}
#endif
    float rim=pow(1.-max(dot(n,v),0.),3.);base+=base*.22*rim;
  }else if(M==8){br=texture(uBrush,U*.06).r;base*=.82+.32*br;
    base=mix(base,base*vec3(1.2,.86,.68),smoothstep(.54,.72,texture(uBrush,U*.021).a)*.7);
    float pl=max(smoothstep(.96,.985,fract(U.x*.28)),smoothstep(.965,.99,fract(U.y*.34)));base*=1.-pl*.35;
    vec3 h=normalize(v+uSun);base+=uSunCol*pow(max(dot(n,h),0.),18.)*.16;
  }else if(M==10){ // 披风：橙底、白边、折线纹样
    if(dot(n,v)<0.){n=-n;}bool ins=dot(N,v)<0.;float u=U.x,w=U.y;soft=.18;br=.5;
    float d=abs(fract(u*2.5+.5)-.5)*2.;base=mix(vec3(.98,.47,.24),vec3(.90,.36,.18),w);
    float ch=smoothstep(.030,.012,abs(w-(.60+d*.26))-.030)+smoothstep(.02,.0,abs(w-.80)-(.055-d*.5));
    float st=smoothstep(.03,.0,abs(d-.5)-.05)*step(.50,w)*step(w,.62);
    float bd=smoothstep(.915,.925,w)+smoothstep(.955,.965,abs(u));base=mix(base,vec3(.98,.95,.90),clamp(ch+st+bd,0.,1.));
    if(ins)base=vec3(.72,.25,.15);float rim=pow(1.-max(dot(n,v),0.),3.);base+=base*.25*rim;
  }else if(M==12){ // 头盔里的黑脸
    float rim=pow(1.-max(dot(n,v),0.),2.5);o=vec4(fog(base+vec3(.10,.07,.08)*rim,P),1);return;
  }else if(M==11){ // 远古机械石：石缝、刻纹、青蓝能量
    vec4 k=texture(uBrush,U*.115+.31);float wall=1.-smoothstep(.6,.85,n.y);
    base*=.90+.20*br;base=mix(base,base*vec3(1.05,.95,.82),smoothstep(.42,.75,t2.a)*.7);base=mix(base,base*vec3(.82,.96,.94),smoothstep(.55,.25,t2.a)*.7);
    float lf=smoothstep(230.,40.,ds);base*=1.-k.b*.24*lf;base*=1.-wall*.12*smoothstep(.48,.78,texture(uBrush,vec2(U.x*.10,U.y*.013)).g);
    vec2 g=U*.62,ic=floor(g),f=fract(g)-.5;float h=fract(sin(dot(ic,vec2(127.1,311.7)))*43758.5),h2=fract(h*57.3);float ln=9.;
    float R0=step(.5,fract(sin(dot(vec2(ic.x,ic.y),vec2(269.5,183.3)))*43758.5)),R1=step(.5,fract(sin(dot(vec2(ic.x-1.,ic.y),vec2(269.5,183.3)))*43758.5)),T0=step(.5,fract(sin(dot(vec2(ic.x,ic.y),vec2(113.5,271.9)))*43758.5)),T1=step(.5,fract(sin(dot(vec2(ic.x,ic.y-1.),vec2(113.5,271.9)))*43758.5));
    if(R0>.5&&f.x>0.)ln=min(ln,abs(f.y));if(R1>.5&&f.x<0.)ln=min(ln,abs(f.y));if(T0>.5&&f.y>0.)ln=min(ln,abs(f.x));if(T1>.5&&f.y<0.)ln=min(ln,abs(f.x));
    if(h<.16)ln=min(ln,abs(length(f)-.27));if(h2<.35)ln=min(ln,max(length(f)-.075,0.));
    float reg=smoothstep(.55,.63,texture(uBrush,U*.021+C.rg*.3).a)*wall;float aw=fwidth(ln)*.8+.012;
    float eng=(1.-smoothstep(.035-aw,.035+aw,ln))*reg;base*=1.-eng*.45;float gl=eng*(.35+.35*sin(uTime*1.3+ic.x*.7+ic.y*.9)+.35);
    float mo=smoothstep(.55,.85,n.y+(t2.a-.5)*1.4+(t1.r-.5)*.4)*step(.30,n.y)+smoothstep(.66,.78,t2.a+(t1.r-.5)*.25)*wall*.55;mo*=step(C.b,C.r);
    base=mix(base,mix(vec3(.36,.56,.25),vec3(.62,.76,.33),t1.r),clamp(mo,0.,1.)*.92);gl*=1.-clamp(mo,0.,1.);
    vec3 cc=paint(base,n,P,ao,br,.06);cc=mix(cc,base*vec3(.86,.90,.92),.16);if(C.b>C.r)cc=cc*vec3(.94,.97,1.)+vec3(.01,.035,.045);cc=mix(cc,vec3(.45,.97,1.),gl*.85);o=vec4(fog(cc,P),1);return;
  }else if(M==13||M==14){ // 13 砌石墙 14 石板地
    bool big=C.r>.92;vec2 u=abs(n.y)>.75?P.xz:U;vec2 bs=M==14?vec2(1.45,.95):big?vec2(1.35,.88):vec2(.92,.48);if(M==14)u=U.yx;
    u+=(texture(uBrush,u*.19).rg-.5)*.08;vec4 k=brick(u,bs);float lf=1.-smoothstep(.045,.24,px),l2=1.-smoothstep(.009,.036,px),id2=fract(k.y*37.7),id3=fract(k.y*91.3);
    vec4 f=texture(uBrush,u*.62+k.y*3.);base*=.90+.20*br;base=mix(base,base*vec3(1.05,.96,.82),smoothstep(.42,.75,t2.a)*.6);base=mix(base,base*vec3(.86,.94,.96),smoothstep(.55,.25,t2.a)*.6);
    float tv=M==14?.5:big?.45:1.;base*=mix(1.,1.+(k.y-.5)*.25*tv,mix(.35,1.,lf));base=mix(base,base*vec3(.84,.90,.96),step(.84,id2)*lf*tv);base=mix(base,base*vec3(1.02,.94,.84),step(id2,.15)*lf*tv);
    base*=mix(1.,.90+.20*f.g,l2);float hv=smoothstep(.0,.075,k.x);n=mix(n,bump(P,n,hv*.045+f.r*.020),l2*.85);
    if(M==13&&abs(ng.y)<.75){base+=base*.20*smoothstep(.10,.045,k.w)*smoothstep(.015,.04,k.x)*lf;base*=1.-.18*smoothstep(.12,.03,k.z)*lf;}else base+=base*.10*smoothstep(.09,.05,k.x)*smoothstep(.02,.045,k.x)*l2;
    float cr=abs(texture(uBrush,u*.27+k.y*5.).a-.5);base*=1.-.46*step(id3,.26)*(1.-smoothstep(.004,.010+px*.6,cr))*l2;
    base*=1.-.32*smoothstep(.70,.76,f.a+(f.r-.5)*.2)*l2*step(.55,id3);
    float jn=cov(.020,px,k.x)*lf;base=mix(base,base*vec3(.42,.37,.34),jn*.84);
    float low=smoothstep(.96,.68,C.a),mo=smoothstep(.62,.74,t2.a*.55+t1.r*.25+low*.42+(1.-smoothstep(0.,.12,k.x))*.16*lf+(f.g-.5)*.22+max(ng.y,0.)*.12);vec3 rr=abs(P-uRoomC)-uRoomH;if(max(rr.x,max(rr.y,rr.z))<.6)mo=0.;
    base=mix(base,mix(vec3(.36,.52,.24),vec3(.62,.70,.32),f.r),mo*.72);
  }else if(M==15){ // 灰泥墙：刷痕、裂纹、水渍，剥落处露出红砖
    vec2 u=U+(texture(uBrush,U*.21).rg-.5)*.10;float l2=1.-smoothstep(.010,.05,px),lf=1.-smoothstep(.04,.2,px);vec4 a=texture(uBrush,U*.085+C.rg*3.),b=texture(uBrush,U*.43);
    base*=.93+.13*br;base*=mix(1.,.93+.14*b.r,l2);base=mix(base,base*vec3(1.03,.94,.80),smoothstep(.45,.75,a.r)*.7);
    float dr=texture(uBrush,vec2(U.x*.23,U.y*.022)).g;base*=1.-.13*smoothstep(.52,.80,dr)*lf;base=mix(base,base*vec3(.80,.86,.74),smoothstep(.95,.70,C.a)*.6);
    float pe=a.a+(b.a-.5)*.13,ex=smoothstep(.735,.742,pe)*lf;if(ex>0.){vec4 k=brick(u,vec2(.34,.13));vec3 bk=mix(vec3(.70,.38,.27),vec3(.84,.54,.38),k.y)*(.88+.2*b.g);bk=mix(bk,vec3(.80,.74,.62),cov(.014,px,k.x));bk*=1.-.35*smoothstep(.765,.742,pe);base=mix(base,bk,ex);}
    base*=1.-.52*smoothstep(.010+px*.25,.0,abs(pe-.737))*lf;
    float cr=abs(texture(uBrush,U*.13+.41).a-.5)+max(0.,.52-texture(uBrush,U*.05+.7).a)*.5;base*=1.-.36*(1.-smoothstep(.002,.006+px*.4,cr))*l2;n=mix(n,bump(P,n,b.r*.018),l2*.5);
  }else if(M==16){ // 花格玻璃：铅条菱格，每格反光不同；亮灯的窗会发光
    float lit=step(.6,C.r),lf=1.-smoothstep(.012,.05,px);vec2 q=vec2(U.x+U.y*.62,U.x-U.y*.62)*4.4,ic=floor(q),f=abs(fract(q)-.5);float id=hs(ic+.4),e=(.5-max(f.x,f.y))/4.4;
    float sk=smoothstep(.35,.65,texture(uBrush,U*.11+P.xz*.013).a+(id-.5)*.22);vec3 g=mix(mix(base*(.86+.5*id*lf),vec3(.50,.68,.80),sk*.50),base*(.84+.30*id*lf)+vec3(.10,.05,-.02)*sk,lit);
    float cu=smoothstep(.02,-.02,abs(U.x)*-1.+.26+.05*sin(U.y*7.))*step(.0,U.y);g=mix(g,mix(vec3(.72,.68,.62),vec3(1.,.90,.62),lit)*(.86+.14*sin(U.x*70.)),cu*.42*lf);
    g=mix(g,vec3(.13,.12,.14)+lit*vec3(.22,.12,.02),cov(.010,px,e)*lf*.92);o=vec4(fog(mix(g*mix(uShCol*1.06,uSunCol,.32),g*(1.02+.35*uDusk),lit),P),1);return;
  }else if(M==17){ // 百叶窗板
    float lf=1.-smoothstep(.014,.05,px),fy=fract(U.y*8.5);base*=.88+.24*texture(uBrush,U.yx*vec2(.2,.9)).g;base*=1.-lf*(.42*smoothstep(.30,.02,fy)-.14*smoothstep(.72,.95,fy));base*=1.-.25*step(.8,hs(vec2(floor(U.y*8.5),C.r*9.)))*lf;
  }else if(M==9){ // 木头：U.y 顺着木纹。年轮纹、节疤、板缝、磨白的棱
    float l2=1.-smoothstep(.006,.026,px),lf=1.-smoothstep(.03,.12,px);float bd=floor(U.x*2.6+.5),bx=abs(fract(U.x*2.6+.5)-.5)/2.6;br=texture(uBrush,vec2(U.y*.10,U.x*.5)+bd*.17).g;base*=.80+.38*br;base*=1.+(hs(vec2(bd,4.))-.5)*.20*lf;
    vec2 kc=vec2(U.x*2.6+.5-bd-.5,U.y*.9+bd*.37),ki=vec2(bd,floor(kc.y));vec2 kp=vec2(kc.x*.38,(fract(kc.y)-.2-.6*hs(ki))*1.1);float kd=length(kp*vec2(1.,.62)),kn=step(.62,hs(ki+3.3));
    float g=sin((U.x*95.+texture(uBrush,vec2(U.y*.07,U.x*.4)).a*22.+kn*3./(kd*9.+.35)));base*=1.-.20*smoothstep(.45,.95,g)*l2;base=mix(base,base*vec3(.46,.40,.38),kn*smoothstep(.055,.030,kd)*l2);base*=1.-.32*kn*smoothstep(.012,.0,abs(kd-.062))*l2;
    base=mix(base,base*.42,cov(.007,px,.1923-bx)*lf*.75);base*=1.+.16*smoothstep(.035,.012,.1923-bx)*l2;
  }else{float l2=1.-smoothstep(.006,.03,px);base*=.9+.2*br;base*=mix(1.,.93+.14*tri(P,n,.7).g,l2);}
  vec3 cc=paint(base,n,P,ao,br,soft);if(M==6)cc=mix(cc,base*vec3(.93,.80,.80),.45);if(M==7||M==10)cc=mix(cc,base*vec3(1.02,.99,.97),.24);if(M==7)cc=min(cc,vec3(.925,.905,.865));
  o=vec4(fog(cc,P),1);
}`;
// 地形分块
const VS_TERRAIN=G_COMMON+G_GROUND+`
layout(location=0) in vec3 aP;layout(location=5) in vec4 iA;out vec3 P;
void main(){vec2 p=iA.xy+aP.xy;P=vec3(p.x,hgt(p)-aP.z,p.y);gl_Position=uVP*vec4(P,1);}`;
const FS_TERRAIN=G_COMMON+G_LIGHT+G_GROUND+G_DET+`
in vec3 P;out vec4 o;
void main(){
#ifdef CLIP
  if(P.y<-.05)discard;
#endif
  vec3 n=gnrm(P.xz);vec4 t=texture(uBrush,P.xz*.060),t2=texture(uBrush,P.xz*.016);vec4 k=ctl(P.xz+(t.rg-.5)*1.5);
  float br=t.r*.55+t2.r*.45;
  float ds=length(uCam-P),px=ds*.00105+.0004,nr=1.-smoothstep(.010,.034,px);
  vec3 g=grassCol(P.xz,t.r,t2.g);
  {float md=(1.-smoothstep(.05,.16,px))*smoothstep(.2,.8,k.r),a=max(texture(uBrush,P.xz*vec2(.21,.10)).g,texture(uBrush,P.zx*vec2(.25,.12)+.3).g*.96);g*=mix(1.,mix(.84,1.08,smoothstep(.40,.72,a)),md*(1.-nr));} // 中景的草浪笔触
  if(nr>0.){ // 草根：密密的短笔触，和草叶接得上
    vec2 q=P.xz+(t.rg-.5)*.9;float a=texture(uBrush,q*vec2(.62,.27)).g,b=texture(uBrush,vec2(q.y,q.x)*vec2(.81,.36)+.4).g;float sk=max(a,b*.95);g*=mix(1.,mix(.66,1.12,smoothstep(.38,.74,sk)),nr*smoothstep(.2,.8,k.r));}
  vec3 sand=mix(vec3(.86,.82,.66),vec3(.95,.91,.78),t.r)*(.93+.12*t.g);
  float path=smoothstep(.34,.60,k.g+(t.g-.5)*.35);
  if(path>.01&&nr>0.){ // 土路：车辙一样的压痕、嵌在土里的小石子
    sand*=mix(1.,.86+.24*texture(uBrush,P.xz*.42).r,nr);vec4 v=cellv(P.xz*4.6+(t.rg-.5));float on=step(.70,v.y),rd=length(v.zw),e=smoothstep(.36,.30,rd+(.9-v.y)*.5);
    sand*=1.-.34*on*nr*smoothstep(.46,.34,length(v.zw+vec2(.07,-.07))+(.9-v.y)*.5)*(1.-e);vec3 pb=mix(vec3(.66,.62,.55),vec3(.93,.90,.82),fract(v.y*31.))*(.92+.9*dot(v.zw,vec2(.30,-.35)));sand=mix(sand,pb,on*e*nr);}
  g=mix(g,sand,path);vec3 nb=n;
  if(k.a>.04){ // 石板路：不规则石块，边缘磨圆，缝里长苔
    vec2 q=P.xz*1.95+(t.rg-.5)*.16;vec4 v=cellv(q);float lf=smoothstep(95.,18.,ds),e=v.x/1.95,id2=fract(v.y*43.);vec4 f=texture(uBrush,P.xz*.55+v.y*3.);
    vec3 st=mix(vec3(.76,.68,.53),vec3(.96,.88,.69),v.y)*(.90+.18*t.r);st=mix(st,st*vec3(.86,.91,.97),step(.80,id2)*.9);st=mix(st,st*vec3(1.02,.94,.84),step(id2,.16)*.9);
    st*=mix(1.,.88+.24*f.g,nr);st*=1.-.30*smoothstep(.70,.76,f.a+(f.r-.5)*.2)*nr;st*=1.-.36*step(.80,fract(v.y*71.))*(1.-smoothstep(.004,.010+px*.5,abs(texture(uBrush,P.xz*.25+v.y*7.).a-.5)))*nr;
    float bev=smoothstep(.11,.015,e);st+=st*.13*smoothstep(.10,.06,e)*smoothstep(.02,.05,e)*nr;float gp=cov(.030,px,e)*lf;
    vec3 jt=mix(vec3(.42,.36,.27),vec3(.44,.54,.25),smoothstep(.46,.60,t2.a+(f.r-.5)*.3));st=mix(st,jt*(.8+.4*f.g),gp*.90);
    float mk=smoothstep(.35,.60,k.a+(t.g-.5)*.2);nb=normalize(n+vec3(-v.z,0.,-v.w)*bev*1.15*nr*mk);g=mix(g,st,mk);}
  float beach=smoothstep(1.15,.40,P.y+(t2.r-.5)*.8);g=mix(g,mix(vec3(.88,.80,.58),vec3(.95,.88,.68),t.r),beach);
  float cliff=smoothstep(.80,.62,n.y+(t.r-.5)*.22);
  vec3 rk=mix(vec3(.55,.52,.42),vec3(.68,.60,.47),t2.a)*(.75+.5*texture(uBrush,vec2(P.x+P.z,P.y*2.)*.04).r);
  g=mix(g,rk,cliff*(1.-beach*.5));
  g=mix(g,vec3(.16,.50,.62),smoothstep(-.2,-3.2,P.y)*.8);
  o=vec4(fog(paint(g,nb,P,1.,br,.1),P),1);
}`;
// 草丛：围绕镜头铺开，跟着风和主角倒伏
const VS_GRASS=G_COMMON+G_GROUND+`
uniform vec4 uHero;uniform float uGN,uGS,uFine;out vec3 P;out float Sd;out vec3 Cg;out float T;out float Ed;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
void main(){
  int id=gl_InstanceID,N=int(uGN);vec2 c=floor(uCam.xz/uGS)+vec2(id%N-N/2,id/N-N/2);
  float r1=h1(c),r2=h1(c+71.3),r3=h1(c+13.7);vec2 p=(c+vec2(r1,r2))*uGS;
  vec4 k=ctl(p);float d=distance(p,uCam.xz),R=uGN*uGS*.5;float y=hgt(p);
  float keep=k.r*(1.-smoothstep(R*.55,R*.98,d+r3*5.));
  if(keep<.32+r3*.3||y<.9){gl_Position=vec4(2,2,2,1);P=vec3(0);Cg=vec3(0);T=0.;Ed=0.;Sd=0.;return;}
  int v=gl_VertexID%3,b=gl_VertexID/3;float fb=float(b);float a=r1*6.283+fb*1.9;vec2 dir=vec2(cos(a),sin(a));
  float tall=(.22+.34*r2+.26*texture(uBrush,p*.013).a)*smoothstep(.3,.8,keep)*(.7+.5*fract(r3*7.+fb*.37));
  float wide=mix(.027+d*.0028,.0125+d*.0020,uFine);tall*=mix(1.,.40+.34*fract(r2*9.+fb*.61),uFine);Sd=v==0?-1.:v==1?1.:0.;
  float top=v==2?1.:0.;vec2 off=dir*(.12+.12*r3)*(fb-.8)+vec2(-dir.y,dir.x)*(v==0?-wide:v==1?wide:0.);
  float w=texture(uBrush,p*.012-uTime*vec2(.030,.018)).a;w=smoothstep(.35,.75,w);
  vec2 lean=vec2(.75,.40)*(w*.95-.12)+dir*.28+vec2(sin(uTime*2.6+r1*9.),cos(uTime*2.2+r2*9.))*.06;
  vec2 q=p-uHero.xz;float hd=length(q)+abs(y-uHero.y)*.8;lean+=q/(length(q)+.05)*smoothstep(1.2+uHero.w*2.4,.1,hd)*(1.2+uHero.w);
  P=vec3(p.x+off.x+lean.x*tall*top,y-.05+tall*top*(1.-.22*dot(lean,lean)*.5),p.y+off.y+lean.y*tall*top);
  vec4 t=texture(uBrush,p*.060),t2=texture(uBrush,p*.016);
  Cg=grassCol(p,t.r,t2.g);float hv=fract(r1*23.+fb*.37);Cg*=.90+.20*hv;Cg=mix(Cg,Cg*vec3(1.18,1.02,.70),step(.90,hv)*.8);Cg=mix(Cg*mix(.96,mix(.60,.50,uFine),smoothstep(30.,6.,d)),Cg*1.14+vec3(.05,.06,0.),top)+vec3(.05,.06,.01)*w*top;
  T=top;Ed=r3;gl_Position=uVP*vec4(P,1);
}`;
const FS_GRASS=G_COMMON+G_LIGHT+G_GROUND+`
in vec3 P;in vec3 Cg;in float T;in float Ed;in float Sd;out vec4 o;
void main(){vec3 n=gnrm(P.xz);float br=texture(uBrush,P.xz*.060).r*.55+texture(uBrush,P.xz*.016).r*.45;o=vec4(fog(paint(Cg*(Sd>0.?1.07:.90),n,P,1.,br,.1),P),0.);}`; // 透明度 0：草不描墨线
// 树：每张叶片都朝向镜头，法线取自树冠球面
const VS_TREE=G_COMMON+`
layout(location=0) in vec4 aP;layout(location=1) in vec4 aN;layout(location=3) in vec4 aUV;
layout(location=5) in vec4 iA;layout(location=6) in vec4 iB;uniform vec3 uRight,uUp;
out vec3 P;out vec3 N;out vec2 U;out vec4 K;out vec2 Rt;
void main(){
  float c=cos(iB.x),s=sin(iB.x);mat2 rm=mat2(c,-s,s,c);
  vec3 q=aP.xyz*iA.w;q.xz*=iB.z;q.xz=rm*q.xz;vec3 o=aN.xyz;o.xz=rm*o.xz;
  float T=aUV.z,h=aP.y*iA.w,foli=T<1.5||T>2.5?1.:0.;
  // 三层风：整树摇、枝团晃、叶片抖
  float g=smoothstep(.30,.75,texture(uBrush,iA.xz*.0045-uTime*vec2(.017,.011)).a);
  vec3 sw=vec3(.75,0,.4)*(g*.040*h+sin(uTime*1.15+iB.w*20.)*.008*h);
  float ph=dot(aN.xyz,vec3(1.7,1.1,2.3))+iB.w*11.;sw+=foli*vec3(sin(uTime*1.7+ph),.45*sin(uTime*2.1+ph*1.3),cos(uTime*1.5+ph))*(.030+.075*g)*iA.w;
  P=iA.xyz+q+sw;Rt=vec2(1,0);
  if(T<1.5){float r=T>.5?(aUV.w-.5)*1.1+atan(dot(q,uRight),2.)*.35:aUV.w*6.283;r+=sin(uTime*(2.6+aUV.w*1.7)+aP.x*5.+aP.z*4.)*(.05+.12*g);
    Rt=vec2(cos(r),sin(r));vec2 k=aUV.xy,e=vec2(k.x*Rt.x-k.y*Rt.y,k.x*Rt.y+k.y*Rt.x);P+=(uRight*e.x+uUp*e.y)*aP.w*iA.w;}
  if(foli>.5){vec3 ce=aN.xyz*iA.w;ce.xz*=iB.z;ce.xz=rm*ce.xz;N=P-(iA.xyz+ce+sw);}else N=o;
  U=aUV.xy*.5+.5;K=vec4(T,aN.w,iB.y,aUV.w);if(T>1.5&&T<2.5)U=aUV.xy;gl_Position=uVP*vec4(P,1);
}`;
const FS_TREE=G_COMMON+
`uniform sampler2D uLeaf;in vec3 P;in vec3 N;in vec2 U;in vec4 K;in vec2 Rt;
#ifndef DEPTH
uniform vec3 uRight,uUp;
`+G_LIGHT+`
out vec4 o;
#endif
void main(){
#ifdef CLIP
  if(P.y<-.05)discard;
#endif
  vec4 t=vec4(.35,.5,.5,1);if(K.x<1.5)t=texture(uLeaf,vec2(U.x*.5+(K.x>.5?.5:0.),1.-U.y));
  float a=t.a;
#ifdef DEPTH
  if(a<.45)discard;
#else
  a=clamp((a-.42)/max(fwidth(a),.03)+.5,0.,1.);if(a<.08)discard;
  vec3 n=normalize(N),v=normalize(uCam-P);vec3 c;
  if(K.x>1.5&&K.x<2.5){ // 树皮
    float b1=texture(uBrush,vec2(U.x*.32,P.y*.045)).g,b2=texture(uBrush,vec2(U.x*.16,P.y*.10)).r;
    vec3 base=mix(vec3(.44,.33,.26),vec3(.66,.52,.38),b1)*(.86+.28*b2);base=mix(base,vec3(.45,.60,.27),smoothstep(.62,.85,n.x*-.5+.5+(b2-.5)*.5)*smoothstep(3.5,.3,U.y)*.65);
    c=paint(base,n,P,K.y*.92,b2,0.);
  }else{
    // 整团树冠决定大明暗，每片叶子再各自偏一点
    vec2 tl=(t.gb-.5)*2.;tl=vec2(tl.x*Rt.x-tl.y*Rt.y,tl.x*Rt.y+tl.y*Rt.x);
    float near=smoothstep(95.,12.,length(uCam-P));
    vec3 nn=normalize(n+(uRight*tl.x+uUp*tl.y)*mix(.18,.52,near)*(K.x<1.5?1.:0.));
    float up=n.y*.5+.5,lm=t.r;
    vec3 lo,mi,hi;
    if(K.x>.5&&K.x<1.5){lo=vec3(.13,.36,.29);mi=vec3(.27,.53,.29);hi=vec3(.60,.72,.30);}
    else{lo=mix(vec3(.17,.46,.24),vec3(.34,.44,.20),K.z*.6);mi=mix(vec3(.34,.66,.22),vec3(.66,.70,.24),K.z*.6);hi=mix(vec3(.64,.83,.31),vec3(.96,.88,.36),K.z*.6);}
    if(K.z>1.5&&K.x<.5||K.z>1.5&&K.x>2.5){lo=vec3(.66,.36,.52);mi=vec3(.95,.62,.72);hi=vec3(1.,.86,.88);}
    if(K.z>1.05&&K.z<1.5&&(K.x<.5||K.x>2.5)){lo=vec3(.42,.24,.12);mi=vec3(.80,.50,.17);hi=vec3(.98,.76,.30);}
    float tone=clamp(up*.58+(lm-.45)*.75+(K.y-.8)*.55+.10,0.,1.);
    vec3 base=mix(lo,mi,smoothstep(.10,.52,tone));base=mix(base,hi,smoothstep(.55,1.0,tone));
    if(K.x>2.5)base=mix(lo,mi,.62);
    c=paint(base,nn,P,K.y*mix(.80,1.,lm),.5+(lm-.5)*.5,.10);
    // 逆光透亮与边缘柔光
    float bk=pow(max(dot(-v,uSun),0.),3.)*K.y*(K.x<1.5?1.:.3);c+=hi*uSunCol*bk*(.22+.25*lm);
    c+=hi*pow(1.-max(dot(n,v),0.),3.)*.10*K.y*max(up,0.);
  }
  o=vec4(fog(c,P),a);
#endif
}`;
// 野花与草穗：贴地生长的小图，成片出现
const VS_FLORA=G_COMMON+G_GROUND+`
uniform vec4 uHero;uniform vec3 uRight;uniform float uFN,uFS;out vec3 P;out vec2 U;out float Tp;out float Ti;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
void main(){
  int id=gl_InstanceID,N=int(uFN);vec2 c=floor(uCam.xz/uFS)+vec2(id%N-N/2,id/N-N/2);float r1=h1(c+3.1),r2=h1(c+57.3),r3=h1(c+23.9),r4=h1(c+91.);
  vec2 p=(c+vec2(r1,r2))*uFS;vec4 k=ctl(p);float d=distance(p,uCam.xz),R=uFN*uFS*.5;float y=hgt(p);
  float pa=texture(uBrush,p*.0062+.13).a,pb=texture(uBrush,p*.011+.61).a;
  float den=smoothstep(.47,.62,pa)*.62+.05+k.b*.18;
  if(k.r<.72||y<1.1||r3>den||d>R*.98||gnrm(p).y<.80){gl_Position=vec4(2,2,2,1);P=vec3(0);U=vec2(0);Tp=0.;Ti=0.;return;}
  float kind=floor(fract(pb*5.+r4*.32)*6.);if(kind>3.)kind+=2.;if(r4>.84)kind=r1<.4?4.:5.;
  int v=gl_VertexID;vec2 q=v==0?vec2(-1,0):v==1||v==3?vec2(1,0):v==2||v==5?vec2(-1,1):vec2(1,1);if(v==3)q=vec2(1,0);
  float s=(.40+.26*r2)*(kind==4.?1.45:kind==5.?1.25:kind==2.?1.2:1.)*smoothstep(R*.98,R*.72,d);
  float w=smoothstep(.35,.75,texture(uBrush,p*.012-uTime*vec2(.030,.018)).a);vec2 lean=vec2(.75,.40)*(w*.42-.05)+vec2(sin(uTime*2.1+r1*9.),cos(uTime*1.8+r2*9.))*.05;
  vec2 hv=p-uHero.xz;float hd=length(hv)+abs(y-uHero.y)*.8;lean+=hv/(length(hv)+.05)*smoothstep(1.1+uHero.w*2.,.1,hd)*1.1;
  vec3 rt=normalize(vec3(uRight.x,0,uRight.z))*(r3*13.>6.5?1.:-1.);
  P=vec3(p.x,y-.03,p.y)+rt*q.x*s*.62+vec3(lean.x,1.-.35*dot(lean,lean),lean.y)*q.y*s*1.24;U=vec2((q.x*.5*.98+.5+mod(kind,4.))*.25,(1.-q.y*.985+floor(kind/4.))*.5);Tp=q.y;Ti=r1;gl_Position=uVP*vec4(P,1);
}`;
const FS_FLORA=G_COMMON+G_LIGHT+`uniform sampler2D uFlora;in vec3 P;in vec2 U;in float Tp;in float Ti;out vec4 o;
void main(){vec4 t=texture(uFlora,U);float a=clamp((t.a-.4)/max(fwidth(t.a),.04)+.5,0.,1.);if(a<.08)discard;vec3 b=t.rgb*(.74+.32*Tp)*(.94+.12*Ti);o=vec4(fog(paint(b,normalize(vec3(uSun.x*.5,1.,uSun.z*.5)),P,mix(.72,1.,Tp),.5,.1),P),a);}`;
const VS_FULL=`out vec2 U;void main(){U=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(U*2.-1.,1.,1);}`;
const FS_SKY=G_COMMON+G_SKY+`in vec2 U;uniform mat4 uIVP;out vec4 o;
void main(){vec4 a=uIVP*vec4(U*2.-1.,1,1),b=uIVP*vec4(U*2.-1.,-1,1);vec3 d=normalize(a.xyz/a.w-b.xyz/b.w);o=vec4(sky(d,1.),1);}`;
// 水面
const VS_WATER=G_COMMON+`layout(location=0) in vec3 aP;out vec3 P;out vec4 S;void main(){P=vec3(aP.x+uCam.x,0,aP.z+uCam.z);S=uVP*vec4(P,1);gl_Position=S;}`;
const FS_WATER=G_COMMON+G_LIGHT+G_SKY+G_GROUND+`
in vec3 P;in vec4 S;uniform sampler2D uRefl;uniform float uHasRefl;uniform vec4 uFeet[4],uRip[6];out vec4 o;
void main(){
  vec3 v=uCam-P;float L=length(v);v/=L;
  float inb=step(max(abs(P.x),abs(P.z)),508.);float dep=inb>.5?-hgt(P.xz):6.;
  float w1=texture(uBrush,P.xz*vec2(.030,.045)+uTime*vec2(.006,.010)).a,w2=texture(uBrush,P.xz*vec2(.11,.16)-uTime*vec2(.013,.007)).r;
  vec2 d=vec2(w1-.5,w2-.5);
  vec2 s=S.xy/S.w*.5+.5;s.y=1.-s.y;
  vec3 r;vec3 rd=reflect(-v,normalize(vec3(d.x*.10,1,d.y*.10)));
  if(uHasRefl>.5){s=vec2(S.x/S.w*.5+.5,S.y/S.w*.5+.5);s+=vec2(d.x*.022+d.y*.010,d.y*.050+d.x*.025)*clamp(12./L+.28,0.,1.);r=texture(uRefl,clamp(s,.002,.998)).rgb;}
  else r=sky(vec3(rd.x,abs(rd.y),rd.z),1.);
  float f=mix(.30,.88,pow(1.-max(v.y,0.),2.2));
  vec3 deep=mix(vec3(.05,.38,.80),vec3(.16,.38,.74),uDusk),shal=mix(vec3(.20,.66,.80),vec3(.45,.60,.80),uDusk);
  float dd=dep+(w2-.5)*.5;
  vec3 c=mix(shal,deep,smoothstep(.1,3.4,dd));
  c*=.92+.18*w1;
  float sh=mix(.62,1.,shadowAt(P,vec3(0,1,0)));c*=sh;
  c=mix(c,r,f);
  // 岸边的白线和水面笔触
  float ln=sin(dep*7.5-uTime*1.3+w1*7.)*.5+.5;float fo=smoothstep(.9,.0,dep)*smoothstep(.62,.80,ln+(w2-.5)*.6);
  fo=max(fo,smoothstep(.20,.02,dep+(w2-.5)*.16));
  float st=smoothstep(.79,.83,texture(uBrush,P.xz*vec2(.012,.075)+vec2(uTime*.003,uTime*.007)).g)*.40*smoothstep(200.,20.,L);
  for(int i=0;i<4;i++){float fd=distance(P.xz,uFeet[i].xy),ag=uFeet[i].z;if(fd<34.){fo=max(fo,smoothstep(1.3,.1,abs(fd-6.6)+(w2-.5)*2.4)*uFeet[i].w);if(ag>=0.)for(int k=0;k<3;k++){float rr=6.5+ag*5.5-float(k)*3.2;fo=max(fo,smoothstep(.85,.1,abs(fd-rr)+(w2-.5)*1.4)*step(6.,rr)*smoothstep(3.6,.4,ag)*uFeet[i].w);}}}
  if(L<40.)for(int i=0;i<6;i++){float ag=uRip[i].z;if(ag<0.)continue;float rd2=distance(P.xz,uRip[i].xy);for(int k=0;k<2;k++){float rr=.18+ag*1.05-float(k)*.34;fo=max(fo,smoothstep(.075,.015,abs(rd2-rr)+(w2-.5)*.05)*step(.12,rr)*smoothstep(2.4,.2,ag)*uRip[i].w*.85);}}
  c=mix(c,vec3(1.,1.,1.)*mix(vec3(1),uSunCol,.5),clamp(fo*.85+st,0.,1.)*mix(.75,1.,sh));
  float a=smoothstep(-.05,.9,dep)*.35+.63;a=mix(a,1.,smoothstep(1.,3.,dep));if(dep<-.6)discard;
  o=vec4(fog(c,P),a);
}`;
// 云：启动时画进图集，之后每朵云只是一张贴片
const FS_CLOUDBAKE=`in vec2 U;uniform sampler2D uBrush;out vec4 o;
float h(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float H(vec2 p,float id,out float am){
  float m=0.,z=0.;am=0.;
  for(int i=0;i<26;i++){float k=float(i);float t=(k+.5)/26.;
    float x=(h(vec2(k,id*7.1))*2.-1.);float env=1.-x*x;float pk=.5+.5*sin(x*4.+id*2.3);
    float r=mix(.10,.27,h(vec2(id*3.3,k+9.)))*mix(.55,1.15,env);
    vec2 c=vec2(x*.66,-.42+r*.55+h(vec2(k+40.,id))*env*mix(.28,.80,pk));
    vec2 q=p-c;if(q.y<0.)q.y*=1.5;float d2=dot(q,q)/(r*r);
    float hh=1.-d2;am=max(am,hh);if(hh>0.)z=max(z,sqrt(hh)*r+(h(vec2(k,id+77.))-.5)*.10+.12);}
  return z;}
void main(){
  vec2 g=vec2(4,2)*U;vec2 cell=floor(g);float id=cell.x+cell.y*4.+1.;vec2 p=fract(g)*2.-1.;
  vec2 n1=texture(uBrush,p*.16+id*.17).ar-.5,n2=texture(uBrush,p*.42+id*.31).ra-.5,n3=texture(uBrush,p*1.1).ga-.5;
  vec2 w=p+n1*.15+n2*.055+n3*.010;float am;float e=.012;
  float z=H(w,id,am),a2;float zx=H(w+vec2(e,0),id,a2),zy=H(w+vec2(0,e),id,a2);
  // 更大尺度的坡度，让大块明暗更整
  float E=.13;float Zx=H(w+vec2(E,0),id,a2)-H(w-vec2(E,0),id,a2),Zy=H(w+vec2(0,E),id,a2)-H(w-vec2(0,E),id,a2);
  vec3 n=normalize(vec3(-clamp((zx-z)/e,-2.5,2.5),-clamp((zy-z)/e,-2.5,2.5),1.)),B=normalize(vec3(-Zx/(2.*E),-Zy/(2.*E),1.));
  vec3 L=normalize(vec3(-.55,.70,.42));
  float l=smoothstep(-.10,.80,dot(n,L)*.30+dot(B,L)*.70+(n2.x)*.08);
  l=mix(l*.75,1.,smoothstep(-.35,.45,p.y+n1.x*.4)*.42+.0*l)*mix(.55,1.,l);
  float a=smoothstep(.0,.42,am+n2.x*.26+n3.x*.07);
  a*=smoothstep(-.80,-.36,p.y+n1.x*.30)*smoothstep(1.,.86,max(abs(p.x),abs(p.y)));
  o=vec4(clamp(l,0.,1.),clamp(p.y*.5+.5,0.,1.),0.,a);
}`;
const VS_CLOUD=G_COMMON+`layout(location=0) in vec3 aP;layout(location=5) in vec4 iA;layout(location=6) in vec4 iB;uniform vec3 uRight,uUp;
out vec2 U;out vec3 P;out float A;out float Fl;
void main(){vec3 d=iA.xyz-uCam;vec3 f=normalize(vec3(d.x,d.y*.35,d.z)+1e-4);vec3 r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);
  P=iA.xyz+(r*aP.x*iA.w+u*aP.y*iA.w*iB.z);
  float fl=iB.y;U=vec2((aP.x*fl*.5+.5+mod(iB.x,4.))*.25,(aP.y*.5+.5+floor(iB.x/4.))*.5);Fl=fl;
  A=iB.w*smoothstep(iA.w*.25,iA.w*.95,length(d));gl_Position=uVP*vec4(P,1);}`;
const FS_CLOUD=G_COMMON+G_LIGHT+`uniform sampler2D uCloud;in vec2 U;in vec3 P;in float A;in float Fl;out vec4 o;
void main(){
#ifdef CLIP
  if(P.y<-.05)discard;
#endif
  vec4 t=texture(uCloud,U);float a=t.a*A;if(a<.01)discard;
  vec3 lit=mix(vec3(1.,.995,.97),vec3(1.02,.84,.80),uDusk),sh=mix(vec3(.63,.77,.90),vec3(.62,.56,.78),uDusk);
  float l=smoothstep(.05,.92,t.r);vec3 c=mix(sh,lit,l);c+=uFogSun*.10*l*(1.-l)*2.;
  c=mix(c,uFogCol*1.03,.30*(1.-t.g)*(1.-l));
  vec3 d=P-uCam;float L=length(d);c=mix(c,mix(uSkyHor,uSkyMid,.35),clamp(1.-exp(-L*.00016),0.,.75));
  o=vec4(c,a);}`;
// 特效：瀑布、上升气流、拖尾
const VS_FX=G_COMMON+`layout(location=0) in vec3 aP;layout(location=2) in vec4 aC;layout(location=3) in vec2 aUV;out vec3 P;out vec4 C;out vec2 U;
void main(){P=aP;C=aC;U=aUV;gl_Position=uVP*vec4(P,1);}`;
const FS_FX=G_COMMON+G_LIGHT+`in vec3 P;in vec4 C;in vec2 U;uniform float uKind;out vec4 o;
void main(){
#ifdef CLIP
  if(P.y<-.05)discard;
#endif
  if(uKind<.5){ // 瀑布 U.x 横向米, U.y 下落米, C.a 边缘
    float a=texture(uBrush,vec2(U.x*.055,U.y*.010-uTime*.11)).g,b=texture(uBrush,vec2(U.x*.16,U.y*.024-uTime*.23)).r;
    float m=smoothstep(.34,.62,a*.6+b*.4);vec3 c=mix(vec3(.45,.76,.92),vec3(1.),m)*mix(vec3(1),uSunCol,.35+.4*uDusk);
    float e=smoothstep(.0,.35,C.a+(a-.5)*.5);o=vec4(fog(c,P),e*C.r*(.72+.28*m));
  }else if(uKind<1.5){ // 上升气流
    float a=texture(uBrush,vec2(U.x*.055+U.y*.010,U.y*.006-uTime*.07)).r;float m=smoothstep(.56,.80,a);
    o=vec4(mix(vec3(.84,1.,.97),vec3(1.),m),(m*.20+.03)*C.a);
  }else o=vec4(C.rgb,C.a);
}`;
// 漂浮的花粉与花瓣、飞鸟
const VS_MOTE=G_COMMON+`uniform float uPx;out vec4 C;
float h(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){float i=float(gl_VertexID);vec3 B=vec3(44,20,44);vec3 p=vec3(h(i),h(i+.31),h(i+.67))*B;
  p+=uTime*vec3(1.1,.12,.7)*(.6+h(i+.5))+vec3(sin(uTime*.7+i),sin(uTime*.9+i*1.7),cos(uTime*.6+i*2.3))*.6;
  p=mod(p-uCam,B)-B*.5+uCam;gl_Position=uVP*vec4(p,1);float L=length(p-uCam);
  float s=.05+.07*h(i+.9);gl_PointSize=clamp(s*uPx/gl_Position.w,1.,22.);
  float a=smoothstep(22.,12.,L)*smoothstep(1.2,3.,L);vec3 c=h(i+.2)<.55?vec3(1.,.98,.86):h(i+.2)<.8?vec3(1.,.80,.72):vec3(.72,.95,1.);C=vec4(c,a*.85);}`;
const FS_MOTE=`in vec4 C;out vec4 o;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.18,d)*C.a;if(a<.02)discard;o=vec4(C.rgb,a);}`;
const VS_BIRD=G_COMMON+`out vec3 P;
void main(){float i=float(gl_InstanceID);float g=floor(i/9.);float k=i-g*9.;float t=uTime*(.11+.02*g)+g*2.1-k*.035;
  vec3 c=vec3(cos(t)*(120.+g*50.),58.+g*26.+sin(t*2.+k)*5.,sin(t)*(100.+g*40.)-20.);c+=vec3(sin(k*4.1),cos(k*2.7)*.6,cos(k*5.3))*(4.+k);
  vec3 f=normalize(vec3(-sin(t),.05*cos(t*2.),cos(t)));vec3 r=normalize(cross(f,vec3(0,1,0)));
  int v=gl_VertexID;float s=v<6?-1.:1.;int q=v%6;float fl=sin(uTime*(5.+.4*k)+k*2.)*.7+.15;
  vec2 a=q==0?vec2(0,.55):q==1?vec2(0,-.45):q==2?vec2(1.1,.1):q==3?vec2(1.1,.1):q==4?vec2(0,-.45):vec2(2.4,-.55);
  float bend=a.x>2.?fl*1.9-.35:a.x>.5?fl*1.0:0.;
  P=c+(r*s*a.x+f*a.y+vec3(0,bend,0))*1.35;gl_Position=uVP*vec4(P,1);}`;
const FS_BIRD=G_COMMON+G_LIGHT+`in vec3 P;out vec4 o;void main(){o=vec4(fog(mix(vec3(1.),vec3(1.05,.92,.86),uDusk),P),1);}`;
// 花瓣与水滴
const VS_PET=G_COMMON+`layout(location=5) in vec4 iA;layout(location=6) in vec4 iB;uniform vec3 uRight,uUp;out vec3 P;out vec2 U;out vec4 K;out vec3 N;
void main(){int v=gl_VertexID%6;vec2 q=v==0||v==3?vec2(-1,-1):v==1?vec2(1,-1):v==2||v==4?vec2(1,1):vec2(-1,1);U=q;
  if(iB.z>8.5){P=iA.xyz+(uRight*q.x+uUp*q.y*1.25)*iA.w;N=vec3(0,1,0);}
  else{float c=cos(iB.x),s=sin(iB.x),ct=cos(iB.y),st=sin(iB.y);vec3 a=vec3(c,0,s),b=vec3(-s*ct,st,c*ct);N=cross(b,a);P=iA.xyz+(a*q.x*.72+b*q.y+N*.28*dot(q,q)*.5)*iA.w;}
  K=vec4(iB.z,iB.w,0,0);gl_Position=uVP*vec4(P,1);}`;
const FS_PET=G_COMMON+G_LIGHT+`in vec3 P;in vec2 U;in vec4 K;in vec3 N;out vec4 o;
void main(){
  if(K.x>8.5){float r=length(U);if(r>1.)discard;o=vec4(fog(mix(vec3(.62,.86,.98),vec3(1.),smoothstep(.9,.1,length(U-vec2(-.25,.3)))),P),K.y*smoothstep(1.,.6,r));return;}
  // 花瓣形：上端有个小缺口
  float w=.92*pow(max(1.-U.y*U.y,0.),.55)*(.72+.28*U.y);float a=smoothstep(w,w-.10,abs(U.x))*smoothstep(-.02,.10,length(U-vec2(0.,1.06))-.16);if(a<.05)discard;
  int k=int(K.x+.5);vec3 c=k==0?vec3(1.,.80,.85):k==1?vec3(.98,.68,.78):k==2?vec3(1.,.90,.92):k==3?vec3(1.):k==4?vec3(1.,.62,.36):vec3(.74,.62,.96);
  c*=mix(.86,1.04,U.y*.5+.5);vec3 n=normalize(N);if(n.y<0.)n=-n;o=vec4(fog(paint(c,normalize(n+vec3(0,.8,0)),P,1.,.5,.25),P),a*K.y);}`;
// 后期
const FS_BRIGHT=`in vec2 U;uniform sampler2D uT;uniform vec2 uD;out vec4 o;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec3 s=texture(uT,U+uD*(vec2(i&1,i>>1)*2.-1.)).rgb;c+=s*smoothstep(.80,1.02,max(s.r,max(s.g,s.b))*.6+dot(s,vec3(.133)));}o=vec4(c*.25,1);}`;
const FS_BLUR=`in vec2 U;uniform sampler2D uT;uniform vec2 uD;out vec4 o;void main(){vec3 c=texture(uT,U).rgb*.227;c+=(texture(uT,U+uD*1.385).rgb+texture(uT,U-uD*1.385).rgb)*.316;c+=(texture(uT,U+uD*3.23).rgb+texture(uT,U-uD*3.23).rgb)*.0703;o=vec4(c,1);}`;
const FS_POST=`in vec2 U;uniform sampler2D uT,uB,uBrush;uniform vec2 uRes;uniform float uDusk,uSpeed;uniform sampler2D uDep;out vec4 o;float ld(vec2 u){return 3900./(6500.3-(texture(uDep,u).r*2.-1.)*6499.7);}
void main(){
  vec2 c=U-.5;vec3 k=texture(uT,U).rgb;
  // 墨线：轮廓和转折处
  vec2 px=max(1.,uRes.y/900.)/uRes;float dc=ld(U),e=abs(ld(U+vec2(px.x,0))+ld(U-vec2(px.x,0))-2.*dc)+abs(ld(U+vec2(0,px.y))+ld(U-vec2(0,px.y))-2.*dc);
  float ln=smoothstep(.012,.060,e/dc-.0016)*smoothstep(700.,120.,dc);k=mix(k,k*vec3(.34,.29,.32),ln*.80*smoothstep(.2,.8,texture(uT,U).a));
  k+=texture(uB,U).rgb*mix(.30,.42,uDusk);
  float g=dot(k,vec3(.3,.59,.11));k=mix(vec3(g),k,1.10);
  k=mix(k,k*k*(3.-2.*k),.22);
  k*=1.-dot(c,c)*.30;
  k*=.985+.03*texture(uBrush,U*uRes/900.).g;
  o=vec4(k,1);}`;
