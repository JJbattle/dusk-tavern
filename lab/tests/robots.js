R=()=>.1
function fightBots(ids,enemy=[1],hand=[]){
 autoSim=true;start(9);autoSim=false
 const make=x=>typeof x==='number'?unit(x):x
 m.b=ids.map(make);m.reserve=hand.map(make);foe.b=enemy.map(make)
 return duel(m,foe)
}
const wall=()=>({...unit(1),a:1,h:90})
const notesOf=r=>[...r.intro,...r.frames.flatMap(f=>f.notes||[])]
assert.equal(regular.filter(v=>v.t===5).length,18)
for(let id=93;id<=110;id++){
 const v=unit(id)
 assert.equal(typeof v.h,'number')
 assert(defs[id].normal.includes(jobSpec(v)[3]))
 assert(defs[id].gold.includes('开工：'))
 assert.equal(robotGoal(v)>0,v.l<5)
}
{
 const r=fightBots([96],[96])
 assert.equal(r.win,-1)
 assert.equal(r.frames.length,3)
 assert.equal(m.b[0].task,0)
 assert.equal(m.b[0].a,defs[96].a+2)
 assert(r.frames[0].rest)
}
{
 const r=fightBots([94,99,107],[wall()])
 assert.equal(m.b[0].task,1)
 assert.equal(m.b[1].task,1)
 assert(r.frames[0].rest)
 assert(r.frames[0][0].every(v=>!v.idle))
 assert.equal(notesOf(r).filter(x=>x.includes(' 开工 ·')).length,3)
 assert(!('idle' in m.b[0]))
}
{
 const r=fightBots([96,1],[wall()])
 assert(r.frames[0][0][0].idle)
 assert.equal(m.b[0].task,1)
 assert(r.jobs[0].worked)
 assert.equal(r.frames[0].jobs[0].task,0)
}
{
 const r=fightBots([98,94],[wall()])
 assert(notesOf(r).some(x=>x.includes('开战回手')))
 assert.equal(m.b[0].task,1)
 assert.equal(m.b.length,2)
 assert(!m.reserve.length)
}
{
 const r=fightBots([108,101,93],[wall()])
 assert(foe.b[0].h===90)
 assert(m.b[1].task===1)
 assert(notesOf(r).some(x=>x.includes('冻结')))
}
{
 const r=fightBots([110,94,98,107],[wall()])
 assert(!r.frames.some(f=>f.rest))
 assert.equal(m.b[1].task,1)
 assert.equal(m.b[2].task,1)
 assert.equal(notesOf(r).filter(x=>x.includes(' 开工 ·')).length,4)
 assert(!notesOf(r).some(x=>x.includes('开战回手')))
}
for(const z of [1,2]){
 const r=fightBots([{...unit(110),z,wind:true}],[wall()])
 const turns=r.frames.filter(f=>f.turn===0&&!f[0][0].reason).length
 assert(turns>1)
 assert.equal(m.b[0].a,defs[110].a+turns*5*z)
}
{
 const r=fightBots([{...unit(110),h:1},{...unit(94),h:100}],[{...wall(),a:10}])
 assert.equal(m.b[1].task,1)
 assert(notesOf(r).filter(x=>x.includes('小铁皮 暮星加班')).length>=2)
}
{
 const r=fightBots([110,{...unit(61),h:1}],[{...wall(),guard:true}],[96])
 assert.equal(m.reserve[0].task,1)
}
{
 const r=fightBots([{...unit(94),h:1,reborn:true}],[wall()])
 assert.equal(m.b[0].task,1)
 assert.equal(notesOf(r).filter(x=>x.includes(' 开工 ·')).length,1)
}
{
 autoSim=true;start(9)
 const u=unit(93);u.z=2;u.task=robotGoal(u);u.shield=true
 m.b=[u,unit(110)];arrange(m.b)
 assert(!promoteRobot(m,u,unit(96),['身材','技能']))
 const v=unit(96)
 assert(promoteRobot(m,u,v,['技能']))
 assert.equal(v.z,1)
 assert.equal(v.task,0)
 assert(!v.shield)
 assert.equal(skillRank(v,93),2)
 assert.equal(jobSpec(v)[0],'attack')
 assert.equal(textFor(v).split('摸鱼至').length,2)
 v.task=1
 give(m,Object.assign(unit(96),{task:robotGoal(v)-1}));give(m,unit(96))
 const gold=m.reserve.find(w=>w.id===96&&w.z===2)
 assert(robotReady(gold)&&skillRank(gold,93)===2)
}
console.log('18 robot cards, work chains, hand return, stalemate, captain, promotion and triples passed')
