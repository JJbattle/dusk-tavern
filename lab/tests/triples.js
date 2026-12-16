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
assert.equal(m.reserve[0].l,2)
assert.deepEqual(m.reserve.slice(1).map(v=>v.id),[55,55])
start(9)
m.b=[unit(59)]
foe.b=[Object.assign(unit(1),{a:0,h:20})]
duel(m,foe)
assert.equal(m.reserve.length,1)
assert.equal(m.reserve[0].z,2)
console.log('hand triples ok')
for(const n of [1,2]){
 start(9)
 give(m,unit(55));give(m,unit(55))
 assert(deploy(m,1,6))
 if(n===2)assert(deploy(m,0,0))
 add(m,unit(0),true,4)
 m.shop=[unit(55)]
 assert.equal(copies(m,m.shop[0]).length,2)
 assert(buy(m,m.shop[0]))
 assert.deepEqual(m.b.map(v=>v.slot),[4])
 assert.deepEqual(m.reserve.map(v=>[v.id,v.z]),[[55,2]])
}
start(9)
const batch=[55,55,55,55].map(unit)
batch.forEach((v,i)=>buff(v,2**i))
give(m,batch[0]);give(m,batch[1]);deploy(m,1,6)
give(m,batch[2],true);give(m,batch[3],true)
m.reserve.reverse()
mergeOwned(m)
assert.equal(m.reserve.find(v=>v.z===2).a,10)
assert(m.reserve.includes(batch[3]))
assert.equal(m.b.length,0)
console.log('mixed triples and acquisition order ok')
for(let level=1;level<=5;level++){
 start(9)
 repeat(3,()=>give(m,unit(55)))
 const gold=m.reserve[0]
 m.l=level
 assert(deploy(m,0,3))
 assert.equal(m.reserve.length,1)
 assert.equal(m.reserve[0].l,Math.min(5,level+1))
 assert(!gold.tripleReward)
 m.b=[];m.reserve.push(gold)
 assert(deploy(m,1,2))
 assert.equal(m.reserve.length,1)
}
start(9)
repeat(3,()=>give(m,unit(54)))
for(let i=0;i<9;i++)give(m,unit(i+10))
assert(deploy(m,0,1))
assert.equal(m.reserve.length,10)
assert.equal(m.reserve.at(-1).l,2)
console.log('triple rewards ok')

// Human-facing merge events carry the three source cards for the UI animation.
autoSim=false
m={triples:[],tripleFx:[]}
const mergeCards=[unit(55),unit(55),unit(55)]
gild(m,mergeCards[2],mergeCards.slice(0,2),'已入手')
assert.equal(m.tripleFx.length,1)
assert.deepEqual(m.tripleFx[0].cards.map(v=>v.id),[55,55,55])
assert.equal(m.tripleFx[0].name,names[55])
assert.equal(m.tripleFx[0].place,'已入手')
assert.equal(mergeCards[2].z,2)
console.log('triple animation event ok')
