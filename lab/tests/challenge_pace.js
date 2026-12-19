// Use all five tribes. Measure all original seats, including early eliminations.
// node tests/run.cjs challenge_pace 80 --compare uses the last shipped bot.
const baselineBot=process.argv.includes('--compare')?eval('(()=>{'+
 require('node:child_process').execFileSync('git',['show','e92aa05:lab/src/match.js'],{cwd:__dirname,encoding:'utf8'})+
 '\nreturn bot})()'):null
let seed=36427
R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
difficulty=2
const anchors=buildAround
const tally=Array.from({length:2},()=>({seats:0,four6:0,five9:0,cores9:0,alive9:0,score9:0,wins:0}))
const games=+(process.argv[3]||32)
for(let game=0;game<games;game++){
 start(game%9)
 let live=players.slice()
 const group=p=>(p.i+game)%2
 for(const p of live)tally[group(p)].seats++
 while(live.length>1){
  assert(round<50)
  for(const p of live){
   const stats=tally[group(p)]
   if(!group(p)&&typeof baselineBot==='function')baselineBot(p)
   else bot(p)
   closeShop(p)
   assert(p.g>=0&&p.reserve.length<=10&&p.b.length<=7)
   if(round===6&&p.l>=4)stats.four6++
   if(round===9){
    stats.alive9++
    if(p.l===5)stats.five9++
    if(anchors[p.focus]?.some(id=>p.b.some(v=>has(v,id))))stats.cores9++
    stats.score9+=p.b.reduce((s,v)=>s+v.a+v.h,0)
   }
  }
  duel(m,foe,ghostMatch)
  for(const pair of pairs)duel(...pair)
  live=live.filter(p=>p.h>0)
  if(live.length>1){m=live[0];prep()}
 }
 if(live.length)tally[group(live[0])].wins++
}
console.table(tally)
