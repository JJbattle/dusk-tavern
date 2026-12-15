assert(tierPool(3).some(v=>v.id===10)&&!poolTo(3).some(v=>v.id===6))
assert(tierPool(4).some(v=>v.id===6))
for(const z of [1,2]){
 autoSim=true;start(9)
 const beast={...unit(69),z,slot:4},meal={...unit(1),a:7,h:11,wind:true}
 m.b=[beast];m.shop=[unit(37),meal,unit(1)];m.g=3
 activate(m,beast,69,[beast])
 assert(!beast.used.length)
 m.g=8
 activate(m,beast,69,[beast])
 assert.equal(m.g,4);assert(!m.b.length&&m.reserve[0]===beast)
 assert.equal(m.shop.length,3)
 buy(m,m.shop[0])
 if(z===2){deploy(m,0,2);freeRolls(m,'测试',1)}
 refresh(m)
 assert.equal(m.g,z===2?1:0)
 assert.deepEqual([beast.a,beast.h],[8+10*z,8+14*z])
 assert(!beast.wind&&!diver(m)&&m.shop.length===count(m))
 m.g=3;refresh(m);assert.equal(beast.a,8+10*z)
}
start(9)
const a=unit(69),b=unit(69)
m.b=[a,b,unit(71)];m.reserve=Array.from({length:10},()=>unit(1));m.g=10
activate(m,a,69,[a]);assert.equal(m.g,10)
m.reserve=[]
activate(m,a,69,[a]);activate(m,b,69,[b])
assert.equal(a.a,12);assert.equal(m.g,6);assert.equal(diver(m),a)
give(m,unit(69))
assert.equal(diver(m).z,2)
newTurn(m);assert(!diver(m))
start(9);m.g=4;m.b=[unit(69)]
activate(m,m.b[0],69,[m.b[0]])
refresh(m);assert(diver(m))
freeRolls(m,'免费',1);refresh(m);assert(!diver(m))
function combat(board,r=0){
 autoSim=true;start(9);autoSim=false
 m.b=board;foe.b=[{...unit(1),a:5,h:120}]
 R=()=>r
 return duel(m,foe).frames
}
const sturdy=id=>({...unit(id),h:100})
let f=combat([sturdy(43),unit(45),sturdy(39),unit(50)])
const lion=f.findIndex(x=>x.hits?.[0].name===names[45])
assert(lion>0)
assert.equal(f[lion-1][0][0].reason,'协击')
assert(f[lion][0][0].frozen&&f[lion][0][2].frozen)
assert.equal(f[lion][0][1].h,14)
assert(f[lion][0][2].covered)
assert.equal(f[lion].hits[0].text.split(' ')[1],'−3')
assert.equal(f[lion][0][3].a,17)
f=combat([{...unit(45),slot:2},{...sturdy(1),slot:4}])
assert(!f[0][0][1].frozen&&!f[0][0][1].covered)
f=combat([unit(45),sturdy(39),unit(53)])
assert(f[0][0][1].frozen&&f[0][0][1].covered)
assert.equal(f[1].hits[0].name,names[53])
assert(!f[2][0][1].frozen)
for(const r of [0,.99]){
 f=combat([{...unit(47),venom:false},sturdy(39),sturdy(43)],r)
 const parrot=f.find(x=>x[0].some(v=>v.reason==='鹦鹉'))
 assert.equal(parrot.hits[0].name,names[r?43:39])
}
console.log('dive, refresh, freeze, flanks and random calls ok')
