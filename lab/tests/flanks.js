assert(tierPool(3).some(v=>v.id===10)&&!poolTo(3).some(v=>v.id===6))
assert(tierPool(4).some(v=>v.id===6))
for(const z of [1,2]){
 start(9)
 const beast={...unit(69),z,slot:4},meal={...unit(1),a:7,h:11,wind:true}
 const locked={...unit(65),unlockRound:round+2},core={core:true},extra=unit(60)
 m.b=[beast];m.reserve=[meal,locked,core,extra,...Array.from({length:6},()=>unit(55))]
 const shop=m.shop.slice()
 m.g=1
 for(const list of [[],[core],[locked],[meal,meal],[shop[0]],[beast]])activate(m,beast,69,list)
 assert.equal(m.g,1)
 activate(m,beast,69,[meal,extra])
 assert.equal(m.g,0);assert.equal(m.reserve.length,8)
 assert.deepEqual([beast.a,beast.h],[8+11*z,8+16*z])
 assert(!beast.wind&&m.b[0]===beast&&beast.slot===4)
 assert.deepEqual(m.shop,shop)
 m.g=2;activate(m,beast,69,[m.reserve.at(-1)])
 assert.equal(m.g,2)
 newTurn(m);activate(m,beast,69,[m.reserve.at(-1)])
 assert.equal(m.reserve.length,7)
}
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
console.log('hand devour, freeze, flanks and random calls ok')
