function clash(ids,enemy,r=.1){
 autoSim=true;start(9);autoSim=false;R=()=>r
 m.b=ids.map(x=>typeof x==='number'?unit(x):x)
 foe.b=enemy
 return duel(m,foe)
}
const chain=[20,20,27,1,2,3]
const big=()=>({...unit(1),a:100,h:1000})
let r=clash(chain,[big()])
assert.equal(r.intro.filter(x=>x.includes('缝合')).length,3)
const first=r.frames[0][0]
assert(first[1].tough&&first[2].tough&&first[3].wind&&first[4].cleave&&first[5].tough)
assert.deepEqual(r.frames.slice(0,-1).map(f=>f[0][f.hits.find(h=>h.side===0).index].slot),[0,5,1,4,2,3])
assert.equal(r.frames[0].lost.length,1)
assert.equal(r.frames[0].notes.filter(x=>x.includes('缝合协同')).length,0)
assert(!r.frames.at(-2).notes.some(x=>x.includes('缝合协同')))
assert(m.b.slice(1).every(undead))
r=clash([20,20,27,42,50,3],Array.from({length:6},big))
assert.equal(r.frames[0].notes.filter(x=>x.includes('群鸣鸟')).length,1)
assert.equal(r.frames[0].notes.filter(x=>x.includes('百兽之王')).length,1)
assert.equal(r.frames[0][0][0].a,unit(20).a+26)
r=clash([20,20,27,1,2,{...unit(3),shield:true}],Array.from({length:6},big))
assert.equal(r.frames[0].hits[1].label,'破盾')
assert.equal(r.frames[1].hits[0].index,0)
r=clash([20,20,27,1,2,{...unit(3),h:99}],Array.from({length:6},()=>({...unit(1),a:5,cleave:true})))
assert.deepEqual(r.frames[0].hits.filter(h=>h.side===0).map(h=>h.index),[5,5])
assert.equal(r.frames[0][0][5].h,93)
const board=[20,20,27,1,2,3].map((id,slot)=>({...unit(id),slot}))
board.splice(3,1)
assert.deepEqual(stitchPlan(board).map(p=>p.ready),[true,true,false])
assert.equal(stitchPlan(board)[0].chain.length,3)
console.log('six-slot chain, shared effects, cooperation, shield, cleave and gaps ok')
