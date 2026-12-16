// Hand, board and gold are shared across both abyss and wave effects.
R=()=>0
start(9)
assert.equal(poolTo(5).filter(d=>d.t===3).length,18)
assert(!poolTo(5).some(d=>d.token))
const servant=unit(91)
m.shop=[servant];assert(buy(m,servant));assert.equal(m.g,1)
assert(deploy(m,0))
function summon(){activate(m,servant,91,[servant])}
summon();assert.equal(m.g,0);assert.equal(m.b[1].id,92)
newTurn(m);assert.equal(m.sacrifices,0);assert.equal(m.b.length,2)
const money=m.g;sell(m,1);assert.equal(m.g,money+1);assert.equal(m.sacrifices,0)
for(let n=0;n<3;n++){newTurn(m);summon()}
assert.equal(m.b.length,1)
const offering=m.reserve[0]
assert(offering.z===2&&offering.tripleReward)
deploy(m,0);assert.equal(m.reserve.length,1)
m.g=0;activate(m,offering,92,[offering]);activate(m,offering,92,[offering])
assert.equal(m.sacrifices,2);assert.equal(servant.a,6)
start(9)
const teacher={...unit(58),z:2},seer=unit(71)
m.b=[teacher,seer,unit(1),unit(1),unit(1)]
for(let i=0;i<3;i++)activate(m,teacher,58,[m.b.at(-1)])
assert.equal(m.sacrifices,2);assert.equal(teacher.a,2+8)
newTurn(m);assert.equal(m.sacrifices,2)
const ambusher=unit(60),target=unit(54)
m.b=[ambusher,target];add(m,unit(60))
assert.equal(target.a,4);assert.deepEqual(m.reserve,[target])
assert.equal(m.sacrifices,3);assert.equal(m.b[1].a,4)
battlecry(m,ambusher);assert.equal(m.sacrifices,3)
m.b.push(target);m.reserve=Array.from({length:10},()=>unit(55))
battlecry(m,ambusher);assert.equal(m.sacrifices,3)
for(const z of [1,2]){
 start(9);m.sacrifices=7;m.g=9;m.shop=[1,37,64,65,78].map(unit)
 const whale={...unit(69),z}
 add(m,whale)
 assert(!m.shop.length&&whale.a===18+35*z)
 activate(m,whale,69,[whale])
 assert(m.g===5&&m.reserve.includes(whale))
 refresh(m)
 const count=m.shop.length
 assert.equal(whale.h,18+35*z)
 deploy(m,0);assert.equal(whale.a,18+(35+7*count)*z+2*count)
 assert(!m.shop.length&&m.sacrifices===7)
 activate(m,whale,69,[whale]);assert(m.b.includes(whale)&&m.g===4)
}
start(9);m.b=[unit(65)]
R=()=>.99999
const guest=unit(54)
add(m,guest);assert(guest.venom)
guest.venom=false;guest.venomSpent=true
fishEnter(m,guest);assert(guest.venom)
let poison=0
for(let i=0;i<2600;i++){
 R=()=>(i+.5)/2600
 const w=unit(54);drum(w,1,()=>{});if(w.venom)poison++
}
assert.equal(poison,100)
start(9);m.b=[unit(54),unit(65)];m.reserve=[unit(60)]
foe.b=[{...unit(1),a:100,h:100}]
R=()=>.99999
duel(m,foe);assert(!m.reserve[0].venom)
console.log('abyss, economy, return, drum weights and keyword duration passed')
// Poison is consumed in combat, then rolled again on rebirth.
start(9);autoSim=false;R=()=>.9999
m.b=[{...unit(54),venom:true,reborn:true},unit(65)]
foe.b=[{...unit(1),a:50,h:100},{...unit(1),a:50,h:100}]
const fightTape=duel(m,foe)
const messages=fightTape.frames.flatMap(f=>f.notes||[])
assert(messages.some(line=>line.includes('吹哨鱼人 获得烈毒')))
assert(messages.filter(line=>line.includes('吹哨鱼人 烈毒消灭')).length===2)
