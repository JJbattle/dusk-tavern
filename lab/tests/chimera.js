function opening(z=1,helper=0){
 autoSim=true;start(9);autoSim=false;R=()=>0
 const beast={...unit(52),z,a:7*z,h:8*z}
 assert(beast.wind&&!beast.cleave)
 const filler=()=>({...unit(1),a:0,h:80})
 m.b=helper===38?[unit(38),filler(),filler(),beast]:
     [beast,filler(),filler(),filler()]
 foe.b=[filler(),{...filler(),guard:true,a:1},filler()]
 return duel(m,foe).frames.filter(f=>f.hits)
}
for(const z of [1,2])for(const helper of [0,38]){
 const [a,b]=opening(z,helper)
 assert.equal(a.hits.length,4)
 assert.deepEqual(a[1].map(v=>v.h),Array(3).fill(80-7*z))
 assert(!a[1].some(v=>v.frozen))
 assert.equal(b.hits.length,2)
 assert.deepEqual(b[1].map(v=>v.h),[80-7*z,80-14*z,80-7*z])
 assert.deepEqual(b[1].map(v=>!!v.frozen),[false,true,false])
}
// A single lion assist gets the cleaving attack only.
autoSim=true;start(9);autoSim=false;R=()=>0
m.b=[{...unit(52),a:7,h:100},unit(45),unit(1),unit(1)]
foe.b=[unit(1),{...unit(1),guard:true,h:300},unit(1)]
const seq=duel(m,foe).frames.filter(f=>f.hits)
assert.equal(seq[0].hits.length,4)
assert(seq[1][1][0].frozen)
assert(seq[2][0].some(v=>v.id===52&&v.role==='strike'))
assert(seq[3][0].some(v=>v.id===52&&v.frozen))
console.log('Chimera ok')
