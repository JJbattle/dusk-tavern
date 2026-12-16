R=()=>.25
function setup(){
 autoSim=true;start(9);autoSim=false
 m.market=3;m.heat=2;m.sun=10
}
setup()
const target=unit(1)
m.b=[target]
core(m,2,1)
heatUp(m,4)
assert(attachCore(m,m.reserve[0],target))
assert.deepEqual([target.a,target.h],[10,9])
setup()
core(m,2,1)
heatUp(m,2)
core(m,2,1)
heatUp(m,1)
core(m,2,1,true)
heatUp(m,1)
pending=m.coreOffers[0]
assert(pending.every(v=>v.a===26&&v.h===23))
takeDiscovery(0)
assert.deepEqual([m.reserve[0].a,m.reserve[0].h],[36,33])
setup()
m.rewards=[900]
smelt(m,{a:5,h:3},2)
assert.deepEqual(m.reserve,[{core:true,a:11,h:9}])
core(m,1,1)
core(m,1,1)
assert(m.coreOffers[0].every(v=>v.a===35&&v.h===32))
setup()
m.b=[unit(8)]
foe.b=[{...unit(1),a:0,h:15}]
duel(m,foe)
assert.deepEqual(m.reserve,Array(2).fill({core:true,a:7,h:6}))
setup()
autoSim=true
m.sun=0
for(let i=0;i<3;i++)core(m,1,1)
assert.deepEqual([m.reserve[0].a,m.reserve[0].h],[18,18])
m.focus=0
assert(value(m,unit(6))>value(m,unit(4)))
for(const z of [1,2]){
 setup()
 round=8;m.l=5;m.g=0;m.rewards=[601]
 m.b=[{...unit(15),z:2,slot:0}]
 give(m,{...unit(3),z})
 assert(deploy(m,0,1))
 assert.deepEqual(m.reserve,[{core:true,a:z+5,h:z+5}])
 sell(m,1)
 assert.equal(m.reserve.length,2)
 assert.equal(m.coreOffers.length,0)
 assert.equal(m.g,0)
}
// Check the first draw's exact ticket allocation and unique offers.
for(let l=1;l<=5;l++){
 const pool=poolTo(l).filter(d=>nativeType(d,0))
 const tickets=pool.flatMap(d=>[3,7].includes(d.id)?[d.id]:[d.id,d.id,d.id])
 tickets.forEach((id,i)=>{
  R=()=>(i+.5)/tickets.length
  const ids=coreChoices(l).map(d=>d.id)
  assert.equal(ids[0],id)
  assert.equal(new Set(ids).size,Math.min(3,pool.length))
  assert(ids.every(x=>tickets.includes(x)))
 })
}
