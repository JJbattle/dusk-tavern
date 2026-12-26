function score(u){return u.a+u.h+(u.venom?Math.min(round,12):0)+(u.shield?u.a*.7:0)+(u.wind?u.a*.5:0)+(u.cleave?u.a:0)}
const fishPlan=p=>difficulty!==1&&p.focus===3
const engine=v=>[58,62,65,68,70,71].includes(v.id)
const caller=v=>[54,56,57,61,70].includes(v.id)
// Standard and challenge share strategy weights. Do not pay twice for a passive
// that cannot stack, but keep the option of completing a triple.
const buildAround=[[6,14,16],[23,27,35],[45,48,50],[62,68,71],[],[99,107,110]]
function keyCard(p,u){
 return buildAround[p.focus]?.includes(u.id)&&!p.b.some(v=>v!==u&&has(v,u.id))
}
function planValue(p,u){
 if(difficulty===1)return 0
 let n=0
 if(keyCard(p,u))n+=42
 if(p.focus===1&&[20,22,26,28,30].includes(u.id))n+=12
 if(p.focus===5&&[103,105,108].includes(u.id))n+=12
 if(p.focus===2&&[38,46,51,53].includes(u.id))n+=10
 // Value replayable economy and buffs while shopping, then free the slot.
 const shopping=p.shop.includes(u)||p.reserve.includes(u)
 if(shopping&&reusableCry(u)&&p.b.length>=3){
  n+=({1:7,3:6,7:12,37:10,40:6,54:6,75:14,76:7,79:8,80:11,84:18,86:10,87:20,88:50,89:22})[u.id]||0
 }
 if(u.id===74&&round<=5)n+=14
 if(u.id===41||u.id===50||u.id===90)n+=22
 if(u.venom)n+=round
 if(u.fragile&&!u.venom)n-=5
 if(u.id===16)n+=Math.min(45,(p.market+p.heat)*allies(p,0).length)
 if(p.focus===0&&nativeType(u,0)){
  // Protect the shop engine when comparing a small support unit with a big body.
  if([6,14,16].includes(u.id))n+=40
  if(u.id===3&&p.reserve.some(v=>v.core)&&!p.b.includes(u))n+=12
  if(u.id===15&&!p.b.some(v=>v!==u&&has(v,15))&&p.b.some(v=>has(v,6)||has(v,14)))n+=15
  if(u.id===12&&allies(p,0).length)n+=p.market+p.heat
  if(u.id===14||u.id===11||u.id===8)n+=10
  if(u.id===16)n+=Math.min(35,(p.market+p.heat)*allies(p,0).length)
 }
 if(p.focus===5&&u.t===5)n+=u.l*2+(u.task||0)*3+u.skills.length*3+([107,110,101,108].includes(u.id)?12:0)
 if(has(u,105)&&promotionCount(p)<3)n+=Math.min(15,p.b.filter(v=>robotReady(v)).length*7)
 if(p.focus===2&&has(u,52))n+=u.a
 if(fishPlan(p)&&nativeType(u,3)){
  if(engine(u))n+=u.id===71?40:u.id===68?35:u.id===65?23:8
  if(caller(u)&&!p.b.some(v=>v!==u&&caller(v)))n+=12
  if(u.id===67&&p.b.some(caller))n+=9
  if(u.id===69)n+=12+Math.min(24,p.sacrifices*2)
  if(u.id===91&&p.b.length<6)n+=6
 }
 if(p.hero===5&&p.shop.includes(u)&&nativeType(u,p.focus)){
  if(p.bonus[p.focus])n+=5
  if(reusableCry(u)&&p.b.length>=5)n+=5
 }
 return n
}
function value(p,u){
 let same=matches(p,u,p.focus)
 return score(u)+planValue(p,u)+(same?9:0)+copies(p,u).filter(x=>x!==u).length*5+
 (same&&[1,5,11,14,16,20,27,30,32,35,41,42,48,50,51,58,62,68,70].includes(u.id)?8:0)
}
function sortBy(list,f){return list.slice().sort((a,b)=>f(b)-f(a))}
const reusableCry=hasCry
function wakeValue(p,u){
 const base=value(p,u)
 if(difficulty===1)return base
 // The first two discoveries must survive without an established board.
 const pair=p.reserve.some(v=>v.t===u.t&&tribeIds.includes(u.t))
 const growth=({6:9,7:8,41:17,43:7,59:8,80:4})[u.id]||0
 return base+growth+(pair?5:0)-(u.fragile?12:0)
}
function shouldBank(p){
 if(difficulty===1||!canRest(p)||round<4||p.g>10||p.h<=damageCap(round)+10||
    p.b.length<Math.min(5,round-1)||p.reserve.length||p.l>=5)return false
 if(p.shop.some(v=>copies(p,v).length===2))return false
 const weak=Math.max(9,Math.min(...p.b.map(v=>value(p,v))))
 return p.c>=3&&p.g-p.c<3&&p.shop.every(v=>value(p,v)<=weak+4)
}
function useSkills(p){
 for(let u of p.b.slice())for(let id of u.skills)if(id in costs&&!u.used.includes(id)){
  let list=sortBy(targets(p,u,id),v=>-score(v)+(v.fragile?15:0))
  if(id===69){
   if(list.length&&p.g>=4&&(p.sacrifices||allies(p,3).length>=2)&&p.shop.length>=2){
    activate(p,u,id,[u])
    if(p.reserve.includes(u))deploy(p,p.reserve.indexOf(u))
   }
   continue
  }
  if(id===5){
   const fuel=list.find(v=>![6,9,11,14,15,16].includes(v.id)&&copies(p,v).length===1&&score(v)<score(u))
   if(fuel&&p.b.length>=6)activate(p,u,id,[fuel])
   continue
  }
  if(id===91||id===92){
   if(list.length)activate(p,u,id,[u])
   continue
  }
  if(id===58){
   const whale=[...p.b,...p.reserve,...p.shop].some(w=>w.id===69)
   const donor=whale&&sortBy(list.filter(w=>nativeType(w,3)),score)[0]
   if(donor){activate(p,u,id,[donor]);continue}
   const food=list.find(w=>!engine(w)&&!caller(w)&&w.id!==91&&w.id!==92&&copies(p,w).length===1&&
    score(w)<=allies(p,3).length*(withSkill(p.b,71).length?7:2))
   if(food&&(whale||withSkill(p.b,71).length)&&allies(p,3).length>=3)activate(p,u,id,[food])
   continue
  }
  if(difficulty!==1&&[21,24,32,33].includes(id)){
   list=list.filter(v=>!keyCard(p,v)&&!v.tripleReward&&v.z===1&&copies(p,v).length<2)
  }
  if(id===90)list=sortBy(p.shop,score)
  if(![41,24,34,90].includes(id)&&!list[0]?.fragile&&p.b.length<5)continue
  if(list.length)activate(p,u,id,list,id===41?sortBy(p.shop,score):id===33?[list[0].a>list[0].h?'攻击':'生命']:[])
 }
 // Prefer a recipient that can learn the skill, then score shared bonuses.
 const linkBones=p.focus===1&&difficulty!==1&&p.bones.length
 if(linkBones)arrange(p.b)
 while(p.bones.length){
  const targets=p.b.filter(v=>canAttach(p,v))
  const learners=targets.filter(v=>p.bones[0].技能?.some(id=>!has(v,id)))
  const v=sortBy(learners.length?learners:targets,u=>score(u)+(linkBones?100*(boneRecipients(p.b,u).length-1):has(u,35)?100:0)-(u.fragile?50:0))[0]
  if(!v)break
  attach(p,0,v)
 }
}
// Score enablers from our own board. A big shop offer alone isn't a reason to pivot.
function engineFit(p,u){
 const n=t=>allies(p,t).length
 if(u.id===27)return p.b.length>=4?110:18
 if(u.id===50)return 70*p.b.filter(v=>v.skills.some(i=>[36,38,45,46,47,48,51,53,63,96,101].includes(i))).length
 if([38,45,46,51,96,101].includes(u.id)&&p.b.some(v=>has(v,50)))return 60
 if(u.id===102)return n(0)*17
 if(u.id===15&&n(0)>=3)return p.b.some(v=>v!==u&&has(v,15))?0:38
 if(u.id===48)return p.b.some(v=>has(v,50))?85:20
 if(u.id===14)return 24*n(0)
 if(u.id===16)return Math.min(140,(p.market+p.heat)*n(0)*2)
 if(u.id===68||u.id===65)return 14*(n(3)+fish(p).length)
 if(u.id===70)return 23*fish(p).length
 if(u.id===110||u.id===99)return 13*n(5)
 return 0
}
function tacticalOrder(p){
 const b=p.b
 // Preserve directed attack and hand-summon formations.
 const head=b.find(v=>has(v,27))
 if(head&&b.length>=4&&!goldenGiant(head)){
  const rest=b.filter(v=>v!==head)
  const take=f=>rest.splice(rest.indexOf(sortBy(rest,f)[0]),1)[0]
  const cleave=take(v=>v.cleave?0:v.a*(v.wind?2:1)*(v.shield?1.5:1))
  const wind=take(v=>v.wind?0:v.a*(v.shield?1.5:1))
  p.b=[head,wind,cleave,...rest]
 }else if(!head&&!fishPlan(p)&&!b.some(v=>[20,38,45,46,51].includes(v.id))&&round>=9){
  p.b=sortBy(b,v=>Number(!!v.venom)*3+Number(!!(v.cleave||has(v,52)))*2+Number(!!v.shield))
 }
}
function bot(p){
 if(p.hero===8&&round<3)return
 promoteAI(p)
 for(const u of p.b)embrace(p,u)
 const expert=difficulty!==1
 // Keep the old valuation for discovery and the relaxed difficulty.
 const worth=u=>{
  const base=value(p,u)
  if(!expert)return base
  const fit=engineFit(p,u)
  const premium=(u.wind||u.cleave||u.shield||u.id===52)?Math.min(70,u.a*.6):0
  const venom=u.venom&&round>=9?Math.min(160,(round-8)*22):0
  const cry=!p.b.includes(u)&&[1,3,7,12].includes(u.id)&&p.focus===0?Math.min(60,p.market+p.heat+12):0
  return base+fit+venom+cry+premium
 }
 const smart=()=>expert||R()>.5
 if(difficulty!==1&&p.hero===8&&round===3){
  // Build around the wake-up discoveries before evaluating the first shop.
  const anchor=sortBy(p.reserve.filter(v=>tribeIds.includes(v.t)),v=>score(v)+p.shop.filter(w=>nativeType(w,v.t)).length*4)[0]
  if(anchor)p.focus=anchor.t
 }
 if(expert&&!p.pure&&p.hero!==6){
  const options=activeTribes.map(t=>{
   const committed=allies(p,t).reduce((n,v)=>n+Math.min(30,score(v)),0)
   const offers=p.shop.filter(v=>nativeType(v,t)).reduce((n,v)=>n+score(v),0)
   const support=Math.min(3,allies(p,t).length)
   const pivot=p.shop.some(v=>buildAround[t].includes(v.id)&&engineFit(p,v)>=35)
   const anchored=p.b.some(v=>buildAround[t].includes(v.id))
   return {t,n:committed+Math.min(40,offers*.45)+(pivot?15*support:0)+(anchored?20:0)+(p.focus===t?14:0)+
    (p.shop.some(v=>buildAround[t].includes(v.id))?18:0)+(p.b.some(v=>buildAround[t].includes(v.id))?25:0)}
  })
  p.focus=sortBy(options,v=>v.n)[0].t
 }
 if(p.focus===-1)p.focus=p.hero===6?0:pick(p.shop.filter(v=>activeTribes.includes(v.t)))?.t??activeTribes[0]
 if(shouldBank(p)&&!p.shop.some(v=>keyCard(p,v))&&rest(p))return
 // Bank enough for a visible engine or a triple before spending on a level.
 const priority=v=>keyCard(p,v)||copies(p,v).length===2||
  expert&&engineFit(p,v)>=55&&!p.b.some(w=>has(w,v.id))
 const threatened=expert&&p.h<=Math.min(15,damageCap(round))+3
 const reserveBuy=expert&&p.shop.some(priority)&&!handFull(p)
 const tempo=expert&&p.h>damageCap(round)+6&&p.b.length>=Math.min(4,round-1)
 const rush=tempo&&!threatened&&p.c<=p.g&&p.l<5&&(!reserveBuy||p.g>=p.c+3)&&
  (p.l===1&&round>=2||p.l===2&&round>=4||p.l===3&&round>=6||p.l===4&&(round>=8||round===7&&p.g-p.c>=3))
 if(rush)up(p)
 if(p.hero===4&&p.g>=4&&!handFull(p))markTribe(p,p.focus)
 if(p.hero===3&&p.shop.length>1){
  const food=sortBy(p.shop,v=>v.a+v.h-(copies(p,v).length===2||expert&&keyCard(p,v)?100:0))[0]
  cook(p,difficulty===1?0:p.shop.indexOf(food))
 }
 if(p.hero===2&&p.b.length>=(expert?1:3)&&p.g>=(expert&&!reserveBuy?2:5))stars(p)
 if(p.hero===7){
  const list=p.b.filter(u=>(!expert||!keyCard(p,u))&&u.z===1&&(reusableCry(u)||p.l>=3&&!engine(u)&&!u.venom&&!u.shield&&copies(p,u).length===1))
  const v=sortBy(list,u=>(reusableCry(u)?20:0)+(p.l===5&&u.l===4?16:0)-worth(u))[0]
  if(v)change(p,p.b.indexOf(v),true,p.l===5&&v.l<5)
 }

 // Leave enough for a purchase when behind on board or low on health.
 const needBody=p.b.length<Math.min(5,round-1)||p.h<=10||(difficulty!==1&&p.hero===8&&round===3)
 if(!rush&&(!threatened||p.c===0||p.g-p.c>=3)&&(!reserveBuy||p.g>=p.c+3)&&p.l<5&&p.c<=p.g&&(p.c<=2||p.g>=p.c+2)&&
    (difficulty===1||!needBody||p.g-p.c>=3||p.c===0))up(p)
 const weakest=()=>sortBy(p.b,v=>-worth(v))[0]
 function want(u){
  if(u.id===55)return !u.tripleReward
  if([69,91,92].includes(u.id))return false
  if(u.id===64&&p.b.some(v=>v.l>u.l))return true
  if(u.tripleReward||!nativeType(u,3))return false
  if(fishPlan(p)){
   if(engine(u)||reusableCry(u)||caller(u)||p.b.length<3)return false
   const calls=p.b.filter(caller)
   if(!calls.length)return false
   const capacity=Math.min(p.b.length<5?1:3,calls.length+(calls.some(v=>v.id===70)?2:0))
   if(p.b.length<6&&![55,60,67].includes(u.id))return false
   const candidates=[...new Set([...fish(p),u])].filter(v=>!engine(v)&&!caller(v)&&!reusableCry(v)&&!v.tripleReward)
   const priority=sortBy(candidates,v=>score(v)+([60,67].includes(v.id)?30:0))
   return priority.slice(0,capacity).includes(u)
  }
  if(p.b.length<2)return false
  const slots=p.b.filter(v=>[54,56,57,61,70].includes(v.id))
  if(!slots.length)return false
  const cap=Math.min(p.b.length>=5?4:1,slots.length+Number(slots.some(v=>v.id===70))*2)
  return fish(p).filter(x=>x!==u).length<cap&&(!engine(u)||p.b.length===7)
 }
 function deployAI(){
  for(let u of p.reserve.slice()){
   if(!p.reserve.includes(u)||u.core||lockedCard(u)||want(u))continue
   if(!canPlay(p,u)){
    let v=weakest()
    if(worth(v)>=worth(u))continue
    sell(p,p.b.indexOf(v))
   }
   deploy(p,p.reserve.indexOf(u))
  }
 }
 deployAI();useSkills(p)
 // Cycle a cheap focus-tribe battlecry through a spare slot for next turn's investment.
 if(difficulty!==1&&p.hero===5&&p.b.length>=5&&p.g>=5&&!handFull(p)&&
    !p.shop.some(v=>copies(p,v).length===2)){
  const trade=p.shop.find(v=>nativeType(v,p.focus)&&reusableCry(v)&&!copies(p,v).length&&
    v.l<=p.l&&score(v)<=score(weakest())&&!v.venom)
  if(trade&&p.b.length===7){
   const cut=weakest()
   if(cut.z===1&&!engine(cut)&&score(cut)<=score(trade)+3&&p.shop.some(v=>v!==trade&&score(v)>=score(cut)))sell(p,p.b.indexOf(cut))
  }
  if(trade&&p.b.length<7&&buy(p,trade)&&deploy(p,p.reserve.indexOf(trade))&&p.b.includes(trade))sell(p,p.b.indexOf(trade))
 }
 for(let tries=0;tries<(difficulty===1?4:10);tries++){
  for(const u of p.b)embrace(p,u)
  if(difficulty!==1&&p.hero===5&&p.g===2&&p.b.length>=5&&!handFull(p)){
   const sellable=p.b.filter(v=>nativeType(v,p.focus)&&v.z===1&&!engine(v)&&copies(p,v).length===1)
   const cut=sortBy(sellable,v=>-worth(v))[0]
   const replacement=sortBy(p.shop.filter(v=>nativeType(v,p.focus)&&(!p.pure||v.t===p.focus)),v=>worth(v))[0]
   if(cut&&replacement&&!saleStorm(p,cut)&&worth(replacement)>=worth(cut)&&!want(replacement)){
    sell(p,p.b.indexOf(cut))
    if(buy(p,replacement))deploy(p,p.reserve.indexOf(replacement))
   }
  }
  if(expert&&handFull(p)){
   const receiver=sortBy(p.b.filter(v=>isElement(p,v)),worth)[0]
   const crystal=p.reserve.find(v=>v.core)
   if(crystal&&receiver)attachCore(p,crystal,receiver)
   if(handFull(p))break
  }
  if(expert&&p.g<3&&p.free&&!p.shop.some(priority)&&!p.shop.some(v=>price(v)<=p.g)){
   refresh(p);continue
  }
  if(p.g<2)break
  let pool=p.shop.filter(v=>price(v)<=p.g&&(!p.pure||v.t===p.focus))
  if(expert&&p.g===2&&!pool.length&&p.b.length>=5){
   const prize=p.shop.find(priority),cut=weakest()
   if(prize&&price(prize)===3&&!saleStorm(p,cut)&&!handFull(p)&&cut.id!==prize.id&&worth(cut)<worth(prize)){
    sell(p,p.b.indexOf(cut))
    continue
   }
  }
  if(p.g===2&&!pool.length)break
  const triple=difficulty!==1&&sortBy(pool.filter(v=>copies(p,v).length===2),v=>worth(v))[0]
  const core=expert&&sortBy(pool.filter(v=>keyCard(p,v)),v=>worth(v))[0]
  const pivot=expert&&sortBy(pool.filter(v=>engineFit(p,v)>=55&&!p.b.some(w=>has(w,v.id))),worth)[0]
  const best=expert&&sortBy(pool,worth)[0]
  const options=[...new Set([triple,core,pivot].filter(Boolean))]
  const special=sortBy(options,v=>worth(v)+(v===triple?50:0))[0]
  const fallback=()=>smart()?sortBy(pool,worth)[0]:pick(pool)
  const u=special&&(!best||worth(special)+80>=worth(best))?special:best||fallback()
  if(!u){refresh(p);continue}
  const merging=u===triple
  if(p.reserve.length>=10)break
  if(expert&&!core&&!triple&&!pivot&&p.l>=3&&p.b.length>=5&&p.h>damageCap(round)&&p.g>=4&&
     !matches(p,u,p.focus)&&!reusableCry(u)&&!u.venom&&worth(u)<worth(weakest())+12){
   refresh(p);continue
  }
  let hold=want(u)
  if(!merging&&!hold&&!canPlay(p,u)&&!(copies(p,u).length===2&&copies(p,u).some(v=>p.b.includes(v)))){
   let v=weakest()
   const invest=difficulty!==1&&p.hero===5&&p.h>10&&nativeType(v,p.focus)&&v.z===1&&
    !engine(v)&&p.invest[p.focus]<6&&score(u)>=score(v)&&nativeType(u,p.focus)
   // At full board, reserve an inexpensive slot for the missing enabler.
   const setup=(u===core||u===pivot)&&p.h>damageCap(round)&&!keyCard(p,v)&&score(v)<score(u)+60
   if(!invest&&!setup&&worth(u)<=worth(v)){
    if(priority(u)&&!handFull(p)&&p.g===3&&copies(p,u).length===1){buy(p,u);continue}
    refresh(p);continue
   }
   sell(p,p.b.indexOf(v))
  }
  if(buy(p,u)&&!hold)deploy(p,p.reserve.indexOf(u))
  if(p.hero===1&&!p.rewound&&p.g>=4&&!handFull(p)&&nativeType(u,p.focus)&&
     (difficulty===1||copies(p,u).length===2||p.b.length<7&&!p.shop.some(v=>worth(v)>=worth(u))))rewind(p)
 }
 useSkills(p);deployAI();deliver(p);deployAI()
 for(const token of withSkill(p.b,92))activate(p,token,92,[token])
 if(p.snowDue){snowDiscover(p);deployAI()}
 // Keep cores when another source or a grown tavern makes discovery worthwhile.
 const saveCores=p.focus===0&&difficulty!==1&&p.h>damageCap(round)&&
  (p.market+p.heat>=3||p.b.some(v=>has(v,8)||has(v,15))||p.reserve.filter(v=>v.core).length===2)
 if(p.h<=10||handFull(p)||p.focus===0&&p.b.length>=4&&!saveCores){
  const target=sortBy(p.b.filter(v=>isElement(p,v)),v=>worth(v))[0]
  if(target)for(const c of p.reserve.filter(v=>v.core))attachCore(p,c,target)
 }
 // Search for a freeze with the last coin, but don't throw away a visible triple.
 if(expert&&p.g===1&&p.l>=3&&!handFull(p)&&!p.shop.some(priority))refresh(p)
 if(p.hero===2&&expert&&p.g>=2)stars(p)
 if(p.hero===8&&difficulty!==1&&p.g>=2&&p.h>damageCap(round)&&p.b.length>=4)rest(p)
 if(smart())p.b=sortBy(p.b,u=>u.a+([20,27,38,45,47,54,61,70].includes(u.id)?100:0))
 if(fishPlan(p)){
  // Put callers before support cards.
  const bucket=v=>[54,56,61,70].includes(v.id)?2:engine(v)?0:1
  p.b=sortBy(p.b,bucket)
  const commander=p.b.find(v=>has(v,63))
  if(commander&&p.b.length>1){
   const guard=sortBy(p.b.filter(v=>v!==commander),v=>(caller(v)?100:0)+(v.shield?10:0)+v.h)[0]
   p.b=[commander,guard,...p.b.filter(v=>v!==commander&&v!==guard)]
  }
 }
 if(expert&&!fishPlan(p)){
  // Link stitchers and order protected attackers before their guards.
  const rank=v=>has(v,20)?6:has(v,27)?5:has(v,38)||has(v,45)?4:
    has(v,36)||has(v,46)||has(v,51)?2:has(v,50)||has(v,30)?0:3
  p.b=sortBy(p.b,rank)
 }
 if(p.focus===2&&difficulty!==1&&p.b.some(v=>v.id===38)){
  const candidates=p.b.filter(v=>![38,45,47,53,42,50,49,36,46,51].includes(v.id))
  const striker=sortBy(candidates,v=>v.a*(v.cleave||has(v,52)?2:1)+(v.shield?5:0))[0]
  if(striker){p.b.splice(p.b.indexOf(striker),1);p.b.push(striker)}
 }
 if(p.focus===2&&difficulty!==1&&p.b.length>=3){
  const lion=p.b.find(v=>v.id===45)
  if(lion){
   const others=p.b.filter(v=>v!==lion)
   const left=sortBy(others,v=>v.a*(v.cleave||has(v,52)?2:1))[0]
   const right=sortBy(others.filter(v=>v!==left),v=>v.h+(v.tough?5:0)+(v.shield?8:0))[0]
   p.b=[left,lion,right,...others.filter(v=>v!==left&&v!==right)]
  }
 }
 promoteAI(p)
 for(const u of p.b)embrace(p,u)
 if(p.focus===5)p.b=sortBy(p.b,u=>[94,93,104,102].includes(u.id)?4:!machine(u)?3:[96,100,101].includes(u.id)?2:1)
 // A golden giant needs all seven slots, ahead of any shorter stitchers.
 if(expert)tacticalOrder(p)
 const giant=p.b.findIndex(goldenGiant)
 if(giant>0)p.b.unshift(...p.b.splice(giant,1))
 arrange(p.b,true)
 if(expert&&p.g<3&&!handFull(p)&&p.shop.some(priority))p.keepOffer=true
}
function start(hero,pool=tribeIds){
 if(!autoSim)startCoach()
 activeTribes=pool
 if(!autoSim&&parent!==window)parent.postMessage('dusk-match-v1','*')
 if(!autoSim)window.scrollTo(0,0);clearTimeout(timer);pending=[];pendingGold=null;handMode=false;hint=''
 const ids=sample(heroes.map((h,i)=>i).filter(i=>i!==hero&&(i!==6||activeTribes.includes(0))),7)
 players='你 松露 小栗 苍耳 阿岚 白露 星砂 暮鸦'.split(' ').map((n,i)=>({n,i,h:startingHealth,l:1,c:5,b:[]}))
 m=players[0];players.forEach((p,i)=>initHero(p,hero===9?9:i===0?hero:ids[i-1]))
 round=0;freeze=busy=false;last='';old=null;prep()
}
let pairs=[]
function pairUp(){
 const live=players.filter(p=>p.h>0)
 const ghostSeat=live.length%2?pick(live):null
 const mirror=ghostSeat?pick(players.filter(p=>p.h<=0)):null
 ghostMatch=ghostSeat===m
 const pool=live.filter(p=>p!==m&&p!==ghostSeat)
 const recent=m.recentFoes||[]
 const fresh=pool.filter(p=>!recent.includes(p.i))
 foe=ghostMatch?mirror:pick(fresh.length?fresh:pool.filter(p=>p!==old))||pool[0]
 m.recentFoes=[foe.i,...recent.slice(0,1)]
 old=foe;pairs=[]
 if(ghostSeat&&!ghostMatch)pairs.push([ghostSeat,mirror,true])
 const others=sample(pool.filter(p=>p!==foe),pool.length)
 while(others.length)pairs.push([others.pop(),others.pop(),false])
}
function prep(){
 round++;sel=null;hint=''
 for(let p of players)if(p.h>0){
  newTurn(p);stock(p,p===m&&freeze||!!p.keepOffer,true);p.keepOffer=false;offerRound(p)
 }
 freeze=false;pairUp()
 arrange(m.b)
 if(!autoSim){draw();if(m.offer.length)rewardMenu()}
}
function fight(){
 if(busy||pending.length||m.prompts.length||m.offer.length)return
 busy=true;sel=null
 const live=players.filter(p=>p.h>0)
 for(let p of live){
  if(cpu(p))bot(p)
  closeShop(p)
 }
 const before=players.map(p=>p.h)
 const result=duel(m,foe,ghostMatch)
 for(let [a,b,isGhost] of pairs)duel(a,b,isGhost)
 rank=1+live.slice(1).filter(p=>p.h>m.h||p.h>0).length
 last='对阵 '+foe.n+(ghostMatch?'的镜像':'')+' · '+result.msg
 if(!autoSim)begin(result,before)
 return result
}
