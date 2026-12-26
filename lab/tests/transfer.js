// The designer's 538/544 forge plus two new golden forge cores.
function setupTransfer(){
 autoSim=true
 start(8)
 autoSim=false
 m.market=21;m.heat=4;m.l=5;m.sun=56;m.g=0
 m.b=[{...unit(15),z:2},{...unit(102),a:538,h:544,sun:56}]
}
setupTransfer()
sell(m,1)
assert.equal(m.g,0)
assert.deepEqual(m.reserve,[{core:true,a:348,h:352,sun:56}])
core(m,8,8)
core(m,8,8)
pending=m.coreOffers[0]
assert(pending.every(v=>v.a===414&&v.h===418))
takeDiscovery(0)
const found=m.reserve[0]
assert.deepEqual([found.a,found.h],[414,418])
m.sun+=4
sunlight(m,found);sunlight(m,found)
assert.deepEqual([found.a,found.h],[418,422])
setupTransfer()
sell(m,1)
const receiver=imprint(m,unit(1))
m.b.push(receiver)
assert(attachCore(m,m.reserve[0],receiver))
assert.deepEqual([receiver.a,receiver.h],[407,411])
setupTransfer()
m.market=m.heat=0
for(const sun of [10,56,28])smelt(m,{a:100,h:100,sun},1)
pending=m.coreOffers[0];m.sun=60
takeDiscovery(0)
assert.equal(m.reserve[0].a,124)
console.log('smelting, attachment, fusion and later sun growth passed')
