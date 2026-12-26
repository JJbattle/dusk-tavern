const app=document.getElementById('app'),info=document.getElementById('info')
const logo='<svg class="logo" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true"><path fill="#451c39" d="M4 12h24v17H4z"/><path fill="#de7950" d="M4 13h24v13H4z"/><path fill="#5b2939" d="M12 18h8v10h-8zM3 26h26v3H3z"/><path fill="#ffda8c" d="M6 16h4v6H6zm16 0h4v6h-4zM14 2h4v3h4v3h4v3h4v3H2v-3h4V8h4V5h4z"/><path fill="#a4414b" d="M14 5h4v3h4v3h4v3H6v-3h4V8h4z"/><path fill="#fff1b4" d="M15 5h2v2h2v2h-2v2h-2V9h-2V7h2zM17 22h1v1h-1z"/></svg>'
const levels=['标准','轻松','挑战']
const brand='<div class="brand">'+logo+'<h1>暮星酒馆</h1></div>'
function extras(){return '<button onclick="book()">随从图鉴</button><button onclick="help()">玩法</button>'+(window.parent!==window||location.protocol==='file:'?'':'<a href="tavern.zip" download="暮星酒馆.zip">下载 ZIP</a>')}
let tripleAnimating=false,tripleTimer=0
function finishTripleAnimation(){
 if(!tripleAnimating)return
 clearTimeout(tripleTimer)
 document.querySelector('.tripleStage')?.remove()
 tripleAnimating=false
 draw()
}
function playTripleAnimation(event){
 tripleAnimating=true
 const cards=(event.cards||[]).slice(0,3)
 const stage=document.createElement('div')
 stage.className='tripleStage'
 stage.setAttribute('role','dialog')
 stage.setAttribute('aria-label',event.name+'三连合成动画')
 stage.innerHTML=`<div class='tripleScene'>
  <div class='tripleHeading'>三连合成</div>
  <div class='tripleSub'>${event.plain?'小型缝合怪 → 巨型缝合怪':'金色合成'}</div>
  <div class='tripleSources'>${cards.map((v,i)=>`<div class='tripleSource' style='--source-index:${i}'><span>${'★'.repeat(v.tier||event.tier||1)}</span>${cardArt(v.id,v.evolved||v.happy)}<b>${v.name||cardName(v)}</b></div>`).join('')}</div>
  <div class='tripleBurst' aria-hidden='true'>✦</div>
  <div class='tripleGoldCard'><span class='tripleGoldLabel'>${event.plain?'普通 · 四星':'金色'}</span>${cardArt(event.id,event.happy)}<strong>${event.name||names[event.id]}</strong><small>三连完成</small></div>
  <button class='tripleSkip' onclick='finishTripleAnimation()'>跳过动画</button>
 </div>`
 document.body.append(stage)
 tripleTimer=setTimeout(finishTripleAnimation,1550)
}
function popup(s,force=false,wide=false){
 info.className=wide?'wide':''
 info.innerHTML=(force?'':'<button class="close" aria-label="关闭" onclick="info.close()">×</button>')+s
 info.oncancel=e=>{if(force)e.preventDefault()}
 if(!info.open)info.showModal()
 info.scrollTop=0
}
let heroChoices,tribeOrder,heroOrder
const poolLabel=pool=>pool.map(t=>tribes[t]).join(' · ')
function choose(){
 if(parent!==window)parent.postMessage('dusk-lobby-v1','*')
 busy=false;sel=null
 heroOrder=sample(heroes.slice(0,9).map((_,i)=>i),4)
 tribeOrder=sample(tribeIds,5)
 renderLobby()
}
function renderLobby(){
 const pool=modePool(difficulty,tribeOrder)
 heroChoices=heroOrder.filter(i=>i!==6||pool.includes(0)).slice(0,3)
 app.innerHTML=`<header>${brand}<i></i><button class=cta onclick="lesson()">新手教学</button>${extras()}</header>
 <div class=lobby><section><div><small class=over>暮星酒馆　/　五族试验场</small><h2>选择英雄<span> · 三选一</span></h2></div><i></i>
 <div class=level><small>7 名 AI</small>${levels.map((s,i)=>`<button class="${difficulty===i?'chosen':''}" aria-pressed="${difficulty===i}" onclick="difficulty=${i};renderLobby()">${s}</button>`).join('')}</div></section>
 <p class=poolLabel>本局开放 ${pool.length} 族　${poolLabel(pool)}<span>　· 中立常驻</span></p>
 <div class=heroes>${heroChoices.map(i=>`<button onclick="start(${i},modePool(difficulty,tribeOrder))" style="--edge:${['#ff975f','#75e1ec','#bfabff','#fec374','#eb8ec9','#ffda80','#91ccff','#9aedd4','#c398fa'][i]}"><div class=portrait>${heroArt(i)}</div><div><b>${heroes[i]}</b><small>${['五族成长','时间回溯','星级强化','三味炖锅','战场拾遗','种族投资','元素采购','等阶换形','延迟储金'][i]}</small><p>${powers[i]}</p></div></button>`).join('')}</div>
 <section class=routes><b>查看流派</b>${tribes.map((t,i)=>`<button onclick="book(${i})" style="color:${accents[i]}">${t}</button>`).join('')}<i></i><small><button class=cta onclick="start(9,modePool(difficulty,tribeOrder))">全员白板 · ${defs.length} 张</button></small></section></div>`
}
function help(){
 const sections=['开局与金币','购买、上阵与出售','刷新、冻结与三连','战斗顺序与扣血','奖励与战报']
 const starts=[0,3,8,13,21,guide.length]
 popup('<h2>酒馆指南</h2>'+coachControl()+'<p>点商品购买，点手牌上阵。拖到空格可指定位置，拖回酒馆可出售。</p>'+
 sections.map((name,i)=>'<details class=manual '+(i===1?'open':'')+'><summary>'+name+'</summary>'+guide.slice(starts[i],starts[i+1]).map(([k,v])=>'<div class=meaning><b>'+k+'</b>'+v+'</div>').join('')+'</details>').join('')+
 '<details class=manual><summary>五族入门</summary>'+tribeIds.map(t=>'<div class=meaning><b>'+tribes[t]+'</b>'+tribeNotes[t]+'</div>').join('')+'</details>'+'<details><summary>关键词</summary>'+keywordRows(Object.keys(gloss))+'</details><button class=cta onclick="book()">随从图鉴</button>')
}
function catalogUnit(id,gold=false,evolved=false){
 const u=unit(id)
 if(gold&&id!==20){u.z=2;u.a*=2;u.h*=2}
 if(evolved)evolveFry(u)
 return u
}
function entry(u){
 return `<div class=preview data-book="${u.id}" data-gold="${Number(u.z===2)}" data-evolved="${Number(!!u.evolved)}" style="--edge:${accents[u.t]}"><span class="miniFrame tier${u.l}">${trim(u.l)}${cardArt(u.id,u.evolved||u.happy)}</span><div><b>${u.z===2?'金色 · ':''}${cardName(u)}</b>　<small>${'★'.repeat(u.l)} · ${tribeLabel(u)}　</small><strong>⚔ ${u.a}　<span class=hp>♥ ${u.h}</span></strong><p>${rich(textFor(u))}</p></div></div>`
}
function book(t=0,gold=false){
 const list=defs.filter(d=>printedType(d,t)).map(d=>catalogUnit(d.id,gold))
 if(t===3)list.push(catalogUnit(55,gold,true))
 popup('<h2>随从图鉴</h2><section class=tabs>'+tribes.map((s,j)=>'<button class="'+(t===j?'chosen':'')+'" onclick="book('+j+','+gold+')">'+s+'</button>').join('')+'<button class=gold onclick="book('+t+','+!gold+')">'+(gold?'查看普通':'查看金色')+'</button></section><p>'+paths[t]+(t===5?' 抱过墩布的暮星获得快乐共鸣，同步其他机器人摸鱼成长的攻血和持续时间。':'')+'</p><div class=book>'+list.filter(u=>!gold||u.id!==20).map(u=>'<details><summary>'+entry(u)+'</summary>'+keywordRows(related(u))+'</details>').join('')+'</div>',false,true)
}
function inspect(zone,i){
 const u=m[zone]?.[i];if(!u||busy)return
 if(lockedCard(u))return popup(cardDetails(u),false,true)
 if(u.core){
  const targets=m.b.filter(v=>isElement(m,v))
  popup(`<h3>元素晶核 · +${u.a}/+${u.h}　${m.reserve.filter(v=>v.core).length}/3</h3><p>${gloss.晶核}</p>`+
   (targets.length?targets.map(v=>`<button class=entry onclick="useCore(${i},${v.slot})">贴给第 ${v.slot+1} 格 · ${cardName(v)}　${v.a}/${v.h} → ${v.a+u.a}/${v.h+u.h}</button>`).join(''):'<p>场上暂无可贴附的元素。</p>'))
  return
 }
 const shop=zone==='shop',off=shop?m.g<price(u)||handFull(m):!canPlay(m,u)
 const label=shop?(handFull(m)?'手牌已满':m.g<price(u)?'金币不足':'购买 · '+price(u)+'费'):off?'阵容已满':u.tripleReward?'上阵并发现':'上阵'
 popup(cardDetails(u)+'<button class=cta onclick="info.close();act(\''+(shop?'buy':'deploy')+'\','+i+')"' + (off?' disabled':'')+'>'+label+'</button>',false,true)
}
function potOrHand(pot){
 const list=pot?m.shop:m.reserve
 popup('<h3>'+(pot?'选一只商店随从入锅':'选择手牌')+'</h3>'+list.map((u,i)=>`<button class=entry onclick="info.close();${pot?"act('cook',"+i+")":"inspect('reserve',"+i+")"}">${entry(u,false)}</button>`).join(''))
}
function act(k,i){
 if(busy||pending.length)return
 hint=''
 const u=m.b[sel]
 if(k==='select'){
  if(sel==null)sel=i
  else{moveBoard(u,m.b[i].slot);sel=null}
 }else{
  if(k==='buy'&&buy(m,m.shop[i]))showBones(false)
  if(k==='deploy')deploy(m,i)
  if(k==='sell'&&u)sell(m,sel)
  if(k==='up')up(m)
  if(k==='roll')refresh(m)
  if(k==='freeze')freeze=!freeze
  if(k==='cook')cook(m,i)
  if(k==='rewind')rewind(m)
  if(k==='stars')stars(m)
  if(k==='mark')markTribe(m,i)
  if(k==='change')change(m,sel,i===1,i===2)
  if(k==='rest'){if(rest(m))fight();return}
  if(!['freeze','mark','roll','up'].includes(k))sel=null
 }
 draw()

}
function useCore(i,slot){
 if(attachCore(m,m.reserve[i],atSlot(m.b,slot))){info.close();sel=null;draw()}
}
function discover(j){if(takeDiscovery(j)){info.close();draw()}}
function heroBar(){
 const p=m,h=p.hero,u=p.b[sel],lock=p.used
 const btn=(label,key,off=false,i=0)=>`<button ${off?'disabled':''} onclick="act('${key}',${i})">${label}</button>`
 const extra=[
 tribeIds.map(t=>`<span style="color:${accents[t]}">${tribes[t]} ${p.steps[t]%3}/3　+${runeBonus(p.steps[t])}</span>`).join(''),
 btn(p.rewound?'本轮已回溯':'回溯 ◉ 1','rewind',p.rewound||!p.g),
 btn('强化 ×'+p.charges+' ◉ 2','stars',lock||!p.b.length||p.g<2),
 '<button onclick="potOrHand(true)" '+(lock||!p.shop.length?'disabled':'')+'>入锅 '+p.pot.length+'/3</button>',
 activeTribes.map(i=>btn((p.mark===i?'✓ ':'')+tribes[i]+(p.mark==null?' ◉1':''),'mark',p.mark==null&&p.g<1,i)).join(''),
 '下轮 '+(tribes.map((t,i)=>p.invest[i]?t+' +'+p.invest[i]:'').filter(Boolean).join(' ')||'暂无投资'),
 (p.l===5?'元素发现 ':'元素减费 ')+p.bought%3+'/3'+(p.snowDue?' · 腾出手牌领取':''),
 p.l>=3?btn('同星发现','change',lock||u?.z!==1)+(p.l===5?btn('升星发现','change',lock||u?.z!==1||u.l>=5,2):''):btn('换形保留攻血','change',lock||u?.z!==1,1)+btn('换形重置','change',lock||u?.z!==1),
 btn('休整 ◉ 1 · 存 '+Math.max(0,p.g-1)+' 金','rest',!canRest(p)),''
 ][h]
 return `<div class="power hero${h}">
 <div class=heroName>${heroArt(h)}<div><b>${heroes[h]}</b><small><span class=hp>♥ ${p.h}</span>　★ ${p.l}</small></div></div>
 <div class=wallet><b class=money aria-live="polite">◉ ${p.g} 金币</b><small>第 ${round} 回合</small></div>
 <div class=heroActions>${extra}</div>
 <p>${powers[h]}</p><button class=readPower onclick="popup('<h2>'+heroes[m.hero]+' · 英雄技能</h2><p>'+powers[m.hero]+'</p><div class=meaning>'+detailsByHero[m.hero]+'</div>')">技能说明</button>
 </div>`
}
// The silhouette, side jewels and star count encode the tier independently of faction hue.
function trim(l){
 const corner=['','M0 7V0H7','M0 21V0H22L15 5H5V15Z','M0 26V0H30L19 5H9L5 9V19Z','M0 35V0H32L21 4L14 3L4 14L5 21Z','M0 42V0H37L26 6L16 4L4 16L6 26Z'][l]
 const gems=Array.from({length:Math.max(0,l-2)},(_,i)=>`<path transform="translate(0 ${52+(i-(l-3)/2)*14})" d="M0 -7L6 0L0 7L-2 0Z" stroke="#24142e" stroke-width="1.2"/>`).join('')
 const wing=`<path d="${corner}"/>${l>=4?'<path d="M1 11L2 2L11 1Z" fill="#fff5cd"/>':''}${gems}`
 return `<svg class="trim" aria-hidden="true" viewBox="0 0 100 140" preserveAspectRatio="none"><g>${wing}</g><g transform="translate(100 0) scale(-1 1)">${wing}</g>${l>=3?'<path d="M0 119L5 135L23 140H0ZM100 119L95 135L77 140H100Z"/>':''}</svg>`
}
function handSlots(cards=m.reserve,locked=false){
 return Array.from({length:Math.max(10,cards.length)},(_,i)=>{
  const v=cards.find(w=>w.handSlot===i),idx=cards.indexOf(v)
  const action=locked?'aria-disabled="true"':'onclick="inspect(\'reserve\','+idx+')"'
  const state=lockedCard(v)?'🔒 '+(v.unlockRound-round)+'轮':locked&&v?(v.back?'回归中':v.queued?'排队中':''):''
  if(v?.core)return `<button class="held crystal" data-hand="${i}" data-index="${idx}" ${action}><span>♦</span><strong>元素晶核</strong><small>+${v.a} / +${v.h}</small></button>`
  return v?`<button data-hand="${i}" data-index="${idx}" class="held ${starClass(v)}${v.z===2?'goldHand ':''}tier${v.l}" style="--edge:${accents[v.t]}" ${action}>${trim(v.l)}${effects(v)}<b>${v.z===2?'金 ':''}${'★'.repeat(v.l)}</b>${cardArt(v.id,v.evolved||v.happy)}<strong>${state||cardName(v)}</strong>${v.tripleReward&&v.id===27?'<span class=fryCount>发现×'+(1+(v.extraDiscoveries||0))+'</span>':''}${v.id===55&&!v.evolved?'<span class=fryCount>'+(v.fryGrowth||0)+'/9</span>':''}<small>${v.a} / ${v.h}</small></button>`:`<span class=vacant data-hand="${i}" aria-label="空位 ${i+1}">${String(i+1).padStart(2,'0')}</span>`
 }).join('')
}
function cards(a,shop=false){
 return (shop?a:positions.map(k=>atSlot(a,k))).map((u,k)=>{
 if(!u)return `<div class=slot data-slot="${k}" aria-label="空位 ${k+1}">${k+1}</div>`
 const i=a.indexOf(u)
 const d=defs[u.id],c=accents[u.t],golden=u.z===2
 const badge=(!shop&&!busy&&robotReady(u)?"可晋升":"")+(shop&&u.id===91?"2金":"")+(!busy&&!shop&&u.skills.some(k=>k in costs&&!u.used.includes(k))?"◆":"")+(shop&&copies(m,u).length===2?'三连':'')
 const giantProgress=!shop&&a===m.b&&has(u,11)?`<span class="giantProgress ${(m.trades||0)>=6?'done':''}" aria-label="本回合元素买卖进度 ${Math.min(6,m.trades||0)}/6${(m.trades||0)>=6?'，已达成':''}"><small><span>${(m.trades||0)>=6?'✓ 已达成':'元素买卖'} </span>${Math.min(6,m.trades||0)}/6</small><progress max="6" value="${Math.min(6,m.trades||0)}"></progress></span>`:''
 return `<button ${u.revive?'data-revive="1"':''} ${u.covered?'data-cover="1"':''} ${u.shieldBroken?'data-broken="1"':''} ${u.poisoned?'data-poisoned="1"':''} data-reason="${u.reason||''}" ${shop?'data-shop="'+i+'"':'data-slot="'+k+'"'} data-index="${i}" class="card ${starClass(u)}${u.idle?"loafing":u.idle===false?"working":""} tier${u.l} ${u.a>=100||u.h>=100?'tallStats ':''}${golden?'gilt ':''}${u.role?u.role+(u.h<=0?' fallen':''):!shop&&!busy&&sel===i?'selected':''}" style="--edge:${c};--t:${c}44" onclick="${busy?'':shop?"inspect('shop',"+i+")":"act('select',"+i+")"}">${trim(u.l)}${effects(u)}<b>${'★'.repeat(u.l)} ${golden?'金':''}</b><em>${badge}</em>${cardArt(u.id,u.evolved||u.happy)}${u.hit?'<span class=impact>'+u.hit+'</span>':''}${u.h<=0?'<span class="graveMark'+(homecoming(u)&&!u.revive?' homecoming':'')+'">'+(u.revive?'复生 · ♥1':homecoming(u)||'阵亡')+"</span>":""}<strong>${cardName(u)}</strong><small>${tribeLabel(u)}${shop?'':u.t===5?'':' · '+d.tag}</small>${shop?'<span class="rules">'+shopRules(u)+'</span>':''}${giantProgress}${shop?'':jobMeter(u)}<div class=stats><span>⚔${u.a}</span><span class=hp data-before="♥${u.before??u.h}">♥${u.h}</span></div></button>`
  }).join('')
}
function previewStitch(board){
 const labels=[],cells=positions.map(()=>[])
 for(const plan of stitchPlan(board)){
  plan.roles.forEach(([part,key],j)=>{
   const k=plan.slot+j
   if(k<=6&&(!j||plan.slot+plan.roles.length<=7))cells[k].push({...plan,part,key})
  })
 }
 cells.forEach((entries,k)=>{
  if(!entries.length)return
  const active=entries.filter(e=>e.ready),ready=active.length>0
  const parts=ready?active:entries
  const short=entries.some(e=>e.slot+e.roles.length>7)
  const tail=ready&&active[0].chain.at(-1).slot===k
  const bonus=parts.reduce((n,e)=>n+e.bonus,0)
  const join=entries.length>1
  const role=join?'接点':parts[0].part
  const effects=[...new Set(parts.filter(e=>e.key).map(e=>keys[e.key]))]
  const effect=effects.join('·')||(short?'越界':ready?'成型':'待补')
  const misplaced=entries.some(e=>e.roles.length===7&&e.slot!==0)
  const status=misplaced?'移至1格':short?'左移':entries.length>active.length&&join?'待补':tail?'先承伤':join?'连缝':effects.length?'亡灵':'缝合'
  const tip=entries.map(e=>e.part+' · '+(e.ready?'开战生效':e.roles.length===7&&e.slot!==0?'金色巨型缝合怪必须放在第一格':e.slot+e.roles.length>7?'右侧空间不足':'战中补齐也生效')+(e.key?'，永久追加亡灵，在格时获得'+keys[e.key]:'')+(e.bonus?'，开战齐全时永久 +'+e.bonus+'/+'+e.bonus:'')).join(' / ')
  labels[k]=`<span class="stitchTag ${ready?'linked':'waiting'}" title="${tip}"><span>${role}<span class="stitchEffect">${effect}</span></span><span>${status}${bonus&&!short?'<span class=stitchBonus> +'+bonus+'/+'+bonus+'</span>':''}</span></span>`
 })
 const row=app.querySelector('.board')
 if(!row)return
 row.classList.toggle('stitching',labels.length>0)
 for(const cell of row.querySelectorAll('[data-slot]')){
  cell.querySelector('.stitchTag')?.remove()
  if(labels[cell.dataset.slot])cell.insertAdjacentHTML('beforeend',labels[cell.dataset.slot])
 }
}
function chooseShape(j,keep){
 const job=m.shape
 if(!job?.choices[j])return
 delete m.shape
 finishChange(m,job.v,job.choices[j],keep)
 info.close();draw()
}
let fullShop=false
function toggleShopText(){
 fullShop=!fullShop
 const field=app.querySelector('.playfield')
 field.classList.toggle('compactTable',!fullShop)
 const toggle=field.querySelector('.shopText')
 toggle.textContent=fullShop?'紧凑牌面':'展开技能'
 toggle.setAttribute('aria-expanded',String(fullShop))
 field.scrollTop=0
}
const compactRecruit=matchMedia('(max-width:850px)')
let coachTimer
function nextMove(tray=false){
 if(coachOn&&!tray&&!hint)return advice()[0]
 if(tray)return m.b.some(v=>canAttach(m,v))?'点一份残骸，再选贴给谁。':'暂时没人能贴，先切回手牌吧。'
 if(hint)return hint
 const selected=m.b[sel]
 if(selected?.skills.some(id=>id in costs&&!selected.used.includes(id)&&m.g>=cost(m,id)&&targets(m,selected,id).length))return '点阵容栏的金色按钮发动技能。'
 if(m.b[sel])return '拖到别格换位，拖回酒馆出售。'
 if(m.reserve.some(v=>!v.core&&canPlay(m,v)))return '把手牌拖到空格，咱们上阵！'
 if(m.reserve.some(v=>v.core)&&m.b.some(v=>isElement(m,v)))return '把晶核拖给场上的元素吧。'
 if(handFull(m))return '手牌满啦，先腾个位置吧。'
 if(m.l<5&&m.c===0)return '升星免费，别忘了点一下！'
 if(!m.b.length&&m.shop.some(v=>price(v)<=m.g))return '挑一张，拖到手牌买下吧。'
 if(m.bones.length&&m.b.some(v=>canAttach(m,v)))return compactRecruit.matches?'点开残骸，给队友贴一份吧。':'点一份残骸，给队友贴上吧。'
 if(m.l<5&&m.g>=m.c)return '金币够升星啦，想上吗？'
 if(m.shop.some(v=>price(v)<=m.g))return m.b.length===7?'满员啦，买的新牌会留在手里。':'还能买，拖到手牌就好。'
 if(m.free)return '有免费刷新，要看看新牌吗？'
 if(m.g&&!freeze)return '还能刷新，也可以直接开战。'
 if(freeze)return '货架冻好啦，准备好就开战！'
 if(m.shop.length)return '想留牌就冻结，准备好就开战！'
 return '我准备好啦，开战吧！'
}
function showBones(open){
 const row=app.querySelector('.recruitTable .commandRow')
 if(!row)return
 const tabs=row.querySelector('.trayTabs')
 if(!tabs)return
 open=!!open&&compactRecruit.matches
 row.classList.toggle('showBones',open)
 app.querySelector('#hint').textContent=nextMove(open)
 row.querySelector('.hand').inert=open
 row.querySelector('.boneTray').hidden=!open
 tabs.firstElementChild.setAttribute('aria-pressed',String(!open))
 tabs.lastElementChild.setAttribute('aria-pressed',String(open))
}
function positionHand(){
 const field=app.querySelector('.recruitTable .playfield')
 if(!field)return
 const hand=app.querySelector('.recruitTable .commandRow')
 const tray=hand.querySelector('.boneTray')
 if(compactRecruit.matches){
  field.querySelector('.board').after(hand)
  if(tray)tray.append(...field.querySelectorAll('.boardActions .boneChoice'))
 }else{
  showBones(false)
  if(tray)field.querySelector('.boardActions').append(...tray.children)
  field.after(hand)
 }
 field.setAttribute('aria-label',compactRecruit.matches?'酒馆、阵容与手牌':'酒馆与阵容')
}
compactRecruit.addEventListener('change',positionHand)
function draw(){
 if(tripleAnimating)return
 if(m.shape){
  const {v,choices}=m.shape
  return popup('<h2>换形 · '+choices[0].l+'星三选一</h2><p>替换'+cardName(v)+'，不触发战吼</p>'+choices.map((w,j)=>'<div class=entry>'+entry(w,false)+'<button onclick="chooseShape('+j+',true)">保留 '+v.a+'/'+v.h+'</button><button class=cta onclick="chooseShape('+j+',false)">使用 '+w.a+'/'+w.h+'</button></div>').join(''),true)
 }
 deliver(m);arrange(m.b);handLayout();hideTip()
 if(m.triples.length){
  const notice=document.createElement('div')
  notice.className='tripleNotice'
  notice.setAttribute('role','status')
  notice.textContent='✦ 三连！'+m.triples.splice(0).join('　✦ ')
  document.querySelector('.tripleNotice')?.remove()
  document.body.append(notice)
  setTimeout(()=>notice.remove(),3200)
 }
 if(m.hero===8&&round<3){
  app.innerHTML=`${heroBar()}<div class="panel summary"><h1>眠月 · 第 ${round} 回合</h1><p>沉睡中，第三回合苏醒，连续两次从三张三星随从中选择一张随从。前两回合不储存金币。</p><p>♥ ${m.h}　对手 · ${foe.n}</p><button class=cta onclick="fight()">沉睡迎战</button></div>`;return}
 const u=m.b[sel]
 const previous=app.querySelector('.playfield')
 const oldTray=previous?.dataset.round===String(round)?previous.querySelector('.showBones .boneTray'):null
 const trayOffset=oldTray?.scrollTop||0
 const intro=app.querySelector(".tribeIntro")
 const shopOffset=previous?.querySelector('.shop')?.scrollLeft||0
 const offset=previous?.dataset.round===String(round)?previous.scrollTop:0
 const rankOffset=app.querySelector('aside')?.scrollTop||0
 app.innerHTML=`${heroBar()}
 <article class=recruitTable><aside><div>♛　战局排名　<b>${players.filter(p=>p.h>0).length}/8</b></div>${players.slice().sort((a,b)=>b.h-a.h).map((p,i)=>`<div class="rank ${p===m?'me':p===foe?'next':''}" style="opacity:${p.h>0?1:.45}"><small>${i+1}</small>${heroArt(p.hero)}<div>${p.n}<br><small>${heroes[p.hero]}</small></div><i></i><small>★${p.l}</small><span class=hp>♥${Math.max(p.h,0)}</span></div>`).join('')}<p>7 名 AI　·　${levels[difficulty]}</p></aside>
 <div class=panel><div class="playfield ${fullShop?'':'compactTable'}" data-round="${round}" tabindex="0" aria-label="酒馆与阵容">
 <div class=tableTop><small class=poolLabel>本局 · ${poolLabel(activeTribes)}</small><button class=shopText aria-expanded="${fullShop}" onclick="toggleShopText()">${fullShop?'紧凑牌面':'展开技能'}</button></div>
 <section class="line shopline"><b>★ ${m.l} 酒馆 <small>${m.shop.length}/${Math.max(m.shop.length,count(m))}</small></b><button onclick="act('up')" ${m.l===5||m.g<m.c?'disabled':''}>${m.l===5?'已满星':'升星 ◉ '+m.c}</button><i></i><button onclick="act('roll')" ${!m.g&&!m.free?'disabled':''}>⟳ 刷新 ${m.free?'免费 ×'+m.free:'◉ 1'}</button><button class="${freeze?'ice':''}" onclick="act('freeze')">❄ ${freeze?'解冻':'冻结'}</button></section>

 <div class="row shop ${freeze?'frozen':''}">${cards(m.shop,true)||'<small>已售空</small>'}</div>
 <div class=tradeBar><section class="line formationLine"><strong>阵容 ${m.b.length}/7</strong>${(m.sacrifices||[...m.b,...m.reserve].some(v=>nativeType(v,3)))?'<small class=abyssCount>献祭次数 '+m.sacrifices+' 次</small>':''}${u?cardActions(u):""}${m.market?'<small>旋流·酒馆元素 +'+m.market+'/+'+m.market+'</small>':''}${m.heat?'<small>元素额外 +'+m.heat+'/+'+m.heat+'</small>':''}<i></i>${u?`<button onclick="act('sell')">出售 ${saleStorm(m,u)?'→ 晶核 ×'+saleStorm(m,u).z:'+1 ◉'}</button>`:'对手　<b>⚔ '+foe.n+(ghostMatch?'的镜像':'')+' · '+heroes[foe.hero]+'</b>'}</section>
 <div class="shortDrop" aria-hidden="true"></div></div>
 <div class="row board">${cards(m.b)}</div>
 <section class="line boardActions">${u?.t===5&&u.l<5?'<span>'+promotionText(u)+'</span>':''}${m.bones.map((r,i)=>`<button class="boneChoice" onclick="boneMenu(${i})">贴附 · ${r.技能?.length?r.技能.map(id=>names[id]).join("、"):boneText(r)}</button>`).join('')}</section>
 ${questStrip()}
 ${m.huntLog.length?'<details class=huntLog><summary>🐾 '+m.huntLog.at(-1).split('　')[0]+' · 详情</summary>'+m.huntLog.join('<br>')+'</details>':''}
 ${m.due.map(d=>'<div class="line due">'+names[d.id]+' · '+(d.card==null?'随机三星随从':names[d.card])+'　'+(d.when>round?'还剩 '+(d.when-round)+' 轮 · 第 '+d.when+' 轮入手':'已到期 · 手牌满，下轮再领')+'</div>').join('')}
 ${m.ledger.length?`<button class=rollHistory onclick="historyPopup()">${freeSummary()}　·　查看记录</button>`:''}
 ${[...m.b,...m.reserve,...m.shop].some(undead)?`<div class=undeadRule><b>亡灵被动</b> 每当友方亡灵死亡，其余存活友方亡灵永久 <strong>+${deathAttack(m.b)} 攻击</strong>${deathAttack(m.b)>1?'（含当前祭司，按阵亡后存活的祭司计算）':''}</div>`:''}
 ${m.sun?'<small>日珥 · 所有元素 +'+m.sun+'/+'+m.sun+'</small>':''}
 ${jobList(m.b)}
 ${u?cardDetails(u):''}
 <section class=tableLinks>${extras()}</section>
 <small>${freeze?'❄ 已冻结，下一轮保留剩余随从并补齐空位。':last}</small></div>
 <div class=commandRow>${m.bones.length?`<div class=trayTabs role=group aria-label="切换手牌和残骸">
 <button aria-pressed=true onclick="showBones(false)">手牌 <b>${m.reserve.length}/10</b></button>
 <button aria-pressed=false onclick="showBones(true)">残骸 <b>${m.bones.length}</b></button></div>
 <div class=boneTray hidden></div>`:''}<section class=hand><b>手牌 <small>${m.reserve.length}/10</small></b><div>${handSlots()}</div></section></div>
 <footer><div class="coach${hint?' warn':''}">${cardArt(110)}<span id=hint role=status>${nextMove()}</span>${coachOn?'<button class=askCoach onclick="askCoach()" aria-label="问暮星，为什么这样做">问暮星</button>':''}</div><button class=cta onclick="fight()">开战 ▶</button></footer></div></article>`
 positionHand()
 if(intro)app.querySelector(".boardActions").before(intro)
 introduceTribes([...m.reserve,...m.b])
 if(app.querySelector('.tribeIntro')){
  const avatar=app.querySelector('.coach img')
  if(avatar)avatar.insertAdjacentHTML('afterend','<button class=readIntro onclick="readIntro()">初识</button>')
 }
 // Let action feedback finish before suggesting the next move.
 clearTimeout(coachTimer)
 if(hint){
  const label=app.querySelector('#hint'),message=hint
  coachTimer=setTimeout(()=>{
   if(!label.isConnected||hint!==message)return
   hint=''
   label.parentElement.classList.remove('warn')
   label.textContent=nextMove(!!label.closest('.recruitTable').querySelector('.showBones'))
  },2200)
 }
 if(oldTray&&m.bones.length){
  showBones(true)
  app.querySelector('.boneTray').scrollTop=trayOffset
 }
 if(previous?.dataset.round===String(round))app.querySelector(".shop").scrollLeft=shopOffset
 snowDiscover(m)
 previewStitch(m.b)
 app.querySelector(".playfield").scrollTop=offset
 app.querySelector("aside").scrollTop=rankOffset
 showSignals(pendingSignals.get(m)||[])
 pendingSignals.delete(m)
 if(m.tripleFx?.length){
  if(reduced())m.tripleFx.length=0
  else{playTripleAnimation(m.tripleFx.shift());return}
 }
 const job=m.prompts[0]
 if(!pending.length&&!m.offer.length&&job){
  if(job.valid)return targetDialog(job)
  pending=job.cards
 }
 if(!pending.length&&!m.offer.length&&m.coreOffers.length)pending=m.coreOffers[0]
 if(pending.length){
  const title=pending===job?.cards?(job.source==='triple'?'三连发现 · '+pending[0].l+'星':job.source==='snow'?'雪芯 · 发现元素':(job.source>=600?prizeInfo(job.source)[0]:names[job.source])+' · 发现'):pending===m.coreOffers[0]?'晶核发现 · '+pending[0].a+'/'+pending[0].h:m.wakeLeft?'眠月苏醒 · 三星发现 '+(3-m.wakeLeft)+'/2':pendingGold?'三连发现 · '+pending[0].l+'星':'出锅'
  popup('<h2>'+title+'</h2><p>选择一张随从</p>'+pending.map((u,j)=>`<div class=entry>${entry(u,false)}<button class=cta onclick="discover(${j})">选择${cardName(u)}</button></div>`).join(''),true)
  return
 }
 if(m.justPlayed){
  const el=app.querySelector('.board [data-slot="'+m.justPlayed.slot+'"]')
  if(el?.querySelector('.s-cry')&&!reduced()){
   pulseKeyword(el,'cry',0);spark(el,'#ffc255',60)
  }
  m.justPlayed=null
 }
}
// Preview the same rank and working condition that the recipient will use.
function skillRows(ids,recipient,source){
 const preview={...recipient,skills:[...new Set([...recipient.skills,...ids])]}
 if(source)preview.ranks=Object.fromEntries(ids.filter(id=>id!==recipient.id).map(id=>[id,skillRank(source,id)]))
 return ids.map(id=>{
  const own=has(recipient,id)
  const gold=id>=93?skillRank(preview,id)===2:preview.z===2
  // Only the separate keyword choice transfers printed keyword flags.
  let effect=skillText(preview,id).replace(/^金色 · /,'')
  const first=effect.split('。')[0]
  if(first.split('、').every(word=>Object.values(keys).includes(word)))
   effect=effect.slice(first.length+1)||'仅有自带关键词，技能项无额外效果。'
  if(id===98&&effect.startsWith(rows[98][6][4]))effect=effect.slice(rows[98][6][4].length)
  return '<span class="skillRow"><strong>'+(gold?'金色 · ':'')+names[id]+(own?'（已有，不叠加）':'')+'</strong><span>'+effect+'</span></span>'
 }).join('')
}
function boneSkills(bone){
 if(!bone.技能?.length)return ''
 // Before a target is chosen, show the base version. A bone carries no rank.
 return skillRows(bone.技能,{id:-1,skills:[],z:1})
}
function boneText(r){
 return Object.entries(r).map(([k,v])=>k==='种族'?v.map(t=>tribes[t]).join('、'):k==='技能'?v.map(i=>names[i]).join('、'):k==='关键词'?v.map(i=>keys[i]).join('、'):k+'+'+v).join(' ')
}
let takeOption
function options(title,items,label,n,done,selected=[]){
 if(!items.length){popup('<h3>'+title+'</h3><p>无有效目标</p>');return}
 takeOption=i=>{
  if(i>=0)selected.push(items[i])
  if(i<0||selected.length===Math.min(n,items.length)){info.close();done(selected)}
  else options(title,items,label,n,done,selected)
 }
 popup('<h3>'+title+' · 已选 '+selected.length+'/'+Math.min(items.length,n)+'</h3>'+items.map((x,i)=>selected.includes(x)?'':'<button class=entry onclick="takeOption('+i+')">'+label(x)+'</button>').join('')+(selected.length?'<button onclick="takeOption(-1)">完成选择</button>':''))
}
function boneMenu(i){
 const bone=m.bones[i]
 options('贴附 '+boneText(bone)+boneSkills(bone),m.b.filter(v=>canAttach(m,v)),x=>{
  const parts=boneRecipients(m.b,x)
  const preview=bone.技能?.length?'<span class="attachedSkills">贴附效果'+skillRows(bone.技能,x)+'</span>':''
  if(parts.length===1)return '单体'+entry(x,false)+preview
  const skill=bone.技能?.length?'技能仅给第 '+(x.slot+1)+' 格 · 其余':''
  return skill+'缝合共享 · 第 '+parts.map(v=>v.slot+1).join('、')+' 格'+entry(x,false)+preview
 },1,([x])=>{attach(m,i,x);draw()})
}
function ability(id){
 const u=m.b[sel]
 if(id===69){
  if(handFull(m))return popup('<p>手牌已满，请先腾出一格。</p>')
  activate(m,u,id,[u]);sel=null;draw();return
 }
 if(id===91||id===92){
  if(!targets(m,u,id).length)return popup(id===92?'<p>手牌已满，请先腾出一格让鱼人回手。</p>':'<p>请先腾出一个阵容空位。</p>')
  activate(m,u,id,[u]);sel=null;draw();return
 }
 if(id===58)return options('踹下深渊 · 选择其他非金色友军（巨兽除外）'+(handFull(m)?'（手满，仅可消灭非鱼人）':''),targets(m,u,id),v=>'第 '+(v.slot+1)+' 格 · '+(nativeType(v,3)?'回手':'消灭')+entry(v,false),1,list=>{
  activate(m,u,id,list);sel=null;draw()
 })
 if(id===90){
  return options('吞噬 · 选择其他友军或酒馆随从',targets(m,u,id),v=>(m.b.includes(v)?'友方第 '+(v.slot+1)+' 格':'酒馆商品')+entry(v,false),1,list=>{
   activate(m,u,id,list);sel=null;draw()
  })
 }
 if(id===41){
  const [left]=targets(m,u,id)
  if(!left)return popup('<p>酒馆没有可捕猎的随从。</p>')
  return options('最左侧 · '+names[left.id]+'（第 '+(left.slot+1)+' 格）捕猎',m.shop,x=>entry(x,false),u.z,opts=>{
   activate(m,u,id,[left],opts);sel=null;draw()
  })
 }
 options(names[id]+(id===5?' · 选择其他友方元素':' · 选择友军'),targets(m,u,id),x=>entry(x,false),id===34?u.z:1,list=>{
  const apply=opts=>{activate(m,u,id,list,opts);sel=null;draw()}
  if(id===33){let r=parts(list[0]);options('选择保留项',Object.keys(r),k=>k==='技能'?'技能 · 基础效果'+boneSkills(r):boneText({[k]:r[k]}),u.z,apply)}
  else apply([])
 })
}
const prizeInfo=k=>prizes[Math.floor(k/100)][k%100]
function questStrip(progress=m.progress,replayOnly=false){
 if(!m.rewards.length)return ''
 const cards=m.rewards.map(k=>{
  const task=tracks[k],n=progress[k]||0
  if(replayOnly&&!task)return ''
  let detail=''
  if(task){
   const [label,goal,to,count]=task
   const once=[602,604,608].includes(k)
   const done=Math.floor(n/goal),current=once?Math.min(n,goal):n%goal
   const extra=to&&round<9?(n>=goal*count?' · ★ T9 已解锁':' · 进阶 '+n+'/'+goal*count):''
   detail='<small>'+label+' '+current+'/'+goal+(once?(done?' ✓':''):' · 完成 '+done+' 次')+extra+'</small><progress max="'+goal+'" value="'+current+'"></progress>'
  }
  const previous=m.shownProgress?.[k]||0
  const completed=task&&Math.floor(n/task[1])>Math.floor(previous/task[1])&&!replayOnly
  if(!replayOnly)(m.shownProgress??={})[k]=n
  return '<button class="'+(completed?'questDone':'')+'" '+(replayOnly?'disabled':'onclick="showPrize('+k+')"')+'>✦ '+prizeInfo(k)[0]+detail+'</button>'
 }).join('')
 return cards?'<div class=questStrip>'+cards+'</div>'+(!replayOnly&&m.payouts.length?'<small>有 '+m.payouts.length+' 份奖励待领取，腾出手牌位自动领取。</small>':''):''
}
function prizeBody(k){
 const [name,desc]=prizeInfo(k),i=prizeType(k%100)
 const track=tracks[k]
 const goal=track?.[2]&&round<=9?'<p>第9轮选奖前累计'+track[0]+track[1]*track[3]+'次，保底出现「'+prizeInfo(track[2])[0]+'」。</p>':''
 const extra=k===904?'<p>利爪30%得攻击，血肉30%得生命，脏器30%各得一半（向上取整）。兽骨6%得+2/+2和随机防御关键词，兽魂4%得风怒。</p>':k===604?'<p>'+preyTable.slice(1).map(([n,a,h])=>n+' '+a+'/'+h).join(' · ')+'</p>':''
 const kind=[601,605,607,610,611,905].includes(k)?'循环任务':k===608?'任务':'被动'
 return `<small style="color:${accents[i]||'#ffd781'}">✦ T${Math.floor(k/100)} · ${i===4?'通用':tribes[i]} · ${kind}${round===9&&guaranteed(m)===k?' · ★ 进阶':''}</small><h3>${name}</h3><p>${desc}</p>${goal}${extra}`
}
function showPrize(k){popup(prizeBody(k))}
function rewardMenu(){
 popup(`<h2>第 ${round} 回合 · 选择一份奖励</h2><p>体系与通用各两张，选一张保留至终局。</p>
 <div class=prizegrid>${m.offer.map(k=>`<button style="--edge:${accents[prizeType(k%100)]}" onclick="takePrize(${k})">${prizeBody(k)}</button>`).join('')}</div>`,true,true)
}
function takePrize(k){
 if(!m.offer.includes(k))return
 claim(m,k);info.close();draw()
}
function targetDialog(job){
 const {source,valid}=job
 const modes=choicesById[source]||[source===60?'踹下深渊':'选择']
 if(source===72){
  const targets=valid.map((v,i)=>m.b.includes(v)?
   `<button class="entry cta" onclick="resolveTarget(${i})">第 ${v.slot+1} 格 · ${cardName(v)}　${v.a}/${v.h}　${v.guard?'移除嘲讽 +2/+0':'获得嘲讽 +0/+2'}</button>`:'').join('')
  if(targets)return popup('<h2>矛盾大师 · 选择随从</h2>'+targets,true)
 }
 const buttons=valid.map((v,i)=>m.b.includes(v)?
  '<div class=entry>第 '+(v.slot+1)+' 格 · '+cardName(v)+'　'+v.a+'/'+v.h+' '+modes.map((label,j)=>'<button class=cta onclick="resolveTarget('+i+','+j+')">'+(source===60?(nativeType(v,3)?'回手':'消灭'):label)+'</button>').join(' ')+'</div>':'').join('')
 if(!buttons){m.prompts.shift();draw();return}
 popup('<h2>'+names[source]+' · 选择目标</h2><p>'+skillText(job.actor||unit(source),source)+'</p>'+buttons,true)
}
function resolveTarget(i,mode){
 const job=m.prompts.shift()
 info.close()
 if(job.source===12&&m.b.includes(job.valid[i]))shareBuff(m.b,job.valid[i],job.n)
 else if(job.source===60)ambush(m,job.actor,job.valid[i])
 else neutralTarget(m,job.source,job.valid[i],mode)
 sel=null;draw()
}

function promotionText(u){
 return '开工 '+u.task+'/'+robotGoal(u)+' · '+(robotReady(u)?(m.g<promotionCost?'已达标 · 金币不足':'可晋升'):'再开工 '+(robotGoal(u)-u.task)+' 次升至★'+(u.l+1))
}
function starClass(v){
 if(!busy&&(canHug(m,v)||v.id===50&&m.b.some(w=>canHug(m,w))))return 'hugReady '+(mastered(v)?'mastered ':'')
 return mastered(v)?'mastered ':''
}
function hugDunbu(){
 const u=m.b[sel]
 if(busy||!embrace(m,u))return
 draw()
 const scene=document.createElement('div')
 scene.className='starScene cuddle'
 scene.innerHTML='<div class="starHalo"></div><div class="starEmblem">'+cardArt(110,true)+'<b>♥ 暮星感到快乐 ♥</b><small>摸鱼结束，快乐永久保留。</small></div>'
 app.append(scene)
 setTimeout(()=>scene.remove(),1750)
}
const actionNames={5:'熔炼',21:'处决',24:'赋予脆弱',32:'处决',33:'粉碎',34:'恢复',41:'捕猎',69:'回手',90:'吞噬',91:'召唤祭品',92:'踹下深渊',58:'踹下深渊'}
function cardActions(u){
 const robot=u.t===5?robotAction(u):''
 const skills=u.skills.filter(id=>id in costs).map(id=>{
  const used=u.used.includes(id),fee=cost(m,id)
  return `<button class=cta onclick="ability(${id})" ${used||m.g<fee?'disabled':''}>${actionNames[id]||names[id]} · ${used?'本轮已用':fee+'费'}</button>`
 }).join('')
 return robot+skills
}
function robotAction(u){
 if(u.id===110&&!u.happy)return canHug(m,u)?'<button class="cta hugButton" onclick="hugDunbu()">♥ 拥抱墩布 · 0费</button>':''
 return (robotReady(u)?'<button class=cta onclick="offerPromotion()"'+(m.g<promotionCost?' disabled':'')+'>晋升 · '+promotionCost+'费</button>':'')
}
function offerPromotion(){
 const u=m.b[sel]
 if(busy||!u||!robotReady(u)||m.g<promotionCost)return
 const plans=promotionPlans(m,u),limit=promotionCount(m)
 const heading='<h2>'+cardName(u)+' · 晋升至 '+(u.l+1)+' 星 · '+promotionCost+'金</h2>'
 let shown=plans
 window.pickUpgrade=j=>{
  const plan=shown[j]
  if(busy||!plan||!info.open||m.b[sel]!==u||!robotReady(u))return
  if(plan.extras.length){
   shown=extraPlans(plan)
   popup(heading+'<p>晋升教官 · 已选 '+cardName(plan.v)+' 和'+plan.keep[0]+'，再选一项。下方显示最终效果。</p>'+
    '<button onclick="showUpgrades()">返回原方案</button>'+shown.map(renderPlan).join(''),true,true)
   return
  }
  if(!promoteRobot(m,u,plan.v,plan.keep))return
  sel=m.b.includes(plan.v)?m.b.indexOf(plan.v):null
  info.close();draw()
 }
 function renderPlan({v,keep},j){
   const preview=unit(v.id)
   applyInheritance(u,preview,keep)
   imprint(m,preview)
   if(prize(m,612))buff(preview,2)
   const flags=Object.keys(keys).filter(k=>u[k]&&!v[k]).map(k=>keys[k])
   const notes=keep.map(k=>k==='身材'?'身材与种族 +'+u.a+'/+'+u.h:k==='关键词'?'关键词 · '+(flags.join('、')||'无新增'):'技能 ×'+u.skills.length)
   const triple=copies(m,v).length>=2
   const base={...v,a:preview.a,h:preview.h,extraTypes:preview.extraTypes}
   const extra=shown!==plans?'<span class="extraLabel">额外继承 · '+keep[1]+'</span>':''
   return '<button class="entry upgradePlan" onclick="pickUpgrade('+j+')">'+extra+'<span class="keepLabel">继承 · '+notes.join(' ＋ ')+'</span>'+
    (triple?'<span class="tripleWarn">★ 晋升后立即三连</span>':'')+entry(base)+
    (keep.includes('技能')?skillRows(u.skills,v,u):'')+'</button>'
 }
 window.showUpgrades=()=>{
  shown=plans
  const title=limit===3?'金色晋升教官 · 全部继承':limit===2?'晋升教官 · 先选方案，再自选一项继承':'选择一套立即晋升'
  popup(heading+'<p>'+title+'。原位替换，不触发战吼。</p>'+plans.map(renderPlan).join(''),true,true)
 }
 showUpgrades()
}

// Keep progress on the card even when narrow screens hide the tribe line.
function jobStatus(v){
 return v.idle?'摸鱼 · '+jobSpec(v)[3]+' '+v.count+'/'+jobSpec(v)[1]:'已开工'
}
function jobMeter(u){
 const battle=u.idle!==undefined
 if(!battle&&u.t!==5)return ''
 if(!battle&&masteryGoal(u))return '<span class="giantProgress robotProgress"><small>'+masteryText(u)+'</small><progress max="'+masteryGoal(u)+'" value="'+u.task+'"></progress></span>'
 const goal=battle?jobSpec(u)[1]:robotGoal(u)
 const ready=battle?!u.idle:robotReady(u)
 const done=ready?goal:battle?u.count:u.task
 const label=ready?(battle?'已开工':'可晋升'):(battle?'摸鱼':'升')+done+'/'+goal
 return `<span class="giantProgress robotProgress ${ready?'done':''}"><small>${label}</small><progress max="${goal}" value="${done}"></progress></span>`
}
function jobList(board,mode='shop',command=0){
 const jobs=board.filter(v=>mode==='shop'?v.t===5:jobSpec(v))
 if(!jobs.length&&!command)return ''
 if(mode==='battle'){
  const idle=jobs.filter(v=>v.idle).length
  return '<div class=shift><b>摸鱼 '+idle+'</b><b>开工 '+(jobs.length-idle)+'</b>'+
   (command?'✦ 暮星指挥'+(command>1?' · 成长 ×'+command:''):'')+'</div>'
 }
 const lines=jobs.map(v=>{
  const ready=mode==='shop'?robotReady(v):mode==='report'?v.worked:!v.idle
  const detail=mode==='shop'?'摸鱼至 '+jobSpec(v)[3]+(v.l<5?' · '+promotionText(v):' · '+masteryText(v)):
   (v.worked?'已开工':'未开工')+(v.t===5&&v.l<5?' · 晋升 '+v.from+'→'+v.task+'/'+robotGoal(v):masteryGoal(v)?' · 精通 '+v.from+'→'+v.task+'/'+masteryGoal(v)+(mastered(v)?' ◆':''):'')
  return `<div class="${ready?'ready':''}"><b>${v.slot+1} · ${cardName(v)}</b> ${detail}</div>`
 })
 const title={shop:'每次摸鱼跳过攻击，本场 +星级/+星级。每战首次额外获得一个随机本场关键词。首次摸鱼前自行开工，永久 +星级/+星级（暮星指挥除外）。',report:'开工与晋升 · 精通'}[mode]
 return '<div class="jobList"><b>'+title+'</b><div>'+lines.join('')+'</div></div>'
}

// Only permanent tribes count. The sandboxed offline game delegates storage to its launcher.
const tribeNotes={
 0:'元素能强化酒馆里的商品。把手牌中的晶核拖给场上元素，永久提高攻击和生命。',
 1:'有些亡灵战死会留下残骸。打开残骸栏，选一份残骸，再选场上的亡灵贴附。',
 2:'野兽讲究站位。协击能跟着队友进攻，援护能替队友挡伤害，留意左右邻居。',
 3:'留在手牌的鱼人也能成长或登场支援。「踹下深渊」可让鱼人强化并回手。',
 5:'摸鱼会跳过攻击，换来本场成长。满足卡上条件就能开工，攒够进度可花 1 金晋升。'
}
const tribeMask=tribeIds.reduce((mask,t)=>mask|(1<<t),0)
const tribeKey='dusk-tribes-v1'
let metTribes=0
try{metTribes=Number(localStorage.getItem(tribeKey))&tribeMask}catch{}
window.addEventListener('message',event=>{
 if(event.source===parent&&event.data?.type===tribeKey&&Number.isInteger(event.data.mask))
  metTribes|=event.data.mask&tribeMask
})
function readIntro(){
 const note=app.querySelector('.tribeIntro')
 if(note)popup('<h3>初识种族</h3><div class=tribeIntro>'+[...note.children].slice(1).map(d=>d.outerHTML).join('')+'</div><p>以后可在「玩法」查看五族入门。</p><button class=cta onclick="info.close();dismissIntro()">知道啦</button>')
}
function dismissIntro(){
 app.querySelector('.tribeIntro')?.remove()
 app.querySelector('.readIntro')?.remove()
}
function introduceTribes(units,practice=false){
 const owned=new Set(units.filter(u=>!u.core).flatMap(permanentTypes))
 const fresh=tribeIds.filter(t=>owned.has(t)&&!(metTribes&(1<<t)))
 if(!fresh.length)return ''
 for(const t of fresh)metTribes|=1<<t
 try{localStorage.setItem(tribeKey,metTribes)}catch{}
 if(parent!==window)parent.postMessage({type:tribeKey,mask:metTribes},'*')
 const text=fresh.map(t=>`<div><b style="color:${accents[t]}">初识${tribes[t]}</b>　${tribeNotes[t]}</div>`).join('')
 if(practice)return '<div class="tribeIntro">'+text+'</div>'
 let note=app.querySelector('.tribeIntro')
 if(!note){
  note=document.createElement('div')
  note.className='tribeIntro'
  note.setAttribute('role','status')
  note.innerHTML='<button aria-label="收起种族提示" onclick="dismissIntro()">×</button>'
  app.querySelector(".boardActions").before(note)
 }
 note.insertAdjacentHTML('beforeend',text)

}
