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
 for(const v of end[0])assert.equal(v.a,defs[v.id].a+(v.id===38||v.id===45?6:18))
}
const assists=frames=>frames.filter(f=>!f.turn&&attacker(f).reason?.startsWith('缝合'))
const slots=frames=>assists(frames).map(f=>attacker(f).slot)
assert.deepEqual(slots(wolf),[4])
assert.deepEqual(slots(lion),[3])
for(const seq of [wolf,lion])assert.deepEqual(seq.at(-1)[0].filter(v=>v.frozen).map(v=>v.id),[50])
const target=(a=0,h=200)=>({...unit(1),a,h})
const snake=untilActor(opening([38,20,20,27,1,2,3],.5,[target(),target(),target()]),38)
assert.deepEqual(slots(snake),[6])
assert.equal(snake.at(-1).progress[605],1)
// The leg attacks for the wolf and covers the external lion.
for(const caller of [38,45]){
 const frames=opening([caller,27,1,2,3],0,[target(100,1000)])
 const first=frames[0]
 assert.equal(attacker(first).id,caller===38?3:45)
 assert.equal(first.hits[0].index,4)
 assert.equal(first[0][1].h,50)
 assert.equal(first[0][0].h,50)
 assert.equal(first.progress[605],1)
 const next=frames.slice(1).find(f=>f.hits.some(hit=>hit.side===0&&hit.covered))
 assert.equal(next[0][next.hits.find(hit=>hit.side===0).index].slot,3)
}
const broken=untilActor(opening([38,20,unit(1)],0,[target(8)]),38)
assert.deepEqual(slots(broken),[2])
assert.equal(broken.at(-1).progress[605],1)
const incomplete=untilActor(opening([38,27,1,2]),38)
assert.deepEqual(slots(incomplete),[])
assert.equal(attacker(incomplete[0]).slot,3)
// The caller inside a seven-slot giant may not call itself recursively.
const full=untilActor(opening([{...unit(27),z:2},38,1,2,3,37,40]),38)
assert.deepEqual(slots(full),[6])
assert(!full.at(-1)[0][1].frozen)
const double=untilActor(opening([{...unit(38),z:2},20,1]),38)
assert.deepEqual(slots(double),[2,2])
assert.equal(double.at(-1).progress[605],2)
console.log('stitched assaults, shared triggers, windfury, cleave, breaks and overlaps passed')
const refill=untilActor(opening([38,20,unit(54)],0,[target(8)],[unit(60)]),38)
assert.deepEqual(slots(refill),[2])
assert(refill.at(-1)[0].some(v=>v.id===60&&v.tough))
const parrot=opening([{...unit(47),venom:false},20,1,37],0,[target(20)])
assert.deepEqual(slots(parrot).slice(0,1),[1])
assert(assists(parrot)[0][0].every(v=>!v.frozen))
// Parrot sees the same two candidates whether the first is a pair or a longer chain.
for(const formation of [[20,1],[27,1,2,3]]){
 const call=opening([{...unit(47),venom:false},...formation,37],.55,[target(20)])
 assert.equal(attacker(call[1]).id,37)
}
// A stitched foot is the actual attacker. Only the participating chain stacks.
for(const z of [1,2]){
 const f=opening([38,{...unit(50),z},27,1,2,3],0,[target(7,1000)])
 const hit=assists(f)[0]
 assert.equal(attacker(hit).slot,5)
 assert.equal(hit.hits[0].index,5)
 for(const v of hit[0])assert.equal(v.a,defs[v.id].a+(v.slot>=2?16:4)*z)
}
const iced=untilActor(opening([38,27,1,2,{...unit(3),frozen:true}]),38)
assert.deepEqual(slots(iced),[])
const giant=untilActor(opening([{...unit(27),z:2},38,50,1,2,3,37],0,[target(0,5000)]),38)
assert.equal(giant.at(-1).progress[605],1)
for(const v of giant.at(-1)[0])assert.equal(v.a,defs[v.id].a+3+28)
