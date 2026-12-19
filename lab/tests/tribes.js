// Standard AI, real shop and damage. Rotate five tribes through eight seats.
let seed=18427
R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const results=tribes.map(()=>[]),lengths=[]
const games=Number(process.argv[3]||24)
const stats={promotions:0,offered:0,triples:0,fives:0,late:0,swaps:0}
let startingBoard,sold
const originalPlans=promotionPlans
let offered=false
promotionPlans=(p,u)=>{
 const plans=originalPlans(p,u)
 offered=plans.some(({v})=>copies(p,v).length>=2)
 return plans
}
const originalPromote=promoteRobot,originalSell=sell
promoteRobot=(p,u,v,keep)=>{
 const triple=copies(p,v).length>=2
 if(!originalPromote(p,u,v,keep))return false
 if(p.focus===5){
  stats.promotions++
  if(offered)stats.offered++
  if(triple)stats.triples++
  if(v.l===5)stats.fives++
 }
 return true
}
sell=(p,i)=>{
 if(startingBoard?.has(p.b[i]))sold=true
 return originalSell(p,i)
}
const buckets=[[],[]]
for(let game=0;game<games;game++){
 start(9)
 players.forEach((p,i)=>p.focus=tribeIds[(i+game)%tribeIds.length])
 let live=players.slice()
 for(;;){
  assert(round<50)
  for(const p of live){
   startingBoard=p.focus===5&&round>=10?new Set(p.b):null
   sold=false
   bot(p);closeShop(p)
   if(startingBoard){stats.late++;if(sold)stats.swaps++}
   assert(p.b.length<=7&&p.reserve.length<=10&&p.g>=0)
  }
  duel(m,foe,ghostMatch)
  for(const pair of pairs)duel(...pair)
  let place=live.length
  for(const p of live.filter(p=>p.h<=0).sort((a,b)=>a.h-b.h))p.place=place--
  live=live.filter(p=>p.h>0)
  if(live.length<=1)break
  m=live[0];prep()
 }
 lengths.push(round)
 for(const p of players){
  results[p.focus].push(p.place||1)
  if(p.focus===3)buckets[Number(p.b.some(v=>has(v,69)))].push([p.place||1,p.sacrifices])
 }
}
const avg=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2)
console.log('mean rounds',avg(lengths))
results.forEach((a,i)=>a.length&&console.log(tribes[i],a.length,avg(a),a.filter(n=>n<=4).length,a.filter(n=>n===1).length))
buckets.forEach((b,i)=>{if(b.length)console.log('fish final board leviathan',Boolean(i),'seats',b.length,'rank',avg(b.map(v=>v[0])),'sacrifices',avg(b.map(v=>v[1])))})

console.log('机器人晋升与换人',JSON.stringify(stats))
