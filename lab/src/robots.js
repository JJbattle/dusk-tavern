// Each chassis owns one condition. Inherited skills add effects, never extra clocks.
const machine=u=>nativeType(u,5)
const skillRank=(u,id)=>has(u,id)?(u.id===id?u.z:u.ranks?.[id]||1):0
const jobId=u=>u.id>=93?u.id:u.skills.find(id=>id>=93)
const masteryGoal=u=>u.id>=107&&u.id<=110?(u.id===109?2:3):0
const mastered=u=>!!masteryGoal(u)&&u.task>=masteryGoal(u)
const masteryText=u=>mastered(u)?'◆ 已精通':'精通 '+u.task+'/'+masteryGoal(u)
function canHug(p,u){
 return u?.id===110&&!u.happy&&p.b.includes(u)&&[...p.b,...p.reserve,...p.shop].some(v=>v.id===50)
}
function embrace(p,u){
 if(!canHug(p,u))return false
 u.happy=true
 inheritTypes(u,[2])
 imprint(p,u)
 return true
}
function finishMastery(u){
 if(mastered(u)&&u.id===109)u.wind=u.tough=true
}
const jobSpec=u=>u.id===110&&u.happy?['joy',1,0,'暮星感到快乐（永久满足）','']:rows[jobId(u)]?.[6]
const robotGoal=u=>jobSpec(u)?.[2]||0
const promotionCost=1
const robotReady=u=>u.t===5&&u.l<5&&u.task>=robotGoal(u)
const inheritance=['身材','关键词','技能']
function initRobot(u){
 u.task=0
 if(u.id===100)u.guard=true
}
function robotText(u,id){
 const text=defs[id][skillRank(u,id)===2?'gold':'normal']
 if(id===110&&u.happy)return '摸鱼至：暮星感到快乐（永久满足）。快乐共鸣：其他友方机器人摸鱼成长时，自身获得等量攻血。协作·'+text.slice(text.indexOf('开工：'))
 if(id===jobId(u))return text
 const passive=id===99||id===105?text.split('摸鱼至')[0]:[101,108].includes(id)?rows[id][6][4]:''
 return (skillRank(u,id)===2?'金色 · ':'')+passive+'开工：'+text.split('开工：').at(-1)
}
function mergeRobots(u,pair){
 const trio=[u,...pair]
 if(!trio.some(w=>w.skills.some(i=>i>=93)))return
 const ranks={}
 for(const v of trio)for(const id of v.skills)if(id!==u.id)
  ranks[id]=Math.max(ranks[id]||0,skillRank(v,id))
 u.ranks=ranks
 if(u.t===5)u.task=Math.min(robotGoal(u)||masteryGoal(u),trio.reduce((n,v)=>n+v.task,0))
 if(u.id===110&&trio.some(v=>v.happy)){u.happy=true;inheritTypes(u,[2])}
 finishMastery(u)
}
function promotionCount(p){
 return 1+Math.max(0,...p.b.map(v=>skillRank(v,105)))
}
function applyInheritance(u,v,keep){
 if(keep.includes('身材')){
  v.a+=u.a;v.h+=u.h;v.levels=u.levels?.slice();v.sun=u.sun
  inheritTypes(v,permanentTypes(u))
 }
 if(keep.includes('关键词'))for(const k of Object.keys(keys))if(u[k]){
  if(!v[k])(v.keptKeys??=[]).push(k)
  v[k]=true
 }
 if(keep.includes('技能')){
  v.ranks={}
  for(const i of u.skills)if(i!==v.id){
   v.skills.push(i);v.ranks[i]=skillRank(u,i)
  }
  v.used=u.used.slice()
 }
 v.slot=u.slot
}
function promoteRobot(p,u,v,keep){
 if(p.g<promotionCost||!p.b.includes(u)||!robotReady(u)||v.t!==5||v.l!==u.l+1||!keep.length||
    new Set(keep).size!==keep.length||keep.length>promotionCount(p)||
    promotionCount(p)===3&&keep.length!==3||keep.some(k=>!inheritance.includes(k)))return false
 spend(p,promotionCost)
 applyInheritance(u,v,keep)
 p.b[p.b.indexOf(u)]=acquire(p,v)
 imprint(p,v)
 if(prize(p,612))buff(v,2)
 mergeOwned(p);deliver(p)
 return true
}
// Draw distinct outcomes, not distinct chassis. A gold coach makes all
// inheritance paths identical, so each chassis has a single ticket.
function promotionPool(p,u){
 const limit=promotionCount(p)
 const pool=[]
 for(const d of defs){
  if(d.t!==5||d.l!==u.l+1)continue
  if(limit===3){
   pool.push({v:unit(d.id),keep:inheritance.slice(),extras:[]})
   continue
  }
  const native=unit(d.id)
  const valid=inheritance.filter(k=>k!=='关键词'||Object.keys(keys).some(key=>u[key]&&!native[key]))
  for(const k of valid)pool.push({
   v:unit(d.id),keep:[k],extras:limit===2?valid.filter(x=>x!==k):[]
  })
 }
 return pool
}
function promotionPlans(p,u){
 return sample(promotionPool(p,u),3)
}
function extraPlans({v,keep,extras}){
 return extras.map(k=>({v,keep:[...keep,k],extras:[]}))
}
function promoteAI(p){
 for(const u of p.b.slice().filter(robotReady).sort((a,b)=>skillRank(a,105)-skillRank(b,105))){
  if(p.g<promotionCost)break
  const options=promotionPlans(p,u).flatMap(plan=>plan.extras.length?extraPlans(plan):[plan])
  const {v,keep}=sortBy(options,({v,keep})=>{
   const weights={'身材':u.a+u.h,'关键词':Object.keys(keys).filter(k=>u[k]&&!v[k]).length*7,'技能':u.skills.length*6*u.z}
   return value(p,v)+keep.reduce((s,k)=>s+weights[k],0)
  })[0]
  promoteRobot(p,u,v,keep)
 }
}

// State is held on battle copies. Re-entry and rebirth reuse the same copy.
// Mark a worker before emitting any further events, so a cascade is finite.
function workshop(p,live,grow,cooperate,log,flash){
 let aura=0,running=false,leader=null,expert=false,joy=false
 const queue=[]
 let workers=0
 const memory=Math.max(0,...p.b.map(v=>skillRank(v,99)))
 const bots=()=>live().filter(machine)
 function observe(w){
  if(!jobSpec(w))return
  if(w.idle===undefined){w.idle=true;w.count=0}
  if(!w.idle)return
  if(aura&&machine(w)||w.happy)event('force',w)
  else if(w.id===110){
   w.count=workers
   if(workers>=2)event('command',w)
  }
 }
 function wake(w,source,forced){
  if(!w.idle||!live().includes(w))return
  if(machine(w)&&!w.restBonus&&!forced&&!aura&&w.id!==110){
   grow(w,w.l)
   flash(w,'全勤 +'+w.l+'/+'+w.l)
   log(cardName(w)+' · 全勤奖励 · 永久 +'+w.l+'/+'+w.l)
  }
  w.idle=false
  if(w.t===5&&w.l<5)w.src.task=Math.min(robotGoal(w),w.src.task+1)
  if(masteryGoal(w)&&!mastered(w)){
   w.src.task=++w.task
   if(mastered(w)){
    finishMastery(w);finishMastery(w.src)
    flash(w,'◆ 精通');log(cardName(w)+' · ◆ 精通达成')
   }
  }
  if(forced&&leader&&leader!==w&&machine(w)){
   cooperate(leader,w)
   log('暮星 · 协作唤醒 '+cardName(w))
  }
  flash(w,w.happy?'快乐开工':'开工')
  if(advance(p,611))grow(w,3)
  if(prize(p,911))grow(w,2)
  const friend=source!==w&&live().includes(source)?source:live().find(v=>v!==w)
  const tmpPair=(v,a,h=a)=>{buff(w,a,h);if(v&&v!==w&&live().includes(v))buff(v,a,h)}
  for(const id of w.skills.filter(i=>i>=93)){
   const z=skillRank(w,id)
   log(cardName(w)+' 开工 · '+(forced&&!has(w,110)?'暮星唤醒':jobSpec(w)[3])+' → '+defs[id][z===2?'gold':'normal'].split('开工：').at(-1).split('精通（')[0].split('发动（')[0])
   switch(id){
    case 93:tmpPair(adjacent(live(),w,1),z);break
    case 94:buff(w,z,0);break
    case 95:tmpPair(source,z,z);break
    case 96:tmpPair(friend,z);if(friend)cooperate(w,friend);break
    case 97:{
     const d=defs[source?.id??w.id]
     grow(w,Math.ceil(d.a*z/2),Math.ceil(d.h*z/2));break
    }
    case 98:tmpPair(source,2*z);break
    case 99:tmpPair(friend,2*z);break
    case 100:buff(w,2*z,3*z);w.shield=true;break
    case 101:for(const v of live())buff(v,z);break
    case 102:core(p,4*z,4*z,true);grow(w,4*z);break
    case 103:for(const v of bots())grow(v,z);break
    case 104:buff(w,4*z);w.wind=true;break
    case 105:tmpPair(friend,3*z);break
    case 106:for(const v of live())grow(v,z);break
    case 107:repeat(w.id===107&&mastered(w)?2:1,()=>{for(const v of bots())grow(v,3*z)});break
    case 108:for(const v of live())grow(v,2*z);w.shield=true;break
    case 109:grow(w,5*z);w.cleave=true;break
    case 110:
     if(z>aura)leader=w
     joy ||= !!w.happy
     expert ||= w.id===110&&mastered(w)
     aura=Math.max(aura,z)
     for(const v of live())if(v.idle&&machine(v))event('force',v)
     break
   }
  }
  event('work',w)
 }
 function event(type,source){
  queue.push([type,source])
  if(running)return
  running=true
  while(queue.length){
   const [kind,v]=queue.shift()
   if(kind==='force'||kind==='command'){wake(v,null,kind==='force');continue}
   if(kind==='work'&&machine(v))workers++
   for(const w of live()){
    if(!w.idle)continue
    const [key,need]=jobSpec(w)
    if(w.id===110&&kind==='work'&&!machine(v))continue
    const matches=
     key==='restOther'?kind==='rest'&&v!==w:
     key==='hurtSelf'?kind==='hurt'&&v===w:
     key===kind&&(kind!=='rest'||v===w)&&(kind!=='attack'||v!==w)
    if(matches&&++w.count>=need)wake(w,v,false)
   }
  }
  running=false
 }
 function begin(w){
  const skip=!!w.idle
  if(skip||aura&&machine(w)){
   const n=(w.l*(aura||1)+(prize(p,912)?1:0))*(expert?2:1)
   const saved=machine(w)&&(memory===2||memory===1&&!w.restBonus)
   let keyword=''
   if(saved)grow(w,n)
   else buff(w,n)
   if(!w.restBonus){
    w.restBonus=true
    const pool=['tough','wind','shield','cleave'].filter(k=>!w[k])
    for(let i=0;i<(expert?2:1)&&pool.length;i++){
     const k=pick(pool)
     w[k]=true
     pool.splice(pool.indexOf(k),1)
     keyword+=(keyword?'、':'')+keys[k]
    }
   }
   flash(w,{growth:n,saved,keyword,command:!!aura})
   log(cardName(w)+(skip?' 摸鱼 · 跳过攻击':' 暮星加班')+(saved?' · 永久 +':' · 本场 +')+n+'/+'+n+(keyword?' · 本场'+keyword:''))
   // Echo the resolved amount and duration, without granting another rest event.
   if(joy&&machine(w)){
    for(const star of live()){
     if(star.id!==110||!star.happy||star.src===w.src)continue
     if(saved)grow(star,n)
     else buff(star,n)
     flash(star,{growth:n,saved,resonance:true})
     log('快乐共鸣 · '+cardName(w)+' → '+cardName(star)+(saved?' 永久 +':' 本场 +')+n+'/+'+n)
    }
   }
   if(skip)event('rest',w)
  }
  return skip
 }
 return {observe,event,begin,get joy(){return joy},get aura(){return aura*(expert?2:1)}}
}
