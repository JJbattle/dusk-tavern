R=()=>.75
start(9)
const fry=unit(55)
buff(fry,4)
give(m,fry)
battlecry(m,Object.assign(unit(54),{z:2}))
assert.deepEqual(m.reserve.map(v=>[v.id,v.z,v.a,v.h]),[[55,2,6,10]])
assert.equal(m.b.length,0)
m.b=[unit(55),unit(55)]
assert(deploy(m,0,5))
assert.equal(m.b.length,3)
assert.equal(m.b[2].slot,5)
start(9)
give(m,unit(54));give(m,unit(54))
m.shop=[unit(54)]
assert(buy(m,m.shop[0]))
assert.equal(m.reserve.length,1)
assert(deploy(m,0,4))
assert.deepEqual(m.reserve.map(v=>v.id),[55,55])
start(9)
m.b=[unit(59)]
foe.b=[Object.assign(unit(1),{a:0,h:20})]
duel(m,foe)
assert.equal(m.reserve.length,1)
assert.equal(m.reserve[0].z,2)
console.log('hand triples ok')
