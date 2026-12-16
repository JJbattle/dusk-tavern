R=()=>0
for(const z of [1,2]){
 start(9);autoSim=false
 const commander={...unit(63),z,slot:0},neighbor={...unit(1),h:50,slot:1}
 assert(commander.guard&&!(63 in costs))
 m.b=[commander,neighbor];m.rewards=[605]
 activate(m,commander,63,[neighbor])
 assert.equal(m.g,3);assert.equal(m.b.length,2)
 foe.b=[{...unit(1),a:3,h:100}]
 const first=duel(m,foe).frames[0]
 assert.equal(first.hits[0].index,1)
 assert.equal(first[0][1].h,47)
 assert.equal(first.progress[605],1)
 autoSim=true
}
start(9);autoSim=false
m.b=[{...unit(63),slot:0},{...unit(1),slot:2}]
foe.b=[unit(1),unit(1)]
const hit=duel(m,foe).frames[0].hits[1]
assert.equal(hit.index,0);assert(!hit.covered)
autoSim=true
start(9)
m.b=[unit(54)]
add(m,unit(60))
assert.deepEqual(m.reserve.map(v=>v.id),[54])
assert.deepEqual(m.b.map(v=>v.id),[60])
console.log('return ok')

start(9)
const gold={...unit(54),z:2}
const cry=Object.assign(unit(60),{z:2})
m.b=[gold,cry,unit(60)]
battlecry(m,cry)
assert.equal(m.sacrifices,0)
m.b.push(unit(1));battlecry(m,cry)
assert.equal(m.sacrifices,1);assert.equal(m.b.length,3)
assert.equal(cry.a,6)
add(m,unit(61));assert.equal(m.sacrifices,1)
assert.equal(m.b.length,4)
console.log('gold and ambusher targets excluded')
