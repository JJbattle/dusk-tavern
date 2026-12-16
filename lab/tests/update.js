R=()=>0.99
start(1)
m.b=[unit(6)];m.g=20
refresh(m);refresh(m);assert.equal(m.market,2)
sell(m,0);refresh(m)
function checkMarket(n){for(let v of m.shop)assert.equal(v.a,defs[v.id].a+(nativeType(v,0)?n:0))}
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
d=duelCase([unit(45),unit(50),giant(43)],[giant(1,1,10)])
assert.equal(d.frames[0].hits[0].name,names[45]);assert(d.frames[0][0][1].covered)
assert.equal(m.b[1].a,13)
d=duelCase([unit(51)],[giant(1,40)])
assert.equal(m.b[0].a,13)
d=duelCase([unit(1)],[giant(1,30)],[{...unit(55),evolved:true}])
assert.equal(d.frames[0][0][1].id,55);assert.equal(m.reserve.length,1)
assert.equal(poolTo(5).length,91)
console.log('updated cards and hero ok')
// Only the strongest crystal pays out. Each unique entry or return buffs the hand once.
autoSim=true;start(9)
m.market=4;m.heat=2
m.b=[unit(16),{...unit(16),z:2},unit(0)]
closeShop(m);assert.equal(m.b[2].a,14)
m.b=[unit(11)];m.trades=0;closeShop(m);assert.equal(m.heat,3)
m.trades=6;closeShop(m);assert.equal(m.heat,7)
m.b=[unit(14)];m.g=10;m.shop=[unit(0),unit(1),unit(2)]
for(let v of m.shop.slice())buy(m,v)
assert.equal(m.heat,11)
duelCase([unit(68)],[giant(1,50)],[{...unit(55),evolved:true},unit(60)])
assert.equal(m.reserve[1].a,6)
R=()=>0
duelCase([unit(56),unit(65)],[giant(1,1,3)],[unit(60),unit(69)])
assert.equal(m.b[1].a,4)
assert.equal(m.reserve[0].a,4+2)
assert.equal(m.reserve[1].a,8)
console.log('growth checks ok')

// Thunder beast grows before each actual strike, including Windfury.
R=()=>.75
for(const z of [1,2]){
 const beast={...unit(8),z,a:5*z,h:3*z}
 const result=duelCase([beast],[giant(1,1,13*z)])
 assert.equal(result.frames.length,3)
 assert.deepEqual(result.frames.slice(0,2).map(f=>f[0][0].a),[6*z,7*z])
 assert.deepEqual([beast.a,beast.h],[7*z,5*z])
 assert.equal(result.report[0].rows[0].health,2*z)
}
const counter=unit(8)
duelCase([counter],[giant(1,10),unit(1)])
assert.deepEqual([counter.a,counter.h],[5,3])
const once=unit(8)
duelCase([once],[unit(1)])
assert.deepEqual([once.a,once.h],[6,4])
console.log('thunder beast growth ok')
const head={...unit(27),z:2}
const group=duelCase([head,unit(1),unit(2),unit(3),unit(37),unit(40),unit(7)],[]).frames.at(-1)[0]
assert(group[1].cleave&&group[2].cleave&&group[3].wind&&group[4].wind&&group[5].tough&&group[6].tough)
assert.equal(group[1].a,defs[1].a+3)
assert(m.b[1].undead&&!m.b[1].cleave)
assert.equal(group[5].a,defs[40].a+3)
console.log('stitch groups ok')
