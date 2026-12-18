function battle(board,hand,enemy){
 autoSim=true;start(9);autoSim=false;R=()=>0
 m.b=board;m.reserve=hand;foe.b=enemy
 return duel(m,foe)
}
const striker=(a=5,h=10)=>({...unit(1),a,h})
// Target the replacement immediately, before fill and before the next natural attack.
for(const [slot,key] of [[1,'wind'],[2,'cleave'],[3,'tough']]){
 const board=[unit(27),unit(1),unit(1),striker(3,6)]
 board[slot]={...unit(57),guard:true}
 const guest={...unit(58),h:4} // survives the first 3 damage to test the return slot
 const r=battle(board,[guest],Array.from({length:4},()=>striker()))
 const f=r.frames[0],v=atSlot(f[0],slot)
 assert.equal(v.id,58)
 assert(v[key]&&v.undead&&guest.undead&&!guest[key])
 assert.equal(v.a,defs[58].a)
 assert.equal(f.hits[1].index,3)
 assert.equal(f.hits[1].label,'−3')
 assert(f.notes.some(x=>x.includes('接替')&&x.includes(keys[key])))
 const returned=atSlot(r.frames[1][0],4)
 assert.equal(returned.id,57)
 assert(returned.undead&&!returned[key])
}
// Deathrattle summons a replacement in the same leg. It must take the next hit.
let r=battle([{...unit(20),h:50},unit(54)],[unit(60)],[striker(5,90),striker(5,90)])
assert.equal(r.frames[1][0][1].id,60)
assert(r.frames[1][0][1].tough&&r.frames[2][0][1].covered)
assert.equal(r.frames[2].hits[1].label,'−3')
// A previously incomplete segment can activate when a fry fills the gap.
r=battle([{...unit(27),slot:0},{...unit(1),slot:2},{...unit(1),slot:3}],[{...unit(55),evolved:true}],[])
const line=r.frames.at(-1)[0]
assert(line[1].wind&&line[2].cleave&&line[3].tough)
assert.equal(line[0].a,5)
assert(r.intro.some(x=>x.includes('补齐缝合')))
// The scout reappears outside the stitched area. Keep native wind, remove borrowed cleave.
r=battle([unit(27),unit(1),{...unit(56),wind:true},striker(1,90)],[unit(60)],[striker(1,60)])
const f=r.frames.find(f=>atSlot(f[0],2)?.id===60)
assert(f&&atSlot(f[0],2).cleave)
assert.equal(atSlot(f[0],0).a,defs[27].a+2)
assert.equal(atSlot(f[0],2).a,defs[60].a+2)
const movedScout=atSlot(f[0],4)
assert(movedScout.wind&&!movedScout.cleave)
// Rebirth in a linked segment preserves the role without a second gold payment.
const leg={...unit(1),reborn:true}
r=battle([{...unit(20),z:2,h:100},leg],[],[striker(10,60),striker(10,60)])
assert(r.frames[1][0][1].tough)
assert.equal(leg.a,defs[1].a+2)
console.log('replacement, deathrattle, delayed stitch, scout and rebirth passed')
// Stitch the missing middle of two chains, then route damage across the join.
r=battle([20,27,null,1,20,1].flatMap((id,slot)=>id==null?[]:[{...unit(id),slot}]),[{...unit(55),evolved:true}],Array.from({length:6},()=>striker()))
assert(r.intro.some(x=>x.includes('补齐缝合')))
assert(r.frames[0][0][2].wind&&r.frames[0][0][4].tough)
assert.equal(r.frames[0].hits[1].index,5)
assert.equal(r.frames[0].notes.filter(x=>x.includes('缝合协同')).length,1)

// Golden giant: seven slots in fixed order. A gap or a misplaced head cannot grant a partial bonus.
const giantBoard=()=>[27,1,2,3,37,40,7].map((id,slot)=>({...unit(id),slot,z:slot?1:2}))
const roles=['cleave','cleave','wind','wind','tough','tough']
const whole=giantBoard()
r=battle(whole,[],[])
assert(roles.every((key,i)=>r.frames.at(-1)[0][i+1][key]))
for(const w of whole){
 assert.equal(w.a,defs[w.id].a+3)
 assert.equal(w.h,defs[w.id].h+3)
 assert(undead(w)&&!w.wind&&!w.cleave&&!w.tough)
}
const wrong=giantBoard()
wrong[0].slot=1;wrong[1].slot=0
r=battle(wrong,[],[])
assert(!r.intro.some(s=>s.includes('缝合')))
assert(wrong.every(w=>w.a===defs[w.id].a))
for(let slot=1;slot<7;slot++){
 const partial=giantBoard().filter(v=>v.slot!==slot)
 r=battle(partial,[],[])
 assert(partial.every(w=>w.a===defs[w.id].a&&!w.undead))
 const substitute={...unit(55),evolved:true}
 r=battle(partial,[substitute],[])
 assert(roles.every((key,i)=>r.frames.at(-1)[0][i+1][key]))
 assert(substitute.undead&&substitute.a===1)
 assert(partial.every(w=>w.a===defs[w.id].a))
}
r=battle(giantBoard(),[],[striker(100,1000)])
assert.deepEqual(r.frames.slice(0,-1).map(f=>f[0][f.hits.find(h=>h.side===0).index].slot),[0,6,1,5,2,4,3])
const swapBoard=giantBoard()
swapBoard[1]={...unit(57),slot:1,guard:true}
const sub=unit(58)
r=battle(swapBoard,[sub],Array.from({length:7},()=>striker()))
assert(r.frames[0][0][1].cleave&&sub.undead&&!sub.cleave)
assert.equal(r.frames[0][0][1].a,defs[58].a)
assert.equal(r.frames[0].hits[1].index,6)
assert.equal(r.frames[0].notes.filter(x=>x.includes('缝合协同')).length,1)
console.log('golden giant seven-slot stitch passed')
