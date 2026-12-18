R=()=>.75
start(0)
assert(players.every(p=>p.h===40))
m.shop=[unit(0)]
for(let i=1;i<=18;i++){
 give(m,unit(0))
 assert.equal(m.steps[0],i-1)
 assert(deploy(m,0,0))
 assert.equal(m.steps[0],i)
 const bonus=Math.floor(i/3)
 assert.equal(runeBonus(m.steps[0]),bonus)
 for(const v of [m.b[0],m.shop[0]])assert.deepEqual([v.a,v.h],[2+bonus,1+bonus])
 sell(m,0)
}
assert.deepEqual(m.steps,[18,0,0,0,0,0])
const fresh=imprint(m,unit(1))
assert.equal(imprint(m,fresh).a,9)
start(5);m.b=[unit(1),unit(2)];sell(m,1);sell(m,0)
const frozen=[unit(19),unit(19),unit(19),unit(72)]
m.shop=frozen.slice();freeze=true;prep()
assert(frozen.every(u=>m.shop.includes(u)))
const offer=m.shop.find(u=>u.t===0)
assert.equal(offer.a,defs[offer.id].a+6)
buy(m,offer);assert.equal(m.invested,6)
start(6);m.g=30;m.shop=[unit(1),unit(2),unit(3)]
while(m.shop.length)buy(m,m.shop[0])
assert.equal(m.c,2);assert.equal(m.discount,3)
m.l=5;m.bought=5;m.shop=[unit(4)]
autoSim=false;buy(m,m.shop[0])
assert.equal(m.prompts[0].cards.length,3)
assert(m.prompts[0].cards.every(u=>u.t===0))
pending=m.prompts[0].cards;takeDiscovery(1);assert.equal(m.reserve.length,5)
m.reserve=Array.from({length:9},(_,i)=>unit(19+i));m.shop=[unit(8)];m.bought=8
buy(m,m.shop[0]);assert.equal(m.snowDue,1)
m.reserve.pop();snowDiscover(m);assert.equal(m.prompts.length,1)
function battle(a,b){
 autoSim=true;start(9);autoSim=false
 m.b=a;foe.b=b
 return duel(m,foe)
}
const tank=(fields={})=>({...unit(1),a:1,h:100,...fields})
let r=battle([unit(25)],[tank({shield:true})])
assert.equal(r.frames[0].hits[1].label,'破盾')
assert.equal(r.report[0].rows[0].kills,1)
assert.equal(r.report[0].rows[0].dealt,8)
assert.equal(r.report[1].rows[0].taken,8)
assert(m.b[0].venom)
r=battle([tank({venom:true,cleave:true}),tank(),tank()],[tank(),tank({guard:true}),tank()])
assert.deepEqual(r.frames[0][1].map(u=>u.h),[99,0,99])
r=battle([tank({venom:true}),tank()],[tank({guard:true}),unit(46)])
assert.deepEqual(r.frames[0][1].map(u=>u.h),[100,0])
r=battle([tank({a:0,venom:true,h:1})],[tank()])
assert.equal(r.report[0].rows[0].kills,0)
r=battle([tank({reborn:true,venom:true,h:1})],[tank(),tank()])
assert.equal(r.report[0].rows[0].kills,1)
assert.equal(r.win,1)
r=battle([unit(43)],[unit(1)])
assert.equal(r.report[0].rows[0].attack,4)
for(const [t,cap] of [[1,4],[3,4],[4,7],[6,7],[7,10],[9,10],[10,15],[12,15],[13,40]]){
 autoSim=true;start(9);round=t;m.l=5;m.b=Array.from({length:7},()=>unit(50))
 assert.equal(duel(m,foe).damage,cap)
 assert.equal(foe.h,40-cap)
}
console.log('stage caps, hero progression, venom and recap passed')
