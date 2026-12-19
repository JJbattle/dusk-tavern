// One ordinary bone, two recipients, one wolf assist. No other growth effects.
R=()=>0
function chain(shareType){
 autoSim=true;start(9);autoSim=false
 m.b=[38,20,20,27,1,2,3].map(unit)
 arrange(m.b)
 dropBone(m,unit(50),m.b,['技能'])
 assert.deepEqual(m.bones[0],{技能:[50],种族:[2]})
 if(!shareType)delete m.bones[0].种族
 attach(m,0,m.b[3])
 const parts=m.b.slice(1)
 assert.deepEqual(parts.filter(w=>nativeType(w,2)),shareType?[m.b[1],m.b[3]]:[])
 assert.deepEqual(parts.filter(w=>has(w,50)),[m.b[3]])
 m.rewards=[605]
 foe.b=[{...unit(1),a:0,h:1}]
 const before=m.b.map(v=>v.a)
 duel(m,foe)
 assert.equal(m.progress[605],1)
 assert.deepEqual(m.b.map((v,i)=>v.a-before[i]),[4,...Array(6).fill(24)])
}
chain(false);chain(true)
autoSim=true;start(9)
m.b=[27,90,33,35,50,110,49].map(unit)
arrange(m.b)
for(const i of [0,1,4])m.b[i].z=2
const arm=m.b[2]
for(let n=0;n<2;n++){
 dropBone(m,unit(50),m.b,['技能'])
 attach(m,0,arm)
}
assert(nativeType(m.b[0],2)&&nativeType(arm,2)&&!nativeType(m.b[3],2))
assert.deepEqual(m.b.filter(v=>has(v,50)),[arm,m.b[4]])
assert.equal(arm.skills.filter(id=>id===50).length,1)
;[arm.slot,m.b[6].slot]=[6,2]
arrange(m.b)
assert(has(m.b[6],50)&&!has(m.b[2],50))
start(9)
m.b=[unit(18),unit(9)]
const v=m.b[0]
m.sun=6
dropBone(m,unit(37),m.b,['攻击'])
assert.deepEqual(m.bones[0],{攻击:2,种族:[2]})
attach(m,0,v)
assert(undead(v)&&nativeType(v,2)&&!nativeType(v,0))
m.b.pop()
for(let i=0;i<2;i++){
 dropBone(m,unit(90),m.b,['攻击'])
 attach(m,0,v)
}
assert.deepEqual(permanentTypes(v),[0,1,2,3,5])
assert.equal(v.extraTypes.length,4)
assert.equal(v.sun,6)
assert.deepEqual(permanentTypes(unit(92)),[])
dropBone(m,v,m.b,['生命'])
assert.deepEqual(m.bones[0].种族,[0,1,2,3,5])
give(m,unit(18));give(m,unit(18))
assert.deepEqual(permanentTypes(m.reserve[0]),[0,1,2,3,5])
start(9)
m.b=[unit(22)]
foe.b=[unit(37)]
duel(m,foe)
assert.deepEqual(m.bones[0].种族,[2])
console.log('bone types, targeted skills and six-part cooperation passed')
