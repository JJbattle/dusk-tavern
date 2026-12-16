start(9)
const teacher=unit(58),fishDonor={...unit(54),a:12,h:17,shield:true}
const whales=[69,69,69].map(unit)
m.b=[teacher,fishDonor,whales[0]]
m.reserve=[whales[1]];m.shop=[whales[2]]
activate(m,teacher,58,[fishDonor])
assert.equal(m.reserve[1],fishDonor)
assert.equal(teacher.a,2)
for(const w of whales)assert.deepEqual([w.a,w.h,!!w.shield],[20,25,false])
start(9)
const token={...unit(92),z:2,a:4,h:7},whale=unit(69)
m.b=[token,whale];arrange(m.b);m.shop=[]
activate(m,token,92,[token])
assert.deepEqual(m.reserve,[token])
assert.deepEqual([whale.a,whale.h,m.sacrifices],[16,22,2])
assert(deploy(m,0));activate(m,token,92,[token])
assert.equal(m.sacrifices,2)
start(9)
const actor=unit(58),fragile=unit(18),offering=unit(92)
m.b=[actor,fragile,offering];m.reserve=Array.from({length:10},()=>unit(1));m.shop=[unit(69)]
activate(m,offering,92,[offering]);activate(m,actor,58,[offering])
assert(!actor.used.length&&!offering.used.length&&!m.sacrifices)
activate(m,actor,58,[fragile])
assert(!m.b.includes(fragile)&&m.bones.length===1&&m.reserve.length===10)
assert.equal(m.shop[0].a,8+fragile.a)
start(9)
m.b=[unit(58),unit(69)];arrange(m.b);m.shop=[]
activate(m,m.b[0],58,[m.b[1]])
assert.equal(m.reserve[0].a,16)
assert(deploy(m,0));assert.equal(m.b[1].a,17)
start(9)
m.b=[unit(60),unit(54)];m.reserve=[unit(69)]
ambush(m,m.b[0],m.b[1])
assert.equal(m.reserve[0].a,11)
assert.equal(m.reserve[1].a,6)
console.log('abyss transfers, returns, destruction, self-target, hand cap and gold passed')
// The battle-triggered ambush buffs hand copies and their real sources once.
start(9);R=()=>0
m.b=[unit(54),unit(60),unit(52)]
m.reserve=[unit(69)];m.shop=[unit(69)];foe.b=[]
duel(m,foe)
assert.equal(m.sacrifices,1)
assert.equal(m.reserve[0].a,11)
assert.equal(m.shop[0].a,11)
