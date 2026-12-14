let replay,pos,playing,speed=1
function begin(result,before){
if(ghostMatch)before[foe.i]=0
replay={...result,before,out:players.filter(p=>before[p.i]>0&&p.h<=0).map(p=>p.n)}
show(0,true)
}
function desc(f){
let [a,b]=f.hits
return (f.turn?'敌方':'我方')+' '+a.name+' → '+b.name+'　'+b.text+'　·　反击 '+a.text
}
function show(n,auto=false){
clearTimeout(timer)
let {frames,before,win,damage,out}=replay,total=frames.length-1
pos=Math.max(0,Math.min(total,n))
let done=pos===total,f=frames[pos],end=m.h<=0||rank===1
playing=auto&&!done
let hp=p=>Math.max(0,done?p.h:before[p.i])
let side=(p,k)=>`<section>${heroArt(p.hero)} ${p.n}${p===foe&&ghostMatch?"的镜像":""}　<span class=hp>♥ ${hp(p)}</span><i></i>★ ${p.l}　存活 ${f[k].filter(x=>x.h>0).length} / ${p.b.length}</section>`
let row=k=>`<div class="row team">${cards(f[k])}</div>`
let survivors=frames[total][win],winner=[m,foe][win]
let detail=win<0?(round>18?(ghostMatch?'疲劳平局，你扣 5 点生命':'疲劳平局，双方各扣 5 点生命'):'双方均无幸存随从，双方不扣血'):`酒馆 ${winner.l} 星 ＋ 幸存随从 ${survivors.reduce((s,x)=>s+x.l,0)} 星 ＝ ${damage} 点伤害${winner.l+survivors.reduce((s,x)=>s+x.l,0)>15?'（已封顶）':''}`
let summary=`<div class=summary><h1 style="color:${win===1?'#ff909d':'#ffdc83'}">${['本轮胜利','本轮落败'][win]||'本轮平局'}${end?'　·　最终第 '+rank+' 名':''}</h1>
<section>${[m,foe].map(p=>`<div>${p.n}${p===foe&&ghostMatch?"的镜像":""}　<span class=hp>♥ ${before[p.i]} → ${hp(p)}</span></div>`).join('')}</section>
<p>${detail}</p>${win<0?'':'<b>幸存 · '+survivors.map(x=>names[x.id]+' ★'+x.l).join('、')+'</b>'}
<p>本轮淘汰　${out.join('、')||'无'}　·　还剩 ${players.filter(p=>p.h>0).length} 人</p>
<section>${total?'<button onclick="show(0,true)">↻ 重看战斗</button>':''}<button class=cta onclick="finish()">${end?'再来一局':'下一回合 ▶'}</button></section></div>`
app.innerHTML=`<div class=arena><header>${brand}<i></i>第 ${round} 回合 · ${done?'战斗结算':'战斗回放'}</header>
<div class=panel>${done?summary:`${side(foe,1)}${row(1)}
<div class=event><b>第 ${pos+1} / ${total} 击　${f.turn?'敌方 ▼':'我方 ▲'} ${f.hits[0].name} → ${f.hits[1].name}</b><br>目标 ${f.hits[1].text}　·　反击 ${f.hits[0].text}<small class="triggers">${[...(pos===0?replay.intro:[]),...f.notes].join("　/　")}</small></div>
${row(0)}${side(m,0)}
<footer class=line><button onclick="show(pos-1)" ${!pos?'disabled':''}>上一击</button><button onclick="toggle()">${playing?'暂停':'继续'}</button><button onclick="show(pos+1)">下一击</button><button onclick="speed=speed===2?.5:speed*2;show(pos,playing)">${speed}×</button><i></i><button onclick="show(${total})">直接结算</button></footer>`}
${done?'<h3>逐击战报</h3><small>'+replay.intro.join('　/　')+'</small>'+ (frames.slice(0,-1).map((x,i)=>'<button class=entry onclick="show('+i+')">'+(i+1)+'　'+desc(x)+'<small class=triggers>'+x.notes.join('　/　')+'</small></button>').join('')||'<p>有一方未上阵，无交手记录。</p>'):''}</div></div>`
if(!done){
let a=document.querySelector('.strike'),b=document.querySelector('.target')
let A=a.getBoundingClientRect(),B=b.getBoundingClientRect()
if(playing&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
a.animate([{transform:'none'},{transform:'translate('+((B.x-A.x)*.82)+'px,'+((B.y-A.y)*.74)+'px)'},{transform:'none'}],{duration:650/speed})
if(playing)timer=setTimeout(()=>show(pos+1,true),(f.notes.length?1900:1250)/speed)
}}
function toggle(){if(playing){clearTimeout(timer);playing=false;document.querySelector('footer button:nth-child(2)').textContent='继续'}else show(pos,true)}
function finish(){clearTimeout(timer);busy=false;if(m.h<=0||rank===1)choose();else prep()}
