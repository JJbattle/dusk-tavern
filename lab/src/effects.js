// Live flags represent consumable effects. Skill IDs avoid flagging a card that grants a keyword to someone else.
const sigils={

 shield:['圣盾','#ffda63','M12 3 20 6V11Q20 17 12 21Q4 17 4 11V6ZM12 7V16M8 11H16'],
 guard:['嘲讽','#b7d6ff','M4 5V15L12 21 20 15V5H16V9H14V4H10V9H8V5ZM8 13H16M12 13V17'],
 wind:['风怒','#70fff2','M3 9H14C21 9 17 1 13 5M3 13H18C23 13 22 7 20 7M6 17H13C18 17 15 23 12 20'],
 reborn:['复生','#73ffba','M5 12A7 7 0 1 1 8 18M2 9 5 13 9 10M12 8V15M9 12H15'],
 venom:['烈毒','#adff76','M12 2Q7 10 5 13A7 7 0 1 0 19 13Q17 9 12 2ZM9 15L11 17'],
 fragile:['脆弱','#ff8298','M9 4H4L7 12 4 16 10 21M15 4H20L17 12 20 16 14 21M14 3 9 12H14L11 19'],
 tough:['坚韧','#ffc68c','M12 3 20 8V16L12 21 4 16V8ZM12 8 16 11 12 16 8 11Z'],
 cleave:['顺劈','#ffa879','M3 17Q5 9 11 5L6 17ZM10 19Q12 11 18 7L13 19ZM17 19 21 12'],
 frozen:['冻结','#8edcff','M12 2V22M3 7 21 17M3 17 21 7M9 5 12 8 15 5M9 19 12 16 15 19'],
 cry:['战吼','#ffbc57','M4 10H8L16 5V18L8 14H4ZM7 15 9 20M20 9V14',[...cryIds]],
 death:['亡语','#e5adff','M8 19V16C1 13 4 4 12 4S23 13 16 16V19ZM9 10V12M15 10V12M12 17V19',[...deathIds]],
 assist:['协击','#ffc65c','M4 5 11 12 4 19M12 5 19 12 12 19',[38,45]],
 cover:['援护','#a6ff93','M5 6 12 3 19 6V12Q19 17 12 21Q5 17 5 12ZM8 12H16M12 8V16',[36,46,51]],
 charge:['进击','#ff9473','M5 19 18 6M9 6H18V15M4 13 11 20',[59]],
 enter:['登场','#79f6ff','M4 19H20M12 16V4M6 10 12 4 18 10',[67]]
}
function effects(u){
 const active=Object.keys(sigils).filter(k=>sigils[k][3]?u.skills.some(id=>sigils[k][3].includes(id)):u[k])
 if(u.shieldBroken&&playing&&!reduced())active.unshift('shield')
 if(!active.length)return ''
 const icons=active.map(k=>{
  const [name,color,d]=sigils[k]
  return `<svg class="seal s-${k}" style="color:${color}" viewBox="0 0 26 26" role="img" aria-label="${name}"><title>${name}</title><circle cx="13" cy="13" r="12" fill="#160e29" stroke="currentColor" stroke-width="1.6"/><path transform="translate(2.2 2.2) scale(.9)" d="${d}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`
 }).join('')
 return '<span class="seals">'+icons+'</span>'+active.filter(k=>['shield','wind','guard','fragile','frozen','reborn'].includes(k)).map(k=>'<span aria-hidden="true" class="aura aura-'+k+'"></span>').join('')
}
function pulseKeyword(el,key,delay){
 const icon=el.querySelector('.s-'+key)
 if(!icon)return
 motion(icon,[{transform:'scale(1)'},{transform:'scale(1.65)',filter:'brightness(1.6)'},{transform:'scale(1)'}],370,delay)
}
function animateKeywords(el,at){
 if(el.classList.contains('strike')){
  for(const key of ['charge','cleave','wind'])pulseKeyword(el,key,0)
  if(el.dataset.reason){
   const ribbon=document.createElement('span')
   ribbon.className='attackReason';ribbon.textContent=el.dataset.reason;el.append(ribbon)
   motion(ribbon,[{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.72},{opacity:0,transform:'translateY(-16px)'}],665)
  }
 }
 if(el.classList.contains('target'))pulseKeyword(el,'guard',100)
 if(el.querySelector('.crack')){
  burstFX(el,'shards',at,9)
  for(const n of el.querySelectorAll('.aura-shield,.s-shield'))motion(n,[{opacity:1},{opacity:1,transform:'scale(1.09)',filter:'brightness(2)'},{opacity:0,transform:'scale(1.28)'}],265,at)
 }else pulseKeyword(el,'tough',at)
 if(el.dataset.poisoned)burstFX(el,'venomMist',at,14)
 if(el.dataset.cover)pulseKeyword(el,'cover',at)
 if(el.classList.contains('fallen')){
  pulseKeyword(el,'death',800)
  if(el.dataset.revive){
   pulseKeyword(el,'reborn',1070)
   spark(el,'#78ffc6',1100)
   motion(el.querySelector('img'),[{opacity:0,transform:'translateY(12px) scale(.7)'},{opacity:1,transform:'none'}],320,1180,'forwards')
   const grave=el.querySelector('.graveMark')
   motion(grave,[{color:'#a1ffdf',borderColor:'#78ffc6',transform:'translateY(0)'},{color:'#a1ffdf',borderColor:'#78ffc6',transform:'translateY(-13px)'}],300,1120,'forwards')
  }else pulseKeyword(el,'fragile',850)
 }
}

// Keep feedback separate from the card's movement and damage animation.
function showSignals(events,frame){
 const groups=new Map(),teams=app.querySelectorAll('.team')
 for(const {u,label,meal} of events){
  if(meal){swallow(meal);continue}
  if(!groups.has(u))groups.set(u,[])
  groups.get(u).push(label)
 }
 for(const [u,labels] of groups){
  let el
  if(frame){
   for(const side of [0,1]){
    const v=frame[side].find(x=>x.src===u)
    if(v)el=teams[1-side]?.querySelector('[data-slot="'+v.slot+'"]')
   }
  }else if(m.b.includes(u))el=app.querySelector('.board [data-slot="'+u.slot+'"]')
  else if(m.reserve.includes(u))el=app.querySelector('.hand [data-index="'+m.reserve.indexOf(u)+'"]')
  if(frame&&el&&labels.some(x=>x==='开工'||x==='快乐开工')){
   const meter=el.querySelector('.robotProgress')
   if(meter){
    meter.classList.add('switchOn')
    if(playing&&!reduced())motion(meter,[{filter:'brightness(2.5)',transform:'scale(.9)'},{filter:'brightness(1)',transform:'none'}],640)
    for(let i=labels.length-1;i>=0;i--)if(['开工','快乐开工'].includes(labels[i]))labels.splice(i,1)
   }
  }
  const bonus=labels.find(k=>k?.growth)
  if(el&&bonus){
   const tag=document.createElement('span')
   tag.className='restGrowth'
   tag.textContent=(bonus.resonance?'共鸣\n':'')+(bonus.saved?'永久':'本场')+'\n+'+bonus.growth+'/+'+bonus.growth+(bonus.keyword?'\n'+bonus.keyword:'')
   el.append(tag)
   if(!reduced())tag.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none',offset:.18},{opacity:1,offset:.85},{opacity:0}],1380/speed)
   if(playing)setTimeout(()=>tag.remove(),1380/speed)
  }
  const text=[...new Set(labels.filter(k=>!k?.growth||!el))].map(k=>{
   if(k?.growth)return (k.resonance?"共鸣 · ":"")+(k.saved?"永久 +":"本场 +")+k.growth+"/+"+k.growth+(k.keyword?" · 本场"+k.keyword:"")
   const n=labels.filter(l=>l===k).length
   return n>1?k+'×'+n:k
  }).join(' · ')
  if(!text)continue
  if(!el){
   const target=app.querySelector(frame?'.triggers':'.power')
   if(!target)continue
   const line=document.createElement('span')
   line.className=frame?'signalLine':'signalToast'
   line.textContent=' ✦ '+names[u.id]+' · '+text
   target.append(line)
   if(!frame)setTimeout(()=>line.remove(),1200)
   continue
  }
  if(labels.includes('◆ 精通'))el.classList.add('masterBurst')
  const badge=document.createElement('span')
  badge.className='skillFlash'
  badge.textContent=text
  el.append(badge)
  const duration=frame?1200/speed:1150
  if(!reduced()){
   el.animate([{filter:'brightness(1)'},{filter:'brightness(1.45) drop-shadow(0 0 6px #ffcd59)'},{filter:'brightness(1)'}],duration*.55)
   badge.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none',offset:.15},{opacity:1,offset:.83},{opacity:0}],duration)
  }
  setTimeout(()=>badge.remove(),duration)
 }
}
function swallow({items,a,h}){
 const shop=app.querySelector('.shop')
 const fx=document.createElement('div')
 fx.className='abyss'
 fx.setAttribute('role','status')
 fx.innerHTML='<div class=maw>'+cardArt(69)+'</div><strong>吞噬'+items.length+'只 · +'+a+'/+'+h+'</strong>'
 shop.append(fx)
 if(reduced()){setTimeout(()=>fx.remove(),1050);return}
 const mouth=fx.firstChild
 mouth.animate([{transform:'scale(.3)'},{transform:'scale(1.1)',offset:.36},{transform:'scale(.9)',offset:.78},{transform:'scale(1.18)'}],960)
 const width=fx.clientWidth,size=Math.min(65,width/(items.length+1))
 items.forEach((id,i)=>{
  const prey=document.createElement('div')
  prey.className='prey'
  prey.innerHTML=cardArt(id)
  prey.style.width=size+'px'
  fx.append(prey)
  const x=(i-(items.length-1)/2)*width/items.length,y=i%2?29:-40
  prey.animate([
   {transform:'translate('+x+'px,'+y+'px)'},
   {transform:'translate('+(x*.65-y*.6)+'px,'+(y+x*.08)+'px) rotate(35deg)',offset:.5},
   {transform:'translate(0,0) scale(.08) rotate(180deg)',opacity:0}
  ],{duration:570,delay:130+42*i,fill:'both',easing:'ease-in'})
 })
 fx.querySelector('strong').animate([{opacity:0},{opacity:1}],{duration:180,delay:590,fill:'both'})
 fx.animate([{opacity:1},{opacity:1,offset:.77},{opacity:0}],1450).onfinish=()=>fx.remove()
}

// The entire cut-in belongs to the current replay frame. Seeking or skipping
// replaces the arena and cancels its timeline, including the star trails.
function starEntrance(sides,happy){
 const stage=document.createElement('div')
 stage.className='starScene'
 stage.innerHTML=`<div class="starHalo"></div><div class="starEmblem">
  <div class="starOrbit"></div><img alt="暮星抱着打哈欠的墩布" class="starPortrait" src="data:image/webp;base64,__STAR_YAWN__">
  <b>✦ 暮星感到快乐 ✦</b><small>${sides.length===2?'双方':sides[0]?'敌方':'我方'}机器人 · 全员开工</small>
 </div>`
 if(!happy){
  stage.querySelector('img').outerHTML=cardArt(110)
  stage.querySelector('b').textContent='✦ 暮星接管指挥 ✦'
 }
 app.querySelector('.arena').append(stage)
 const emblem=stage.querySelector('.starEmblem')
 motion(stage,[{opacity:0},{opacity:1,offset:.14},{opacity:1,offset:.69},{opacity:0}],1690)
 motion(emblem,[{transform:'scale(.48) translateY(36px)',opacity:0},{transform:'scale(1.06)',opacity:1,offset:.24},{transform:'scale(1)',offset:.41},{transform:'translateY(-10px)',opacity:1,offset:.77},{transform:'scale(.92)',opacity:0}],1560)
 motion(emblem.querySelector('.starOrbit'),[{rotate:'-45deg',scale:'.72'},{rotate:'40deg',scale:'1.06'}],1650)
 const teams=app.querySelectorAll('.team')
 for(const s of sides){
  const targets=teams[1-s].querySelectorAll('.working')
  targets.forEach((card,i)=>{
   const r=card.getBoundingClientRect(),delay=850+i*53
   const x=r.left+r.width/2-innerWidth/2,y=r.top+r.height*.4-innerHeight*.42
   const star=document.createElement('i')
   stage.append(star)
   star.textContent='✦'
   motion(star,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'translate('+x*.45+'px,'+(y*.45-70)+'px) scale(1.3) rotate(90deg)',offset:.52},{opacity:.9,transform:'translate('+x+'px,'+y+'px) rotate(180deg) scale(.55)'}],390,delay)
   motion(card,[{filter:'brightness(1)'},{filter:'brightness(1.7) drop-shadow(0 0 9px #ffe575)',offset:.35},{filter:'brightness(1)'}],450,delay+335)
   spark(card,'#ffe393',delay+335,7)
  })
 }
}

// The aim and the actual recipient can differ (guards and stitched bodies).
function strikeEffects(f,play){
 const rows=app.querySelectorAll('.team')
 const cell=(s,k)=>rows[1-s].querySelector('[data-slot="'+k+'"]')
 const target=app.querySelector('.target'),attacker=app.querySelector('.strike')
 function arc(row,from,to,guard){
  const r=row.getBoundingClientRect()
  const point=el=>{
   const b=el.getBoundingClientRect()
   return [b.left+b.width/2-r.left,b.top+b.height*.46-r.top]
  }
  const [x,y]=point(from),[a,b]=point(to)
  const dir=row===rows[0]?1:-1
  const tip=a+Math.sign(a-x)*Math.min(16,to.offsetWidth*.3)
  const lift=Math.min(45,to.offsetHeight*.26)*dir
  const blade=(bend)=>'M'+x+' '+y+' Q'+((x+tip)/2)+' '+(y+bend*dir)+' '+tip+' '+(b-lift)
  const d=guard?'M'+x+' '+y+' Q'+(a+x)/2+' '+((y+b)/2+32*dir)+' '+a+' '+b:blade(2)
  const layer=document.createElementNS('http://www.w3.org/2000/svg','svg')
  layer.setAttribute('class','slashArc '+(guard?'guardArc':'cleaveArc'))
  layer.setAttribute('aria-hidden','true')
  layer.innerHTML=[14,7,2].map((n,i)=>`<path d="${d}" pathLength="1" stroke="${i===2?'white':'currentColor'}" stroke-width="${n}" opacity="${[.26,.9,1][i]}"/>`).join('')
  if(!guard){
   const edge=blade(7)+' Q'+((x+tip)/2)+' '+(y-12*dir)+' '+x+' '+y
   layer.insertAdjacentHTML('beforeend','<path d="'+edge+'" fill="#fff3ad" stroke="none"/>')
  }
  row.append(layer)
  if(!play){layer.style.opacity=.36;return}
  const start=guard?250:385
  for(const path of layer.querySelectorAll('[pathLength]'))motion(path,[{strokeDashoffset:1},{strokeDashoffset:0}],160,start)
  motion(layer,[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.52},{opacity:0}],480,start)
 }
 if(f.cleave){
  target.classList.add('cleaved')
  const tag=document.createElement('span')
  tag.className='sweepTitle'
  tag.textContent='顺劈'+(f.hits.length>2?' ×'+(f.hits.length-1):'')
  app.querySelector('.event b').prepend(tag)
 }
 for(const [i,h] of f.hits.entries()){
  const row=rows[1-h.side],aim=cell(h.side,h.aim),dest=cell(h.side,f[h.side][h.index].slot)
  if(i>=2){
   arc(row,target,aim,false)
   aim.classList.add('cleaved')
   if(dest!==target)dest.classList.add('swept')
  }
  if(h.covered)arc(row,aim,dest,true)
 }
 if(!play)return
 if(attacker.dataset.reason.includes('风怒'))burstFX(attacker,'gust',40,3)
 if(f.freeze)burstFX(target,'ice',470,8)
 if(f.cleave)burstFX(target,'flare',395,8)
}
function burstFX(el,kind,delay,count){
 const layer=document.createElement('span')
 layer.className='burstFX '+kind
 layer.setAttribute('aria-hidden','true')
 el.append(layer)
 for(let i=0;i<count;i++){
  const shard=document.createElement('i')
  layer.append(shard)
  const spin='rotate('+(360*i/count+17)+'deg) '
  motion(shard,[{opacity:0,transform:spin+'translateY(-5px) scale(.15)'},
   {opacity:1,offset:.24,transform:spin+'translateY(-19px) scale(1)'},
   {opacity:0,transform:spin+'translateY(-'+(33+i%3*9)+'px) scale(.45) rotate(25deg)'}],490,delay)
 }
}
