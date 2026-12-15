function score(u){return u.a+u.h+(u.shield?u.a*.7:0)+(u.wind?u.a*.5:0)+(u.cleave?u.a:0)}
function value(p,u){
 let same=matches(p,u,p.focus)
 return score(u)+(same?9:0)+copies(p,u).filter(x=>x!==u).length*5+
 (same&&[1,5,11,14,16,20,27,30,32,35,41,42,48,50,51,58,62,68,70].includes(u.id)?8:0)
}
function sortBy(list,f){return list.slice().sort((a,b)=>f(b)-f(a))}
const reusableCry=v=>v.skills.some(k=>k!==61&&defs[k].normal.includes('战吼：'))
const returnPriority=list=>sortBy(list,v=>(reusableCry(v)?1000:0)+(has(v,60)||has(v,67)?500:0)-score(v))
function useSkills(p){
 for(let u of p.b.slice())for(let id of u.skills)if(id in costs&&!u.used.includes(id)){
  let list=sortBy(targets(p,u,id),v=>-score(v)+(v.fragile?15:0))
  if(id===63)list=returnPriority(list.filter(reusableCry)).slice(0,1)
  if(id===90)list=sortBy(p.shop,score)
  if(![41,24,34,63,90].includes(id)&&!list[0]?.fragile&&p.b.length<5)continue
  if(list.length)activate(p,u,id,list,id===41?sortBy(p.shop,score):id===33?[list[0].a>list[0].h?'攻击':'生命']:[])
 }
 while(p.bones.length){
  let v=sortBy(p.b.filter(undead),u=>score(u)+(has(u,35)?100:0)-(u.fragile?50:0))[0]
  if(!v)break
  attach(p,0,v)
 }
}
function bot(p){
 if(p.hero===8&&round<3)return
 const smart=()=>R()>(difficulty?.5:.12)
 if(p.focus===-1)p.focus=p.hero===6?0:pick(p.shop.filter(v=>v.t<4))?.t??0
 if(p.hero===4)p.mark=p.focus
 if(p.hero===3&&p.shop.length>1)cook(p,0)
 if(p.hero===2&&p.b.length>=3&&p.g>=5)stars(p)
 if(p.hero===7){let i=p.b.findIndex(u=>u.z===1&&defs[u.id].tag==='战吼');if(i>=0)change(p,i,true)}

 if(p.l<5&&p.c<=p.g&&(p.c<=2||p.g>=p.c+2))up(p)
 const weakest=()=>sortBy(p.b,v=>-value(p,v))[0]
 function want(u){
  if(!nativeType(u,3))return false
  if(u.id===55&&p.b.some(v=>has(v,54)))return true
  if(p.b.length<2)return false
  const slots=p.b.filter(v=>[54,56,57,61,63,64,70].includes(v.id))
  if(!slots.some(v=>v.id===57||v.id===64?u.l<v.l:true))return false
  const cap=Math.min(p.b.length>=5?4:1,slots.length+Number(slots.some(v=>v.id===70))*2)
  return fish(p).filter(x=>x!==u).length<cap&&(![58,62,68,70].includes(u.id)||p.b.length===7)
 }
 function deployAI(){
  for(let u of p.reserve.slice()){
   if(!p.reserve.includes(u)||u.core||want(u))continue
   if(!canPlay(p,u)){
    let v=weakest()
    if(value(p,v)>=value(p,u))continue
    sell(p,p.b.indexOf(v))
   }
   deploy(p,p.reserve.indexOf(u))
  }
 }
 deployAI();useSkills(p)
 for(let tries=0;p.g>=3&&tries<(difficulty?4:10);tries++){
  let pool=p.shop.filter(v=>!p.pure||v.t===p.focus)
  let u=smart()?sortBy(pool,v=>value(p,v))[0]:pick(pool)
  if(!u){refresh(p);continue}
  if(p.reserve.length>=10)break
  let hold=want(u)
  if(!hold&&!canPlay(p,u)&&!(copies(p,u).length===2&&copies(p,u).some(v=>p.b.includes(v)))){
   let v=weakest()
   if(value(p,u)<=value(p,v)){refresh(p);continue}
   sell(p,p.b.indexOf(v))
  }
  if(buy(p,u)&&!hold)deploy(p,p.reserve.indexOf(u))
  if(p.hero===1&&!p.rewound&&p.g>=4&&nativeType(u,p.focus))rewind(p)
 }
 useSkills(p);deployAI()
 if(p.h<=10||handFull(p)){
  const target=sortBy(p.b.filter(v=>isElement(p,v)),v=>value(p,v))[0]
  if(target)for(const c of p.reserve.filter(v=>v.core))attachCore(p,c,target)
 }
 if(p.b.length&&p.g&&smart())cast(p,pick(p.b))
 if(smart())p.b=sortBy(p.b,u=>u.a+([20,27,38,45,47,54,61,70].includes(u.id)?100:0))
 arrange(p.b,true)
}
function start(hero){
 if(!autoSim)window.scrollTo(0,0);clearTimeout(timer);pending=[];pendingGold=null;handMode=false;hint=''
 const ids=sample(heroes.map((h,i)=>i).filter(i=>i!==hero),7)
 players='你 松露 小栗 苍耳 阿岚 白露 星砂 暮鸦'.split(' ').map((n,i)=>({n,i,h:32,l:1,c:5,b:[]}))
 m=players[0];players.forEach((p,i)=>initHero(p,hero===9?9:i===0?hero:ids[i-1]))
 round=0;freeze=busy=false;last='';old=null;prep()
}
let pairs=[]
function pairUp(){
 const live=players.filter(p=>p.h>0)
 const ghostSeat=live.length%2?pick(live):null
 const mirror=ghostSeat?pick(players.filter(p=>p.h<=0)):null
 ghostMatch=ghostSeat===m
 const pool=live.filter(p=>p!==m&&p!==ghostSeat)
 foe=ghostMatch?mirror:pick(pool.filter(p=>p!==old))||pool[0]
 old=foe;pairs=[]
 if(ghostSeat&&!ghostMatch)pairs.push([ghostSeat,mirror,true])
 const others=sample(pool.filter(p=>p!==foe),pool.length)
 while(others.length)pairs.push([others.pop(),others.pop(),false])
}
function prep(){
 round++;sel=null;hint=''
 for(let p of players)if(p.h>0){
  newTurn(p);stock(p,p===m&&freeze);offerRound(p)
 }
 freeze=false;pairUp()
 arrange(m.b)
 if(!autoSim){draw();if(m.offer.length)rewardMenu()}
}
function fight(){
 if(busy||pending.length||m.prompts.length||m.offer.length)return
 busy=true;sel=null
 const live=players.filter(p=>p.h>0)
 for(let p of live){
  if(cpu(p))bot(p)
  closeShop(p)
 }
 const before=players.map(p=>p.h)
 const result=duel(m,foe,ghostMatch)
 for(let [a,b,isGhost] of pairs)duel(a,b,isGhost)
 rank=1+live.slice(1).filter(p=>p.h>m.h||p.h>0).length
 last='对阵 '+foe.n+(ghostMatch?'的镜像':'')+' · '+result.msg
 if(!autoSim)begin(result,before)
 return result
}
