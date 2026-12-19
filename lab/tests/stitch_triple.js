let seed=346
R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
assert.equal(unit(29).l,5)
assert.equal(unit(35).l,4)
for(const count of [1,2,3]){
 start(9);m.l=4
 repeat(3-count,()=>give(m,unit(27)))
 repeat(3*count,()=>give(m,unit(20)))
 assert.equal(m.reserve.length,1)
 const giant=m.reserve[0]
 assert.equal(giant.id,27)
 assert.equal(giant.z,2)
 assert.equal(giant.extraDiscoveries,count)
 deploy(m,0,0)
 assert.equal(m.reserve.reduce((n,v)=>n+(v.z===2?3:1),0),count+1)
 assert(m.reserve.every(v=>v.l===5))
 assert(!giant.tripleReward&&!giant.extraDiscoveries)
}
start(9)
m.reserve=Array.from({length:10},(_,i)=>unit(i))
m.b=[0,1,2].map(slot=>({...unit(20),slot}))
mergeOwned(m)
assert.equal(m.b[0].id,27)
assert.equal(m.b[0].z,1)
assert.equal(m.payouts.length,1)
m.reserve.pop();deliver(m)
assert.equal(m.reserve.length,10)
assert.equal(m.payouts.length,0)
assert.equal(m.reserve.at(-1).l,2)
start(9)
m.focus=1
m.b=[27,1,2,3,35].map(unit)
m.bones=[{攻击:5}]
useSkills(m)
assert.equal(m.b[0].a,defs[27].a+5)
assert.equal(m.b.slice(1,4).filter(v=>v.a===defs[v.id].a+5).length,1)
assert.equal(m.b[4].a,defs[35].a+5)
