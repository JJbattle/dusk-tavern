assert(tierPool(3).some(v=>v.id===10)&&!poolTo(3).some(v=>v.id===6))
assert(tierPool(4).some(v=>v.id===6))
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
console.log('freeze, flanks and random calls ok')
