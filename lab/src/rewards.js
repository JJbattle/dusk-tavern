// Each pair belongs to one tribe. The last three entries form the neutral pool.
const prizes={
 6:[
 ['余温回收','每次熔炼后，获得2次免费刷新。'],
 ['元素共鸣','每打出5张元素随从牌，发现一个不高于酒馆等级的元素，并获得一枚3/3晶核。'],
 ['死者的遗产','每粉碎一个友方随从，下轮额外获得1金币。'],
 ['守墓契约','招募结束时，生命最低的友方亡灵永久 +2/+4。'],
 ['天然猎场','立即及每轮开始时，最左友军自动捕猎一只同星级的专属猎物，不占商品位。'],
 ['群体意识','每累计5次协同作战，场上存活的友方野兽永久+3/+3。'],
 ['预备队','招募结束时，若手牌没有鱼人，获得随机二星鱼人。'],
 ['育苗池','每累计4次友方鱼人登场，手牌鱼人永久+3/+3。'],
 ['连胜者的馈赠','累计赢得2场战斗，此后每轮额外获得2金币。无需连胜。'],
 ['常客','每轮获得 1 次免费刷新。'],
 ['收藏家','每购买6张随从牌，发现一个高于酒馆一星的随从，最高五星。']
 ],
 9:[
 ['元素洪流','通过三枚晶核发现的元素额外获得三枚晶核总攻血的 50%，向上取整。'],
 ['精选货架','每轮首次购买元素时，它额外获得酒馆累计元素增益的 50%，向上取整。'],
 ['死亡国度','每场第一个死亡的友方亡灵使其余存活友方亡灵永久 +5 生命。'],
 ['缝合线','每轮首次贴附残骸后，目标永久 +8/+8 并获得圣盾。'],
 ['盛宴','获得一张狩猎首领。每轮首次主动捕猎免费。每捕猎一只猎物，其他友军各随机分得一个部位。'],
 ['万兽齐心','每累计4次协同作战，场上所有存活友军永久+4/+4。'],
 ['无尽洄游','每场前两次鱼人回归时，手牌鱼人永久增加等同回归者星级的攻血。'],
 ['破浪','每场前三次鱼人登场时，登场者本场获得圣盾。'],
 ['破冰旗','每场前两次友军解冻时，左邻本场获得其一半攻击，向上取整，最多 15。'],
 ['军需官','每轮多获得 2 金币。'],
 ['压阵','招募结束时，最右友军永久 +6/+6。']
 ]
}
const prizeType=i=>Math.min(4,Math.floor(i/2))
const prize=(p,key)=>p.rewards.includes(key)
function firstPrize(p,key,max=1){
 if(!prize(p,key)||(p.proc[key]||0)>=max)return false
 p.proc[key]=(p.proc[key]||0)+1
 return true
}
// [event, goal, guaranteed T9 choice, number of completions]
const tracks={
 601:['打出元素',5,900,3],602:['粉碎',6,902,1],604:['捕猎',3,904,1],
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
 const pool=k===601?poolTo(p.l).filter(d=>d.t===0):tierPool(Math.min(5,p.l+1))
 p.payouts.push({key:k,pool:pool.map(d=>d.id)})
 if(k===601)p.payouts.push('core')
 deliver(p)
}
const preyTable=[null,['林间野兔',3,3],['山地羚羊',6,4],['厚皮野猪',4,10],['荒原巨鹿',10,10],['远古猛犸',12,18]]
function huntPrey(p,hunter,label,a,h){
 shareBuff(p.b,hunter,a,h)
 signal(p,hunter,'捕猎')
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
 p.huntLog.push(names[hunter]+' 捕猎 '+label+' +'+a+'/+'+h+(parts.length?'　'+parts.join('、'):''))
}
function wildHunt(p){
 if(!p.b.length)return
 arrange(p.b)
 huntPrey(p,p.b[0],...preyTable[p.l])
}
function offers(p,t){
 let cards=[...p.b,...p.reserve.filter(v=>!v.core)],weights=[0,1,2,3].map(i=>cards.filter(u=>matches(p,u,i)).length)
 if(!weights.some(Boolean))weights.fill(1)
 let tickets=weights.flatMap((w,i)=>Array(w).fill([i*2,i*2+1]).flat())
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
