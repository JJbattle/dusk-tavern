const gloss={
 踹下深渊:'己方场上、手牌和当前酒馆里的每只深海巨兽永久获得目标的攻击与生命。鱼人回手并永久+1/+1，非鱼人消灭并使场上友方鱼人永久+2/+2。深海巨兽不能被踹。手满时不能踹鱼人。每次计数一次，深渊祭品可主动踹自己。',
 吞噬:'深海巨兽花4金回手，本轮下次主动刷新时吸收剩余商品的全部攻血，金色翻倍。刷新另计费用。原初融合怪只吞一个，按目标攻血成长。均不触发死亡、购买或出售。',
 发现:'从符合条件的最多三张不同随从中选择一张加入手牌。',
 可转移关键词:'圣盾、嘲讽、风怒、顺劈、坚韧、复生。转移后来源失去该关键词。',
 可复制关键词:'圣盾、嘲讽、风怒、顺劈、坚韧、复生。复制后来源保留该关键词。',

 战吼:'从手牌打出这张牌时，立即执行战吼后的效果。买入手牌、换位、战斗召唤和复生都不会触发。其他技能可以点名发动战吼。',
 亡语:'这名随从战死时，执行亡语后的效果，然后才尝试复生。复生后再次战死会再次发动。出售和熔炼不触发。',
 复生:'阵亡并结算亡语后，若有空位，以基础攻击力（金色翻倍）和 1 点生命重返战场。本场只能复生一次。',
 嘲讽:'敌人主动攻击时，必须先从有嘲讽的随从中随机选择目标。',
 圣盾:'挡住下一次伤害后消失。这次不会掉血，也不会触发受伤效果。',
 风怒:'轮到它主动攻击时可连续出手两次，每次重新选择目标并承受反击。第一击后若已离场或被冻结，就没有第二击。啸月狼指定的协击者也可连击。其他协击和反击不翻倍。',
 顺劈:'主动攻击还会伤害目标左右紧邻的格子。空格会阻断顺劈。',
 坚韧:'每次受到的伤害减少 2，至少受到 1 点伤害。',
 冻结:'造成与受到的伤害各减半，下一次正常攻击跳过并解冻。战后清除。',
 解冻:'移除战斗冻结，可触发解冻相关技能。',
 烈毒:'每次获得烈毒后，首次对随从造成正伤害时，消灭实际承伤者。反击也触发，破盾不消耗。顺劈只杀首个受伤目标，复生或回手不会重置，鼓手可再次赋予。',
 脆弱:'每次战死留下一份残骸，复生后再死再给一份。未复生时才永久移除。被队友处决也会直接粉碎。出售或熔炼不会留下残骸。',
 残骸:'可贴附给友方亡灵或成型缝合部件，消耗一份即可强化全链，不能独立上阵。普通保留一项、金色两项，从攻击、生命、技能和关键词中抽取。',
 粉碎:'永久移除随从并生成一份残骸。',
 缝合:'金色巨型须放第一格，之后依次双手顺劈、双躯干风怒、双腿坚韧。开战或战中补齐连续格时成型。换位、召唤和复生均继承所在格的部位，离格失去部位提供的关键词。金色攻血仅开战时结算。部件永久追加亡灵，可兼任下一段头部。野兽召集攻击时整链算一个目标，优先头部出击。单体强化与残骸全链共享。整条链由最右存活部件承伤，替其他部件承伤触发一次协同。',
 晶核:'单枚拖到场上友方元素，消耗后永久加上晶核攻血。集齐三枚自动发现一个不高于酒馆星级的元素，攻血取三枚之和。晶核占手牌格，不能上阵或被召唤。',
 进击:'主动攻击时触发，反击不触发。',
 随机关键词:'从圣盾、风怒、坚韧、嘲讽、顺劈、烈毒中随机获得当前没有的效果，招募阶段永久，战斗中仅本场。烈毒权重1，其他各5，消耗后可再次获得。',
 排队:'手牌鱼人从左到右等待空位，已排队者保留原队位。登场后立即攻击并受到反击，已离场或冻结则停止。',
 登场:'招募中打出、召唤，以及战斗中从手牌上场、替换上场、回归或复生时触发。初始阵容不计。',
 回手:'伏击者可回收其他非金色友方鱼人（伏击者除外），指挥官可选择任意其他非金色友军。回手保留攻血、关键词和本轮技能使用记录。再次打出可触发战吼。手牌满时无法回手。战斗中的回手仅当场有效。',
 回归:'被替换的随从在手牌等待空位，亡语和复生后补位，保留本场伤害。',
 替换:'防守换人时由替补承受攻击。',
 换位:'斥候攻击结算后换人，缩头鱼人在受击前换人。换下者在手牌等待空位。',
 触发:'招募阶段选中场上随从后主动使用，默认每轮一次。',
 协击:'啸月狼指定最右侧友军，领群狮指定左邻。啸月狼及其协击者结算完风怒再冻结协击者。领群狮的左邻攻击后冻结。点到已成型缝合链时，仅最左侧可用部件攻击并冻结。跳过发动者和已冻结者，不递归发动协击。',
 协防:'领群狮主动攻击时，右邻先冻结，再替它承受本次反击。若右邻已缝合，由该链最右存活部件承伤。只保护这一击，算一次援护。',
 援护:'默认保护左邻。金色护幼犬和巨岩象保护两侧。一次伤害只转移一次，不限次数。',
 应援:'其他友军发起攻击时，若攻击力不高于猎隼，本场增加猎隼的攻击力。每只符合条件的猎隼各触发一次协同，反击不触发。',
 协同作战:'每次应援、协击、鹦鹉驱使攻击或援护触发。应援双方是猎隼和攻击者。缝合链只派一名协击者，群鸣鸟强化双方及其缝合全体，援护双方是保护者和被保护者。',
 免费刷新:'手动刷新时优先消耗一次，未用完的次数可跨轮保留。',
 开战:'战斗开始、首次正常攻击前触发。',
 回合结束:'招募结束、进入战斗前按左到右的顺序结算。',
 出售:'把场上随从拖到酒馆，获得 1 金币。与处决和熔炼不同。',
 处决:'消灭其他友军，不返还金币。触发亡灵死亡成长与脆弱粉碎。',
 捕猎:'最左侧友方随从（跳过空格）移除选中的酒馆商品并永久吸收其攻血。不会反击，也不算购买。',
 熔炼:'将其他场上友军转为晶核。没有出售或死亡收益，半值向上取整。',
 手牌:'最多十张。商品先购买入手，只有从手牌打出才触发战吼。'
}
const terms=new RegExp(Object.keys(gloss).sort((a,b)=>b.length-a.length).join('|'),'g')
function rich(text){return text.replace(terms,k=>`<span class=term tabindex="0" data-term="${k}">${k}</span>`)}
function shopRules(u,compact=true){
 const details={
  3:'战吼：将两枚 1/1 晶核加入手牌，单枚可贴给元素，三枚发现元素。',
  5:'触发（0费）熔炼其他友军，生成保留其50%攻血的晶核，向上取整。',
  12:'战吼：随机一个其他友方元素获得酒馆累计元素增益的50%，向上取整。',
  32:'触发（1费）处决其他友军，把其攻血分给其余友军，共分配两次。',
  41:'触发（1费）捕猎。最左侧友方随从吃掉一件指定酒馆商品，永久获得其攻血。',
  44:'开战时，使随机一个尚无复生的友方亡语随从获得复生。',
 }
 let t=details[u.id]||defs[u.id].normal
 if(compact){
  t=t.replace(/战吼[：:]/g,'战吼（打出时）').replace(/亡语[：:]/g,'亡语（阵亡时）')
  if(u.wind)t=t.replace('风怒','风怒（主动连攻两次）')
  if(u.fragile)t=t.replace('脆弱','脆弱（每次战死留下残骸，未复生才永久粉碎）')
 }
 if(u.id===63)t=t.replace('触发（1费）','触发（1费，每轮一次）')
 else if(u.id in costs)t+=' 每轮一次。'
 return rich(t)
}
let tip
function hideTip(){clearTimeout(previewTimer);tip?.remove();tip=null}
function explain(el){
 hideTip()
 const k=el.dataset.term,r=el.getBoundingClientRect()
 tip=document.createElement('div');tip.className='keywordTip'
 tip.innerHTML='<b>'+k+'</b><br>'+gloss[k]
 ;(el.closest('dialog')||document.body).append(tip)
 tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,r.left))+'px'
 tip.style.top=(r.bottom+tip.offsetHeight+12<innerHeight?r.bottom+7:Math.max(5,r.top-tip.offsetHeight-7))+'px'
}
document.addEventListener("pointerdown",e=>{if(e.pointerType==="touch"&&e.target.dataset?.term)explain(e.target)})
for(const type of ['pointerover','focusin'])document.addEventListener(type,e=>{
 if(e.target.dataset?.term&&e.pointerType!=='touch'&&!e.target.closest('.card,.book'))explain(e.target)
})
for(const type of ['pointerout','focusout'])document.addEventListener(type,e=>{
 if(e.target.dataset?.term&&e.pointerType!=='touch'&&!tip?.classList.contains('sheet'))hideTip()
})
document.addEventListener('scroll',hideTip,true)
document.addEventListener('click',e=>{
 if(e.target.dataset?.term){e.stopPropagation();e.preventDefault();explain(e.target)}
 else hideTip()
},true)
function freeSummary(){
 if(!m.free)return '免费刷新已用完'
 return '剩余免费刷新 · '+[...new Set(m.credits)].map(k=>k+' ×'+m.credits.filter(x=>x===k).length).join('、')
}
function historyPopup(){popup('<h3>免费刷新记录</h3><p>优先消耗最早获得的次数，剩余次数跨轮保留。</p>'+m.ledger.map(x=>'<p>'+x+'</p>').join(''))}
function handLayout(){
 const taken=new Set(m.reserve.map(v=>v.handSlot).filter(Number.isInteger))
 for(let v of m.reserve)if(v.handSlot==null){
  v.handSlot=Array.from({length:10},(_,i)=>i).find(k=>!taken.has(k));taken.add(v.handSlot)
 }
}
function moveBoard(u,k){
 const other=atSlot(m.b,k)
 if(other)other.slot=u.slot
 u.slot=k;arrange(m.b)
}
function highlightElements(){
 for(const el of app.querySelectorAll('.board [data-index]')){
  if(isElement(m,m.b[+el.dataset.index]))el.classList.add('coreTarget')
 }
}
function dropCard(d,el){
 const {zone,u}=d,k=el?.closest('[data-slot]')?.dataset.slot,h=el?.closest('[data-hand]')?.dataset.hand
 const hand=el?.closest('.hand'),shop=el?.closest('.shop,.shopline')
 hint='';sel=null
 if(zone==='shop'&&hand){
  if(!buy(m,u))hint=m.reserve.length>=10?'手牌已满':'购买需要 '+price(u)+' 金币'
  else if(h!=null&&!m.reserve.some(v=>v.handSlot===+h))u.handSlot=+h
 }else if(zone==='reserve'&&h!=null){
  const v=m.reserve.find(x=>x.handSlot===+h)
  if(v)v.handSlot=u.handSlot
  u.handSlot=+h
 }else if(zone==='reserve'&&k!=null){
  if(u.core){if(!attachCore(m,u,atSlot(m.b,+k)))hint='请把晶核拖到场上的友方元素。'}
  else if(lockedCard(u))hint='还剩 '+(u.unlockRound-round)+' 轮解锁'
  else if(!deploy(m,m.reserve.indexOf(u),+k))hint='请拖到场上空格。'
 }else if(zone==='b'&&k!=null)moveBoard(u,+k)
 else if(zone==='b'&&shop)sell(m,m.b.indexOf(u))
 else hint=zone==='shop'?'请先拖到手牌购买。':'已取消拖动。'
 draw()
}
let drag=null,scrollFrame
function hoverDrop(){
 const el=document.elementFromPoint(drag.x,drag.y)
 app.querySelector('.over')?.classList.remove('over')
 const dest=el?.closest('[data-slot],[data-hand],.shop,.shopline')
 if(dest)dest.classList.add('over')
 if(drag.zone!=='shop'&&!drag.u.core){
  const slot=dest?.closest('.board')?Number(dest.dataset.slot):-1
  if(slot!==drag.previewSlot){
   drag.previewSlot=slot
   const board=m.b.slice(),other=atSlot(board,slot)
   if(slot>=0&&drag.zone==='b'){
    if(other)board[board.indexOf(other)]={...other,slot:drag.u.slot}
    board[board.indexOf(drag.u)]={...drag.u,slot}
   }else if(slot>=0&&!other)board.push({...drag.u,slot})
   previewStitch(board)
  }
 }
 return el
}
function follow(){
 if(!drag?.ghost)return
 const onTarget=drag.zone==='b'&&document.elementFromPoint(drag.x,drag.y)?.closest('.shop,.shopline')
 const top=app.querySelector(".power")?.getBoundingClientRect().bottom||0
 const dy=onTarget?0:drag.y<Math.max(65,top+28)?-15:drag.y>innerHeight-65?15:0
 if(dy){window.scrollBy(0,dy);hoverDrop()}
 scrollFrame=requestAnimationFrame(follow)
}
app.addEventListener('dragstart',e=>e.preventDefault())
app.addEventListener('pointerdown',e=>{
 const el=e.target.closest('[data-index]')
 if(!el||busy||drag||!e.isPrimary||e.button!==0||e.target.closest('.term')||info.open)return
 const zone=el.closest('.shop')?'shop':el.closest('.hand')?'reserve':'b'
 drag={el,zone,u:m[zone][+el.dataset.index],id:e.pointerId,x0:e.clientX,y0:e.clientY}
})
document.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const d=drag;d.x=e.clientX;d.y=e.clientY
 if(!d.ghost){
  if(Math.hypot(d.x-d.x0,d.y-d.y0)<7)return
  hideTip();d.el.setPointerCapture(e.pointerId)
  d.ghost=document.createElement('div');d.ghost.className='floating'
  if(d.u.core)highlightElements()
  d.ghost.innerHTML=d.u.core?'♦ +'+d.u.a+'/+'+d.u.h:cardArt(d.u.id)+names[d.u.id]
  document.body.append(d.ghost);d.el.classList.add('lifting')
  app.dataset.drag=d.zone;follow()
 }
 d.ghost.style.transform=`translate(${d.x}px,${d.y}px) translate(-50%,-78%)`
 hoverDrop()
})
function endDrag(e){
 if(!drag||e.pointerId!=null&&e.pointerId!==drag.id)return
 const d=drag;drag=null
 if(!d.ghost)return
 cancelAnimationFrame(scrollFrame);d.ghost.remove();delete app.dataset.drag
 app.querySelectorAll('.coreTarget').forEach(el=>el.classList.remove('coreTarget'))
 d.el.classList.remove('lifting');app.querySelector('.over')?.classList.remove('over')
 if(e.type==='pointerup'&&!busy&&m[d.zone].includes(d.u)){
  dropCard(d,document.elementFromPoint(e.clientX,e.clientY))
  const stop=ev=>{ev.preventDefault();ev.stopImmediatePropagation()}
  document.addEventListener('click',stop,{once:true,capture:true})
  setTimeout(()=>document.removeEventListener('click',stop,true),0)
 }else if(!busy)previewStitch(m.b)
}
for(const type of ['pointerup','pointercancel','blur'])window.addEventListener(type,endDrag)

// Shared preview for the shop, hand, board, collection and both sides of a replay.
let previewTimer,press,swallowUntil=0
const previewSelector='.card[data-index],.held[data-index],.book .preview'
function keywordRows(list){
 return list.map(k=>`<div class=meaning><b>${k}</b> ${gloss[k]}</div>`).join('')
}
function previewUnit(el){
 if(el.dataset.book!=null)return unit(+el.dataset.book)
 const i=+el.dataset.index
 if(el.closest('.combatHand'))return replay.frames[pos]?.hand?.[i]
 if(el.closest('.team')){
  const side=app.querySelector('.team')===el.closest('.team')?1:0
  return replay.frames[pos]?.[side]?.[i]
 }
 return m[el.closest('.hand')?'reserve':el.closest('.board')?'b':'shop'][i]
}
function showCard(el,priority){
 if(!el.isConnected||drag?.ghost)return
 const u=previewUnit(el)
 if(!u)return
 hideTip()
 tip=document.createElement('div');tip.className='keywordTip sheet'
 const r=el.getBoundingClientRect()
 if(u.core)tip.innerHTML='<b>元素晶核　'+u.a+'/'+u.h+'</b><p>'+gloss.晶核+'</p>'
 else{
  const d=defs[u.id],gold=u.z===2
  const abilities=u.skills.map(id=>{
   if(id===55&&u.evolved)return '<div class=effect>'+rich(textFor(u))+'</div>'
   const a=defs[id]
   if(gold&&id===27)return '<div class=effect>'+rich(a.gold)+'</div>'
   return '<div class=effect>'+(id===u.id?'':'继承 · '+a.name+'　')+shopRules(unit(id),false)+(gold?'<div class=upgrade>金色效果　'+a.gold+'</div>':'')+'</div>'
  }).join('')
  const flags=Object.keys(keys).filter(k=>u[k]).map(k=>keys[k])
  if(u.frozen)flags.push('冻结')
  const list=[...new Set([priority,...flags,...(abilities.replace(/<[^>]+>/g,'').match(terms)||[])].filter(Boolean))]
  const primaries=['战吼','亡语','风怒','脆弱','烈毒','圣盾','复生','嘲讽','坚韧','顺劈']
  list.sort((a,b)=>a===priority?-1:b===priority?1:Number(primaries.includes(b))-Number(primaries.includes(a)))
  tip.style.setProperty('--edge',accents[u.t])
  tip.innerHTML=`<div class=sheetTitle>${cardArt(u.id,u.evolved)}<div><small>${'★'.repeat(u.l)}　${tribes[u.t]}${u.undead&&u.t!==1?' / 亡灵':''}</small><div>${gold?'金色 · ':''}${cardName(u)}</div></div><strong>⚔ ${u.a}<br><span class=hp>♥ ${u.h}</span></strong></div>
  ${!el.closest('.team')&&el.dataset.book==null?'<div class=present>当前战斗关键词　'+(flags.join(' · ')||'无')+'</div>':''}
  ${u.tripleReward&&el.closest('.hand')?'<div class=upgrade>首次上阵奖励　从三张比酒馆高一星的随从中发现一张（当前 '+Math.min(5,m.l+1)+' 星，最高五星）。</div>':''}
  ${u.id===55?'<div class=upgrade>成长 '+(u.fryGrowth||0)+'/9 '+(u.evolved?'· 已进化':'')+'</div>':''}
  ${abilities}${!gold&&!u.evolved?'<div class=upgrade>金色变化　'+d.gold+'</div>':''}
  ${el.closest('.team')?'<div class=present>当前状态　'+(flags.join(' · ')||'无')+'</div>':''}
  ${keywordRows(list)}`
 }
 ;(el.closest('dialog')||document.body).append(tip)
 const w=tip.offsetWidth,h=tip.offsetHeight
 const x=r.right+w+18<=innerWidth?r.right+10:r.left>w+18?r.left-w-10:(innerWidth-w)/2
 const y=r.right+w+18<=innerWidth||r.left>w+18?r.top+r.height/2-h/2:
  (r.top>innerHeight-r.bottom?r.top-h-9:r.bottom+9)
 tip.style.left=Math.max(6,x)+'px'
 tip.style.top=Math.max(6,Math.min(innerHeight-h-6,y))+'px'
}
document.addEventListener('pointerover',e=>{
 const el=e.target.closest(previewSelector)
 if(!el||e.pointerType==='touch'||drag?.ghost||e.buttons||press)return
 if(e.relatedTarget instanceof Node&&el.contains(e.relatedTarget)&&!e.target.dataset.term)return
 hideTip()
 previewTimer=setTimeout(()=>showCard(el,e.target.dataset.term),e.target.dataset.term?35:180)
})
document.addEventListener('pointerout',e=>{
 const el=e.target.closest(previewSelector)
 if(el&&!(e.relatedTarget instanceof Node&&el.contains(e.relatedTarget))&&e.pointerType!=='touch'&&!press)hideTip()
})
document.addEventListener('pointerdown',e=>{
 const el=e.target.closest(previewSelector)
 if(!el||e.button!==0||!e.isPrimary)return
 swallowUntil=0
 clearTimeout(previewTimer)
 press={el,x:e.clientX,y:e.clientY,id:e.pointerId}
 previewTimer=setTimeout(()=>{
  if(!press||!el.isConnected||drag?.ghost)return
  press.shown=true
  showCard(el,e.target.dataset.term)
 },360)
})
document.addEventListener('pointermove',e=>{
 if(press&&press.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>=7){
  press=null;hideTip()
 }
})
function releasePreview(e){
 if(!press||e.pointerId!=null&&e.pointerId!==press.id)return
 clearTimeout(previewTimer)
 if(press.shown){swallowUntil=performance.now()+500;hideTip()}
 press=null
}
for(const type of ['pointerup','pointercancel','blur'])window.addEventListener(type,releasePreview)
window.addEventListener('click',e=>{
 if(performance.now()<swallowUntil){e.stopImmediatePropagation();e.preventDefault();swallowUntil=0}
},true)
document.addEventListener('contextmenu',e=>{if(e.target.closest(previewSelector))e.preventDefault()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideTip()})
info.addEventListener('close',hideTip)
