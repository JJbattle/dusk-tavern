const tribes=['元素','亡灵','野兽'],accents=['#ff9861','#cb9dff','#98da75']
accents.push('#51d8ff','#ffda75')
tribes.push('鱼人','中立','机器人')
accents.push('#78ebe0')
const tribeIds=[0,1,2,3,5]
const paths=["培养酒馆，熔炼晶核，不断获取更强的随从。", "利用死亡与残骸强化军团，缝合强大的怪物。", "通过站位、协击和援护，让随从协同作战。", "培养手牌援军，通过轮换和献祭取得优势。", "提供属性强化、关键词改造和随从获取能力。","摸鱼时跳过攻击并成长。满足条件立即开工，累计开工达标后可花1金晋升。"]
const cryIds=new Set([1,3,7,12,37,40,51,54,60,69,...Array.from({length:18},(_,i)=>72+i).filter(i=>i!==74)])
const deathIds=new Set([47,51,54,61,66,70])
const teamwork=new Set([36,38,45,46,47,48,49,51,53,63])
const keys={reborn:'复生',shield:'圣盾',guard:'嘲讽',wind:'风怒',tough:'坚韧',cleave:'顺劈',fragile:'脆弱',venom:'烈毒'}
const defs=rows.map(([l,name,a,h,normal,gold],id)=>{
 const tag=id>=93?(l===5?'开工':'晋升'):teamwork.has(id)?'协作':cryIds.has(id)?(deathIds.has(id)?'战吼·亡语':'战吼'):deathIds.has(id)?'亡语':[5,21,24,32,33,34,41,58,90,91,92].includes(id)?'主动':[13,17,26,44].includes(id)?'开战':[11,16].includes(id)?'回合结束':[8,43,52,59].includes(id)?'进击':'被动'
 return {id,l,name,a,h,normal,gold,token:id===55||id===92,t:id>=93?5:id===91?3:Math.min(4,Math.floor(id/18)),tag}
})
const names=defs.map(d=>d.name)
function unit(id){
 const {a,h,l,t}=defs[id],u={id,l,a,h,t,z:1,skills:[id],used:[],counts:{}}
 for(let [k,ids] of Object.entries({shield:[0,4,22,90],guard:[4,13,63,64,92],wind:[0,8,25,52,53,90],tough:[46,51],cleave:[31],fragile:[18,22,25,31],venom:[25,31,47,67]}))if(ids.includes(id))u[k]=true
 if(id>=93)initRobot(u)
 return u
}
const has=(u,id)=>u.skills.includes(id)
// A chassis owns its second tribe. Copying its skill does not copy its body.
const secondTribe={96:2,97:1,98:3,101:2,102:0,106:1,108:0}
const printedType=(u,t)=>u.t===t||secondTribe[u.id]===t
const nativeType=(u,t)=>printedType(u,t)||u.id===90&&tribeIds.includes(t)||!!u.extraTypes?.includes(t)
// Only permanent tribes transfer. Neutral is a shop category, not a tribe.
const permanentTypes=u=>tribeIds.filter(t=>nativeType(u,t)||t===1&&u.undead)
const tribeLabel=u=>permanentTypes(u).map(t=>tribes[t]).join(' / ')||tribes[u.t]
function inheritTypes(u,types){
 const add=types.filter(t=>!nativeType(u,t)&&!(t===1&&u.undead))
 if(add.length)u.extraTypes=[...(u.extraTypes||[]),...add]
}
const undead=u=>nativeType(u,1)||u.undead
const matches=(p,u,t)=>nativeType(u,t)||t===1&&u.undead||t===0&&withSkill(p.b,9).length>0
const regular=defs.slice(0,72).map(d=>d.id===55?defs[91]:d).concat(defs.slice(93),defs.slice(72,91))
const price=u=>u.id===91?2:3
const cardName=u=>u.id===110&&u.happy?'快乐的暮星':u.evolved?"鱼人侠":names[u.id]
// The primary shop tribe determines availability. Extra tribes still trigger synergies.
let activeTribes=tribeIds
const modePool=(level,order)=>order.slice(0,[4,3,5][level])
const available=d=>d.t===4||activeTribes.includes(d.t)
const tierPool=l=>regular.filter(d=>d.l===l&&available(d))
const poolTo=l=>regular.filter(d=>d.l<=l&&available(d))
function skillText(u,id){
 if(id>=93)return robotText(u,id)
 if(id===55&&u.evolved)return (u.z===2?'圣盾、风怒、坚韧':'圣盾、风怒')+'。战斗中自动补位。'
 return defs[id][u.z===2?'gold':'normal']
}
function textFor(u){
 const body=u.skills.map(id=>(id===u.id?'':names[id]+' · ')+skillText(u,id)).join(' ')
 return body
}

const homecoming=u=>u.id===110?(u.happy?'抱墩布回窝':'回窝'):u.id===50?'回窝':''
