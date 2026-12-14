// Each pair belongs to one tribe. The last three entries form the neutral pool.
const prizes={
 6:[
 ['余温回收','每轮首次熔炼后，获得两次免费刷新。'],
 ['迎风货架','每轮首次手动刷新后，本局酒馆元素 +2/+2。'],
 ['拾遗','每轮首次获得残骸后，获得两次免费刷新。'],
 ['守墓契约','招募结束时，生命最低的友方亡灵永久 +2/+4。'],
 ['追猎令','每轮首次捕猎免费。'],
 ['群鸣','每场首次协击时，发动者与协击者永久 +3/+3。'],
 ['预备队','招募结束时，若手牌没有鱼人，获得随机二星鱼人。'],
 ['育苗池','每轮首次打出鱼人后，手牌鱼人永久 +2/+2。'],
 ['留样券','每轮首次购买返还 1 金。'],
 ['常客','每轮获得 1 次免费刷新。'],
 ['前哨','招募结束时，最左友军永久 +2/+2。']
 ],
 9:[
 ['整晶','通过三枚晶核发现的元素额外获得三枚晶核总攻血的 50%，向上取整。'],
 ['精选货架','每轮首次购买元素时，它额外获得酒馆累计元素增益的 50%，向上取整。'],
 ['骨甲','每场第一个死亡的友方亡灵使其余存活友方亡灵永久 +5 生命。'],
 ['缝合线','每轮首次贴附残骸后，目标永久 +8/+8 并获得圣盾。'],
 ['轮番上阵','每场前两次协击结束后，存活的协击者立即解冻并永久 +3/+3。'],
 ['饱餐','每轮首次捕猎时，猎手额外获得首件商品的攻血。'],
 ['回潮','每场前两次鱼人回归时，手牌鱼人永久增加等同回归者星级的攻血。'],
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
function offers(p,t){
 let cards=[...p.b,...p.reserve.filter(v=>!v.core)],weights=tribes.map((_,i)=>cards.filter(u=>u.t===i||i===1&&undead(u)||i===0&&isElement(p,u)).length)
 if(!cards.length)weights.fill(1)
 let tickets=weights.flatMap((w,i)=>Array(w).fill([i*2,i*2+1]).flat())
 let a=pick(tickets),b=pick(tickets.filter(i=>i!==a))
 return [a,b,...sample([8,9,10],2)].map(i=>t*100+i)
}
function claim(p,key){
 if(!p.offer.includes(key))return
 p.rewards.push(key);p.offer=[]
 if(key===609)freeRolls(p,'常客',1)
 if(key===909)p.g+=2
}
function offerRound(p){
 p.proc={}
 if(prize(p,609))freeRolls(p,'常客',1)
 if(prize(p,909))p.g+=2
 if(!prizes[round])return
 p.offer=offers(p,round)
 if(cpu(p)){
  const focus=p.offer.filter(k=>prizeType(k%100)===p.focus)
  claim(p,pick(focus.length&&R()<.75?focus:p.offer))
 }
}
