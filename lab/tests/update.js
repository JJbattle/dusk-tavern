R=()=>0.99
start(1)
m.b=[unit(6)];m.g=20
refresh(m);refresh(m);assert.equal(m.market,2)
sell(m,0);refresh(m)
function checkMarket(n){for(let v of m.shop)assert.equal(v.a,defs[v.id].a+n)}
checkMarket(2);buy(m,m.shop[0]);rewind(m);checkMarket(2)
freeze=true;prep();checkMarket(2)
m.b=[unit(16),unit(1)];m.b[0].z=2;heatUp(m,3);closeShop(m)
assert.equal(m.b[1].a,13)
start(9);battlecry(m,{...unit(3),z:2})
assert.deepEqual(m.reserve.map(v=>[v.a,v.h]),[[2,2],[2,2]])
m.reserve=[];m.l=4;battlecry(m,unit(7));assert.equal(m.reserve[0].l,4)
m.b=[unit(15),unit(8)];sell(m,1);assert.equal(m.reserve[1].l,5)
start(0)
m.shop=[unit(0),unit(18)];give(m,unit(8))
for(let i of [0,18,8,4])add(m,unit(i))
assert.deepEqual(m.steps,[3,1,0,0])
assert.equal(m.b[0].a,3);assert.equal(m.b[1].a,5)
assert.equal(m.shop[0].a,3);assert.equal(m.reserve[0].a,6)
buy(m,m.shop[0]);assert.equal(m.reserve[1].a,3)
prep();for(let v of m.shop)assert.equal(v.a,defs[v.id].a+Number(v.t===0))
start(9);m.b=[unit(24),unit(1),unit(4)];m.b[0].z=2
activate(m,m.b[0],24,m.b.slice(1));assert(m.b[1].fragile&&m.b[1].reborn);assert(!m.b[2].fragile)
autoSim=false;R=()=>0
const giant=(id,a=1,h=100)=>({...unit(id),a,h})
function duelCase(board,other,hand=[]){
 autoSim=true;start(9);autoSim=false
 m.b=board;foe.b=other;m.reserve=hand
 return duel(m,foe)
}
let d=duelCase([giant(1),giant(36),unit(42),unit(50)],[giant(8,1,200)])
assert(d.frames[1][0][1].hit)
assert(m.b[1].a>=1+6*4&&m.b[3].a>=9+4*4)
d=duelCase([giant(1),unit(46)],[giant(1,6)])
assert.equal(d.frames[0][0][1].h,5)
d=duelCase([giant(1),unit(36)],[giant(1,6)])
assert.equal(d.frames[0][0][1].h,3)
d=duelCase([unit(45),giant(43),unit(50)],[giant(1,1,100)])
assert.equal(d.frames[0].hits[0].name,names[45]);assert.equal(d.frames[1].hits[0].name,names[43])
assert.equal(m.b[2].a,17)
d=duelCase([unit(51)],[giant(1,40)])
assert.equal(m.b[0].a,13)
d=duelCase([unit(1)],[giant(1,30)],[unit(55)])
assert.equal(d.frames[0][0][1].id,55);assert.equal(m.reserve.length,1)
assert.equal(poolTo(5).length,72)
console.log('updated cards and hero ok')
