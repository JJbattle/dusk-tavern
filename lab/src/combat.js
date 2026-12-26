// Complete segments sharing a member form one chain, in opening slot order.
const stitchRoles=[['头部',null],['躯干','wind'],['手臂','cleave'],['腿部','tough']]
const goldStitchRoles=[0,2,2,1,1,3,3].map(i=>stitchRoles[i])
const goldenGiant=u=>u.z===2&&has(u,27)
function stitchPlan(board){
 const plans=[]
 let chain=[]
 for(const slot of positions){
  const head=atSlot(board,slot)
  if(!head)continue
  const size=has(head,27)?4:has(head,20)?2:0
  if(!size)continue
  const roles=goldenGiant(head)?goldStitchRoles:size===4?stitchRoles:[stitchRoles[0],stitchRoles[3]]
  const parts=roles.map((_,j)=>atSlot(board,slot+j))
  const ready=slot+roles.length<=positions.length&&parts.every(Boolean)
  if(ready){
   if(!chain.includes(head))chain=[]
   for(const part of parts)if(!chain.includes(part))chain.push(part)
  }
  plans.push({slot,roles,parts,ready,chain:ready?chain:null,bonus:head.z===2?(size===4?3:2):0})
 }
 return plans
}
// Recruit links follow the current arrangement. In combat use the established
// slots, including gaps left by casualties and new occupants of those slots.
const combatLinks=new WeakMap()
function linkedParts(board,target){
 if(!target)return []
 const links=combatLinks.get(board)
 if(links){
  const slots=links[target.slot]
  if(!slots||!board.includes(target))return [target]
  return board.filter(w=>w.h>0&&slots.has(w.slot))
 }
 if(!board.includes(target))return [target]
 if(board.some(w=>w.slot==null))arrange(board)
 return stitchPlan(board).find(p=>p.ready&&p.chain.includes(target))?.chain||[target]
}
function linkedTargets(board,list){
 return [...new Set(list.flatMap(v=>linkedParts(board,v)))]
}
function shareBuff(board,target,a,h=a,grow=buff){
 for(const v of linkedParts(board,target))grow(v,a,h)
}
const canAttach=(p,v)=>p.b.includes(v)&&(undead(v)||linkedParts(p.b,v).length>1)
// Battle copies carry damage and spent keywords. Only grow writes through to the permanent unit.
function heroYield(p,loot){
 switch(p.hero){
  case 0:return p.steps.map((n,t)=>n?tribes[t]+' +'+runeBonus(n)+' ('+n%3+'/3)':'').filter(Boolean).join(' · ')||'尚未上阵种族牌'
  case 1:return p.rewound?'回溯 1 次 · 花费 1 金':'未回溯'
  case 2:return p.used?'分配 '+p.charges+' 次 +1/+1':'未强化'
  case 3:return p.potReward?'出锅 '+p.potReward.join('/'):'食材 '+p.pot.length+'/3'
  case 4:return p.mark==null?"未指定种族":tribes[p.mark]+' · 获得 '+loot+' 张复制'
  case 5:return '购入加成 +'+p.invested+'/+'+p.invested+' · 下轮投资 '+(p.invest.map((n,t)=>n?tribes[t]+' +'+n:'').filter(Boolean).join('、')||'无')
  case 6:return '减费 '+p.discount+' 金 · 触发发现 '+p.snowEarned+' 次'
  case 7:return p.changed||'未换形'
  case 8:return round<3?'沉睡中':(round===3?'三星发现 ×2 · ':'')+'存下 '+p.bank+' 金'
  default:return '无技能'
 }
}
function duel(p,q,ghost=false){
 const seats=[p,ghost?structuredClone(q):q],record=p===m&&!autoSim,frames=[],intro=[]
 let signals=[],kingsLog=[]
 const roster=new Map()
 const paused=new Set()
 const collectedBones=new Set() // Original cards keep their limit through rebirth and re-entry.
 function flushKings(f){
  f.kings.push(...kingsLog);kingsLog=[]
 }
 function snapshotTasks(f){
  if(!f)return
  f.joy=factories.map(team=>team?.joy)
  f.command=factories.map(team=>team?.aura||0)
  f.jobs=[...roster].map(([v,from])=>({...v.src,from,worked:!v.idle,count:v.count}))
  for(const w of f.flat())if(w.src){
   w.task=w.src.task
   const actual=teams.flat().find(v=>v.src===w.src)
   if(actual&&actual.idle!==undefined){w.idle=actual.idle;w.count=actual.count}
  }
 }
 const flash=(u,label)=>{if(record)signals.push({u:u.src,label})}
 let notes=intro,steps=0,depth=0
 const note=(s,msg)=>{if(record)notes.push((s?'敌':'我')+' · '+msg)}
 const stats=[new Map(),new Map()],loot=[0,0]
 const make=(src,s)=>{
  if(record)stats[s].set(src,{id:src.id,z:src.z,a:src.a,h:src.h,dealt:0,taken:0,kills:0})
  return {...src,src,counts:{},...(record?{opening:Object.keys(keys).filter(k=>src[k])}:{})}
 }
 for(let p of seats)arrange(p.b)
 const teams=seats.map((p,s)=>p.b.map(v=>make(v,s))),hands=seats.map((p,s)=>p.reserve.filter(v=>!v.core&&!lockedCard(v)).sort((a,b)=>(a.handSlot??99)-(b.handSlot??99)).map(v=>make(v,s)))
 // A spent temporary shield may never appear in a pre-hit snapshot.
 function consume(v,k){
  v[k]=false
  if(record)v.spent={...v.spent,[k]:true}
 }
 const starters=new Set(teams.flat())
 const cursor=[0,0],queue=[[],[]],actions=[]
 const tide=new Map(),charges=[]
 const name=cardName, alive=(s,u)=>teams[s].includes(u)&&u.h>0
 const live=s=>teams[s].filter(v=>v.h>0)
 const skill=(s,id)=>withSkill(live(s),id)
 const grow=(v,a,h=a)=>{if(v){buff(v,a,h);buff(v.src,a,h)}}
 const factories=seats.map((p,s)=>[...teams[s],...hands[s]].some(w=>jobSpec(w)||machine(w))?
  workshop(p,()=>live(s),grow,(u,v)=>cooperate(s,u,v),msg=>note(s,msg),flash):null)
 function observe(s,u){
  if(record&&!s&&jobSpec(u)&&!roster.has(u))roster.set(u,u.src.task)
  factories[s]?.observe(u)
 }

 // Stolen cards count as hand arrivals but cannot join this fight.
 const stolen=[[],[]]
 function handFrame(s){
  const slots=new Set()
  const cards=[...seats[s].reserve.filter(v=>v.core||lockedCard(v)),...hands[s],...stolen[s]]
  const snapshot=cards.map(v=>{
   const {src,...copy}=v
   if(slots.has(copy.handSlot))delete copy.handSlot
   if(copy.handSlot!=null)slots.add(copy.handSlot)
   if(tide.has(v))copy.queued=true
   return copy
  })
  let next=0
  for(const v of snapshot)if(v.handSlot==null){
   while(slots.has(next))next++
   v.handSlot=next++
  }
  return snapshot
 }
 function produce(s,v){
  if(handFull(seats[s]))return
  give(seats[s],v,true);hands[s].push(make(v,s));note(s,'获得'+name(v))
 }
 // A completed segment owns its slots for the fight, even after a member dies.
 const segments=teams.map(board=>stitchPlan(board).filter(p=>p.slot+p.roles.length<=7))
 const groups=[[],[]],borrowed=new Map()
 teams.forEach((line,s)=>combatLinks.set(line,groups[s]))
 function linkedLive(s){
  const board=live(s)
  combatLinks.set(board,groups[s])
  return board
 }
 function leavePart(u){
  for(const key of borrowed.get(u)||[])delete u[key]
  borrowed.delete(u)
 }
 function fitPart(s,w,role,announce){
  const [part,key]=role
  if(!key)return
  w.undead=w.src.undead=true
  if(!w[key]){
   if(!borrowed.has(w))borrowed.set(w,[])
   borrowed.get(w).push(key)
   w[key]=true
  }
  if(announce)note(s,name(w)+' 接替第'+(w.slot+1)+'格'+part+' · '+keys[key])
 }
 function stitch(s,guest=null){
  for(const plan of segments[s]){
   const {slot,roles,bonus}=plan
   if(plan.active){
    const role=roles[guest.slot-slot]
    if(role)fitPart(s,guest,role,true)
    continue
   }
   const members=roles.map((_,j)=>atSlot(teams[s],slot+j))
   if(members[0]!==plan.parts[0]||!members.every(w=>w&&w.h>0))continue
   plan.active=true
   // A newly filled gap may join two already active chains.
   const chain=new Set()
   for(const w of members)for(const k of groups[s][w.slot]||[w.slot])chain.add(k)
   for(const k of chain)groups[s][k]=chain
   members.forEach((w,j)=>{
    fitPart(s,w,roles[j],false)
    if(!guest&&bonus)grow(w,bonus)
   })
   note(s,(roles.length===7?'金色巨型缝合怪 · 七格':name(members[0]))+(guest?' 补齐缝合 ':' 缝合 ')+members.map(name).join(' → '))
  }
 }
 // React only to a new freeze. Finish the current damage packet before a counterattack.
 const freezes=[]
 function freezeUnit(s,u){
  if(!alive(s,u)||u.frozen)return
  u.frozen=true
  for(const f of factories)f?.event("freeze",u)
  for(const side of [0,1])for(const lord of skill(side,17)){
   grow(lord,2);flash(lord,'冰冻 +2/+2')
   note(side,'极寒领主 · 永久 +2/+2')
  }
  note(s,name(u)+' 冻结')
  const cats=skill(s,53).filter(v=>v!==u&&!v.frozen)
  if(cats.length)freezes.push({s,u,cats})
 }
 function resolveFreezes(){
  for(const {s,u,cats} of freezes.splice(0)){
   if(!alive(s,u)||!u.frozen)continue
   for(const cat of cats){
    if(!alive(s,cat)||cat.frozen)continue
    if(live(1-s).length)attack(s,cat,false,'疾风猎豹追击')
    if(!alive(s,u))break
    thaw(s,u)
    const n=4*cat.z
    for(const w of linkedTargets(teams[s],[cat,u]))grow(w,n)
    note(s,'疾风猎豹 · 双方 +'+n+'/+'+n)
   }
  }
 }
 function thaw(s,u){
  if(!u.frozen)return
  u.frozen=false
  if(firstPrize(seats[s],908,2))shareBuff(teams[s],adjacent(teams[s],u,-1),Math.min(15,Math.ceil(u.a/2)),0)
  if(has(u,13))flash(u,'解冻')
  for(const w of skill(s,49))if(w!==u)flash(w,'护盾')
  if(has(u,13))u.shield=true
  if(skill(s,49).some(v=>v!==u))for(const w of linkedParts(teams[s],u))w.shield=true
  note(s,name(u)+' 解冻'+(u.shield?' 获盾':''))
 }
 function enter(s,u,back=false){
  observe(s,u)
  factories[s]?.event("enter",u)
  stitch(s,u)
  flash(u,back?'回归':'登场')
  note(s,name(u)+(back?' 回归':' 登场'))
  const b=linkedLive(s),hand=hands[s]
  if(nativeType(u,3)){
   if(firstPrize(seats[s],907,3))for(const w of linkedParts(b,u))w.shield=true
   if(back&&firstPrize(seats[s],906,2))for(let w of hand)if(nativeType(w,3))grow(w,u.l)
   fishEnter(seats[s],u,b,hand,grow,flash,msg=>note(s,msg))
  }
  const call=tide.get(u)
  if(call){
   tide.delete(u)
   // Queue in hand order. fill completes all available entries before attacks run.
   charges.push(()=>{
    for(let i=0;i<call.count&&alive(s,u)&&!u.frozen&&live(1-s).length;i++){
     attack(s,u,false,'万潮召集者 · 登场突击')
    }
    if(has(u,67)&&alive(s,u))upstream(s,u)
   })
  }else if(has(u,67))actions.push(()=>upstream(s,u))
 }
 function upstream(s,u){
   if(!live(1-s).length)return
   repeat(u.z,()=>attack(s,u,false,'逆流'))
   if(alive(s,u)&&hands[s].length<10){remove(s,u);hands[s].push(u);note(s,name(u)+' 回手');fill(s)}
 }
 function remove(s,u){
  const i=teams[s].indexOf(u)
  if(i>=0){leavePart(u);teams[s].splice(i,1)}
  return i
 }
 function play(s,u,preferred=u.slot){
  let h=hands[s],j=h.indexOf(u)
  if(j<0||teams[s].length>=7)return
  h.splice(j,1);u.slot=vacancy(teams[s],preferred)
  teams[s].push(u);arrange(teams[s]);enter(s,u,!!u.back);u.back=false
 }
 function fill(s){
  while(queue[s].length&&teams[s].length<7){
   const card=queue[s].shift()
   play(s,card,card.back?card.slot:tide.get(card)?.slot)
  }
  while(teams[s].length<7){
   const v=available(s).find(v=>v.evolved)
   if(!v)break
   play(s,v)
  }
 }
 const available=s=>hands[s].filter(v=>!v.back&&!tide.has(v))
 function swap(s,u,kind){
  const hand=available(s)
  const v=kind===64?hand.find(w=>has(w,64)&&w.l<u.l):kind===57?hand[0]:pick(hand.filter(w=>nativeType(w,3)))
  if(!v||!alive(s,u))return u
  flash(kind===64?v:u,'换位')
  leavePart(u)
  hands[s].splice(hands[s].indexOf(v),1,u)
  v.slot=u.slot;u.back=true;queue[s].push(u);teams[s][teams[s].indexOf(u)]=v
  if(kind===56)shareBuff(teams[s],v,2*u.z,2*u.z,grow)
  if(kind===57&&v.l!==u.l)for(const w of linkedParts(teams[s],v))w[v.l<u.l?'tough':'wind']=true
  if(kind===57&&u.z===2||kind===64&&v.z===2)for(const w of linkedParts(teams[s],v))w.shield=true
  note(s,name(u)+' 换下');enter(s,v)
  return v
 }
 function rattle(s,u){
  if(u.skills.some(k=>deathIds.has(k)))flash(u,'亡语')
  if(has(u,51)){
   const n=8*u.z
   if(alive(s,u))grow(u,n);else buff(u.src,n)
   note(s,name(u)+' 亡语 · 自身永久 +'+n+'/+'+n)
  }
  if(has(u,66))repeat(u.z,()=>produce(s,randomFish(seats[s].l)))
  if(has(u,70)){
   const fish=hands[s].filter(v=>nativeType(v,3)).slice(0,4)
   for(const card of fish){
    const call=tide.get(card)
    if(call){call.count+=u.z;continue}
    tide.set(card,{count:u.z,slot:u.slot})
    if(!card.back)queue[s].push(card)
   }
   if(fish.length)note(s,'万潮召集者 · '+fish.map(name).join(' → ')+' 等待登场')
  }
  for(let id of [54,61])if(has(u,id)){
   let list=available(s)
   if(id===54)list=list.filter(v=>nativeType(v,3))
   let chosen=id===61?list.sort((a,b)=>b.a-a.a).slice(0,u.z):sample(list,u.z)
   for(let v of chosen){
    if(teams[s].length<7)play(s,v,u.reborn?positions.find(k=>k!==u.slot&&!atSlot(teams[s],k)):u.slot)
   }
  }
  if(has(u,47))repeat(u.z,()=>actions.push(()=>{
   if(!live(1-s).length)return
   const ally=pick(callTargets(s,u))
   if(ally)assist(s,u,ally,1,false,null,true)
  }))
 }
 function die(s,u,frame){
  factories[1-s]?.event("kill",u)
  factories[s]?.event("death",u)
  const i=remove(s,u),owner=seats[s]
  const a=seats[1-s]
  if(a.hero===4&&a.mark!=null&&starters.has(u)&&(nativeType(u,a.mark)||a.mark===1&&undead(u)||a.mark===0&&skill(s,9).length)){
   if(!handFull(a)){
    loot[1-s]++;note(1-s,'影猎手获得'+name(u))
    const prize=unit(u.id)
    give(a,prize,true)
    const card=make(prize,1-s)
    stolen[1-s].push(card)
   }
  }
  if(undead(u)){
   const survivors=live(s)
   if(firstPrize(owner,902))for(let w of survivors.filter(undead))grow(w,0,5)
   for(const w of survivors.filter(undead))if(has(w,19)||has(w,30))flash(w,'亡灵')
   const attackGain=deathAura(survivors,grow)
   if(survivors.some(undead))note(s,'亡灵攻击 +'+attackGain)
  }
  rattle(s,u)
  if(u.reborn&&teams[s].length<7){
   if(u.fragile){
    dropBone(owner,u.src,linkedLive(s),[],grow,false)
    note(s,name(u)+' '+(homecoming(u)||'战死')+'，获得残骸')
   }
   if(frame)frame.revive=true
   u.h=1;u.a=defs[u.id].a*u.z;consume(u,'reborn');u.frozen=false
   u.slot=vacancy(teams[s],u.slot);teams[s].push(u);arrange(teams[s])
   flash(u,'复生');note(s,name(u)+' 复生');enter(s,u)
  }else if(u.fragile){
   for(let a of [owner.b,owner.reserve])if(a.includes(u.src))a.splice(a.indexOf(u.src),1)
   shatter(owner,u.src,linkedLive(s),[],grow);note(s,name(u)+' '+(homecoming(u)||'粉碎')+'，获得残骸')
  }
 }
 function open(s){
  const b=teams[s]
  for(let [i,u] of b.slice().entries()){
   if(!alive(s,u))continue
   if(has(u,11)||has(u,16))flash(u,'回合结束')
   if(has(u,108)&&live(1-s).length){
    const targets=live(1-s)
    const upgraded=u.id===108&&mastered(u)
    for(const enemy of new Set(upgraded?[targets[0],targets.at(-1)]:[targets[0]])){
     if(enemy.frozen)continue
     freezeUnit(1-s,enemy)
     if(upgraded){
      for(const ally of live(s))grow(ally,3)
      note(s,'霜锁哨塔 · 冻结敌人，全队永久 +3/+3')
     }
    }
   }
   if(has(u,13)||has(u,17))flash(u,'开战')
   if(has(u,13))freezeUnit(s,u)
   if(has(u,17))for(let v of live(1-s).sort((a,b)=>b.a-a.a).slice(0,u.z))freezeUnit(1-s,v)
   if(has(u,26))for(let v of [adjacent(b,u,-1),u.z===2&&adjacent(b,u,1)])if(v&&undead(v)){flash(u,'开战');for(const w of linkedParts(b,v))w.reborn=true}
   if(has(u,44))for(let v of sample(b.filter(w=>w.skills.some(k=>deathIds.has(k))&&!w.reborn),u.z)){flash(u,'开战');for(const w of linkedParts(b,v))w.reborn=true}

  }
 }
 function cooperate(s,u,v){
  factories[s]?.event("team",u)
  for(const k of [605,905])if(advance(seats[s],k)){
   const n=k===605?3:4
   for(const ally of live(s))if(k===905||nativeType(ally,2)){grow(ally,n);flash(ally,'协同 +'+n)}
   note(s,(k===605?'群体意识 · 野兽':'万兽齐心 · 全队')+' 永久 +'+n+'/+'+n)
  }
  for(const w of skill(s,42)){
   flash(w,'协同')
   const partners=linkedTargets(teams[s],[u,v])
   for(const member of partners){
    if(member.h>0)grow(member,2*w.z)
    else buff(member.src,2*w.z)
   }
   note(s,'群鸣鸟 · '+(partners.length>2?'缝合全体':'协同双方')+'永久 +'+2*w.z+'/+'+2*w.z)
  }
  const kings=skill(s,50)
  if(!kings.length)return
  // A participating chain shares each living member's award exactly once.
  const shares=new Map()
  for(const actor of [u,v]){
   const parts=linkedParts(teams[s],actor)
   if(parts.length>1)for(const part of parts)shares.set(part,parts.length)
  }
  for(const king of kings){
   flash(king,'墩布 · 协同')
   const n=4*king.z
   for(const x of live(s))grow(x,n*(shares.get(x)||1))
   const extra=[...new Set(shares.values())].map(k=>' · '+k+'件缝合各 +'+n*k+'/+'+n*k).join('')
   const text='墩布 · '+(king.slot+1)+'号百兽之王 · '+name(u)+' × '+name(v)+' → 全体永久 +'+n+'/+'+n+extra
   if(record)kingsLog.push({s,text,gains:live(s).map(x=>[x.slot,n*(shares.get(x)||1)])})
   note(s,text)
  }
 }
 // A random call counts each chain once.
 function callTargets(s,source){
  const targets=new Map()
  for(const v of live(s)){
   if(v===source||v.frozen)continue
   const key=groups[s][v.slot]||v
   if(!targets.has(key))targets.set(key,v)
  }
  return [...targets.values()]
 }
 function assist(s,u,w,n,wolf=false,pending=null,parrot=false){
  if(!w||!live(1-s).length)return
  const group=groups[s][w.slot]
  const eligible=()=>w!==u&&alive(s,w)&&!w.frozen
  const frozenAfter=pending||new Set()
  for(let round=0;round<n;round++){
   if(!live(1-s).length||(!parrot&&!alive(s,u)))break
   if(!eligible())break
   if(!parrot)flash(u,'协击')
   cooperate(s,u,w)
   const label=parrot?'鹦鹉':'协击'
   const reason=group?'缝合'+label+' · 第'+(w.slot+1)+'格':label
   const twice=wolf&&w.wind
   attack(s,w,false,reason)
   if(twice&&eligible()&&live(1-s).length)attack(s,w,false,reason+' · 风怒',null,true)
   if(!parrot)frozenAfter.add(w)
  }
  if(!pending&&frozenAfter.size){
   for(const w of frozenAfter)freezeUnit(s,w)
   resolveFreezes()
  }
 }
 function attack(s,u,natural=true,reason='',pending=null,second=false){
  if(!alive(s,u)||!live(1-s).length||steps++>=240||depth>12)return
  if(u.frozen){if(natural){note(s,name(u)+' 跳过攻击');thaw(s,u)}return}
  const a=teams[s],b=teams[1-s],i=a.indexOf(u)
  if(natural&&has(u,38)&&a.at(-1)!==u){
   depth++;assist(s,u,a.at(-1),u.z,true,pending);depth--
  }
  const lion=natural&&has(u,45)
  if(lion&&alive(s,u)&&b.length){
   depth++;assist(s,u,adjacent(a,u,-1),1);depth--
  }
  if(!alive(s,u)||!b.length)return
  const defender=lion&&!groups[s][u.slot]&&adjacent(a,u,1)
  if(defender)freezeUnit(s,defender)
  if(u.id===109&&mastered(u)){grow(u,10);flash(u,'精通 +10/+10');note(s,'破阵斩机 · 攻击前永久 +10/+10')}
  if(reason)flash(u,reason)
  if(has(u,8)){
   flash(u,'晶核')
   if(!handFull(seats[s])){
    const c=core(seats[s],2*u.z,u.z,true)
    note(s,'晶核 '+c.a+'/'+c.h)
   }
  }
  if(has(u,59)){flash(u,'进击');repeat(u.z,()=>produce(s,randomFish(2)));fill(s)}
  // Evaluate all supporters before any support or cooperation buffs.
  const support=skill(s,48).filter(w=>w!==u&&u.a<=w.a).map(w=>[w,w.a*w.z])
  for(const [w,bonus] of support){
   flash(w,'应援');shareBuff(a,u,bonus,0)
   note(s,name(w)+' 应援 · '+name(u)+' 本场攻击 +'+bonus)
   cooperate(s,w,u)
  }
  paused.clear()
  factories[s]?.event("attack",u)
  factories[1-s]?.event("enemy",u)
  recall(s)
  let v=pick(b.filter(x=>x.guard))||pick(b)
  v=swap(1-s,v,has(v,57)?57:64)
  const j=b.indexOf(v),packets=[[s,u,v],[1-s,v,u]]
  const chimera=has(u,52)
  if(chimera&&!second)flash(u,'顺劈')
  if(u.cleave||(chimera&&!second))for(let w of [adjacent(b,v,-1),adjacent(b,v,1)])if(w)packets.push([1-s,w,u])
  let killedTarget=false
  const hits=[],hurt=[]
  if(reason)note(s,reason)
  for(let [side,x,y] of packets){
   const line=teams[side],direct=side!==s&&x===v
   // Choose an external defender once. Its stitched body still decides
   // which part actually takes the hit; never recurse into other guards.
   const own=groups[side][x.slot]
   const protector=x===u&&defender?defender:!own&&[adjacent(line,x,1),adjacent(line,x,-1)].find(w=>
    w&&w.h>0&&(has(w,51)||has(w,101)&&w.slot>x.slot||(has(w,46)||has(x,63))&&w.slot>x.slot||
      has(w,36)&&direct&&(w.slot>x.slot||w.z===2)))
   const receiver=protector||x
   const chain=groups[side][receiver.slot]
   // Attacking parts take their own retaliation, including assisted strikes.
   const dest=x===u&&own?u:(chain&&line.findLast(w=>w.h>0&&chain.has(w.slot)))||receiver
   const guard=dest!==x&&dest
   if(guard&&y.a>0){
    cooperate(side,guard,x)
    flash(guard,'协防');note(side,chain?'缝合协同 · 第'+(guard.slot+1)+'格'+name(guard)+'替第'+(x.slot+1)+'格'+name(x)+'承伤':name(guard)+(guard===defender?' 协防':' 援护')+name(x))
   }
   const before=dest.h,shield=dest.shield
   let dmg=Math.ceil(y.a/(y.frozen?2:1)/(dest.frozen?2:1))
   if(dest.tough&&dmg>0)dmg=Math.max(1,dmg-2)
   const actual=shield?0:Math.max(0,Math.min(before,dmg))
   const poisoned=actual>0&&y.venom
   if(shield&&dmg>0)consume(dest,'shield')
   if(actual){
    dest.h-=dmg;hurt.push([dest,y,side])
    if(poisoned){
     consume(y,'venom');dest.h=0
     flash(y,'烈毒');note(1-side,name(y)+' 烈毒消灭'+name(dest))
    }
    if(dest.h<=0&&has(y,22)&&!collectedBones.has(y.src)){
     collectedBones.add(y.src)
     const options=parts(dest.src)
     repeat(y.z,()=>{
      const key=pick(Object.keys(options))
      awardBone(seats[1-side],{[key]:options[key]},linkedLive(1-side),grow,dest.src)
     })
     flash(y,'收骸');note(1-side,name(y)+' 击杀'+name(dest)+' · 获得'+y.z+'份残骸')
    }
    if(direct&&dest===v&&dest.h<=0)killedTarget=true
    if(record){
     const source=stats[1-side].get(y.src)
     source.dealt+=actual
     stats[side].get(dest.src).taken+=actual
     if(poisoned)source.kills++
    }
   }
   let hit=poisoned?'烈毒':shield&&dmg>0?'破盾':'−'+actual
   hits.push({side,aim:x.slot,poisoned,broken:shield&&dmg>0,covered:!!guard,index:line.indexOf(dest),before,label:hit,name:name(x),hit:dest===x?hit:chain?'缝合':'援护',text:(dest!==x?name(dest)+'代受 ':'')+hit+' ('+before+'→'+Math.max(0,dest.h)+')'})
   if(hits.length>2)note(side,name(x)+' 顺劈 '+hit)
  }
  // The first hit and retaliation resolve at full strength before the freeze.
  if(chimera&&second&&alive(1-s,v)){
   flash(u,'冻结');freezeUnit(1-s,v)
   note(s,name(u)+' · 冻结'+name(v))
  }
  for(let [w,y,side] of hurt){
   factories[side]?.event("hurt",w)
   if(has(w,4)||has(w,31)||has(w,39))flash(w,'受伤')
   if(has(w,4)){freezeUnit(side,w);freezeUnit(1-side,y)}
   if(has(w,31))grow(w,2*w.z,0)
   if(has(w,39)){buff(w.src,w.z);if(w.h>0)buff(w,w.z)}
  }
  if(has(u,43)){
   const gain=u.z*(killedTarget?2:1)
   flash(u,killedTarget?'击杀翻倍':'追猎')
   buff(u.src,2*gain,gain)
   if(u.h>0)buff(u,2*gain,gain)
   note(s,name(u)+(killedTarget?' 击杀目标':' 攻击后')+' · 永久 +'+2*gain+'/+'+gain)
  }
  if(record){
   const f=copyTeams()
   f.cleave=u.cleave||chimera&&!second
   f.freeze=chimera&&second&&alive(1-s,v)
   f.kings=kingsLog;kingsLog=[];f.turn=s;f.hits=hits;f.notes=notes;f.signals=signals;frames.push(f)
   Object.assign(f[s][a.indexOf(u)],{role:'strike',reason,hit:hits[0].hit})
   Object.assign(f[1-s][j],{role:'target',hit:hits[1].hit})
   for(let h of hits){
    const w=f[h.side][h.index]
    if(h.broken)w.shieldBroken=true
    if(h.poisoned)w.poisoned=true
    if(h.covered)w.covered=true
    if(w.before==null){w.before=h.before;w.hit=h.label}
    else w.hit+=' '+h.label
    if(!w.role)w.role='splash'
   }
   f.lost=f.flatMap((line,k)=>line.filter(w=>w.h===0).map(w=>(k?'敌方':'我方')+name(w)))
  }
  // Keep strike indices stable. Replay alone expands post-death arrivals.
  const prior=record&&{hand:handFrame(0),notes:notes.length,signals:signals.length}
  for(let side of [s,1-s]){
   for(let w of teams[side].slice())if(w.h<=0)die(side,w,record&&frames.at(-1)[side].find(x=>x.slot===w.slot))
   if(side===s&&has(u,56)&&alive(s,u))swap(s,u,56)
   fill(side)
  }
  if(record){
   const f=frames.at(-1)
   flushKings(f);snapshotTasks(f);f.hand=handFrame(0);f.progress={...p.progress}
   const arrivals=[]
   for(const side of [0,1])for(const v of live(side)){
    const old=f[side].find(w=>w.src===v.src)
    if(old?.h>0)continue
    const kind=old?.revive?'复生':signals.slice(prior.signals).some(e=>e.u===v.src&&e.label==='回归')?'回归':'从手牌登场'
    arrivals.push({side,slot:v.slot,kind,name:name(v),stars:v.l})
   }
   if(arrivals.length){
    f.prior=prior
    f.after=Object.assign(copyTeams(),{arrivals,turn:s,hits:[],lost:[],hand:f.hand,progress:f.progress,
     notes:notes.slice(prior.notes),signals:signals.slice(prior.signals).filter(e=>e.label!=='亡语')})
    snapshotTasks(f.after)
   }
   notes=[];signals=[]
  }
  resolveFreezes()
 }
 // The processor vacates its own slot only for this fight. Keep at least
 // one ally on the field. An occupied slot sends it to the normal entry queue.
 const waiting=[[],[]]
 function recall(s){
  if(!waiting[s].length)return
  for(const v of waiting[s].splice(0))queue[s].push(v)
  fill(s)
 }
 function copyTeams(){
  return teams.map(t=>t.map(x=>({...x,h:Math.max(0,x.h),task:x.src.task})))
 }
 stitch(0);stitch(1)
 for(const s of [0,1]){
  // All allies must be listening before a starting captain wakes the team.
  for(const v of teams[s])if(!v.happy)observe(s,v)
  for(const v of teams[s])if(v.happy)observe(s,v)
 }
 for(const s of [0,1])for(const v of live(s)){
  if(!v.idle||v.id!==98||teams[s].length<2||hands[s].length>=10)continue
  remove(s,v);v.back=true;hands[s].push(v);waiting[s].push(v)
  note(s,name(v)+' 开战回手')
 }
 open(0);open(1);fill(0);fill(1);notes=[];resolveFreezes()
 let turn=teams[0].length===teams[1].length?+(R()<.5):+(teams[1].length>teams[0].length)
 function resolveCharges(){
  while(charges.length&&steps<240)charges.shift()()
 }
 while((charges.length||actions.length||teams.every(b=>b.length))&&steps<240){
  if(charges.length){resolveCharges();continue}
  if(actions.length){actions.shift()();continue}
  // A 0-attack offering can guard, but waits for an attack buff before swinging.
  const ready=v=>v.id!==92||v.a>0||v.frozen
  const a=teams[turn].filter(ready)
  if(!a.length){
   if(!teams[1-turn].some(ready))break
   turn=1-turn;continue
  }
  const u=a.find(v=>v.slot>=cursor[turn])||a[0]
  cursor[turn]=(u.slot+1)%7
  if(factories[turn]?.begin(u)){
   steps++
   if(u.frozen)thaw(turn,u)
   recall(turn)
   paused.add(u)
   const stalled=teams.every(t=>t.filter(ready).every(v=>v.idle&&paused.has(v)))
   if(stalled)note(turn,'双方都在等，战斗平局')
   if(record){
    const f=copyTeams()
    Object.assign(f,{rest:name(u),turn,signals,notes,lost:[],hits:[],kings:[],progress:{...p.progress},hand:handFrame(0)})
    snapshotTasks(f);flushKings(f);frames.push(f);notes=[];signals=[]
   }
   if(stalled)break
   turn=1-turn;continue
  }
  const twice=u.wind&&!u.frozen
  // Delay only the wolf's own freeze until its windfury sequence ends.
  const pending=twice&&has(u,38)?new Set():null
  attack(turn,u,true,'',pending)
  resolveCharges()
  if(twice&&alive(turn,u)&&!u.frozen)attack(turn,u,true,'风怒',pending,true)
  if(pending?.size){
   for(const helper of pending)freezeUnit(turn,helper)
   resolveFreezes()
  }
  turn=1-turn
 }
 if(record&&frames.length){
  snapshotTasks(frames.at(-1))
  flushKings(frames.at(-1))
 }
 if(record&&notes.length)(frames.at(-1)?.notes||intro).push(...notes)
 // Snapshot permanent gains before post-combat triples change identities and stats.
 const report=record?seats.map((seat,s)=>{
  const kept=new Set([...seat.b,...seat.reserve])
  const rows=Array.from(stats[s],([src,r])=>({...r,
   attack:kept.has(src)?Math.max(0,src.a-r.a):0,
   health:kept.has(src)?Math.max(0,src.h-r.h):0}))
  return {rows,skill:heroYield(seat,loot[s]),hero:seat.hero}
 }):null
 // 战斗副本完成永久成长后再合成，保留本场的出场和回手顺序。
 for(const seat of seats){
  while(cpu(seat)&&seat.coreOffers.length){
   const options=seat.coreOffers.shift()
   const choice=sortBy(options,v=>value(seat,v))[0]
   if(!handFull(seat)){give(seat,choice,true)}
  }
  mergeOwned(seat)
 }
 frames.push(teams)
 const win=teams[0].length&&teams[1].length?-1:teams[0].length?0:teams[1].length?1:-1
 if(win>=0&&advance(seats[win],608)&&record) (frames.at(-2)?.notes||intro).push((win?'敌方':'我方')+' · 连胜者的馈赠达成，下轮起 +2 金')
 let damage=0
 if(win>=0){damage=Math.min(damageCap(round),seats[win].l+teams[win].reduce((n,u)=>n+u.l,0));seats[1-win].h-=damage}
 else if(round>18){p.h-=5;seats[1].h-=5}
 return {frames,intro,win,damage,report,endEffects:p.endEffects||[],jobs:frames.at(-2)?.jobs||[],cap:damageCap(round),msg:win<0?'平局':(win?'落败 −':'胜利 · 造成 ')+damage+' 点伤害'}
}
