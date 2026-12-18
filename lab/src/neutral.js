// Neutral tools live in their own shop category, not a fifth tribe.
const combatKeys=u=>Object.keys(keys).filter(k=>k!=='fragile'&&u[k])
const choicesById={76:['+5/+0','+0/+5'],80:['获得风怒','+8/+0']}
const targeted=[72,75,76,79,80,81,86,87]
function neutralTurn(p){
 const teachers=withSkill(p.b,74)
 for(const u of teachers){
  signal(p,u,'回合开始')
  for(const k of ['a','h'])u[k]=Math.max(1,u[k]-u.z)
 }
 for(const u of teachers)all(p.b.filter(v=>v!==u),u.z)
 const later=[]
 for(const d of p.due){
  if(d.when>round||handFull(p)){later.push(d);continue}
  const v=unit(d.card??pick(tierPool(3)).id)
  give(p,v)
  say(p,names[d.id]+' 到期，获得'+names[v.id])
 }
 p.due=later
}
function neutralPool(p,v,tier){
 const types=tribeIds.filter(t=>matches(p,v,t))
 const t=types.length?pick(types):4
 return tierPool(tier).filter(d=>nativeType(d,t))
}
function neutralDiscover(p,source,pool,put){
 const cards=sample(pool,3).map(d=>unit(d.id))
 if(source===110)for(const v of cards)v.task=Math.ceil(robotGoal(v)/2)
 if(source===77)for(const v of cards)v.unlockRound=round+2
 if(!cards.length||handFull(p)){say(p,'无法发现，手牌已满或没有可选随从。');return}
 if(cpu(p)){put(sortBy(cards,v=>value(p,v))[0]);return}
 p.prompts.unshift({source,cards})
}
function setKey(v,k,on=true){
 v[k]=on
 if(v.src)v.src[k]=on
}
function neutralTarget(p,id,v,mode,b=p.b,put=x=>give(p,x),grow=buff){
 if(!b.includes(v))return
 const hadGuard=!!v.guard
 const recipients=id===79||id===87?[v]:linkedParts(b,v)
 for(const v of recipients)switch(id){
 case 72:{
  setKey(v,'guard',!hadGuard)
  grow(v,hadGuard?2:0,hadGuard?0:2)
  break
 }
 case 75:setKey(v,'shield');break
 case 76:grow(v,mode?0:5,mode?5:0);break
 case 79:{
  if(v.l>=5||handFull(p))return
  const pool=neutralPool(p,v,v.l+1)
  if(!pool.length)return
  b.splice(b.indexOf(v),1)
  if(v.src&&p.b.includes(v.src))p.b.splice(p.b.indexOf(v.src),1)
  neutralDiscover(p,id,pool,put)
  break
 }
 case 80:if(mode)grow(v,8,0);else setKey(v,'wind');break
 case 81:grow(v,v.h-v.a+3,v.a-v.h+3);break
 case 86:grow(v,Math.max(0,v.h-v.a),Math.max(0,v.a-v.h));break
 case 87:neutralDiscover(p,id,neutralPool(p,v,v.l),put);break
 }
}
function neutralCry(p,u,id,b,put,grow){
 const others=b.filter(v=>v!==u),left=adjacent(b,u,-1),right=adjacent(b,u,1)
 if(targeted.includes(id)){
  const valid=others.filter(v=>id!==79||v.l<5&&!handFull(p))
  if(!valid.length){say(p,names[id]+' 没有可用目标。');return}
  if(!cpu(p)&&b===p.b){p.prompts.push({source:id,valid});return}
  const v=b!==p.b?pick(valid):sortBy(valid,x=>id===79?-score(x):id===86?Math.abs(x.a-x.h):score(x))[0]
  const mode=id===80?v.wind||v.a<5:id===76&&v.a>=v.h
  neutralTarget(p,id,v,mode,b,put,grow)
  return
 }
 switch(id){
 case 73:p.due.push({id,when:round+3});break
 case 77:neutralDiscover(p,id,tierPool(4),put);break
 case 78:case 82:{
  if(!left||!right)return
  const k=pick(combatKeys(left).filter(k=>!right[k]))
  if(!k)return
  if(id===78)setKey(left,k,false)
  for(const w of linkedParts(b,right))setKey(w,k)
  say(p,names[right.id]+' 获得'+keys[k])
  break
 }
 case 83:neutralDiscover(p,id,left?neutralPool(p,left,right?.l??4):tierPool(right?.l??4).filter(d=>d.t===4),put);break
 case 84:for(const v of linkedTargets(b,[left,right])){setKey(v,'shield');grow(v,4)}break
 case 85:{
  const from=pick(others.filter(v=>combatKeys(v).some(k=>others.some(w=>w!==v&&!w[k]))))
  if(!from)return
  const to=pick(others.filter(w=>w!==from&&combatKeys(from).some(k=>!w[k])))
  for(const w of linkedParts(b,to))for(const k of combatKeys(from))setKey(w,k)
  say(p,names[to.id]+' 复制了'+names[from.id]+'的关键词。')
  break
 }
 case 88:for(const v of others)grow(v,6+3*combatKeys(v).length);break
 case 89:
  for(const w of linkedParts(b,left))setKey(w,'shield')
  for(const w of linkedParts(b,right))setKey(w,'wind')
  for(const w of linkedTargets(b,[left,right]))grow(w,8)
  break
 }
}
