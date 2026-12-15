R=()=>0
function battle(board,enemy,rewards=[]){
 start(9);m.b=board;m.rewards=rewards;foe.b=enemy
 return duel(m,foe)
}
const body=(a,h)=>Object.assign(unit(37),{a,h})
for(const z of [1,2]){
 const ally=body(5,10),hawk=Object.assign(unit(48),{z})
 const result=battle([ally,hawk],[body(1,1)])
 assert.equal(result.frames.at(-1)[0][0].a,5+5*z)
 assert.equal(ally.a,5)
 for(const kill of [true,false]){
  const tiger=Object.assign(unit(43),{z})
  battle([tiger,body(1,1)],[body(50,kill?5:6)])
  const n=z*(kill?2:1)
  assert.deepEqual([tiger.a,tiger.h],[5+2*n,4+n])
 }
}
battle([body(6,8),unit(48)],[body(1,1)],[604,905])
assert.equal(m.b[0].a,6)
battle([body(5,10),unit(48),unit(48),Object.assign(unit(48),{z:2}),unit(42),unit(50)],[body(1,1)],[604,905])
assert.deepEqual(m.b.map(u=>u.a),[23,19,19,19,16,21])
const tiger=unit(43)
battle([tiger,body(50,50),body(20,20)],[body(50,1),unit(36)])
assert.equal(tiger.a,7)
start(9)
for(let i=0;i<50;i++){
 const last=m.recentFoes.slice()
 pairUp()
 assert(!last.includes(foe.i))
 assert.equal(new Set([foe,m,...pairs.flatMap(([a,b])=>[a,b])]).size,8)
}
players.slice(2).forEach(p=>p.h=0)
pairUp();assert.equal(foe,players[1])
console.log('Support, relics, kills, redirection and rematches passed')
