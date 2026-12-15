function opening(wind,helperWind,h=100,z=1){
 autoSim=true;start(9);autoSim=false;R=()=>0
 m.b=[{...unit(38),wind,h:100,z},{...unit(37),wind:helperWind,h}]
 foe.b=[{...unit(1),a:2,h:150}]
 const frames=duel(m,foe).frames
 return frames.slice(0,frames.findIndex(f=>f.turn===1)+1)
}
for(const wolf of [true,false])for(const friend of [true,false])for(const z of [1,2]){
 const f=opening(wolf,friend,100,z)
 const expected=[]
 for(let n=0;n<1+wolf;n++){
  for(let i=0;i<z;i++){
   expected.push('协击')
   if(friend)expected.push('协击 · 风怒')
  }
  expected.push(n?'风怒':'')
 }
 assert.deepEqual(f.slice(0,-1).map(x=>x[0].find(v=>v.role==='strike').reason),expected)
 assert.equal(f.flatMap(x=>x.notes).filter(x=>x.endsWith('· 协击')).length,z*(1+wolf))
 assert(f.at(-1)[0][1].frozen)
 assert.equal(f.flatMap(x=>x.notes).filter(x=>x.includes('松果鼠 冻结')).length,1)
}
assert.equal(opening(true,true,1).length,4)
console.log('wolf windfury passed')
