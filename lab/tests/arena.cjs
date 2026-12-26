// node tests/arena.cjs baseline|rates|sun|rules|mixed|new 120 [seed]
// Robot probe: node tests/arena.cjs new 480 7301 observe|permanent|double|early
const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process')
const mode=process.argv[2]||'mixed',N=+(process.argv[3]||120),seed0=+(process.argv[4]||7301)
assert(['baseline','rates','sun','rules','mixed','new'].includes(mode))
const legacy=file=>execFileSync('git',['show','bd3b0cd:lab/src/'+file+'.js'],{cwd:__dirname,encoding:'utf8'})
const oldAI=legacy('match').split('function start(hero')[0]
function patch(source,from,to){
 assert(source.includes(from),'Outdated arena variant: '+from)
 return source.replace(from,to)
}
// Optional T9+ robot probe. Only the evaluated simulator is instrumented.
const probe=process.argv[5]
if(probe)assert(mode==='new'&&['observe','permanent','double','early'].includes(probe))
const src=['data','cards','rewards','recruit','neutral','robots','combat','match'].map(f=>{
 if(mode==='baseline')return legacy(f)
 let s=fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')
 if(f==='recruit'&&mode==='rates')s=patch(s,'v.sun=Math.max(...trio.map(c=>c.sun||0))','')
 if(f==='recruit'&&mode==='sun')s=patch(s,'Math.ceil(x*(z===2?3:2)/5)','Math.ceil(x/2)*z')
 if(probe&&f==='robots'){
  // Replay pre-release probes without stacking the shipped reward.
  s=patch(s,'if(machine(w)&&!w.restBonus&&!forced','if(false&&!w.restBonus&&!forced')
  const retention='machine(w)&&(memory===2||memory===1&&!w.restBonus)'
  s=patch(s,'const saved='+retention,`
   const audit=p.robotAudit
   const saved=audit&&probe==='permanent'||${retention}
   if(audit){audit.ticks++;audit.raw+=n;if(saved)audit.saved+=n}`)
  s=patch(s,'const n=(w.l*',`const n=(p.robotAudit&&probe==='double'?2:1)*(w.l*`)
  s=patch(s,'w.idle=false',`
   if(p.robotAudit){
    p.robotAudit.wake++
    if(!w.restBonus&&!forced&&!aura&&w.id!==110){
     p.robotAudit.early++
     if(probe==='early')grow(w,w.l)
    }
   }
   w.idle=false`)
  s=patch(s,'\n applyInheritance(u,v,keep)','\n if(p.robotAudit){p.robotAudit.up++;if(!keep.includes("身材"))p.robotAudit.loss+=u.a+u.h}\n applyInheritance(u,v,keep)')
 }
 return s
}).join('\n;\n')
eval(src+'\n;const oldBot=(()=>{'+oldAI+'\nreturn bot})();('+run.toString()+')()')
function run(){
 autoSim=true
 if(N===0){
  R=()=>.25
  start(8);autoSim=false
  m.market=21;m.heat=4;m.sun=56;m.l=5;m.g=0
  m.b=[{...unit(15),z:2},{...unit(102),a:538,h:544,sun:56}]
  sell(m,1)
  const size=v=>[v.a,v.h]
  const crystal=size(m.reserve[0])
  core(m,8,8);core(m,8,8)
  pending=m.coreOffers[0]
  const offer=size(pending[0])
  takeDiscovery(0)
  console.log(mode,{crystal,offer,held:size(m.reserve[0])})
  return
 }
 const stats=[]
 for(let g=0;g<N;g++){
  let seed=seed0+(mode==="mixed"?Math.floor(g/2):g)*10007
  R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  difficulty=g%8>=6?0:2
  const pool=modePool(difficulty,sample(tribeIds,5))
  start(pick(heroes.slice(0,9).map((_,i)=>i).filter(i=>i!==6||pool.includes(0))),pool)
  const rows=players.map(p=>({g,d:difficulty,new:mode==='new'||mode==='mixed'&&(g+p.i)%2===1,hero:p.hero,seat:p.i,core:0,t5:0,roll:0,unused:0}))
  let live=players.slice()
  while(live.length>1){
   assert(round<=60)
   for(const p of live){
    const r=rows[p.i]
    ;(r.new?bot:oldBot)(p)
    closeShop(p)
    assert(p.b.length<=7&&p.reserve.length<=10&&p.g>=0&&Number.isFinite(p.h))
    if(p.l===5&&!r.t5)r.t5=round
    const engines=p.b.filter(u=>buildAround[p.focus]?.includes(u.id))
    if(engines.length&&!r.core)r.core=round
    r.roll+=p.rolls;r.unused+=p.g
    r.t=p.focus;r.round=round
    if(round===9){r.t9=p.focus;r.online=!!engines.length;r.level=p.l}
    if(probe&&round===9){
     r.size=p.b.reduce((s,u)=>s+u.a+u.h,0)
     if(p.focus===5){
      r.machines=p.b.filter(machine).length
      r.memory=p.b.some(v=>skillRank(v,99))
      r.star=p.b.some(v=>v.id===110)
      r.audit=p.robotAudit={ticks:0,raw:0,saved:0,wake:0,early:0,up:0,loss:0}
     }
    }
    if(round===12){r.t12=p.focus;r.power=p.b.reduce((s,u)=>s+u.a+u.h,0)}
   }
   duel(m,foe,ghostMatch)
   for(const pair of pairs)duel(...pair)
   let place=live.length
   for(const p of live.filter(p=>p.h<=0).sort((a,b)=>a.h-b.h||a.i-b.i))rows[p.i].place=place--
   live=live.filter(p=>p.h>0)
   if(live.length>1){m=live[0];prep()}
  }
  for(const r of rows)r.place??=1
  stats.push(...rows)
 }
 console.log(JSON.stringify(stats))
}
