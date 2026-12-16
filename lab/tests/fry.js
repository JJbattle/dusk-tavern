R=()=>.3
start(9)
const fry=unit(55),gold={...unit(55),z:2}
m.reserve=[fry,gold]
add(m,unit(1));assert(!fry.fryGrowth);sell(m,0)
for(let n=0;n<9;n++){
 add(m,unit(58));sell(m,0)
 assert.equal(fry.fryGrowth,n+1)
 assert.equal(!!fry.evolved,n===8)
}
assert(fry.wind&&fry.shield&&gold.tough)
assert.deepEqual([fry.a,fry.h,gold.a,gold.h],[10,12,19,21])
add(m,unit(58));assert.equal(fry.a,10)
foe.b=[];const d=duel(m,foe)
assert.equal(d.frames.at(-1)[0].length,3)
assert.equal(fry.a,11)
start(9);m.reserve=[{...unit(55),fryGrowth:8}];m.b=[unit(54)];foe.b=[]
assert.equal(duel(m,foe).frames.at(-1)[0].length,1)
start(9)
m.b=[unit(6),unit(9)];m.g=10
for(const r of [0,.4,.65,.9]){
 R=()=>r
 refresh(m)
 for(const v of m.shop)assert.equal(v.h,defs[v.id].h+(nativeType(v,0)?m.market:0))
}
assert.equal(m.b[0].a,3)
start(5);m.market=8;m.bonus[3]=3;R=()=>0;stock(m,false,true)
const invested=m.shop.find(v=>v.t===3)
assert.equal(invested.a,defs[invested.id].a+3)
console.log('fry and elemental shop passed')
// A replacement causes the ninth growth in combat. It must persist on the real card.
start(9);R=()=>0
const almost={...unit(55),fryGrowth:8,handSlot:1}
m.b=[unit(57)]
m.reserve=[{...unit(60),handSlot:0},almost]
foe.b=[{...unit(1),a:1,h:3}]
duel(m,foe)
assert(almost.evolved&&almost.wind&&almost.shield)
assert.equal(almost.fryGrowth,9)
give(m,unit(55));give(m,unit(55))
const evolved=m.reserve.find(v=>v.id===55)
assert(evolved.evolved&&evolved.z===2&&evolved.tough)
// Evolved fry never restart their own growth in hand or on the board.
start(9)
m.reserve=[fry,gold]
const stats=()=>[fry.a,fry.h,gold.a,gold.h,fry.fryGrowth,gold.fryGrowth]
const before=stats()
add(m,unit(54))
assert.deepEqual(stats(),before)
deploy(m,0);deploy(m,0)
add(m,unit(54))
assert.deepEqual(stats(),before)
assert(textFor(fry).includes('自动补位')&&!textFor(fry).includes('成长'))
