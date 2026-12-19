// Keep neutral IDs 8–10 stable. Robot rewards use slots 11 and 12.
const prizes={"6": [["余温回收", "每次熔炼后，获得2次免费刷新。"],
 ["元素共鸣", "每打出5个元素，发现一个不高于酒馆星级的元素，并获得一枚3/3晶核。"],
 ["死者的遗产", "每粉碎一个友军，下轮额外获得1金币。"],
 ["守墓契约", "回合结束：生命最低的友方亡灵永久+2/+4。"],
 ["天然猎场", "立即及每轮开始时，最左友军自动捕猎一只同酒馆星级猎物。"],
 ["群体意识", "每累计5次协同，场上野兽永久+3/+3。"],
 ["预备队", "回合结束：若手牌没有鱼人，获得一个随机2星鱼人。"],
 ["育苗池", "每累计4次鱼人登场，手牌鱼人永久+3/+3。"],
 ["连胜者的馈赠", "累计获胜2场后，每轮额外获得2金币。"],
 ["常客", "每轮获得1次免费刷新。"],
 ["收藏家", "每购买6个随从，发现一个高于酒馆一星的随从（最高五星）。"],
 ["开工奖","友方每开工4次，本次开工者永久+3/+3。"],
 ["出厂加固","每次晋升后，新机体永久+2/+2。"]], "9": [["元素洪流", "晶核发现的元素额外获得晶核总攻血的50%。"],
 ["精选货架", "每轮首次购买元素，额外获得50%酒馆元素增益。"],
 ["死亡国度", "每场首次友方亡灵死亡时，其他存活亡灵永久+5生命。"],
 ["缝合线", "每轮首次贴附残骸时，目标额外永久+8/+8并获得圣盾。"],
 ["盛宴", "获得一个狩猎首领。每轮首次主动捕猎免费。捕猎时，其他友军各获得一个随机猎物部位。"],
 ["万兽齐心", "每累计4次协同，所有场上友军永久+4/+4。"],
 ["无尽洄游", "每场前2次鱼人回归时，手牌鱼人获得等同回归者星级的永久攻血。"],
 ["破浪", "每场前3次鱼人登场时，使其获得本场圣盾。"],
 ["破冰旗", "每场前2次友军解冻时，其左邻获得它50%的攻击力（本场，最多15）。"],
 ["军需官", "每轮额外获得2金币。"],
 ["压阵", "回合结束：最右友军永久+6/+6。"],
 ["开工红包","开工的友军永久+2/+2。"],
 ["带薪休息","摸鱼成长额外+1/+1，暮星的行动前成长也生效。"]]}
const prizeType=i=>i>=11?5:Math.min(4,Math.floor(i/2))
const prize=(p,key)=>p.rewards.includes(key)
function firstPrize(p,key,max=1){
 if(!prize(p,key)||(p.proc[key]||0)>=max)return false
 p.proc[key]=(p.proc[key]||0)+1
 return true
}
// [event, goal, guaranteed T9 choice, number of completions]
const tracks={
 611:['开工',4,911,2],601:['打出元素',5,900,3],602:['粉碎',6,902,1],604:['捕猎',3,904,1],
 605:['协同',5,905,3],607:['登场',4,906,3],608:['获胜',2],610:['购买',6],905:['协同',4]
}
function advance(p,k){
 if(!prize(p,k))return false
 const n=p.progress[k]||0
 if(k===608&&n>=2)return false
 p.progress[k]=n+1
 return (n+1)%tracks[k][1]===0
}
function guaranteed(p){
 for(const k of p.rewards){
  const t=tracks[k]
  if(t?.[2]&&p.progress[k]>=t[1]*t[3])return t[2]
 }
}
function deliver(p){
 while(p.payouts.length&&!handFull(p)){
  const item=p.payouts.shift()
  if(item==='core')core(p,3,3)
  else if(item===41)give(p,unit(41))
  else neutralDiscover(p,item.key,item.pool.map(id=>defs[id]),v=>give(p,v))
 }
}
function questCards(p,k){
 const pool=k===601?poolTo(p.l).filter(d=>printedType(d,0)):tierPool(Math.min(5,p.l+1))
 p.payouts.push({key:k,pool:pool.map(d=>d.id)})
 if(k===601)p.payouts.push('core')
 deliver(p)
}
const preyTable=[null,['林间野兔',3,3],['山地羚羊',6,4],['厚皮野猪',4,10],['荒原巨鹿',10,10],['远古猛犸',12,18]]
function huntPrey(p,hunter,label,a,h){
 shareBuff(p.b,hunter,a,h)
 signal(p,hunter,'捕猎 +'+a+'/+'+h)
 advance(p,604)
 const parts=[]
 if(prize(p,904))for(const v of p.b)if(v!==hunter){
  const roll=R()
  let part
  if(roll<.3){part='利爪';buff(v,a,0)}
  else if(roll<.6){part='血肉';buff(v,0,h)}
  else if(roll<.9){part='脏器';buff(v,Math.ceil(a/2),Math.ceil(h/2))}
  else if(roll<.96){
   const key=pick(['shield','tough','guard'].filter(k=>!v[k]))
   buff(v,2);if(key)v[key]=true
   part='兽骨'+(key?'·'+keys[key]:'')
  }else if(!v.wind){part='兽魂·风怒';v.wind=true}
  else{part='利爪';buff(v,a,0)}
  parts.push(names[v.id]+'·'+part)
  signal(p,v,part)
 }
 p.huntLog.push(cardName(hunter)+' 捕猎 '+label+' +'+a+'/+'+h+(parts.length?'　'+parts.join('、'):''))
}
function wildHunt(p){
 if(!p.b.length)return
 arrange(p.b)
 huntPrey(p,p.b[0],...preyTable[p.l])
}
function offers(p,t){
 let cards=[...p.b,...p.reserve.filter(v=>!v.core)],weights=activeTribes.map(i=>cards.filter(u=>matches(p,u,i)).length)
 if(!weights.some(Boolean))weights.fill(1)
 let tickets=weights.flatMap((w,i)=>{
  const tribe=activeTribes[i],first=tribe===5?11:tribe*2
  return Array(w).fill([first,first+1]).flat()
 })
 let a=pick(tickets),b=pick(tickets.filter(i=>i!==a))
 if(t===9&&guaranteed(p)){a=guaranteed(p)%100;b=pick(tickets.filter(i=>i!==a))}
 return [a,b,...sample([8,9,10],2)].map(i=>t*100+i)
}
function claim(p,key){
 if(!p.offer.includes(key))return
 p.rewards.push(key);p.offer=[]
 if(key===604)wildHunt(p)
 if(key===904){p.payouts.push(41);deliver(p)}
 if(key===609)freeRolls(p,'常客',1)
 if(key===909)p.g+=2
}
function offerRound(p){
 p.proc={};p.huntLog=[]
 p.g+=p.inheritance;p.inheritance=0
 if(p.progress[608]>=2)p.g+=2
 if(prize(p,604))wildHunt(p)
 deliver(p)
 if(prize(p,609))freeRolls(p,'常客',1)
 if(prize(p,909))p.g+=2
 if(!prizes[round])return
 p.offer=offers(p,round)
 if(cpu(p)){
  const focus=p.offer.filter(k=>prizeType(k%100)===p.focus)
  claim(p,pick(focus.length&&R()<.75?focus:p.offer))
 }
}
