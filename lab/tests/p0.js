R=()=>.25
function fresh(){autoSim=true;start(9);autoSim=false;m.g=20}
for(const z of [1,2]){
 fresh()
 const furnace={...unit(5),z},target={...unit(0),a:7,h:5}
 m.b=[furnace,target,unit(37)]
 assert.deepEqual(targets(m,furnace,5),[target])
 activate(m,furnace,5,[target])
 assert.equal(m.g,19)
 assert(!m.b.includes(target))
 assert.deepEqual(m.reserve,Array(z).fill({core:true,a:4,h:3}))
 fresh()
 m.b=[{...unit(15),z},target]
 sell(m,1)
 assert.equal(m.g,20)
 assert.deepEqual(m.reserve,Array(z).fill({core:true,a:4,h:3}))
 m.reserve=Array.from({length:10},()=>unit(37))
 m.b.push(target,unit(5))
 assert.deepEqual(targets(m,m.b[2],5),[])
 sell(m,1)
 assert.equal(m.g,20)
 assert.equal(m.reserve.length,10)
 fresh()
 m.market=2;m.heat=1
 const mirror={...unit(12),z}
 m.b=[unit(4),unit(37),mirror]
 battlecry(m,mirror)
 assert.deepEqual(m.prompts[0].valid,[m.b[0]])
 assert.equal(m.prompts[0].n,3*z)
 fresh()
 m.b=[{...unit(14),z},unit(1),unit(37)]
 m.shop=[0,3,4,8].map(unit)
 m.reserve=[unit(13)]
 for(let i=0;i<3;i++)buy(m,m.shop[0])
 assert.equal(m.sun,6*z)
 give(m,unit(16))
 for(const v of [...m.b,...m.reserve,...m.shop])assert.equal(v.a,defs[v.id].a+(v.id===37?0:m.sun))
 deploy(m,0,3)
 assert.equal(m.b.find(v=>v.id===13).a,6+m.sun)
 for(const trades of [5,6]){
  fresh()
  m.market=2;m.heat=1;m.trades=trades
  m.b=[{...unit(11),z},unit(37),unit(16),{...unit(16),z:2}]
  closeShop(m)
  for(const v of m.b)assert.equal(v.a,defs[v.id].a+z*(trades===6?4:1)+(v.id===37?0:9))
 }
 fresh()
 m.b=[{...unit(8),z}]
 foe.b=[{...unit(1),a:0,h:15}]
 duel(m,foe)
 assert.deepEqual(m.reserve,Array(2).fill({core:true,a:2*z,h:z}))
}
fresh()
m.b=[{...unit(20),a:90,shield:true,skills:[20,1]},unit(20)]
give(m,unit(20))
const giant=m.reserve[0]
assert.deepEqual([giant.id,giant.z,giant.a,giant.h,giant.skills,!!giant.shield],[27,1,5,8,[27],false])
assert(giant.tripleReward)
deploy(m,0,0)
assert.equal(pending.length,3)
assert(!giant.tripleReward)
defs[1].normal='任意文案'
defs[0].normal='战吼：测试'
assert(hasCry(unit(1))&&!hasCry(unit(0)))
console.log('P0 ok')
fresh()
m.hero=1;m.b=[unit(14)]
m.shop=[unit(1),unit(4)]
m.full=structuredClone(m.shop);m.fullRound=round;m.fullHeat=0
buy(m,m.shop[0]);heatUp(m,1);rewind(m)
assert.deepEqual(m.shop.map(v=>v.a),[6,5])
stock(m,true)
assert.deepEqual(m.shop.slice(0,2).map(v=>v.a),[6,5])
fresh()
m.b=[unit(8)]
foe.b=[{...unit(1),a:0,h:15}]
core(m,1,1)
duel(m,foe)
assert.equal(m.coreOffers.length,1)
assert(m.coreOffers[0].every(v=>v.a===5&&v.h===3))
fresh()
m.b=[unit(8)]
foe.b=[{...unit(1),a:0,h:15}]
m.reserve=Array.from({length:10},()=>unit(37))
duel(m,foe)
assert(!m.reserve.some(v=>v.core))
// Multiple storms replace a single sale payout, regardless of their order.
for(const levels of [[1,1],[1,2],[2,1],[2,2]]){
 fresh()
 m.b=[...levels.map(z=>({...unit(15),z})),unit(2)]
 m.rewards=[600];m.market=3
 sell(m,2)
 assert.equal(m.g,20)
 assert.equal(m.trades,1)
 assert.equal(m.free,4) // trader + one recycling event
 assert.deepEqual(m.reserve,Array(Math.max(...levels)).fill({core:true,a:5,h:5}))
 assert.equal(m.coreOffers.length,0)
}
fresh()
m.b=[unit(15),unit(37)]
sell(m,1)
sell(m,0)
assert.equal(m.g,22)
assert.equal(m.reserve.length,0)
fresh()
m.b=[unit(15),unit(9),unit(37)]
sell(m,2)
assert.equal(m.g,20)
assert.equal(m.reserve.length,1)
