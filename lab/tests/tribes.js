// Standard AI, real shop and damage. Each tribe has two seats in every lobby.
let seed=18427
R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const results=[[],[],[],[]],lengths=[]
for(let game=0;game<24;game++){
 start(9)
 players.forEach((p,i)=>p.focus=(i+game)%4)
 let live=players.slice()
 for(;;){
  assert(round<50)
  for(const p of live){bot(p);closeShop(p);assert(p.b.length<=7&&p.reserve.length<=10&&p.g>=0)}
  duel(m,foe,ghostMatch)
  for(const pair of pairs)duel(...pair)
  let place=live.length
  for(const p of live.filter(p=>p.h<=0).sort((a,b)=>a.h-b.h))p.place=place--
  live=live.filter(p=>p.h>0)
  if(live.length<=1)break
  m=live[0];prep()
 }
 lengths.push(round)
 for(const p of players)results[p.focus].push(p.place||1)
}
const avg=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2)
console.log('mean rounds',avg(lengths))
results.forEach((a,i)=>console.log(tribes[i],a.length,avg(a),a.filter(n=>n<=4).length,a.filter(n=>n===1).length))
