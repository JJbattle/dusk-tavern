R=()=>0
start(9)
const lord=unit(17)
m.b=[lord];m.shop=[unit(1),unit(2)]
closeShop(m);assert.equal(lord.a,7)
freeze=true;closeShop(m);closeShop(m)
assert.deepEqual([lord.a,lord.h],[11,12])
round++;newTurn(m);stock(m,true,true)
const n=m.shop.length
closeShop(m);assert.equal(lord.a,11+2*n)
function frost(z,enemies,extra=[]){
 autoSim=true;start(9);autoSim=false
 const u={...unit(17),z}
 m.b=[u,...extra,low(),low()];foe.b=enemies
 const d=duel(m,foe)
 return [u.a,u.h,d.frames[0][1].map(v=>!!v.frozen)]
}
const low=()=>({...unit(1),a:1,h:1}),high=()=>({...unit(1),a:4,h:1})
assert.deepEqual(frost(1,[low(),high()]),[9,10,[false,true]])
assert.deepEqual(frost(2,[low(),high()]),[11,12,[true,true]])
// Giant's own opening freeze cannot re-freeze an already frozen target.
assert.deepEqual(frost(1,[unit(13)]).slice(0,2),[9,10])
assert.deepEqual(frost(1,[low()],[unit(13)]).slice(0,2),[11,12])
console.log('shop and combat frost passed')
