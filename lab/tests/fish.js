function setup(board,hand=[]){
 autoSim=true;start(9)
 m.b=board.map(unit);m.reserve=hand.map(unit)
}
function fight(r=0){
 foe.b=[{...unit(1),a:1,h:3}]
 autoSim=false;R=()=>r
 return duel(m,foe).frames
}
setup([71,63,54],[69])
m.g=10;m.shop=[unit(60),unit(1)]
buy(m,m.shop[0]);buy(m,m.shop[0])
assert.deepEqual([...m.b,...m.reserve].map(v=>v.a-defs[v.id].a),[4,4,4,4,4,0])
activate(m,m.b[1],63,[m.b[2]])
assert.equal(m.b[0].a,13)
assert.equal(m.reserve.at(-1).a,10)
setup([71])
for(let i=0;i<3;i++)give(m,unit(54))
assert.equal(m.reserve[0].z,2)
assert.equal(m.b[0].a,5+4*4)
m.reserve=Array.from({length:10},()=>unit(1))
give(m,unit(54));assert.equal(m.b[0].a,21)
for(const z of [1,2]){
 setup([56,71],[60])
 m.b[0].z=m.b[1].z=z
 const frames=fight()
 assert.equal(frames[0][0][0].id,56)
 assert.equal(m.reserve[0].a,4+2*z+4*z+3)
 assert.equal(m.b[0].a,3+4*z)
 assert.equal(m.b[1].h,9+4*z)
 assert.equal(frames.at(-1)[0].length,3)
}
for(const [id,key] of [[1,'tough'],[60,'wind'],[58,null]]){
 setup([57],[69,id])
 m.reserve[0].handSlot=7;m.reserve[1].handSlot=2
 m.reserve.push({core:true,handSlot:0})
 const replacement=fight()[0][0][0]
 assert.equal(replacement.id,id)
 assert.equal(!!replacement.wind,key==='wind')
 assert.equal(!!replacement.tough,key==='tough')
 assert(!m.reserve[1].wind&&!m.reserve[1].tough)
}
setup([63,58],[60])
fight()
assert.equal(m.reserve[0].a,4)
console.log('fish hand arrivals, attack timing, slot priority and keywords ok')
