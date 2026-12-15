const fs=require('fs'),assert=require('node:assert/strict')
// Run from lab, e.g. node tests/skill_compare.cjs fee > fee.jsonl
// Compare on the same 180 starting seeds as the hero trial.
const mode=process.argv[2]||'all'
assert(['base','fee','linear','all'].includes(mode))
const git=require('node:child_process').execFileSync
const read=k=>mode==='all'?fs.readFileSync('src/'+k+'.js','utf8'):
 git('git',['show','3ee77c5:lab/src/'+k+'.js'],{encoding:'utf8'})
let js=['data','cards','rewards','recruit','neutral','combat','match'].map(k=>read(k)).join('\n;\n')
if(mode==='fee')js=js.replace('if(p.hero===4)p.mark=difficulty===1?p.focus:p.scouted??p.focus','if(p.hero===4){p.mark=null;if(p.g>=4&&p.scouted!=null&&!handFull(p)){spend(p,1);p.mark=difficulty===1?p.focus:p.scouted}}')
if(mode==='linear')js=js.replace('return k*(k+1)/2','return k')
js=js.replace('loot[1-s]++;','a.gained++;loot[1-s]++;')
let game=fs.readFileSync('tests/season.js','utf8').replace('[false,true]','[false]').replace('120:360','120:180').replace('initHero(p,id)','initHero(p,id);p.gained=0;p.snap={};p.times=0;p.banked=0').replace('bot(p);',`
 bot(p);if(p.hero===8&&p.bank||p.hero===7&&p.used||p.hero===4&&p.mark!=null)p.times++
 p.banked+=p.bank
 if([6,9,12,15].includes(round))p.snap[round]=[...p.steps]
`).replace('pools.get(key).push(p.place||1)','console.log(JSON.stringify({g,key,rank:p.place||1,s:p.steps,t:p.times,b:p.banked,c:p.gained,snap:p.snap,focus:p.focus}))')
game=game.slice(0,game.indexOf(" console.log(count"))+'}'
eval(js+'\nautoSim=true;\n'+game)
