start(9)
m.g=10
m.shop=[unit(0)]
assert(buy(m,m.shop[0]))
assert.equal(m.trades,1,'buying an elemental increments this-turn progress')
m.b=[unit(0)]
sell(m,0)
assert.equal(m.trades,2,'selling an elemental increments this-turn progress')
m.g=10
m.shop=[unit(18)]
assert(buy(m,m.shop[0]))
assert.equal(m.trades,2,'non-elemental purchases do not increment progress')
newTurn(m)
assert.equal(m.trades,0,'progress resets at the start of a new turn')
console.log('earthfire trade progress counter ok')
