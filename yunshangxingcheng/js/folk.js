// 城里的居民：兜帽、黑脸、发光黄眼的 Q 版小人，与主角同一套骨架和动作
// LOOK 每一行是一种人。pose 是待机动作，act 见 POSES
const FC={W:[.90,.86,.78],W2:[.78,.71,.62],DK:[.24,.21,.25],BLU:[.27,.40,.66],NAVY:[.24,.32,.56],BRN:[.56,.37,.24],DBR:[.40,.26,.18],LEA:[.62,.42,.27],GO:[.94,.75,.38],RED:[.76,.27,.21],GRN:[.40,.50,.28],STR:[.90,.74,.42],PNK:[1.,.66,.74],SIL:[.74,.78,.84],TEAL:[.36,.52,.56],ORG:[.94,.50,.24],IRN:[.30,.30,.35],YE:[1.,.80,.16]};
function buildFolk(o){const m=new Mesh();m.solid=false;const F=FC,B=(a,b=0,w=null)=>{m.bone=a;m.bone2=b;m.w=w},S2=[1,-1];
  const HC=o.hood||F.W,TC=o.top||F.W,CY=.93;
  // ---------- 兜帽：圆润、后脑带一点垂尖 ----------
  B(2);const n=9,rim=crv([[0,.100],[.075,.108],[.150,.070],[.196,-.010],[.180,-.110],[.112,-.170],[0,-.188]],n),sil=crv([[0,.305],[.130,.268],[.234,.160],[.283,.010],[.262,-.130],[.170,-.222],[0,-.250]],n);
  const loop=P=>[...P,...P.slice(1,-1).reverse().map(p=>[-p[0],p[1]])],RI=loop(rim),SI=loop(sil),N=RI.length,rings=[];
  for(let k=0;k<=4;k++){const s=k/4*Math.PI/2;rings.push(RI.map((r,i)=>{const q=SI[i],a=Math.sin(s);return[mix(r[0],q[0],a),CY+mix(r[1],q[1],a),-.02+(.225-.04*sst(.05,-.2,r[1])+.02)*Math.pow(Math.cos(s),.86)]}))}
  for(let k=1;k<=4;k++){const s=k/4*Math.PI/2;rings.push(SI.map(q=>{const c=Math.pow(Math.max(0,Math.cos(s)),.8);return[q[0]*c,CY+mix(o.tail?-.02:.03,q[1],c),-.02-.262*Math.sin(s)]}))}
  const g=(k,i)=>rings[clamp(k,0,rings.length-1)][((i%N)+N)%N];m.set(HC,7);const id=rings.map((r,k)=>r.map((p,i)=>{let s=cross(sub(g(k,i+1),g(k,i-1)),sub(g(k+1,i),g(k-1,i)));s=len(s)>1e-9?norm(s):[0,0,-1];if(dot(s,sub(p,[0,CY,-.02]))<0)s=mulS(s,-1);return m.v(p,s,p[0]*2,p[1]*2)}));
  for(let k=0;k<rings.length-1;k++)for(let i=0;i<N;i++){const j=(i+1)%N;m.tri(id[k][i],id[k][j],id[k+1][j]);m.tri(id[k][i],id[k+1][j],id[k+1][i])}
  // 帽檐一圈厚边
  m.set(o.hem||mix3(HC,[1,.97,.9],.35),7);m.tube([...rings[0],rings[0][0]].map(p=>[p[0]*1.02,CY+(p[1]-CY)*1.02,p[2]+.002]),.017,5);
  m.set([.085,.062,.066],12);{const L=RI.map(r=>[r[0]*.97,CY+r[1]*.97,.178]),c=m.v([0,CY-.03,.188],[0,0,1]),q=L.map(p=>m.v(p,norm([p[0]*2,(p[1]-CY)*2,.8])));for(let i=0;i<N;i++)m.tri(c,q[i],q[(i+1)%N])}
  if(o.tail){m.set(HC,7);m.tube(crv([[0,CY+.10,-.22],[0,CY+.03,-.34],[0,CY-.10,-.40]],5),t=>.115*(1-t*.86),8)}
  // 眼睛（会眨）
  B(12);m.set(o.glass?[.86,.97,1.]:F.YE,3);for(const s of S2){const x=s*.082,y=CY-.030,c=m.v([x,y,.208],[0,0,1]),k=[];for(let i=0;i<14;i++){const a=i/14*TAU;k.push(m.v([x+Math.cos(a)*.027,y+Math.sin(a)*.050,.199],[0,0,1]))}for(let i=0;i<14;i++)m.tri(c,k[i],k[(i+1)%14])}B(2);
  const flower=(p,s,c)=>{for(let i=0;i<5;i++){const a=TAU*i/5;m.set(c,7);m.ball(p[0]+Math.cos(a)*s,p[1]+Math.sin(a)*s,p[2],s*.72,s*.72,s*.36,6,4)}m.set([1,.84,.36],2);m.ball(p[0],p[1],p[2]+s*.25,s*.45,s*.45,s*.4,6,4)};
  const goggles=(y,z,t)=>{m.push(M4.t(0,y,z),M4.rx(t));m.set(F.DBR,7);m.push(M4.t(0,0,-.225));m.lathe([[.262,-.022],[.270,0],[.262,.022]],18,{sz:.90});m.pop();for(const s of S2){m.push(M4.t(s*.088,0,.03),M4.rx(Math.PI/2));m.set(F.LEA,8);m.lathe([[.078,-.03],[.084,.02],[.068,.034],[.062,.018]],14);m.set([.50,.66,.80],2);m.lathe([[.064,.016],[0,.028]],12);m.pop()}m.pop()};
  // ---------- 帽子 ----------
  const hat=o.hat,hc=o.hc;
  if(hat=='cone'){m.set(hc,7);m.push(M4.t(0,CY+.10,-.045),M4.rx(-.30));m.lathe([[.292,-.02],[.298,.03],[.26,.10],[.17,.23],[.09,.31]],16,{crease:.1});m.pop();m.tube(crv([[0,CY+.36,-.15],[.03,CY+.37,-.27],[.09,CY+.27,-.37],[.13,CY+.14,-.38]],6),t=>.10*(1-t*.72),8);if(o.pom){m.set(F.W,7);m.ball(.135,CY+.115,-.38,.052)}}
  if(hat=='wizard'){m.set(hc,7);m.push(M4.t(0,CY+.17,-.03),M4.rx(-.14));m.lathe([[.50,-.055],[.51,-.035],[.36,.03],[.262,.06],[.20,.24],[.11,.42]],20,{crease:.2});m.set(F.GO,8);m.lathe([[.264,.05],[.274,.06],[.255,.115],[.246,.12]],18);m.lathe([[.506,-.058],[.522,-.046],[.506,-.030]],20);m.pop();m.set(hc,7);m.tube(crv([[0,CY+.57,-.09],[.03,CY+.70,-.14],[.10,CY+.74,-.17],[.17,CY+.70,-.17]],6),t=>.115*(1-t*.85),8)}
  if(hat=='straw'){m.set(F.STR,7);m.push(M4.t(0,CY+.155,-.035),M4.rx(-.10));m.lathe([[.47,-.05],[.475,-.03],[.30,.03],[.235,.05],[.215,.15],[.12,.20],[0,.21]],20,{crease:.3});m.set(o.band||F.LEA,7);m.lathe([[.238,.04],[.246,.05],[.232,.09],[.226,.095]],18);m.pop()}
  if(hat=='beret'){m.set(hc,7);m.push(M4.t(.03,CY+.215,-.05),M4.rx(-.16),M4.rz(.14));m.lathe([[.235,-.045],[.250,-.02],[.335,.03],[.325,.085],[.20,.13],[0,.145]],18,{crease:0});m.ball(0,.155,0,.022,.035,.022,6,4);m.pop()}
  if(hat=='cap'){m.set(hc,7);m.push(M4.t(0,CY+.115,-.045),M4.rx(-.24));m.lathe([[.297,-.03],[.302,.02],[.27,.11],[.17,.19],[0,.215]],16,{crease:0});m.pop();for(const s of S2)m.ball(s*.262,CY-.02,-.05,.05,.105,.075,8,6);goggles(CY+.190,.232,-.42)}
  if(hat=='helm'){m.set(F.SIL,8);m.push(M4.t(0,CY+.115,-.035),M4.rx(-.10));m.lathe([[.325,-.055],[.33,-.035],[.295,.01],[.275,.11],[.18,.20],[0,.232]],18,{crease:.2});m.set(F.GO,8);m.lathe([[.330,-.055],[.340,-.045],[.332,-.030]],18);m.pop();m.set(F.BLU,7);m.tube(crv([[0,CY+.33,.06],[0,CY+.47,-.04],[0,CY+.44,-.22],[0,CY+.26,-.33]],8),t=>.028+.050*Math.sin(Math.PI*Math.min(1,t*.85+.12)),7)}
  if(hat=='crown')for(let i=0;i<8;i++){const a=Math.PI*(.02+.96*i/7);flower([Math.cos(a)*.225,CY+.085+Math.sin(a)*.165,.205-Math.abs(Math.cos(a))*.075],.036+.007*(i%2),i%2?F.PNK:[1,.86,.88])}
  if(hat=='band'){m.set(F.TEAL,7);m.push(M4.t(0,CY+.115,-.02),M4.rx(-.20));m.lathe([[.298,-.028],[.306,0],[.292,.030]],18);m.pop();for(const[c,q,l]of[[F.W,0,.34],[F.ORG,.07,.24]]){m.set(c,7);m.push(M4.t(-.16,CY+.19,.10),M4.rz(.85+q*2),M4.ry(.5));m.lathe([[.01,0],[.052,l*.4],[.045,l*.75],[0,l]],7,{sz:.25});m.pop()}m.set(F.GO,8);m.ball(-.165,CY+.165,.15,.030)}
  if(o.hatFlower)for(const[x,y,z]of[[-.20,CY+.20,.15],[-.27,CY+.17,.07],[-.13,CY+.19,.20]])flower([x,y,z],.040,[1,.97,.86]);
  if(o.goggles)goggles(CY+.205,.190,-.50);
  if(o.glass){m.set(F.LEA,8);for(const s of S2){m.push(M4.t(s*.085,CY-.028,.222),M4.rx(Math.PI/2));ringSolid(m,.068,.009);m.pop()}m.limb([-.02,CY-.02,.226],[.02,CY-.02,.226],.008,.008,5)}
  // ---------- 身体 ----------
  B(1);m.set(TC,7);m.lathe([[.196,.36],[.186,.45],[.170,.55],[.130,.64],[.07,.67]],16,{sz:.86});
  for(const s of S2){B(0,s>0?7:9,p=>sst(.42,.20,p[1])*.45*sst(-.02,.10,p[0]*s));m.set(o.skirt||TC,7);const a0=s>0?-Math.PI/2:Math.PI/2,yl=o.robe?.075:.225,rl=o.robe?.27:.236;m.lathe([[rl,yl],[rl-.008,yl+.03],[.196,.385]],10,{sz:.90,a0,a1:a0+Math.PI});m.set(o.robe?F.GO:F.W2,7);m.lathe([[rl+.002,yl-.004],[rl+.006,yl+.008],[rl-.002,yl+.024]],10,{sz:.90,a0,a1:a0+Math.PI})}
  B(1);if(o.belt!==0){m.set(F.DBR,7);m.lathe([[.194,.385],[.202,.39],[.200,.42],[.190,.425]],16,{sz:.88});m.set(F.GO,8);m.box(0,.382,.178,.055,.046,.016,.005)}
  if(o.scarf){m.set(o.scarf,7);m.push(M4.t(0,.645,.004),M4.rx(.08));m.lathe([[.15,-.045],[.205,-.028],[.222,.004],[.200,.035],[.13,.05]],18,{sz:.95});m.pop();m.limb([.09,.63,.17],[.115,.47,.20],.036,.044,7)}
  if(o.cape){m.set(o.cape,7);m.lathe([[.375,.10],[.345,.26],[.255,.50],[.165,.66]],16,{sz:.92,a0:Math.PI*.86,a1:Math.PI*2.14});m.lathe([[.355,.105],[.33,.26],[.24,.50],[.16,.64]].reverse(),16,{sz:.90,a0:Math.PI*.86,a1:Math.PI*2.14});m.set(o.capeHem||F.GO,7);m.lathe([[.372,.095],[.382,.105],[.366,.135]],16,{sz:.92,a0:Math.PI*.86,a1:Math.PI*2.14})}
  if(o.shawl){m.set(o.shawl,7);m.lathe([[.285,.40],[.245,.52],[.165,.655]],16,{sz:.92,crease:0});m.limb([-.10,.55,.17],[-.17,.36,.19],.06,.045,7)}
  if(o.apron){m.set(o.apron,7);for(const z of[.004,0])m.poly([[-.105,.58,.160+z],[.105,.58,.160+z],[.155,.24,.222+z],[-.155,.24,.222+z]]);for(const s of S2)m.tube([[s*.10,.575,.158],[s*.115,.65,.10],[s*.09,.66,-.05]],.012,4)}
  if(o.armor){m.set(F.SIL,8);m.lathe([[.206,.43],[.200,.52],[.165,.62]],14,{sz:.92});m.set(F.GO,8);m.ball(0,.52,.188,.038,.050,.016,8,6);B(3);m.set(F.SIL,8);m.ball(.155,.615,0,.085,.065,.085,9,6);B(5);m.ball(-.155,.615,0,.085,.065,.085,9,6);B(1)}
  if(o.gem){m.set(F.GO,8);m.ball(0,.555,.165,.046,.056,.022,9,6);m.set([.46,.88,.98],3);m.ball(0,.555,.182,.028,.036,.014,8,5)}
  if(o.bow){m.set(o.bow,7);for(const s of S2)m.ball(s*.038,.60,.165,.036,.026,.018,7,5);m.ball(0,.60,.175,.016)}
  if(o.pack){m.set(F.LEA,7);const k=o.pack;m.push(M4.t(0,.35,-.255*(.9+k*.1)));m.box(0,0,0,.27*k,.27*k,.17*k,.05);m.set(F.BRN,7);m.box(0,.15*k,-.01,.285*k,.135*k,.185*k,.045);m.set(F.GO,8);m.box(0,.125*k,-.10*k,.04,.05,.02,.005);m.set(F.DBR,7);if(k>1.3){m.push(M4.t(0,.31*k,0),M4.rz(Math.PI/2));m.limb([0,-.17*k,0],[0,.17*k,0],.06*k,.06*k,9);m.pop()}m.pop();for(const s of S2)m.tube([[s*.10,.62,-.12],[s*.125,.655,.0],[s*.125,.57,.14],[s*.15,.44,.13],[s*.15,.40,-.10]],.014,4)}
  const lantern=(x,y,z,k=1)=>{m.push(M4.t(x,y,z),M4.s(k));m.set(F.DBR,8);m.lathe([[.05,0],[.055,.02],[.045,.03]],8);m.lathe([[.06,.125],[.045,.15],[.012,.175],[0,.18]],8);m.set([1,.80,.42],3);m.lathe([[.038,.03],[.046,.075],[.038,.125]],8);m.pop()};
  if(o.lamps){B(1);lantern(.26,.40,-.17,1.1);lantern(-.27,.52,-.15,1.1)}
  // 手脚：深色手套、深色裤子和鞋
  for(const s of S2){const u=s>0?3:5,S=[s*.150,.605,0],E=[s*.205,.485,.005],Hn=[s*.222,.395,.020];B(u,u+1,p=>sst(.55,.45,p[1])*.9);m.set(o.sleeve||TC,7);m.limb([s*.128,.618,0],E,.066,.070,9);B(u+1);m.limb(E,mix3(E,Hn,.55),.070,.074,9);m.set(F.W2,7);m.limb(mix3(E,Hn,.40),mix3(E,Hn,.56),.077,.077,10,false);m.set(F.DK,7);m.ball(Hn[0],Hn[1],Hn[2],.058,.060,.062,10,7)}
  for(const s of S2){const u=s>0?7:9,x=s*.078,k=s*.082;B(u,u+1,p=>sst(.22,.16,p[1])*.9);m.set(F.DK,7);m.limb([x,.31,0],[k,.185,.005],.074,.070,8);B(u+1);m.limb([k,.185,.005],[k,.08,0],.070,.074,8);m.set([.33,.24,.22],7);m.ball(k,.052,.034,.076,.052,.112,12,7)}
  // ---------- 手里的东西 ----------  右手 6 在 -x，左手 4 在 +x
  const R=[-.222,.395,.02],L=[.222,.395,.02],p=o.hold;
  if(p=='staff'){B(6);m.set(F.DBR,9);m.limb([R[0],-.30,.06],[R[0],1.12,.06],.018,.020,7);m.set(F.GO,8);m.push(M4.t(R[0],1.28,.06),M4.rx(Math.PI/2));ringSolid(m,.115,.020);m.pop();for(let i=0;i<4;i++){m.push(M4.t(R[0],1.28,.06),M4.rz(i*Math.PI/2+.78));m.box(0,.12,0,.04,.09,.03);m.pop()}m.set([.45,.86,1],3);m.push(M4.t(R[0],1.28,.06));m.lathe([[0,-.08],[.055,0],[0,.08]],6,{flat:1});m.pop()}
  if(p=='spear'){B(6);m.set(F.DBR,9);m.limb([R[0],-.30,.06],[R[0],1.22,.06],.017,.017,6);m.set(F.SIL,8);m.push(M4.t(R[0],1.22,.06));m.lathe([[.02,0],[.075,.09],[0,.32]],4,{sz:.4});m.pop();m.set(F.GO,8);m.ball(R[0],1.22,.06,.032)}
  if(p=='hammer'){B(6);m.set(F.LEA,9);m.limb([R[0],.38,-.02],[R[0],.40,.34],.016,.018,6);m.set(F.IRN,8);m.box(R[0],.32,.36,.11,.20,.12,.02)}
  if(p=='bouquet'||p=='pumpkin'||p=='rabbit'||p=='plane'){B(1);m.push(M4.t(0,p=='pumpkin'?.40:.42,p=='rabbit'?.27:.29),M4.s(p=='bouquet'?1.35:p=='pumpkin'?1.25:1.05));
    if(p=='bouquet'){m.set([.38,.60,.30],7);m.lathe([[.02,-.12],[.05,0],[.11,.08],[0,.09]],8);for(let i=0;i<7;i++){const a=i*2.4,r=.075*Math.sqrt(i/7);flower([Math.cos(a)*r,.12+(i%3)*.02,.03+Math.sin(a)*r],.030,i%2?F.PNK:[1,.90,.84])}}
    if(p=='pumpkin'){for(let i=0;i<7;i++){const a=TAU*i/7;m.set([1,.60,.22],3);m.ball(Math.cos(a)*.05,.04,.04+Math.sin(a)*.05,.050,.070,.050,7,6)}m.set(F.GRN,7);m.limb([0,.10,.04],[.01,.15,.04],.014,.010,5)}
    if(p=='rabbit'){m.set([.97,.95,.93],7);m.ball(0,.02,.05,.115,.125,.10,12,8);m.ball(0,.19,.07,.088,.080,.080,12,8);for(const s of S2){m.push(M4.t(s*.04,.24,.05),M4.rz(-s*.28));m.set([.97,.95,.93],7);m.lathe([[.02,0],[.032,.08],[.022,.15],[0,.18]],7,{sz:.5});m.set(F.PNK,7);m.ball(0,.09,.010,.016,.055,.010,5,4);m.pop();m.set([.16,.12,.14],2);m.ball(s*.036,.195,.143,.011,.014,.007,6,4);m.set([.97,.95,.93],7);m.ball(s*.07,-.09,.09,.035,.03,.05,7,5)}m.set([.95,.56,.60],2);m.ball(0,.175,.152,.010,.007,.007,5,4)}
    if(p=='plane'){m.set(F.STR,9);m.limb([0,.06,-.12],[0,.06,.18],.022,.038,8);for(const y of[.045,.145])m.box(0,y,.06,.50,.014,.085,.004);for(const s of S2)m.box(s*.18,.05,.06,.014,.10,.014);m.box(0,.06,-.12,.17,.012,.05);m.box(0,.06,-.12,.012,.075,.05);m.set(F.LEA,9);m.box(0,-.01,.20,.018,.15,.014)}m.pop()}
  if(p=='book'){B(1);for(const s of S2){m.push(M4.t(s*.077,.50,.30),M4.rz(s*.22),M4.rx(.62));m.set(F.BRN,7);m.box(0,-.012,0,.155,.014,.20);m.set([.98,.95,.86],2);m.box(0,.002,0,.140,.016,.185);m.pop()}}
  if(p=='flute'){B(2);m.push(M4.t(.02,.755,.245),M4.ry(.18),M4.rz(-.08));m.set(F.GO,9);m.limb([-.10,0,0],[.36,0,0],.015,.015,7);m.set(F.LEA,9);m.limb([.34,0,0],[.37,0,0],.019,.019,7);m.pop()}
  if(p=='pinwheel'){B(4);m.set(F.LEA,9);m.limb([L[0],.30,.03],[L[0],.72,.03],.010,.010,5);for(let i=0;i<5;i++){m.push(M4.t(L[0],.74,.05),M4.rz(TAU*i/5));m.set(i%2?F.ORG:[.98,.60,.44],7);for(const z of[0,.003])m.poly([[0,0,z],[.055,.05,.03+z],[.02,.15,z],[-.025,.10,z]]);m.pop()}m.set(F.GO,8);m.ball(L[0],.74,.07,.020)}
  if(p=='scroll'){for(const[b,q]of[[6,R],[4,L]]){B(b);m.push(M4.t(q[0],q[1]-.02,.07),M4.rx(.5),M4.rz(-q[0]*1.6));m.set([.95,.88,.70],7);m.limb([0,-.10,0],[0,.20,0],.036,.036,8,false);m.set(F.LEA,7);m.limb([0,.03,0],[0,.06,0],.039,.039,8,false);m.pop()}}
  if(p=='can'){B(6);m.push(M4.t(-.21,.26,.10),M4.rx(.9),M4.s(1.25));m.set(F.SIL,8);m.lathe([[.085,0],[.092,.02],[.078,.15],[0,.15]],12);m.limb([0,.04,.07],[0,.17,.20],.018,.014,6);m.ball(0,.18,.215,.034,.020,.034,7,5);m.tube(crv([[0,.15,-.05],[0,.24,0],[0,.15,.06]],6),.010,5);m.pop()}
  if(p=='rod'){B(6);m.set(F.LEA,9);m.tube(crv([[R[0],.05,-.02],[R[0]+.01,.75,.22],[R[0]+.03,1.20,.66],[R[0]+.04,1.22,.96]],10),t=>.019*(1-t*.6),6);m.set([.92,.92,.95],2);m.limb([R[0]+.04,1.22,.96],[R[0]+.04,.62,.96],.0035,.0035,4);m.set(F.RED,2);m.ball(R[0]+.04,.60,.96,.026)}
  if(p=='kite'){B(4);const Q=[.42,2.15,-.25];m.set([.96,.94,.9],2);m.limb([L[0],L[1]-.06,.04],Q,.004,.004,4);m.push(M4.t(...Q),M4.rz(-.45),M4.rx(.5));for(const z of[0,.004])for(const[c,a,b]of[[F.ORG,[0,.40,0],[-.26,.10,.03]],[[1,.66,.34],[.26,.10,.03],[0,.40,0]],[[1,.66,.34],[-.26,.10,.03],[0,-.26,0]],[F.ORG,[0,-.26,0],[.26,.10,.03]]]){m.set(c,7);m.poly([[0,.10,.05+z],[a[0],a[1],a[2]+z],[b[0],b[1],b[2]+z]])}m.set(F.RED,7);m.tube(crv([[0,-.26,0],[.08,-.42,.03],[-.03,-.56,0],[.07,-.72,.03]],9),.012,4);m.pop()}
  // ---------- 摆在地上的东西（骨骼 23：跟着站位，不跟身体动） ----------
  B(23);const w=o.prop;
  if(w=='books'){for(let i=0;i<3;i++){m.push(M4.t(0,i*.085,-.02),M4.ry(i*.3-.2));m.set([F.NAVY,F.LEA,F.TEAL][i],7);m.box(0,0,0,.42,.08,.32,.012);m.set([.96,.92,.82],2);m.box(.012,.012,.01,.41,.056,.31);m.pop()}}
  if(w=='easel'){m.push(M4.t(.62,0,.34),M4.ry(-2.3));m.set(F.LEA,9);for(const s of S2)m.limb([s*.26,0,.10],[s*.05,1.18,-.04],.020,.018,5);m.limb([0,0,-.36],[0,1.10,-.06],.020,.016,5);m.box(0,.42,.06,.58,.035,.09);m.set([.98,.96,.90],2);m.box(0,.46,.045,.52,.52,.03);m.set([.62,.82,.94],2);m.box(0,.70,.064,.48,.26,.006);m.set([.50,.70,.36],2);m.box(0,.48,.064,.48,.23,.007);m.set([.70,.76,.86],2);m.poly([[-.18,.71,.072],[.05,.71,.072],[-.06,.88,.072]]);m.pop()}
  if(w=='anvil'){m.push(M4.t(-.10,0,.62));m.set([.42,.40,.42],13);m.box(0,0,0,.46,.30,.40,.04);m.set(F.IRN,8);m.box(0,.30,0,.62,.16,.30,.03);m.set([1,.62,.22],3);m.box(-.08,.46,0,.26,.03,.07);m.pop();m.push(M4.t(.75,0,.25));m.set([.46,.40,.38],13);m.lathe([[.34,0],[.36,.5],[.26,.56],[.24,.46],[0,.46]],10);m.set([1,.56,.20],3);m.lathe([[.24,.48],[0,.52]],10);m.pop()}
  if(w=='bucket'){m.push(M4.t(.42,0,.15));m.set(F.LEA,9);m.lathe([[.13,0],[.17,.24],[.145,.24],[.13,.18]],12);m.set(F.IRN,8);m.lathe([[.150,.10],[.158,.105],[.160,.13],[.152,.135]],12);m.set([.60,.84,.96],2);m.lathe([[.14,.19],[0,.195]],10);m.set(F.SIL,8);m.ball(.03,.22,0,.09,.03,.035,8,5);m.pop()}
  if(w=='wheel'){m.push(M4.t(0,0,.52));m.set(F.LEA,9);m.box(0,0,0,.26,.62,.22,.03);m.push(M4.t(0,.70,-.02),M4.rx(Math.PI/2));m.set(F.BRN,9);ringSolid(m,.30,.030);for(let i=0;i<8;i++){m.push(M4.ry(TAU*i/8));m.limb([0,0,0],[.40,0,0],.017,.020,5);m.pop()}m.set(F.GO,8);m.ball(0,0,0,.06);m.pop();m.pop();lantern(.42,.55,.42,1.6);m.set(F.LEA,9);m.limb([.42,0,.42],[.42,.55,.42],.025,.02,6)}
  if(w=='banner'){m.push(M4.t(.55,0,-.05));m.set(F.DBR,9);m.limb([0,0,0],[0,2.05,0],.024,.022,7);m.limb([-.34,1.88,0],[.34,1.88,0],.020,.020,6);m.set(F.GO,8);m.ball(0,2.10,0,.05,.075,.05);for(const s of S2)m.ball(s*.36,1.88,0,.034);m.set([.44,.32,.54],7);for(const z of[.012,.016])m.poly([[-.28,1.86,z],[.28,1.86,z],[.28,1.02,z],[0,1.18,z],[-.28,1.02,z]]);m.set(F.GO,7);for(const s of S2){m.push(M4.t(0,1.50,.03),M4.rz(s*.78));m.box(0,-.17,0,.035,.36,.01);m.box(0,-.10,0,.13,.03,.012);m.pop()}m.pop()}
  if(w=='flowers'){m.push(M4.t(-.05,0,.68));for(let i=0;i<7;i++){const a=i*2.4,r=.18*Math.sqrt(i/7),h=.22+(i%3)*.07;m.set([.40,.62,.28],7);m.limb([Math.cos(a)*r*.5,0,Math.sin(a)*r*.5],[Math.cos(a)*r,h,Math.sin(a)*r],.010,.010,4);m.ball(Math.cos(a)*r*1.3,.06,Math.sin(a)*r*1.3,.08,.05,.06,6,4);flower([Math.cos(a)*r,h+.02,Math.sin(a)*r+.02],.042,i%2?F.PNK:[1,.88,.60])}m.pop()}
  if(w=='trunk'){m.push(M4.t(.48,0,-.05));m.set(F.LEA,7);m.box(0,0,0,.34,.36,.24,.04);m.set(F.BRN,7);m.box(0,.36,0,.35,.08,.25,.03);m.set(F.GO,8);m.box(0,.27,.125,.05,.07,.02);m.pop()}
  return m}
const LOOK=(F=>[
  // 小孩 0-9
  {n:'小旅者',kid:1,hat:'cone',hc:F.BLU,pom:1,scarf:F.BLU,pack:1,act:'wave'},
  {n:'小居民',kid:1,hat:'crown',tail:1,pack:.8,hold:'bouquet',act:'hold'},
  {n:'顽皮孩子',kid:1,hat:'cap',hc:F.BRN,scarf:F.RED,hold:'pinwheel',act:'raiseL'},
  {n:'学徒',kid:1,hat:'beret',hc:F.BLU,glass:1,shawl:F.BLU,hold:'book',prop:'books',act:'read'},
  {n:'小画家',kid:1,hat:'beret',hc:[.62,.28,.22],top:[.76,.70,.68],pack:1,prop:'easel',act:'paint'},
  {n:'小发明家',kid:1,hat:'cap',hc:F.W,pack:1,hold:'plane',act:'hold'},
  {n:'小乐手',kid:1,hat:'band',tail:1,shawl:F.TEAL,hold:'flute',act:'flute'},
  {n:'爱动物的孩子',kid:1,tail:1,pack:1.1,hold:'rabbit',act:'hold'},
  {n:'放风筝的孩子',kid:1,hat:'straw',shawl:F.BLU,hold:'kite',act:'raiseL'},
  {n:'好朋友',kid:1,tail:1,hold:'pumpkin',prop:'trunk',act:'sit'},
  // 大人 10-20
  {n:'圣殿长老',hat:'wizard',hc:F.W,top:[.52,.40,.32],robe:1,skirt:[.52,.40,.32],cape:F.W,gem:1,hold:'staff',act:'staff',s:1.10},
  {n:'城镇守卫',hat:'helm',armor:1,scarf:F.BLU,cape:F.NAVY,hold:'spear',act:'staff',s:1.06},
  {n:'铁匠',hat:'cap',hc:F.LEA,apron:F.BRN,hold:'hammer',prop:'anvil',act:'hammer',s:1.08},
  {n:'旅行商人',hood:F.GRN,hem:F.W,tail:1,cape:F.GRN,capeHem:[.56,.62,.36],pack:1.55,lamps:1,bow:F.DBR},
  {n:'机关研究员',hood:F.NAVY,hem:F.NAVY,goggles:1,cape:F.NAVY,capeHem:F.BLU,pack:.9,hold:'scroll',act:'scroll'},
  {n:'居民',hat:'crown',robe:1},
  {n:'居民',hat:'cone',hc:F.NAVY,scarf:F.NAVY},
  {n:'园丁',hat:'straw',band:F.GRN,hatFlower:1,apron:F.GRN,pack:.8,hold:'can',prop:'flowers',act:'water'},
  {n:'渔夫',hat:'straw',shawl:F.NAVY,hold:'rod',prop:'bucket',act:'staff'},
  {n:'巨兽驾驶员',hat:'cap',hc:F.W,scarf:F.ORG,prop:'wheel',act:'steer'},
  {n:'冒险者公会',hood:F.RED,hem:[.84,.38,.28],cape:F.RED,capeHem:[.60,.18,.16],bow:F.BLU,prop:'banner',act:'talk'}])(FC);
// 待机动作：直接改骨架姿势
const POSES={wave:(P,t)=>{P.aLz=2.35+Math.sin(t*6)*.22;P.aLx=-.1;P.eL=-.25},hold:(P,t)=>{P.aLx=-.62;P.aRx=-.62;P.aLz=-.12;P.aRz=-.12;P.eL=P.eR=-.95+Math.sin(t*2)*.04},raiseL:(P,t)=>{P.aLx=-1.5+Math.sin(t*2.4)*.10;P.aLz=.42;P.eL=-.35},
  read:(P,t)=>{P.y=.10;P.lL=P.lR=-1.42;P.kL=P.kR=1.15;P.aLx=P.aRx=-.66;P.aLz=P.aRz=-.10;P.eL=P.eR=-.9;P.hp=.26+Math.sin(t*.6)*.05},paint:(P,t)=>{P.aLx=-1.15+Math.sin(t*3)*.12;P.aLz=.35+Math.sin(t*1.9)*.18;P.eL=-.6;P.hy=.45},
  flute:(P,t)=>{P.aLx=P.aRx=-1.12;P.aLz=-.05;P.aRz=-.18;P.eL=P.eR=-1.25;P.sr=Math.sin(t*2.2)*.08;P.hr=Math.sin(t*2.2)*.10},sit:(P,t)=>{P.y=-.185;P.lL=P.lR=-1.45;P.kL=P.kR=.25;P.aLx=P.aRx=-.70;P.aLz=P.aRz=-.12;P.eL=P.eR=-.8;P.hr=Math.sin(t*1.3)*.06},
  staff:P=>{P.aRx=-.38;P.aRz=.34;P.eR=-.02+.0;P.aRx=0;P.aRz=.10;P.eR=0},hammer:(P,t)=>{const u=(t*.8)%1,k=u<.55?u/.55:Math.max(0,1-(u-.55)/.12);P.aRx=-.55-1.35*k;P.eR=-.55;P.aLx=-.5;P.eL=-.8;P.sp=.16-.08*k},
  scroll:(P,t)=>{P.aRx=-.7;P.eR=-.9;P.aLx=-.55;P.eL=-.8;P.hp=.14+Math.sin(t*.7)*.08},water:(P,t)=>{P.aRx=-.72+Math.sin(t*1.4)*.07;P.eR=-.35;P.aRz=.05;P.sp=.12},steer:(P,t)=>{P.aLx=P.aRx=-1.12;P.aLz=.12+Math.sin(t*.8)*.12;P.aRz=.12-Math.sin(t*.8)*.12;P.eL=P.eR=-.35},talk:(P,t)=>{P.aLx=-.6-.3*Math.sin(t*2.1);P.eL=-1.0;P.aLz=.3}};
const Folk=(()=>{const L=[];let M=[];const R=rng(77),PZ=PLAZA[1];
  // 巡走路线：大街、广场、环街、城墙下
  const RT=[[[-4,132],[-4.6,70],[-14,50],[-20,28],[-14,8],[-3,-6],[-10,48],[-3,70]],[[4.4,72],[4,132],[6.4,130],[6,72],[17,48],[20,22],[13,6]],[[1.5,150],[1.5,226],[-1.5,226],[-1.5,150]],[[24,PZ-8],[10,PZ-26],[-10,PZ-26],[-24,PZ-6],[-20,PZ+16],[0,PZ+27],[20,PZ+15]],[[2,136],[1,66],[17,44],[23,24],[0,4],[-22,24],[-15,46],[-1,66]]];
  for(const r of[120,156,192])for(const o of[0,Math.PI]){const q=[];for(let i=0;i<=9;i++){const a=o+Math.PI*.30+i*.13,x=Math.cos(a)*r,z=CT.z+Math.sin(a)*r;if(Math.hypot(x,z-CT.hz)>93)q.push([x,z])}if(q.length>3)RT.push([...q,...q.slice(1,-1).reverse()])}
  const gy=(x,z)=>Math.max(H(x,z),0);
  function add(k,p,yaw,o={}){const h=new Hero();h.phase=R()*6;h.t=R()*60;const l=LOOK[k];L.push({k,p:[...p],yaw,h,s:(l.kid?.80:l.s||1.0)*(.96+R()*.08),sp:0,act:l.act,...o})}
  function init(){M=LOOK.map(o=>buildFolk(o).build());const y=CT.y,KID=[0,1,2,5,6,8,7],GROW=[15,16,13,14,15,16,18,20];
    City.list.forEach((q,i)=>add([13,15,16,13,16,15][i%6],q.p,q.yaw,{act:i%2?'talk':null}));
    // 会走动的人：孩子跑，大人走
    for(let i=0;i<44;i++){const r=RT[[0,1,4,3,0,1,4,3,2,5,6,7,8,9,10][i%15]%RT.length],j=R()*r.length|0,kid=i%3==1,k=kid?KID[i%7]:GROW[i%8];add(k,[r[j][0]+R()*2-1,0,r[j][1]+R()*2-1],0,{r,j:(j+1)%r.length,v:kid?1.7+R()*1.2:1.0+R()*.5,off:[R()*3-1.5,R()*3-1.5],w:0})}
    // 有固定位置的角色
    const at=(k,x,z,yaw,o)=>add(k,[x,y,z],yaw,o);
    at(3,-24.5,38,1.9);at(4,-11,14,2.9);at(6,8.6,46,.4);at(0,6.8,48,-2.5);at(1,10.8,47.6,-1.9);at(7,12.4,44.6,-1.2);at(5,13,14,-.8);at(8,-9,2,.6);at(9,20.0,39,-.3,{});at(9,21.0,39.4,-.9,{act:'sit'});at(2,-3,55,.5);
    at(12,-30,44,1.7);at(17,-30,21,1.4);at(17,29,14,-1.0);at(14,30,38,-1.9);at(18,-9.6,33,1.88);at(19,-8.5,151,.3);
    at(20,36.4,24.5,-Math.PI/2);at(10,33.8,29,-Math.PI/2);at(16,32.6,30.4,-2.6,{chat:1});at(15,-6,40,1.57,{chat:1});at(16,-4.8,40,-1.57,{chat:1});at(13,17,1,.2,{chat:1});at(14,18.2,1.2,-1.6,{chat:1});
    for(const s of[-1,1]){at(11,s*6.4,GATE+6,0);at(11,s*10.4,STAIR[0]+2.6,0);add(11,[s*5.8,CT.hy,-52.4],0);add(11,[s*5.4,CT.hy,-83.4],0);for(const z of[-98.6,-113.4,-128.2])add(11,[s*7.0,CT.hy+.05,z],-s*Math.PI/2)}
    add(10,[3.6,CT.hy+.64,-134.9],-.2);add(14,[-6.4,CT.hy+.05,-126],.7,{chat:1});add(15,[-5.4,CT.hy+.05,-125.2],-2.4,{chat:1});
    for(const n of L)if(n.r)n.p[1]=gy(n.p[0],n.p[2])}
  function update(dt){const c=S.mode=='play'?pl.p:cam.p;for(let i=0;i<L.length;i++){const n=L[i],dx=c[0]-n.p[0],dz=c[2]-n.p[2],d=n.d=Math.hypot(dx,dz);if(d>150)continue;
      const lvl=S.mode=='play'&&Math.abs(pl.p[1]-n.p[1])<1.5;let v=0,to=n.yaw;const y0=n.yaw;
      if(n.r&&!(lvl&&d<2.0)){if(n.w>0)n.w-=dt;else{const q=n.r[n.j],tx=q[0]+n.off[0],tz=q[1]+n.off[1],ex=tx-n.p[0],ez=tz-n.p[2],l=Math.hypot(ex,ez);if(l<.5){n.j=(n.j+1)%n.r.length;if(R()<.35)n.w=1+R()*4}else{v=n.v;to=Math.atan2(ex,ez);n.p[0]+=ex/l*v*dt;n.p[2]+=ez/l*v*dt;const fx=n.p[0]-PLAZA[0],fz=n.p[2]-PZ,fd=Math.hypot(fx,fz);if(fd<8.3){n.p[0]=PLAZA[0]+fx/fd*8.3;n.p[2]=PZ+fz/fd*8.3}n.p[1]=gy(n.p[0],n.p[2])}}}
      else if(d<3.2&&lvl&&!n.chat&&!LOOK[n.k].prop&&n.act!='sit'){if(n.base===undefined)n.base=n.yaw;to=Math.atan2(dx,dz)}else if(n.base!==undefined&&!n.r)to=n.base;
      n.yaw=lerpAng(n.yaw,to,1-Math.exp(-dt*6));n.sp=mix(n.sp,v,1-Math.exp(-dt*8));if(lvl&&d>.01&&d<.74){const k=.74-d,e=dx*pl.v[2]-dz*pl.v[0]>0?.9:-.9;pl.p[0]+=(dx-dz*e)/d*k;pl.p[2]+=(dz+dx*e)/d*k}
      n.acc=(n.acc||0)+dt;const sk=d<26?1:d<60?2:5;if((S.frame+i)%sk==0){const h=n.h,P=h.pose;h.animate(n.acc,{ground:true,speed:n.sp/n.s,vy:0,bank:0,turn:(n.yaw-y0)/dt*.5});const a=n.act&&POSES[n.act],walk=n.sp>.3;if(a&&!(walk&&(n.act=='wave'||n.act=='sit')))a(P,h.t);if(n.chat&&!walk){P.aLx=-.5-.35*Math.sin(h.t*2.3);P.eL=-1.0}n.acc=0;const root=M4.chain(M4.t(...n.p),M4.ry(n.yaw),M4.s(n.s));h.solve(root);h.bones.set(root,23*16)}}}
  function draw(prog,P,o,max){for(const n of L)if(n.d<max&&n.h.W&&sphIn(P,n.p[0],n.p[1]+.9,n.p[2],2.2))skin(prog,n.h.bones,M[n.k],o)}
  return{init,update,draw,L}})();
