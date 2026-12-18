// Card IDs 93–110 are stable save/catalog identifiers. Only native tasks advance.
const workKeys=['design','revise','execute']
Object.assign(keys,{design:'构思',revise:'修正',execute:'执行'})
const robotGoals=[4,4,6,6,6,8,8,1,8,10,10,10,10,10,8,6,10,2]
const robotGoal=u=>robotGoals[u.id-93]
const machine=u=>nativeType(u,5)
const original=u=>u.src||u
const skillRank=(u,id)=>has(u,id)?(u.id===id?u.z:u.ranks?.[id]||1):0
const robotReady=u=>u.t===5&&u.l<5&&u.task>=robotGoal(u)
const inheritance=['身材','关键词','技能']
function initRobot(u){
 u.task=0
 const mask=[1,4,2,4,0,1,2,1,4,3,2,4,0,5,3,6,4,7][u.id-93]
 workKeys.forEach((k,i)=>{if(mask&(1<<i))u[k]=true})
}
function robotText(u,id){
 const text=defs[id][skillRank(u,id)===2?'gold':'normal']
 const effect=text.replace(/^[构思修正执行、]+。/,'')
 if(id!==u.id)return (skillRank(u,id)===2?'金色 · ':'')+effect.split(' ')[0]
 const tags=workKeys.filter(k=>u[k]).map(k=>keys[k])
 return (tags.length?tags.join('、')+'。':'')+effect
}
function mergeRobots(u,pair){
 const trio=[u,...pair]
 if(!trio.some(w=>w.skills.some(i=>i>=93)))return
 const ranks={}
 for(const v of trio)for(const id of v.skills)if(id!==u.id)
  ranks[id]=Math.max(ranks[id]||0,skillRank(v,id))
 u.ranks=ranks
 if(u.t===5)u.task=Math.min(u.l<5?robotGoal(u):Infinity,trio.reduce((n,v)=>n+v.task,0))
 u.boost=trio.reduce((n,v)=>n+(v.boost||0),0)
 u.projects=trio.flatMap(v=>v.projects||[])
}
const growthListeners=new WeakMap()
function robotGrowth(v){growthListeners.get(v)?.(v)}
function taskStep(u){
 const v=original(u)
 if(v.l<5)v.task=Math.min(robotGoal(v),v.task+1)
 else v.task++
}
function robotReward(p,id,n=1){
 const pool=defs.filter(d=>d.t===5&&(id===110||d.l===5)).map(d=>d.id)
 repeat(n,()=>p.payouts.push({key:id,pool}))
}
function cycleRobot(p,u,board,gain,log){
 const v=original(u)
 if(v.t!==5||v.l!==5)return
 while(v.task>=robotGoal(v)){
  v.task-=robotGoal(v)
  v.cycles=(v.cycles||0)+1
  const bots=board.filter(machine)
  let prizeText=robotPrize(v)
  if(v.id===107)for(const w of bots)gain(w,6)
  if(v.id===108){
   const w=pick(bots.filter(w=>workKeys.some(k=>!w[k])))
   if(w){
    const key=pick(workKeys.filter(k=>!w[k]))
    setKey(w,key)
    prizeText=(w.slot+1)+'号 '+cardName(w)+' 永久获得'+keys[key]
   }else{
    for(const w of bots)gain(w,5)
    prizeText='存活机器人永久 +5/+5'
   }
  }
  if(v.id===109)v.boost=(v.boost||0)+1
  if(v.id===110)robotReward(p,110)
  log(names[v.id]+' · 循环达成 · '+prizeText)
 }
}
function promotionCount(p,u){
 return Math.min(3,1+p.b.reduce((n,v)=>n+(v===u?0:skillRank(v,110)),0))
}
function promotionChoices(u){
 return sample(defs.filter(d=>d.t===5&&d.l===u.l+1),3).map(d=>unit(d.id))
}
function promoteRobot(p,u,v,keep){
 if(!p.b.includes(u)||!robotReady(u)||v.t!==5||v.l!==u.l+1||!keep.length||
    keep.length>promotionCount(p,u)||keep.some(k=>!inheritance.includes(k)))return false
 const others=p.b.filter(w=>w!==u)
 const fraction=Number(keep.includes('身材'))+others.reduce((n,w)=>n+skillRank(w,105)/2,0)
 for(const k of ['a','h'])v[k]+=Math.ceil(u[k]*fraction)
 if(keep.includes('身材')){v.levels=u.levels;v.sun=u.sun}
 if(keep.includes('关键词'))for(const k of Object.keys(keys))if(u[k])v[k]=true
 if(keep.includes('技能')){
  v.ranks={}
  for(const i of u.skills)if(i!==v.id){
   v.skills.push(i);v.ranks[i]=skillRank(u,i)
  }
  v.projects=u.projects
  v.used=u.used.slice()
 }
 v.slot=u.slot
 p.b[p.b.indexOf(u)]=acquire(p,v)
 imprint(p,v)
 if(prize(p,612))buff(v,4)
 for(const w of others)if(w.id===110){
  taskStep(w)
  cycleRobot(p,w,p.b,buff,s=>say(p,s))
 }
 mergeOwned(p);deliver(p)
 return true
}
function promoteAI(p){
 for(const u of p.b.slice().filter(robotReady)){
  const v=sortBy(promotionChoices(u),w=>value(p,w))[0]
  const weights={'身材':u.a+u.h,'关键词':Object.keys(keys).filter(k=>u[k]&&!v[k]).length*7,'技能':u.skills.length*6*u.z}
  promoteRobot(p,u,v,sortBy(inheritance,k=>weights[k]).slice(0,promotionCount(p,u)))
 }
}

// All six tiers use the same event vocabulary. A higher effect grade never
// changes the creation tier or resets accumulated progress.
const blueprints=[
 ['attack','攻击','随机友军本场攻血',2],
 ['hurt','承伤','全体友军本场攻血',1],
 ['team','协作','随机机器人永久攻血',1],
 ['death','阵亡','随机友军永久攻血',1],
 ['growth','成长','随机两名友军本场攻血',2],
 ['work','工作','全体机器人本场攻血',1],
 ['attack','攻击','随机友军本场攻击',2,true],
 ['enter','登场','全体友军本场攻击',2],
 ['team','协作','名友军获得本场圣盾',0]
]
const projects=[
 ['kill',6,'击杀','全队永久获得随机关键词'],
 ['death',10,'阵亡','全队永久+10/+10'],
 ['team',12,'协作','发现五星机器人']
]
function projectLabel(x){
 const [,goal,label,reward]=projects[x.kind]
 return label+' '+x.done+'/'+goal+' · '+reward
}
function blueprintLabel(x){
 const [,event,effect,multi,loop]=blueprints[x.kind]
 if(!multi)return x.level+'级 '+event+' '+x.done+'/'+x.need+' → '+Math.ceil(x.power/2)+effect
 return x.level+'级 '+(loop?'每':'')+event+' '+x.done+'/'+x.need+' → '+effect+' +'+multi*x.power+(x.save?'（永久）':'')
}
function factory(p,live,grow,cooperate,log,flash){
 let holder=null,items=[],running=false
 const events=[]
 const bots=()=>live().filter(machine)
 const workers=id=>live().filter(w=>has(w,id))
 function tick(u){
  taskStep(u)
  cycleRobot(p,u,live(),grow,log)
 }
 function credit(id){for(const w of live())if(w.id===id)tick(w)}
 function finishProject(w,x){
  const src=original(w)
  src.projects.splice(src.projects.indexOf(x),1)
  const n=skillRank(w,100)||1
  if(x.kind===0)for(const v of live())drum(v,n,k=>setKey(v,k))
  if(x.kind===1)for(const v of live())grow(v,10*n)
  if(x.kind===2)robotReward(p,100,n)
  if(w.id===100)tick(w)
  log('长期计划完成 · '+projects[x.kind][3])
 }
 function payout(x){
  const [, , ,multi]=blueprints[x.kind],n=multi*x.power
  if(!multi){
   const targets=sample(live().filter(v=>!v.shield),Math.ceil(x.power/2))
   for(const v of targets)v.shield=true
   return targets
  }
  const targets=[1,7].includes(x.kind)?live():x.kind===5?bots():
    sample(x.kind===2?bots():live(),x.kind===4?2:1)
  for(const w of targets)(x.save||[2,3].includes(x.kind)?grow:buff)(w,n,x.kind>=6?0:n)
  return targets
 }
 function settle(x){
  let completed=false
  while(items.includes(x)&&x.done>=x.need){
   completed=true
   const loop=blueprints[x.kind][4]
   const label=blueprints[x.kind][1]+' '+x.done+'/'+x.need
   if(loop)x.done-=x.need
   else items.splice(items.indexOf(x),1)
   const times=1+x.extra
   x.extra=0
   repeat(times,()=>{
    const targets=payout(x)
    const n=blueprints[x.kind][3]*x.power
    const effect=n?(x.save||[2,3].includes(x.kind)?'永久':'本场')+' +'+n+(x.kind>=6?'攻击':'/+'+n):'本场圣盾'
    log('兑现 · '+cardName(x.owner)+' · '+label+' → '+(targets.length?(targets.length===live().length?'全体存活友军':targets.map(v=>v.slot+1).join('、')+'号位')+' '+effect:'无有效目标'))
   })
   const owner=x.owner,n=skillRank(owner,93)
   if(n){
    if(live().includes(owner))grow(owner,n)
    else buff(original(owner),n)
   }
   for(const v of p.b)if(v.t===5&&v.l<5&&v.id!==100)taskStep(v)
   credit(109)
   if(advance(p,611))grow(pick(bots()),3)
   for(const w of workers(101))grow(pick(bots()),skillRank(w,101))
  }
  return completed
 }
 // Snapshot eligible entries on emission. Nested rewards are drained in FIFO
 // order; repeating entries listen only to attacks, never to their own buffs.
 function event(type){
  events.push({type,list:items.filter(x=>blueprints[x.kind][0]===type)})
  if(running)return
  running=true
  while(events.length){
   const e=events.shift()
   for(const w of workers(100))for(const x of [...(original(w).projects||[])]){
    const [key,goal]=projects[x.kind]
    if(e.type===key&&++x.done>=goal)finishProject(w,x)
   }
   for(const x of e.list)if(items.includes(x)){x.done++;settle(x)}
  }
  running=false
 }
 function observe(w){
  growthListeners.set(w,()=>event('growth'))
  growthListeners.set(original(w),()=>{
   if(!live().includes(w))event('growth')
  })
 }
 function proposed(w){
  credit(107)
 }
 function append(w,level){
  if(items.length>=30){log('计划已满 · 上限30条');return}
  const kind=Math.floor(R()*(level>=3?blueprints.length:blueprints.length-1))
  const save=!!blueprints[kind][3]&&![2,3].includes(kind)&&(w.saved||0)<skillRank(w,106)*2
  if(save)w.saved=(w.saved||0)+1
  const x={kind,level,owner:w,save,done:0,need:Math.ceil(level/2),power:level,extra:0}
  items.push(x);proposed(w)
  log(cardName(w)+' 提出 · '+blueprintLabel(x))
 }
 function design(w){
  if(!w.design){
   if(!items.length)append(w,1)
   return
  }
  const src=original(w)
  const level=Math.min(6,w.l+(skillRank(w,102)||Number(R()<.25)))
  if(has(w,100)){
   src.projects??=[]
   if(src.projects.length)return
   const x={kind:Math.floor(R()*projects.length),done:0}
   src.projects.push(x);proposed(w);log('长期计划 · '+projectLabel(x))
  }else append(w,level)
  repeat(skillRank(w,98),()=>append(w,Math.max(1,level-1)))
  for(const v of workers(107))if(v!==w)repeat(skillRank(v,107),()=>append(v,level))
  flash(w,'构思');event('work')
 }
 function revise(w){
  const parallel=skillRank(w,103)
  const todo=parallel?items.slice():sample(items,1)
  if(!todo.length)return
  flash(w,'修正')
  while(todo.length){
   const x=todo.shift()
   if(!items.includes(x))continue
   const old=x.need
   x.need=Math.max(1,old-(parallel||1))
   x.power+=skillRank(w,95)
   if(!x.doubled&&has(w,108)){x.extra=skillRank(w,108);x.doubled=true}
   credit(108)
   log(cardName(w)+' 修正 · '+blueprintLabel(x))
   if(settle(x)&&has(w,99))todo.push(...sample(items.filter(y=>y!==x&&!todo.includes(y)),skillRank(w,99)))
  }
  event('work')
 }
 function execute(w){
  const n=1+Number(!!firstPrize(p,911,3))+2*skillRank(w,109)+(original(w).boost||0)
  flash(w,'执行');log(cardName(w)+' 执行 +'+n)
  if(has(w,94)){
   if(live().includes(w))grow(w,skillRank(w,94),0)
   else buff(original(w),skillRank(w,94),0)
  }
  for(const x of items.slice())if(items.includes(x)){x.done+=n;settle(x)}
  event('work')
 }
 function pass(w,lost=false){
  if(holder!==w)return
  holder=bots().find(v=>v.slot>w.slot)
  if(!holder){
   log((lost?'计划破产':'计划销毁')+' · 剩余 '+items.length+' 条')
   items=[];return
  }
  log('协作传递 · '+cardName(w)+' → '+cardName(holder)+' · '+items.length+' 条')
  if(firstPrize(p,912,3))grow(holder,4)
  const n=skillRank(w,96)
  if(n)grow(holder,n,2*n)
  cooperate(w,holder)
  repeat(skillRank(holder,104),()=>execute(holder))
 }
 function begin(w){
  if(!machine(w))return
  if(holder&&holder!==w&&holder.slot>w.slot)return
  holder=w
  design(w)
  if(w.revise)revise(w)
 }
 function end(w){
  if(holder!==w)return
  if(w.execute)execute(w)
  pass(w)
 }
 function leave(w,dead){
  if(dead){
   event('death')
   if(machine(w))for(const v of workers(97)){
    const n=skillRank(v,97)/4
    grow(v,Math.ceil(defs[w.id].a*n),Math.ceil(defs[w.id].h*n))
   }
   if(has(w,109))execute(w)
  }
  pass(w,true)
 }
 function snapshot(w){
  return holder===w?'持有计划 · '+(items.map(blueprintLabel).join(' ｜ ')||'空计划'):''
 }
 live().forEach(observe)
 return {begin,end,event,leave,observe,snapshot}
}

const robotJob=u=>u.id===100?'完成长期计划':u.l<5?'团队兑现':['团队提出','团队修正','团队兑现','队友晋升'][u.id-107]
const robotPrize=u=>u.l<5?'免费升至★'+(u.l+1):['存活机器人永久 +6/+6','补工作关键词，齐全则机器人永久 +5/+5','执行永久 +1 进度','发现机器人，任务预填一半'][u.id-107]
