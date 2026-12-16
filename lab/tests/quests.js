R=()=>.21
start(9)
m.b=[unit(48),unit(37)];arrange(m.b);m.l=3
m.offer=[604];round=6
const stockSize=m.shop.length
claim(m,604)
assert.equal(m.b[0].a,9)
assert.equal(m.shop.length,stockSize)
for(round=7;round<=8;round++)offerRound(m)
assert.equal(guaranteed(m),904)
assert.equal(new Set(offers(m,9)).size,4)
assert.equal(offers(m,9)[0],904)
m.offer=offers(m,9);claim(m,904)
assert.equal(m.reserve[0].id,41)
deploy(m,0);const chief=m.b.at(-1)
m.shop=[unit(1)];m.g=0
activate(m,chief,41,[m.b[0]],m.shop.slice())
assert.equal(m.shop.length,0);assert.equal(cost(m,41),1)
assert.equal(m.b[1].a,5)
assert(m.huntLog.at(-1).includes('利爪'))
start(9);m.rewards=[601]
for(let i=0;i<5;i++)finishPlay(m,unit(0))
assert.equal(m.reserve.length,2);assert(m.reserve[1].core)
assert.equal(m.reserve[1].a,3)
start(9);m.rewards=[610];m.g=18
for(let i=0;i<6;i++){m.shop=[unit(i)];buy(m,m.shop[0])}
assert.equal(m.reserve.length,7);assert.equal(m.reserve[6].l,2)
start(9);m.rewards=[608];m.b=[unit(1)]
for(let i=0;i<2;i++)duel(m,foe)
round=4;newTurn(m);offerRound(m);assert.equal(m.g,8)
start(9);m.rewards=[605,905];m.progress={605:4,905:3}
m.b=[unit(37),unit(48)];foe.b=[unit(1)]
duel(m,foe);assert.equal(m.b[0].a,9);assert.equal(m.b[1].a,12)
start(9);m.rewards=[602];m.b=[unit(21),unit(18)]
activate(m,m.b[0],21,[m.b[1]])
round=3;newTurn(m);offerRound(m);assert.equal(m.g,6);assert.equal(m.inheritance,0)
start(9);m.rewards=[607];m.progress[607]=3
m.reserve=[{...unit(55),evolved:true},unit(60)];foe.b=[unit(1)]
duel(m,foe);assert.equal(m.reserve[1].a,7)
for(const k of [601,602,604,605,607]){
 start(9);m.rewards=[k];m.progress[k]=tracks[k][1]*tracks[k][3]
 assert.equal(offers(m,9)[0],tracks[k][2])
}
console.log('Quests and hunting passed')
