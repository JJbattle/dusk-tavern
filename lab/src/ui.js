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
  <div class='tripleSub'>三张普通随从正在汇聚</div>
  <div class='tripleSources'>${cards.map((v,i)=>`<div class='tripleSource' style='--source-index:${i}'><span>${'★'.repeat(v.tier||event.tier||1)}</span>${cardArt(v.id,v.evolved)}<b>${v.name||cardName(v)}</b></div>`).join('')}</div>
  <div class='tripleBurst' aria-hidden='true'>✦</div>
  <div class='tripleGoldCard'><span class='tripleGoldLabel'>GOLDEN · 金色</span>${cardArt(event.id)}<strong>${event.name||names[event.id]}</strong><small>三连完成</small></div>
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
let heroChoices
function choose(){
 busy=false;sel=null
 heroChoices=sample(heroes.slice(0,9).map((_,i)=>i),3)
 renderLobby()
}
function renderLobby(){
 app.innerHTML=`<header>${brand}<i></i>${extras()}</header>
 <div class=lobby><section><div><small class=over>暮星酒馆　/　四族试验场</small><h2>选择英雄 · 三选一</h2></div><i></i>
 <div class=level><small>7 名 AI</small>${levels.map((s,i)=>`<button class="${difficulty===i?'chosen':''}" aria-pressed="${difficulty===i}" onclick="difficulty=${i};renderLobby()">${s}</button>`).join('')}</div></section>
 <div class=heroes>${heroChoices.map(i=>`<button onclick="start(${i})" style="--edge:${['#ff975f','#75e1ec','#bfabff','#fec374','#eb8ec9','#ffda80','#91ccff','#9aedd4','#c398fa'][i]}"><div class=portrait>${heroArt(i)}</div><div><b>${heroes[i]}</b><small>${['四族成长','时间回溯','星级强化','三味炖锅','战场拾遗','种族投资','元素采购','等阶换形','延迟储金'][i]}</small><p>${powers[i]}</p></div></button>`).join('')}</div>
 <section class=routes><b>查看流派</b>${tribes.map((t,i)=>`<button onclick="book(${i})" style="color:${accents[i]}">${t}</button>`).join('')}<i></i><small><button class=cta onclick="start(9)">全员白板 · ${defs.length} 张</button></small></section></div>`
}
function help(){
 popup(`<h2>酒馆指南</h2>
 <p>与 7 名 AI 对战，${startingHealth} 点生命，最后存活获胜。每轮基础金币增加 1，最多 10，普通余钱不结转。</p>
 <p>悬停或按住卡牌可查详情。开始移动即可拖拽。</p><p>卡框星数代表等级，橙色为元素，紫色为亡灵，绿色为野兽，蓝色为鱼人，金色边框为中立随从。金色随从保留种族边框。</p><p>第 6 和 9 轮各选四张奖励之一。根据场上与手牌抽两张体系奖励，再抽两张通用奖励。两轮效果叠加，持续到本局结束。</p><h3>招募和手牌</h3><p>拖动商品头像到手牌，通常支付 3 金，深渊侍从只需 2 金。再把手牌拖到阵容空位，战吼此时触发。拖动场上随从换位，拖回酒馆出售。点击也能查看详情和操作。战斗按七格站位，空格不压缩。</p>
 <p>场上最多 7 只。手牌与场上一起计算，按入手先后，每三张同名普通随从自动合成一张金卡回手。换位不改变顺序。战斗中凑齐的在战后合成。金卡保留三张的属性加成，首次从手牌上阵时从三张比当前酒馆高一星的不同随从中发现一张（最高五星），然后触发战吼。</p>
 <p>手牌最多10张，晶核也占位，单枚可拖到场上友方元素永久增加攻血。三枚自动发现不高于酒馆星级的元素，攻血取三枚总和，选中后加入手牌。点击场上主动随从，再点技能选目标。残骸可直接点击贴附。脆弱随从在最后一次战死或被友方处决时永久离场。战斗冻结使伤害输出和承受各减半，跳过下一次主动攻击并解冻。坚韧减伤2，至少受1点。</p><h3>酒馆</h3><p>普通商品按单卡权重抽取，一至五星权重为 15、15、13、11、9。各玩家独立抽取，其他人购买不影响你的商店。发现奖励另算。</p><p>一至五星分别提供 3、4、4、5、5 个四族商品位，另有一个中立位。中立无固有种族，原初融合怪例外。金色中立基础身材翻倍，技能变化见图鉴。升二星和四星时立即上架一个新随从，保留原商品。已买走的空位等刷新或下轮补齐。</p><p>升星费用每轮降 1。冻结保留剩余随从，下轮按最新星级补齐空位，随后自动解冻。手动刷新消耗 1 金，优先用免费次数。逆时客每回合只可恢复当轮最近一次完整商店。</p>
 <h3>浪潮与深渊</h3><p>鱼苗在手中成长9次，进化为鱼人侠后停止自身成长，战斗中自动补位。深渊祭品为无种族随从，可出售、三连或把自己踹下深渊。己方场上、手牌和当前酒馆里的每只深海巨兽永久获得目标的攻击与生命。鱼人回手并永久+1/+1，非鱼人消灭并使场上友方鱼人永久+2/+2。不能踹深海巨兽。巨兽可花4金回手，本轮下次主动刷新时吞噬剩余商品，永久获得全部攻血，金色翻倍。</p><h3>亡灵被动</h3><p>每有友方亡灵死亡，其余存活友方亡灵永久 +1 攻击。复生前后死亡各算一次，脆弱随从每次战死留下 1 份残骸，复生后再次战死共得 2 份。</p><h3>自动战斗</h3><p>招募结束从左向右触发回合结束效果，再结算手牌，之后进入战斗。人数多者先攻，同数随机，双方轮流从左往右攻击。优先攻击有嘲讽的随从，双方同时造成伤害。圣盾抵挡一次伤害。先结算亡语，再结算复生。召唤和复生最多补到 7 只。</p>
 <p>败者扣除胜者酒馆星级与剩余随从星级之和，${stageRule}。第 19 轮起平局各扣 5。人数为奇数时，随机一人对阵淘汰镜像。点击战报可回看，回看不重复结算。</p>
 <h3>常用关键词</h3>${keywordRows(["战吼","亡语","风怒","脆弱","烈毒","复生","圣盾","嘲讽"])}<button class=cta onclick="book()">浏览随从图鉴</button>`)
}
function entry(u,detail){
 const d=defs[u.id]
 return `<div class=preview data-book="${u.id}" style="--edge:${accents[u.t]}"><span class="miniFrame tier${u.l}">${trim(u.l)}${cardArt(u.id,u.evolved)}</span><div><b>${u.z===2?'金色 · ':''}${cardName(u)}</b>　<small>${'★'.repeat(u.l)} · ${tribes[u.t]}　</small><strong>⚔ ${u.a}　<span class=hp>♥ ${u.h}</span></strong><p>${rich(textFor(u))}</p>${detail&&u.z===1?'<small class=gold>金色　'+d.gold+'</small>':''}</div></div>`
}
function book(t=0){
 const labels=tribes
 popup(`<h2>随从图鉴</h2><section class=tabs>${labels.map((s,j)=>`<button class="${t===j?'chosen':''}" onclick="book(${j})">${s}</button>`).join('')}</section>
 <p>${paths[t]||'骨仆和小爪兽只在战斗出现；鱼苗和火花可加入手牌并打出。衍生物不会被影猎手复制。'}</p>
 <div class=book>${defs.filter(d=>d.t===t).map(d=>entry(unit(d.id),true)).join('')}</div>`,false,true)
}
function inspect(zone,i){
 const u=m[zone]?.[i];if(!u||busy)return
 if(lockedCard(u))return popup(entry(u,true)+'<p>投资锁定中，还剩 '+(u.unlockRound-round)+' 轮，第 '+u.unlockRound+' 轮可用。</p>')
 if(u.core){
  const targets=m.b.filter(v=>isElement(m,v))
  popup(`<h3>元素晶核 · +${u.a}/+${u.h}　${m.reserve.filter(v=>v.core).length}/3</h3><p>${gloss.晶核}</p>`+
   (targets.length?targets.map(v=>`<button class=entry onclick="useCore(${i},${v.slot})">贴给第 ${v.slot+1} 格 · ${cardName(v)}　${v.a}/${v.h} → ${v.a+u.a}/${v.h+u.h}</button>`).join(''):'<p>场上暂无可贴附的元素。</p>'))
  return
 }
 const shop=zone==='shop',off=shop?m.g<price(u)||m.reserve.length>=10:!canPlay(m,u)
 const label=shop?(m.reserve.length>=10?'手牌已满':m.g<price(u)?'金币不足':'购买到手牌 · '+price(u)+' 金'):off?'阵容已满':u.tripleReward?'上阵并发现一张'+Math.min(5,m.l+1)+'星随从':'打出到首个空位'
 popup(`<h3>${shop?'酒馆商品':'我的手牌'}</h3>${entry(u,true)}<p>${shop?'购买后进入手牌，打出时才会触发战吼。':'也可直接将手牌拖到指定格。'}</p><button class=cta onclick="info.close();act('${shop?'buy':'deploy'}',${i})" ${off?'disabled':''}>${label}</button>`)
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
  if(k==='buy')buy(m,m.shop[i])
  if(k==='deploy')deploy(m,i)
  if(k==='sell'&&u)sell(m,sel)
  if(k==='up')up(m)
  if(k==='roll')refresh(m)
  if(k==='freeze')freeze=!freeze
  if(k==='cook')cook(m,i)
  if(k==='spell')cast(m,u)
  if(k==='rewind')rewind(m)
  if(k==='stars')stars(m)
  if(k==='mark')markTribe(m,i)
  if(k==='change')change(m,sel,i===1,i===2)
  if(k==='rest'){if(rest(m))fight();return}
  if(!['spell','freeze','mark','roll','up'].includes(k))sel=null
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
 tribes.slice(0,4).map((name,t)=>`<span style="color:${accents[t]}">${name} ${p.steps[t]%3}/3　+${runeBonus(p.steps[t])}</span>`).join(''),
 btn(p.rewound?'本轮已回溯':'回溯 ◉ 1','rewind',p.rewound||!p.g),
 btn('强化 ×'+p.charges+' ◉ 2','stars',lock||!p.b.length||p.g<2),
 '<button onclick="potOrHand(true)" '+(lock||!p.shop.length?'disabled':'')+'>入锅 '+p.pot.length+'/3</button>',
 tribes.slice(0,4).map((t,i)=>btn((p.mark===i?'✓ ':'')+t+(p.mark==null?' ◉1':''),'mark',p.mark==null&&p.g<1,i)).join(''),
 '下轮 '+(tribes.map((t,i)=>p.invest[i]?t+' +'+p.invest[i]:'').filter(Boolean).join(' ')||'暂无投资'),
 (p.l===5?'元素发现 ':'元素减费 ')+p.bought%3+'/3'+(p.snowDue?' · 腾出手牌领取':''),
 p.l>=3?btn('同星发现','change',lock||u?.z!==1)+(p.l===5?btn('升星发现','change',lock||u?.z!==1||u.l>=5,2):''):btn('换形保留攻血','change',lock||u?.z!==1,1)+btn('换形重置','change',lock||u?.z!==1),
 btn('休整 ◉ 1 · 存 '+Math.max(0,p.g-1)+' 金','rest',!canRest(p)),''
 ][h]
 return `<div class="power hero${h}">
 <div class=heroName>${heroArt(h)}<div><b>${heroes[h]}</b><small><span class=hp>♥ ${p.h}</span>　★ ${p.l}</small></div></div>
 <div class=wallet><b class=money aria-live="polite">◉ ${p.g} 金币</b><small>第 ${round} 回合</small></div>
 <div class=heroActions>${extra}</div>
 <p>${powers[h]}</p><button class=readPower onclick="popup('<h2>'+heroes[m.hero]+' · 英雄技能</h2><p>'+powers[m.hero]+'</p>')">技能说明</button>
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
  return v?`<button data-hand="${i}" data-index="${idx}" class="held ${v.z===2?'goldHand ':''}tier${v.l}" style="--edge:${accents[v.t]}" ${action}>${trim(v.l)}${effects(v)}<b>${v.z===2?'金 ':''}${'★'.repeat(v.l)}</b>${cardArt(v.id,v.evolved)}<strong>${state||(v.id===55&&!v.evolved?'鱼苗 '+(v.fryGrowth||0)+'/9':cardName(v))}</strong><small>${v.a} / ${v.h}</small></button>`:`<span class=vacant data-hand="${i}" aria-label="空位 ${i+1}">${String(i+1).padStart(2,'0')}</span>`
 }).join('')
}
function cards(a,shop=false){
 return (shop?a:positions.map(k=>atSlot(a,k))).map((u,k)=>{
 if(!u)return `<div class=slot data-slot="${k}" aria-label="空位 ${k+1}">${k+1}</div>`
 const i=a.indexOf(u)
 const d=defs[u.id],c=accents[u.t],golden=u.z===2
 const badge=(shop&&u.id===91?"2金":"")+(!busy&&!shop&&u.skills.some(k=>k in costs&&!u.used.includes(k))?"◆":"")+(shop&&copies(m,u).length===2?'三连':'')
 const giantProgress=!shop&&a===m.b&&u.id===12?`<span class="giantProgress ${(m.trades||0)>=6?'done':''}" aria-label="本回合元素买卖进度 ${Math.min(6,m.trades||0)}/6${(m.trades||0)>=6?'，已达成':''}"><small>${(m.trades||0)>=6?'✓ 已达成':'元素买卖'} ${Math.min(6,m.trades||0)}/6</small><progress max="6" value="${Math.min(6,m.trades||0)}"></progress></span>`:''
 return `<button ${u.revive?'data-revive="1"':''} ${u.covered?'data-cover="1"':''} data-reason="${u.reason||''}" ${shop?'data-shop="'+i+'"':'data-slot="'+k+'"'} data-index="${i}" class="card tier${u.l} ${u.a>=100||u.h>=100?'tallStats ':''}${golden?'gilt ':''}${u.role?u.role+(u.h<=0?' fallen':''):!shop&&!busy&&sel===i?'selected':''}" style="--edge:${c};--t:${c}44" onclick="${busy?'':shop?"inspect('shop',"+i+")":"act('select',"+i+")"}">${trim(u.l)}${effects(u)}<b>${'★'.repeat(u.l)} ${golden?'金':''}</b><em>${badge}</em>${cardArt(u.id,u.evolved)}${u.hit?'<span class=impact>'+u.hit+'</span>':''}${u.h<=0?"<span class=graveMark>"+(u.revive?'复生 · ♥1':u.id===50?'回窝':'阵亡')+"</span>":""}<strong>${cardName(u)}</strong><small>${tribes[u.t]}${shop?'':' · '+d.tag}</small>${shop?'<span class="rules">'+shopRules(u)+'</span>':''}${giantProgress}<div class=stats><span>⚔${u.a}</span><span class=hp data-before="♥${u.before??u.h}">♥${u.h}</span></div></button>`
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
  app.innerHTML=`${heroBar()}<div class="panel summary"><h1>眠月 · 第 ${round} 回合</h1><p>沉睡中，第三回合苏醒，连续两次从三张三星随从中选择一张加入手牌。前两回合不储存金币。</p><p>♥ ${m.h}　对手 · ${foe.n}</p><button class=cta onclick="fight()">沉睡迎战</button></div>`;return}
 const u=m.b[sel]
 app.innerHTML=`${heroBar()}
 <article><aside><div>♛　战局排名　<b>${players.filter(p=>p.h>0).length}/8</b></div>${players.slice().sort((a,b)=>b.h-a.h).map((p,i)=>`<div class="rank ${p===m?'me':p===foe?'next':''}" style="opacity:${p.h>0?1:.45}"><small>${i+1}</small>${heroArt(p.hero)}<div>${p.n}<br><small>${heroes[p.hero]}</small></div><i></i><small>★${p.l}</small><span class=hp>♥${Math.max(p.h,0)}</span></div>`).join('')}<p>7 名 AI　·　${levels[difficulty]}</p></aside>
 <div class=panel>
 ${questStrip()}
 ${m.huntLog.length?'<details class=huntLog><summary>🐾 '+m.huntLog.at(-1).split('　')[0]+' · 详情</summary>'+m.huntLog.join('<br>')+'</details>':''}
 ${m.due.map(d=>'<div class="line due">'+names[d.id]+' · '+(d.card==null?'随机三星随从':names[d.card])+'　'+(d.when>round?'还剩 '+(d.when-round)+' 轮 · 第 '+d.when+' 轮入手':'已到期 · 手牌满，下轮再领')+'</div>').join('')}
 ${diver(m)?'<div class="line due">巨兽潜伏 · 本轮下次主动刷新吞噬剩余商品　+'+mealStats(m,diver(m)).join('/+')+'</div>':''}
 <section class="line shopline"><b>★ ${m.l} 酒馆 <small>${m.shop.length}/${Math.max(m.shop.length,count(m))}</small></b><button onclick="act('up')" ${m.l===5||m.g<m.c?'disabled':''}>${m.l===5?'已满星':'升星 ◉ '+m.c}</button><i></i><button onclick="act('roll')" ${!m.g&&!m.free?'disabled':''}>⟳ 刷新 ${m.free?'免费 ×'+m.free:'◉ 1'}</button><button class="${freeze?'ice':''}" onclick="act('freeze')">❄ ${freeze?'解冻':'冻结'}</button></section>
 ${m.ledger.length?`<button class=rollHistory onclick="historyPopup()">${freeSummary()}　·　查看记录</button>`:''}

 <div class="row shop ${freeze?'frozen':''}">${cards(m.shop,true)||'<small>商品已售空</small>'}</div>
 <section class=line><strong>阵容 ${m.b.length}/7</strong>${(m.sacrifices||[...m.b,...m.reserve].some(v=>v.t===3))?'<small class=abyssCount>踹下深渊 '+m.sacrifices+' 次</small>':''}<button onclick="act('spell')" ${!u||!m.g||m.casts===2?'disabled':''}>法术 +1/+1 ◉ 1 (${2-m.casts})</button>${m.market?'<small>旋流·酒馆元素 +'+m.market+'/+'+m.market+'</small>':''}${m.heat?'<small>元素额外 +'+m.heat+'/+'+m.heat+'</small>':''}<i></i>${u?`<button onclick="act('sell')">出售 +${1} ◉</button>`:'对手　<b>⚔ '+foe.n+(ghostMatch?'的镜像':'')+' · '+heroes[foe.hero]+'</b>'}</section>
 ${[...m.b,...m.reserve,...m.shop].some(undead)?`<div class=undeadRule><b>亡灵被动</b> 每当友方亡灵死亡，其余存活友方亡灵永久 <strong>+${deathAttack(m.b)} 攻击</strong>${deathAttack(m.b)>1?'（含当前祭司，按阵亡后存活的祭司计算）':''}</div>`:''}
 <div class="row board">${cards(m.b)}</div>
 <section class=line>${(u?u.skills.filter(k=>k in costs).map(k=>`<button class=cta onclick="ability(${k})" ${u.used.includes(k)||m.g<cost(m,k)?'disabled':''}>${({69:'潜伏回手',91:'召唤祭品',92:'踹下深渊 · 自身',58:'踹下深渊'})[k]||names[k]} · ${u.used.includes(k)?'已用':cost(m,k)+' 金'}</button>`).join(''):'')}${m.bones.map((r,i)=>`<button onclick="boneMenu(${i})">贴附 · ${boneText(r)}</button>`).join('')}</section>
 <div class=commandRow><section class=hand><b>手牌 <small>${m.reserve.length}/10</small></b><div>${handSlots()}</div></section></div>
 <footer><span id=hint>${u?textFor(u)+'　拖动换位，拖回酒馆出售':hint||'拖到手牌购买，再拖到空格上阵。悬停或长按看详情。'}</span><i></i><button class=cta onclick="fight()">开始战斗 ▶</button></footer>
 <section class=tableLinks>${extras()}</section>
 <small>${freeze?'❄ 已冻结，下一轮保留剩余随从并补齐空位。':last}</small></div></article>`
 snowDiscover(m)
 previewStitch(m.b)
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
  const title=pending===job?.cards?(job.source==='snow'?'雪芯 · 发现元素':(job.source>=600?prizeInfo(job.source)[0]:names[job.source])+' · 发现'):pending===m.coreOffers[0]?'晶核发现 · '+pending[0].a+'/'+pending[0].h:m.wakeLeft?'眠月苏醒 · 三星发现 '+(3-m.wakeLeft)+'/2':pendingGold?'三连发现 · '+pending[0].l+'星':'出锅'
  popup('<h2>'+title+'</h2><p>选择一张加入手牌</p>'+pending.map((u,j)=>`<div class=entry>${entry(u,false)}<button class=cta onclick="discover(${j})">选择${cardName(u)}</button></div>`).join(''),true)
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
function boneText(r){
 return Object.entries(r).map(([k,v])=>k==='技能'?v.map(i=>names[i]).join('、'):k==='关键词'?v.map(i=>keys[i]).join('、'):k+'+'+v).join(' ')
}
let takeOption
function options(title,items,label,n,done,selected=[]){
 if(!items.length){popup('<p>暂无有效目标</p>');return}
 takeOption=i=>{
  if(i>=0)selected.push(items[i])
  if(i<0||selected.length===Math.min(n,items.length)){info.close();done(selected)}
  else options(title,items,label,n,done,selected)
 }
 popup('<h3>'+title+' · 已选 '+selected.length+'/'+Math.min(items.length,n)+'</h3>'+items.map((x,i)=>selected.includes(x)?'':'<button class=entry onclick="takeOption('+i+')">'+label(x)+'</button>').join('')+(selected.length?'<button onclick="takeOption(-1)">完成选择</button>':''))
}
function boneMenu(i){
 options('贴附 '+boneText(m.bones[i]),m.b.filter(v=>canAttach(m,v)),x=>{const parts=linkedParts(m.b,x);return (parts.length>1?'缝合共享 · 第 '+parts.map(v=>v.slot+1).join('、')+' 格':'单体')+entry(x,false)},1,([x])=>{attach(m,i,x);draw()})
}
function ability(id){
 const u=m.b[sel]
 if(id===69){
  if(handFull(m))return popup('<p>手牌已满，请先腾出一格。</p>')
  if(diver(m))return popup('<p>已有巨兽潜伏，请先主动刷新。</p>')
  activate(m,u,id,[u]);sel=null;draw();return
 }
 if(id===91||id===92){
  if(!targets(m,u,id).length)return popup(id===92?'<p>手牌已满，请先腾出一格让鱼人回手。</p>':'<p>请先腾出一个阵容空位。</p>')
  activate(m,u,id,[u]);sel=null;draw();return
 }
 if(id===58)return options('踹下深渊 · 选择其他非金色友军（巨兽除外）'+(handFull(m)?'（手满，仅可消灭非鱼人）':''),targets(m,u,id),v=>'第 '+(v.slot+1)+' 格 · '+(nativeType(v,3)?'回手':'消灭')+entry(v,false),1,list=>{
  activate(m,u,id,list);sel=null;draw()
 })
 if(id===63){
  if(handFull(m))return popup('<p>手牌已满，无法回手。请先腾出一个手牌格。</p>')
  return options('潮汐指挥官 · 选择回手的非金色友军',targets(m,u,id),v=>'第 '+(v.slot+1)+' 格 · 回手'+entry(v,false),1,list=>{
   activate(m,u,id,list);sel=null;draw()
  })
 }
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
 options(names[id]+' · 选择友军',targets(m,u,id),x=>entry(x,false),id===34?u.z:1,list=>{
  const apply=opts=>{activate(m,u,id,list,opts);sel=null;draw()}
  if(id===33){let r=parts(list[0]);options('选择保留项',Object.keys(r),k=>boneText({[k]:r[k]}),u.z,apply)}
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
 const kind=[601,605,607,610,905].includes(k)?'循环任务':k===608?'任务':'被动'
 return `<small style="color:${accents[i]||'#ffd781'}">✦ T${Math.floor(k/100)} · ${i===4?'通用':tribes[i]} · ${kind}${round===9&&guaranteed(m)===k?' · ★ 进阶':''}</small><h3>${name}</h3><p>${desc}</p>${goal}${extra}`
}
function showPrize(k){popup(prizeBody(k))}
function rewardMenu(){
 popup(`<h2>第 ${round} 回合 · 选择一份奖励</h2><p>根据阵容与手牌抽取两张体系奖励，另有两张通用奖励。选中后本局持续生效。</p>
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
 popup('<h2>'+names[source]+' · 选择目标</h2><p>'+defs[source].normal+'</p>'+buttons,true)
}
function resolveTarget(i,mode){
 const job=m.prompts.shift()
 info.close()
 if(job.source===60)ambush(m,job.actor,job.valid[i])
 else neutralTarget(m,job.source,job.valid[i],mode)
 sel=null;draw()
}
