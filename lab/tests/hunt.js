for(const z of [1,2]){
 start(9)
 const chief=Object.assign(unit(41),{slot:5,z})
 const left=Object.assign(unit(55),{slot:2})
 m.b=[chief,left];m.g=1;m.shop=[unit(1),unit(1)]
 assert.deepEqual(targets(m,chief,41),[left])
 activate(m,chief,41,[chief],m.shop.slice())
 assert.equal(m.g,1)
 useSkills(m)
 assert.deepEqual([left.a,left.h],[1+3*z,3+3*z])
 assert.equal(m.shop.length,2-z)
 assert.equal(m.g,0)
 assert.equal(chief.a,4)
}
start(9)
const chief=Object.assign(unit(41),{slot:1})
m.b=[chief,Object.assign(unit(0),{slot:3})]
m.shop=[]
assert.deepEqual(targets(m,chief,41),[])
m.shop=[unit(1)]
assert.deepEqual(targets(m,chief,41),[chief])
console.log('hunt ok')
