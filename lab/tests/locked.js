start(9);R=()=>0.8
for(const z of [1,2]){
 start(9)
 m.b=[Object.assign(unit(22),{z})]
 foe.b=[unit(1)]
 duel(m,foe)
 assert.equal(m.bones.length,z)
 assert.equal(foe.b.length,1)
}
start(9)
m.b=[unit(57)]
m.reserve=[Object.assign(unit(67),{unlockRound:3})]
foe.b=[unit(1),unit(1)]
autoSim=false
const r=duel(m,foe)
assert(r.frames[0].hand[0].unlockRound===3)
assert(r.frames[0][0][0].id===57)
console.log('bone and hand passed')
autoSim=true
start(9)
const held=Object.assign(unit(67),{unlockRound:3})
give(m,held)
assert(!deploy(m,0))
prep();assert(!deploy(m,0))
prep();assert(deploy(m,0))
