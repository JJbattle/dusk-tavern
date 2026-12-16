// Sweep evenly spaced tickets to test distribution without random tolerances.
for(const [tier,expected] of [[4,220/728],[5,144/872]]){
 let n=0
 for(let i=0;i<10000;i++){
  R=()=>(i+.5)/10000
  if(shopUnit(tier,d=>d.t<4).l===tier)n++
 }
 assert(Math.abs(n/10000-expected)<.0001)
}
R=()=>0
start(9);autoSim=false
const drummer=unit(65),fry={...unit(55),evolved:true}
drummer.z=2
m.b=[drummer];m.reserve=[fry];foe.b=[]
let result=duel(m,foe)
assert(!result.frames.at(-1)[0][0].shield)
let guest=result.frames.at(-1)[0][1]
assert(guest.shield&&guest.wind&&!fry.shield&&!fry.wind)
assert(result.intro.some(s=>s.includes('鱼群鼓手')))
m.b=[unit(65),unit(55)];m.reserve=[]
result=duel(m,foe)
assert(!result.frames.at(-1)[0][1].shield)
autoSim=true
start(8);round=5;newTurn(m);m.c=6;m.b=[20,22,39,8,4].map(unit);m.shop=[unit(73)]
bot(m);assert.equal(m.bank,6);assert.equal(m.g,0)
round++;newTurn(m);assert.equal(m.g,14);assert(!shouldBank(m))
m.h=5;m.g=7;assert(!shouldBank(m))
start(5);m.focus=0;m.g=2;m.b=[2,22,40,55,59].map(unit);m.shop=[unit(8)]
arrange(m.b);bot(m);assert(m.b.some(v=>v.id===8));assert.equal(m.invest[0],3)
start(9);m.focus=3;m.b=[65,54,58,68].map(unit);m.reserve=[unit(67)];m.g=0
bot(m);assert.equal(m.reserve[0].id,67);assert.equal(m.b[0].id,54)
start(9);m.focus=3;m.b=[65,63,70,68].map(unit);m.g=0
bot(m);assert.deepEqual(m.b.slice(0,2).map(v=>v.id),[63,70])
console.log('supply, drum and AI decisions passed')
