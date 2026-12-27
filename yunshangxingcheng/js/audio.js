// 声音：全部代码合成，没有音频文件。开机时把每种声音算成几份略有不同的小样本，播放时随机挑
// Snd.step(地面, 力度, 左右)   地面：grass dirt stone water wood metal
// Snd.play(名字, {v 音量, r 音高, pan, dl 延迟})   Snd.tick(每帧状态)   Snd.setOn(true/false)
const SR=44100;
const Synth=(()=>{
  const R=rng(2024),rn=(a,b)=>a+(b-a)*R(),W=()=>R()*2-1;
  const mk=(sec,f)=>{const d=new Float32Array(sec*SR|0);f(d);return d};
  // 一小粒带通噪声：很多粒叠起来才像草叶、沙砾，而不是一声"嚓"
  const grain=(d,t,len,f,q,a)=>{const n=len*SR*5|0,o=t*SR|0,r=Math.exp(-Math.PI*f/q/SR),c=2*r*Math.cos(TAU*f/SR),g=(1-r)*2.2;let y1=0,y2=0;for(let i=0;i<n&&o+i<d.length;i++){const e=Math.exp(-i/(len*SR))*Math.min(1,i/28);const y=W()*g*e+c*y1-r*r*y2;y2=y1;y1=y;if(o+i>=0)d[o+i]+=y*a}};
  // 低频闷响：脚掌的重量
  const thud=(d,t,f,len,a,lp=.02)=>{const o=t*SR|0,n=len*SR*5|0;let ph=0,l=0;for(let i=0;i<n&&o+i<d.length;i++){const e=Math.exp(-i/(len*SR))*Math.min(1,i/90);ph+=TAU*f*(1+.5*Math.exp(-i/(.012*SR)))/SR;l+=(W()-l)*lp;d[o+i]+=(Math.sin(ph)*.6+l*2.4)*e*a}};
  // 水滴：音高往上翘的小泡
  const drop=(d,t,f0,f1,len,a)=>{const o=t*SR|0,n=len*SR*4|0;let ph=0;for(let i=0;i<n&&o+i<d.length;i++){const u=i/(len*SR);ph+=TAU*(f0+(f1-f0)*Math.min(1,u))/SR;d[o+i]+=Math.sin(ph)*Math.exp(-u*1.6)*Math.min(1,i/40)*a}};
  // 水的哗声：带通中心慢慢移动的噪声
  const wash=(d,t,len,f0,f1,q,a,att=.02)=>{const o=t*SR|0,n=len*SR|0;let lo=0,bp=0;for(let i=0;i<n&&o+i<d.length;i++){const u=i/n,f=2*Math.sin(Math.PI*(f0*Math.pow(f1/f0,u))/SR),e=Math.min(1,i/(att*SR))*Math.pow(1-u,2.2);lo+=f*bp;const hi=W()-lo-bp/q;bp+=f*hi;d[o+i]+=bp*e*a}};
  // 草叶摩擦：噪声连过三道低通，再用慢起伏的随机包络打散成一丛丛
  const brushy=(d,t,att,dec,fc,a,rate)=>{const o=t*SR|0,n=(att+dec*5)*SR|0,k=1-Math.exp(-TAU*fc/SR),kh=1-Math.exp(-TAU*170/SR),km=1-Math.exp(-TAU*rate/SR);let x=0,y=0,z=0,h=0,m=0,m2=0;for(let i=0;i<n&&o+i<d.length;i++){const u=i/SR,e=u<att?.5-.5*Math.cos(Math.PI*u/att):Math.exp(-(u-att)/dec);x+=(W()-x)*k;y+=(x-y)*k;z+=(y-z)*k*1.6;h+=(z-h)*kh;m+=(W()-m)*km;m2+=(m-m2)*km;d[o+i]+=(z-h)*e*a*Math.max(.25,1+m2*22)*3}};
  const fin=(d,pk)=>{let m=0;for(const v of d)m=Math.max(m,Math.abs(v));const k=pk/(m||1),n=d.length;for(let i=0;i<n;i++)d[i]*=k*Math.min(1,(n-i)/600);return d};
  const V={
    // 草地：一声"沙"——软布一样的气声，先踩下去，再拨开；没有尖声，也没有会响的音高
    grass:()=>mk(.40,d=>{brushy(d,0,.022,.050,2700*rn(.86,1.14),1,60);brushy(d,rn(.085,.12),.045,.060,1900*rn(.86,1.14),.50,42);thud(d,.004,rn(58,70),.026,.13,.012)}),
    dirt:()=>mk(.30,d=>{thud(d,0,rn(84,108),.026,1.0,.05);wash(d,0,.10,900,420,.8,.55,.004);const n=rn(7,12)|0;for(let i=0;i<n;i++)grain(d,rn(.01,.15),rn(.002,.007),rn(1300,3600),rn(2,4),rn(.12,.5))}),
    stone:()=>mk(.26,d=>{const f=rn(.92,1.08);grain(d,0,.0035,1750*f,3,1.5);grain(d,.001,.006,820*f,3.5,1.2);thud(d,0,150*f,.020,.60,.08);grain(d,rn(.055,.075),.005,2300*f,2.4,.50);wash(d,.002,.13,2100,1200,.9,.30,.006)}),
    wood:()=>mk(.30,d=>{const f=rn(.92,1.08);grain(d,0,.020,235*f,9,2.4);grain(d,0,.013,460*f,8,1.3);grain(d,0,.004,1500*f,3,.5);thud(d,0,98*f,.025,.6)}),
    metal:()=>mk(.45,d=>{const f=rn(.95,1.05);grain(d,0,.003,2600*f,2,.6);for(const[k,a,l]of[[415,.5,.05],[688,.34,.045],[1130,.2,.035]])grain(d,0,l,k*f,60,a*2);thud(d,0,120*f,.02,.6)}),
    water:()=>mk(.62,d=>{wash(d,0,.30,520,1500,1.1,.9,.012);wash(d,.02,.44,1900,3900,.9,.72,.02);thud(d,0,rn(88,120),.035,.32);const n=rn(6,10)|0;for(let i=0;i<n;i++){const f=rn(520,1500);drop(d,rn(.05,.42),f,f*rn(1.25,1.9),rn(.012,.035),rn(.05,.20))}}),
    splash:()=>mk(1.3,d=>{thud(d,0,62,.09,1.2);wash(d,0,.62,360,1300,1,1.2,.01);wash(d,.04,1.0,1600,3900,.8,.95,.04);for(let i=0;i<26;i++){const f=rn(420,1500);drop(d,rn(.12,1.05),f,f*rn(1.2,1.9),rn(.012,.04),rn(.04,.16))}}),
    petal:()=>mk(.55,d=>{brushy(d,0,.09,.09,1700,1,24)}),
    cloth:()=>mk(.42,d=>{wash(d,0,.34,420,1100,.8,1,.07);wash(d,.04,.26,1600,900,.8,.32,.05);thud(d,.02,70,.03,.3)}),
    land:()=>mk(.40,d=>{thud(d,0,64,.05,1.3,.04);wash(d,0,.16,700,260,.8,.7,.004)}),
    stomp:()=>mk(2.2,d=>{thud(d,0,38,.20,1.6,.012);thud(d,.05,56,.12,.8,.02);wash(d,0,1.1,240,90,.8,1.0,.02);for(let i=0;i<34;i++)grain(d,.05+Math.pow(R(),1.5)*1.5,rn(.004,.03),rn(260,1500),rn(1.5,4),rn(.05,.30))}),
    chime:()=>mk(3.4,d=>{const B=[523.25,783.99,1046.5,1318.5];B.forEach((f,i)=>{const o=i*.13*SR|0;for(const[k,a,l]of[[1,1,1.1],[2.01,.32,.6],[3.02,.10,.3]])for(let j=0;j<l*SR*4&&o+j<d.length;j++)d[o+j]+=Math.sin(TAU*f*k*j/SR)*Math.exp(-j/(l*SR))*Math.min(1,j/260)*a*.3})})};
  const PK={grass:.55,dirt:.62,stone:.55,wood:.6,metal:.5,water:.62,splash:.8,petal:.40,cloth:.45,land:.8,stomp:.9,chime:.5};
  // 粉噪声循环：首尾交叉淡化，听不出接缝
  const pink=sec=>{const N=sec*SR|0,X=SR*1.5|0,s=new Float32Array(N+X);let a=0,b=0,c=0;for(let i=0;i<N+X;i++){const w=W();a=.99765*a+w*.0990460;b=.96300*b+w*.2965164;c=.57000*c+w*1.0526913;s[i]=(a+b+c+w*.1848)*.11}const d=s.slice(0,N);for(let i=0;i<X;i++){const u=i/X;d[i]=s[i]*Math.sin(u*Math.PI/2)+s[N+i]*Math.cos(u*Math.PI/2)}return d};
  // 树叶沙沙：密密的小粒，成簇起伏
  const leaves=sec=>{const N=sec*SR|0,d=new Float32Array(N+SR);for(let i=0;i<sec*85;i++){const t=R()*sec,e=.35+.65*Math.pow(.5+.5*Math.sin(t/sec*TAU*3+Math.sin(t/sec*TAU*2)*2),2);grain(d,t,rn(.006,.026),rn(2300,6000),rn(.9,1.8),rn(.1,.6)*e)}const o=d.slice(0,N);for(let i=0;i<SR;i++)o[i]+=d[N+i];return fin2(o,.5)};
  const fin2=(d,pk)=>{let m=0;for(const v of d)m=Math.max(m,Math.abs(v));for(let i=0;i<d.length;i++)d[i]*=pk/m;return d};
  return{V,make:n=>fin(V[n](),PK[n]),pink,leaves}})();
const Snd=(()=>{
  let ac=null,out,fx,B={},last={},on=true,ready=false,wl,wa,wlF,waF,lv,gust=.4;const N={grass:7,dirt:7,stone:7,wood:5,metal:4,water:7,splash:3,petal:4,cloth:3,land:3,stomp:3,chime:1};
  const toBuf=chs=>{const b=ac.createBuffer(chs.length,chs[0].length,SR);chs.forEach((c,i)=>b.getChannelData(i).set(c));return b};
  // 必须在点击里调用，手机浏览器才肯出声
  function init(){if(ac){if(ac.state!='running')ac.resume().catch(()=>{});return}const C=self.AudioContext||self.webkitAudioContext;if(!C)return;
    try{ac=new C();ac.resume&&ac.resume().catch(()=>{});out=ac.createGain();out.gain.value=on?1:0;const cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=4;out.connect(cp);cp.connect(ac.destination);fx=ac.createGain();fx.gain.value=.8;fx.connect(out);
      const Q=[];for(const n in N)for(let i=0;i<N[n];i++)Q.push(n);const go=()=>{const t=performance.now();while(Q.length&&performance.now()-t<5){const n=Q.shift();(B[n]||(B[n]=[])).push(toBuf([Synth.make(n)]))}if(Q.length)setTimeout(go,12);else setTimeout(wind,20)};go()}catch(e){ac=null}}
  // 风：低沉的一层加很轻的气声，阵风慢慢来慢慢走，不做尖锐的哨音
  function wind(){const loop=(b,type,f,q,rate)=>{const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=rate;const F=ac.createBiquadFilter();F.type=type;F.frequency.value=f;F.Q.value=q;const g=ac.createGain();g.gain.value=0;s.connect(F);F.connect(g);g.connect(out);s.start(0,Math.random()*4);return[g,F]};
    const p=toBuf([Synth.pink(9),Synth.pink(9)]);[wl,wlF]=loop(p,'lowpass',320,.3,.82);[wa,waF]=loop(p,'bandpass',1100,.35,1);setTimeout(()=>{const l=toBuf([Synth.leaves(7),Synth.leaves(7)]);[lv]=loop(l,'lowpass',5200,.3,.9);ready=true},30)}
  function play(n,o={}){if(!ac||!on||!B[n]||ac.state!='running')return;const L=B[n];let i=Math.random()*L.length|0;if(i==last[n])i=(i+1)%L.length;last[n]=i;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=L[i];s.playbackRate.value=(o.r||1)*(1+(Math.random()-.5)*.13);g.gain.value=(o.v??1)*(.86+Math.random()*.28);s.connect(g);let e=g;if(ac.createStereoPanner&&o.pan){e=ac.createStereoPanner();e.pan.value=clamp(o.pan,-1,1);g.connect(e)}e.connect(fx);s.start(ac.currentTime+(o.dl||0))}
  // st: {t 时间, h 离地高度, sp 速度, wing 张翼, trees 附近树量0~1, indoor}
  function tick(st){if(!ready||ac.state!='running')return;const g=vnoise(st.t*.13,3.7)*.65+vnoise(st.t*.37,9.1)*.35;gust+=(sst(.25,.85,g)-gust)*.03;const T=ac.currentTime,air=clamp(st.h/60),rush=sst(7,26,st.sp)*st.wing,q=st.indoor?.22:1;
    wl.gain.setTargetAtTime(q*(.050+.085*gust+.050*air+.110*rush),T,.35);wlF.frequency.setTargetAtTime(st.indoor?150:260+170*gust+180*air+300*rush,T,.4);
    wa.gain.setTargetAtTime(q*(.010+.034*gust*gust+.016*air+.055*rush),T,.4);waF.frequency.setTargetAtTime(850+500*gust+500*rush,T,.6);
    lv.gain.setTargetAtTime((st.indoor?0:1)*st.trees*(.022+.130*gust*gust),T,.5)}
  const step=(s,k=1,pan=0)=>play(s,{v:({grass:.46,dirt:.46,stone:.40,wood:.42,metal:.32,water:.52}[s]||.3)*(.62+.38*k),pan:pan*.16,r:1.02-.05*k});
  const setOn=v=>{on=v;if(ac)out.gain.setTargetAtTime(v?1:0,ac.currentTime,.05)};
  if(typeof document!='undefined')document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume().catch(()=>{})});
  return{init,play,step,tick,setOn,get on(){return on},get state(){return{ctx:ac&&ac.state,ready,n:Object.values(B).reduce((a,b)=>a+b.length,0),low:wl&&wl.gain.value,air:wa&&wa.gain.value,leaf:lv&&lv.gain.value}}}})();
