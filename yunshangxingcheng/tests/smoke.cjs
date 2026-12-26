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
  reset(M4.pt(TOWN.body,CABIN.use),true);step(30);useIt();step(80);assert.equal(q.stage,6);
  const t0=performance.now();step(240);console.log('PASS · update ms',((performance.now()-t0)/240).toFixed(2));
}`));
