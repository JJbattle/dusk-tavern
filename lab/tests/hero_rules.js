R=()=>0.25
function hunter(left=true){
 start(4)
 foe.hero=9
 assert(markTribe(m,3))
 m.b=[{...unit(1),a:99,h:99}]
 foe.b=[{...unit(56),reborn:true,z:2},unit(1)]
 foe.reserve=[unit(55)]
 if(left)duel(m,foe)
 else duel(foe,m)
 // The two deaths of the original count, not the reserve fry or the elemental.
 assert.deepEqual(m.reserve.map(x=>[x.id,x.z,x.a]),[[56,1,unit(56).a],[56,1,unit(56).a]])
}
hunter();hunter(false)
start(4);foe.hero=9;markTribe(m,3)
m.b=[unit(56)];foe.b=[{...unit(1),a:99,h:99}]
duel(m,foe)
assert.equal(m.reserve.length,0)
function awake(){
 start(8);assert(!rest(m))
 round=4;newTurn(m);stock(m)
 assert(canRest(m))
}
awake();m.free=1;m.credits=['test'];refresh(m)
assert(rest(m));assert.equal(m.bank,5);assert(!rest(m))
round++;newTurn(m);assert.equal(m.g,12);assert.equal(m.bank,0)
for(const pay of [
 p=>refresh(p),p=>up(p),p=>cast(p,p.b[0]),p=>buy(p,p.shop[0]),
 p=>activate(p,p.b[0],24,[p.b[1]])
]){
 awake();m.b=[unit(24),unit(1)]
 pay(m);assert(m.spent>0)
 sell(m,1)
 const left=m.g;assert(rest(m));assert.equal(m.bank,left-1)
 round++;newTurn(m);assert(canRest(m))
}
awake();m.c=0;up(m);assert(canRest(m))
start(4);m.g=4;m.focus=2;m.pure=true;foe.b=[unit(56),unit(57)]
bot(m);assert.equal(m.mark,2);assert(!('scoutCounts' in m))
start(9);m.h=5;m.g=5;m.c=3;m.shop=[unit(1)]
bot(m);assert.equal(m.l,1);assert.equal(m.b.length,1)
start(9);m.b=[unit(1),unit(1)];m.shop=[unit(51),unit(1)]
bot(m);assert(m.b.some(v=>v.id===1&&v.z===2))
console.log('hunter, rest and standard bot checks ok')
let seed=1234
R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
for(let id=0;id<10;id++){
 start(id)
 while(true){
  fight()
  for(const p of players)assert(p.g>=0&&p.b.length<=7&&p.reserve.length<=10)
  if(m.h<=0||rank===1)break
  busy=false;prep();assert(round<40)
 }
}
console.log('10 seeded smoke games ok')

start(4);assert.equal(m.mark,null);m.g=0
assert(!markTribe(m,0));assert.equal(m.mark,null);m.g=1
assert(markTribe(m,3));assert.equal(m.g,0)
assert(markTribe(m,1));assert.equal(m.g,0)
newTurn(m);assert.equal(m.mark,null)
foe.hero=9;m.b=[{...unit(1),a:90,h:90}];foe.b=[unit(1)]
duel(m,foe);assert.equal(m.reserve.length,0)
awake();m.g=1;assert(!rest(m))
start(7);m.l=5;m.b=[{...unit(45),z:2}]
change(m,0,true,true);assert(!m.used)
m.b=[{...unit(45),slot:4}];change(m,0,true,true)
assert(m.used&&m.b[0].l===5&&m.b[0].slot===4)
// An attacking bell ringer generates a fry that immediately enters and dies.
start(4);markTribe(m,3);foe.hero=9
m.b=[{...unit(1),a:99,h:100}];foe.b=[unit(59)]
const pool=poolTo(2).filter(d=>nativeType(d,3))
R=()=> (pool.findIndex(v=>v.id===55)+.5)/pool.length
autoSim=false
const fightLog=duel(m,foe)
assert(fightLog.frames.flatMap(f=>f.notes||[]).some(s=>s.includes('胆小的鱼苗 登场')))
assert.deepEqual(m.reserve.map(v=>v.id),[59])
