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
 assert.equal(m.b[0].a,defs[96].a)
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
 assert.equal(m.b[0].a,defs[110].a)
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
 assert.equal(star.a,3+6)
 assert(notesOf(r).some(x=>x.includes('攻击前永久')))
 assert(r.frames[0].signals.some(x=>x.label.keyword?.includes('、')))
 const again=fightBots(m.b,[wall()])
 assert(!notesOf(again).some(x=>x.includes('精通达成')))
}
{
 const tower={...unit(108),task:3}
 fightBots([tower],[wall(),wall()])
 assert.equal(tower.a,defs[108].a+2+6+5)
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
 assert.equal(tower.a,defs[108].a+2+3+5)
}
{
 autoSim=true;start(9)
 const u=unit(94),coach=unit(105)
 m.b=[u]
 const pool=promotionPool(m,u)
 assert.equal(pool.length,6)
 assert(!pool.some(plan=>plan.keep.includes('关键词')))
 const all=promotionPlans(m,u)
 assert.equal(new Set(all.map(x=>x.v.id+':'+x.keep[0])).size,3)
 assert(new Set(all.map(x=>x.v.id)).size<3)
 u.shield=true
 function checkOdds(source,hit,total){
  const list=promotionPool(m,source)
  const target=list[0].v.id
  let count=0,found=0
  for(let a=0;a<list.length;a++)for(let b=a+1;b<list.length;b++)for(let c=b+1;c<list.length;c++){
   count++
   if([a,b,c].some(i=>list[i].v.id===target))found++
  }
  assert.deepEqual([found,count],[hit,total])
 }
 checkOdds(u,64,84)
 checkOdds({...unit(104),shield:true},136,220)
 const same=promotionPool(m,{...unit(96),guard:true})
 assert(!same.some(x=>x.v.id===100&&x.keep.includes('关键词')))
 assert.equal(same.length,11)
 m.b.push(coach)
 const plans=promotionPlans(m,u)
 assert(plans.every(x=>x.extras.length===2&&x.keep.length===1))
 assert(plans.flatMap(extraPlans).every(x=>new Set(x.keep).size===2))
 u.shield=false
 assert(promotionPlans(m,u).every(x=>x.extras.length===1&&!x.extras.includes('关键词')))
 coach.z=2
 const golden=promotionPlans(m,u)
 assert(golden.every(x=>new Set(x.keep).size===3&&!x.extras.length))
 assert.equal(new Set(golden.map(x=>x.v.id)).size,3)
}
console.log('promotion pools and coach choices passed')

// The body carries permanent tribes across chassis changes, without copying skills.
for(const keep of ['身材','技能']){
 autoSim=true;start(9)
 const old=unit(98),forge=unit(102),fry=unit(55)
 old.task=robotGoal(old);m.b=[old];m.reserve=[fry]
 assert(promoteRobot(m,old,forge,[keep]))
 const body=keep==='身材'
 assert.deepEqual(permanentTypes(forge),body?[0,3,5]:[0,5])
 assert.equal(has(forge,98),!body)
 fishEnter(m,forge)
 assert.equal(fry.fryGrowth||0,Number(body))
 forge.task=robotGoal(forge)
 const next=unit(108)
 assert(promoteRobot(m,forge,next,['身材']))
 assert.deepEqual(permanentTypes(next),permanentTypes(forge))
}

{
 autoSim=true;start(9)
 const ready=id=>Object.assign(unit(id),{task:robotGoal(unit(id))})
 const a=ready(93),b=ready(94),c=ready(95)
 m.b=[a,b,c];m.g=2;m.spent=0
 assert(!promoteRobot(m,a,unit(96),[]))
 assert.equal(m.g,2)
 assert(promoteRobot(m,a,unit(96),['身材']))
 assert.equal(m.g,1)
 assert(promoteRobot(m,b,unit(97),['技能']))
 assert.equal(m.g,0)
 assert.equal(m.spent,2)
 assert(!promoteRobot(m,c,unit(98),['身材']))
 promoteAI(m)
 assert(m.b.includes(c)&&robotReady(c))
 m.g=1
 promoteAI(m)
 assert(!m.b.includes(c))
 assert.equal(m.g,0)
 assert.equal(m.spent,3)
}
for(const z of [1,2]){
 const star={...unit(110),happy:true,h:200}
 const memory={...unit(99),z}
 const r=fightBots([star,memory],[{...wall(),h:450}])
 const ticks=r.frames.flatMap(f=>f.signals||[]).filter(x=>x.u===star&&x.label.growth&&!x.label.resonance)
 assert(ticks.length>1)
 assert.equal(ticks.filter(x=>x.label.saved).length,z===2?ticks.length:1)
 const echoes=r.frames.flatMap(f=>f.signals||[]).filter(x=>x.u===star&&x.label.resonance)
 assert(echoes.length>1&&echoes.every(x=>x.label.growth===3&&!x.label.keyword))
 assert.equal(echoes.filter(x=>x.label.saved).length,z===2?echoes.length:1)
 assert.equal(star.a,defs[110].a+5*(z===2?ticks.length:1)+3*(z===2?echoes.length:1))
 assert.equal(memory.a,defs[99].a+3*(z===2?r.frames.flatMap(f=>f.signals||[]).filter(x=>x.u===memory&&x.label.growth).length:1))
}
for(const z of [1,2])assert(!/发动|拥抱/.test(textFor({...unit(110),z})))
// Multiple happy stars echo real gains only, with the resolved duration and multiplier.
{
 const a={...unit(110),happy:true,z:2,task:3},b={...unit(110),happy:true}
 const normal=unit(110)
 const r=fightBots([a,b,normal,94],[{...wall(),h:800}])
 const signals=r.frames.flatMap(f=>f.signals||[]).filter(x=>x.label.growth)
 const gains=signals.filter(x=>!x.label.resonance)
 assert(gains.length>=4&&gains.every(x=>x.label.growth===x.u.l*4))
 for(const star of [a,b]){
  assert.deepEqual(signals.filter(x=>x.u===star&&x.label.resonance).map(x=>x.label.growth),
   gains.filter(x=>x.u!==star).map(x=>x.label.growth))
  assert.equal(star.a,defs[110].a)
  assert(textFor(star).includes('快乐共鸣'))
 }
 assert(!signals.some(x=>x.u===normal&&x.label.resonance))
 assert(!textFor(normal).includes('快乐共鸣'))
 assert(notesOf(r).some(n=>n.includes('快乐共鸣')))
}
console.log('happy resonance passed')

// A lone hound cannot wake by counterattacking. Every skipped turn grows it.
for(const z of [0,1,2]){
 const hound=unit(96)
 const team=z?[hound,{...unit(99),z}]:[hound]
 const r=fightBots(team,[wall()])
 const rests=r.frames.filter(f=>!f.turn&&f.rest===names[96])
 assert(rests.length>=3)
 const ticks=rests.map(f=>f.signals.find(x=>x.u===hound&&x.label.growth)?.label)
 assert(ticks.every(t=>t?.growth===2))
 assert.equal(ticks.filter(t=>t.keyword).length,1)
 assert.equal(ticks.filter(t=>t.saved).length,z===2?ticks.length:z)
 const kept=2*(z===2?ticks.length:z)
 assert.deepEqual([hound.a,hound.h],[defs[96].a+kept,defs[96].h+kept])
 if(!z)assert.deepEqual(rests.slice(0,3).map(f=>f[0][0].a),[4,6,8])
}
console.log('repeated idle turns, one keyword and normal/gold memory passed')
{
 const early=unit(99)
 const r=fightBots([93,early],[wall()])
 assert.equal(early.a,defs[99].a+early.l)
 assert.equal(notesOf(r).filter(x=>x.includes('全勤奖励')).length,1)
 const forced=fightBots([{...unit(110),happy:true},unit(99)],[wall()])
 assert(!notesOf(forced).some(x=>x.includes('全勤奖励')))
}
