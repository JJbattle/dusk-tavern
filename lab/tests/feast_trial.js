// Same recruits, opponents and seeds. No economy simulation.
for(const mixed of [false,true])for(const power of [25,35]){
 for(const eaten of [0,2,4]){
  const result=[0,0,0]
  for(let i=1;i<=30;i++){
   let seed=i
   R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   start(9);round=11;m.l=foe.l=5
   m.b=[70,56,58,62,65,68,69].map(unit)
   m.reserve=[55,55,60,67].map(unit)
   if(mixed)m.reserve.splice(0,2,...[1,37].map(id=>({...unit(id),a:1,h:3})))
   for(const v of [...m.b,...m.reserve])buff(v,12)
   foe.b=Array.from({length:7},()=>({...unit(1),a:power,h:power}))
   if(eaten)activate(m,m.b[6],69,m.reserve.slice(0,eaten))
   result[duel(m,foe).win+1]++
  }
  console.log({mixed,power,eaten,drawWinLoss:result})
 }
}
