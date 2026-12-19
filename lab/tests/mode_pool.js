let seed=947
R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
for(let mask=1;mask<32;mask++){
 const pool=tribeIds.filter((t,i)=>mask&(1<<i))
 if(pool.length<3)continue
 difficulty=[-1,-1,-1,1,0,2][pool.length]
 const order=pool.concat(tribeIds.filter(t=>!pool.includes(t)))
 assert.deepEqual(modePool(difficulty,order),pool)
 start(4,pool)
 assert(players.every(p=>pool.includes(0)||p.hero!==6))
 for(const t of tribeIds)if(!pool.includes(t))assert(!markTribe(m,t))
 for(let l=1;l<=5;l++){
  assert.deepEqual(tierPool(l),regular.filter(d=>d.l===l&&(d.t===4||pool.includes(d.t))))
  for(const p of players){
   p.l=l;stock(p)
   assert(p.shop.every(u=>u.t===4||pool.includes(u.t)))
   for(const stage of [6,9]){
    const keys=offers(p,stage)
    assert.equal(new Set(keys).size,4)
    assert(keys.every(k=>prizeType(k%100)===4||pool.includes(prizeType(k%100))))
   }
  }
 }
 start(9,pool)
 let alive=players.slice()
 while(alive.length>1){
  assert(round<50)
  for(const p of alive){
   bot(p);closeShop(p)
   assert(pool.includes(p.focus))
   assert(p.shop.every(available))
  }
  duel(m,foe,ghostMatch)
  for(const pair of pairs)duel(...pair)
  alive=alive.filter(p=>p.h>0)
  if(alive.length>1){m=alive[0];prep()}
 }
}
console.log('All 16 tribe pools passed')
