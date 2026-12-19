// Hold the pool and random sequence fixed to isolate the AI policy.
function trace(mode,pool){
 let seed=54566
 R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 difficulty=mode
 start(9,pool)
 const turns=[]
 let live=players.slice()
 while(live.length>1){
  assert(round<50)
  for(const p of live){
   bot(p);closeShop(p)
   assert(p.g>=0&&p.reserve.length<=10&&p.b.length<=7)
   turns.push([round,p.i,p.focus,p.l,p.g,p.keepOffer,p.b.map(v=>[v.id,v.a,v.h,v.slot]),p.reserve.map(v=>v.id)])
  }
  duel(m,foe,ghostMatch)
  for(const pair of pairs)duel(...pair)
  live=live.filter(p=>p.h>0)
  if(live.length>1){m=live[0];prep()}
 }
 return turns
}
for(const pool of [modePool(0,tribeIds),modePool(2,tribeIds)]){
 const standard=trace(0,pool),challenge=trace(2,pool)
 assert.equal(standard.length,challenge.length)
 standard.forEach((turn,i)=>assert.deepEqual(turn,challenge[i]))
 console.log(pool.length,'tribes:',standard.length,'identical bot turns')
}
