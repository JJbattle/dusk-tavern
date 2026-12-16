function opening(ids,r=0,enemy=[{...unit(1),a:0,h:200}],hand=[]){
 autoSim=true;start(9);autoSim=false;R=()=>r
 m.b=ids.map(v=>typeof v==='number'?{...unit(v),h:50}:v)
 m.rewards=[605,905];foe.b=enemy;m.reserve=hand
 return duel(m,foe).frames.filter(f=>f.hits)
}
const attacker=f=>f[f.turn].find(v=>v.role==='strike')
const untilActor=(frames,id)=>{
 const stop=frames.findIndex(f=>!f.turn&&attacker(f).id===id&&!attacker(f).reason)
 assert(stop>=0)
 return frames.slice(0,stop+1)
}
const wolf=untilActor(opening([38,27,1,42,50]),38)
const lion=untilActor(opening([27,1,42,50,45]),45)
for(const seq of [wolf,lion]){
 const end=seq.at(-1)
 assert.equal(end.progress[605],1)
 assert.equal(end.progress[905],1)
 for(const v of end[0])assert.equal(v.a,defs[v.id].a+6)
}
const assists=frames=>frames.filter(f=>!f.turn&&attacker(f).reason?.startsWith('缝合'))
const slots=frames=>assists(frames).map(f=>attacker(f).slot)
assert.deepEqual(slots(wolf),[1,2,2,3,4])
assert.deepEqual(slots(lion),[0,1,1,2,3])
assert(wolf.at(-1)[0].slice(1).every(v=>v.frozen))
assert(lion.at(-1)[0].slice(0,4).every(v=>v.frozen))
const target=(a=0,h=200)=>({...unit(1),a,h})
const snake=untilActor(opening([38,20,20,27,1,2,3],.5,[target(),target(),target()]),38)
assert.deepEqual(slots(snake),[1,2,3,4,4,5,6])
assert.equal(snake.at(-1).progress[605],1)
assert.equal(snake.find(f=>attacker(f).slot===5).hits.length,4)
// The leg dies protecting the head, so it cannot strike. Its deathrattle can fill that slot.
const broken=untilActor(opening([38,20,unit(1)],0,[target(8)]),38)
assert.deepEqual(slots(broken),[1])
assert.equal(broken.at(-1).progress[605],2)
const incomplete=untilActor(opening([38,27,1,2]),38)
assert.deepEqual(slots(incomplete),[])
assert.equal(attacker(incomplete[0]).slot,3)
// The caller inside a seven-slot giant may not call itself recursively.
const full=untilActor(opening([{...unit(27),z:2},38,1,2,3,37,40]),38)
assert.deepEqual(slots(full),[0,2,3,3,4,4,5,6])
assert(!full.at(-1)[0][1].frozen)
const double=untilActor(opening([{...unit(38),z:2},20,1]),38)
assert.deepEqual(slots(double),[1,2,1,2])
assert.equal(double.at(-1).progress[605],2)
console.log('stitched assaults, shared triggers, windfury, cleave, breaks and overlaps passed')
const refill=untilActor(opening([38,20,unit(54)],0,[target(8)],[unit(60)]),38)
assert.deepEqual(slots(refill),[1,2])
assert.equal(attacker(refill[1]).id,60)
assert(attacker(refill[1]).tough)
const parrot=opening([{...unit(47),venom:false},20,1,37],0,[target(20)])
assert.deepEqual(slots(parrot).slice(0,2),[1,2])
assert(assists(parrot)[1][0].every(v=>!v.frozen))
// Parrot sees the same two candidates whether the first is a pair or a longer chain.
for(const formation of [[20,1],[27,1,2,3]]){
 const call=opening([{...unit(47),venom:false},...formation,37],.55,[target(20)])
 assert.equal(attacker(call[1]).id,37)
}
