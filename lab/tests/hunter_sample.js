// Two balanced blocks of 45 games. Observe the opening line-up only after bot decisions.
const sampleStats={games:0,wins:0,rounds:0,paidOrFree:0,match:0,randomExpected:0,loot:0,successful:0,multi:0}
let take=0
const combatCode=duel.toString().replace('loot[1-s]++;','take++;loot[1-s]++;')
assert(combatCode.includes('take++'))
const measured=eval('('+combatCode+')')
duel=(p,q,ghost)=>{
 const hunter=p.hero===4?p:!ghost&&q.hero===4?q:null
 if(!hunter)return measured(p,q,ghost)
 const enemy=hunter===p?q:p
 sampleStats.rounds++
 if(hunter.mark!=null){
  sampleStats.paidOrFree++
  const hits=[0,1,2,3].map(t=>allies(enemy,t).length>0)
  sampleStats.match+=Number(hits[hunter.mark])
  sampleStats.randomExpected+=hits.filter(Boolean).length/4
 }
 take=0
 const result=measured(p,q,ghost)
 sampleStats.loot+=take;sampleStats.successful+=Number(take>0);sampleStats.multi+=Number(take>=2)
 return result
}
const benchmark=fs.readFileSync(__dirname+'/heroes.js','utf8')
eval(benchmark.replace('(capped?4:10)','2').replace('console.log(JSON.stringify(results))',`
const hunters=results.filter(v=>v.hero===heroes[4])
sampleStats.games=hunters.length;sampleStats.wins=hunters.filter(v=>v.rank===1).length
console.log(sampleStats)`))
