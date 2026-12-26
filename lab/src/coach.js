// First solo match only. A manual opt-in lasts one match, not every future game.
const coachKey='dusk-coach-v1'
let coachSeen=false,coachOn=false,coachNext=null
try{coachSeen=localStorage.getItem(coachKey)==='1'}catch{}
window.addEventListener('message',e=>{
 if(e.source===parent&&e.data===coachKey)coachSeen=true
})
function startCoach(){
 coachOn=typeof newSeat!=='function'&&(coachNext??!coachSeen)
 coachNext=null
 if(coachSeen||typeof newSeat==='function')return
 coachSeen=true
 try{localStorage.setItem(coachKey,'1')}catch{}
 if(parent!==window)parent.postMessage(coachKey,'*')
}
function coachControl(){
 if(typeof newSeat==='function')return ''
 const lobby=!!app.querySelector('.lobby')
 if(!lobby&&!app.querySelector('.recruitTable'))return ''
 const enabled=lobby?(coachNext??!coachSeen):coachOn
 return `<button class=coachSwitch onclick="toggleCoach()">${enabled?'关闭':'开启'}${lobby?'下一局':'本局'}陪练</button>`
}
function toggleCoach(){
 info.close()
 if(app.querySelector('.lobby')){coachNext=!(coachNext??!coachSeen);help();return}
 coachOn=!coachOn
 draw()
}

// Read the visible table only. Never roll discoveries, spend gold or inspect opponents.
function advice(tray=false){
 const selected=m.b[sel],space=m.b.length<7,full=handFull(m)
 const hand=u=>'.hand [data-index="'+m.reserve.indexOf(u)+'"]'
 const shop=u=>'.shop [data-index="'+m.shop.indexOf(u)+'"]'
 const board=u=>'.board [data-index="'+m.b.indexOf(u)+'"]'
 const playable=m.reserve.filter(v=>!v.core&&canPlay(m,v))
 const up=m.l<5&&m.c<=m.g
 const upgrade='.shopline button:first-of-type',lock='.shopline button:last-of-type'
 const finish='footer .cta'
 const affordable=m.shop.filter(u=>price(u)<=m.g)
 const deal=affordable.find(u=>copies(m,u).length===2)
 const active=v=>v.skills.find(id=>id in costs&&!v.used.includes(id)&&m.g>=cost(m,id)&&targets(m,v,id).length)
 if(tray)return ['残骸怎么用？','先看残骸上的属性、种族和技能，再选场上的亡灵或缝合部位。没有合适目标就切回手牌。','.trayTabs']
 if(selected){
  if(selected.id===110&&!selected.happy&&canHug(m,selected))return ['墩布在这儿！','点「拥抱墩布」，不用花钱。快乐的暮星也算野兽。','.hugButton']
  if(robotReady(selected))return ['晋升要留 1 金','晋升前先看继承选项。想保留原来的种族搭配，可以选身材继承。','.formationLine']
  const skill=active(selected)
  if(skill!=null)return ['这张牌可以发动',names[skill]+' 的技能要 '+cost(m,skill)+' 金。点阵容栏的技能按钮发动，有些技能会立即生效。','.formationLine']
  return ['先看站位，再决定卖不卖','我方通常从左往右出手。拖到队友身上换位，拖回酒馆会卖掉它。',board(selected)]
 }
 const reward=playable.find(v=>v.tripleReward)
 if(reward)return ['打出三连牌，别漏了发现','打出'+cardName(reward)+'就能发现 '+Math.min(5,m.l+1)+' 星随从。'+(up?'想提高奖励星级，可以先升星再打出。':''),hand(reward)]
 if(deal&&!full)return ['这张能凑三连！','手牌和场上已有两张'+names[deal.id]+'。花 '+price(deal)+' 金买下第三张，'+(deal.id===20?'合成普通巨型缝合怪':'自动合成金色随从')+'，打出还有发现。',shop(deal)]
 if(playable.length){
  const u=playable[0]
  return ['把手牌拖到空格，咱们上阵！',cardName(u)+' 在手里。拖到空格能指定站位，点牌再点「上阵」会自动落位。'+(nativeType(u,3)?'有些鱼人能从手牌登场，想留着也可以。':'通常只有上阵的随从会主动攻击。'),hand(u)]
 }
 const core=m.reserve.find(v=>v.core)
 if(core&&m.b.some(v=>isElement(m,v)))return ['晶核贴上，还是攒三枚？','拖给元素能立刻强化。留在手里，凑齐三枚可以发现元素，并继承三枚晶核的总攻血。',hand(core)]
 if(!m.b.length&&affordable.length&&!full&&!(up&&!m.c))return ['挑一张，拖到手牌买下吧。','咱们先站住场。你有 '+m.g+' 金，通常买一张花 3 金。买完还要从手牌上阵，空场开战容易掉血。','.shop']
 if(up&&!m.c)return ['升星免费，别忘了点一下！','现在升星不花金币，保留现有商品，之后刷新能见到更高星的随从。',upgrade]
 if(full)return ['手牌满了，先腾个位置','手牌上限 10 张。'+(space?'锁定的牌要等解锁，晶核可以贴给元素。':'可以先卖出用不上的场上随从，再从手牌上阵。'),'.hand']
 const robot=m.b.find(robotReady)
 if(robot&&m.g>=promotionCost)return ['有机器人能晋升啦！','点'+cardName(robot)+'再点晋升，花 1 金。先看想保留的属性或技能，别急着刷新。',board(robot)]
 if(m.bones.length&&m.b.some(v=>canAttach(m,v)))return ['有残骸可以贴。','不用花金币。先看残骸保留的技能和攻血，再决定给哪位队友。',compactRecruit.matches?'.trayTabs':'.boneChoice']
 if(up){
  const left=m.g-m.c
  const both=affordable.some(u=>price(u)<=left)
  return [both?'升完星还能买！':affordable.length?'升星剩 '+left+' 金，还是先买？':'现在能升星了。',
   '你有 '+m.g+' 金，升到 '+(m.l+1)+' 星花 '+m.c+' 金，还剩 '+left+' 金。'+
   (both?'现有商品会保留，升完还能买一张。':affordable.length?'升完就买不起眼前的牌了。想稳住这轮就先买，想找高星牌就先升。':'现有商品会保留，刷新有机会看到更高星的牌。')+
   '等到下轮，升星费用通常会再降 1 金。',upgrade]
 }
 if(affordable.length){
  const pair=affordable.find(u=>copies(m,u).length===1)
  if(pair)return ['还能买一张凑对子。',names[pair.id]+' 已经有一张了。手牌和场上一起算，再凑到第三张就能合成。',shop(pair)]
  return [space?'还能买，拖到手牌就好。':'满员啦，买的新牌会留在手里。',space?'看看谁能配合队友的技能。别只看星级，也看看攻血。':'场上只有 7 格。先买到手，再决定要不要卖掉老队友。','.shop']
 }
 if(freeze)return ['货架冻好啦，准备好就开战！','剩下的牌会保留到下轮，空位会补齐。主动刷新会换掉货架。',finish]
 if(m.free||m.g)return [m.free?'有免费刷新，要看看新牌吗？':'剩下的钱可以刷新。','刷新会换掉整排商品。'+(m.free?'免费次数能留到下轮。':'普通金币不会自动留到下轮。')+'想买但钱不够的牌，可以免费冻结。','.shopline button:nth-of-type(2)']
 if(m.shop.length)return ['想留牌就冻结，准备好就开战！','冻结免费，但会保留整排剩余商品。没有想要的，就直接开战换新货。',lock]
 return ['准备好就开战！','双方自动交战，随从多的一方先手，数量相同就随机决定。',finish]
}
function askCoach(){
 const [tip,why,selector]=advice(!!app.querySelector('.showBones'))
 popup(`<div class=lesson><div class=lessonHead>${cardArt(110,true)}<div><small>暮星陪练 · 第 ${round} 回合</small><h3>${tip}</h3></div></div>
 <p>${why}</p><div class=lessonActions>${coachControl()}<button class=cta id=coachLocate>看看位置</button></div></div>`)
 info.querySelector('#coachLocate').onclick=()=>{
  info.close()
  const el=app.querySelector(selector)
  if(!el)return
  el.scrollIntoView({block:'nearest',inline:'nearest'})
  el.classList.add('coachFocus')
  setTimeout(()=>el.classList.remove('coachFocus'),2200)
 }
}

// Keep replay notes tied to the recorded result, including when replaying a fight.
function coachRecap(win,damage){
 if(!coachOn||round>3)return ''
 const tip=ghostMatch&&win===0?'咱们打赢了镜像，它不扣血。':win===0?'咱们赢了！活下来的随从星级越高，打到对手身上的伤害就越高。':
  win===1?'这轮掉了 '+damage+' 血。普通随从下轮会满血归队，带「脆弱」的随从战死后会离场。':
  '打平啦。这轮双方都不掉血，下一轮还有机会补强阵容。'
 return '<p class=coachRecap>暮星 · '+tip+'</p>'
}
