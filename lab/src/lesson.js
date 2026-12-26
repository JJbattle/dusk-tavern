// Fixed examples kept outside match state so leaving preserves the hero draw.
const lessonHistory=[]
function previousLesson(){
 lessonHistory.pop()
 lesson(...lessonHistory.pop())
}
function lesson(turn=1,step='goal'){
 if(step==='goal')lessonHistory.length=0
 if(lessonHistory.at(-1)?.[0]!==turn||lessonHistory.at(-1)?.[1]!==step)lessonHistory.push([turn,step])
 const second=turn===2
 const path=['shop','buy','hand','deploy','place',...(second?['swap','target']:[]),'ready','battle','hit','result']
 const index=path.indexOf(step)
 const back=lessonHistory.length>1?'previousLesson()':''
 const afterPlace=second?'swap':'ready'
 const card=(id,h=defs[id].h)=>`<span class="sample ${h?'':'out'}">${cardArt(id)}<span>★ ${names[id]}<br>⚔ ${defs[id].a}　♥ ${h||'阵亡'}</span></span>`
 const row=(title,body)=>`<div class=practiceRow><b>${title}</b>${body||'空'}</div>`
 const go=(label,next,t=turn)=>`<button class=cta onclick="lesson(${t},'${next}')">${label}</button>`
 let title,body,action=''
 if(step==='goal'){
  title='八位英雄，活到最后就赢'
  body=`<p>每人 40 血，每轮对阵一人。输了扣血，归零出局。</p>
  ${row('招募','花金币买随从，把他们放进阵容。')}
  ${row('战斗','随从自动交手，你只管看。')}
  ${row('结算','看谁掉血，再回酒馆补强阵容。')}
  <p>先练两轮，只算攻血。随时点 × 退出，英雄不会重抽。</p>`
  action=go('去酒馆招募','shop')+'<button onclick="practiceTrade(0, &quot;&quot;, true)">直接加练</button>'
 }else if(['shop','buy','hand','deploy','ready'].includes(step)){
  const shop=step==='shop'||step==='buy',ready=step==='ready'
  const recruit=card(second?1:37)
  const pick=(next)=>`<button class=pick data-drop="${shop?'hand':afterPlace}" onclick="lesson(${turn},'${next}')">${recruit}</button>`
  title=({shop:'把商品拖到手牌',buy:'确认购买，花 3 金',hand:'手牌拖到空位',deploy:'练习指定上阵位置',ready:'就位！可以开战啦'})[step]
  body=`<p>${!shop?ready?'看看下方的阵容。':'买好了！现在随从还在手里。':second?'你还剩 38 血，松果鼠满血归队。':'第一回合有 3 金币，正好够买松果鼠。'} </p>
  ${row('酒馆',shop?pick('buy'):'本次购买完成')}
  ${row('阵容',(ready?second?card(37)+recruit:recruit:(!shop?'<span class=landing data-land="'+afterPlace+'">第 '+(second?1:2)+' 格</span>':'')+(second?card(37):'')))}
  ${row('手牌',!shop&&!ready?pick('deploy'):shop?'<span class=landing data-land=hand>拖到这里</span>':'')}
  <p>金币 · ${(second?4:3)-(shop?0:3)}　${shop?'也可点亮起的牌，再点购买。':ready?'阵容里的随从会自动攻击。':'也可点手牌，跟我练一次选位。'}</p>`
  if(step==='buy')action=go('购买 · 3费','hand')
  if(step==='hand')body+=introduceTribes([defs[second?1:37]],true)
  if(step==='deploy')action=go('练习选位','place')
  if(ready)action=go('开战 ▶','battle')
 }else if(step==='place'){
  title='选一个空位上阵'
  body='<p>阵容有 7 个位置。实战点「上阵」会自动放入空位，拖动能指定位置。这里点亮起的格子。'+(second?'松果鼠还在第 2 格。':'只有一名随从时，放哪格都一样。')+'</p>'+
   row('阵容',go(second?'第 1 格':'第 2 格',second?'swap':'ready')+(second?card(37):''))+row('手牌',card(second?1:37))
 }else if(step==='swap'||step==='target'){
  title='让松果鼠先出手'
  const selected=step==='target'
  body='<p>我方从左向右出手。把松果鼠拖到微风精灵身上，或依次点这两张牌。</p>'+
   row('阵容',selected?'<button class=pick onclick="lesson(2,&quot;ready&quot;)">'+card(1)+'</button>'+card(37):'<span data-land=ready>'+card(1)+'</span><button class=pick data-drop=ready onclick="lesson(2,&quot;target&quot;)">'+card(37)+'</button>')
 }else if(step==='battle'||step==='hit'){
  const hit=step==='hit'
  title=hit?'双方同时受到伤害':'战斗自动进行'
  body=row(second?'小栗':'松露',card(19,hit?2:4))+row('你',card(37,hit?0:2)+(second?card(1):''))+
   '<p>'+(hit?'双方攻击都是 2，各扣 2 点生命。松果鼠生命归零，守墓人还剩 2 血。'+(second?'接下来守墓人攻击微风精灵，也会受到反击。':'你的阵容空了，这一场输了。'):
   second?'你有两名随从，比对方多，所以你先攻。双方交替攻击，各自从左往右出手，松果鼠先上。':'⚔ 是攻击，♥ 是随从生命。双方人数相同，随机决定谁先攻。这里放慢给你看，不用自己选目标。')+'</p>'
  action=hit?go(second?'看第二次交手':'看英雄结算','result'):go('看第一次交手','hit')
 }else{
  title=second?'你赢了！小栗掉 2 血':'你输了这一场，还能继续'
  body=row(second?'小栗':'松露',card(19,second?0:2))+row('你',card(37,0)+(second?card(1,1):''))+
   (second?'<p>微风精灵反击 3 点，自己剩 1 血。</p>':'')+
   `<p>赢家的酒馆 1 星 ＋ 存活的${second?'微风精灵':'守墓人'} 1 星 ＝ <b>2 点英雄伤害</b>。前 3 回合最多扣 4 点。</p>
   ${row(second?'小栗':'你','♥ 40 → 38')}
   <p>${second?'你还剩 38 血。正式开局从 40 血开始。':'松果鼠下轮满血归队，你会拿到 4 金。'}</p>`
  action=second?'<button onclick="practiceTrade()">加练酒馆操作</button> <button class=cta onclick="info.close()">去选英雄</button> <button onclick="lesson()">再练一次</button>':go('进入第 2 回合','shop',2)
 }
 const phase=step==='goal'?'两轮入门':(turn+' / 2 轮 · '+(step==='result'?'结算':index>=path.length-3?'战斗':index>=5?'站位':'招募'))
 showLesson(phase,title,body,action,back,second?11+index:1+index,22)
 if(step!=='goal')bindPracticeDrag(next=>lesson(turn,next))
}
// Short, independent situations using normal prices and no hero bonuses.
function practiceTrade(i=0,choice='',direct=false){
 const steps=[
  ['刷新','第 2 回合，买完微风精灵还剩 1 金币。想换一批商品，通常可以花 1 金币刷新。','刷新 · 1 金币'],
  ['冻结','刷新后剩 0 金币。新货里有松果鼠！冻结可以把剩下的商品保留到下回合。','冻结'],
  ['升星','第 3 回合拿到 5 金币，松果鼠还在。升星费用每回合降低 1，现在花 3 金币就能升到二星，之后有机会刷到二星随从。','升至二星 · 3 金币'],
  ['出售','还剩 2 金币，买松果鼠差 1 金币。把场上的微风精灵拖回酒馆，通常能卖 1 金币。','出售微风精灵'],
  ['买第二只','现在有 3 金币。你场上有一只松果鼠，买下第二只放在手牌。','购买松果鼠 · 3 金币'],
  ['凑齐三只','第 4 回合有 6 金币，酒馆又来了一只松果鼠。手牌和阵容里的同名普通随从一起计数。','购买第三只 · 3 金币'],
  ['三连成功','三只松果鼠自动合成一只金色松果鼠。打出金色随从，领取三连奖励。','上阵并发现'],
  ['三选一','你的酒馆是二星，所以这次能从三名三星随从里免费选一名加入手牌。'],
  ['晶核贴附',choice+'已加入手牌。接下来单独练习贴附。假设你手里有一枚 +2/+1 晶核，场上有 3/3 的微风精灵。','选中晶核 +2/+1'],
  ['选择元素','把右边的晶核拖给左边的微风精灵，或点下方按钮。','贴给微风精灵 · 3/3'],
  ['残骸贴附','微风精灵永久变成了 5/4。现在换一组练习，场上有一名守墓人，打开残骸栏，选一份残骸。','选择属性残骸 +1/+2'],
  ['选择亡灵','查看残骸保留的内容，再选择接收它的随从。这次只练习增加属性。','贴给守墓人 · 2/4'],
  ['练习完成','守墓人变成了 3/6。正式对局中，先看手上的金币和阵容，再决定招募、刷新还是升星。']
 ]
 const [title,body,label]=steps[i]
 const next=(name,d)=>`<button class=cta onclick="practiceTrade(${i+1},'${d?d.name:choice}',${direct})">${d?cardArt(d.id)+'<br>':''}${name}${d?'<br>'+d.a+' / '+d.h:''}</button>`
 const actions=i===7?defs.filter(d=>d.l===3&&d.t===0).slice(0,3).map(d=>next(d.name,d)).join(' '):
  label?next(label):'<button class=cta onclick="info.close()">去选英雄</button>'
 const piece=(id,stats='')=>`<span>${cardArt(id)}${names[id]}${stats}</span>`
 const mouse=piece(37),wind=piece(1),gold=piece(37,' · 金')
 const snapshot=[
  ['第 2 轮 · 1 金 · ★1','酒馆','换一批商品'],
  ['刷新后 · 0 金 · ★1','酒馆',mouse],
  ['第 3 轮 · 5 金 · ★1','已冻结',mouse],
  ['升星后 · 2 金 · ★2','阵容',mouse+wind],
  ['售出后 · 3 金 · ★2','阵容',mouse],
  ['第 4 轮 · 6 金 · ★2','阵容 + 手牌',mouse+mouse],
  ['购买后 · 3 金 · ★2','手牌',gold],
  ['三连奖励 · ★3','阵容',gold],
  ['元素 · 贴附前','手牌','◆ 晶核 +2/+1'],
  ['元素 · 选目标','阵容',piece(1,' 3/3')],
  ['元素 · 贴附后','阵容',piece(1,' 5/4')],
  ['亡灵 · 残骸 +1/+2','阵容',piece(19,' 2/4')],
  ['亡灵 · 贴附后','阵容',piece(19,' 3/6')]
 ][i]
 const [status,zone,items]=snapshot
 let visual=items
 if(i===3)visual=mouse+'<button class=pick data-drop=sell>'+wind+'</button>'
 if(i===9)visual='<span data-land=core>'+items+'</span><button class=pick data-drop=core>◆ +2/+1</button>'
 const panel=`<div class=tradeState><b> ${status}</b>${i===3?'<div class=practiceRow><span data-land=sell>酒馆 · 拖到这里出售</span></div>':''}<div class=practiceRow>${zone}${visual}</div></div>`
 showLesson('酒馆加练 '+(i+1)+' / '+steps.length,title,panel+'<p>'+body+'</p>'+(i===10?introduceTribes([defs[19]],true):''),actions,
  i?`practiceTrade(${i-1},'${choice}',${direct})`:direct?'lesson()':"lesson(2,'result')",i+1,steps.length)
 if(i===3||i===9){
  const advance=()=>practiceTrade(i+1,choice,direct)
  info.querySelector('[data-drop]').onclick=advance
  bindPracticeDrag(advance)
 }
}

function showLesson(phase,title,body,action,back,current,total){
 popup(`<div class=lesson><div class=lessonHead>${cardArt(110,true)}<div><small>暮星 · ${phase}</small><h3>${title}</h3></div></div>
 <progress value="${current}" max="${total}" aria-label="教学进度"></progress>
 <div class=lessonBody>${body}</div>
 <div class=lessonActions>${back?'<button class=previous onclick="'+back+'">上一步</button>':''}${action}</div></div>`)
 info.querySelector('.lesson').setAttribute('aria-live','polite')
}

// A drop advances the example only. Never route a rehearsal through live buy/deploy.
function bindPracticeDrag(onDrop){
 const source=info.querySelector('[data-drop]'),dest=info.querySelector('[data-land]')
 if(!source||!dest)return
 let start,ghost
 source.ondragstart=()=>false
 source.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  start={id:e.pointerId,x:e.clientX,y:e.clientY}
  source.setPointerCapture(e.pointerId)
 }
 const inside=e=>dest.contains(document.elementFromPoint(e.clientX,e.clientY))
 source.onpointermove=e=>{
  if(start?.id!==e.pointerId)return
  if(!ghost){
   if(Math.hypot(e.clientX-start.x,e.clientY-start.y)<7)return
   ghost=(source.querySelector('img')||source).cloneNode(true)
   ghost.removeAttribute('data-drop')
   ghost.className='practiceGhost'
   info.querySelector('.lesson').append(ghost)
  }
  ghost.style.left=e.clientX+'px'
  ghost.style.top=e.clientY+'px'
  dest.classList.toggle('aim',inside(e))
 }
 source.onpointerup=source.onpointercancel=source.onlostpointercapture=e=>{
  if(start?.id!==e.pointerId)return
  start=null
  if(!ghost)return
  ghost.remove();ghost=null
  dest.classList.remove('aim')
  if(e.type!=='pointerup')return
  if(inside(e))return onDrop(source.dataset.drop)
  const suppress=e=>e.stopImmediatePropagation()
  source.addEventListener('click',suppress,true)
  setTimeout(()=>source.removeEventListener('click',suppress,true),0)
  info.querySelector('h3').textContent=source.dataset.drop==='hand'?'拖到下方手牌框再松手':'对准亮起的位置再松手'
 }
}
