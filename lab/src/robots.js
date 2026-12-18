// Each chassis owns one condition. Inherited skills add effects, never extra clocks.
const machine=u=>nativeType(u,5)
const skillRank=(u,id)=>has(u,id)?(u.id===id?u.z:u.ranks?.[id]||1):0
const jobId=u=>u.id>=93?u.id:u.skills.find(id=>id>=93)
const jobSpec=u=>rows[jobId(u)]?.[6]
const robotGoal=u=>jobSpec(u)?.[2]||0
const robotReady=u=>u.t===5&&u.l<5&&u.task>=robotGoal(u)
const inheritance=['身材','关键词','技能']
function initRobot(u){
 u.task=0
 if(u.id===100)u.guard=true
}
function robotText(u,id){
 const text=defs[id][skillRank(u,id)===2?'gold':'normal']
 if(id===jobId(u))return text
 const passive=id===105?text.split('摸鱼至')[0]:[101,108].includes(id)?rows[id][6][4]:''
 return (skillRank(u,id)===2?'金色 · ':'')+passive+'开工：'+text.split('开工：').at(-1)
}
function mergeRobots(u,pair){
 const trio=[u,...pair]
 if(!trio.some(w=>w.skills.some(i=>i>=93)))return
 const ranks={}
 for(const v of trio)for(const id of v.skills)if(id!==u.id)
  ranks[id]=Math.max(ranks[id]||0,skillRank(v,id))
 u.ranks=ranks
 if(u.t===5)u.task=Math.min(robotGoal(u),trio.reduce((n,v)=>n+v.task,0))
}
function promotionCount(p){
 return 1+Math.max(0,...p.b.map(v=>skillRank(v,105)))
}
function promotionChoices(u){
 return sample(defs.filter(d=>d.t===5&&d.l===u.l+1),3).map(d=>unit(d.id))
}
function promoteRobot(p,u,v,keep){
 if(!p.b.includes(u)||!robotReady(u)||v.t!==5||v.l!==u.l+1||!keep.length||
    new Set(keep).size!==keep.length||keep.length>promotionCount(p)||
    promotionCount(p)===3&&keep.length!==3||keep.some(k=>!inheritance.includes(k)))return false
 if(keep.includes('身材')){v.a+=u.a;v.h+=u.h;v.levels=u.levels;v.sun=u.sun}
 if(keep.includes('关键词'))for(const k of Object.keys(keys))if(u[k])v[k]=true
 if(keep.includes('技能')){
  v.ranks={}
  for(const i of u.skills)if(i!==v.id){
   v.skills.push(i);v.ranks[i]=skillRank(u,i)
  }
  v.used=u.used.slice()
 }
 v.slot=u.slot
 p.b[p.b.indexOf(u)]=acquire(p,v)
 imprint(p,v)
 if(prize(p,612))buff(v,2)
 mergeOwned(p);deliver(p)
 return true
}
function promoteAI(p){
 for(const u of p.b.slice().filter(robotReady).sort((a,b)=>skillRank(a,105)-skillRank(b,105))){
  const v=sortBy(promotionChoices(u),w=>value(p,w))[0]
  const weights={'身材':u.a+u.h,'关键词':Object.keys(keys).filter(k=>u[k]&&!v[k]).length*7,'技能':u.skills.length*6*u.z}
  promoteRobot(p,u,v,sortBy(inheritance,k=>weights[k]).slice(0,promotionCount(p,u)))
 }
}

// State is held on battle copies. Re-entry and rebirth reuse the same copy.
// Mark a worker before emitting any further events, so a cascade is finite.
function workshop(p,live,grow,cooperate,log,flash){
 let aura=0,running=false
 const queue=[]
 const bots=()=>live().filter(machine)
 function observe(w){
  if(!jobSpec(w))return
  if(w.idle===undefined){w.idle=true;w.count=0}
  if(!w.idle)return
  if(aura||has(w,110))event('force',w)
 }
 function wake(w,source,forced){
  if(!w.idle||!live().includes(w))return
  w.idle=false
  if(w.t===5&&w.l<5)w.src.task=Math.min(robotGoal(w),w.src.task+1)
  flash(w,has(w,110)?'快乐开工':'开工')
  if(advance(p,611))grow(w,3)
  if(prize(p,911))grow(w,2)
  const friend=source!==w&&live().includes(source)?source:live().find(v=>v!==w)
  const tmpPair=(v,a,h=a)=>{buff(w,a,h);if(v&&v!==w&&live().includes(v))buff(v,a,h)}
  for(const id of w.skills.filter(i=>i>=93)){
   const z=skillRank(w,id)
   log(cardName(w)+' 开工 · '+(forced&&!has(w,110)?'暮星唤醒':jobSpec(w)[3])+' → '+defs[id][z===2?'gold':'normal'].split('开工：').at(-1))
   switch(id){
    case 93:tmpPair(adjacent(live(),w,1),z);break
    case 94:buff(w,z,z);break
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
    case 107:for(const v of bots())grow(v,3*z);break
    case 108:for(const v of live())grow(v,2*z);w.shield=true;break
    case 109:grow(w,5*z);w.cleave=true;break
    case 110:
     aura=Math.max(aura,z)
     for(const v of live())if(v.idle)event('force',v)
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
   if(kind==='force'){wake(v,null,true);continue}
   for(const w of live()){
    if(!w.idle)continue
    const [key,need]=jobSpec(w)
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
   const n=(aura||!w.rested)?w.l*(aura||1)+(prize(p,912)?1:0):0
   let keyword=''
   if(n){
    grow(w,n)
    if(!w.restBonus){
     w.restBonus=true
     const pool=['tough','wind','shield','cleave'].filter(k=>!w[k])
     if(pool.length){
      const k=pick(pool)
      w[k]=true
      keyword=keys[k]
     }
    }
    flash(w,{growth:n,keyword,command:!!aura})
   }else flash(w,'摸鱼')
   log(cardName(w)+(skip?' 摸鱼 · 跳过攻击':' 暮星加班')+(n?' · 永久 +'+n+'/+'+n:'')+(keyword?' · 本场'+keyword:''))
   if(skip){w.rested=true;event('rest',w)}
  }
  return skip
 }
 return {observe,event,begin,get aura(){return aura}}
}
