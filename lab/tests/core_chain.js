// Stress test only: prefer Messenger and Splitter, sell each play immediately.
let seed=47
R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
value=(p,u)=>u.id===7?100:u.id===3?90:0
let total=0,cap=0,max=0
for(let i=0;i<500;i++){
 start(9);round=8;m.g=0;m.l=5;m.rewards=[601];m.b=[{...unit(15),z:2,slot:0}]
 core(m,1,1);give(m,unit(3))
 let n=0
 while(n<60&&m.reserve.some(v=>!v.core)){
  const j=m.reserve.findIndex(v=>!v.core)
  assert(deploy(m,j,1));sell(m,1);n++
 }
 total+=n;cap+=n===60;max=Math.max(max,n)
}
console.log({avg:total/500,cap,max})
