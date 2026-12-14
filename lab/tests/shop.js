R=()=>0
start(9)
const sizes=[0,3,4,4,5,5]
for(let tier=2;tier<=5;tier++){
 const kept=m.shop.slice()
 m.g=m.c;up(m)
 assert.equal(m.g,0)
 assert.equal(m.shop.length,sizes[tier])
 assert(kept.every((v,i)=>m.shop[i]===v))
 if(tier%2===0)assert.equal(m.shop.at(-1).l,tier)
 m.g=1;refresh(m)
 assert.equal(m.shop.length,sizes[tier])
}
m.g=10;up(m);assert.equal(m.g,10)
start(1)
up(m);assert.equal(m.l,1)
m.g=10
buy(m,m.shop[0])
const kept=m.shop.slice()
m.b=[unit(6)]
m.free=1;freeze=true
heatUp(m,2);m.bonus[0]=3
const before=structuredClone(kept)
up(m)
assert.equal(m.shop.length,3)
assert.deepEqual(m.shop.slice(0,2),before)
assert.equal(m.shop[2].a,defs[m.shop[2].id].a+5)
assert(freeze&&m.free===1&&m.market===0&&m.rolls===0)
heatUp(m,1);rewind(m)
assert.equal(m.shop.length,4)
assert.equal(m.shop[0].a,defs[m.shop[0].id].a+3)
assert.equal(m.shop[3].a,defs[m.shop[3].id].a+6)
start(9)
m.g=10;freeze=true
buy(m,m.shop[0]);up(m)
const frozen=m.shop.slice()
prep()
assert.equal(m.shop.length,4)
assert(frozen.every((v,i)=>m.shop[i]===v))
console.log('shop expansion ok')
