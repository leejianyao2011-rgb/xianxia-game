'use strict';
// ===== 存档 =====
const SAVE='krj_save',RUNK='krj_run2';
const meta=Object.assign({cleared:0,dao:0,tal:{},kills:{},seen:{},st:{},ach:{},best:0},store.get(SAVE,{}));meta.set=Object.assign({s:1,m:1,q:1,sens:1},meta.set||{});
const saveMeta=()=>store.set(SAVE,meta);
const tal=(b,k)=>meta.cleared?(meta.tal[b+k]||0):0;
const Game=(()=>{
let mode='menu',run=null,T=0,hit=0,slow=1,slowT=0,eSlow=1,eSlowT=0,shake=0,over=null,cine=null,node=null,waveI=0,waves=[],pend=[],LQ=[],clearT=0;
const E=[],PR=[],FX=[],PT=[],GH=[],trail=[];
const inp={mx:0,my:0,atk:false,dash:0,q:[0,0,0,0,0]};
const cam={yaw:0,pitch:.22,d:6,dd:6,t:[0,1.5,0],idle:9,up:0};
const MD={},rigOf=k=>{const d=MD[k]||(MD[k]=Mdl[k]());return d.biped?{mesh:d.mesh}:new Rig(d.bones,d.mesh)};
let HA=null;const hero=()=>HA||(HA=new HeroAnim());
const P={p:[0,0,0],v:[0,0],yaw:0,st:'idle',t:0,combo:0,ct:0,hp:100,sh:0,inv:0,dodge:1,dcd:0,buf:0,cd:[0,0,0,0,0],cloth:[0,0,0],hitN:0,boost:0,streak:0,stT:0,flash:0,rig:null,spin:0,run:0,lean:0,dead:0};
let ST={};
const R=Math.random,rr=(a,b)=>a+(b-a)*R(),W=()=>World.w;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]),fwd=y=>[S(y),0,C(y)];
const UIx=()=>window.UI;
// ===== 属性 =====
const has=k=>run?run.tr[k]||0:0,sv=k=>run.stat[k]||0,stageN=()=>run.act*6+(W().nodes[run.cur].row||0);
// 收益递减只用在会失控的三项上，溢出的部分折成伤害，买了不会白买
const soft=(x,a,k)=>x<=a?x:a+(x-a)*k;
function calc(){const hp0=ST.max||0,as=1+.05*tal('剑','aspd')+sv('aspd')/100+.03*(P.rush||0),asE=1+soft(as-1,1.3,.30),ar=1+sv('area')/100,arE=1+soft(ar-1,.9,.25),pj=sv('proj'),crit=.06+.03*tal('剑','crit')+sv('crit')/100;
 ST={atk:14*(1+.04*tal('剑','atk')+sv('atk')/100),max:Math.max(40,Math.round((120+10*tal('身','hp')+sv('hp'))*(1+run.hpk))),crit,cdm:1.6+sv('cdm')/100+(has('g_crit')?0:Math.max(0,crit-1)*.8),aspd:asE,asR:as,nm:as/asE,area:arE,sk:(1+sv('sk')/100+(has('g_auto')?.3:0))*(ar/arE),proj:pj,haste:sv('haste'),cdr:100/(100+sv('haste')),dn:1+has('d_step'),dcd:1.0*(1-.08*tal('身','dodge')),slay:1,greed:1+.2*has('d_rich'),dr:100/(100+sv('def'))};if(P.hp>ST.max)P.hp=ST.max}
// 按游戏内时间延后执行，暂停时不会偷跑
const later=(t,f)=>LQ.push({t,f});
// ===== 粒子 =====
// 粒子用对象池，满了自动稀疏，不在战斗里反复申请内存
const PF=[];let ptQ=1;
function pt(p,v,life,size,c,o={}){const n=PT.length;if(n>=PTM||ptQ<1&&R()>ptQ)return;const q=PF.pop()||{p:[0,0,0],v:[0,0,0],c:null};q.p[0]=p[0];q.p[1]=p[1];q.p[2]=p[2];q.v[0]=v[0];q.v[1]=v[1];q.v[2]=v[2];q.l=q.L=life;q.s=size;q.c=c;q.g=o.g||0;q.dr=o.dr??2;q.k=o.k||0;q.st=o.st||0;q.a=o.a??1;q.gr=o.gr||0;PT.push(q)}
const PTM=900;
function burst(p,n,c,sp,size,o={}){n=Math.ceil(n*ptQ);for(let i=0;i<n;i++){const a=R()*6.28,u=R()*2-1,q=Math.sqrt(1-u*u),s=sp*rr(.35,1);pt(p,[C(a)*q*s,(o.up?Math.abs(u):u)*s*(o.uy||1),S(a)*q*s],rr(.6,1.2)*(o.life||.5),size*rr(.6,1.3),c,o)}}
const dust=(p,n=8,s=3,c=[.5,.47,.4])=>{for(let i=0;i<n;i++){const a=R()*6.28;pt([p[0],p[1]+.35,p[2]],[C(a)*s*rr(.4,1),rr(.3,1.2),S(a)*s*rr(.4,1)],rr(.5,1),rr(.4,.9),c,{k:3,a:.30,gr:1.2,dr:3})}};
const debris=(p,n,c)=>burst(p,n,c,6,.11,{k:2,g:12,dr:.6,life:1,up:1});
// ===== 特效 =====
const sc=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
const fx=(T,draw,o={})=>{const f={t:0,T,draw,...o};FX.push(f);return f};
function decal(x,z,y,r,yaw,col,a,k){const c=C(yaw),s=S(yaw),q=(u,v)=>[x+(u*c+v*s)*r,y,z+(-u*s+v*c)*r];G.quad(q(-1,-1),q(1,-1),q(1,1),q(-1,1),col,a,k)}
const tele={
 circle:(x,z,r,T,col=EL.bad,cb)=>fx(T,f=>decal(x,z,W().height(x,z)+.17,r,0,col,.95,[2,f.t/T]),{end:cb,tele:1,x,z,r}),
 line:(x,z,yaw,L,w,T,col=EL.bad,cb)=>fx(T,f=>{const c=C(yaw)*w/2,s=S(yaw)*w/2,y=W().height(x,z)+.17,ex=x+S(yaw)*L,ez=z+C(yaw)*L;G.quad([x-c,y,z+s],[x+c,y,z-s],[ex+c,y,ez-s],[ex-c,y,ez+s],col,.8,[3,f.t/T*2-1])},{end:cb,tele:1}),
 fan:(x,z,yaw,r,h,T,col=EL.bad,cb)=>fx(T,f=>decal(x,z,W().height(x,z)+.17,r,yaw,col,.9,[4,f.t/T,h]),{end:cb,tele:1}),
};
function ring(x,z,r0,r1,T,col,a=1,w=.6){const y=W().height(x,z)+.22;if(r1>r0)G.push(x,z,r1*1.05,.62);if(FX.length>110||G.load>600&&R()<.55)return;return fx(T,f=>{const k=f.t/T,r=lerp(r0,r1,1-(1-k)**2);decal(x,z,y,r,0,col,a*(1-k),[5,w])})}
function crescent(p,yaw,a0,a1,r0,r1,h,tilt,col,T=.2){const c=p.slice();fx(T,f=>{const k=f.t/T,n=16,e0=lerp(a0,a1,Math.max(0,k*1.25-.25)),fa=(1-k)**1.4,A=u=>fa*Math.sin(Math.min(1,u*1.06)*PI*.52)**1.6*smooth(1.0,.9,u)*.85,q=(t,r)=>{const a=yaw+lerp(e0,a1,t);return[c[0]+S(a)*r,c[1]+h+tilt*(t-.5)*r,c[2]+C(a)*r]},K=[10];for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,m0=lerp(r1-.12,r0,S(u*PI)**.7),m1=lerp(r1-.12,r0,S(v*PI)**.7),P=q(u,m0),Q=q(v,m1),V2=q(v,r1),U=q(u,r1),au=A(u),av=A(v);G.vert(P,col,au,-1,-1,K);G.vert(Q,col,av,1,-1,K);G.vert(V2,col,av,1,1,K);G.vert(P,col,au,-1,-1,K);G.vert(V2,col,av,1,1,K);G.vert(U,col,au,-1,1,K)}})}
function lightning(x,z,col=EL.bolt,big=1){const y=W().height(x,z),pts=[];let px=x+rr(-3,3),pz=z+rr(-3,3);for(let i=0;i<=9;i++){const t=i/9;pts.push([lerp(px,x,t)+(i<9?rr(-.7,.7):0),y+17*(1-t),lerp(pz,z,t)+(i<9?rr(-.7,.7):0)])}fx(.26,f=>{if((f.t*50|0)%3===1)return;const a=1-f.t/.26,rt=G.cam.r,w=.38*big*(a*.7+.3);for(let i=0;i<9;i++){const p=pts[i],q=pts[i+1];G.quad(V.add(p,V.mul(rt,-w)),V.add(p,V.mul(rt,w)),V.add(q,V.mul(rt,w)),V.add(q,V.mul(rt,-w)),sc(col,1.6),a,[8])}});
 fx(.26,()=>{},{});ring(x,z,.3,2.6*big,.35,col);G.tint(x,z,1.5*big,[.012,.010,.012],.8);burst([x,y+.3,z],12,sc(col,1.5),8,.09,{up:1,st:.03,g:10});flashLight([x,y+1.5,z],col,9);Sfx.play('bolt')}
let fl=[];const flashLight=(p,c,k)=>{fl.push({p,c,k,l:.3});if(fl.length>4)fl.shift()};
const addShake=k=>{shake=Math.min(1.2,shake+k*(shake>.5?.35:1))};
const boneAll=m=>m;
const MS={},ms=k=>MS[k]||(MS[k]=G.mesh(Bd[k]()));
// ===== 伤害 =====
function near(x,z,r,f){for(const e of E)if(!e.dead&&e.st!=='rise'&&Math.hypot(e.p[0]-x,e.p[2]-z)<r+e.r)f(e)}
function area(x,z,r,mul,o={}){let n=0;near(x,z,r,e=>{if(o.arc){const a=Math.abs(wrapA(Math.atan2(e.p[0]-x,e.p[2]-z)-o.arc[0]));if(a>o.arc[1]&&Math.hypot(e.p[0]-x,e.p[2]-z)>e.r+.7)return}n++;strike(e,mul,o,x,z)});return n}
// o.nm 普攻  o.fly 飞剑  o.px 触发出来的伤害（不再触发别的，防止无限连锁）
let pxT=0,healB=0,elT=0;
const EC=['fire','ice','bolt'];
function strike(e,mul,o={},x=P.p[0],z=P.p[2]){if(e.dead||e.inv>0)return;
 let d=ST.atk*mul*rr(.93,1.07)*(P.boost>0?1.2:1)*(o.nm?ST.nm:ST.sk),c=ST.crit,cr=0;if(o.fly&&has('s_mass'))d*=1+.07*ST.proj;
 if(has('c_exec')&&e.hp<e.max*.3){c=1+Math.max(0,c-1);d*=1.5}
 if(R()<c){cr=1;d*=ST.cdm;if(has('g_crit')&&R()<c-1){cr=2;d*=1+(ST.cdm-1)*.6}}
 if(e.broken>0)d*=1.5;if(o.el&&o.el===e.def.el)d*=1.25;if(has('e_frost')&&(e.s.chill>0||e.s.frz>0))d*=1.3;
 let el=o.el;if(!el&&has('g_elem')&&(o.nm||o.fly))el=EC[elT++%3];
 hurtE(e,d,cr,el,0,x,z);if(el&&!e.dead)element(e,el,o.pw||1);
 if(!o.px)proc(e,o,cr);if(e.dead)return;
 const k=(o.kb??4)*(e.def.elite?.12:1)*(e.def.big?.5:1),a=Math.atan2(e.p[0]-x,e.p[2]-z);e.kv[0]+=S(a)*k;e.kv[1]+=C(a)*k;if(o.stun)e.stun=Math.max(e.stun,o.stun*(e.def.boss?0:e.def.elite?.5:1));
 if(!e.def.elite&&(o.kb??4)>=4&&e.st!=='act'&&e.st!=='rise'){e.stag=.22;if(e.st==='wind'&&(o.heavy||R()<.35))cancel(e)}}
// 词条联动都在这里触发
function proc(e,o,cr){const X=e.p[0],Z=e.p[2];
 if(cr){if(has('c_heal'))healS(ST.max*.012);
  if(has('c_burst')&&T-(P.cbT||0)>.10){P.cbT=T;const r=2.6*ST.area;ring(X,Z,.3,r,.28,[1.5,1.1,.4],.8);near(X,Z,r,q=>{if(q!==e||q.def.elite)strike(q,.55,{px:1,kb:1},X,Z)})}
  if(has('c_sword')&&R()<.25)fly(1,.7,{px:1})}
 if(o.nm){if(has('t_cd'))for(let i=0;i<5;i++)if(P.cd[i]>0)P.cd[i]=Math.max(.01,P.cd[i]-.15);if(has('t_rush')){P.rushT=3;if(P.rush<20){P.rush++;calc()}}}
 if(o.fly&&has('s_split')&&!o.sp)fly(2,.45,{px:1,sp:1,at:[X,e.p[1]+1.2,Z],not:e});
 if(has('e_bolt')&&R()<.10&&T-(P.ebT||0)>.12){P.ebT=T;lightning(X,Z,EL.bolt,.8);strike(e,1.1,{el:'bolt',px:1,kb:1})}}
// 吸血有每秒上限，靠它能续航，但不会站着不死
function healS(h){const k=Math.min(h,healB);if(k<=0)return;healB-=k;P.hp=Math.min(ST.max,P.hp+k)}
function hurtE(e,d,cr,el,soft,x=P.p[0],z=P.p[2]){if(e.def.boss||e.def.king){e.bs=(e.bs||0)*Math.exp(e.bT-T||0);e.bT=T;if(e.bs>BAL.cap[e.def.boss?1:0]*e.max)d*=BAL.over;e.bs+=d}d=Math.round(d);if(d<1)d=1;e.hp-=d;e.flash=Math.max(e.flash,soft?.35:cr?1:.8);run.dmg+=d;P.streak++;P.stT=2.6;run.chain=Math.max(run.chain,P.streak);if(e.def.boss)e.poise+=d;
 // 同一个敌人短时间内的伤害合成一个数字
 e.dn=(e.dn||0)+d;e.dc=Math.max(e.dc||0,cr|0);if(el)e.de=el;if(!(e.dt2>0))e.dt2=.09;
 if(T-(e.hfT||0)>.05){e.hfT=T;const hp=hitPt(e),c=EL[el||'none'];burst(hp,cr?9:5,sc(c,1.4),cr?9:6,.085,{st:.035,g:8});if(R()<.6)pt(hp,[0,0,0],.12,cr?1.3:.8,c,{a:.8});debris(hp,2,[.24,.16,.1])}
 if(e.hp<=0)kill(e)}
function hitPt(e){const hp=[e.p[0]+rr(-.3,.3)*e.r,e.p[1]+Math.min(4,e.h*.62)+rr(-.2,.3),e.p[2]];if(e.def.boss){const a=Math.atan2(P.p[0]-e.p[0],P.p[2]-e.p[2]);hp[0]=e.p[0]+S(a)*3.3+rr(-.8,.8);hp[2]=e.p[2]+C(a)*3.3+rr(-.8,.8);hp[1]=e.p[1]+rr(1.3,2.8)}return hp}
const fmt=n=>n>=1e8?(n/1e8).toFixed(1)+'亿':n>=1e4?(n/1e4).toFixed(n>=1e5?0:1)+'万':''+Math.round(n);
function flushN(e){if(!e.dn)return;UIx().num(hitPt(e),fmt(e.dn),e.dc===2?'cr c2':e.dc?'cr':e.de||'');e.dn=e.dc=0;e.de=null}
function element(e,el,pw){const s=e.s,bk=has('e_react')?1.8:1;const re=(n,c,m,r)=>{if(T-(e.reT||0)<.35)return;e.reT=T;r*=has('e_react')?1.35:1;r*=ST.area;meta.st.react=(meta.st.react||0)+1;UIx().word(e.p,e.h,n,c);const x=e.p[0],z=e.p[2];ring(x,z,.4,r,.45,sc(c,1.5));burst([x,e.p[1]+1,z],18,sc(c,1.6),10,.13,{g:4,st:.03});flashLight([x,e.p[1]+2,z],c,12);addShake(.2);Sfx.play('boom');later(.06,()=>near(x,z,r,q=>hurtE(q,ST.atk*ST.sk*m*bk*rr(.95,1.05),false,el)))};
 if(el==='fire'){if(s.chill>0||s.frz>0){s.chill=s.frz=0;re('融爆',[1,.7,.5],2.4,4.2);return}if(s.bolt>0){s.bolt=0;re('雷火',[1,.5,.9],2,5)}s.burn=4*pw;if(!(s.bt>0))s.bt=0}
 if(el==='ice'){if(s.burn>0){s.burn=0;re('融爆',[1,.7,.5],2.4,4.2);return}s.chill=3.5}
 if(el==='bolt'){if(s.chill>0||s.frz>0){s.chill=s.frz=0;e.stun=Math.max(e.stun,e.def.boss?0:.8);re('碎冰',[.6,.9,1.2],2.6,3.4);return}if(s.burn>0){s.burn=0;re('雷火',[1,.5,.9],2,5);return}s.bolt=3}
 if(el==='wood'&&s.burn>0){s.burn=5;re('燎原',[1,.75,.3],1.3,5)}}
function kill(e){if(e.dead)return;e.dead=1;e.dt=0;flushN(e);cancel(e);Sfx.play(e.def.elite?'boom':'die');const k=e.k;meta.kills[k]=(meta.kills[k]||0)+1;meta.st.kills=(meta.st.kills||0)+1;run.kills++;if(k==='stump')meta.st.stump=(meta.st.stump||0)+1;if(e.def.elite&&!e.def.boss){meta.st.elite=(meta.st.elite||0)+1;slowmo(.35,.45);addShake(.5)}
 if(!meta.seen[k]){meta.seen[k]=1;meta.st.codex=Object.keys(meta.seen).length;UIx().toast('图鉴解锁：'+e.def.n)}
 burst([e.p[0],e.p[1]+e.h*.5,e.p[2]],e.def.elite?50:14,[.6,1.6,.5],e.def.elite?9:5,.12,{g:-1.5,life:1.1});
 const n=e.def.loot*(e.def.big?2.4:1)*rr(.85,1.15)*ST.greed*(1+BAL.loot*(e.lvl-1))*(1+BAL.early*Math.max(0,1-(e.lvl-1)/7))*(node&&node.type==='nest'?1.25:1);const ng=PR.length>60?1:Math.min(e.def.elite?10:3,Math.ceil(n/4));for(let i=0;i<ng;i++)gem([e.p[0],e.p[1]+1,e.p[2]],n/ng);
 if(has('s_kill')&&T-(P.skT||0)>.15){P.skT=T;fly(2,.7,{px:1,at:[e.p[0],e.p[1]+1.4,e.p[2]]})}
 if(has('e_burn')&&e.s.burn>0){const x=e.p[0],z=e.p[2],R2=3.6*ST.area;later(.08,()=>{ring(x,z,.4,R2,.35,[1.4,.5,.1]);burst([x,e.p[1]+.8,z],12,[1.4,.6,.15],8,.16,{up:1});near(x,z,R2,q=>strike(q,.9,{el:'fire',px:1,kb:3},x,z))})}
 if(e.def.boss)bossDown(e)}
function gem(p,v){const a=R()*6.28,s=rr(2,5);PR.push({gem:v,p:p.slice(),v:[C(a)*s,rr(4,7),S(a)*s],life:14,t:0})}
function stones(n){run.stF=(run.stF||0)+n;n=Math.floor(run.stF);run.stF-=n;run.stones+=n;if(n>0)meta.st.stones=(meta.st.stones||0)+n;UIx().hud()}
function hurt(d,from){if(P.dead||cine||mode!=='play')return false;if(P.st==='dodge'&&P.t<.26){if(!P.pd){P.pd=1;meta.st.pdodge=(meta.st.pdodge||0)+1;eSlowT=1.1;eSlow=.22;P.boost=2;UIx().word(P.p,2.4,'闪影',[.6,.95,1]);Sfx.play('pdodge');P.cd=P.cd.map(c=>c>0?Math.max(.01,c-1):0)}return false}if(P.inv>0)return false;
 d=d*rr(.92,1.08)*ST.dr;if(P.sh>0){const a=Math.min(P.sh,d);P.sh-=a;d-=a;burst([P.p[0],P.p[1]+1.2,P.p[2]],8,EL.gold,5,.1);if(d<1){P.inv=.25;Sfx.play('hit');UIx().hud();return true}}
 P.hp-=d;P.inv=.6;P.flash=1;P.streak=0;addShake(.45);Sfx.play('hurt');UIx().hurt();if(navigator.vibrate)try{navigator.vibrate(30)}catch(e){}if(P.st!=='skill'&&d>10){P.st='hurt';P.t=0}if(from){const a=Math.atan2(P.p[0]-from[0],P.p[2]-from[2]);P.v=[S(a)*7,C(a)*7]}
 if(P.hp<=0){if(tal('身','undying')&&!run.revived){run.revived=1;P.hp=ST.max*.4;P.inv=2.5;UIx().toast('不灭：死而复生');ring(P.p[0],P.p[2],.5,9,.8,sc(EL.gold,2));near(P.p[0],P.p[2],8,e=>{e.stun=1.5});Sfx.play('up')}else{P.hp=0;P.dead=1;P.st='dead';P.t=0;slowmo(.2,1.6);setTimeout((r=>()=>run===r&&finish(false))(run),2400)}}UIx().hud();return true}
const slowmo=(k,t)=>{slow=k;slowT=t};
const inCircle=(x,z,r)=>Math.hypot(P.p[0]-x,P.p[2]-z)<r+.3;
// ===== 敌人 =====
const bigD={};
function spawn(k,x,z,lvl=1,o={}){const base=FOES[k],d=o.king?KINGS[k]:o.big?bigD[k]||(bigD[k]={...base,s:base.s*1.38,r:base.r*1.35,sp:base.sp*1.08,big:1}):base,r=rigOf(k),hpB=d.boss?BAL.boss*(1+.08*run.karma):o.king?BAL.king[Math.min(1,run.act)]:d.hp*BAL.hp0*BAL.hp**(lvl-1)*(o.big?2.6:1)*(d.elite?.85:1),e={k,def:d,lvl,p:[x,W().height(x,z),z],yaw:Math.atan2(P.p[0]-x,P.p[2]-z),hp:0,max:Math.round(hpB),dm:BAL.dm0*(1+BAL.dm*(lvl-1))*(o.big?1.25:1)*(d.boss?.62:1),r:d.r,h:MD[k].h*d.s,st:'rise',t:0,cd:rr(.5,1.6),rig:r,flash:0,s:{burn:0,chill:0,frz:0,bolt:0,bt:0},stun:0,stag:0,kv:[0,0],ph:R()*9,inv:0,side:R()<.5?1:-1,poise:0,broken:0,an:0,...o};e.hp=e.max;if(MD[k].snake){e.chain=[];for(let i=0;i<MD[k].N;i++)e.chain.push([x-S(e.yaw)*i*.6,e.p[1],z-C(e.yaw)*i*.6]);e.rear=1}if(d.boss){const n=e.an=new BossAnim(r.mesh,d.s);n.land=(q,f)=>{const pt0=[f.w[0],e.p[1],f.w[2]];dust(pt0,10,4);G.push(f.w[0],f.w[2],3.4,.8);addShake(clamp(.34-dist(P.p,pt0)*.012,.05,.3));Sfx.play('thud')};n.burst=(a,b,k2=1)=>{const c=C(e.yaw),q=S(e.yaw),X=e.p[0]+(c*a+q*b)*d.s,Z=e.p[2]+(-q*a+c*b)*d.s;dust([X,e.p[1],Z],k2<1?6:22,k2<1?4:8);debris([X,e.p[1],Z],k2<1?8:30,[.22,.17,.11]);G.push(X,Z,3.6*k2,.9);if(k2===1){addShake(.55);Sfx.play('slam');ring(X,Z,.5,5,.5,[.5,1.5,.6])}else addShake(.12)};n.rise(e,0,P,W())}
 E.push(e);dust(e.p,d.elite?18:8,d.elite?6:3);debris(e.p,d.elite?16:6,[.2,.15,.1]);return e}
function cancel(e){if(e.fx){e.fx.forEach(f=>{f.kill=1});e.fx=null}if(e.st==='wind'){e.st='rec';e.t=0;e.rt=.5;e.a=null}}
const eshot=(p,v,r,d,o={})=>PR.push({p:p.slice(),v,r,d,own:'e',life:o.life||4,c:o.c||[1.4,.5,.9],s:o.s||.45,g:o.g||0,t:0});
function lob(e,x,z,r,T,d,col,mesh,cb){const a=[e.p[0],e.p[1]+e.h*.8,e.p[2]],y=W().height(x,z);tele.circle(x,z,r,T,EL.bad,()=>{if(inCircle(x,z,r))hurt(d,[x,0,z]);ring(x,z,.4,r*1.1,.4,col);dust([x,y,z],12,5);debris([x,y,z],10,[.25,.2,.12]);burst([x,y+.4,z],16,sc(col,1.4),7,.12,{up:1,g:8});addShake(.25);Sfx.play('boom');cb&&cb()});fx(T,f=>{const t=f.t/T,p=[lerp(a[0],x,t),lerp(a[1],y,t)+S(t*PI)*5.5,lerp(a[2],z,t)];if(mesh)f.rig={mesh:ms(mesh),bones:boneAll(M.trs(...p,f.t*6,f.t*4,0,1)),rim:.4};else G.spr(...p,.7,sc(col,1.5),1);pt(p,[0,0,0],.4,.25,col,{a:.5})})}
const ATK={
 stump:[{w:.62,d:.42,r:1.0,begin(e){const dd=Math.min(5.4,Math.max(1.5,dist(e.p,P.p)));e.to=[e.p[0]+S(e.yaw)*dd,0,e.p[2]+C(e.yaw)*dd];World.move(e.to,e.r);e.from=e.p.slice();e.fx=[tele.circle(e.to[0],e.to[2],1.9,1.04)]},act(e,k){e.p[0]=lerp(e.from[0],e.to[0],k);e.p[2]=lerp(e.from[2],e.to[2],k);e.air=S(k*PI)*1.9},end(e){e.air=0;dust(e.p,9,4);addShake(.12);Sfx.play('hit');if(inCircle(e.p[0],e.p[2],1.9))hurt(e.def.atk*e.dm,e.p)}}],
 flower:[{w:.75,d:.5,r:1.6,begin(e){const x=e.p[0],z=e.p[2];e.fx=[tele.line(x,z,e.yaw,13,.5,.75,[1,.35,.7])]},act(e,k){const n=k*3|0;if(n!==e.n&&n<3){e.n=n;const a=e.yaw+(n-1)*.2;eshot([e.p[0]+S(e.yaw)*1.2,e.p[1]+1.15,e.p[2]+C(e.yaw)*1.2],[S(a)*12,0,C(a)*12],.45,e.def.atk*e.dm);e.kick=1;Sfx.play('shoot');burst([e.p[0]+S(e.yaw)*1.3,e.p[1]+1.2,e.p[2]+C(e.yaw)*1.3],6,[1.4,.6,1],4,.12)}},end(e){e.n=-1}},
  {w:.6,d:.3,r:1.8,begin(e){},act(e,k){if(k>.3&&!e.n2){e.n2=1;e.kick=1;Sfx.play('shoot');lob(e,P.p[0]+P.v[0]*.4,P.p[2]+P.v[1]*.4,2.3,1.15,e.def.atk*1.2*e.dm,[1,.45,.75])}},end(e){e.n2=0}}],
 deer:[{w:.75,d:.55,r:1.25,begin(e){e.from=e.p.slice();e.to=[e.p[0]+S(e.yaw)*11,0,e.p[2]+C(e.yaw)*11];World.move(e.to,e.r);const L=dist(e.from,e.to);e.fx=[tele.line(e.p[0],e.p[2],e.yaw,L,1.9,.75)];e.hitP=0},act(e,k){e.p[0]=lerp(e.from[0],e.to[0],k);e.p[2]=lerp(e.from[2],e.to[2],k);if(R()<.6)dust(e.p,1,1.5);if(!e.hitP&&dist(e.p,P.p)<1.5)e.hitP=hurt(e.def.atk*e.dm,e.p)},end(){}}],
 snake:[{w:.7,d:.4,r:1.1,rg:9,begin(e){const L=8.5;e.from=e.p.slice();e.to=[e.p[0]+S(e.yaw)*L,0,e.p[2]+C(e.yaw)*L];World.move(e.to,e.r);e.fx=[tele.line(e.p[0],e.p[2],e.yaw,L+1.2,2.3,.7)];e.hitP=0},act(e,k){const q=1-(1-k)**2;e.p[0]=lerp(e.from[0],e.to[0],q);e.p[2]=lerp(e.from[2],e.to[2],q);e.rear=.25;if(!e.hitP&&dist(e.p,P.p)<1.8)e.hitP=hurt(e.def.atk*1.1*e.dm,e.p)},end(e){}},
  {w:.95,d:.5,r:1.3,begin(e){e.fx=[tele.fan(e.p[0],e.p[2],e.yaw,9.5,.55,.95,[.6,1,.2])];e.rear=1.7},act(e,k){const a=e.yaw+rr(-.5,.5);for(let i=0;i<3;i++)pt([e.p[0]+S(e.yaw),e.p[1]+2.4,e.p[2]+C(e.yaw)],[S(a)*16,-2.5,C(a)*16],.6,.5,EL.poison,{gr:1.5,a:.6});if(!e.n&&k>.15){e.n=1;Sfx.play('fire');const q=Math.abs(wrapA(Math.atan2(P.p[0]-e.p[0],P.p[2]-e.p[2])-e.yaw));if(q<.6&&dist(e.p,P.p)<9.8)hurt(e.def.atk*e.dm,e.p);for(let i=0;i<3;i++){const b=e.yaw+(i-1)*.36,r=rr(4,8);pool(e.p[0]+S(b)*r,e.p[2]+C(b)*r,1.9,5,e.def.atk*.4*e.dm)}}},end(e){e.n=0}},
  {w:.65,d:.45,r:1.2,begin(e){e.fx=[tele.circle(e.p[0],e.p[2],4.6,.65)]},act(e,k){e.yaw+=.55*eDt*60*.35;if(!e.n&&k>.1){e.n=1;ring(e.p[0],e.p[2],1,5,.4,[.5,1.3,1.2]);Sfx.play('swing');if(inCircle(e.p[0],e.p[2],4.6))hurt(e.def.atk*.9*e.dm,e.p)}},end(e){e.n=0}}],
 moss:[{w:.7,d:.7,r:.9,begin(e){},act(e,k){const n=k*3|0;if(n!==e.n&&n<2){e.n=n;ring(e.p[0],e.p[2],.5,4,.4,[.4,1.4,.5]);Sfx.play('ice');for(let i=0;i<12;i++){const a=e.yaw+i/12*6.283+n*.26;eshot([e.p[0],e.p[1]+1.1,e.p[2]],[S(a)*7.5,0,C(a)*7.5],.42,e.def.atk*.8*e.dm,{c:[.4,1.5,.5],s:.5})}}},end(e){e.n=-1}},
  {w:.5,d:.9,r:1.0,begin(e){},act(e,k){const n=k*4|0;if(n!==e.n&&n<4){e.n=n;const x=P.p[0]+P.v[0]*.35+rr(-1,1),z=P.p[2]+P.v[1]*.35+rr(-1,1);tele.circle(x,z,2.1,.85,[.4,1,.3],()=>{pillar(x,z,[.5,1.4,.5]);if(inCircle(x,z,2.1))hurt(e.def.atk*e.dm,[x,0,z])})}},end(e){e.n=-1}},
  {w:.35,d:.25,r:.8,begin(e){burst([e.p[0],e.p[1]+1.2,e.p[2]],20,[.5,1.5,.5],5,.12)},act(e,k){if(!e.n){e.n=1;const a=R()*6.28,q=[P.p[0]+S(a)*6,0,P.p[2]+C(a)*6];World.move(q,1);e.p=q;burst([e.p[0],e.p[1]+1.2,e.p[2]],24,[.5,1.5,.5],6,.12);ring(e.p[0],e.p[2],.3,3,.35,[.4,1.4,.5]);Sfx.play('pdodge')}},end(e){e.n=0}}],
 golem:[{w:.95,d:.28,r:1.7,rg:5.5,begin(e){const x=e.p[0]+S(e.yaw)*3,z=e.p[2]+C(e.yaw)*3;e.q=[x,z];e.fx=[tele.circle(x,z,4.1,1.15)]},act(e,k){},end(e){const[x,z]=e.q;dust([x,e.p[1],z],22,8);debris([x,e.p[1],z],24,[.26,.2,.13]);ring(x,z,.6,5.2,.5,[.7,1.5,.4]);addShake(.6);Sfx.play('slam');if(inCircle(x,z,4.1))hurt(e.def.atk*1.15*e.dm,[x,0,z])}},
  {w:.8,d:.5,r:1.2,rg:99,begin(e){},act(e,k){if(k>.4&&!e.n){e.n=1;Sfx.play('swing');lob(e,P.p[0]+P.v[0]*.5,P.p[2]+P.v[1]*.5,2.9,1.05,e.def.atk*e.dm,[.8,1,.4],'boulder')}},end(e){e.n=0}},
  {w:.7,d:.9,r:1.3,rg:99,begin(e){e.fx=[tele.line(e.p[0],e.p[2],e.yaw,15,2.6,.7)]},act(e,k){const n=k*6|0;if(n!==e.n&&n<6){e.n=n;const x=e.p[0]+S(e.yaw)*(2.5+n*2.3),z=e.p[2]+C(e.yaw)*(2.5+n*2.3);spike(x,z,1.7,e.def.atk*.95*e.dm)}},end(e){e.n=-1}}],
};
function spike(x,z,r,d,s=1){Sfx.play('hit');const y=W().height(x,z),yw=R()*6;dust([x,y,z],5,3);addShake(.1);if(d&&inCircle(x,z,r))hurt(d,[x,0,z]);fx(1,f=>{const k=f.t<.12?f.t/.12:f.t>.7?1-(f.t-.7)/.3:1;f.rig={mesh:ms('spike'),bones:boneAll(M.trs(x,y-2.6*s*(1-k),z,0,yw,0,s)),rim:.5}})}
function pillar(x,z,c,h=15,r=1.2){const y=W().height(x,z);flashLight([x,y+2,z],c,6);Sfx.play('fire');burst([x,y+.4,z],16,sc(c,1.5),7,.13,{up:1,g:-2,life:.8});fx(.5,f=>{const a=1-f.t/.5,rt=G.cam.r,w=r*(.4+a*.6);G.quad(V.add([x,y,z],V.mul(rt,-w)),V.add([x,y,z],V.mul(rt,w)),V.add([x,y+h,z],V.mul(rt,w)),V.add([x,y+h,z],V.mul(rt,-w)),sc(c,.85),a*.8,[8],0)})}
function pool(x,z,r,T,d){const y=W().height(x,z)+.1;let n=0;fx(T,(f,dt)=>{const a=Math.min(1,f.t*3,(T-f.t)*2);decal(x,z,y,r,0,[.35,.85,.12],a*.75,[5,.1]);if(R()<.1)pt([x+rr(-r,r)*.7,y,z+rr(-r,r)*.7],[0,1,0],.8,.16,EL.poison);n-=dt;if(inCircle(x,z,r-.2)&&n<0){n=.6;hurt(d)}})}
// ----- 树妖 -----
const BOSS={
 // 双爪砸地，地刺沿直线冲出去
 slam:{w:1.25,d:.22,r:1.5,begin(e){aim(e);const o=orig(e);e.fx=[tele.line(o[0],o[1],e.ay,24,5.4,1.45)]},act(){},end(e){const o=orig(e);addShake(1);Sfx.play('slam');G.push(o[0]+S(e.ay)*7,o[1]+C(e.ay)*7,6,1);for(let i=0;i<9;i++){const x=o[0]+S(e.ay)*(2+i*2.6),z=o[1]+C(e.ay)*(2+i*2.6);if(W().sdf(x,z)<-1)later(i*.035,()=>spike(x+rr(-.8,.8),z+rr(-.8,.8),0,0,1.15));dust([x,e.p[1],z],6,6)}const dx=P.p[0]-o[0],dz=P.p[2]-o[1],a=dx*S(e.ay)+dz*C(e.ay),b=Math.abs(dx*C(e.ay)-dz*S(e.ay));if(a>-1&&a<24.3&&b<3)hurt(e.def.atk*1.25*e.dm,e.p)}},
 // 单爪插进土里，老根从脚下钻出来
 roots:{w:.8,d:2.1,r:1.0,begin(e){aim(e)},act(e,k){const n=k*(e.ph2?6:4)|0;if(n!==e.n&&k<.98){if(e.n<0){addShake(.7);Sfx.play('slam');const q=e.an.palm('R');dust([q[0],e.p[1],q[2]],16,7);G.push(q[0],q[2],4,1)}e.n=n;for(let i=0;i<(e.ph2?4:3);i++){const x=P.p[0]+(i?rr(-6,6):P.v[0]*.3),z=P.p[2]+(i?rr(-6,6):P.v[1]*.3);if(W().sdf(x,z)>-1)continue;tele.circle(x,z,2.2,.9,EL.bad,()=>spike(x,z,2.2,e.def.atk*.85*e.dm))}}},end(e){e.n=-1}},
 // 俯身一爪横扫半圈
 sweep:{w:1.05,d:.35,r:1.3,begin(e){aim(e);e.fx=[tele.fan(e.p[0],e.p[2],e.ay,14.2,1.0,1.2)]},act(e,k){if(k>.35&&!e.n){e.n=1;Sfx.play('slam');addShake(.6);claws(e,e.side,1.1,14);const a=Math.abs(wrapA(Math.atan2(P.p[0]-e.p[0],P.p[2]-e.p[2])-e.ay));if(a<1.02&&dist(e.p,P.p)<14.4)hurt(e.def.atk*1.1*e.dm,e.p)}},end(e){e.n=0;e.side*=-1}},
 // 左右开弓，两爪连抓
 claw:{w:.8,d:1.15,r:1.0,begin(e){aim(e);e.fx=[tele.fan(e.p[0],e.p[2],e.ay,12,.80,1.04)]},act(e,k){const hit=(sd,A)=>{Sfx.play('slam');addShake(.45);claws(e,sd,.85,12);const a=Math.abs(wrapA(Math.atan2(P.p[0]-e.p[0],P.p[2]-e.p[2])-A));if(a<.84&&dist(e.p,P.p)<12.2)hurt(e.def.atk*.9*e.dm,e.p)};if(k>.21&&!e.n){e.n=1;hit(1,e.ay)}if(k>.25&&e.n===1){e.n=2;aim(e);e.fx=[tele.fan(e.p[0],e.p[2],e.ay,12,.80,.56)]}if(k>.73&&e.n===2){e.n=3;e.fx=null;hit(-1,e.ay)}},end(e){e.n=0}},
 rain:{w:.9,d:2.6,r:1.2,begin(e){aim(e);Sfx.play('roar')},act(e,k){const n=k*(e.ph2?18:12)|0;if(n!==e.n&&k<.97){e.n=n;const a=R()*6.28,r=n%3?rr(2,9):0,x=P.p[0]+S(a)*r,z=P.p[2]+C(a)*r;if(W().sdf(x,z)<-.5)tele.circle(x,z,1.9,1.05,[1,.75,.2],()=>{pillar(x,z,e.ph2?[1.6,.8,.3]:[.7,1.5,.5],18,1.4);if(inCircle(x,z,1.9))hurt(e.def.atk*.8*e.dm,[x,0,z])})}},end(e){e.n=-1}},
 // 抬腿震地，一圈冲击波向外扩
 wave:{w:1.0,d:.3,r:1.5,begin(e){aim(e);e.fx=[tele.circle(e.p[0],e.p[2],7.5,1.2)]},act(){},end(e){addShake(1);Sfx.play('slam');shock(e,e.ph2?2:1);if(inCircle(e.p[0],e.p[2],7.5))hurt(e.def.atk*e.dm,e.p)}},
 // 屈膝起跳，整个身子砸到你头上
 leap:{w:.9,d:.95,r:1.2,begin(e){aim(e);const to=[P.p[0]+P.v[0]*.45,0,P.p[2]+P.v[1]*.45];World.move(to,4.2,true);e.from=e.p.slice();e.to=to;e.fx=[tele.circle(to[0],to[2],7.2,.9+.95*.8)]},act(e,k){const u=clamp(k/.8,0,1);if(!e.n){e.n=1;Sfx.play('roar');dust(e.p,24,9);addShake(.5)}e.p[0]=lerp(e.from[0],e.to[0],u);e.p[2]=lerp(e.from[2],e.to[2],u);e.air=4*8*u*(1-u);if(u>=1&&e.n===1){e.n=2;e.air=0;addShake(1.2);Sfx.play('slam');dust(e.p,34,11);debris(e.p,30,[.24,.18,.12]);G.push(e.p[0],e.p[2],9,1);ring(e.p[0],e.p[2],1,9,.6,[.8,1.6,.5]);if(inCircle(e.p[0],e.p[2],7.2))hurt(e.def.atk*1.2*e.dm,e.p);if(e.ph2)shock(e,1)}},end(e){e.n=0;e.air=0}},
 call:{w:1.0,d:.6,r:.8,begin(e){aim(e)},act(e,k){if(!e.n&&k>.3){e.n=1;Sfx.play('roar');addShake(.5);const c=E.filter(q=>!q.dead&&!q.def.boss).length;for(let i=0;i<Math.min(e.ph2?4:3,6-c);i++){const a=e.ay+(i-1)*.9+rr(-.2,.2),r=rr(9,13),q=[e.p[0]+S(a)*r,0,e.p[2]+C(a)*r];World.move(q,1);spawn(e.ph2&&i===0?'deer':R()<.3?'flower':'stump',q[0],q[2],15)}}},end(e){e.n=0}},
 // 胸口的光核张开，一道光横扫过来
 beam:{w:1.4,d:3.4,r:1.6,begin(e){aim(e);e.ay-=.95*e.side;e.fx=[tele.line(e.p[0]+S(e.ay)*4,e.p[2]+C(e.ay)*4,e.ay,23,2,1.4,[1,.6,.1])];Sfx.play('roar')},act(e,k,dt){e.ay+=e.side*.62*dt*(1+k*.5);const o=e.an.core(),L=26,x=e.p[0]+S(e.ay)*L*.97,z=e.p[2]+C(e.ay)*L*.97,sx=e.p[0]+S(e.ay)*5.5,sz=e.p[2]+C(e.ay)*5.5,y=e.p[1]+.35;e.beam=[o,[sx,y,sz],[x,y,z]];addShake(.03);const dx=P.p[0]-e.p[0],dz=P.p[2]-e.p[2],a=dx*S(e.ay)+dz*C(e.ay),b=Math.abs(dx*C(e.ay)-dz*S(e.ay));if(a>4&&b<1.15)hurt(e.def.atk*.9*e.dm,e.p);for(let i=0;i<3;i++){const t=R(),X=lerp(sx,x,t),Z=lerp(sz,z,t);burst([X,y+.1,Z],1,e.ph2?[1.8,1.0,.3]:[.7,1.8,.6],5,.14,{up:1,g:5});if(R()<.3){G.tint(X,Z,1.3,[.014,.012,.009],.5);G.push(X,Z,1.6,.4)}}},end(e){e.beam=null;e.side*=-1}},
};
// 五道爪痕
function claws(e,sd,h,r){const c=e.ph2?[1.7,.9,.35]:[.8,1.5,.6];for(let i=0;i<4;i++)crescent(e.p,e.ay,-sd*h,sd*h,r*.62+i*r*.085,r*.655+i*r*.085,1.0+i*.25,.03,c,.38);G.push(e.p[0]+S(e.ay)*r*.62,e.p[2]+C(e.ay)*r*.62,r*.5,.9,C(e.ay)*sd*.7,-S(e.ay)*sd*.7,.7);for(let i=0;i<26;i++){const a=e.ay+rr(-h,h),q=rr(.55,.98)*r;pt([e.p[0]+S(a)*q,e.p[1]+rr(.2,1.2),e.p[2]+C(a)*q],[C(e.ay)*sd*9,rr(1,4),-S(e.ay)*sd*9],rr(.4,.9),rr(.08,.2),[.26,.22,.12],{k:2,g:8,dr:1})}}
function shock(e,n){for(let j=0;j<n;j++)later(j*.7,()=>{let h=0;const x=e.p[0],z=e.p[2],y=e.p[1]+.24,c=e.ph2?[1.6,.8,.2]:[.7,1.5,.4];fx(2.1,f=>{const r=7+f.t*11;decal(x,z,y,r,0,c,Math.min(1,(2.1-f.t)*2)*.95,[5,1.55]);for(let i=0;i<4;i++){const a=R()*6.28;pt([x+S(a)*r,y,z+C(a)*r],[0,3,0],.35,.2,c)}for(let i=0;i<3;i++){const a=R()*6.28;G.push(x+S(a)*r,z+C(a)*r,2.2,.6,S(a)*.8,C(a)*.8,.8)}if(!h&&Math.abs(dist(P.p,[x,0,z])-r)<.75){if(hurt(e.def.atk*.85*e.dm,[x,0,z]))h=1}})})}
const aim=e=>{e.ay=Math.atan2(P.p[0]-e.p[0],P.p[2]-e.p[2])},orig=e=>[e.p[0]+S(e.ay)*3.2,e.p[2]+C(e.ay)*3.2];
let eDt=0;
function stepE(e,dt){const d=e.def,s=e.s;if(e.dt2>0){e.dt2-=dt;if(e.dt2<=0)flushN(e)}e.t+=dt;e.ph+=dt;e.flash=Math.max(0,e.flash-dt*6);e.kick=Math.max(0,(e.kick||0)-dt*4);if(e.inv>0)e.inv-=dt;
 if(e.dead){e.dt+=dt;return}
 if(e.st==='rise'){if(e.t>(d.boss?3.2:.9)){e.st='move';e.t=0}return}
 if(s.burn>0){s.burn-=dt;s.bt-=dt;if(R()<.35)pt([e.p[0]+rr(-1,1)*e.r*.7,e.p[1]+rr(.3,1)*Math.min(e.h,4),e.p[2]+rr(-1,1)*e.r*.7],[0,2.2,0],.5,.28,EL.fire,{gr:-.3});if(s.bt<=0){s.bt=.5;hurtE(e,ST.atk*ST.sk*.24,false,'fire',1);if(e.dead)return}}
 if(s.chill>0){s.chill-=dt;if(R()<.12)pt([e.p[0]+rr(-1,1)*e.r,e.p[1]+rr(.2,1.4),e.p[2]+rr(-1,1)*e.r],[0,-.4,0],.8,.1,EL.ice)}if(s.bolt>0)s.bolt-=dt;
 e.p[0]+=e.kv[0]*dt;e.p[2]+=e.kv[1]*dt;const kd=Math.exp(-9*dt);e.kv[0]*=kd;e.kv[1]*=kd;
 if(s.frz>0){s.frz-=dt;World.move(e.p,e.r);return}if(e.stun>0){e.stun-=dt;cancel(e);if(R()<.2)pt([e.p[0]+rr(-.5,.5),e.p[1]+e.h+.2,e.p[2]+rr(-.5,.5)],[0,.5,0],.4,.1,[1.4,1.3,.5]);World.move(e.p,e.r);return}if(e.stag>0){e.stag-=dt;World.move(e.p,e.r);return}
 if(d.boss)return stepBoss(e,dt);
 const sp=(s.chill>0?.5:1),dd=dist(e.p,P.p),want=Math.atan2(P.p[0]-e.p[0],P.p[2]-e.p[2]);
 if(e.st==='move'){e.yaw=dampA(e.yaw,want,5*sp,dt);e.cd-=dt*sp;let mv=0,ang=e.yaw;if(d.sp){const keep=e.k==='moss'?8:e.k==='deer'?7:e.k==='snake'?6.5:e.k==='golem'?3.4:2.1;if(dd>keep+1){mv=1}else if(dd<keep-1.5&&(e.k==='moss'||e.k==='deer')){mv=.7;ang+=PI}else if(e.k!=='golem'){mv=.55;ang+=e.side*1.5;if(R()<dt*.3)e.side*=-1}if(P.dead)mv=0;e.p[0]+=S(ang)*d.sp*mv*sp*dt;e.p[2]+=C(ang)*d.sp*mv*sp*dt}e.mv=damp(e.mv||0,mv,6,dt);if(e.rear!==undefined)e.rear=damp(e.rear,1,4,dt);
  for(const o of E)if(o!==e&&!o.dead){const x=e.p[0]-o.p[0],z=e.p[2]-o.p[2],l=Math.hypot(x,z),q=e.r+o.r+.3;if(l<q&&l>.01){e.p[0]+=x/l*(q-l)*.5*(o.def.sp?1:1);e.p[2]+=z/l*(q-l)*.5}}
  const busy=E.filter(o=>!o.dead&&(o.st==='wind'||o.st==='act')).length;if(e.cd<=0&&!P.dead&&!cine&&dd<Math.max(d.range,0)+(d.elite?8:0)&&(busy<4+Math.min(4,e.lvl/4|0)||d.elite)&&Math.abs(wrapA(want-e.yaw))<.5){let L=ATK[e.k].filter(a=>!a.rg||dd<a.rg+1);if(L.length>1&&e.last)L=L.filter(a=>a!==e.last);const a=L[R()*L.length|0]||ATK[e.k][0];e.a=a;e.last=a;e.st='wind';e.t=0;e.n=e.k==='snake'||e.k==='golem'&&a.r===1.2||a.d===.25?0:-1;a.begin(e)}}
 else if(e.st==='wind'){e.mv=damp(e.mv||0,0,8,dt);if(e.t>=e.a.w){e.st='act';e.t=0;e.fx=null;if(e.k==='deer'||e.k==='snake')Sfx.play('dodge')}}
 else if(e.st==='act'){const k=clamp(e.t/e.a.d,0,1);e.a.act(e,k,dt);if(k>=1){e.a.end(e);e.st='rec';e.t=0;e.rt=e.a.r}}
 else if(e.st==='rec'){if(e.t>e.rt){e.st='move';e.t=0;e.cd=d.king?rr(.2,.6):d.elite?rr(.35,.9):rr(.8,1.8)}}
 World.move(e.p,e.r);
 if(d.elite&&!e.half&&e.hp<e.max*.5){e.half=1;UIx().toast(d.n+' 发怒了');Sfx.play('roar');e.dm*=1.12;for(let i=0;i<(d.king?4:2);i++){const a=R()*6.28,q=[e.p[0]+S(a)*4,0,e.p[2]+C(a)*4];World.move(q,1);spawn(e.lvl>6?'deer':'stump',q[0],q[2],e.lvl)}}
 if(d.king)kingX(e,dt)}
// 阶段首领的额外招式：定时放出弹幕环或地刺圈，半血后更密
function kingX(e,dt){e.xt=(e.xt??5)-dt;if(e.xt>0||P.dead)return;e.xt=e.half?4.2:6.2;const n=e.half?18:12;if(e.k==='snake'){for(let j=0;j<(e.half?2:1);j++)later(j*.45,()=>{if(e.dead)return;Sfx.play('shoot');ring(e.p[0],e.p[2],.6,5,.4,[.5,1.4,.5]);for(let i=0;i<n;i++){const a=i/n*6.283+j*.17+e.ph;eshot([e.p[0],e.p[1]+1.2,e.p[2]],[S(a)*8,0,C(a)*8],.45,e.def.atk*.75*e.dm,{c:[.5,1.4,.4],s:.55})}})}
 else for(let i=0;i<(e.half?9:6);i++){const a=i/(e.half?9:6)*6.283,r=i%2?3.2:6,x=P.p[0]+S(a)*r,z=P.p[2]+C(a)*r;if(W().sdf(x,z)<-.5)tele.circle(x,z,1.9,1.15,EL.bad,()=>spike(x,z,1.9,e.def.atk*.8*e.dm))}}
function stepBoss(e,dt){const want=Math.atan2(P.p[0]-e.p[0],P.p[2]-e.p[2]);
 if(e.broken>0){e.broken-=dt;if(e.broken<=0){e.poise=0;UIx().toast('树妖重新站了起来')}return}
 if(e.poise>e.max*.16&&e.st!=='act'){cancel(e);e.broken=4.5;e.st='rec';e.t=0;e.rt=.3;e.beam=null;e.air=0;UIx().word(e.p,6,'破绽',[1.4,1.1,.4]);Sfx.play('boom');addShake(.6);slowmo(.3,.5);return}
 if(!e.ph2&&e.hp<e.max*.5){e.ph2=1;cancel(e);e.st='rage';e.t=0;e.inv=2.6;over='doom';UIx().banner('枯荣逆转','叶落之时，方见其怒');Sfx.play('roar');Sfx.mode(2);addShake(1);ring(e.p[0],e.p[2],4,28,1.4,[1.8,.7,.2]);return}
 if(e.st==='rage'){if(R()<.5)burst([e.p[0]+rr(-4,4),e.p[1]+rr(2,14),e.p[2]+rr(-4,4)],3,[1.6,.7,.2],5,.2,{g:-2});if(e.t>2.4){e.st='move';e.t=0;e.cd=.2}return}
 e.vel=[0,0];if(e.st==='move'){const dd=dist(e.p,P.p),go=P.dead||cine?0:dd>11?1:dd<6.4?-.5:0,sp=e.ph2?3.7:2.9;e.yaw=dampA(e.yaw,want,1.7,dt);if(go){e.vel=[S(e.yaw)*sp*go,C(e.yaw)*sp*go];e.p[0]+=e.vel[0]*dt;e.p[2]+=e.vel[1]*dt;World.move(e.p,3.4,true)}e.mv=damp(e.mv||0,Math.abs(go),3,dt);e.cd-=dt;if(e.cd<=0&&!P.dead&&!cine&&e.inv<=0){const L=dd<11?['sweep','claw','claw','wave','slam']:['slam','roots','rain','leap'];if(e.ph2)L.push('beam',dd<11?'roots':'leap');if(E.filter(q=>!q.dead).length<3)L.push('call');const o=L.filter(k=>k!==e.lk),k=o[R()*o.length|0];e.lk=k;e.a=BOSS[k];e.ak=k;e.st='wind';e.t=0;e.n=k==='roots'||k==='rain'?-1:0;e.a.begin(e)}}
 else if(e.st==='wind'){e.mv=0;e.yaw=dampA(e.yaw,e.ay,3.4,dt);if(e.t>=e.a.w){e.st='act';e.t=0;e.fx=null}}
 else if(e.st==='act'){if(e.ak==='beam'||e.ak==='claw')e.yaw=dampA(e.yaw,e.ay,5,dt);const k=clamp(e.t/e.a.d,0,1);e.a.act(e,k,dt);if(k>=1){e.a.end(e);e.st='rec';e.t=0;e.rt=e.a.r*(e.ph2?.6:1)}}
 else if(e.st==='rec'&&e.t>e.rt){e.st='move';e.t=0;e.cd=e.ph2?rr(.2,.7):rr(.6,1.2)}
 if(run.karma>0){e.kt=(e.kt??6)-dt;if(e.kt<=0){e.kt=Math.max(2.6,8-run.karma*1.1);const x=P.p[0]+P.v[0]*.3,z=P.p[2]+P.v[1]*.3;tele.circle(x,z,2.1,1.05,EL.bolt,()=>{lightning(x,z,[1,.6,1],1.4);if(inCircle(x,z,2.1))hurt(13+run.karma*2,[x,0,z])})}}}
// ----- 敌人姿态 -----
function poseE(e,dt,look){if(e.an){e.an.update(e,dt,look||P,W());e.orb=e.an.core();return}const r=e.rig,d=e.def,k=1-Math.exp(-14*dt),kf=1-Math.exp(-24*dt),t=e.ph,mv=e.mv||0,w=e.st==='wind'?clamp(e.t/e.a.w,0,1):0,a=e.st==='act'?clamp(e.t/e.a.d,0,1):0,fz=e.s.frz>0;if(fz&&!e.dead)return root(e);const E2=(i,x,y,z,q)=>r.spring(i,x,y,z,q===kf?30:17,.52,dt);
 const y0=0;let bob=0,tx=0;
 if(e.k==='stump'){const h=Math.abs(S(t*7))*mv;bob=h*.28+(e.air||0);tx=mv*S(t*7)*.12;const sq=w?S(w*PI*.9)*-.45:e.st==='rec'?.5*(1-e.t/e.rt):0;E2(0,sq+(a?-.5+a*1.2:0),0,S(t*7)*.12*mv,k);E2(1,-.4-w*1.7+a*1.6+S(t*3)*.1,0,.2,k);E2(2,-.4-w*1.7+a*1.6+S(t*3+1)*.1,0,-.2,k);E2(3,S(t*7)*.7*mv,0,0,k);E2(4,-S(t*7)*.7*mv,0,0,k)}
 else if(e.k==='flower'){E2(1,(e.a===ATK.flower[1]&&(w||a)?-.75:-.05)+S(t*1.7)*.07+w*.18-e.kick*.5,S(t*1.1)*.1,0,k);E2(0,0,0,S(t*1.3)*.03,k)}
 else if(e.k==='deer'||e.k==='moss'){const run2=a&&e.k==='deer'?1:0,sp=run2?18:7.5,q=run2?1:mv,g=[0,PI,PI*(run2?.2:1),PI*(run2?1.2:0)];for(let i=0;i<4;i++){const s=S(t*sp+g[i])*(.2+.5*q)*Math.min(1,q*3);E2(3+i*2,s-(w&&e.k==='moss'&&i<2?.9*w:0),0,0,k);E2(4+i*2,Math.max(0,C(t*sp+g[i]))*.9*q+(w&&e.k==='moss'&&i<2?1.5*w:0),0,0,k)}bob=Math.abs(S(t*sp))*.1*q;E2(0,w&&e.k==='moss'?-.25*w:run2?.05:0,0,0,k);E2(1,w?(e.k==='deer'?.75:-.3)*w:run2?.8:S(t*1.3)*.06,0,0,k);E2(2,w&&e.k==='deer'?.3:S(t*.9)*.06,S(t*.7)*.15,0,k);E2(11,S(t*3)*.2,S(t*5)*.2,0,k)}
 else if(e.k==='golem'){const q=S(t*4.2)*mv;E2(7,q*.5,0,0,k);E2(8,Math.max(0,-q)*.6,0,0,k);E2(9,-q*.5,0,0,k);E2(10,Math.max(0,q)*.6,0,0,k);bob=Math.abs(C(t*4.2))*.1*mv;const A=e.a,sl=A===ATK.golem[0],th=A===ATK.golem[1];let c=.08+S(t*1.4)*.03,al=q*.3+.05,ar=-q*.3+.05,f=-.25,yw=0;if(sl&&w){al=ar=-2.75*Math.min(1,w*1.4);f=-.35;c=-.3}if(sl&&(a||e.st==='rec')){al=ar=-1.0;f=-.05;c=.75}if(th&&w){ar=-2.6*w;yw=-.5*w;c=-.15}if(th&&a){ar=-1.1;yw=.5;c=.3}if(A===ATK.golem[2]){if(w){E2(7,-1.1*w,0,0,k);c=-.2}if(a)c=.4}const kk=a?kf:k;E2(1,c,yw,S(t*1.1)*.02,kk);E2(2,-c*.5,S(t*.6)*.2,0,k);E2(3,al,0,.06,kk);E2(4,f,0,0,kk);E2(5,ar,0,-.06,kk);E2(6,f,0,0,kk)}
 root(e,bob,tx)}
function root(e,bob=0,tx=0){if(e.an)return;const d=e.def,r=e.rig;let y=e.p[1]+bob;if(e.st==='rise'){const q=clamp(e.t/.85,0,1);y-=(e.h+1)*(1-q*q*(3-2*q))}
 if(MD[e.k].snake)return snake(e,y);r.solve(M.trs(e.p[0],y,e.p[2],tx,e.yaw,e.stun>0?S(e.ph*20)*.06:0,d.s))}
function snake(e,y){const N=MD.snake.N,L=.5*e.def.s,c=e.chain,rise=y-e.p[1],rear=e.rear??1;c[0][0]=e.p[0];c[0][2]=e.p[2];const sl=S(e.ph*5)*.35*(e.mv||0);const f=[S(e.yaw),C(e.yaw)];
 for(let i=1;i<N;i++){const a=c[i-1],b=c[i];if(i<5){const g=.62-.1*rear;const q=[c[0][0]-f[0]*L*i*g,0,c[0][2]-f[1]*L*i*g];b[0]=damp(b[0],q[0],20,.016);b[2]=damp(b[2],q[2],20,.016)}let x=b[0]-a[0],z=b[2]-a[2],l=Math.hypot(x,z)||1,q=i<5?L*(.62-.1*rear):L;b[0]=a[0]+x/l*q;b[2]=a[2]+z/l*q}
 const H=i=>i<6?(1.95*rear+.25)*(1-smooth(0,5.5,i))+.42*e.def.s:.42*e.def.s*(1-i/N*.7);for(let i=0;i<N;i++){c[i][1]=W().height(c[i][0],c[i][2])+rise+H(i)+(i<4?S(e.ph*2.2-i*.5)*.09:0)}
 for(let i=0;i<N;i++){const a=c[Math.max(0,i-1)],b=c[Math.min(N-1,i+1)];let d=V.sub(a,b);if(i===0){d=[f[0],-.12+(e.st==='act'?-.1:.05),f[1]]}const o=i?S(e.ph*4-i*.75)*.16*(i>4?1:.3):0,s=V.norm([d[2],0,-d[0]]),p=[c[i][0]+s[0]*o,c[i][1],c[i][2]+s[2]*o];const m=e.rig.w[i]=M.basis(p,d,[0,1,0],e.def.s),z=i*MD.snake.L;e.rig.mat.set(m,i*16);for(let j=0;j<3;j++)e.rig.mat[i*16+12+j]+=m[8+j]*z}}
// ===== 主角 =====
function target(r=11){let b=null,bs=1e9;for(const e of E){if(e.dead||e.st==='rise')continue;const d=dist(e.p,P.p)-e.r;if(d>r)continue;const a=Math.abs(wrapA(Math.atan2(e.p[0]-P.p[0],e.p[2]-P.p[2])-(inp.mx||inp.my?mvA():P.yaw)));const s=d+a*2.2;if(s<bs){bs=s;b=e}}return b}
const mvA=()=>{const f=cam.yaw,x=inp.mx,y=inp.my;return Math.atan2(S(f)*y-C(f)*x,C(f)*y+S(f)*x)};
const COMBO=[{d:.36,h:.38,m:1,a:.95},{d:.36,h:.38,m:1.05,a:.95},{d:.44,h:.42,m:1.45,a:.7},{d:.6,h:.45,m:1.9,a:PI}];
function attack(){const e=target(8);if(e)P.yaw=Math.atan2(e.p[0]-P.p[0],e.p[2]-P.p[2]);else if(inp.mx||inp.my)P.yaw=mvA();P.st='atk';P.t=0;P.ci=P.combo%4;P.combo++;P.done=0;P.buf=0;const dd=e?dist(e.p,P.p)-e.r:3;P.lunge=clamp(dd-1.5,0,P.ci===2?5:3.6)*(e?1:.35)+.3;Sfx.play('swing')}
function atkHit(){const c=COMBO[P.ci],A=ST.area,r=(P.ci===3?4:3.5)*(1+(A-1)*.6),yaw=P.yaw,p=P.p;
 const n=area(p[0],p[2],r,c.m,{arc:[yaw,c.a],nm:1,kb:[4,4,6,9][P.ci],heavy:P.ci>1}),col=ST.aspd>1.9?[1.15,1.05,.7]:[.75,1.1,1.25],k=r/(P.ci===3?4:3.5);
 G.push(p[0]+S(yaw)*2,p[2]+C(yaw)*2,P.ci===3?3.9:2.9,.8,S(yaw+[1.3,-1.3,0,0][P.ci])*.8,C(yaw+[1.3,-1.3,0,0][P.ci])*.8,P.ci===3?0:.7);
 const cs=(ci,dy=0)=>{if(ci===0)crescent(p,yaw,-1.5,1.35,1.3,3.5*k,1.15+dy,.12,col);if(ci===1)crescent(p,yaw,1.5,-1.35,1.3,3.5*k,1.1+dy,-.16,col);if(ci===2){crescent(p,yaw,-.6,.6,1.2,3.8*k,.9+dy,.9,col,.22);ring(p[0]+S(yaw)*2.4,p[2]+C(yaw)*2.4,.3,2.2,.3,col,.35);addShake(.1)}if(ci===3){crescent(p,yaw,-PI*1.1,PI*.9,1.6,4.1*k,1+dy,.03,col,.3);dust(p,6,5)}};cs(P.ci);
 if(P.ci===3&&has('t_slash'))for(let i=-1;i<=1;i++)wave(yaw+i*.35,.9,.85,null,{nm:1,px:1});
 if(has('g_storm'))wave(yaw+rr(-.18,.18),.75*c.m,.75*Math.min(1.5,A),null,{nm:1,px:1});
 if(has('t_echo')&&R()<.35){const ci=(P.ci+1)%3;later(.07,()=>{cs(ci,.35);area(P.p[0],P.p[2],r,c.m*.8,{arc:[yaw,1.2],nm:1,kb:2})})}
 if(n){hit=ST.aspd>1.8?0:P.ci>1?.07:.04;addShake(P.ci>1?.18:.07);Sfx.play(P.ci>1?'crit':'hit')}}
function wave(yaw,m,s=1,el,o={}){const at=o.at||P.p,p=[at[0]+S(yaw)*1.2,at[1]+1.1,at[2]+C(yaw)*1.2],hs=new Set(),cc=o.c||[.7,1.25,1.4],sy=S(yaw),cy=C(yaw),sp=26*(o.v||1);if(!o.px)Sfx.play('sword');let live=0;for(const f of FX)if(f.wv)live++;const seg=live>14?4:live>6?6:10;
 fx(.75,(f,dt)=>{p[0]+=sy*sp*dt;p[2]+=cy*sp*dt;p[1]=W().height(p[0],p[2])+1.1;if(live<8)G.push(p[0],p[2],2.2*s,.7,sy*.6,cy*.6,.5);const w=2.4*s,a=1-smooth(.5,.75,f.t);
  for(let i=0;i<seg;i++){const u=i/seg,v=(i+1)/seg,a0=yaw+(u-.5)*2.1,a1=yaw+(v-.5)*2.1,x0=p[0]+S(a0)*w-sy*w*.7,y0=p[1]+(u-.5)*.5,z0=p[2]+C(a0)*w-cy*w*.7,x1=p[0]+S(a1)*w-sy*w*.7,y1=p[1]+(v-.5)*.5,z1=p[2]+C(a1)*w-cy*w*.7,t0=S(u*PI)*.85*s,t1=S(v*PI)*.85*s;G.quad([x0-sy*t0,y0,z0-cy*t0],[x1-sy*t1,y1,z1-cy*t1],[x1,y1,z1],[x0,y0,z0],cc,a*.9,K1);G.quad([x0,y0-t0*.8,z0],[x1,y1-t1*.8,z1],[x1,y1+t1*.8,z1],[x0,y0+t0*.8,z0],cc,a*.6,K1)}
  if(R()<.5)pt([p[0]+rr(-1,1),p[1],p[2]+rr(-1,1)],[0,.5,0],.35,.12,cc);near(p[0],p[2],w*.8,e=>{if(!hs.has(e)){hs.add(e);strike(e,m,{kb:o.nm?2:6,heavy:1,el,nm:o.nm,px:o.px},p[0]-sy*3,p[2]-cy*3)}})},{wv:1})}
const K1=[1];
function seal(p,r,T,c){const y=p[1]+.12,x=p[0],z=p[2];fx(T,f=>{const a=Math.min(1,f.t*8,(T-f.t)*4);decal(x,z,y,r,0,c,a,[7,1.2])})}
// 飞剑：所有来源共用。超过同屏上限的部分折进伤害，不会白白浪费
const FLYM=46;
function fly(n,m,o={}){if(has('g_sword'))n*=2;let live=0;for(const q of PR)if(q.sw===1)live++;const c=Math.max(1,Math.min(n,FLYM-live));if(live>=FLYM+8)return;m*=n/c;const at=o.at;
 for(let i=0;i<c;i++){const s=(i-(c-1)/2),a=at?R()*6.28:s*Math.min(.42,2.6/c),b=P.yaw+PI,x=at?S(a)*.6:C(P.yaw)*S(a)*2.1,z=at?C(a)*.6:-S(P.yaw)*S(a)*2.1,p=at?[at[0]+x,at[1],at[2]+z]:[P.p[0]+x+S(b)*.6,P.p[1]+1.5+C(a)*1.1,P.p[2]+z+C(b)*.6];
  PR.push({own:'p',sw:1,p,v:[0,0,0],hold:at?.05+i*.02:(o.hold??.16)+i*Math.min(.05,.5/c),r:.6,m,life:2.6,t:0,el:o.el,px:o.px,sp:o.sp,not:o.not,th:o.th||0,bl:o.bl||0,gold:o.gold,sz:o.sz||(at?.75:1.05),dir:at?[S(a),.7,C(a)]:null})}}
const explode=(x,z,r,m,o={})=>{const y=W().height(x,z);ring(x,z,.3,r,.35,o.c||[1,1.3,1.5],.9);burst([x,y+.5,z],10,sc(o.c||[1,1.3,1.5],1.2),8,.12,{up:1});area(x,z,r,m,{kb:2,...o})};
const aimP=(r,f=5)=>{const e=target(r);return e?(e.def.boss?[(e.p[0]+P.p[0])/2,(e.p[2]+P.p[2])/2]:[e.p[0],e.p[2]]):[P.p[0]+S(P.yaw)*f,P.p[2]+C(P.yaw)*f]};
const rnd=(x,z,r)=>{const a=R()*6.28,q=Math.sqrt(R())*r;return[x+S(a)*q,z+C(a)*q]};
function field(x,z,r,T0,col,dps,el,pt0){const y=W().height(x,z)+.1;let n=0;fx(T0,(f,dt)=>{const a=Math.min(1,f.t*4,(T0-f.t)*2);decal(x,z,y,r,0,col,a*.55,[5,.1]);if(R()<.35)pt([x+rr(-r,r)*.7,y,z+rr(-r,r)*.7],[0,1.6,0],.7,.2,pt0||col,{gr:-.1});n-=dt;if(n<0){n=.5;area(x,z,r,dps*.5,{el,kb:0,px:1})}})}
const nearest=(r,n)=>E.filter(e=>!e.dead&&e.st!=='rise'&&dist(e.p,P.p)<r+e.r).sort((a,b)=>dist(a.p,P.p)-dist(b.p,P.p)).slice(0,n);
function zap(e,m,col=EL.bolt,o={}){if(e.dead)return;const p=e.def.boss?[P.p[0]*.4+e.p[0]*.6,P.p[2]*.4+e.p[2]*.6]:[e.p[0],e.p[2]];lightning(p[0],p[1],col,1.1);strike(e,m,{el:'bolt',stun:.6,kb:2,heavy:1,...o})}
// l 重数，t 质变阶段 0～3，k 重数带来的伤害倍率
const CAST={
 sword(l,t,k){seal(P.p,2.4,.8,t>2?[1.5,1.1,.35]:[.5,1.1,1.4]);const n=3+[0,2,5,10][t]+ST.proj,o={th:t>0?1:0,bl:t>1?1:0,gold:t>2,el:run.arts.some(q=>q.id==='bolt')&&R()<.5?'bolt':null};if(t>2){fly(Math.ceil(n/2),.95*k,o);later(.35,()=>fly(Math.floor(n/2),.95*k,o))}else fly(n,.95*k,o);Sfx.play('sword')},
 bolt(l,t,k){seal(P.p,2.6,.7,EL.bolt);const L=nearest(17,3+[0,1,4,4][t]+ST.proj);if(!L.length){const q=aimP(5);lightning(q[0],q[1])}L.forEach((e,i)=>{later(i*.07,()=>{zap(e,1.9*k);addShake(.08);if(t>0){const q=E.find(o=>o!==e&&!o.dead&&dist(o.p,e.p)<7);if(q){fx(.18,f=>arc(e.p,q.p,1-f.t/.18));strike(q,.9*k,{el:'bolt',kb:1})}}});if(t>1)later(i*.07+.32,()=>zap(e,1.2*k))});
  if(t>2){let n=0;fx(4,(f,dt)=>{decal(P.p[0],P.p[2],P.p[1]+.12,8*ST.area,0,EL.bolt,Math.min(1,f.t*4,(4-f.t)*2)*.8,[7,1.6]);n-=dt;if(n<0){n=.16;const L2=nearest(9*ST.area,9);if(L2.length)zap(L2[R()*L2.length|0],.75*k,EL.bolt,{px:1});else{const q=rnd(P.p[0],P.p[2],7);lightning(q[0],q[1],EL.bolt,.7)}}})}},
 wave(l,t,k){const n=[1,3,5,8][t]+(ST.proj>>1),s=1.2*Math.min(1.9,ST.area)*(t>1?1.15:1),c=t>2?[1.4,1.1,.5]:null,go=(o0)=>{if(t>2)for(let i=0;i<n;i++)wave(P.yaw+i/n*6.283+o0,2.1*k,s,null,{c,v:1.15});else for(let i=0;i<n;i++)wave(P.yaw+(i-(n-1)/2)*Math.min(.30,2.2/n),2.3*k,s,null,{v:t>1?1.2:1})};go(0);if(t>2)later(.28,()=>go(.39))},
 fire(l,t,k){const r=5.8*ST.area,go=(m,r2)=>{const x=P.p[0],z=P.p[2],y=P.p[1];Sfx.play('fire');addShake(.25);flashLight([x,y+2,z],EL.fire,4.5);G.tint(x,z,r2*.96,[.014,.011,.009],.92);ring(x,z,.6,r2,.55,[1.2,.42,.08]);for(let i=0;i<26*ptQ;i++){const a=R()*6.28,s=rr(1,2.4)*r2;pt([x+S(a),y+rr(.2,1),z+C(a)],[S(a)*s,rr(.5,3),C(a)*s],rr(.3,.75),rr(.16,.42),i%3?[.80,.28,.06]:[1.1,.55,.16],{dr:3,gr:.4,a:.62})}area(x,z,r2,m*k,{el:'fire',kb:7,heavy:1})};seal(P.p,3,.6,sc(EL.fire,.6));go(1.9,r);if(t>0)later(.35,()=>go(1.3,r*1.2));if(t>1)field(P.p[0],P.p[2],r*.85,4,[1,.35,.08],1.5*k,'fire',EL.fire);if(t>2){later(.7,()=>go(1.6,r*1.4));for(let i=0;i<8;i++)later(.3+i*.16,()=>{const q=rnd(P.p[0],P.p[2],r*1.5);fall(q[0],q[1],2.6*ST.area,1.3*k)})}},
 ice(l,t,k){const x=P.p[0],z=P.p[2],y=P.p[1],r=(5.8+(t>2?6:0))*ST.area;Sfx.play('ice');addShake(.2);seal(P.p,3,.7,EL.ice);G.tint(x,z,Math.min(14,r*1.02),[.55,.72,.82],.80);ring(x,z,.5,r,.5,[.6,1.4,2]);const nI=t>2?20:13;fx(1.6,f=>{const q0=Math.min(1,f.t*9)*(1-smooth(1.2,1.6,f.t));for(let i=0;i<nI;i++){const a=i*2.4,q=r*(.32+.62*((i*.618)%1)),X=x+S(a)*q,Z=z+C(a)*q,h=.55+((i*.37)%1)*.55,k1=Math.min(q0,clamp((f.t-q*.022)*11,0,1));if(k1<.02)continue;rigs.push({mesh:ms('ice'),bones:M.trs(X,W().height(X,Z)-1.7*h*(1-k1),Z,0,i*1.7,0,h),rim:.9,em:3,moss:0,fade:1,ns:1})}});burst([x,y+.5,z],30,[.7,1.3,1.6],11,.1,{up:1,uy:.5});
  near(x,z,r,e=>{strike(e,1.7*k,{el:'ice',kb:1,heavy:1});if(!e.dead&&!e.def.boss&&e.s.chill>0){e.s.frz=(1.4+.4*t)*(e.def.elite?.45:1);cancel(e)}});
  if(t>0){const n=10+ST.proj*2;for(let i=0;i<n;i++){const a=i/n*6.283;PR.push({own:'p',ib:1,p:[x+S(a),y+1,z+C(a)],v:[S(a)*17,0,C(a)*17],r:.8,m:.8*k,life:.8,t:0})}}
  if(t>1)field(x,z,Math.min(11,r*.9),4,[.3,.9,1.3],1.2*k,'ice',EL.ice);if(t>2)later(1.1,()=>{Sfx.play('ice');addShake(.4);ring(x,z,.5,r,.4,[1,1.7,2.2]);near(x,z,r,e=>{burst([e.p[0],e.p[1]+1,e.p[2]],8,[.8,1.4,1.8],8,.13);strike(e,2.6*k,{kb:3},x,z)})})},
 lotus(l,t,k){const n=1+t,c=aimP(12,2);Sfx.play('ice');for(let j=0;j<n;j++){const a0=j/n*6.283+P.yaw,x=c[0]+(n>1?S(a0)*3.4:0),z=c[1]+(n>1?C(a0)*3.4:0),y=W().height(x,z),r=4.6*ST.area,sp=4+t;let q=j*.1,sh=0;fx(5,(f,dt)=>{const g=Math.min(1,f.t*4,(5-f.t)*3);f.rig={mesh:ms('lotus'),bones:boneAll(M.trs(x,y+.15,z,0,f.t*1.6,0,(n>2?.75:n>1?1:1.4)*g+.01)),rim:.6,em:3};decal(x,z,y+.12,r,0,[.4,1.3,.9],g*.7,[7,2]);const nb=n>2?3:5;for(let i=0;i<nb;i++){const a=f.t*sp+i/nb*6.283,X=x+S(a)*r*.75,Z=z+C(a)*r*.75,s1=S(a+1.57)*.8,c1=C(a+1.57)*.8;G.quad([X-s1,y+.7,Z-c1],[X+s1,y+.7,Z+c1],[X+s1,y+1.05,Z+c1],[X-s1,y+1.05,Z-c1],[.7,1.5,1.1],g*.8,K1)}q-=dt;if(q<0){q=.4/(1+t*.15);area(x,z,r,.52*k,{el:'wood',kb:.4})}if(t>2){sh-=dt;if(sh<0){sh=.5;fly(1,.7*k,{at:[x,y+1.2,z],px:1})}}})}},
 blink(l,t,k){const n=[1,2,3,6][t];for(let j=0;j<n;j++)later(j*.13,()=>{if(P.dead)return;const L=nearest(12,8),e=L.length?(j?L[R()*L.length|0]:target(11)||L[0]):null,yaw=e?Math.atan2(e.p[0]-P.p[0],e.p[2]-P.p[2]):P.yaw,d=e?Math.min(12,dist(e.p,P.p)+(e.def.boss?-6.5:3)):8,a=P.p.slice(),b=[a[0]+S(yaw)*d,0,a[2]+C(yaw)*d];P.yaw=yaw;World.move(b,.4);P.inv=Math.max(P.inv,.5);const hs=new Set(),w=2.4*Math.min(1.7,ST.area);for(let i=0;i<5;i++){const u=i/4,q=[lerp(a[0],b[0],u),0,lerp(a[2],b[2],u)];q[1]=W().height(q[0],q[2]);if(i%2===0&&j<3){P.p=q;ghost(.35+u*.15,[.4,1.1,1.5],V.sub(q,a))}near(q[0],q[2],w,e=>{if(!hs.has(e)){hs.add(e);strike(e,2.0*k,{kb:3,heavy:1})}})}P.p=b;b[1]=W().height(b[0],b[2]);Sfx.play('sword');Sfx.play('dodge');addShake(.12);if(t>1)explode(b[0],b[2],3.4*ST.area,1.2*k);fx(.3,f=>{const q=1-f.t/.3,rt=[C(yaw)*.5*q,0,-S(yaw)*.5*q],u=[0,1.1,0];for(const o of[[0,.35*q,0],rt])G.quad(V.sub(V.add(a,u),o),V.sub(V.add(b,u),o),V.add(V.add(b,u),o),V.add(V.add(a,u),o),[.8,1.4,1.6],q,K1)})})},
 rain(l,t,k){const c=aimP(15,6),x=c[0],z=c[1],y=W().height(x,z),r=(5.4+[0,1.2,2,5][t])*Math.min(1.6,ST.area),n0=16+[0,8,20,38][t]+ST.proj*3,n=Math.min(56,n0),m=.85*k*n0/n;seal([x,y,z],r+.6,2.4,t>2?[1.4,1.1,.5]:[1,1.1,1.4]);fx(2.4,f=>decal(x,z,y+13,r+1.5,0,[.8,1.1,1.5],Math.min(1,f.t*4,(2.4-f.t)*3),[7,-1.5]));for(let i=0;i<n;i++){const q=rnd(x,z,r);if(i%3===0){const L=nearest(16,6);if(L.length){const e=L[R()*L.length|0];q[0]=e.p[0]+rr(-1,1);q[1]=e.p[2]+rr(-1,1)}}PR.push({own:'p',sw:2,p:[q[0],y+13+R()*2,q[1]],v:[0,-34,0],hold:.3+i/n*1.7,r:1.5*Math.min(1.6,ST.area)*(t>1?1.3:1),m,life:4,t:0,gy:y,gold:t>2})}Sfx.play('up')},
 orbit(l,t,k){const n=Math.min(18,3+[0,2,5,9][t]+ST.proj),D=6+t,A=Math.min(2,ST.area),hs=new Map(),m=.62*k*(3+[0,2,5,9][t]+ST.proj)/n;P.orbT=T;const id=T;Sfx.play('sword');fx(D,(f,dt)=>{if(P.orbT!==id){f.t=f.T-.001;return}const g=Math.min(1,f.t*4,(D-f.t)*4),sp=(3.4+t*.8)*Math.min(1.8,.7+ST.aspd*.3);f.a=(f.a||0)+sp*dt;for(let i=0;i<n;i++){const two=t>1,in_=two&&i%3===0,cnt=two?(in_?Math.ceil(n/3):n-Math.ceil(n/3)):n,ix=two?(in_?i/3:i-1-(i/3|0)):i,a=(in_?-1.35:1)*f.a+ix/cnt*6.283,r=(in_?1.9:3.3)*A*g,x=P.p[0]+S(a)*r,z=P.p[2]+C(a)*r,y=P.p[1]+1.05,d=in_?-1:1,q=[C(a)*d,0,-S(a)*d];if(i<14)rigs.push({mesh:ms('fsword'),bones:boneAll(M.basis([x,y,z],q,[0,1,.01],1.25)),rim:1,ns:1});const tx=S(a-.42*d)*r,tz=C(a-.42*d)*r;G.quad([x,y-.10,z],[x,y+.12,z],[P.p[0]+tx,y+.12,P.p[2]+tz],[P.p[0]+tx,y-.10,P.p[2]+tz],t>2?[1.4,1.1,.4]:[.6,1.2,1.4],.8*g,K1,0);near(x,z,1.05,e=>{const h=hs.get(e)||0;if(f.t>h){hs.set(e,f.t+.26);strike(e,m*(n>8?1.2:1),{kb:1.5})}})}},{end(){if(t>2){for(let i=0;i<n;i++){const a=i/n*6.283;wave(a,1.6*k,.9,null,{px:1,c:[1.4,1.1,.4]})}}}})},
 meteor(l,t,k){const n0=[1,3,5,10][t]+ST.proj,n=Math.min(18,n0),m=2.9*k*n0/n;seal(P.p,2.6,.7,EL.fire);for(let i=0;i<n;i++)later(i*(t>2?.13:.18),()=>{const L=nearest(16,8),e=L.length?L[i%L.length]:null,q=e?(e.def.boss?rnd(...aimP(16),2):[e.p[0]+rr(-1,1),e.p[2]+rr(-1,1)]):rnd(...aimP(10,6),4);fall(q[0],q[1],3.1*ST.area,m,t>1)})},
};
const arc=(a,b,k)=>{const u=G.cam.r;let p=[a[0],a[1]+1.3,a[2]];for(let i=1;i<=5;i++){const t=i/5,q=[lerp(a[0],b[0],t)+(i<5?rr(-.5,.5):0),lerp(a[1],b[1],t)+1.3+(i<5?rr(-.4,.4):0),lerp(a[2],b[2],t)+(i<5?rr(-.5,.5):0)],w=.16;G.quad(V.add(p,V.mul(u,-w)),V.add(p,V.mul(u,w)),V.add(q,V.mul(u,w)),V.add(q,V.mul(u,-w)),[1.2,1,1.7],k,[8]);p=q}};
// 坠落的流火
function fall(x,z,r,m,burn){const y=W().height(x,z),a=R()*6.28,h=[S(a)*5,14,C(a)*5];fx(.42,f=>{const t=1-f.t/.42,p=[x+h[0]*t,y+h[1]*t,z+h[2]*t];G.spr(...p,1.5,[1.6,.7,.2],1);G.spr(...p,.7,[2,1.6,.9],1);pt(p,[0,0,0],.35,.7,[1.2,.45,.1],{gr:-.4});decal(x,z,y+.15,r*.7,0,[1,.4,.1],1-t,[7,1])},{end(){Sfx.play('boom');addShake(.16);G.tint(x,z,r*.8,[.014,.011,.009],.9);ring(x,z,.4,r,.4,[1.5,.55,.12]);burst([x,y+.4,z],16,[1.5,.65,.18],10,.2,{up:1,g:6});flashLight([x,y+2,z],EL.fire,6);area(x,z,r,m,{el:'fire',kb:5,heavy:1});if(burn)field(x,z,r*.8,2.5,[1,.35,.08],.9*m/3,'fire',EL.fire)}})}
const RCAST={
 tower(l){const n=l>4?3:l>2?2:1,L=nearest(14,n);for(let j=0;j<n;j++)later(j*.3,()=>{const e=L[j],c=e?(e.def.boss?[(e.p[0]*.55+P.p[0]*.45)+j*2,(e.p[2]*.55+P.p[2]*.45)]:[e.p[0],e.p[2]]):aimP(13),x=c[0],z=c[1],y=W().height(x,z);let h=0;fx(1.7,f=>{const t=f.t,Y=t<.4?lerp(18,0,(t/.4)**2):0,k=1-smooth(1.3,1.7,t);f.rig={mesh:ms('tower'),bones:boneAll(M.trs(x,y+Y-(1-k)*4,z,0,t*.6,0,n>1?.95:1.25)),rim:1,em:3};decal(x,z,y+.12,5.2,0,EL.gold,k*Math.min(1,t*3),[7,1]);if(t>.4&&!h){h=1;addShake(.6);Sfx.play('slam');dust([x,y,z],20,9);ring(x,z,1,6.5,.6,sc(EL.gold,2));flashLight([x,y+3,z],EL.gold,16);area(x,z,5.4*ST.area,3+.9*l,{stun:2,kb:2,heavy:1})}})})},
 shell(l){P.sh+=ST.max*(.20+.06*l);Sfx.play('bell');ring(P.p[0],P.p[2],.5,5.5,.5,[.5,1.4,1]);area(P.p[0],P.p[2],5*ST.area,.8+.4*l,{kb:14,heavy:1});fx(1,f=>{const a=1-f.t;decal(P.p[0],P.p[2],P.p[1]+.12,2.4,0,[.5,1.4,1],a,[7,3])});UIx().hud()},
 bell(l){const x=P.p[0]+S(P.yaw)*2.5,z=P.p[2]+C(P.yaw)*2.5,y=P.p[1];Sfx.play('bell');fx(1.5,f=>{f.rig={mesh:ms('bell'),bones:boneAll(M.trs(x,y+2.6,z,0,0,S(f.t*14)*.35*(1.5-f.t),1.3)),rim:1}});for(let i=0;i<3;i++)later(i*.12,()=>ring(x,z,11,.8,.5,EL.gold));near(x,z,12,e=>{if(!e.def.boss){const d=dist(e.p,[x,0,z]),a=Math.atan2(x-e.p[0],z-e.p[2]),k=e.def.elite?3:Math.max(0,d-1.2)*9;e.kv=[S(a)*k,C(a)*k]}strike(e,1.4+.5*l,{stun:1.4,kb:0,heavy:1})})},
 gourd(l){for(const q of PR)if(q.own==='e'){q.life=0;fx(.35,f=>{const t=f.t/.35;G.spr(lerp(q.p[0],P.p[0],t),lerp(q.p[1],P.p[1]+1.1,t),lerp(q.p[2],P.p[2],t),.4*(1-t),q.c,1)})}healPct(.14+.05*l);Sfx.play('up');for(let i=0;i<24;i++){const a=R()*6.28;pt([P.p[0]+S(a)*2,P.p[1]+rr(0,2),P.p[2]+C(a)*2],[-S(a)*3,1,-C(a)*3],.6,.14,[.7,1.3,.6])}},
 mirror(l){eSlowT=3+l*.7;eSlow=.18;Sfx.play('pdodge');ring(P.p[0],P.p[2],.5,22,.9,[.8,1,1.6]);UIx().word(P.p,2.4,'昆仑镜',[.8,1,1.5])},
};
// ===== 施法：0～3 功法位，4 法宝位 =====
const artAt=i=>{const id=run.eq[i];return id?run.arts.find(a=>a.id===id):null},slotOf=i=>i<4?artAt(i):run.relic;
function release(i,it){if(i===4){RCAST[it.id](it.lv);return}const t=TR(it.lv);CAST[it.id](it.lv,t,am(it.lv));
 if(has('k_pulse')){const r=4.6*ST.area;ring(P.p[0],P.p[2],.4,r,.4,[.6,1,1.7],.9);near(P.p[0],P.p[2],r,e=>strike(e,1.1,{px:1,kb:3}))}}
function cast(i,auto){if(P.dead||cine||mode!=='play')return;const it=slotOf(i);if(!it)return;if(P.cd[i]>0||P.st==='dodge'&&!auto){if(P.cd[i]>0&&!auto)UIx().nudge(i);return}
 if(!auto){const e=target(12);if(e)P.yaw=Math.atan2(e.p[0]-P.p[0],e.p[2]-P.p[2]);else if(inp.mx||inp.my)P.yaw=mvA();P.st='skill';P.t=0;P.sk=it.id;P.inv=Math.max(P.inv,.25)}
 const D=i<4?ARTS[it.id]:RELICS[it.id],t=i<4?TR(it.lv):0;let cd=Math.max(.6,D.cd*ST.cdr*.92**t);if(i<4&&has('k_free')&&R()<.22){cd=.25;UIx().word(P.p,2.2,'余韵',[.7,1,1.4])}P.cd[i]=cd;P.cm[i]=cd;if(!auto)UIx().say(i<4&&t?D.ev[t-1][0]:D.n);
 run.casts=(run.casts||0)+1;release(i,it);if(has('k_chain'))P.chn=3;
 if(i<4&&has('k_echo')&&++P.ek%3===0)later(.32,()=>{if(!P.dead)release(i,it)})}
// 花草被踩弯、被刀风压倒
function trod(){const v=Math.hypot(P.v[0],P.v[1]),k=v>1?1/v:0;G.push(P.p[0]+P.v[0]*.03,P.p[2]+P.v[1]*.03,v>12?1.15:.72,.34+Math.min(.4,v*.04),P.v[0]*k*.35,P.v[1]*k*.35);for(const e of E)if(!e.dead&&e.st!=='rise'){if(e.def.boss){const f=e.an.feet.f;for(const q of['L','R'])if(f[q]&&f[q].h<.4)G.push(f[q].w[0],f[q].w[2],2.7,.4)}else G.push(e.p[0],e.p[2],e.r*1.25+.25,.34)}}
function dodge(){if(P.dead||cine||P.dodge<1||P.st==='dodge'&&P.t<.2)return;P.dodge--;if(P.dcd<=0)P.dcd=ST.dcd;P.st='dodge';P.t=0;P.pd=0;P.combo=0;P.buf=0;if(inp.mx||inp.my)P.yaw=mvA();P.gt=0;if(has('d_step'))P.boost=2;Sfx.play('dodge');dust(P.p,5,3)}
function ghost(a=.34,c=[.35,.9,1.3],off){for(const q of hero().ghost()){if(off){const b=q.bones.slice();for(let i=12;i<b.length;i+=16){b[i]+=off[0];b[i+1]+=off[1];b[i+2]+=off[2]}q.bones=b}GH.push({...q,flash:c,ghost:a,l:.32,L:.32,a0:a,ns:1})}}
function stepP(dt){const mg=Math.min(1,Math.hypot(inp.mx,inp.my));P.t+=dt;P.inv=Math.max(0,P.inv-dt);P.flash=Math.max(0,P.flash-dt*4);P.boost=Math.max(0,P.boost-dt);P.stT-=dt;if(P.stT<=0)P.streak=0;P.chn=Math.max(0,(P.chn||0)-dt);const cr=dt*(P.chn>0?2:1);for(let i=0;i<5;i++){if(P.cd[i]>0){P.cd[i]-=i<4?cr:dt;if(P.cd[i]<=0){P.cd[i]=0;UIx().ready(i)}}}healB=Math.min(ST.max*.07,healB+ST.max*.07*dt);
 if(P.rush>0){P.rushT-=dt;if(P.rushT<=0){P.rush=0;calc()}}
 if(!P.dead&&!cine&&W().lock){if(has('s_auto')){P.sa=(P.sa||0)-dt;if(P.sa<=0&&target(16)){P.sa=2*Math.sqrt(ST.cdr);fly(2+ST.proj,.6,{hold:.05})}}if(has('g_auto')&&P.st!=='dodge')for(let i=0;i<4;i++)if(P.cd[i]<=0&&P.t>.1&&T-(P.auT||0)>.22&&artAt(i)&&target(12)){P.auT=T;cast(i,1);break}}if(P.dodge<ST.dn){P.dcd-=dt;if(P.dcd<=0){P.dodge++;P.dcd=ST.dcd}}
 trod();if(P.dead){P.v=[0,0];return}if(cine){P.v=[0,0];P.st='idle';return}
 if(inp.atk)P.buf=.25;P.buf-=dt;P.ct-=dt;
 if(inp.dash){inp.dash=0;dodge()}for(let i=0;i<5;i++)if(inp.q[i]){inp.q[i]=0;cast(i)}
 let vx=0,vz=0;
 if(P.st==='idle'||P.st==='run'){if(P.buf>0)attack();else if(mg>.12){P.st='run';const a=mvA();P.yaw=dampA(P.yaw,a,14,dt);const s=7.6*Math.max(.45,mg);vx=S(P.yaw)*s;vz=C(P.yaw)*s}else P.st='idle';if(P.ct<0)P.combo=0}
 if(P.st==='atk'){const c=COMBO[P.ci],D=c.d/ST.aspd,k=P.t/D;if(k<c.h){const s=P.lunge/(D*c.h);vx=S(P.yaw)*s;vz=C(P.yaw)*s}if(k>=c.h&&!P.done){P.done=1;atkHit()}P.spin=P.ci===3?-smooth(.15,.75,k)*PI*2:0;if(k>.72&&P.buf>0){P.spin=0;attack()}else if(k>=1||k>.7&&mg>.3&&P.buf<=0){P.spin=0;P.st='idle';P.ct=.45}}
 else if(P.st==='dodge'){P.spin=0;const k=P.t/.3,s=21*(1-k*.6);vx=S(P.yaw)*s;vz=C(P.yaw)*s;P.gt-=dt;if(P.gt<=0){P.gt=.045;ghost()}if(P.t>.3)P.st='idle'}
 else if(P.st==='skill'){P.spin=0;if(P.t>.42||P.t>.22&&(mg>.3||P.buf>0))P.st='idle'}
 else if(P.st==='hurt'){P.spin=0;const q=Math.exp(-8*P.t);vx=P.v[0]*.9;vz=P.v[1]*.9;P.v[0]*=.9;P.v[1]*=.9;if(P.t>.24)P.st='idle'}
 if(P.st!=='hurt'){const k=P.st==='run'||P.st==='idle'?12:60;P.v[0]=damp(P.v[0],vx,k,dt);P.v[1]=damp(P.v[1],vz,k,dt)}
 P.p[0]+=P.v[0]*dt;P.p[2]+=P.v[1]*dt;for(const e of E)if(!e.dead&&P.st!=='dodge'){const x=P.p[0]-e.p[0],z=P.p[2]-e.p[2],l=Math.hypot(x,z),q=e.r*(e.def.boss?.86:.9)+.35;if(l<q&&l>.01){P.p[0]+=x/l*(q-l);P.p[2]+=z/l*(q-l)}}const y0=P.p[1];World.move(P.p,.4);P.p[1]=damp(y0,P.p[1],24,dt)}
// 主角姿态交给 hero.js；这里只取刀身位置画刀光
function poseP(dt,o={}){const h=hero();h.onStep=k=>{Sfx.play('step');if(R()<.35+.4*k)dust([P.p[0],P.p[1]-.12,P.p[2]],1,.6)};h.update(dt,P,W(),{combo:COMBO,aspd:ST.aspd||1,...o});
 const u=P.st==='atk'?P.t/(COMBO[P.ci].d/(ST.aspd||1)):0,on=P.st==='atk'&&u>.20&&u<.80;if(on&&dt>.001)trail.unshift({a:h.blade(.55),b:h.blade(1.34),l:.15,L:.15});for(const q of trail)q.l-=dt;while(trail.length&&trail[trail.length-1].l<=0||trail.length>26)trail.pop();
 for(let i=0;i<trail.length-1;i++){const a=trail[i],b=trail[i+1];if(V.len(V.sub(a.b,b.b))<2.6){const u=a.l/.15,v=b.l/.15;G.quad(a.a,a.b,b.b,b.a,[.45,.85,1.05],u*u*.5,[9],v*v*.5)}}}
const heroRigs=o=>hero().parts().map(q=>({...q,...o}));
// ===== 弹道、特效、粒子推进 =====
const DOWN=[0,-1,0];let swN=0;
// 飞剑的光尾，一片四边形搞定
function swT(q,L){const d=q.dir||DOWN,r=G.cam.r,w=.09,c=q.gold?[1.5,1.05,.35]:q.el?[1.1,.9,1.6]:[.55,1.1,1.4],x=q.p[0]-d[0]*L,y=q.p[1]-d[1]*L,z=q.p[2]-d[2]*L;G.quad([q.p[0]-r[0]*w,q.p[1]-r[1]*w,q.p[2]-r[2]*w],[q.p[0]+r[0]*w,q.p[1]+r[1]*w,q.p[2]+r[2]*w],[x+r[0]*w*.3,y,z+r[2]*w*.3],[x-r[0]*w*.3,y,z-r[2]*w*.3],c,.9,K1,0)}
function stepPR(dt,ed){swN=0;for(const e of E)e.aimN=0;for(let i=PR.length;i--;){const q=PR[i],e=q.own==='e',d=e?ed:dt;q.t+=d;q.life-=d;
 if(q.gem){q.v[1]-=16*dt;const l=dist(q.p,P.p);if(q.t>.45&&(l<8||q.t>.8&&(!node||node.done)||q.t>5)){const k=dt*Math.min(16,5+q.t*8)/Math.max(.3,V.len(V.sub([P.p[0],P.p[1]+1,P.p[2]],q.p)));for(let j=0;j<3;j++)q.p[j]+=([P.p[0],P.p[1]+1,P.p[2]][j]-q.p[j])*Math.min(1,k);q.v=[0,0,0];if(l<.8){stones(q.gem);Sfx.play('ui');q.life=0}}else{for(let j=0;j<3;j++)q.p[j]+=q.v[j]*dt;const y=W().height(q.p[0],q.p[2])+.25;if(q.p[1]<y){q.p[1]=y;q.v[1]*=-.4;q.v[0]*=.7;q.v[2]*=.7}}G.spr(...q.p,.2,[.5,1.3,1.6],1);G.spr(...q.p,.5,[.2,.6,.8],.4)}
 else if(q.ib){q.p[0]+=q.v[0]*dt;q.p[2]+=q.v[2]*dt;G.spr(q.p[0],q.p[1],q.p[2],.55,[.6,1.3,1.8],1);if(R()<.5)pt(q.p,[0,0,0],.25,.2,EL.ice);q.hs=q.hs||new Set();near(q.p[0],q.p[2],q.r,e=>{if(!q.hs.has(e)){q.hs.add(e);strike(e,q.m,{el:'ice',kb:2,px:1})}})}
 else if(q.sw){if(q.hold>0){q.hold-=dt;q.dir=q.sw===2?DOWN:q.dir||V.norm([S(P.yaw),.25,C(P.yaw)]);if(q.sw===2&&q.hold>.2){if(q.life<=0)PR.splice(i,1);continue}}
  else if(q.sw===1){let e=q.tg;if(!e||e.dead||e===q.not){e=q.tg=null;let bs=1e9;for(const o of E){if(o.dead||o.st==='rise'||o===q.not)continue;const s=(o.p[0]-q.p[0])**2+(o.p[2]-q.p[2])**2+(o.aimN||0)*14;if(s<bs&&s<700){bs=s;e=o}}if(e){q.tg=e;e.aimN=(e.aimN||0)+1}}
   const sp=31;if(e){const ty=e.p[1]+(e.def.boss?2.5:Math.min(3,e.h*.45)),wx=e.p[0]-q.p[0],wy=ty-q.p[1],wz=e.p[2]-q.p[2],l=Math.sqrt(wx*wx+wy*wy+wz*wz)||1,k=1-Math.exp(-(10+q.t*8)*dt),D=q.dir;D[0]+=(wx/l-D[0])*k;D[1]+=(wy/l-D[1])*k;D[2]+=(wz/l-D[2])*k;const n=Math.hypot(D[0],D[1],D[2])||1;D[0]/=n;D[1]/=n;D[2]/=n}else q.dir[1]*=.9;
   q.p[0]+=q.dir[0]*sp*dt;q.p[1]+=q.dir[1]*sp*dt;q.p[2]+=q.dir[2]*sp*dt;swT(q,.9);
   near(q.p[0],q.p[2],q.r,e=>{if(q.life>0&&e!==q.not&&q.p[1]<e.p[1]+e.h+1){strike(e,q.m,{kb:2,el:q.el,fly:1,px:q.px,sp:q.sp});if(q.bl)explode(e.p[0],e.p[2],2.1*ST.area,q.m*.4,{px:1,c:q.gold?[1.5,1.1,.4]:null});if(q.th>0){q.th--;q.not=e;q.tg=null;q.life=Math.max(q.life,.8)}else q.life=0;Sfx.play('hit')}})}
  else{q.p[1]-=36*dt;swT(q,1.3);if(q.p[1]<q.gy+.4){q.life=0;area(q.p[0],q.p[2],q.r,q.m,{kb:2,fly:1,sp:1});burst([q.p[0],q.gy+.3,q.p[2]],6,q.gold?[1.5,1.1,.4]:[.8,1.2,1.5],6,.1,{up:1});ring(q.p[0],q.p[2],.2,q.r*1.05,.25,[.7,1.1,1.4],.7);addShake(.03);Sfx.play('hit')}}
  if(q.life>0&&swN<26){swN++;rigs.push({mesh:ms('fsword'),bones:boneAll(M.basis(q.p,q.dir||DOWN,[0,1,.01],q.sw===2?1.5:q.sz)),rim:1,ns:1,flash:q.gold?[.5,.32,.06]:null})}else if(q.life>0)swT(q,.5)}
 else{for(let j=0;j<3;j++)q.p[j]+=q.v[j]*d;G.spr(...q.p,q.s*(1+.15*S(q.t*20)),q.c,1);G.spr(...q.p,q.s*.45,[1.5,1.5,1.4],1);if(R()<.5)pt(q.p,[0,0,0],.3,q.s*.4,q.c,{a:.6});if(inCircle(q.p[0],q.p[2],q.r)&&Math.abs(q.p[1]-P.p[1]-1)<1.4){if(hurt(q.d,V.sub(q.p,q.v)))q.life=0}if(W().sdf(q.p[0],q.p[2])>1)q.life=0;if(q.life<=0)burst(q.p,8,q.c,4,.12)}
 if(q.life<=0)PR.splice(i,1)}}
let rigs=[];
function stepFX(dt,ed){ptQ=clamp(1.25-PT.length/620,.16,1);for(let i=LQ.length;i--;){const q=LQ[i];q.t-=dt;if(q.t<=0){LQ.splice(i,1);if(run)q.f()}}
 for(let i=FX.length;i--;){const f=FX[i],d=f.tele?ed:dt;f.t+=d;if(f.kill){FX.splice(i,1);continue}if(f.t>=f.T){FX.splice(i,1);f.end&&f.end();continue}G.lim(f.tele?1:0);f.draw(f,d);if(f.rig){const b=f.rig.bones,c=G.cam.p;if(!b||(b[12]-c[0])**2+(b[14]-c[2])**2>22){f.rig.fade=1;rigs.push(f.rig)}}}G.lim(0);
 for(let i=PT.length;i--;){const p=PT[i];p.l-=dt;if(p.l<=0){PT[i]=PT[PT.length-1];PT.pop();if(PF.length<PTM)PF.push(p);continue}const q=Math.exp(-p.dr*dt);p.v[0]*=q;p.v[1]=p.v[1]*q-p.g*dt;p.v[2]*=q;p.p[0]+=p.v[0]*dt;p.p[1]+=p.v[1]*dt;p.p[2]+=p.v[2]*dt;const k=p.l/p.L,s=p.st;G.spr(p.p[0],p.p[1],p.p[2],Math.max(.01,p.s*(p.k===3?1:.4+.6*k)+p.gr*(1-k)),p.c,p.a*Math.min(1,k*2),p.k,p.v[0]*s,p.v[1]*s,p.v[2]*s)}
 for(let i=GH.length;i--;){const g=GH[i];g.l-=dt;if(g.l<=0)GH.splice(i,1);else g.ghost=g.a0*g.l/g.L}
 for(let i=fl.length;i--;){fl[i].l-=dt;if(fl[i].l<=0)fl.splice(i,1)}}
// 环境：雾团、萤光、落叶（围绕镜头循环）
const amb=Array.from({length:110},(_,i)=>({a:R(),b:R(),c:R(),s:R(),k:i<30?3:i<86?0:2}));
function ambient(c,f){const e=G.env,g=smooth(200,280,c[2]),w=(v,o,s)=>((v-o)%s+s*1.5)%s-s/2;for(const q of amb){const t=T;if(q.k===3){const x=c[0]+w(q.a*70+t*.5,c[0],70),z=c[2]+w(q.b*70+t*.25,c[2],70),y=W().height(x,z)+.5+q.c*2;G.spr(x,y,z,3+q.s*4,sc(e.fog,1.5),(.035+.045*q.c)*(over==='menu'?1.3:1),3)}
 else if(q.k===0){const x=c[0]+w(q.a*44+S(t*.3+q.b*9)*1.5,c[0],44),z=c[2]+w(q.b*44+C(t*.25+q.a*9)*1.5,c[2],44),y=W().height(x,z)+.4+((q.c*7+t*(.15+.2*q.s)*(1+g))%(5+g*7)),tw=.5+.5*S(t*(1.5+q.s*2)+q.a*40);G.spr(x,y,z,.05+q.s*.06,over==='doom'?[1.8,.6,.15]:V.mix([.45,1.5,.7],[1.3,1.5,.45],g),tw)}
 else{const f2=8,y0=(q.c*f2-t*(.5+q.s*.4))%f2,x=c[0]+w(q.a*36+t*.9+S(t+q.b*9)*.8,c[0],36),z=c[2]+w(q.b*36+C(t*.8+q.a*7)*.8,c[2],36);G.spr(x,W().height(x,z)+(y0<0?y0+f2:y0),z,.09+.05*q.s,g>.5?[.45,.3,.08]:[.16,.24,.09],.9,2,(t*.25+q.a)%1+.05,0,0)}}}
// ===== 流程 =====
function resetArena(){E.length=PR.length=FX.length=PT.length=GH.length=trail.length=pend.length=LQ.length=0;fl=[];hit=0;slow=1;slowT=0;eSlowT=0;cine=null;node=null;World.w.lock=null;over=null}
const newRun=seed=>({seed,act:0,arts:[],eq:[null,null,null,null],tr:{},stat:{},relic:null,stones:0,stF:0,karma:0,hpk:0,buys:0,realm:0,kills:0,dmg:0,chain:0,time:0,cur:0,clr:0,revived:0,offer:null,rer:0,free:0});
const seedOf=a=>(run.seed+a*7919)>>>0;
function place(x,z){resetArena();hero();Object.assign(P,{p:[x,0,z],v:[0,0],yaw:0,st:'idle',t:0,combo:0,inv:0,cd:[0,0,0,0,0],cm:[1,1,1,1,1],dead:0,dy:0,spin:0,streak:0,boost:0,rush:0,chn:0,ek:0,sa:0,buf:0});World.move(P.p,.4);HA.reset(P.p,P.yaw);cam.yaw=0;cam.pitch=.2;cam.t=[P.p[0],P.p[1]+1.5,P.p[2]];cam.d=cam.dd=5.6;World.resetPal()}
function start(resume){Sfx.init();const s=resume&&store.get(RUNK,null);const seed=s?s.seed:(Date.now()^(R()*1e9))>>>0;run=newRun(seed);if(s)Object.assign(run,s);
 World.build(seedOf(run.act),run.act);rigOf('boss');
 if(s){for(const n of W().nodes){const d=s.nd[n.id]||0;n.done=!!(d&1);n.sealed=!!(d&2);n.got=!!(d&1);n.opened=!!(d&4);if(d&8)n.used=1}const n=W().nodes[run.cur];place(n.x,n.z-(n.type==='event'||n.altar?6:n.r*.4));calc();P.hp=Math.min(s.hp,ST.max);P.sh=0;afterLoad(n)}
 else{place(0,-5);meta.st.runs=(meta.st.runs||0)+1;run.stones=20*tal('缘','rich');if(tal('剑','seed'))give('art',0,1);if(tal('缘','bless'))give('trait',1,1);calc();P.hp=ST.max;P.sh=0;saveMeta()}
 P.dodge=ST.dn;mode='play';Sfx.mode(0);World.seal();UIx().enter('play');UIx().hud();if(!s)UIx().area('秘境入口','第一重　'+ACTS[0])}
// 读档：站在已清空的关口时，把卡池、宝箱、传送门摆回去
function afterLoad(n){if(run.offer&&n.done)n.orb={x:n.x,z:n.z-(n.altar?6.5:0),t:1};if(n.type==='chest'&&n.done&&!n.opened)n.chest={x:n.x,z:n.z+3,t:9};if(n.type==='boss'&&n.done)n.portal={x:n.x,z:n.z+9,t:9}}
function nextAct(){run.act++;run.cur=0;run.offer=null;const hp=P.hp;World.build(seedOf(run.act),run.act);place(0,-5);P.hp=Math.min(ST.max,hp+ST.max*.35);P.dodge=ST.dn;World.seal();mode='play';Sfx.mode(0);saveRun();UIx().hud();UIx().area('第'+'一二三'[run.act]+'重',ACTS[run.act])}
function saveRun(){if(!run)return;const nd={};for(const n of W().nodes)nd[n.id]=(n.done?1:0)|(n.sealed?2:0)|(n.opened?4:0)|(n.used?8:0);store.set(RUNK,{...run,hp:P.hp,nd})}
// 每关来什么妖：越往后种类越杂、数量越多，还会混进大个头和精英
function wavesOf(n){const s=n.s,r=RNG(run.seed+n.id*77+run.act*991),nest=n.type==='nest',out=[],K=s<2?['stump']:s<3?['stump','stump','flower']:s<5?['stump','flower','deer']:['stump','deer','deer','flower'];
 if(n.type==='elite'){const k=n.elite=r.pick(['snake','moss','golem']),o=[[{k}]];if(s>8)o[0].push({k:r.pick(['moss','snake'].filter(x=>x!==k))});if(s>3)o[0].push(...Array.from({length:3+(s>>2)},()=>({k:r.pick(K)})));if(s>12)o.push([{k:'golem'},{k:'moss'},...Array.from({length:5},()=>({k:r.pick(K)}))]);return o}
 const W2=n.type==='chest'?2:(n.altar||nest?4:3)+(s>13?1:0);for(let w=0;w<W2;w++){const c=Math.round((BAL.num[0]+BAL.num[1]*s)*(nest?1.35:1)*(.85+.15*w)),a=[];let fl=0;for(let i=0;i<c;i++){let k=r.pick(K);if(k==='flower'&&++fl>3)k='stump';a.push({k,big:s>4&&r()<.05+.012*s})}if(n.altar&&s>12&&w===W2-1)a.push({k:r.pick(['moss','snake'])});out.push(a)}return out}
const BAT={fight:1,nest:1,elite:1,chest:1,boss:1};
function enterNode(n){node=n;run.cur=n.id;if(BAT[n.type]){run.offer=null;for(const o of W().nodes)o.orb=null}UIx().hud();for(const o of W().nodes)if(o.row===n.row&&o!==n)o.sealed=1;
 if(BAT[n.type]){W().lock=n;World.seal();if(has('d_gold'))P.sh=Math.max(P.sh,ST.max*.25);Sfx.mode(n.type==='boss'?2:1);
  if(n.type==='boss'){if(run.act>1)cineBoss(n);else{const k=['snake','golem'][run.act];waves=[];waveI=0;UIx().banner(KINGS[k].n,'第'+'一二'[run.act]+'重 · 镇关之主');Sfx.play('roar');addShake(.6);pend.push({t:1.4,k,x:n.x,z:n.z+6,king:1})}return}
  waves=wavesOf(n);waveI=0;UIx().banner(n.name,n.type==='elite'?'精英 · '+FOES[n.elite].n:n.type==='nest'?'妖巢，数量众多':n.type==='chest'?'先清掉守宝的妖物':'群妖来袭');nextWave()}
 else{World.seal();UIx().area(n.name,n.type==='shop'?'泉水可回满气血，行商在此歇脚':'此地有机缘');saveRun()}}
function nextWave(){const w=waves[waveI++],n=node;w.forEach((q,i)=>{const a=i/w.length*6.283+R()*.6,r=FOES[q.k].elite?6:rr(5,n.r-2.5);pend.push({t:.35+i*.10,k:q.k,big:q.big,x:n.x+S(a)*r,z:n.z+C(a)*r})})}
function cineBoss(n){P.p[1]=W().height(P.p[0],P.p[2]);cine={t:0,T:6.4,n};spawn('boss',n.x,n.z+5,18,{yaw:PI,t:-.8});UIx().cine(1);Sfx.play('roar');P.yaw=Math.atan2(n.x-P.p[0],n.z+5-P.p[2])}
function bossDown(e){slowmo(.18,2.2);addShake(1.2);over=null;Sfx.play('slam');for(const q of E)if(q!==e&&!q.dead)kill(q);FX.forEach(f=>{if(f.tele)f.kill=1});for(let i=0;i<7;i++)setTimeout(()=>{if(run)burst([e.p[0]+rr(-4,4),e.p[1]+rr(2,16),e.p[2]+rr(-3,3)],40,[1.6,1.3,.5],9,.22,{g:-1.5,life:1.8})},i*350);meta.st.boss=(meta.st.boss||0)+1;meta.st.karma=Math.max(meta.st.karma||0,run.karma);clearT=0;setTimeout((r=>()=>run===r&&finish(true))(run),5200)}
function clearNode(){const n=node;n.done=1;W().lock=null;run.clr++;meta.st.nodes=(meta.st.nodes||0)+1;meta.st.far=Math.max(meta.st.far||0,n.s);Sfx.mode(0);Sfx.play('clear');slowmo(.35,.6);PR.forEach(q=>{if(q.own==='e')q.life=0});
 healPct(BAL.heal+.12*has('d_heal')+.04*tal('身','regen'));World.seal();if(P.rush){P.rush=0;calc()}
 run.rer=0;run.free=tal('缘','eye');run.offer=rollOffer(n);n.orb={x:n.x,z:n.z-(n.altar?6.5:0),t:0,auto:1};
 if(n.type==='chest')n.chest={x:n.x,z:n.z+3,t:0};if(n.type==='boss'){n.portal={x:n.x,z:n.z+9,t:0};if(!meta.open&&!meta.cleared){meta.open=1;later(.8,()=>UIx().flash('天赋已开启','回主界面，用攒下的道韵修行'))}}UIx().hud();saveMeta();saveRun()}
function healPct(k){const h=ST.max*k;P.hp=Math.min(ST.max,P.hp+h);UIx().num([P.p[0],P.p[1]+2.2,P.p[2]],'+'+Math.round(h),'heal');burst([P.p[0],P.p[1]+1,P.p[2]],14,[.5,1.4,.7],3,.12,{g:-2});UIx().hud()}
// ===== 功法卡 =====
// 品质随关卡抬升；精英、首领更好
function rollQ(b=0){const s=stageN(),lk=.05*tal('缘','luck')+b,x=(s-1)/17,w=[.66-.44*x,.27+.13*x,(.065+.20*x)*(1+lk*3),(.006+.085*x)*(1+lk*4)];w[0]=Math.max(.05,w[0]-lk*.6);let t=w.reduce((a,c)=>a+c,0)*R(),i=0;while((t-=w[i])>0&&i<3)i++;return i}
const tagW=()=>{const o={};for(const k in run.tr)if(TRAITS[k].tag)o[TRAITS[k].tag]=(o[TRAITS[k].tag]||0)+1.5;for(const k in run.stat)if(STATS[k].tag)o[STATS[k].tag]=(o[STATS[k].tag]||0)+Math.min(2,run.stat[k]/60);for(const id of run.eq)if(id)o[ARTS[id].tag]=(o[ARTS[id].tag]||0)+.6;return o};
const wpick=(L,f)=>{let t=0;const w=L.map(k=>{const x=f(k);t+=x;return x});t*=R();for(let i=0;i<L.length;i++)if((t-=w[i])<=0)return L[i];return L[L.length-1]};
function mk(kind,q,used={}){const tg=tagW(),b=k=>1+.16*(tg[k]||0);
 if(kind==='art'){const L=Object.keys(ARTS).filter(k=>!used[k]);if(!L.length)return null;const id=wpick(L,k=>{const own=run.arts.some(a=>a.id===k);return(run.eq.includes(k)?3.2:own?1.3:run.arts.length<4?2.6:.5)*b(ARTS[k].tag)});used[id]=1;return{kind,id,q,up:[1,2,3,5][q]}}
 if(kind==='trait'){const ok=k=>!used[k]&&(run.tr[k]||0)<(TRAITS[k].m||1);let L=Object.keys(TRAITS).filter(k=>ok(k)&&TRAITS[k].q===Math.max(1,q));if(!L.length)L=Object.keys(TRAITS).filter(ok);if(!L.length)return mk('stat',q,used);const id=wpick(L,k=>TRAITS[k].tag?b(TRAITS[k].tag):.7);used[id]=1;return{kind,id,q:TRAITS[id].q}}
 const L=Object.keys(STATS).filter(k=>!(STATS[k].min>q)&&!used[k+q]);const id=wpick(L.length?L:['atk'],k=>k==='atk'?1.5:STATS[k].tag?b(STATS[k].tag):.8);used[id+q]=1;return{kind:'stat',id,q,v:STATS[id].v[q]}}
function rollOffer(n,shop){const out=[],used={},b=n&&(n.type==='elite'?.35:n.type==='boss'?.8:n.type==='nest'?.12:0)||(shop?.25:0),N=6,need=run.arts.length<2?3:run.arts.length<4?2:1;for(let i=0;i<N;i++){const q=rollQ(b);const c=mk(i<need?'art':R()<.60?'stat':q>0&&R()<.75?'trait':R()<.5?'art':'stat',q,used);if(c)out.push(c)}
 if(!shop&&P.hp<ST.max*.6&&R()<.7)out[out.length-1]={kind:'pill',id:'pill',q:0};if((b>.3)&&!out.some(c=>c.q>1)){const c=mk(R()<.5?'trait':'stat',2,used);out[3]=c}
 for(const c of out)c.price=priceOf(c);return out.sort((a,c)=>(a.kind==='art'?0:a.kind==='trait'?1:2)-(c.kind==='art'?0:c.kind==='trait'?1:2))}
const owned=c=>c.kind==='stat'?(run.cnt||{})[c.id]||0:c.kind==='art'?(run.arts.find(a=>a.id===c.id)?.lv||0)*.6:0;
function priceOf(c){const s=stageN();return Math.round(BAL.price[c.q]*(1+BAL.pl*(s-1))*(1+BAL.own*Math.min(15,owned(c)))*(c.kind==='trait'?1.25:c.kind==='pill'?1.3:c.kind==='relic'?1.1:1))}
const rerCost=()=>run.free>0?0:Math.round(BAL.rer*(1+BAL.pl*(stageN()-1))*BAL.rek**run.rer);
function reroll(){const c=rerCost();if(run.stones<c)return false;if(run.free>0)run.free--;else{run.stones-=c;run.rer++}run.offer=rollOffer(W().nodes[run.cur]);UIx().hud();saveRun();return true}
// 拿到一张卡。返回质变信息，界面用来报喜
function take(c){let ev=null;const o=ST.max;if(c.kind==='stat'){run.stat[c.id]=(run.stat[c.id]||0)+c.v;run.cnt=run.cnt||{};run.cnt[c.id]=(run.cnt[c.id]||0)+1}
 else if(c.kind==='trait')run.tr[c.id]=(run.tr[c.id]||0)+1;
 else if(c.kind==='pill')healPct(.4);
 else if(c.kind==='relic'){if(run.relic&&run.relic.id===c.id)run.relic.lv+=c.up;else{run.relic={id:c.id,lv:(run.relic?Math.max(1,run.relic.lv-1):0)+c.up};P.cd[4]=0}}
 else{let a=run.arts.find(a=>a.id===c.id);const t0=a?TR(a.lv):0;if(!a){a={id:c.id,lv:0};run.arts.push(a);const i=run.eq.indexOf(null);if(i>=0)run.eq[i]=a.id}a.lv+=c.up;if(TR(a.lv)>t0&&TR(a.lv)>0)ev=[ARTS[a.id],TR(a.lv)]}
 run.buys++;calc();if(ST.max>o)P.hp+=ST.max-o;P.hp=Math.min(P.hp,ST.max);const RB=[6,14,24,36,50];let rl=0;while(rl<5&&run.buys>=RB[rl])rl++;const up=rl>run.realm;run.realm=rl;Sfx.play(ev||up?'up':'pick');UIx().hud();return{ev,up}}
function give(kind,q,quiet){const c=kind==='any'?mk(pickA(['art','stat','stat','trait']),q):mk(kind,q);if(c){const o=take(c);if(!quiet)UIx().got(c,o)}return c}
const pickA=L=>L[R()*L.length|0];
function equip(i,id){const j=run.eq.indexOf(id);if(j>=0){run.eq[j]=run.eq[i];const t=P.cd[j];P.cd[j]=P.cd[i];P.cd[i]=t}else P.cd[i]=Math.max(P.cd[i],W().lock?3:0);run.eq[i]=id;UIx().hud()}
const relicCard=q=>({kind:'relic',id:pickA(Object.keys(RELICS)),q,up:[1,1,2,3][q]});
const API={hurtPct:k=>{P.hp=Math.max(1,P.hp-ST.max*k);UIx().hud()},karma:k=>{run.karma=Math.max(0,run.karma+k);UIx().hud()},healPct,maxPct:k=>{run.hpk+=k;calc();UIx().hud()},stones,S:n=>Math.round(n*(1+BAL.pl*(stageN()-1))),pay:n=>{if(run.stones<n)return false;run.stones-=n;UIx().hud();return true},give:(k,q)=>give(k,q),relic:n=>UIx().relics(relics3(n)),gamble(){if(R()<.5){UIx().toast('荣！灵石翻倍，+'+run.stones);stones(run.stones)}else{UIx().toast('枯。灵石归于尘土');run.stones=0;UIx().hud()}},upgrade(n){const l=run.arts;if(!l.length){give('art',1);return}const w=pickA(run.eq.filter(Boolean)),a=l.find(a=>a.id===w)||l[0];const c={kind:'art',id:a.id,q:n>1?2:0,up:n},o=take(c);UIx().got(c,o)}};
const relics3=b=>{const L=Object.keys(RELICS).sort(()=>R()-.5);if(run.relic){const i=L.indexOf(run.relic.id);if(i>1){L.splice(i,1);L.unshift(run.relic.id)}}return L.slice(0,3).map(id=>{const q=Math.min(3,rollQ(.3)+(b||0));return{kind:'relic',id,q,up:[1,1,2,3][q]}})};
function interact(){const n=near2;if(!n)return;if(n.k==='shop')UIx().shop();else if(n.k==='event')UIx().event(n.n);else if(n.k==='cards')UIx().cards();else if(n.k==='chest'){const q=n.n;q.opened=1;q.chest.o=.001;Sfx.play('up');const v=API.S(28+R()*14);stones(v);burst([q.chest.x,q.chest.z?W().height(q.chest.x,q.chest.z)+1:1,q.chest.z],40,EL.gold,7,.14,{up:1,g:5});later(.5,()=>UIx().relics(relics3(q.s>9?1:0),'宝箱里有 '+v+' 灵石，还有一件法宝'))}else if(n.k==='well'){n.n.used=1;healPct(1);Sfx.play('up');UIx().toast('泉水入喉，气血回满');saveRun()}}
let near2=null;
function endEvent(n){n.done=1;n.used=1;run.cur=n.id;meta.st.nodes=(meta.st.nodes||0)+0;World.seal();saveRun()}
function finish(win){if(!run||mode==='end')return;const s=stageN();let dao=run.clr*7+Math.round(run.kills*.15)+(win?120+run.karma*20:0);const first=win&&!meta.cleared&&!meta.open;if(win)meta.open=1;meta.dao+=dao;if(win){meta.cleared=(meta.cleared||0)+1;if(!meta.best2||run.time<meta.best2)meta.best2=Math.round(run.time)}meta.st.chain=Math.max(meta.st.chain||0,run.chain);const got=checkAch();store.set(RUNK,null);saveMeta();mode='end';Sfx.mode(0);UIx().result(win,{dao,first,got,run,s,node:W().nodes[run.cur].name})}
function checkAch(){const got=[];for(const[id,n,,L]of ACH){let c=meta.ach[id]||0;while(c<3&&(meta.st[id]||0)>=L[c]){meta.dao+=TREW[c];c++;got.push([n,TIER[c-1],TREW[c-1]])}meta.ach[id]=c}if(got.length)saveMeta();return got}
function menu(){run=null;mode='menu';cam.my=cam.mp=0;cam.mz=1;if(!World.w||World.w.seed!==MSEED)World.build(MSEED,0);resetArena();hero();Object.assign(P,{p:[0,0,-3],v:[0,0],yaw:-2.6,st:'idle',dead:0,dy:0,spin:0,flash:0});World.move(P.p,.4);HA.reset(P.p,P.yaw);World.resetPal();Sfx.mode(0);UIx().enter('menu')}
const MSEED=20261;let view=null;
function setView(v){const pk=view&&view.k;view=v;if((v&&v.k==='boss')!==(pk==='boss'))World.resetPal();if(v){v.rig=rigOf(v.k);v.yaw=.55;v.e={k:v.k,def:FOES[v.k]||{s:1},p:[0,0,0],yaw:0,st:'move',t:0,ph:0,rig:v.rig,s:{frz:0},stun:0,mv:0,h:2,n:0,kick:0,air:0,side:1};if(v.k==='boss')v.e.an=new BossAnim(v.rig.mesh,FOES.boss.s);if(MD[v.k].snake)v.e.chain=Array.from({length:MD[v.k].N},(_,i)=>[S(i*.5)*1.4,0,-i*.55])}}
// ===== 主循环 =====
function step(dt){T+=dt;rigs=[];const FR={rigs,chunks:[],schunks:[],tiles:[]};World.step(dt);
 let c,focus=0,rad=30;
 if(mode==='menu'||mode==='view'){const p=P.p;ST=ST.atk?ST:{aspd:1};P.t+=dt;
  if(view){const v=view,bn=v.k==='boss'?W().nodes[W().nodes.length-1]:null,o=bn?[bn.x,0,bn.z+3]:[0,0,-3],e=v.e;o[1]=W().height(o[0],o[2]);v.yaw+=dt*.25*(v.drag?0:1);e.p=o.slice();e.ph+=dt;e.yaw=0;poseE(e,dt,{p:[o[0]+3,0,o[2]+17]});const[d,h]=FOES[v.k].view,as=G.w/G.h,land=as>1;const D=d*(land?1.05:1.3/Math.min(1,as*1.75))*(v.z||1);const y=v.yaw,pi=.12+(v.p||0);rigs.push({mesh:v.rig.mesh,bones:e.an?e.an.bp.mat:v.rig.mat,rim:v.lock?0:.8,moss:.6,flash:v.lock?[-99,-99,-99]:null,em:v.lock?0:v.k==='boss'?3.6:2.4,wave:.04,cloth:[.02,0,.02]});
   const t=[o[0],o[1]+h,o[2]];G.cam.fov=.85;G.cam.p=[t[0]+S(y)*C(pi)*D,Math.max(t[1]+S(pi)*D,W().height(t[0]+S(y)*D,t[2]+C(y)*D)+.4),t[2]+C(y)*C(pi)*D];const off=land?0:-D*.1;t[1]+=off;G.cam.p[1]+=off*.6;if(land){const s=D*.3;const r=[C(y),0,-S(y)];t[0]-=r[0]*s*-1;t[2]-=r[2]*s*-1;G.cam.p[0]+=r[0]*s;G.cam.p[2]+=r[2]*s}G.cam.t=t;c=o;focus=D-2;G.push(G.cam.p[0],G.cam.p[2],4.5,1);v.D=D;v.o=o}
  else{poseP(dt,{calm:1});rigs.push(...heroRigs({rim:1.7}));const land=G.w/G.h>1,h=W().height(0,-3);cam.mzs=damp(cam.mzs,cam.mz,9,dt);cam.mys=damp(cam.mys,cam.my,12,dt);cam.mps=damp(cam.mps,cam.mp,12,dt);const Z=cam.mzs,near=1-smooth(.22,.95,Z),y=PI+.28+S(T*.12)*.12*Z+cam.mys,D=(land?4.3:5.0)*Z,ty=lerp(land?1.7:1.62,1.735,near),pi=lerp(land?-.128:-.124,-.02,near)+cam.mps;G.cam.fov=lerp(.9,.62,near);const tx=land?1.5*Z:0,rx=[C(y),0,-S(y)];G.cam.t=[p[0]-rx[0]*tx,h+ty,p[2]-rx[2]*tx];G.cam.p=[G.cam.t[0]+S(y)*C(pi)*D,Math.max(h+ty+S(pi)*D+S(T*.2)*.05*Z,W().height(G.cam.t[0]+S(y)*C(pi)*D,G.cam.t[2]+C(y)*C(pi)*D)+.3),G.cam.t[2]+C(y)*C(pi)*D];G.push(G.cam.p[0],G.cam.p[2],1.6,.9);c=p;focus=Math.max(.1,D-1)}
  over=view&&view.k==='boss'?null:'menu';World.envAt(view?view.o[2]:-3,dt)}
 else{
  let d=dt;if(mode==='panel'||mode==='end'&&!P.dead)d=0;if(hit>0){hit-=dt;d*=.05}if(slowT>0){slowT-=dt;d*=slow}if(eSlowT>0)eSlowT-=d;eDt=d*(eSlowT>0?eSlow:1);const live=mode==='play';if(live&&d&&!cine)run.time+=dt;
  if(cine){cine.t+=dt;if(cine.t>cine.T){cine=null;UIx().cine(0);cam.yaw=P.yaw;cam.pitch=-.02;cam.idle=9;UIx().boss(E.find(e=>e.def.boss))}else if(cine.t>2.6&&!cine.b){cine.b=1;UIx().banner('千年树妖','秘境里最后一棵树')}if(cine&&cine.t<3.4)addShake(.03)}
  if(d){stepP(d);let al=0;for(const e of E)if(!e.dead)al++;for(let i=pend.length;i--;){const q=pend[i];q.t-=d;if(q.t<=0&&al<BAL.maxE){al++;pend.splice(i,1);spawn(q.k,q.x,q.z,node?node.s:1,{king:q.king,big:q.big})}}for(const e of E.slice())stepE(e,eDt);flow(d)}
  poseP(d);rigs.push(...heroRigs({rim:1.7,flash:P.flash>0?[P.flash*1.3,P.flash*.16,P.flash*.10]:P.boost>0?[.05,.14,.19]:null}));
  if(P.sh>0)G.spr(P.p[0],P.p[1]+1,P.p[2],1.5,[.5,1,.8],.13+.04*S(T*5));
  for(let i=E.length;i--;){const e=E[i];if(!e.dead||e.an)poseE(e,e.an?eDt:eDt||.0001);else root(e);const dis=e.dead?clamp(e.dt/(e.def.boss?4.5:e.def.elite?1.8:.9),0,1):0;if(dis>=1){E.splice(i,1);continue}const f=e.flash*e.flash*(e.def.boss?.42:1),fz=e.s.frz>0,ti=e.s.burn>0?[.12,.028,0]:e.s.chill>0?[.01,.07,.12]:[0,0,0];e.k2=damp(e.k2||0,e.ph2&&!e.dead?1:0,2,dt);const tl=e.k2;rigs.push({mesh:e.rig.mesh,bones:e.an?e.an.bp.mat:e.rig.mat,rim:e.def.boss?1.15:1.0,moss:.55,fade:e.def.boss?.55:e.def.elite?.8:0,emt:e.an?[lerp(1,3.4,tl),lerp(1,.50,tl),lerp(1,.22,tl)]:null,flash:fz?[.10+f*.3,.30+f*.35,.48+f*.4]:[ti[0]+f*.75,ti[1]+f*.58,ti[2]+f*.36],dis:dis||0,wave:fz?0:.05,em:e.def.boss?(e.dead?4*(1-Math.min(1,e.dt/2.5)):(e.ph2?5:3.6)+S(T*2.4)*.9+(e.st==='wind'?1.6:0)):e.st==='wind'?7:4});
   if(!e.dead&&!e.def.elite&&e.hp<e.max)hpbar(e);if(e.beam&&!e.dead){const[o,a,b]=e.beam,rt=G.cam.r;for(const w of[.9,.4]){const col=w>.5?[1.8,.9,.2]:[2,1.7,1];G.quad(V.sub(o,V.mul(rt,w*.6)),V.add(o,V.mul(rt,w*.6)),V.add(a,V.mul(rt,w)),V.sub(a,V.mul(rt,w)),col,.8,[8]);const s=[C(e.ay)*w*1.5,0,-S(e.ay)*w*1.5];G.quad(V.sub(a,s),V.add(a,s),V.add(b,s),V.sub(b,s),col,.95,[8])}}
   if(e.an&&!e.dead&&e.st!=='rise'){const o=e.orb,c=V.mix([.35,1.4,.5],[1.5,.65,.18],tl),f=V.add(o,[S(e.yaw)*1.6,.2,C(e.yaw)*1.6]),b=e.ak==='beam'&&(e.st==='wind'||e.st==='act')?1+Math.min(1,e.t):1;G.spr(...f,1.9*b,c,.16*b);G.pts[1].p=V.add(o,[S(e.yaw)*4,-1.5,C(e.yaw)*4]);G.pts[1].k=2.2*b;G.pts[1].c=c;if(R()<.25)pt([o[0]+rr(-1.5,1.5),o[1]+rr(-1.5,1.5),o[2]+rr(-1.5,1.5)],[0,1.2,0],1.6,.12,c,{dr:.3})}}
  stepPR(d||0,eDt);stepFX(d||0,eDt);camera(dt);c=P.p;focus=cam.d;rad=E.some(e=>e.def.boss)?40:30;World.envAt(P.p[2],dt,over==='menu'?null:over)}
 if(mode!=='menu'&&mode!=='view')ambientProps(dt);
 G.setCam();ambient(c||P.p);World.collect(FR,c,view?60:98);if(view){const e=G.cam.p,t=view.o,dx=t[0]-e[0],dz=t[2]-e[2],l=Math.hypot(dx,dz)||1,cl=(x,z,r)=>((x-e[0])*dx+(z-e[2])*dz)/l>l-(view.k==='boss'?9:3)-r;FR.chunks=FR.chunks.filter(q=>cl(q.x,q.z,-q.R*.4));}
 const L=fl[fl.length-1];if(L){G.pts[0].p=L.p;G.pts[0].k=L.k*L.l/.3/(1+G.load/140);G.pts[0].c=L.c}else{const b=E.find(e=>e.def.boss&&!e.dead);if(b){const a=Math.atan2(P.p[0]-b.p[0],P.p[2]-b.p[2]);G.pts[0].p=[b.p[0]+S(a)*9,b.p[1]+9,b.p[2]+C(a)*9];G.pts[0].k=7;G.pts[0].c=b.ph2?[1.2,.5,.3]:[.95,.85,.6]}else G.pts[0].k=0}
 let nb=null,bd=400;for(const n of W().props){if(n.key==='lan'){const q=(n.x-c[0])**2+(n.z-c[2])**2;if(q<bd){bd=q;nb=n}}}if(nb){G.pts[2].p=[nb.x,nb.y+1.6,nb.z];G.pts[2].k=5;G.pts[2].c=[1.3,.75,.3]}else G.pts[2].k=0;
 Object.assign(FR,{ghosts:mode==='menu'?[]:GH,center:c,rad,fd:focus});G.frame(FR,T)}
function hpbar(e){const p=[e.p[0],e.p[1]+e.h+.45+(e.air||0),e.p[2]],r=G.cam.r,u=G.cam.u,w=.55,q=(x,y)=>V.add(p,V.add(V.mul(r,x),V.mul(u,y))),k=clamp(e.hp/e.max,0,1);G.over.push(()=>{const B=(a,b,h,c)=>G.quad(q(a,-h),q(b,-h),q(b,h),q(a,h),c,.92,[0,0,0,1]);B(-w-.03,w+.03,.075,[.02,.03,.03]);B(-w,-w+2*w*k,.045,[.95,.3,.2])});G.vert(p,[0,0,0],0,0,0,[0]);G.vert(p,[0,0,0],0,0,0,[0]);G.vert(p,[0,0,0],0,0,0,[0])}
let tur=null;
function ambientProps(dt){for(const n of W().nodes){const d=Math.hypot(n.x-P.p[0],n.z-P.p[2]);if(n.type==='shop'&&d<90){tur=tur||rigOf('turtle');tur.ease(1,S(T*.8)*.08,S(T*.5)*.25,0,.1);tur.off[0][1]=S(T*1.2)*.03;tur.solve(M.trs(n.x-3.6,n.h,n.z+2.5,0,Math.atan2(P.p[0]-n.x+3.6,P.p[2]-n.z-2.5)*.35+PI*.75,0,1.25));rigs.push({mesh:tur.mesh,bones:tur.mat,rim:.4,wave:.05})}
 if(n.chest){const o=n.chest,y=W().height(o.x,o.z);o.t+=dt;if(o.o)o.o=Math.min(1,o.o+dt*2.4);const k=Math.min(1,o.t*3),oy=y-(1-k)*1.4,q=o.o||0;rigs.push({mesh:ms('chest'),bones:boneAll(M.trs(o.x,oy,o.z,0,0,0,1.3)),rim:.7,ns:0});rigs.push({mesh:ms('lid'),bones:boneAll(M.trs(o.x,oy+.62*1.3,o.z+.42*1.3,q*(2-q)*1.9,0,0,1.3)),rim:.7});if(n.opened&&q>.2)G.spr(o.x,y+1,o.z,1.5,EL.gold,.35);if(!n.opened){G.spr(o.x,y+1.2,o.z,1.7,EL.gold,.30+.1*S(T*3));decal(o.x,o.z,y+.1,1.9,0,EL.gold,.5,[7,1])}}
 if(n.portal){const o=n.portal,y=W().height(o.x,o.z);o.t+=dt;const k=Math.min(1,o.t*.8),c=[.55,1.2,1.5],rt=G.cam.r;decal(o.x,o.z,y+.13,2.4*k,0,c,.95,[7,2]);for(const w of[1.5,.8])G.quad([o.x-rt[0]*w,y,o.z-rt[2]*w],[o.x+rt[0]*w,y,o.z+rt[2]*w],[o.x+rt[0]*w,y+16*k,o.z+rt[2]*w],[o.x-rt[0]*w,y+16*k,o.z-rt[2]*w],c,.24,[8],0);if(R()<.6)pt([o.x+rr(-1.6,1.6),y+.2,o.z+rr(-1.6,1.6)],[0,3,0],1.1,.12,c,{dr:0})}
 if(n.orb){n.orb.t+=dt;const o=n.orb,y=W().height(o.x,o.z)+1.3+S(T*2)*.12,c=[1.1,1.0,.55];rigs.push({mesh:ms('orb'),bones:boneAll(M.trs(o.x,y,o.z,T*.7,T*1.3,0,1.15)),flash:sc(c,.6),rim:1,em:2,ns:1});G.spr(o.x,y,o.z,1.7,c,.55);const rt=G.cam.r,w=.55;G.quad([o.x-rt[0]*w,y-1,o.z-rt[2]*w],[o.x+rt[0]*w,y-1,o.z+rt[2]*w],[o.x+rt[0]*w,y+12,o.z+rt[2]*w],[o.x-rt[0]*w,y+12,o.z-rt[2]*w],c,.5,[8],0);decal(o.x,o.z,y-1.15,1.6,0,c,.8,[7,1]);if(R()<.4)pt([o.x+rr(-.6,.6),y-1,o.z+rr(-.6,.6)],[0,1.6,0],1,.09,c,{dr:0})}}}
function flow(dt){near2=null;if(P.dead)return;const w=W();
 if(!node||node.done){for(const n of w.nodes){if(n.done&&n.type!=='shop'||n.sealed)continue;const d=Math.hypot(n.x-P.p[0],n.z-P.p[2]);if(d<n.r-(n.type==='boss'?5:3.2)&&node!==n){if(n.type==='shop'&&n.vis)continue;n.vis=1;enterNode(n);break}}}
 if(node&&!node.done&&w.lock===node&&!(node.type==='boss'&&run.act>1)){let al=0,el=0;for(const e of E)if(!e.dead){al++;if(e.def.elite)el=1}
  if(!pend.length&&waveI<waves.length&&al<=(el?0:2)){clearT+=dt;if(clearT>.35){clearT=0;UIx().toast('第 '+(waveI+1)+' / '+waves.length+' 波');nextWave()}}
  else if(!pend.length&&!al){clearT+=dt;if(clearT>.55){clearT=0;clearNode()}}else clearT=0}
 for(const n of w.nodes){if(n.orb&&run.offer){if(n.orb.auto&&n.orb.t>1.15&&(!PR.some(q=>q.gem)||n.orb.t>2.6)){n.orb.auto=0;UIx().cards()}else if(!n.orb.auto&&Math.hypot(n.orb.x-P.p[0],n.orb.z-P.p[2])<2.6)near2={k:'cards',n,t:'功法卡'}}
  if(n.chest&&!n.opened&&Math.hypot(n.chest.x-P.p[0],n.chest.z-P.p[2])<3.2)near2={k:'chest',n,t:'开宝箱'};
  if(n.portal&&n.portal.t>1&&Math.hypot(n.portal.x-P.p[0],n.portal.z-P.p[2])<1.9&&!n.portal.go){n.portal.go=1;UIx().gate(()=>{if(W().nodes.includes(n)&&mode==='play')nextAct();else n.portal.go=0})}
  if(n.type==='event'&&!n.used&&!n.sealed&&Math.hypot(n.x-P.p[0],n.z+1-P.p[2])<5)near2={k:'event',n,t:'探查'};
  if(n.type==='shop'){if(Math.hypot(n.x-3.6-P.p[0],n.z+2.5-P.p[2])<4.6)near2={k:'shop',n,t:'交易'};if(!n.used&&Math.hypot(n.well[0]-P.p[0],n.well[1]-P.p[2])<4)near2={k:'well',n,t:'饮泉'}}}
 UIx().act(near2&&near2.t)}
function camera(dt){cam.idle+=dt;const land=G.w/G.h>1,boss=E.find(e=>e.def.boss),mv=Math.hypot(P.v[0],P.v[1]);
 if(cine){const t=cine.t,n=cine.n,k=smooth(0,5.6,t),a=P.yaw,b=[P.p[0]-S(a)*lerp(3.6,5.2,k)+C(a)*lerp(1.4,0,k),P.p[1]+lerp(.75,land?1.45:1.2,k),P.p[2]-C(a)*lerp(3.6,5.2,k)-S(a)*lerp(1.4,0,k)],h=smooth(.3,3.6,t);b[1]=Math.max(b[1],W().height(b[0],b[2])+.6);for(const[u,r]of[[0,3.4],[.4,2.6],[.75,2.0]])G.push(lerp(b[0],P.p[0],u),lerp(b[2],P.p[2],u),r,1);G.cam.p=b;G.cam.t=[lerp(P.p[0],n.x,.35),P.p[1]+lerp(2.2,land?6.8:6.2,h),lerp(P.p[2],n.z,.6)];G.cam.fov=land?1.12:1.3;cam.t=[P.p[0],P.p[1]+1.6,P.p[2]]}
 else{const nd=boss&&!boss.dead?clamp(15-dist(P.p,boss.p),0,10):0;let D=boss?(land?8.8:9.6)+nd*.52:node&&!node.done&&W().lock?6.9:5.9,up=0;if(boss&&!boss.dead){const a=Math.atan2(boss.p[0]-P.p[0],boss.p[2]-P.p[2]);up=(land?1.5:1.7)+nd*.05;if(cam.idle>1.1)cam.yaw=dampA(cam.yaw,a,1.6,dt),cam.pitch=damp(cam.pitch,.03+nd*.019,1.2,dt)}
  else if(cam.idle>1.6&&mv>2&&P.st==='run'){const d=wrapA(P.yaw-cam.yaw);if(Math.abs(d)<2.3)cam.yaw+=d*(1-Math.exp(-.75*dt));if(!W().lock)cam.pitch=damp(cam.pitch,.17,.6,dt)}
  cam.rs=damp(cam.rs,P.st==='idle'&&HA.idle>4.5&&!W().lock&&!boss?1:0,cam.rs>.02&&P.st!=='idle'?4:.8,dt);D*=1-.40*cam.rs;cam.dd=damp(cam.dd,D*cam.zoom,3,dt);cam.up=damp(cam.up,up,2.5,dt);const h=[P.p[0],P.p[1]+1.45,P.p[2]];for(let i=0;i<3;i++)cam.t[i]=damp(cam.t[i],h[i],i===1?9:16,dt);
  const y=cam.yaw,p=cam.pitch,dir=[-S(y)*C(p),S(p),-C(y)*C(p)];let d=cam.dd;for(let s=1;s<=8;s++){const q=cam.dd*s/8,X=cam.t[0]+dir[0]*q,Z=cam.t[2]+dir[2]*q,Y=cam.t[1]+dir[1]*q;if(Y<W().height(X,Z)+.35&&p>.3){d=Math.max(1.8,q-.6);break}}cam.d=damp(cam.d,d,d<cam.d?14:4,dt);
  const c=V.add(cam.t,V.mul(dir,cam.d));c[1]=Math.max(c[1],W().height(c[0],c[2])+.38);const t=cam.t.slice();t[1]+=cam.up+.12;G.cam.p=c;G.cam.t=t;G.cam.fov=damp(G.cam.fov,(land?1.0:1.18)+(boss&&!boss.dead?.10:0)+(P.st==='dodge'?.07:0),8,dt)}
 shake=Math.max(0,shake-dt*2.2);if(shake>0){const s=shake*shake*.35;for(let i=0;i<3;i++){const o=S(T*47+i*31)*s*(i===2?.5:1);G.cam.p[i]+=o;G.cam.t[i]+=o*.7}}}
cam.zoom=1;Object.assign(cam,{my:0,mp:0,mz:1,mys:0,mps:0,mzs:1,rs:0});
return{step,start,menu,setView,inp,cam,P,E,FX,PR,PT,interact,take,give,equip,slotOf,artAt,priceOf,rerCost,reroll,rollOffer,relicCard,stageN,API,endEvent,finish,checkAch,saveRun,calc,spawn,cast,clearNode,nextAct,fmt,get mode(){return mode},set mode(m){mode=m},get run(){return run},get node(){return node},get ST(){return ST},get view(){return view},get cine(){return cine},hurt,strike,near,kill,abandon(){finish(false)},hasRun:()=>!!store.get(RUNK,null)}
})();
