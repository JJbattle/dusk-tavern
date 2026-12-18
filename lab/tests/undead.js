// An actual opening rebirth from the necromancer, with and without a second death.
R=()=>0
for(const lethal of [false,true]){
 autoSim=true;start(9);autoSim=false
 const skull=unit(18),caster=unit(26)
 m.rewards=[602]
 m.b=[skull,caster]
 foe.b=[{...unit(1),a:8,h:lethal?10:5}]
 const result=duel(m,foe),notes=result.frames.slice(0,-1).flatMap(f=>f.notes)
 assert(result.frames[0][0][0].revive)
 assert(!result.frames[0].notes.some(n=>n.includes('粉碎')))
 assert.equal(notes.filter(n=>n.includes('粉碎')).length,+lethal)
 assert.equal(m.bones.length,1+Number(lethal))
 assert.equal(m.inheritance,Number(lethal))
 assert.equal(notes.filter(n=>n.includes('获得残骸')).length,m.bones.length)
 assert.equal(m.b.includes(skull),!lethal)
 assert.deepEqual([caster.a,caster.h],[defs[26].a+1+Number(lethal),defs[26].h])
 console.log(notes,m.bones.length)
}
autoSim=true;start(9)
m.b=[21,18,19,30].map(unit)
activate(m,m.b[0],21,[m.b[1]])
assert.deepEqual(m.b.map(v=>[v.a,v.h]),[[8,defs[21].h+2],[5,defs[19].h+1],[6,7]])
