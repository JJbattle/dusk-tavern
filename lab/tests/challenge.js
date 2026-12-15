// Four experts vs four standard bots. Swap the two seats for each tribe every game.
let seed=54566
R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const results=[[],[]]
for(let game=0;game<40;game++){
 difficulty=0;start(9)
 players.forEach((p,i)=>{p.focus=i%4;p.hard=(Number(i>=4)+game)%2})
 let live=players.slice()
 for(;;){
  assert(round<50)
  for(const p of live){
   difficulty=p.hard*2;bot(p);closeShop(p)
   assert(p.g>=0&&p.reserve.length<=10&&p.b.length<=7)
  }
  difficulty=0
  duel(m,foe,ghostMatch)
  for(const pair of pairs)duel(...pair)
  let place=live.length
  for(const p of live.filter(p=>p.h<=0).sort((a,b)=>a.h-b.h))p.place=place--
  live=live.filter(p=>p.h>0)
  if(live.length<=1)break
  m=live[0];prep()
 }
 for(const p of players)results[p.hard].push(p.place||1)
}
for(const a of results)console.log(a.length,a.reduce((x,y)=>x+y)/a.length,a.filter(v=>v<=4).length,a.filter(v=>v===1).length)
