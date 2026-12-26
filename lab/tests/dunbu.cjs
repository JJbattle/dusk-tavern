// node tests/dunbu.cjs [tables per variant=120] [fixture repetitions=60]
// Instrument only this Node process. Never import this file in the game.
const fs=require('node:fs'),assert=require('node:assert/strict')
const tables=Number(process.argv[2]??120),reps=Number(process.argv[3]??60)
let code=['data','cards','rewards','recruit','neutral','robots','combat','match'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n;\n')
function patch(a,b){assert.equal(code.split(a).length,2,a);code=code.replace(a,()=>b)}
patch("cooperate,log,flash){","cooperate,log,flash,help){")
patch('msg=>note(s,msg),flash):null','msg=>note(s,msg),flash,(w,list)=>help(s,w,list)):null')
// Only explicit card skills. Never intercept grow/buff globally: that would
// count the king, birds and relic rewards again. Hound already cooperates.
patch('   const z=skillRank(w,id)\n   log',`   const z=skillRank(w,id)
   const beneficiaries=id===93?[adjacent(live(),w,1)]:[95,98].includes(id)?[source]:
    [99,105].includes(id)?[friend]:[101,106,108].includes(id)?live():[103,107].includes(id)?bots():[]
   log`)
patch("   }\n  }\n  event('work',w)","   }\n   help(w,beneficiaries)\n  }\n  event('work',w)")
patch('for(const ally of live(s))grow(ally,3)','for(const ally of live(s))grow(ally,3);help(s,u,live(s))')
patch('for(const w of linkedTargets(teams[s],[cat,u]))grow(w,n)','const allies=linkedTargets(teams[s],[cat,u]);for(const w of allies)grow(w,n);help(s,cat,allies)')
patch('fishEnter(seats[s],u,b,hand,grow,flash,msg=>note(s,msg))',`fishEnter(seats[s],u,b,hand,grow,flash,msg=>note(s,msg))
   for(const w of b)if(w!==u){
    if(has(w,58))help(s,w,linkedParts(b,u))
    if(has(w,68))help(s,w,b.filter(x=>nativeType(x,3)))
   }`)
// Only count changed recipients of keyword grants.
for(const id of [26,44]){
 const line=code.split('\n').find(x=>x.startsWith('   if(has(u,'+id+'))for(let v of')&&x.includes('reborn=true'))
 assert(line)
 patch(line,`   if(has(u,${id})){
    const before=new Set(b.filter(v=>v.reborn))
    ${line}
    help(s,u,b.filter(v=>v.reborn&&!before.has(v)))
   }`)
}
patch('const attackGain=deathAura(survivors,grow)',`const attackGain=deathAura(survivors,grow)
   for(const w of survivors.filter(v=>has(v,30)))help(s,w,survivors.filter(undead))`)
patch('if(kind===56)shareBuff(teams[s],v,2*u.z,2*u.z,grow)',`if(kind===56){
   shareBuff(teams[s],v,2*u.z,2*u.z,grow)
   help(s,u,linkedParts(teams[s],v))
  }`)
patch(' function cooperate(s,u,v){',`
 function help(s,u,list){
  if(variant==='base')return
  const others=[...new Set(list.filter(x=>x&&x!==u&&alive(s,x)))]
  if(!others.length||variant==='single'&&list.length!==1)return
  if(variant==='cast')cooperate(s,u,others[0],others)
  else for(const v of others)cooperate(s,u,v)
 }
 function cooperate(s,u,v,participants=[v]){
  const meter=seats[s].probe
  if(meter)assert(++meter.events<5000,'runaway chain')`)
patch('const partners=linkedTargets(teams[s],[u,v])','const partners=linkedTargets(teams[s],[u,...participants])')
patch('for(const actor of [u,v])','for(const actor of [u,...participants])')
patch('const n=4*king.z',`const n=4*king.z
   if(meter){meter.triggers++;for(const x of live(s))meter.gain+=n*(shares.get(x)||1)}`)
for(const variant of ['base','cast','target','single'])eval(code+'\n;('+run.toString()+')()')
function run(){
 autoSim=true;difficulty=2
 function seed(n){R=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
 const fresh=()=>({events:0,triggers:0,gain:0})
 const fixtures={
  control:[38,1,1,1,1,50,1],
  direct:[93,95,99,105,101,50,110],
  bots:[108,103,107,101,106,50,110],
  gold:[108,103,107,101,106,-50,110],
  pair:[108,103,107,101,-50,-50,110],
  stitch:[27,108,103,107,106,-50,110],
  seven:[-27,108,103,107,-50,-50,110]
 }
 function report(key,rows){
  const avg=k=>+(rows.reduce((n,r)=>n+r[k],0)/rows.length).toFixed(2)
  const gains=rows.map(r=>r.gain).sort((a,b)=>a-b)
  console.log(variant,key,JSON.stringify({n:rows.length,events:avg('events'),triggers:avg('triggers'),gain:avg('gain'),p90:gains[Math.floor(rows.length*.9)],max:gains.at(-1),...(key==='king-seat-rounds'?{}:{win:avg('win')})}))
 }
 for(const [key,ids] of Object.entries(fixtures)){
  const rows=[]
  for(let i=0;i<reps;i++){
   seed(7301+10007*i);start(9)
   m.b=ids.map(id=>{
    const u=unit(Math.abs(id))
    if(id<0){u.z=2;u.a*=2;u.h*=2}
    if(id===110){u.happy=true;inheritTypes(u,[2])}
    if(id===108)u.task=3
    u.a+=25;u.h+=25;return u
   })
   foe.b=Array.from({length:7},()=>({...unit(1),a:80,h:180}))
   m.probe=fresh()
   const r=duel(m,foe)
   rows.push({...m.probe,win:+(r.win===0)})
  }
  report(key,rows)
 }
 const samples=[]
 for(let i=0;i<tables;i++){
  seed(7301+10007*i);start(9,sample(tribeIds,5))
  let live=players.slice()
  while(live.length>1){
   assert(round<60)
   for(const p of live){
    bot(p);closeShop(p)
    p.probe=p.b.some(v=>has(v,50))?fresh():null
   }
   duel(m,foe,ghostMatch);for(const pair of pairs)duel(...pair)
   for(const p of live)if(p.probe)samples.push({...p.probe})
   live=live.filter(p=>p.h>0)
   if(live.length>1){m=live[0];prep()}
  }
 }
 if(samples.length)report('king-seat-rounds',samples)
}
