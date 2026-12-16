start(9)
const teacher=unit(58),fishDonor={...unit(54),a:12,h:17,shield:true}
const whales=[69,69,69].map(unit)
m.b=[teacher,fishDonor,whales[0]]
m.reserve=[whales[1]];m.shop=[whales[2]]
activate(m,teacher,58,[fishDonor])
assert.equal(m.reserve[1],fishDonor)
assert.equal(teacher.a,2)
assert.deepEqual([fishDonor.a,fishDonor.h],[13,18])
for(const w of whales)assert.deepEqual([w.a,w.h,!!w.shield],[20,25,false])
start(9)
const token={...unit(92),z:2,a:4,h:7},whale=unit(69)
m.b=[token,whale];arrange(m.b);m.shop=[]
activate(m,token,92,[token])
assert(!nativeType(token,3)&&!m.b.includes(token)&&!m.reserve.length)
assert.deepEqual([whale.a,whale.h,m.sacrifices],[20,26,2])
activate(m,token,92,[token])
assert.equal(m.sacrifices,2)
start(9)
const actor=unit(58),fragile=unit(18),offering=unit(92)
m.b=[actor,fragile,offering];m.reserve=Array.from({length:10},()=>unit(1));m.shop=[unit(69)]
activate(m,offering,92,[offering])
assert(!m.b.includes(offering)&&m.sacrifices===1&&actor.a===4)
activate(m,actor,58,[fragile])
assert(!m.b.includes(fragile)&&m.bones.length===1&&m.reserve.length===10)
assert.equal(m.shop[0].a,8+fragile.a)
start(9)
m.b=[unit(58),unit(69)];arrange(m.b);m.shop=[]
assert(!targets(m,m.b[0],58).length)
activate(m,m.b[0],58,[m.b[1]])
assert.equal(m.b[1].a,8)
assert(!m.b[0].used.length&&m.g===3)
assert(!kickToAbyss(m,m.b[1]))
m.b[0]=unit(60)
battlecry(m,m.b[0])
assert(!m.sacrifices&&!m.reserve.length)
start(9)
m.b=[unit(60),unit(54)];m.reserve=[unit(69)]
ambush(m,m.b[0],m.b[1])
assert.equal(m.reserve[0].a,11)
assert.equal(m.reserve[1].a,4)
console.log('abyss transfers, returns, destruction, self-target, hand cap and gold passed')
// Chimera no longer invokes the ambush at combat start.
start(9);R=()=>0
m.b=[unit(54),unit(60),unit(52)]
m.reserve=[unit(69)];m.shop=[unit(69)];foe.b=[]
duel(m,foe)
assert.equal(m.sacrifices,0)
assert.equal(m.reserve[0].a,8)
assert.equal(m.shop[0].a,8)
start(9)
m.b=[unit(92)];foe.b=[unit(92)]
assert(m.b[0].guard&&m.b[0].a===0&&m.b[0].h===2)
assert.equal(duel(m,foe).win,-1)
const beast=unit(69)
m.b=[beast];m.g=4;m.reserve=Array.from({length:10},()=>unit(1))
activate(m,beast,69,[beast])
assert(m.b.includes(beast)&&m.g===4&&!beast.used.length)
m.reserve=[]
activate(m,beast,69,[beast]);refresh(m)
assert(m.reserve.includes(beast)&&beast.a===8)
newTurn(m);assert.equal(beast.a,8)
m.shop=[unit(69)];freeRolls(m,'test',1);refresh(m)
assert.equal(beast.a,8)
for(const z of [1,2]){
 start(9)
 const seer={...unit(71),z},donor=unit(54),whale=unit(69),fry=unit(55),servant=unit(91)
 m.b=[seer,donor,whale,servant,unit(68)]
 m.reserve=[fry];m.shop=[]
 activate(m,servant,91,[servant])
 const blank=m.b.at(-1)
 assert(blank.id===92&&blank.t===4&&blank.guard&&!fry.fryGrowth&&whale.a===8)
 assert(kickToAbyss(m,donor))
 assert.equal(donor.a,3+1+z)
 assert.equal(whale.a,11)
 assert.equal(seer.a,5)
 activate(m,blank,92,[blank])
 assert(!m.b.includes(blank)&&!m.reserve.includes(blank))
 assert.equal(seer.a,5+2*(1+z))
 assert.equal(whale.a,11+2*(1+z))
 assert.equal(donor.a,3+1+z)
}
// Shop cards of every type grant only group growth, even at zero sacrifices.
for(const z of [1,2])for(const count of [0,3]){
 start(9)
 const whale={...unit(69),z},seer={...unit(71),z:2},other=unit(1)
 m.b=[whale,seer,other];m.sacrifices=count;m.reserve=[unit(69)]
 m.shop=[unit(69),unit(1),unit(63),unit(72)]
 battlecry(m,whale)
 assert.equal(m.sacrifices,count)
 assert.equal(whale.a,8+4*(count*z+6))
 assert.equal(seer.h,9+24)
 assert.equal(other.a,3)
 assert.deepEqual(m.reserve.map(v=>v.h),[8])
 assert.equal(m.shop.length,0)
}
