R=()=>.51
start(9)
assert.equal(names[110],'暮星')
assert.deepEqual([1,2,3,4,5].map(l=>tierPool(l).filter(machine).length),[2,3,4,5,5]) // includes the all-tribe chimera
assert.equal(regular.filter(d=>d.t===5).length,18)
function setup(ids){
 start(9)
 m.b=ids.map(unit);arrange(m.b)
 const log=[],passes=[]
 const f=factory(m,()=>m.b.filter(w=>w.h>0),buff,(a,b)=>{passes.push([a.id,b.id]);f.event('team')},s=>log.push(s),()=>{})
 return {f,log,passes,b:m.b}
}
{
 const {f,log,passes,b}=setup([94,1,96,95])
 f.begin(b[0]);f.end(b[0])
 assert.deepEqual(passes,[[94,96]])
 assert.equal(f.snapshot(b[2]),'持有计划 · 空计划')
 assert.equal(b[2].task,1)
 f.begin(b[2]);f.end(b[2])
 assert.equal(b[3].h,7)
 assert.equal(log.filter(x=>x.includes('提出')).length,2)
}
{
 const {f,log,b}=setup([97,95,98,94])
 f.begin(b[0]);f.end(b[0]);f.begin(b[1]);f.end(b[1])
 assert.equal(log.filter(x=>x.includes('提出')).length,1)
 f.begin(b[2]);f.end(b[2])
 assert.equal(log.filter(x=>x.includes('提出')).length,3)
 assert.match(f.snapshot(b[3]),/3级/)
 f.begin(b[3]);f.end(b[3])
 assert.match(log.at(-1),/销毁/)
}
{
 const {f,b,passes}=setup([98,96,97,104])
 f.begin(b[0]);b[0].h=0;f.leave(b[0],true);f.end(b[0])
 assert.deepEqual(passes,[[98,96]])
 assert.equal(b[2].task,0)
 b[1].h=0;f.leave(b[1],true)
 b[2].h=0;f.leave(b[2],true)
 assert.equal(b[3].task,1)
}
{
 R=()=>.01
 const {f,b}=setup([110,108,109])
 b[2].task=9;b[1].task=5
 f.begin(b[0])
 assert.match(f.snapshot(b[0]),/6级/)
 assert.equal(b[1].task,0)
 f.event('attack');f.end(b[0])
 assert.equal(b[2].boost,1)
 assert.equal(b[2].task,0)
}
{
 R=()=>.51
 const {f,b}=setup([100,93])
 f.begin(b[0]);repeat(9,()=>f.event('death'));f.end(b[0])
 assert.equal(b[0].projects[0].done,9)
 const next=factory(m,()=>b,buff,()=>{},()=>{},()=>{})
 next.event('death')
 assert.equal(b[0].projects.length,0)
 assert.equal(b[1].a,12)
 assert(robotReady(b[0]))
}
{
 start(9)
 const u=unit(93),v=unit(95)
 u.z=2;u.task=4;u.shield=true
 m.b=[u,unit(110),unit(105)];arrange(m.b);m.b[1].task=1
 assert.equal(promotionCount(m,u),2)
 assert(promoteRobot(m,u,v,['技能','关键词']))
 assert.equal(m.b[0].z,1)
 assert(v.design&&v.shield&&v.revise&&v.a===3&&v.h===6)
 assert.equal(skillRank(v,93),2)
 assert.equal(m.reserve.length,1)
 assert.equal(m.reserve[0].task,Math.ceil(robotGoal(m.reserve[0])/2))
 assert.equal(m.g,3)
 v.task=4
 give(m,Object.assign(unit(95),{task:2}));give(m,unit(95))
 const gold=m.reserve.find(x=>x.id===95&&x.z===2)
 assert(gold.design&&gold.shield&&gold.revise&&robotReady(gold))
 assert.equal(skillRank(gold,93),2)
 assert.equal(skillRank(gold,95),2)
}
{
 start(9);m.b=[unit(101),unit(97),unit(106),unit(74)];newTurn(m)
 assert.deepEqual(m.b.slice(0,3).map(x=>x.task),[0,0,0])
 m.b=[unit(93)];assert.deepEqual(offers(m,6).slice(0,2).sort(),[611,612])
 m.b[0].task=4;m.b[0].a=50
 assert(promoteRobot(m,m.b[0],unit(96),['身材']))
 assert.equal(m.b[0].a,53)
 assert(!m.b[0].design&&!has(m.b[0],93))
}
{
 start(9);autoSim=false
 m.b=[unit(94),unit(96)];m.b[0].wind=true
 foe.b=[Object.assign(unit(1),{h:4,a:0})]
 const battle=duel(m,foe)
 assert.equal(m.b[0].task,1)
 assert.equal(m.b[1].task,1)
 assert.equal(battle.frames.flatMap(x=>x.notes||[]).filter(x=>x.includes('协作传递')).length,1)
 autoSim=true
}
{
 const {f,b}=setup([94,97,98,100,105,107])
 b[1].h=0
 b[5].task=7
 f.begin(b[0]);f.end(b[0])
 assert.deepEqual(b.map(v=>v.task),[1,1,1,0,1,0])
 assert.equal(b[5].a,11)
 assert.deepEqual(b.map(robotGoal),[4,6,8,1,10,8])
}
{
 start(9);autoSim=false;R=()=>.51
 m.b=[94,93,50,11].map(unit);arrange(m.b);m.trades=6
 foe.b=[Object.assign(unit(1),{h:1000,a:0})]
 closeShop(m)
 const result=duel(m,foe),first=result.frames[0]
 assert.match(result.endEffects[0],/地火巨像.*永久 \+4\/\+4/)
 assert.equal(first.jobs[0].task,1)
 assert.equal(first[0][0].task,1)
 assert.deepEqual(first.kings[0].gains,[[0,4],[1,4],[2,4],[3,4]])
 assert(first.notes.some(x=>x.includes('兑现 ·')))
 assert(result.jobs[0].task>first.jobs[0].task)
 autoSim=true
}
console.log('Robot plans, transfer, projects, inheritance and task checks passed')
