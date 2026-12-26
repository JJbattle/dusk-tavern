let replay,pos,playing,speed=1
function begin(result,before){
if(ghostMatch)before[foe.i]=0
replay={...result,before,out:players.filter(p=>before[p.i]>0&&p.h<=0).map(p=>p.n)}
window.scrollTo(0,0)
show(0,true)
}
function expandReplay(result){
 if(result.expanded)return
 result.frames=result.frames.flatMap(f=>{
  if(!f.after)return [f]
  const {prior,after}=f
  const impact=Object.assign(f.slice(),f,{hand:prior.hand,notes:f.notes.slice(0,prior.notes),signals:f.signals.filter((e,i)=>i<prior.signals||e.label==='亡语')})
  after.notes=f.notes.slice(prior.notes)
  return [impact,after]
 })
 result.expanded=true
}
function desc(f){
if(f.arrivals)return f.arrivals.map(a=>(a.side?'敌方':'我方')+'第'+(a.slot+1)+'格 · '+a.name+' '+a.kind+' ★'+a.stars).join('　/　')
if(f.rest)return (f.turn?'敌方':'我方')+' '+f.rest+' · 摸鱼，跳过攻击'
let [a,b]=f.hits
return (f.turn?'敌方':'我方')+' '+a.name+' → '+b.name+'　'+b.text+'　·　'+('反击 '+a.text)
}
const highlighted=x=>/快乐共鸣 ·|墩布 · .*号百兽之王| 全勤奖励 ·| 开工 ·| 摸鱼 ·|◆ 精通|协作唤醒| 暮星加班/.test(x)
// Keep full rules and event text accessible without filling the battlefield.
function pauseReading(){
 if(!playing)return
 clearTimeout(timer)
 playing=false
 app.querySelector('.togglePlay').textContent='继续'
}
function stepLog(lines){
 if(!lines.length)return ''
 const short=[],work={我:0,敌:0},wake={我:0,敌:0}
 for(const x of lines){
  if(x.includes(' 开工 · ')){work[x[0]]++;continue}
  if(x.includes('协作唤醒')){wake[x[0]]++;continue}
  short.push(x)
 }
 for(const s of ['我','敌']){
  if(!work[s]&&!wake[s])continue
  short.unshift(s+'方 · '+[wake[s]?'暮星唤醒 ×'+wake[s]:'',work[s]?'开工效果 ×'+work[s]:''].filter(Boolean).join(' · '))
 }
 if(short.length===lines.length&&short.length<=2)return payLog(short)
 return '<details class=payLog><summary onclick="pauseReading()">'+short.slice(0,2).join('<br>')+'　<b>明细 '+lines.length+'</b></summary>'+lines.join('<br>')+'</details>'
}
function payLog(lines){
 return lines.length?'<div class="payLog">'+lines.join('<br>')+'</div>':''
}
function kingGifts(f){
 const rows=app.querySelectorAll('.team')
 for(const s of [0,1]){
  const gains=new Map()
  for(const k of f.kings||[])if(k.s===s)for(const [slot,n] of k.gains)gains.set(slot,(gains.get(slot)||0)+n)
  for(const [slot,n] of gains)rows[1-s]?.querySelector('.card[data-slot="'+slot+'"]')?.insertAdjacentHTML('beforeend','<span class="kingGift">+'+n+'/+'+n+'</span>')
 }
}
function battlePanel(result){
 const {report,win,frames}=result
 if(!report)return ''
 const title=r=>(r.z===2?'金·':'')+names[r.id]
 function side({rows,hero,skill},i){
  const sum=k=>rows.reduce((n,r)=>n+r[k],0)
  const best=(k,label)=>{
   const v=sortBy(rows,r=>r[k])[0]
   return `<div class="leader ${k}">${v?.[k]?cardArt(v.id):'<i>—</i>'}<div><small>${label}</small><b>${v?.[k]?title(v):'暂无'}</b></div><strong>${v?.[k]||0}</strong></div>`
  }
  return `<div class="recap side${i}"><h3>${i?'敌方':'我方'} · ${heroes[hero]}</h3>
   ${best('dealt','最高伤害')}${best('taken','最多承伤')}
   <div class=gains>永久成长 <b>+${sum('attack')} / +${sum('health')}</b></div>
   <div class=skillGain><small>英雄技能</small>${skill}</div>
   ${sum('kills')?'<b class=toxic>烈毒消灭 '+sum('kills')+' 次</b>':''}</div>`
 }
 const pts=win<0||ghostMatch&&win===0?'':`<div class=contributors><b>${win?'敌方':'我方'}合击</b><span>酒馆 ★${[m,foe][win].l}</span>${frames.at(-1)[win].map(u=>`<span>${cardArt(u.id)}${title(u)} ★${u.l}</span>`).join('')}</div>`
 const kings=frames.flatMap(f=>f.kings||[]).filter(k=>!k.s)
 const end=(result.endEffects||[]).map(x=>'回合结束 · '+x)
 if(kings.length)end.push('墩布协同 ×'+kings.length+' · 我方合计永久 +'+kings.flatMap(k=>k.gains).reduce((n,x)=>n+x[1],0)+' 攻击，生命等量增加')
 return `${pts}${payLog(end)}${jobList(result.jobs||[],'report')}<div class=recaps>${report.map(side).join('')}</div>
 <details class=breakdown><summary>逐卡数据 · 伤害、承伤与成长</summary>
 <p>只计实际伤害，不含破盾、溢出和烈毒消灭的剩余生命。永久成长统计战斗期间带回阵容或手牌的增益，不含粉碎的随从。</p>
 ${report.map(({rows},i)=>`<table><thead><tr><th>${i?'敌方':'我方'}</th><th>伤害</th><th>承伤</th><th>永久攻/血</th></tr></thead><tbody>${sortBy(rows,r=>r.dealt).map(r=>`<tr><td>${title(r)}${r.kills?' ☠':''}</td><td>${r.dealt}</td><td>${r.taken}</td><td>+${r.attack}/+${r.health}</td></tr>`).join('')}</tbody></table>`).join('')}</details>`
}
function departureText(frame){
 const lines=[],fallen=[]
 for(const side of [0,1])for(const u of frame[side]){
  if(u.h!==0)continue
  const who=(side?'敌方':'我方')+cardName(u)
  if(u.revive)lines.push(who+' 复生')
  else if(homecoming(u))lines.push(who+' '+homecoming(u))
  else fallen.push(who)
 }
 if(fallen.length)lines.push('阵亡　'+fallen.join('、'))
 return lines.join(' · ')
}
function show(n,auto=false){
hideTip()
clearTimeout(timer)
expandReplay(replay)
let {frames,before,win,damage,out}=replay,total=frames.length-1
pos=Math.max(0,Math.min(total,n))
let finale=pos===total&&auto&&(win>=0||round>18),done=pos===total&&!finale,f=frames[pos],end=m.h<=0||rank===1
playing=auto&&!done
let hp=p=>ghostMatch&&p===foe?0:Math.max(0,done?p.h:before[p.i])
let side=(p,k)=>`<section>${heroArt(p.hero)} ${p.n}${p===foe&&ghostMatch?"的镜像":""}　<span class=hp>♥ ${hp(p)}</span><i></i>★ ${p.l}　存活 ${f[k].filter(x=>x.h>0).length}</section>`
let row=k=>`<div class="row team">${cards(f[k])}</div>`
let survivors=frames[total][win],winner=[m,foe][win]
let detail=win<0?(round>18?(ghostMatch?'疲劳平局，你扣 5 点生命':'疲劳平局，双方各扣 5 点生命'):'双方不扣血'):`酒馆 ${winner.l} 星 ＋ 幸存随从 ${survivors.reduce((s,x)=>s+x.l,0)} 星 → ${damage} 点伤害${winner.l+survivors.reduce((s,x)=>s+x.l,0)>replay.cap?'（本轮上限 '+replay.cap+'）':''}`
if(ghostMatch&&win===0)detail='击败镜像，镜像不扣血'
const last=frames[total-1],damageLine=detail
if(last?.arrivals&&win>=0&&!(ghostMatch&&win===0)){
 const helpers=last.arrivals.filter(a=>a.side===win&&survivors.some(v=>v.slot===a.slot))
 if(helpers.length)detail=(win?'敌方':'我方')+'补位存活 · '+helpers.map(a=>a.name+' ★'+a.stars).join('、')+'（计入幸存星数）<br>'+detail
}
if(finale){window.scrollTo(0,0);heroHit(detail);return}
const messages=done?[]:[...(pos===0?replay.intro:[]),...f.notes]
// Put the reason for redirected damage ahead of opening formations.
const important=x=>/缝合协同|援护|协防|烈毒消灭/.test(x)
const visible=messages.filter(x=>!highlighted(x)).sort((a,b)=>important(b)-important(a))
let summary=`<div class=summary><h1 style="color:${win===1?'#ff909d':'#ffdc83'}">${['胜利','失败'][win]||'平局'}${end?'　·　最终第 '+rank+' 名':''}</h1>
<section>${[m,foe].map(p=>`<div>${p.n}${p===foe&&ghostMatch?"的镜像":""}　<span class=hp>♥ ${before[p.i]} → ${hp(p)}</span></div>`).join('')}</section>
<p>${detail}</p>${coachRecap(win,damage)}${questStrip(m.progress,true)}${battlePanel(replay)}
<p>本轮淘汰　${out.join('、')||'无'}　·　还剩 ${players.filter(p=>p.h>0).length} 人</p>
<section>${total||win>=0||round>18?'<button onclick="show(0,true)">↻ 重看战斗</button>':''}${total&&(win>=0||round>18)?'<button onclick="show('+total+',true)">重看英雄结算</button>':''}<button class=cta onclick="finish()">${end?'再来一局':'下一回合 ▶'}</button></section></div>`
app.innerHTML=`<div class=arena><header>${brand}<i></i>第 ${round} 回合 · ${done?'战斗结算':'战斗回放'}</header>
<div class=panel>${done?summary:`${side(foe,1)}${row(1)}
<div class=event><b>第 ${pos+1} / ${total} 步　${f.arrivals?'补位 · '+desc(f):f.rest?desc(f):`${f.turn?'敌方 ▼':'我方 ▲'} ${f.hits[0].name} → ${f.hits[1].name}`}</b>${f.arrivals?(pos===total-1?'<br>'+damageLine:''):f.rest?'':`<br>目标 ${f.hits[1].text}　·　反击 ${f.hits[0].text}`}${f.lost.length?'<div class=deathText>'+departureText(f)+'</div>':''}<small class="triggers">${visible.slice(0,2).join("　/　")}</small></div>
${row(0)}${side(m,0)}
${stepLog([...(pos===0?(replay.endEffects||[]).map(x=>'回合结束 · '+x):[]),...messages.filter(highlighted),...visible.slice(2)])}
${jobList(f[0].filter(v=>v.h>0),'battle',f.command?.[0])}<div class="hand combatHand"><b>我的手牌 · ${f.hand?.length||0}/10</b><div>${handSlots(f.hand||[],true)}</div></div>${questStrip(f.progress||{},true)}
<footer class=line><button onclick="show(pos-1)" ${!pos?'disabled':''}>上一步</button><button class=togglePlay onclick="toggle()">${playing?'暂停':'继续'}</button><button onclick="show(pos+1)">下一步</button><button onclick="speed=speed===2?.5:speed*2;show(pos,playing)">${speed}×</button><i></i><button onclick="show(${total})">直接结算</button></footer>`}
${done?'<h3>逐步战报</h3><small>'+replay.intro.join('　/　')+'</small>'+ (frames.slice(0,-1).map((x,i)=>'<button class=entry onclick="show('+i+')">'+(i+1)+'　'+desc(x)+(x.lost.length?' · '+departureText(x):'')+'<small class=triggers>'+x.notes.join('　/　')+'</small></button>').join('')||'<p>有一方未上阵，无交手记录。</p>'):''}</div></div>`
if(!done){
 const reveal=()=>{
  if(f.arrivals){
   const rows=app.querySelectorAll('.team')
   for(const a of f.arrivals){
    const card=rows[1-a.side].querySelector('[data-slot="'+a.slot+'"]')
    if(!card)continue
    card.classList.add('arriving')
    if(!reduced()&&playing)motion(card,[{opacity:.25,transform:'translateY(12px) scale(.85)'},{opacity:1,transform:'none'}],400)
   }
  }
  showSignals(f.signals||[],f)
  kingGifts(f)
  if(f.hits.length)strikeEffects(f,playing&&!reduced())
  if(!playing)return
  if(!f.rest&&!f.arrivals)animateAttack()
  timer=setTimeout(()=>show(pos+1,true),(f.arrivals?(pos===total-1?2600:1450):(f.notes.length?1950:1450)+(f.lost.length?200:0))/speed)
 }
 const captains=[0,1].filter(s=>f.command?.[s]&&(!pos||frames[pos-1].command?.[s]!==f.command[s]))
 if(captains.length&&playing&&!reduced()){
  starEntrance(captains,captains.some(s=>f.joy?.[s]))
  timer=setTimeout(reveal,1700/speed)
 }else reveal()
}}
function toggle(){if(playing){clearTimeout(timer);playing=false;show(pos,false)}else show(pos,true)}
function finish(){clearTimeout(timer);busy=false;if(m.h<=0||rank===1)choose();else prep()}
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function motion(el,keyframes,ms,wait=0,fill="both"){
 return el.animate(keyframes,{duration:ms/speed,delay:wait/speed,fill,easing:'ease-in-out'})
}
function distance(a,b){
 const A=a.getBoundingClientRect(),B=b.getBoundingClientRect()
 return [B.x+B.width/2-A.x-A.width/2,B.y+B.height/2-A.y-A.height/2]
}
function spark(el,color,delay,count=10){
 for(let i=0;i<count;i++){
  let dot=document.createElement('i'),angle=i*2*Math.PI/count,r=28+11*(i%4)
  dot.className='spark';dot.style.color=color;el.append(dot)
  motion(dot,[{opacity:0,transform:'scale(0)'},{opacity:1,offset:.12},{opacity:0,transform:`translate(${Math.cos(angle)*r}px,${Math.sin(angle)*r}px) rotate(180deg)`}],460,delay)
 }
}
const shake=[{transform:'translateX(0)'},{transform:'translateX(7px)'},{transform:'translateX(-6px)'},{transform:'translateX(4px)'},{transform:'translateX(0)'}]
function animateAttack(){
 if(reduced())return
 const a=app.querySelector('.strike'),b=app.querySelector('.target')
 const [x,y]=distance(a,b)
 motion(a,[{transform:'none'},{transform:`translate(${-x*.035}px,${-y*.05}px) scale(1.06)`,offset:.26},
 {transform:`translate(${x*.84}px,${y*.77}px) scale(1.08)`,offset:.56},{transform:'none'}],760)
 for(const el of app.querySelectorAll('.strike,.target,.splash')){
  const img=el.querySelector('img'),label=el.querySelector('.impact'),life=el.querySelector('.hp')
  const at=el===a?665:el.classList.contains('swept')?525:425
  if(el!==a)motion(el,shake,310,at)
  const pre=document.createElement('span')
  pre.textContent=life.dataset.before;pre.className='prior';life.append(pre)
  motion(pre,[{opacity:1},{opacity:0}],1,at)
  motion(label,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1.25)',offset:.24},{opacity:1,transform:'scale(1) translateY(-4px)'}],460,at)
  const shield=el.dataset.broken
  if(shield)label.classList.add('crack')
  spark(el,shield?'#76f4ff':'#ffca67',at)
  motion(img,[{filter:'brightness(1)',opacity:1},{filter:'brightness(3)',opacity:1},{filter:'brightness(1)',opacity:1}],290,at)
  animateKeywords(el,at)
  if(el.classList.contains('fallen')){
   spark(el,'#ff667f',800,14)
   motion(img,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(14px) scale(.6) rotate(12deg)'}],370,805)
   motion(el.querySelector('.graveMark'),[{opacity:0},{opacity:1}],280,920)
  }
 }
 for(let el of app.querySelectorAll('.deathText,.triggers'))motion(el,[{opacity:0},{opacity:1}],180,730)
}
function heroHit(detail){
 const {win,frames,before,damage}=replay,draw=win<0,mirror=ghostMatch&&win===0
 const survivors=draw?[]:frames.at(-1)[win],winner=[m,foe][win]
 const face=(p,k)=>{
  let hurt=(draw||k!==win)&&!(k===1&&ghostMatch)
  return `<div class="duelist ${hurt?'wounded':''}"><div class=face>${heroArt(p.hero)}${hurt?'<strong>−'+(draw?5:damage)+'</strong>':''}</div>
  <b>${p.n}${k&&ghostMatch?'的镜像':''}</b><div class=life><span style="width:${before[p.i]/startingHealth*100}%" data-left="${Math.max(0,p.h)/startingHealth*100}%"></span></div>
  <span class=hp>♥ ${before[p.i]}${hurt?'<b class=after> → '+Math.max(0,p.h)+'</b>':''}</span></div>`
 }
 app.innerHTML=`<div class=arena><header>${brand}<i></i>第 ${round} 回合 · 英雄结算</header>
 <div class="panel ending"><div class=duelists>${face(m,0)}<div class=burst>${draw?'疲劳':mirror?'胜':'⚔ '+damage}</div>${face(foe,1)}</div>
 <h2>${draw?'疲劳平局':mirror?'击败镜像':winner.n+'的幸存随从发动合击'}</h2>
 <div class=tally>${draw?'':`<div class=token>♜<b>★${winner.l}</b></div>`+survivors.map(u=>`<div class=token style="--edge:${accents[u.t]}">${cardArt(u.id)}<b>★${u.l}</b></div>`).join('')}</div>
 <p>${detail}</p><button onclick="show(${frames.length-1})">查看战报 ▶</button></div></div>`
 const orb=app.querySelector('.burst'),victims=app.querySelectorAll('.wounded')
 const skips=reduced(),impact=draw?500:1320
 if(!skips&&!draw){
  app.querySelectorAll('.token').forEach((el,i)=>{
   const [x,y]=distance(el,orb),star=document.createElement('span')
   star.textContent='✦';el.append(star)
   motion(star,[{opacity:0},{opacity:1,offset:.24},{transform:`translate(${x}px,${y}px) scale(.45)`,opacity:0}],490,i*65)
  })
  const [x,y]=mirror?[0,0]:distance(orb,victims[0].querySelector('.face'))
  motion(orb,[{opacity:.35,transform:'scale(.55)'},{opacity:1,transform:'scale(1.15)',offset:.68},{opacity:1,transform:`translate(${x}px,${y}px)`,offset:.9},{opacity:0,transform:`translate(${x}px,${y}px) scale(1.6)`}],1450)
 }
 for(let el of victims){
  const bar=el.querySelector('.life span')
  if(skips){bar.style.width=bar.dataset.left;continue}
  motion(bar,[{width:bar.style.width},{width:bar.dataset.left}],430,impact)
  motion(el.querySelector('.face'),shake,390,impact)
  spark(el.querySelector('.face'),'#ffcf65',impact,18)
  motion(el.querySelector('.face strong'),[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1.3)'},{opacity:1,transform:'scale(1)'}],440,impact)
  motion(el.querySelector('.after'),[{opacity:0},{opacity:1}],210,impact)
 }
 timer=setTimeout(()=>show(frames.length-1),(impact+1050)/speed)
}
