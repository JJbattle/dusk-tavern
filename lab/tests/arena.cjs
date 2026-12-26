// node tests/arena.cjs baseline|rates|sun|rules|mixed|new 120 [seed]
const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process')
const mode=process.argv[2]||'mixed',N=+(process.argv[3]||120),seed0=+(process.argv[4]||7301)
assert(['baseline','rates','sun','rules','mixed','new'].includes(mode))
const legacy=file=>execFileSync('git',['show','bd3b0cd:lab/src/'+file+'.js'],{cwd:__dirname,encoding:'utf8'})
const oldAI=legacy('match').split('function start(hero')[0]
function patch(source,from,to){
 assert(source.includes(from),'Outdated arena variant: '+from)
 return source.replace(from,to)
}
const src=['data','cards','rewards','recruit','neutral','robots','combat','match'].map(f=>{
 if(mode==='baseline')return legacy(f)
 let s=fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')
 if(f==='recruit'&&mode==='rates')s=patch(s,'v.sun=Math.max(...trio.map(c=>c.sun||0))','')
 if(f==='recruit'&&mode==='sun')s=patch(s,'Math.ceil(x*(z===2?3:2)/5)','Math.ceil(x/2)*z')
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
