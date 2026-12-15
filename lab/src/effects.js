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
 cry:['战吼','#ffbc57','M4 10H8L16 5V18L8 14H4ZM7 15 9 20M20 9V14',[1,3,7,12,37,40,51,54,61,...Array.from({length:18},(_,i)=>72+i).filter(id=>id!==74)]],
 death:['亡语','#e5adff','M8 19V16C1 13 4 4 12 4S23 13 16 16V19ZM9 10V12M15 10V12M12 17V19',[47,51,54,61,66,70]],
 assist:['协击','#ffc65c','M4 5 11 12 4 19M12 5 19 12 12 19',[38,45]],
 cover:['援护','#a6ff93','M5 6 12 3 19 6V12Q19 17 12 21Q5 17 5 12ZM8 12H16M12 8V16',[36,46,51]],
 charge:['进击','#ff9473','M5 19 18 6M9 6H18V15M4 13 11 20',[56,59,63]],
 enter:['登场','#79f6ff','M4 19H20M12 16V4M6 10 12 4 18 10',[60,67]]
}
function effects(u){
 const active=Object.keys(sigils).filter(k=>sigils[k][3]?u.skills.some(id=>sigils[k][3].includes(id)):u[k])
 if(u.hit?.includes('破盾')&&playing&&!reduced())active.unshift('shield')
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
  for(const n of el.querySelectorAll('.aura-shield,.s-shield'))motion(n,[{opacity:1},{opacity:1,transform:'scale(1.09)',filter:'brightness(2)'},{opacity:0,transform:'scale(1.28)'}],265,at)
 }else pulseKeyword(el,'tough',at)
 if(el.querySelector('.impact')?.textContent.includes('烈毒'))spark(el,'#adff76',at,16)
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
