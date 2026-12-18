// One ordinary bone, six recipients, one wolf assist. No other growth effects.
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
 assert(parts.every(w=>has(w,50)&&nativeType(w,2)===shareType))
 m.rewards=[605]
 foe.b=[{...unit(1),a:0,h:1}]
 const before=m.b.map(v=>v.a)
 duel(m,foe)
 assert.equal(m.progress[605],1)
 assert.deepEqual(m.b.map((v,i)=>v.a-before[i]),[24,...Array(6).fill(144)])
}
chain(false);chain(true)
autoSim=true;start(9)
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
console.log('bone types, skill sharing and six-part cooperation passed')
