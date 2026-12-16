R=()=>.3
start(9)
const fry=unit(55),gold={...unit(55),z:2},fishCard=unit(60)
give(m,fry);deploy(m,0)
assert.deepEqual([fry.a,fry.h],[1,3])
m.b.push(gold)
m.g=10;m.shop=[fishCard];buy(m,fishCard)
add(m,unit(1))
assert.equal(fry.a,1)
deploy(m,m.reserve.indexOf(fishCard))
assert.deepEqual([fry.a,fry.h,gold.a,gold.h],[2,4,3,5])
const commander=unit(63)
add(m,commander);activate(m,commander,63,[fishCard]);deploy(m,m.reserve.indexOf(fishCard))
assert.equal(fry.a,4)
add(m,unit(90))
assert.equal(fry.a,5)
add(m,unit(54))
assert.equal(fry.a,6)
assert.equal(m.reserve[0].a,1)
foe.b=[]
duel(m,foe)
assert.equal(fry.a,6);assert.equal(m.reserve[0].a,1)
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
