function duelWith(board,hand,enemy,r=0,level=5){
 autoSim=true;start(9);autoSim=false
 R=()=>r
 m.b=board;m.reserve=hand;m.l=level;foe.b=enemy
 return duel(m,foe)
}
const foeCard=(a=1,h=40)=>({...unit(1),a,h})
for(const z of [1,2]){
 const body={...unit(64),z}
 let d=duelWith([unit(71)],[body],[foeCard(3,1)])
 assert.equal(d.frames[0].hits[1].name,names[64])
 assert.equal(d.frames[0][0][0].h,z===2?8:5)
 assert.equal(d.frames.at(-1)[0].length,2)
 assert.equal(m.reserve[0],body)
 d=duelWith([unit(65)],[body],[foeCard(3,1)])
 assert.equal(d.frames[0].hits[1].name,names[65])
 d=duelWith([body],[unit(1)],[foeCard(3,1)])
 assert.equal(d.frames[0].hits[1].name,names[64])
 for(const level of [1,3,5]){
  duelWith([{...unit(66),z}],[],[foeCard(12)],.9999,level)
  assert.equal(m.reserve.length,z)
  assert(m.reserve.every(v=>nativeType(v,3)&&v.l===level))
 }
 const cat={...unit(53),z}
 d=duelWith([unit(38),cat,unit(49),{...unit(43),slot:6}],[],[foeCard(1,16)])
 assert.deepEqual(d.frames.slice(0,3).map(f=>f.hits[0].name),[43,53,38].map(i=>names[i]))
 assert(d.frames[1][0][3].frozen)
 assert(!d.frames[2][0][3].frozen&&d.frames[2][0][3].shield)
 assert.equal(m.b[3].a,5+2+4*z)
 assert.equal(cat.a,defs[53].a+4*z)
 d=duelWith([unit(13),cat],[],[foeCard(1,8)])
 assert.equal(d.frames[0].hits[0].name,names[53])
 assert.equal(m.b[0].a,defs[13].a+4*z)
}
let d=duelWith([unit(45),unit(1),unit(43)],[],[foeCard(3,6)])
assert.equal(d.frames[0][0][1].h,unit(1).h-2)
assert(d.frames[0][0][1].frozen&&!d.frames[0][0][2].frozen)
d=duelWith([unit(38)],[],[foeCard(1,3)],.75)
assert.equal(d.frames.length,2)
assert(!d.frames.at(-1)[0][0].frozen)
console.log('hand protection, fishing, right flank, freeze reactions ok')
const rushes=d=>d.frames.flatMap(f=>f[0].filter(v=>v.reason==='万潮召集者 · 登场突击'))
for(const z of [1,2]){
 const first={...unit(60),handSlot:1,h:60},last={...unit(69),handSlot:7,h:60}
 d=duelWith([{...unit(70),z}],[last,unit(1),{core:true},first],[foeCard(7,100)])
 assert.deepEqual(rushes(d).map(v=>v.id),z===1?[60,69]:[60,60,69,69])
 assert.equal(d.frames[1][0].length,2)
 assert.equal(d.frames[1][0][0].h,60-7)
 assert.equal(first.a,4)
 assert.equal(m.reserve.length,4)
 assert.equal(m.b[0].id,70)
}
// A full board opens only one slot. Lethal retaliation makes room for the next fish.
const full=()=>[unit(70),...Array.from({length:6},()=>unit(1))]
d=duelWith(full(),[unit(60),unit(69)],[foeCard(99,100)])
assert.deepEqual(rushes(d).map(v=>[v.id,v.slot]),[[60,0],[69,0]])
d=duelWith(full(),[{...unit(60),h:30},unit(69)],[foeCard(7,13)])
assert.deepEqual(rushes(d).map(v=>v.id),[60])
assert.equal(d.frames.at(-1)[0].length,7)
// Lethal counter prevents a second gold charge. A non-fish cannot rescue the last defender.
d=duelWith([{...unit(70),z:2}],[unit(69),unit(1)],[foeCard(99,15)])
assert.equal(d.win,1);assert.equal(rushes(d).length,1)
d=duelWith([unit(70)],[unit(1)],[foeCard(99,15)])
assert.equal(d.win,1);assert.equal(rushes(d).length,0)
// The vacated leg grants Tough before retaliation.
d=duelWith([{...unit(20),h:30},unit(70)],[unit(69)],[foeCard(9,10)])
assert(rushes(d)[0].tough&&rushes(d)[0].undead)
assert.equal(rushes(d)[0].h,1)
// Upstream attacks once more, then returns. The next fish can enter.
d=duelWith([unit(70)],[{...unit(67),h:90},unit(69)],[foeCard(7,90),foeCard(1,90)])
assert.deepEqual(d.frames.slice(1,4).map(f=>f[0].find(v=>v.role==='strike')?.reason),['万潮召集者 · 登场突击','逆流','万潮召集者 · 登场突击'])
console.log('fish-only queue, retaliation, golden, stitch and upstream ok')
// An already waiting scout keeps its place, receives the call once and cannot swap a queued fish out.
const waiting=[{...unit(56),h:20},{...unit(70),guard:true},...Array.from({length:5},()=>unit(1))]
d=duelWith(waiting,[unit(60),unit(69)],[foeCard(7,100)])
assert.equal(rushes(d)[0].id,56)
assert.equal(rushes(d).filter(v=>v.id===56).length,1)
assert.equal(d.frames[2][0].length,7)
for(const z of [1,2]){
 d=duelWith([{...unit(70),z}],[58,60,62,63,65].map(id=>({...unit(id),h:100})),[foeCard(7,1000),foeCard(7,1000)])
 assert.deepEqual(rushes(d).map(v=>v.id),[58,60,62,63].flatMap(id=>Array(z).fill(id)))
}
// Even the first attacker benefits from every subsequent arrival in this wave.
d=duelWith([unit(70),unit(68)],[unit(60),unit(69),unit(62)],[foeCard(1,200),foeCard(10,200)],.8)
const firstRush=d.frames.find(f=>f[0].some(v=>v.reason==='万潮召集者 · 登场突击'))
assert.equal(firstRush[0].length,4)
assert.equal(rushes(d)[0].a,defs[60].a+3)
