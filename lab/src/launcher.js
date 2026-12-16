'use strict'
const $=id=>document.getElementById(id)
const endpoint='https://api.github.com/repos/JJbattle/dusk-tavern/contents/lab/game.html?ref=main'
const bundled={sha:'__HASH__',data:$('included').textContent,build:__BUILD__}
const namespace='dusk-launcher-v1:'+location.pathname
const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true})
let current,latest,working=false,flight,booting=true,aborted=false
let activeFrame,inLobby=false,confirmSha=null
window.addEventListener('message',e=>{
 if(!activeFrame||e.source!==activeFrame.contentWindow)return
 if(e.data==='dusk-match-v1')inLobby=false
 if(e.data==='dusk-lobby-v1')inLobby=true
})
function status(text){
 $('msg').textContent=text
 $('status').textContent=(current?current.sha.slice(0,8)+' · ':'')+text
 if($('loading'))$('loading').textContent=text
 $('version').textContent='内置 '+bundled.sha.slice(0,8)+(current?'　运行中 '+current.sha.slice(0,8):'')
 $('apply').hidden=!latest||!current||current.sha===latest.sha||working
}
function store(mode,key,value){
 return new Promise((resolve,reject)=>{
  const db=indexedDB.open(namespace,1)
  db.onupgradeneeded=()=>db.result.createObjectStore('local')
  db.onerror=()=>reject(db.error)
  db.onblocked=()=>reject(Error('blocked'))
  db.onsuccess=()=>{
   const connection=db.result,tx=connection.transaction('local',mode==='get'?'readonly':'readwrite')
   const s=tx.objectStore('local')
   const r=mode==='get'?s.get(key):mode==='clear'?s.clear():s.put(value,key)
   tx.oncomplete=()=>resolve(r.result)
   tx.onabort=()=>reject(tx.error)
   connection.close()
  }
 })
}
function unpack(pkg){
 return Uint8Array.from(atob(pkg.data),c=>c.charCodeAt(0))
}
async function verify(pkg){
 const bytes=unpack(pkg)
 if(!bytes.length||bytes.length>1048576)throw Error('更新包大小异常')
 const header=encoder.encode('blob '+bytes.length+'\0')
 const input=new Uint8Array(header.length+bytes.length)
 input.set(header);input.set(bytes,header.length)
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1',input)),x=>x.toString(16).padStart(2,'0')).join('')
 if(hash!==pkg.sha)throw Error('文件校验失败')
 const build=decoder.decode(bytes).match(/<meta name="dusk-build" content="(\d+)">/)
 if(!build)throw Error('更新包格式不匹配')
 pkg.build=Number(build[1])
 return pkg
}
// Game code only runs in an opaque-origin frame. It has no access to the launcher cache.
function mount(pkg,replace){
 return new Promise((resolve,reject)=>{
  const frame=document.createElement('iframe')
  frame.title='暮星酒馆';frame.setAttribute('sandbox','allow-scripts')
  frame.hidden=true
  function cleanup(){clearTimeout(deadline);window.removeEventListener('message',onReady)}
  let lobby=false
  function onReady(e){
   if(e.source!==frame.contentWindow)return
   if(e.data==='dusk-lobby-v1'){lobby=true;return}
   if(e.data!=='dusk-ready-v1')return
   cleanup()
   if((replace||inLobby)&&!(replace==='auto'&&aborted)){
    // Keep the validated iframe connected. Reinserting it restarts srcdoc.
    for(const child of [...$('stage').children])if(child!==frame)child.remove()
    activeFrame=frame;inLobby=lobby
    frame.hidden=false;current=pkg
   }else frame.remove()
   resolve()
  }
  const deadline=setTimeout(()=>{cleanup();frame.remove();reject(Error('新版本启动失败'))},4500)
  window.addEventListener('message',onReady)
  frame.srcdoc=decoder.decode(unpack(pkg))
  $('stage').append(frame)
 })
}
async function remote(base){
 const request=new AbortController()
 flight=request
 const timer=setTimeout(()=>request.abort(),6500)
 try{
  const headers={Accept:'application/vnd.github+json'}
  if(base.etag&&/^(W\/)?"[a-zA-Z0-9_-]+"$/.test(base.etag))headers['If-None-Match']=base.etag
  const r=await fetch(endpoint,{headers,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:request.signal})
  if(r.status===304)return base
  if(r.status===404)throw Error('未找到公开更新包')
  if(r.status===403||r.status===429)throw Error('GitHub 暂时限制访问，请稍后再试')
  if(!r.ok)throw Error('GitHub 暂不可用（'+r.status+'）')
  const data=await r.json()
  if(data.path!=='lab/game.html'||data.encoding!=='base64'||!data.content)throw Error('更新包格式不匹配')
  return await verify({sha:data.sha,data:data.content,etag:r.headers.get('etag')})
 }catch(e){
  if(e instanceof TypeError||e.name==='AbortError')throw Error('连接 GitHub 失败或超时')
  throw e
 }finally{clearTimeout(timer);flight=null}
}
function lock(flag){
 working=flag
 for(let id of ['check','forget','apply'])$(id).disabled=flag
}
async function update(automatic){
 if(working)return
 if(!crypto.subtle){status('浏览器无法校验更新，使用本地版本');return}
 resetApply();lock(true);status('正在检查 GitHub…')
 try{
  const pkg=await remote(latest)
  if(aborted&&automatic)return
  if(pkg.build<latest.build)throw Error('远端版本较旧')
  const changed=current&&pkg.sha!==current.sha
  if(automatic?pkg.sha!==latest.sha:changed)await mount(pkg,automatic?'auto':false)
  if(aborted&&automatic)return
  latest=pkg
  let warning=''
  try{await store('put','package',pkg)}catch{warning=' · 本次未保存缓存'}
  status((current&&latest.sha!==current.sha?'新版已就绪，可立即载入或下次打开生效':changed?'已载入新版':'已是最新版本')+warning)
  if(changed&&current.sha===pkg.sha)$('settings').close()
 }catch(e){
  status((aborted&&automatic?'已跳过更新':e.message)+' · 保留本地版本')
 }finally{lock(false);status($('msg').textContent)}
}
function resetApply(){confirmSha=null;$('apply').textContent='立即载入新版'}
$('settings').onclose=resetApply
$('manage').onclick=()=>{if(!booting)$('settings').showModal()}
$('close').onclick=()=>$('settings').close()
$('check').onclick=()=>update(false)
$('apply').onclick=async()=>{
 if(working||!latest)return
 if(!inLobby&&confirmSha!==latest.sha){
  confirmSha=latest.sha
  $('apply').textContent='确认结束对局并更新'
  status('立即载入会结束当前对局。也可以关闭此窗口继续游戏。')
  return
 }
 lock(true)
 try{await mount(latest,true);$('settings').close();status('已载入新版')}
 catch{status('新版启动失败，已保留当前对局')}
 finally{lock(false);status($('msg').textContent)}
}
$('forget').onclick=async()=>{
 if(working)return
 try{
  await store('clear');latest=current
  status('更新缓存已清除，当前游戏不变')
 }catch{status('浏览器未允许清除缓存')}
}
$('skip').onclick=()=>{aborted=true;flight?.abort()}
async function boot(){
 $('manage').disabled=true
 $('zip').hidden=location.protocol==='file:'
 latest=bundled
 try{
  const cached=await store('get','package')
  if(cached&&(await verify(cached)).build>=bundled.build)latest=cached
 }catch{}
 if(!aborted)await update(true)
 else status('已跳过更新，使用本地版本')
 let text=$('msg').textContent
 try{if(!current)await mount(latest,true)}catch{
  latest=bundled;await mount(bundled,true);text='启动失败，已退回内置版本'
 }
 booting=false;$('manage').disabled=false;status(text)
}
boot().catch(()=>{status('启动失败，请重新下载完整安装包')})
