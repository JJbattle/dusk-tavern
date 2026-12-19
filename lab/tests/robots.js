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
 const r=fightBots([{...unit(110),happy:true},94,98,107],[wall()])
 assert(!r.frames.some(f=>f.rest))
 assert.equal(m.b[1].task,1)
 assert.equal(m.b[2].task,1)
 assert.equal(notesOf(r).filter(x=>x.includes(' 开工 ·')).length,4)
 assert(!notesOf(r).some(x=>x.includes('开战回手')))
}
for(const z of [1,2]){
 const r=fightBots([{...unit(110),happy:true,z,wind:true}],[wall()])
 const turns=r.frames.filter(f=>f.turn===0&&!f[0][0].reason).length
 assert(turns>1)
 assert.equal(m.b[0].a,defs[110].a+turns*5*z)
}
{
 const r=fightBots([{...unit(110),happy:true,h:1},{...unit(94),h:100}],[{...wall(),a:10}])
 assert.equal(m.b[1].task,1)
 assert(notesOf(r).filter(x=>x.includes('小铁皮 暮星加班')).length>=2)
}
{
 const r=fightBots([{...unit(110),happy:true},{...unit(61),h:1}],[{...wall(),guard:true}],[96])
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


for(const [id,t] of [[96,2],[97,1],[98,3],[101,2],[102,0],[106,1],[108,0]]){
 assert(nativeType(defs[id],t)&&machine(unit(id)))
 assert.deepEqual(permanentTypes(unit(id)),[t,5])
}
{
 const r=fightBots([{...unit(110),happy:true},102],[wall()])
 const forge=m.b[1],a=forge.a,c=m.reserve.find(v=>v.core)
 assert(c&&attachCore(m,c,forge))
 assert.equal(forge.a,a+c.a)
 const events=r.frames.flatMap(f=>f.signals||[]).filter(x=>x.u===forge&&x.label.growth)
 assert(events.length>1)
 assert.equal(events.filter(x=>x.label.keyword).length,1)
 assert(!forge.tough&&!forge.wind&&!forge.shield&&!forge.cleave)
}
for(const z of [1,2]){
 autoSim=true;start(9)
 const old=unit(94),v=unit(96),coach=unit(105)
 coach.z=z;old.shield=true;old.task=2
 m.b=[old,coach,unit(105)];arrange(m.b)
 assert.equal(promotionCount(m),z+1)
 assert(promoteRobot(m,old,v,z===1?['身材','技能']:inheritance))
 assert.equal(!!v.shield,z===2)
 assert(has(v,94)&&v.a===old.a+defs[96].a)
}

{
 autoSim=true;start(9)
 const coach=unit(105),v=unit(107)
 coach.task=4;coach.z=2;m.b=[coach]
 assert(promoteRobot(m,coach,v,inheritance))
 assert.equal(promotionCount(m),3)
 assert(textFor(v).includes('全部三类'))
}
console.log('18 robot cards, work chains, hand return, stalemate, captain, promotion and triples passed')
for(const zone of ['shop','reserve','b']){
 autoSim=true;start(9)
 const star=unit(110),king=unit(50)
 m.b=[star];m.shop=[];m.reserve=[];m.g=0
 assert(!embrace(m,star))
 m[zone].push(king)
 assert(embrace(m,star)&&!embrace(m,star))
 assert(m[zone].includes(king)&&nativeType(star,2)&&machine(star)&&!m.g)
 assert(textFor(star).includes('永久满足'))
}
{
 const r=fightBots([94,110],[wall()])
 assert(!r.frames.some(f=>f.command?.[0]))
}
{
 const r=fightBots([94,99,110,97,50],[wall()])
 assert.equal(notesOf(r).filter(x=>x.includes('协作唤醒')).length,1)
 assert.equal(r.frames.flatMap(f=>f.kings||[]).length,1)
 assert(r.frames[0].command[0]===1)
}
{
 const star={...unit(110),happy:true,task:2}
 const r=fightBots([star,{...unit(107),task:2},{...unit(109),task:1}],[{...wall(),h:400}])
 assert(m.b.every(mastered))
 assert(m.b[2].wind&&m.b[2].tough)
 assert(r.frames[0].command[0]===2)
 assert.equal(star.a,3+6+10*r.frames.filter(f=>f.turn===0&&f[0][0].role==='strike'&&!f[0][0].reason).length)
 assert(notesOf(r).some(x=>x.includes('攻击前永久')))
 assert(r.frames[0].signals.some(x=>x.label.keyword?.includes('、')))
 const again=fightBots(m.b,[wall()])
 assert(!notesOf(again).some(x=>x.includes('精通达成')))
}
{
 const tower={...unit(108),task:3}
 fightBots([tower],[wall(),wall()])
 assert.equal(tower.a,defs[108].a+2+6)
}
{
 const v=unit(110)
 mergeRobots(v,[{...unit(110),task:2,happy:true},{...unit(110),task:2}])
 assert(v.task===3&&v.happy&&nativeType(v,2))
}
{
 const star={...unit(110),happy:true,z:2}
 for(const n of [1,2,3,3]){
  const r=fightBots([star],[wall()])
  assert.equal(star.task,n)
  assert.equal(r.frames[0].command[0],n===3?4:2)
 }
 const tower={...unit(108),task:3}
 fightBots([tower],[wall()])
 assert.equal(tower.a,defs[108].a+2+3)
}
{
 autoSim=true;start(9)
 const u=unit(94),coach=unit(105)
 m.b=[u]
 assert.deepEqual(promotionPlans(m,u).map(x=>x.keep),[['身材'],['技能'],['技能']])
 u.shield=true
 const plans=promotionPlans(m,u)
 assert.equal(new Set(plans.map(x=>x.v.id)).size,3)
 assert.deepEqual(plans.map(x=>x.keep),[['身材'],['关键词'],['技能']])
 m.b.push(coach)
 assert.deepEqual(promotionPlans(m,u).map(x=>x.keep),[['身材','关键词'],['关键词','技能'],['技能','身材']])
 coach.z=2
 assert(promotionPlans(m,u).every(x=>new Set(x.keep).size===3))
}
