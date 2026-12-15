// node tests/run.cjs season — matched starting seeds across builds.
for(const blank of [false,true]){
 const pools=new Map(),omitted=[]
 for(let i=0;i<10;i++)for(let j=i+1;j<10;j++)omitted.push([i,j])
 let rounds=0,rests=0
 const count=blank?120:360
 for(let g=0;g<count;g++){
  let seed=280109+g*10007+(blank?10000000:0)
  R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const ids=blank?Array(8).fill(9):sample(heroes.map((_,i)=>i).filter(i=>!omitted[g%45].includes(i)),8)
  players=ids.map((id,i)=>{
   const p={i,n:heroes[id],h:startingHealth,l:1,c:5,b:[]}
   initHero(p,id)
   if(blank)p.focus=(i+g)%4
   return p
  })
  round=0;old=null;freeze=busy=false
  let live=players.slice()
  while(live.length>1){
   assert(round<60);m=live[0];prep()
   for(const p of live){
    bot(p);if(p.bank)rests++;closeShop(p)
    assert(p.b.length<=7&&p.reserve.length<=10&&p.g>=0&&Number.isFinite(p.h))
   }
   duel(m,foe,ghostMatch)
   for(const pair of pairs)duel(...pair)
   let place=live.length
   for(const p of live.filter(p=>p.h<=0).sort((x,y)=>x.h-y.h))p.place=place--
   live=live.filter(p=>p.h>0)
  }
  rounds+=round
  for(const p of players){
   const key=blank?tribes[p.focus]:p.n
   if(!pools.has(key))pools.set(key,[])
   pools.get(key).push(p.place||1)
  }
 }
 console.log(count,'桌 · 平均回合',rounds/count,'休整',rests)
 for(const [key,r] of pools)console.log(key,r.length,r.reduce((a,b)=>a+b)/r.length,r.filter(x=>x<=4).length,r.filter(x=>x===1).length)
}
