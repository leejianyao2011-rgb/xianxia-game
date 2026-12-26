// 旅途手记。玩家数据与画质、声音选项分开，测试模式不读写正式进度。
const Journal=(()=>{
  const data={coins:18,tea:0,charm:false,met:false,lit:[]};
  const keyName='xc-journey-1';
  const goals=['中央圣殿','湖畔神庙','南岸码头','行城广场','自由漫游'];
  const hints=['从湖畔神庙的铜门唤起风柱。','等风托到双环高度，向前走出风柱，按住跳穿过两环。','在第一座石台东侧上船，站稳，随圆纹渡台抵达对岸。','转动三枚金箭。让光从入口依次流经所有圆盘，最后到达高塔。','滑翔回到湖畔，走进开启的铜门取钥石。','到行城中央台地背面，从拱门沿阶梯下到动力舱，触碰控制台。','风之钥石已嵌入。行城起飞后，前八秒的飞行耗能减半。'];
  let goal=0,speaker=null,open=false,warning=false,previous='';
  const stage=()=>Shrine.s.stage;
  function save(){
    if(Q.get('t'))return;
    data.lit=INTER.filter(k=>k.on).map(k=>k.name);
    try{localStorage.setItem(keyName,JSON.stringify({...data,stage:stage(),angles:Shrine.s.angles}))}
    catch{if(!warning){toast('浏览器未允许保存，本次仍可游玩');warning=true}}
  }
  function init(){
    if(!Q.get('t'))try{
      const d=JSON.parse(localStorage.getItem(keyName));
      if(d&&Number.isInteger(d.stage)&&d.stage>=0&&d.stage<=6&&Array.isArray(d.angles)&&d.angles.length===3&&d.angles.every(n=>Number.isInteger(n)&&n>=0&&n<4)){
        Shrine.s.stage=d.stage;Shrine.s.angles=d.angles;
        for(const k of ['coins','tea'])if(Number.isSafeInteger(d[k])&&d[k]>=0)data[k]=d[k];
        data.charm=!!d.charm;data.met=!!d.met;
        for(const k of INTER)if(Array.isArray(d.lit))k.on=d.lit.includes(k.name);
      }
    }catch{}
    if(data.met||stage())goal=stage()===6?4:1;
    HERO.on('unlock',k=>{if(k.name!=='湖畔神庙')data.coins+=4;save()});
    HERO.on('socket',()=>{goal=4});
    $('guide').onclick=book;$('close').onclick=close;
    $('settings').onclick=()=>{$('options').classList.toggle('off')};
    $('options').addEventListener('click',()=>$('options').classList.add('off'));
    cv.addEventListener('pointerdown',()=>$('options').classList.add('off'));
  }
  function panel(title,words,npc=null){
    open=true;speaker=npc;People.focus(npc);blur0();pl.jumpT=0;
    joy.id=look.id=-1;joy.x=joy.y=0;$('joy').classList.remove('on');
    $('options').classList.add('off');$('panel').classList.remove('off');
    $('who').textContent=title;$('words').textContent=words;$('choices').replaceChildren();
  }
  function close(){open=false;speaker=null;People.focus(null);$('panel').classList.add('off');blur0()}
  function choice(label,run,disabled=false){
    const b=document.createElement('button');b.textContent=label;b.disabled=disabled;b.onclick=run;$('choices').append(b);
  }
  function select(i){goal=i;close()}
  function book(){
    const info=TOWN.docked?'离港还剩 '+Math.ceil(TOWN.dockLeft)+' 秒':'距靠岸 '+Math.ceil(TOWN.dockIn)+' 秒';
    panel('旅途手记　·　'+data.coins+' 枚星币',hints[stage()]+'\n'+info+'　·　风茶 '+data.tea+(data.charm?'　·　羽符已佩戴':''));
    goals.forEach((v,i)=>choice((i===goal?'◆ ':'')+(i===1&&stage()===5?'动力舱':v),()=>select(i)));
    if(data.tea)choice('喝风茶 · 补满飞行能量',()=>{data.tea--;pl.en=1;save();close()},pl.en>=.999);
    if(stage()>0&&stage()<4)choice('回到风柱重试',()=>{
      close();goal=1;pl.onTown=false;pl.anc=focus=null;HERO.action=null;Shrine.launch();
    });
  }
  function talk(npc){
    const elder=npc.role.includes('长老');
    const text=elder?(stage()?hints[stage()]:'行城的风停了。去西南湖岸，唤醒铜门上的星盘吧。那里的风能带你找到第一枚钥石。'):npc.text;
    panel(npc.name+'　·　'+npc.role,text,npc);
    if(elder){data.met=true;save();choice('指引我前往',()=>select(1))}
    if(npc.shop)choice('看看货物',()=>shop(npc));
    if(npc.role.includes('驾驶'))choice('查看航程',book);
    if(npc.role.includes('研究'))choice('查看机关线索',book);
    if(npc.role.includes('公会'))choice('标记圣殿',()=>select(0));
    HERO.fire('talk',npc.id);
  }
  function shop(npc,msg='风茶可在手记中饮用。羽符让飞行耗能减少两成。'){
    panel(npc.name+'　·　'+data.coins+' 枚星币',msg,npc);
    function buy(cost,kind){
      if(!open||speaker!==npc||data.coins<cost||(kind==='charm'&&data.charm))return;
      data.coins-=cost;if(kind==='tea')data.tea++;else data.charm=true;
      save();Snd.play('chime',{v:.22});shop(npc,kind==='tea'?'风茶已收好，现有 '+data.tea+' 份。':'羽符已佩戴，起飞试试吧。');
    }
    choice('风茶　3 枚',()=>buy(3,'tea'),data.coins<3);
    choice(data.charm?'羽符已佩戴':'羽符　12 枚',()=>buy(12,'charm'),data.charm||data.coins<12);
    choice('卖出风茶　+2 枚',()=>{if(data.tea>0){data.tea--;data.coins+=2;save();shop(npc,'已卖出一份风茶。')}},!data.tea);
  }
  function nearby(){
    let best=2.55,found;
    for(const n of People.list){
      const d=Math.hypot(n.p[0]-pl.p[0],n.p[1]-pl.p[1],n.p[2]-pl.p[2]);
      if(d<best){best=d;found=n}
    }
    if(found)return {label:found.shop?'交易':'交谈',p:found.p,run:()=>talk(found)};
  }
  // 路线点随船移动。避开中央台地外墙，从背面进门后再引导下行。
  function cabinRoute(){
    const B=TOWN.body,[a,h,b]=M4.pt(M4.invRigid(B),pl.p);
    const point=(name,x,z,y=.4)=>[name,M4.pt(B,[x,y,z])];
    if(!pl.onTown)return point('登上行城',18,0);
    if(h< -8.8){
      if(b>4&&a<-1.6)return point('走出梯口',-1,8.4,-9.3);
      if(b> -4&&a<1)return point('沿核心左侧',-1,-5.4,-9.3);
      return ['动力舱控制台',M4.pt(B,CABIN.use)];
    }
    if(h<-.1||(b>-7.1&&a<-2&&a>-5&&h<2))return point('下楼',-3.5,7.8,-9.3);
    if(h<2&&b>-12.9&&b<-6&&Math.abs(a)<5.5){
      if(a>-2.6||a<-4.4)return point('蓝灯梯口',-3.5,-8);
      return point('下楼',-3.5,7.8,-9.3);
    }
    if(Math.abs(a)>1.2&&b>-14.5)return point('绕到台地背面',(a<0?-1:1)*14,-15.5);
    if(b>-12.9)return point('绕开台地',14,b>0?13:-15.5);
    if(Math.abs(a)>.95)return point('舱门',0,-15);
    return point('进入拱门',0,-9);
  }
  function hud(){
    if(S.frame%6!==0)return;
    if(open&&speaker&&len(sub(speaker.p,pl.p))>4)close();
    let title=goals[goal],p;
    if(goal===0)p=[0,12.35,-208];
    if(goal===1){
      p=Shrine.target();
      title=[title,Shrine.s.ring?'滑翔穿环':'风柱','渡台','导光盘','风之钥石','动力舱','风之钥石已嵌入'][stage()];
    }
    if(goal===1&&stage()===5)[title,p]=cabinRoute();
    if(goal===2){
      const end=pl.p[2]>134&&Math.abs(pl.p[0])<12;
      p=end?[0,52.4,229]:[0,12,139];
      title='码头 '+Math.ceil(TOWN.docked?TOWN.dockLeft:TOWN.dockIn)+'秒'+(TOWN.docked?'离港':'靠岸');
    }
    if(goal===3)p=M4.pt(TOWN.body,[18,.4,0]);
    if(pl.onTown&&stage()===6&&goal===4&&pl.p[1]<TOWN.body[13]-8){
      title='沿金箭回楼梯';p=M4.pt(TOWN.body,[-3.5,-9.3,8.42]);
    }
    let words='手记';
    if(p&&goal!==4){
      const a=p[0]-pl.p[0],b=p[2]-pl.p[2],h=p[1]-pl.p[1];
      const arrow='↑↗→↘↓↙←↖'[(Math.round((cam.yaw-Math.atan2(a,b))*4/Math.PI)%8+8)%8];
      words=arrow+' '+title+' · '+Math.round(Math.hypot(a,b,h))+'m'+(h>8?' ↟':h<-8?' ↡':'');
    }
    if(words!==previous){$('guide').textContent=previous=words}
  }
  return {init,save,data,nearby,hud,close,book,get open(){return open},trial(){goal=1;Shrine.launch()}};
})();
