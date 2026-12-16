// Count adjacent triggers before combat. This measures positioning, not win causation.
const windows=[0,0,0,0],seen=new Set()
let bestBoth=0
function survey(p){
 const b=p.b
 for(const v of b.filter(w=>has(w,52))){
  seen.add(v)
  const cry=w=>w&&hasCry(w)
  const death=w=>w&&w.skills.some(id=>deathIds.has(id))
  const rest=b.filter(w=>w!==v)
  windows[Number(!!cry(adjacent(b,v,-1)))+2*Number(!!death(adjacent(b,v,1)))]++
  if(rest.some(w=>cry(w)&&rest.some(x=>x!==w&&death(x))))bestBoth++
 }
}
// Run the same deterministic lobby suite with or without the positioning rule.
if(process.argv.includes('--baseline'))placeChimera=()=>{}
const settleShop=closeShop
closeShop=p=>{settleShop(p);survey(p)}
eval(fs.readFileSync(__dirname+'/tribes.js','utf8'))
console.log({unique:seen.size,windows,bestBoth})
