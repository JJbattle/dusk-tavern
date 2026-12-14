const gloss={
 战吼:'从手牌打出后触发。单纯购买、复生或战斗召唤不触发。',
 亡语:'战斗阵亡后触发，先于复生。出售不会触发。',
 复生:'本场首次阵亡后，若有空位，以基础攻击和 1 点生命返回一次。',
 嘲讽:'敌方选择攻击目标时优先选择具有嘲讽的随从。',
 圣盾:'抵挡下一次伤害后消失。破盾不算实际受伤。',
 风怒:'轮到正常攻击时，如仍存活且未被冻结，连续攻击两次。',
 顺劈:'主动攻击还会伤害目标左右紧邻的格子。空格会阻断顺劈。',
 坚韧:'每次受到的伤害减少 2，至少受到 1 点伤害。',
 冻结:'造成与受到的伤害各减半，下一次正常攻击跳过并解冻。战后清除。',
 解冻:'移除战斗冻结，可触发解冻相关技能。',
 脆弱:'战斗中最终死亡或被友方处决后永久离场并生成残骸。出售不触发。',
 残骸:'保留攻、血、技能或关键词中的一项，金色保留两项。可贴给友方亡灵。',
 粉碎:'永久移除随从并生成一份残骸。',
 缝合:'开战要求右侧连续部件齐全。部件永久追加亡灵，受击从最右开始。',
 晶核:'占一个手牌格，不能上阵或被当作随从召唤。三枚自动合成一张不高于酒馆星级的随机元素，攻血取三枚之和。',
 进击:'主动攻击时触发，反击不触发。',
 登场:'战斗中召唤、替换上场、复生或回归时触发，首发不计。',
 回归:'被替换的随从在手牌等待空位，亡语和复生后补位，保留本场伤害。',
 替换:'替补接手本次攻击或防守，原随从暂时离场。',
 触发:'招募阶段选中场上随从后主动使用，默认每轮一次。',
 协击:'驱使相邻友军先攻击再冻结它。额外攻击不再发动协击。',
 援护:'替右侧相邻友军承受伤害，不连续转移。',
 免费刷新:'手动刷新时优先消耗一次，未用完的次数可跨轮保留。',
 开战:'战斗开始、首次正常攻击前触发。',
 回合结束:'招募结束、进入战斗前按左到右的顺序结算。',
 出售:'把场上随从拖到酒馆，获得 1 金币。与处决和熔炼不同。',
 处决:'消灭其他友军，不返还金币。触发亡灵死亡成长与脆弱粉碎。',
 捕猎:'移除选中的酒馆商品并吸收其攻血。不会反击，也不算购买。',
 熔炼:'将其他场上友军转为晶核。没有出售或死亡收益，半值向上取整。',
 手牌:'最多十张。商品先购买入手，只有从手牌打出才触发战吼。'
}
const terms=new RegExp(Object.keys(gloss).sort((a,b)=>b.length-a.length).join('|'),'g')
function rich(text){return text.replace(terms,k=>`<span class=term tabindex="0" data-term="${k}">${k}</span>`)}
function shopRules(u){
 const details={
  3:'战吼：将两枚 1/1 晶核加入手牌，集齐三枚自动合成元素。',
  5:'触发（0费）熔炼其他友军，生成保留其50%攻血的晶核，向上取整。',
  12:'战吼：随机一个其他友方元素获得酒馆累计元素增益的50%，向上取整。',
  16:'回合结束，场上所有友方元素获得酒馆累计元素增益的25%，向上取整。',
  20:'开战与右邻缝合。右邻成为腿，获得坚韧并优先受击。',
  27:'开战与右侧三格缝合。躯干、手、腿依次获得风怒、顺劈、坚韧。',
  32:'触发（1费）处决其他友军，把其攻血分给其余友军，共分配两次。',
  36:'援护。每场首次替右邻承受伤害。',
  38:'协击。每次主动攻击前，右邻先攻击一次，随后冻结右邻。',
  41:'触发（1费）捕猎。指定友军吃掉一件酒馆商品，永久获得其攻血。',
  42:'每场前3次协击，使双方永久+2/+2。',
  45:'协击。首次主动攻击前使左右相邻随从各攻击一次，随后冻结它们。',
  46:'援护。每场前两次替右邻承受伤害。',
  44:'开战时，使随机一个尚无复生的友方亡语随从获得复生。',
  71:'其他友方鱼人登场时，其自身的登场效果额外触发一次。'
 }
 let t=details[u.id]||defs[u.id].normal
 if(u.id in costs)t+=' 每轮一次。'
 return rich(t)
}
let tip
function hideTip(){tip?.remove();tip=null}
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
 if(e.target.dataset?.term&&e.pointerType!=='touch')explain(e.target)
})
for(const type of ['pointerout','focusout'])document.addEventListener(type,e=>{
 if(e.target.dataset?.term&&e.pointerType!=='touch')hideTip()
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
function dropCard(d,el){
 const {zone,u}=d,k=el?.closest('[data-slot]')?.dataset.slot,h=el?.closest('[data-hand]')?.dataset.hand
 const hand=el?.closest('.hand'),shop=el?.closest('.shop,.shopline')
 hint='';sel=null
 if(zone==='shop'&&hand){
  if(!buy(m,u))hint=m.reserve.length>=10?'手牌已满':'购买需要 3 金币'
  else if(h!=null&&!m.reserve.some(v=>v.handSlot===+h))u.handSlot=+h
 }else if(zone==='reserve'&&h!=null){
  const v=m.reserve.find(x=>x.handSlot===+h)
  if(v)v.handSlot=u.handSlot
  u.handSlot=+h
 }else if(zone==='reserve'&&k!=null){
  if(u.core)hint='晶核仅在手牌中合成，不能上阵。'
  else if(!deploy(m,m.reserve.indexOf(u),+k))hint='请放在空格，三连可放在同名随从上。'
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
 return el
}
function follow(){
 if(!drag?.ghost)return
 const onTarget=drag.zone==='b'&&document.elementFromPoint(drag.x,drag.y)?.closest('.shop,.shopline')
 const dy=onTarget?0:drag.y<65?-15:drag.y>innerHeight-65?15:0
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
  d.ghost.innerHTML=d.u.core?'♦ 晶核':cardArt(d.u.id)+names[d.u.id]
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
 d.el.classList.remove('lifting');app.querySelector('.over')?.classList.remove('over')
 if(e.type==='pointerup'&&!busy&&m[d.zone].includes(d.u)){
  dropCard(d,document.elementFromPoint(e.clientX,e.clientY))
  const stop=ev=>{ev.preventDefault();ev.stopImmediatePropagation()}
  document.addEventListener('click',stop,{once:true,capture:true})
  setTimeout(()=>document.removeEventListener('click',stop,true),0)
 }
}
for(const type of ['pointerup','pointercancel','blur'])window.addEventListener(type,endDrag)
