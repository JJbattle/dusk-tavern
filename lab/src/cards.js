const tribes=['元素','亡灵','野兽'],accents=['#ff9861','#cb9dff','#98da75']
const paths=['微风养货架，熔炉收回旧随从。单枚晶核贴给元素，三枚发现元素。','每有友方亡灵死亡，其余存活友方亡灵永久 +1 攻击，不加生命。脆弱者每次战死留下残骸，未复生才永久离场。','猎隼应援、协击和援护都能触发协同。狼让最右侧先攻后冻结，缝合链优先由头部出击、尾部承伤，猎豹解冻，猞猁补盾。']
accents.push('#51d8ff','#ffda75')
tribes.push('鱼人','中立')
paths.push('浪潮：手牌鱼苗成长9次进化。深渊：踹下深渊时，己方场上、手牌和当前酒馆里的每只深海巨兽永久获得目标的攻击与生命。鱼人回手并永久+1/+1，非鱼人消灭并使场上友方鱼人永久+2/+2。鱼苗和祭品仅由技能产生。')
paths.push('中立随从不占四族商品位。战吼改造永久保留，出售后仍能领取延迟收益。原初融合怪同时属于四族。')
const keys={reborn:'复生',shield:'圣盾',guard:'嘲讽',wind:'风怒',tough:'坚韧',cleave:'顺劈',fragile:'脆弱',venom:'烈毒'}
const defs=rows.map(([l,name,a,h,normal,gold],id)=>{
 let tag=normal.match(/战吼|亡语|进击|脆弱|风怒|嘲讽|登场|开战|回合结束|出售|刷新|缝合|手牌/)?.[0]||'被动'
 if([5,21,24,32,33,34,41,58,90,91,92].includes(id))tag='主动'
 if(id===63||id===69)tag="主动"
 if(id===54)tag="战吼·亡语"
 return {id,l,name,a,h,normal,gold,token:id===55||id===92,t:id===91?3:Math.min(4,Math.floor(id/18)),tag}
})
const names=defs.map(d=>d.name)
function unit(id){
 const {a,h,l,t}=defs[id],u={id,l,a,h,t,z:1,skills:[id],used:[],counts:{}}
 for(let [k,ids] of Object.entries({shield:[0,4,22,90],guard:[4,13,64,92],wind:[0,8,25,53,90],tough:[46,51],cleave:[31],fragile:[18,22,25,31],venom:[25,31,47,67]}))if(ids.includes(id))u[k]=true
 return u
}
const has=(u,id)=>u.skills.includes(id)
const nativeType=(u,t)=>u.t===t||u.id===90&&t<4
const undead=u=>nativeType(u,1)||u.undead
const matches=(p,u,t)=>nativeType(u,t)||t===1&&u.undead||t===0&&withSkill(p.b,9).length>0
const regular=defs.slice(0,91).map(d=>d.id===55?defs[91]:d)
const price=u=>u.id===91?2:3
const cardName=u=>u.evolved?"鱼人侠":names[u.id]
const tierPool=l=>regular.filter(d=>d.l===l)
const poolTo=l=>regular.filter(d=>d.l<=l)
const textFor=u=>u.evolved?'鱼人侠 · 已进化。停止自身成长，其他鱼人登场不再触发鱼苗加成。战斗出现空位时自动登场，仍可接受外部强化。':(u.id===55?'成长 '+(u.fryGrowth||0)+'/9 · ':'')+u.skills.map(id=>(id===u.id?'':names[id]+' · ')+(u.z===2&&id===27?defs[id].gold:defs[id].normal+(u.z===2?'（金色变化 '+defs[id].gold+'）':''))).join(' ')+(u.undead?' 亡灵':'')+Object.keys(keys).filter(k=>u[k]&&!u.skills.some(id=>defs[id].normal.includes(keys[k])&&id!==27&&id!==26&&id!==44&&id!==49&&id!==13)).map(k=>' '+keys[k]).join('')
