// node tests/smoke.cjs，在无浏览器环境验证真实逻辑与绘制调用。图形、DOM 和音频设备为替身。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
process.chdir(__dirname+'/..');
const stub=()=>{}, elements=new Map();
const gpu=new Proxy({getParameter:()=>4,getProgramParameter:(p,k)=>k==='LINK_STATUS'?true:1,
  getActiveUniform:()=>({name:'uBones'}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},
  {get:(t,n)=>t[n]||(/^[A-Z]/.test(n)?n:stub)});
function element(){return {classList:{toggle:stub,add:stub,remove:stub},addEventListener:stub,style:{},dataset:{},
  replaceChildren(){this.items=[]},append(b){this.items.push(b)},getContext:()=>gpu}}
const document={createElement:element,body:element(),addEventListener:stub,getElementById(id){
  if(!elements.has(id))elements.set(id,element());return elements.get(id)}};
Object.assign(global,{document,assert,addEventListener:stub,ResizeObserver:class{observe(){}},
  innerWidth:393,innerHeight:852,devicePixelRatio:2,location:{search:'?t=1'},window:global});
const run=src=>vm.runInThisContext(src);
for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/<script src="(.*?)"/g))
  run(fs.readFileSync(file,'utf8').replace('boot().then','global.bootDone=boot().then'));
bootDone.then(()=>run(`{
  assert(ready,$('lt').textContent);setMode('play');
  const step=n=>{for(let i=0;i<n;i++)update(1/60)};
  const reset=(p,onTown=false)=>{blur0();Object.assign(pl,{p:[...p],ground:true,onTown,anc:null,v:[0,0,0]});HERO.action=null;focus=null;step(4)};
  step(60);render();console.log('spawn',S.dc,S.tc);
  S.time=1;reset([0,12.4,112]);cam.yaw=0;key.KeyW=1;for(let j=0;j<45&&pl.p[2]<246;j++){step(60);}
  console.log('码头',pl.p,pl.onTown);assert(pl.onTown&&pl.p[2]>244);
  reset([0,GY,-65]);cam.yaw=Math.PI;key.KeyW=1;step(720);assert(City.open&&pl.p[2]<-119,pl.p);render();
  reset([12,12.35,-150]);useIt();step(75);assert(Journal.open);$('choices').items[0].onclick();$('choices').items[0].onclick();
  assert.equal(Journal.data.coins,15);Journal.close();
  S.time=80;$('bTown').onclick();step(90);
  const local=()=>M4.pt(M4.invRigid(TOWN.body),pl.p);
  const a=local();pressJump();step(70);assert(pl.ground&&pl.onTown);assert(len(sub(a,local()))<.15);
  reset(M4.pt(TOWN.body,[21,.45,6]),true);useIt();step(80);assert(Journal.open);$('choices').items[0].onclick();$('choices').items[0].onclick();
  const b=local();step(130);assert(len(sub(b,local()))<.12);assert.equal(Journal.data.coins,12);Journal.close();render();
  console.log('deck',S.dc,S.tc);
  // 空中起点在右舷，放开方向键后乘滑翔翼降落，不能靠重置 onTown 判定。
  reset(M4.pt(TOWN.body,[33,4,1]));
  pl.yaw=cam.yaw=Math.atan2(TOWN.body[8],TOWN.body[10])-1.16;
  pl.v[1]=-3;pl.ground=false;btn.jump=true;
  let glided=false;
  for(let i=0;i<300&&!pl.ground;i++){step(1);glided ||= pl.glide}
  assert(glided&&pl.ground&&pl.onTown,local());blur0();step(45);assert(Math.abs(local()[1]-.39)<.06,local());
  console.log('滑翔落点',local());
  const e=INTER.find(k=>k.name==='湖畔神庙');reset(e.p);useIt();step(28);
  const q=Shrine.s;assert.equal(q.stage,1);
  for(let i=0;i<255&&!q.ring;i++)step(1);
  key.KeyW=1;btn.jump=true;step(226);assert.equal(q.stage,2,JSON.stringify([pl.p,q.ring,q.start]));render();
  blur0();while(S.time%14>1)step(1);
  reset(q.platform);step(460);assert.equal(q.stage,3);
  for(let i=0;i<3;i++){
    reset(Shrine.target());for(let j=0;j<=i;j++){useIt();step(75)}
  }
  assert.equal(q.stage,4);step(120);reset(q.key);useIt();step(80);assert.equal(q.stage,5);
  // 从移动甲板拱门外步行到控制台，再原路上楼。每段只有方向输入。
  function walk(x,z){
    for(let i=0;i<760;i++){
      const l=local(),dx=x-l[0],dz=z-l[2];if(Math.hypot(dx,dz)<.38)break;
      key.KeyW=1;cam.yaw=Math.atan2(dx,dz)+Math.atan2(TOWN.body[8],TOWN.body[10]);step(1);
    }
    blur0();step(30);
    const r=local();assert(pl.onTown&&Math.hypot(r[0]-x,r[2]-z)<1.2,[x,z,r].join(','));
  }
  S.time=180;step(3);reset(M4.pt(TOWN.body,[0,.41,-16]),true);
  for(const [x,z] of [[0,-9],[-3.5,-8],[-3.5,7.8],[-1,6],[-1,-5],[2.4,-5]])walk(x,z);
  assert(local()[1]<-9);useIt();step(80);assert.equal(q.stage,6);
  const returnRoute=()=>{for(const [x,z] of [[-1,-5],[-1,8.5],[-3.5,8.5],[-3.5,-8],[0,-9],[0,-16]])walk(x,z)};
  const t0=performance.now();step(240);console.log('舱内 update ms',((performance.now()-t0)/240).toFixed(2));
  returnRoute();assert(local()[1]>.3);render();
  // 完整航线按 20 Hz 检查，每条腿均有余量且脚底不穿入地形。
  const testTown={mills:TOWN.mills},bones=new Float32Array(512);
  let max=0;
  for(let f=0;f<=PATH.T*20;f++){
    animTown(testTown,f/20,bones);assert(bones.every(Number.isFinite));
    for(let k=0;k<4;k++){
      const foot=testTown.feet[k],hip=M4.pt(testTown.body,[HIPS[k][0]*HIPX,HIPY,HIPS[k][1]]);
      max=Math.max(max,len(sub(foot,hip)));
      assert(foot[1]-ANK>=H(foot[0],foot[2])-.01);
    }
  }
  assert(max<L1+L2);console.log('PASS · 最大腿距',max.toFixed(2));
}`));
