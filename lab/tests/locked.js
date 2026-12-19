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

// Kills from attacks, cleave and retaliation draw on the same allowance.
for(const z of [1,2]){
 autoSim=true;start(9)
 const knight=Object.assign(unit(22),{z,cleave:true,h:100})
 m.b=[knight]
 for(let turn=1;turn<=2;turn++){
  round=turn
  foe.b=Array.from({length:5},()=>unit(1))
  duel(m,foe)
  assert.equal(m.bones.length,z*turn)
 }
 // Isolate kill loot from the separate fragile death reward.
 start(9)
 m.b=[Object.assign(unit(22),{z,h:1,shield:false,fragile:false,reborn:true})]
 foe.b=[unit(1),unit(1)]
 autoSim=false
 const replay=duel(m,foe)
 assert(replay.frames.some(f=>f[0].some(w=>w.revive)))
 assert.equal(m.bones.length,z)
}
console.log('knight per-turn limits passed')
