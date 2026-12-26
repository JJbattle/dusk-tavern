let R=Math.random,pick=a=>a[Math.floor(R()*a.length)],players,m,round,foe,freeze,sel,busy,timer,last,rank,old
let ghostMatch=false,difficulty=0,autoSim=false,handMode=false,hint='',pending=[],pendingGold=null
const startingHealth=40
const damageCap=t=>t<=3?4:t<=6?7:t<=9?10:t<=12?15:Infinity
const stageRule='第 1–3、4–6、7–9、10–12 轮伤害上限依次为 4、7、10、15，第 13 轮起不限'
function runeBonus(n){
 return Math.floor(n/3)
}
const heroes=['符火师','逆时客','星瞳','汤锅婆婆','影猎手','行商','雪芯','换形师','眠月','白板']
const powers=["每打出3张同族随从，本局该族所有随从永久+1/+1。各族独立计数。", "触发（1费）：恢复本轮最近一次刷出的完整酒馆。", "触发（2费）：随机分配累计的+1/+1。每轮增加等同酒馆星级的次数。", "触发（0费）：投入一个酒馆随从。集齐三个后，发现一个随从并继承三者总攻血。", "触发（1费）：盲选一个种族。敌方该族首发随从死亡时，获得其普通复制。本轮可免费改选。", "每出售一个有种族的随从，下轮酒馆同族随从额外+3/+3，且至少出现一个被投资种族的随从。", "每购买3个元素，升星费用-3。五星时改为发现一个元素。", "触发（0费）：将一个普通友军换形，可保留攻血。三星起三选一，五星可升一星。", "前两轮沉睡，第三轮发现两次三星随从。苏醒后可花1费结束招募，将余钱存至下轮。", "无英雄技能。"]
const cpu=p=>autoSim||p!==m
const count=p=>(p.pure?3:4)+Math.floor(p.l/2)
const allies=(p,t)=>p.b.filter(u=>matches(p,u,t))
const copies=(p,u)=>[...p.b,...p.reserve].filter(x=>!lockedCard(u)&&!lockedCard(x)&&u.z===1&&x.id===u.id&&x.z===1)
const lockedCard=u=>u?.unlockRound>round
const canPlay=(p,u)=>p.b.length<7&&!lockedCard(u)
const strongest=arr=>arr.reduce((a,b)=>!a||b.a>a.a?b:a,null)
const fish=p=>p.reserve.filter(u=>nativeType(u,3))
const spread=p=>tribeIds.filter(t=>allies(p,t).length).length
function sample(arr,n){
 const a=arr.slice(),r=[]
 while(a.length&&r.length<n)r.push(a.splice(Math.floor(R()*a.length),1)[0])
 return r
}
function buff(u,a,h=a){if(u){u.a+=a;u.h+=h}}
function all(arr,a,h=a){for(let u of arr)buff(u,a,h)}
const pendingSignals=new WeakMap()
function signal(p,u,label,meal){
 if(cpu(p))return
 if(!pendingSignals.has(p))pendingSignals.set(p,[])
 pendingSignals.get(p).push({u,label,meal})
}
const hasCry=u=>u.skills.some(id=>cryIds.has(id))
function say(p,s){if(!cpu(p))hint=s}
function initHero(p,id){
 Object.assign(p,{hero:id,sun:0,sacrifices:0,due:[],prompts:[],coreOffers:[],wakeLeft:0,steps:[0,0,0,0,0,0],market:0,charges:0,pot:[],serial:0,triples:[],tripleFx:[],reserve:[],mark:null,invest:[0,0,0,0,0,0],bank:0,shop:[],
  progress:{},payouts:[],huntLog:[],inheritance:0,snowDue:0,bought:0,elementCount:0,free:0,heat:0,focus:-1,credits:[],ledger:[],bones:[],rewards:[],offer:[],proc:{}})
}
const wakeChoices=()=>sample(tierPool(3),3).map(d=>unit(d.id))
function newTurn(p){
 arrange(p.b)
 p.g=Math.min(10,round+2)+p.bank;p.bank=0;p.spent=0;p.discount=0;p.snowEarned=0;p.potReward=null;p.invested=0;p.changed=null
 if(round>1)p.c=Math.max(0,p.c-1)
 p.mark=null
 p.used=p.rewound=false;p.trades=p.rolls=0;for(let u of [...p.b,...p.reserve])if(!u.core){u.used=[];u.counts={}}
 if(p.reserve.some(v=>v.unlockRound===round))mergeOwned(p)
 neutralTurn(p)
 p.bonus=p.invest;p.invest=[0,0,0,0,0,0]
 if(p.hero===2)p.charges+=p.l
 if(p.hero===8&&round===3){
  p.wakeLeft=2
  while(p.wakeLeft){
   const choices=wakeChoices()
   if(!cpu(p)){pending=choices;break}
   give(p,sortBy(choices,v=>wakeValue(p,v))[0])
   p.wakeLeft--
  }
 }
}
// 当前货架上的元素随酒馆成长，已买走的不追溯；回溯只补快照之后的差额。
function heatUp(p,n){p.heat+=n;all(p.shop.filter(u=>nativeType(u,0)),n)}
// Save applied stacks so buying, deploying and freezing never apply the same bonus twice.
function sunlight(p,u,owned=true){
 if(!u.core&&p.sun&&(owned?isElement(p,u):nativeType(u,0))){
  const applied=u.sun||0
  if(p.sun>applied){buff(u,p.sun-applied);u.sun=p.sun}
 }
}
function imprint(p,u,owned=true){
 sunlight(p,u,owned)
 if(p.hero!==0||u.core)return u
 const levels=u.levels??=[0,0,0,0,0,0]
 for(const t of tribeIds)if(nativeType(u,t)||(t===1&&undead(u))||(owned&&t===0&&isElement(p,u))){
  const n=runeBonus(p.steps[t])
  if(n>levels[t]){buff(u,n-levels[t]);levels[t]=n}
 }
 return u
}
function tribePlay(p,u){
 if(p.hero!==0)return
 for(const i of tribeIds)if(nativeType(u,i)||i===1&&undead(u)||i===0&&isElement(p,u))p.steps[i]++
 for(let x of [...p.b,...p.reserve])imprint(p,x)
 for(let x of p.shop)imprint(p,x,false)
}
// Relative supply per card. Purchases do not deplete other players' shops.
const supply=[0,15,15,13,11,9]
function shopUnit(level,eligible){
 const pool=poolTo(level).filter(eligible).sort((a,b)=>b.l-a.l)
 let ticket=R()*pool.reduce((n,d)=>n+supply[d.l],0)
 for(const d of pool){
  ticket-=supply[d.l]
  if(ticket<0)return unit(d.id)
 }
 return unit(pool[0].id)
}
function newOffer(p){
 const u=shopUnit(p.l,d=>!p.pure||d.t===p.focus)
 if(nativeType(u,0))buff(u,p.market+p.heat)
 return imprint(p,u,false)
}
function stock(p,keep=false,opening=false){
 if(!keep)p.shop=[]
 const kept=p.shop.length
 while(p.shop.length<count(p))p.shop.push(newOffer(p))
 if(opening&&p.hero===5){
  const invested=activeTribes.filter(t=>p.bonus[t])
  if(invested.length&&!p.shop.some(u=>invested.some(t=>nativeType(u,t)))){
   const t=pick(invested),i=kept<p.shop.length?kept:-1
   const v=imprint(p,shopUnit(p.l,d=>printedType(d,t)),false)
   if(nativeType(v,0))buff(v,p.market+p.heat)
   // A completely frozen shop keeps every card and gets a temporary extra offer.
   if(i<0)p.shop.push(v)
   else p.shop[i]=v
  }
 }
 for(let u of p.shop)for(const t of tribeIds)if(nativeType(u,t))buff(u,p.bonus[t])
 p.full=structuredClone(p.shop);p.fullHeat=p.heat;p.fullRound=round
 if(keep)say(p,'保留 '+kept+' 只，补入 '+(p.shop.length-kept)+' 只，已自动解冻。')
}
function freeRolls(p,source,n){
 p.credits.push(...Array(n).fill(source));p.free=p.credits.length
 p.ledger.unshift('第 '+round+' 轮 · '+source+' +'+n)
}
function spend(p,n){
 p.g-=n;p.spent+=n
}
function markTribe(p,t){
 if(p.hero!==4||!Number.isInteger(t)||!activeTribes.includes(t))return false
 if(p.mark==null){
  if(p.g<1)return false
  spend(p,1)
 }
 p.mark=t
 return true
}
const canRest=p=>p.hero===8&&round>=3&&p.g>=2&&!p.wakeLeft&&!p.offer.length&&!p.prompts.length&&!p.coreOffers.length
function rest(p){
 if(!canRest(p))return false
 spend(p,1);p.bank=p.g;p.g=0
 return true
}
function refresh(p){
 if(p.free){
  p.ledger.unshift('第 '+round+' 轮 · 使用 '+p.credits.shift()+' −1')
  p.free=p.credits.length
 }
 else if(p.g)spend(p,1)
 else return
 stock(p);p.rolls++
 if(p.rolls<=2){
  let n=Math.max(0,...withSkill(p.b,10).map(v=>2*v.z))-p.shop.filter(v=>nativeType(v,0)).length
  const source=withSkill(p.b,10).sort((a,b)=>b.z-a.z)[0]
  if(n>0&&p.shop.some(v=>!nativeType(v,0)))signal(p,source,'刷新')
  for(let i=0;i<p.shop.length&&n>0;i++)if(!nativeType(p.shop[i],0)){
   const v=imprint(p,element(p.l,true),false);buff(v,p.market+p.heat+p.bonus[0]);p.shop[i]=v;n--
  }
 }

 for(let v of withSkill(p.b,6)){signal(p,v,'刷新');p.market+=v.z;all(p.shop.filter(w=>nativeType(w,0)),v.z)}
 p.full=structuredClone(p.shop);p.fullHeat=p.heat
 if(p===m)freeze=false

}
function rewind(p){
 if(p.hero!==1||p.rewound||!p.g||p.fullRound!==round)return
 p.rewound=true;spend(p,1);p.shop=structuredClone(p.full)
 for(const u of p.shop)sunlight(p,u,false)
 all(p.shop.filter(u=>nativeType(u,0)),p.heat-p.fullHeat)
 say(p,'已恢复本轮最近的完整商店，已买的随从仍保留。')
}
function up(p){
 if(p.l>=5||p.g<p.c)return
 const capacity=count(p)
 spend(p,p.c);p.l++;p.c=p.l+4
 if(count(p)===capacity){
  say(p,'升至 '+p.l+' 星，货架仍为 '+capacity+' 格。')
  return
 }
 // Expand only the new slot. Keep purchases in the rewind snapshot.
 const u=newOffer(p)
 for(const t of tribeIds)if(nativeType(u,t))buff(u,p.bonus[t])
 p.shop.push(u)
 if(p.fullRound===round){
  all(p.full.filter(v=>nativeType(v,0)),p.heat-p.fullHeat)
  p.fullHeat=p.heat
  p.full.push(structuredClone(u))
 }
 say(p,'升至 '+p.l+' 星，货架新增一格，已上架'+names[u.id]+'。')
}
// A sale has one payout. Only storms remaining on the board can replace it.
function saleStorm(p,u){
 if(!isElement(p,u))return
 const storms=withSkill(p.b,15).filter(v=>v!==u)
 return storms.find(v=>v.z===2)||storms[0]
}
function sell(p,i){
 if(!p.b[i])return
 const u=p.b[i],e=isElement(p,u),storm=saleStorm(p,u)
 p.b.splice(i,1)
 if(!storm)p.g++
 if(has(u,2))signal(p,u,'出售')
 if(has(u,2))freeRolls(p,(u.z===2?'金色':'')+'流沙商贩',2*u.z)
 if(p.hero===5)for(const t of tribeIds)if(nativeType(u,t)||t===0&&e||t===1&&undead(u))p.invest[t]+=3
 if(e){
  p.trades++
  if(storm){
   signal(p,storm,'熔炼')
   smelt(p,u,storm.z)
  }
 }
}
function stars(p){
 if(p.hero!==2||p.used||!p.b.length||p.g<2)return
 p.used=true;spend(p,2)
 for(let i=0;i<p.charges;i++)shareBuff(p.b,pick(p.b),1)
}
function evolveFry(v){
 v.evolved=true;v.wind=true;v.shield=true
 if(v.z===2)v.tough=true
}
function drum(u,n,notify){
 // One venom ticket for every five tickets per ordinary keyword.
 const pool=['shield','wind','tough','guard','cleave','venom'].filter(k=>!u[k])
 while(n--&&pool.length){
  const k=pick(pool.flatMap(k=>Array(k==='venom'?1:5).fill(k)))
  pool.splice(pool.indexOf(k),1);u[k]=true;notify(k)
 }
}
function fishEnter(p,u,b=p.b,hand=p.reserve,grow=buff,flash=(v,label)=>signal(p,v,label),log=msg=>say(p,msg)){
 if(!nativeType(u,3))return
 if(advance(p,607)){
  for(const w of hand)if(nativeType(w,3))grow(w,3)
  flash(u,'育苗池');log('育苗池 · 手牌鱼人永久 +3/+3')
 }
 for(const w of hand)if(w!==u&&w.id===55&&!w.evolved&&!lockedCard(w)){
  grow(w,w.z);w.fryGrowth=(w.fryGrowth||0)+1
  if(w.src)w.src.fryGrowth=w.fryGrowth
  if(w.fryGrowth>=9){
   evolveFry(w);if(w.src)evolveFry(w.src)
   flash(w,'进化');log('鱼人侠！')
  }
 }
 for(const v of b)if(v!==u){
  if(has(v,58)){flash(v,'登场');shareBuff(b,u,v.z,v.z,grow)}
  if(has(v,62)){
   for(const w of hand)if(nativeType(w,3))grow(w,v.z)
   if(hand.some(w=>nativeType(w,3)))flash(v,'登场')
  }
  if(has(v,68)){
   flash(v,'登场')
   for(const w of [...b,...hand])if(nativeType(w,3))grow(w,v.z)
  }
  if(has(v,65))drum(u,v.z,k=>{
   for(const w of linkedParts(b,u))w[k]=true
   flash(v,'赋予'+keys[k]);log('鱼群鼓手 · '+cardName(u)+' 获得'+keys[k])
  })
 }
}
// A shop swallow shares only the growth, never the transfer or sacrifice count.
function abyssGrowth(p,b,target,base,grow,combatReturn){
 const seers=withSkill(b,71)
 const gain=base*seers.reduce((sum,w)=>sum+w.z,1)
 if(target)grow(target,gain)
 else for(const w of b)if(nativeType(w,3))grow(w,gain)
 if(!combatReturn)for(const w of seers)signal(p,w,'踹下深渊')
 return gain
}
function kickToAbyss(p,v,n=1,b=p.b,grow=buff,combatReturn=null,hand=p.reserve){
 if(!b.includes(v)||v.id===69)return false
 const fishTarget=nativeType(v,3),a=v.a*n,h=v.h*n
 // Snapshot before moving the target or resolving the seer and ambusher.
 const whales=[...b,...hand,...p.shop].filter(w=>w.id===69)
 if(fishTarget){
  if(combatReturn){if(!combatReturn(v))return false}
  else{
   if(handFull(p))return false
   moveToHand(p,v)
  }
 }else{
  b.splice(b.indexOf(v),1)
  if(!combatReturn)destroyRecruit(p,v)
 }
 p.sacrifices+=n
 for(const whale of whales){
  grow(whale,a,h)
  if(!combatReturn)signal(p,whale,'深渊 +'+a+'/+'+h)
 }
 const gain=abyssGrowth(p,b,fishTarget?v:null,n*(fishTarget?1:2),grow,combatReturn)
 if(!combatReturn){
  say(p,'献祭次数 +'+n+' · '+(fishTarget?cardName(v)+' 回手':'场上鱼人')+' +'+gain+'/+'+gain)

 }
 return true
}
const ambushTarget=(u,v)=>v&&v!==u&&v.z===1&&!has(v,60)&&v.id!==69
function ambush(p,u,v,b=p.b,grow=buff,combatReturn=null,hand=p.reserve){
 if(ambushTarget(u,v))kickToAbyss(p,v,1,b,grow,combatReturn,hand)
}
function moveToHand(p,v){
 p.b.splice(p.b.indexOf(v),1)
 delete v.slot
 delete v.handSlot
 p.reserve.push(v)
 say(p,cardName(v)+' · 已回手')
}
function battlecry(p,u,b=p.b,giveCard=v=>give(p,v),grow=buff,combatReturn=null,hand=p.reserve){
 const others=b.filter(x=>x!==u),z=u.z
 for(const id of u.skills)if(id>=72&&id<90&&id!==74)neutralCry(p,u,id,b,giveCard,grow)
 if(has(u,60)){
  const valid=others.filter(v=>ambushTarget(u,v)&&(!nativeType(v,3)||combatReturn||!handFull(p)))
  if(!valid.length)say(p,'无有效目标')
  else if(combatReturn)ambush(p,u,pick(valid),b,grow,combatReturn,hand)
  else if(cpu(p))ambush(p,u,sortBy(valid,v=>(nativeType(v,3)?1000:0)-score(v))[0])
  else p.prompts.push({source:60,actor:u,valid})
 }
 if(has(u,69)&&p.shop.length){
  let n=p.sacrifices*p.shop.length*z
  grow(u,n)
  for(let i=0;i<p.shop.length;i++){
   const gain=abyssGrowth(p,b,null,1,grow,combatReturn)
   if(nativeType(u,3))n+=gain
  }
  if(!combatReturn)signal(p,u,'吞噬',{a:n,h:n,items:p.shop.map(w=>w.id)})
  p.shop=[];if(p===m)freeze=false
 }
 if(has(u,54))repeat(z,()=>giveCard(unit(55)))
 if(has(u,1))heatUp(p,z)
 if(has(u,3))core(p,z,z,b!==p.b)
 if(has(u,7))repeat(z,()=>giveCard(element(p.l)))
 if(has(u,12)){
  const valid=others.filter(v=>nativeType(v,0)||withSkill(b,9).length)
  const n=(p.market+p.heat)*z
  if(!valid.length)say(p,'无有效目标')
  else if(cpu(p)||combatReturn)shareBuff(b,sortBy(valid,score)[0],n,n,grow)
  else p.prompts.push({source:12,actor:u,valid,n})
 }
 if(has(u,37))for(let v of others)grow(v,z,2*z)
 if(has(u,40))for(let v of others)if(nativeType(v,2))grow(v,2*z)
 if(has(u,51))grow(u,0,((adjacent(b,u,-1)?.h||0)+(adjacent(b,u,1)?.h||0))*z)
}
const positions=[0,1,2,3,4,5,6]
const atSlot=(b,k)=>b.find(v=>v.slot===k)
const vacancy=(b,preferred)=>positions.includes(preferred)&&!atSlot(b,preferred)?preferred:positions.find(k=>!atSlot(b,k))
const adjacent=(b,u,offset)=>atSlot(b,u.slot+offset)
function arrange(b,reset=false){
 const seen=new Set()
 for(let v of b){
  if(reset||!positions.includes(v.slot)||seen.has(v.slot))v.slot=positions.find(k=>!seen.has(k))
  seen.add(v.slot)
 }
 b.sort((x,y)=>x.slot-y.slot)
}
function queueTriple(p,count){
 const pool=tierPool(Math.min(5,p.l+1)).map(d=>d.id)
 repeat(count,()=>p.payouts.push({key:'triple',pool}))
}
function gild(p,u,t,place){
  if(!cpu(p)){
   p.triples.push('金色'+names[u.id]+' · '+place)
   ;(p.tripleFx??=[]).push({id:u.id,name:names[u.id],tier:u.l,place,happy:[...t,u].some(v=>v.happy),cards:[...t,u].map(v=>({id:v.id,tier:v.l,name:cardName(v),happy:v.happy}))})
  }
  // A plain giant can still carry the discovery earned by three small stitchers.
  if(u.id===27)u.extraDiscoveries=[...t,u].filter(v=>v.tripleReward).length
  mergeRobots(u,t)
  u.z=2;u.tripleReward=true
  if(u.id===55){
   u.fryGrowth=Math.max(...[u,...t].map(w=>w.fryGrowth||0))
   if(u.fryGrowth>=9)evolveFry(u)
  }
  for(let k of ['a','h'])u[k]=Math.max(k==='a'?0:1,t[0][k]+t[1][k]+u[k]-defs[u.id][k])
  for(let v of t){
   for(let k of [...Object.keys(keys),'undead'])if(v[k])u[k]=true
   if(v.keptKeys)u.keptKeys=[...new Set([...(u.keptKeys||[]),...v.keptKeys])]
   inheritTypes(u,v.extraTypes||[])
   u.skills=[...new Set([...u.skills,...v.skills])];u.used.push(...v.used)
   for(let k in v.counts)u.counts[k]=(u.counts[k]||0)+v.counts[k]
  }
}
function acquire(p,u){
 u.acquired??=++p.serial
 return u
}
function mergeOwned(p){
 const waiting=new Map()
 const owned=[...p.b,...p.reserve].filter(v=>v.z===1&&!lockedCard(v))
 owned.sort((a,b)=>(a.acquired??0)-(b.acquired??0))
 for(const u of owned){
  const pair=waiting.get(u.id)||[]
  if(pair.length<2){pair.push(u);waiting.set(u.id,pair);continue}
  waiting.delete(u.id)
  const trio=[...pair,u]
  const inHand=trio.some(v=>p.reserve.includes(v))||!handFull(p)
  const slot=u.slot
  p.b=p.b.filter(v=>!trio.includes(v))
  p.reserve=p.reserve.filter(v=>!trio.includes(v))
  if(u.id===20){
   const giant=acquire(p,unit(27))
   giant.tripleReward=true
   if(!cpu(p)){
    p.triples.push(names[27]+' · 打出时发现')
    p.tripleFx.push({id:27,name:names[27],tier:4,plain:true,cards:trio.map(v=>({id:20,tier:2,name:names[20]}))})
   }
   if(inHand)p.reserve.push(giant)
   else{giant.tripleReward=false;queueTriple(p,1);giant.slot=slot;p.b.push(giant);arrange(p.b)}
   if(p===m)sel=null
   return mergeOwned(p)
  }
  gild(p,u,pair,inHand?'已入手':'已上阵')
  if(!inHand&&u.id===27){
   queueTriple(p,1+(u.extraDiscoveries||0))
   u.tripleReward=false;u.extraDiscoveries=0
  }
  delete u.slot
  if(inHand){p.reserve.push(u)}
  else{u.slot=slot;p.b.push(u);arrange(p.b)}
  if(p===m)sel=null
 }
}
function add(p,u,played=true,slot){
 arrange(p.b)
 delete u.handSlot
 u.slot=vacancy(p.b,slot);p.b.push(acquire(p,u));arrange(p.b)
 if(u.id===9)for(const w of [...p.b,...p.reserve])sunlight(p,w)
 else sunlight(p,u)
 if(!played)mergeOwned(p)
 if(played&&!cpu(p))p.justPlayed=u
 // Use the slot just freed by deployment before battlecry cards can fill it.
 if(played&&u.tripleReward){
  u.tripleReward=false
  const choices=sample(tierPool(Math.min(5,p.l+1)),3).map(d=>unit(d.id))
  if(!cpu(p)){pending=choices;pendingGold=u;return}
  give(p,sortBy(choices,v=>value(p,v))[0])
 }
 if(played)finishPlay(p,u)
}
function finishPlay(p,u){
 if(u.extraDiscoveries){
  queueTriple(p,u.extraDiscoveries)
  u.extraDiscoveries=0
  deliver(p)
 }
 fishEnter(p,u)
 if(hasCry(u))signal(p,u,'战吼')
 tribePlay(p,u);battlecry(p,u)
 if(isElement(p,u)&&advance(p,601))questCards(p,601)
}
function takeDiscovery(j){
 const chosen=pending[j],gold=pendingGold
 if(!chosen)return false
 if(pending===m.prompts[0]?.cards)m.prompts.shift()
 if(pending===m.coreOffers[0])m.coreOffers.shift()
 pending=[];pendingGold=null
 give(m,chosen)
 if(m.wakeLeft&&--m.wakeLeft)pending=wakeChoices()
 if(gold){
  m.triples.push('发现 · '+chosen.l+'星 '+names[chosen.id])
  m.justPlayed=gold
  finishPlay(m,gold)
 }
 return true
}
function snowDiscover(p){
 while(p.snowDue&&!handFull(p)){
  p.snowDue--
  neutralDiscover(p,'snow',poolTo(5).filter(d=>printedType(d,0)),v=>give(p,v))
 }
}
function buy(p,u){
 if(!u||p.g<price(u)||!p.shop.includes(u)||handFull(p))return
 spend(p,price(u));p.shop.splice(p.shop.indexOf(u),1)
 if(nativeType(u,0)){
  p.trades++
  if(firstPrize(p,901))buff(u,Math.ceil((p.market+p.heat)/2))
  if(p.hero===6&&++p.bought%3===0){
   if(p.l===5){p.snowDue++;p.snowEarned++}
   else{p.discount+=Math.min(3,p.c);p.c=Math.max(0,p.c-3)}
  }
  for(const v of withSkill(p.b,14)){
   signal(p,v,'元素 +'+2*v.z)
   p.sun+=2*v.z
  }
  for(const w of [...p.b,...p.reserve])sunlight(p,w)
  for(const w of p.shop)sunlight(p,w,false)
 }

 say(p,names[u.id]+' · 已入手')
 if(p.hero===5)for(const t of tribeIds)if(nativeType(u,t))p.invested+=p.bonus[t]
 give(p,u);snowDiscover(p)
 if(advance(p,610))questCards(p,610)
 return true
}
function deploy(p,i,slot){
 const u=p.reserve[i]
 if(!u||u.core||!canPlay(p,u))return
 const dest=atSlot(p.b,slot)
 if(dest)return
 p.reserve.splice(i,1);add(p,u,true,slot);return true
}
function cook(p,i){
 if(p.hero!==3||p.used||!p.shop[i])return
 p.used=true;p.pot.push(p.shop.splice(i,1)[0])
 if(p.pot.length===3){
  const choices=sample(poolTo(p.l),3).map(d=>unit(d.id))
  for(let k of ['a','h'])for(let u of choices)u[k]=p.pot.reduce((s,v)=>s+v[k],0)
  p.pot=[]
  p.potReward=[choices[0].a,choices[0].h]
  if(cpu(p))give(p,difficulty===1?pick(choices):sortBy(choices,v=>value(p,v))[0])
  else pending=choices
 }
}
function change(p,i,keep,upgrade=false){
 const v=p.b[i]
 if(p.hero!==7||!v||v.z!==1||p.used||upgrade&&(p.l<5||v.l>=5))return
 const level=v.l+Number(upgrade)
 const choices=sample(tierPool(level).filter(d=>d.id!==v.id),p.l>=3?3:1).map(d=>unit(d.id))
 if(!choices.length)return
 p.used=true
 if(choices.length===1||cpu(p)){
  const u=sortBy(choices,w=>value(p,w)+10*Number(copies(p,w).length>=2))[0]
  return finishChange(p,v,u,cpu(p)?score(v)>score(u):keep)
 }
 p.shape={v,choices}
}
function finishChange(p,v,u,keep){
 const i=p.b.indexOf(v)
 if(i<0)return
 if(keep){u.a=v.a;u.h=v.h;u.levels=v.levels;u.sun=v.sun}
 p.changed=names[v.id]+' → '+names[u.id]
 p.b.splice(i,1);add(p,imprint(p,u),false,v.slot)
}
const repeat=(n,f)=>{for(let i=0;i<n;i++)f(i)}
const withSkill=(b,id)=>b.filter(u=>has(u,id))
const isElement=(p,u)=>matches(p,u,0)
const element=(l,shop=false)=>shop?shopUnit(l,d=>printedType(d,0)):unit(pick(poolTo(l).filter(d=>nativeType(d,0))).id)
function limit(u,id,n){return (u.counts[id]=(u.counts[id]||0)+1)<=n}
function give(p,u,inBattle=false){
 if(handFull(p)){say(p,'手牌已满，产牌溢出');return}
 p.reserve.push(acquire(p,imprint(p,u)))
 if(!inBattle)mergeOwned(p)
}
// A pending discovery occupies one hand slot until the choice is made.
const handFull=p=>p.reserve.length+p.coreOffers.length+p.prompts.filter(j=>j.cards).length>=10
function attachCore(p,c,v){
 if(!c?.core||!p.reserve.includes(c)||!p.b.includes(v)||!isElement(p,v))return false
 p.reserve.splice(p.reserve.indexOf(c),1)
 shareBuff(p.b,v,c.a,c.h)
 say(p,names[v.id]+' 永久获得 +'+c.a+'/+'+c.h)
 return true
}
function smelt(p,u,z){
 if(prize(p,600))freeRolls(p,'余温回收',2)
 const retain=x=>Math.ceil(x*(z===2?3:2)/5)
 core(p,retain(u.a),retain(u.h),false,u.sun)
}
// Only core fusion discounts the two battlecries that refund fuel.
function coreChoices(level){
 const pool=poolTo(level).filter(d=>nativeType(d,0)),out=[]
 const weight=d=>d.id===3||d.id===7?1:3
 while(pool.length&&out.length<3){
  let ticket=R()*pool.reduce((sum,d)=>sum+weight(d),0)
  const i=pool.findIndex(d=>(ticket-=weight(d))<0)
  out.push(pool.splice(i,1)[0])
 }
 return out
}
function core(p,a,h,inBattle=false,sun=0){
 if(handFull(p)){say(p,'手牌已满，无法获得晶核。');return}
 // Lock in each core's own tavern bonus before attaching or combining it.
 const bonus=p.market+p.heat
 const crystal={core:true,a:a+bonus,h:h+bonus}
 if(sun)crystal.sun=sun
 p.reserve.push(crystal)
 const trio=p.reserve.filter(c=>c.core)
 if(trio.length!==3||!poolTo(p.l).some(d=>nativeType(d,0)))return crystal
 p.reserve=p.reserve.filter(c=>!c.core)
 const choices=coreChoices(p.l).map(d=>{
  const v=unit(d.id)
  v.a=v.h=0
  for(const c of trio)buff(v,c.a,c.h)
  // Sun is a cumulative watermark. Only grant growth since the latest donor.
  v.sun=Math.max(...trio.map(c=>c.sun||0))
  if(prize(p,900))buff(v,Math.ceil(v.a/2),Math.ceil(v.h/2))
  return v
 })
 if(cpu(p)&&!inBattle)give(p,sortBy(choices,v=>value(p,v))[0])
 else p.coreOffers.push(choices)
 return crystal
}
function closeShop(p){
 p.endEffects=[]
 function apply(source,action){
  if(cpu(p))return action()
  const before=p.b.map(v=>[v,v.a,v.h])
  action()
  const groups=new Map()
  for(const [v,a,h] of before){
   if(v.a===a&&v.h===h)continue
   const key='+'+(v.a-a)+'/+'+(v.h-h)
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(v.slot+1)
  }
  for(const [gain,slots] of groups)p.endEffects.push(source+' → '+(slots.length===before.length?'全场友军':slots.join('、')+'号位')+' 永久 '+gain)
 }
 const label=(u,id)=>(u.slot+1)+'号 '+names[id]
 if(p===m&&freeze&&p.shop.length&&p.frostSettled!==round){
  p.frostSettled=round
  for(const lord of withSkill(p.b,17)){
   const gain=2*p.shop.length
   apply(label(lord,17),()=>buff(lord,gain))
   signal(p,lord,'冻结 +'+gain+'/+'+gain)
  }
 }
 if(prize(p,603))apply('守墓契约',()=>shareBuff(p.b,p.b.filter(undead).sort((a,b)=>a.h-b.h)[0],2,4))
 if(prize(p,606)&&!fish(p).length){
  const v=unit(pick(tierPool(2).filter(d=>nativeType(d,3))).id)
  const full=handFull(p)
  give(p,v)
  if(!cpu(p))p.endEffects.push('预备队 → '+cardName(v)+(full?'（手牌已满，溢出）':' 入手'))
 }
 if(prize(p,910))apply('压阵',()=>shareBuff(p.b,p.b.at(-1),6))
 for(let u of p.b){
  if(has(u,11))apply(label(u,11),()=>all(p.b,(p.trades>=6?4:1)*u.z))
  if(has(u,16))apply(label(u,16),()=>repeat(u.z,()=>all(p.b.filter(v=>isElement(p,v)),p.market+p.heat)))
 }
}
const deathAttack=b=>1+withSkill(b,30).reduce((s,u)=>s+u.z,0)
function deathAura(b,grow=buff){
 const n=deathAttack(b)
 for(const u of b.filter(undead)){
  const extra=has(u,19)?u.z:0
  grow(u,n+extra,extra)
 }
 return n
}
function parts(u){
 let result={攻击:u.a,生命:u.h}
 const skills=u.skills.filter(i=>![0,18,25].includes(i))
 const flags=combatKeys(u)
 if(skills.length)result.技能=skills
 if(flags.length)result.关键词=flags
 return result
}
function shatter(p,u,b,chosen=[],grow=buff){
 if(prize(p,602)){advance(p,602);p.inheritance++}
 dropBone(p,u,b,chosen,grow)
}
function dropBone(p,u,b,chosen=[],grow=buff,shattered=true){
 let options=parts(u),n=Math.max(chosen.length,u.z+(shattered?withSkill(b,29).reduce((s,v)=>s+v.z,0):0))
 let fields=chosen.concat(sample(Object.keys(options).filter(k=>!chosen.includes(k)),n-chosen.length))
 awardBone(p,Object.fromEntries(fields.map(k=>[k,options[k]])),b,grow,u)
}
function awardBone(p,bone,b,grow,source){
 bone.种族=permanentTypes(source)
 p.bones.push(bone)
 if(b===p.b)for(const v of b)if(has(v,23)||has(v,29))signal(p,v,'粉碎')
 for(let v of withSkill(b,23))for(let w of linkedTargets(b,sample(b.filter(undead),2)))grow(w,2*v.z)
}
// Overlapping segments form one body. Only its leftmost head echoes the bone.
function boneRecipients(board,target){
 const head=linkedParts(board,target)[0]
 return head===target?[target]:[head,target]
}
function attach(p,i,u){
 if(!u||!canAttach(p,u)||!p.bones[i])return
 const recipients=boneRecipients(p.b,u)
 const {攻击:a=0,生命:h=0,技能:s=[],关键词:f=[],种族:types=[]}=p.bones.splice(i,1)[0]
 const shield=firstPrize(p,903)
 const doctors=withSkill(p.b,28),kings=withSkill(p.b,35)
 const extra=doctors.reduce((sum,v)=>sum+4*v.z,shield?8:0)
 for(const v of doctors)signal(p,v,'贴附')
 for(const part of recipients){
  inheritTypes(part,types)
  imprint(p,part)
  buff(part,a+extra,h+extra)
  if(shield)part.shield=true
  if(part===u&&s.length)part.skills=[...new Set([...part.skills,...s])]
  for(const k of f)part[k]=true
  signal(p,part,part===u&&s.length?'残骸 · 技能':'残骸')
 }
 for(const king of kings){
  const other=p.b.filter(w=>!recipients.includes(w)&&undead(w))
  all(sample(other,2*king.z),a,h)
 }
 if(recipients.length>1)say(p,'残骸已强化 '+recipients.length+' 个缝合部件'+(s.length?'，技能仅贴给第 '+(u.slot+1)+' 格的'+cardName(u):''))
}
const costs={5:1,21:0,24:1,32:1,33:1,34:1,41:1,58:1,69:4,90:2,91:1,92:0}
const cost=(p,id)=>id===41&&prize(p,904)&&!p.proc[904]?0:costs[id]
function targets(p,u,id){
 if(id===69)return handFull(p)?[]:[u]
 if(id===91)return p.b.length<7?[u]:[]
 if(id===92)return u.id===69||nativeType(u,3)&&handFull(p)?[]:[u]
 if(id===58)return p.b.filter(v=>v!==u&&v.id!==69&&v.z===1&&(!nativeType(v,3)||!handFull(p)))
 if(id===90)return [...p.b.filter(v=>v!==u),...p.shop]
 if(id===5)return handFull(p)?[]:p.b.filter(v=>v!==u&&isElement(p,v))
 if(id===41){
  const left=p.b.reduce((a,v)=>!a||v.slot<a.slot?v:a,null)
  return left&&p.shop.length?[left]:[]
 }
 return p.b.filter(v=>v!==u&&(id===33?undead(v):id===34?undead(v)&&v.used.some(k=>k!==34):id===24?(!v.fragile||u.z===2&&!v.reborn):true))
}
function activate(p,u,id,list,opts=[]){
 if(!(id in costs)||!p.b.includes(u)||!has(u,id)||u.used.includes(id)||p.g<cost(p,id)||!list.length||!list.every(v=>targets(p,u,id).includes(v)))return
 if(id===41&&(!opts.length||!opts.slice(0,u.z).every(w=>p.shop.includes(w))))return
 const z=u.z,v=list[0]
 signal(p,u,'发动')
 spend(p,cost(p,id));u.used.push(id)
 if(id===69){
  moveToHand(p,u);return
 }
 if(id===91){
  for(let i=0;i<z&&p.b.length<7;i++){
   const token=acquire(p,imprint(p,unit(92)))
   token.slot=vacancy(p.b);p.b.push(token);arrange(p.b)
   fishEnter(p,token);mergeOwned(p)
  }
  return
 }
 if(id===58||id===92){
  kickToAbyss(p,v,id===92?z:1)
  if(id===58&&z===2&&limit(u,58,1))u.used=u.used.filter(k=>k!==58)
  return
 }
 if(id===90){
  const zone=p.shop.includes(v)?p.shop:p.b
  zone.splice(zone.indexOf(v),1);buff(u,v.a,v.h)
  return
 }
 if(id===41){
  firstPrize(p,904)
  for(let w of opts.slice(0,z))if(p.shop.includes(w)){huntPrey(p,v,names[w.id],w.a,w.h);p.shop.splice(p.shop.indexOf(w),1)}
  return
 }
 if(id===24||id===34){
  if(id===24){v.fragile=true;if(z===2)for(const w of linkedParts(p.b,v))w.reborn=true}
  else for(let w of list.slice(0,z))w.used=w.used.filter(k=>k===34)
  return
 }
 p.b.splice(p.b.indexOf(v),1)
 if(id===5){smelt(p,v,z);return}
 destroyRecruit(p,v,id===33,opts.slice(0,z))
 if(id===21)buff(u,2*z)
 if(id===32)repeat(z+1,()=>{
  for(let k of ['a','h']){
   let n=v[k],each=Math.floor(n/p.b.length)
   for(let w of p.b)w[k]+=each
   for(let w of sample(p.b,n%p.b.length))w[k]++
  }
 })
}
function destroyRecruit(p,v,force=false,chosen=[]){
 if(undead(v))deathAura(p.b)
 if(v.fragile||force)shatter(p,v,p.b,chosen)
 if(has(v,51)||has(v,66))signal(p,v,'亡语')
 if(has(v,51))buff(v,8*v.z)
 if(has(v,66))repeat(v.z,()=>give(p,randomFish(p.l)))
}
const randomFish=l=>unit(pick(poolTo(l).filter(d=>nativeType(d,3))).id)
