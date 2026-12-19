function setup(ids,gold=false){
 start(9)
 m.b=ids.map(unit)
 if(gold)m.b[0].z=2
 arrange(m.b)
 m.rewards=[903]
 m.bones=[{攻击:5,生命:3,技能:[42],关键词:['wind']},{攻击:1}]
 return m.b
}
for(const ids of [[20,1],[27,1,2,3],[27,1,2,3,4,5,6],[20,20,27,1,2,3]]){
 const b=setup(ids,ids.length===7)
 const v=b.at(-1)
 assert(!undead(v)&&canAttach(m,v))
 attach(m,0,v)
 assert.equal(m.bones.length,1)
 assert.equal(m.proc[903],1)
 for(const w of b){
  const hit=w===v||w===b[0]
  assert.equal(w.a,defs[w.id].a+(hit?13:0))
  assert.equal(w.h,defs[w.id].h+(hit?11:0))
  if(hit)assert(w.wind&&w.shield)
  assert.equal(has(w,42),w===v)
 }
 attach(m,0,b[0])
 cast(m,v)
 neutralTarget(m,76,v,0)
 for(const w of b)assert.equal(w.a,defs[w.id].a+6+(w===b[0]?14:w===v?13:0))
}
{
 const b=setup([20,1,20,28,1])
 attach(m,0,b[1])
 assert.deepEqual(b.map(w=>w.a-defs[w.id].a),[17,17,0,0,0])
 b[4].slot=6;b[3].slot=5
 assert(!canAttach(m,b[4]))
 attach(m,0,b[2])
 assert.equal(b[2].a,defs[20].a+5)
 assert.equal(b[3].a,defs[28].a)
}
{
 const b=setup([27,1,84,3])
 neutralCry(m,b[2],84,b,null,buff)
 for(const w of b){
  assert(w.shield)
  assert.equal(w.a,defs[w.id].a+4)
 }
}
console.log('shared bones, buffs, split chains and overlapping targets passed')
{
 const b=setup([27,19,19,19,19,19,35],true)
 m.rewards=[]
 attach(m,0,b[6])
 const gains=b.map(w=>w.a-defs[w.id].a)
 assert.deepEqual(gains.slice(1,6).sort(),[0,0,0,5,5])
 assert.equal(gains[0],5)
 assert.equal(gains[6],5)
}
