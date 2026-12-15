// node tests/run.cjs heroes > /tmp/heroes.json
let seed=20261214
R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
// Optional counterfactual only in this test. Only the theft trigger is capped.
const capped=process.argv.includes('--cap-one')
if(capped){
 const code=duel.toString().replace('function die(s,u,frame){','let stolen=false; function die(s,u,frame){')
   .replace('give(a,unit(u.id),true)','if(!stolen&&a.reserve.length<10){stolen=true;give(a,unit(u.id),true)}')
 assert(code.includes('stolen=true'))
 duel=eval('('+code+')')
}
const results=[]
let game=0
const play=finishPlay
finishPlay=(p,u)=>{if(u.z===2)p.gold++;play(p,u)}
for(let rep=0;rep<(capped?4:10);rep++)for(let a=0;a<10;a++)for(let b=a+1;b<10;b++){
 const ids=sample(heroes.map((_,i)=>i).filter(i=>i!==a&&i!==b),8)
 players=ids.map((id,i)=>{
  let p={n:heroes[id],i,h:startingHealth,l:1,c:5,b:[],gold:0}
  initHero(p,id);return p
 })
 game++;round=0;old=null;freeze=false
 let live=players.slice()
 while(live.length>1){
  assert(round<80)
  m=live[0];prep()
  for(const p of live){
   bot(p);closeShop(p)
   assert(p.b.length<=7&&p.reserve.length<=10&&p.g>=0)
   if(round===6){p.hp6=p.h;p.l6=p.l;p.stats6=p.b.reduce((v,u)=>v+u.a+u.h,0)}
  }
  duel(m,foe,ghostMatch)
  for(const pair of pairs)duel(...pair)
  const dead=live.filter(p=>p.h<=0).sort((x,y)=>x.h-y.h)
  let place=live.length
  for(const p of dead)p.place=place--
  live=live.filter(p=>p.h>0)
 }
 for(const p of players)results.push({game,hero:p.n,focus:tribes[p.focus],rank:p.place||1,gold:p.gold,hp6:p.hp6,l6:p.l6,stats6:p.stats6,rounds:round})
}
console.log(JSON.stringify(results))
