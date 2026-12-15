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
 assert.equal(m.b[3].a,5+2+8*z)
 d=duelWith([unit(13),cat],[],[foeCard(1,8)])
 assert.equal(d.frames[0].hits[0].name,names[53])
 assert.equal(m.b[0].a,defs[13].a+8*z)
}
let d=duelWith([unit(45),unit(1),unit(43)],[],[foeCard(1,11)])
assert.deepEqual(d.frames.slice(0,2).map(f=>f.hits[0].name),[45,43].map(i=>names[i]))
assert(d.frames.at(-1)[0][2].frozen)
d=duelWith([unit(38)],[],[foeCard(1,3)],.75)
assert.equal(d.frames.length,2)
assert(!d.frames.at(-1)[0][0].frozen)
console.log('hand protection, fishing, right flank, freeze reactions ok')
for(const z of [1,2]){
 const left={...unit(60),handSlot:1},right={...unit(69),handSlot:7}
 d=duelWith([{...unit(70),z}],[right,{core:true},left],[foeCard(99,100)])
 const shots=d.frames.filter(f=>f.handStrike)
 assert.deepEqual(shots.map(f=>f.handStrike.id),z===1?[60,69]:[60,69,60,69])
 assert(shots.every(f=>f[0].length===0))
 assert.equal(d.report[0].rows.find(v=>v.id===69).dealt,8*z)
 assert.equal(left.a,4);assert.equal(right.a,8)
}
d=duelWith([unit(70)],[unit(69)],[foeCard(99,14)])
assert.equal(d.win,-1)
console.log('last defender hand volley, order and damage report ok')
