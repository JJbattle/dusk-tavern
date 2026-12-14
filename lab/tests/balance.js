let seed=22781
R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const report=[]
const quick=process.argv.includes("--quick")
for(let pure of quick?[false]:[true,false]){
 let totals=Array.from({length:4},()=>Array.from({length:4},()=>({w:0,l:0,d:0,stats:[],hand:[],share:[]})))
 for(let game=0;game<(quick?6:9);game++){
  start(9)
  players.forEach((p,i)=>{p.focus=i%4;p.pure=pure;p.h=1000})
  round=0
  for(let t=1;t<=12;t++){
   prep()
   for(let p of players){
    bot(p);closeShop(p)
    assert.ok(p.b.length<=7&&p.reserve.length<=10&&p.g>=0)
    let stat=totals[p.focus][Math.floor((t-1)/3)]
    if(t%3===0){
     stat.stats.push(p.b.reduce((n,u)=>n+u.a+u.h,0))
     stat.hand.push(p.reserve.length)
     stat.share.push(p.b.filter(u=>u.t===p.focus).length/(p.b.length||1))
    }
   }
   for(let i=0;i<4;i++){
    let a=players[i],b=players[4+(i+1+(t+game)%3)%4]
    let {win}=duel(a,b)
    for(let [side,p] of [a,b].entries())totals[p.focus][Math.floor((t-1)/3)][win===-1?'d':win===side?'w':'l']++
   }
  }
 }
 totals.forEach((st,i)=>st.forEach(({w,l,d,stats,hand,share},k)=>{
  const avg=a=>a.reduce((n,v)=>n+v,0)/a.length
  report.push([pure?'专属':'混合',tribes[i],(k+1)*3,w,l,d,Math.round(100*(w+.5*d)/(w+l+d)),Math.round(avg(stats)),avg(hand).toFixed(1),Math.round(avg(share)*100)].join(' | '))
 }))
}
console.log(report.join('\n'))
