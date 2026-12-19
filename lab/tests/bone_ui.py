from pathlib import Path
from playwright.sync_api import sync_playwright
game=(Path(__file__).resolve().parents[1]/'game.html').read_text()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [320,390,1280]:
  p=b.new_page(viewport=dict(width=width,height=900))
  errors=[]
  p.on('pageerror',lambda e:errors.append(e))
  p.set_default_timeout(2500)
  p.emulate_media(reduced_motion='reduce');p.set_content(game)
  p.evaluate('()=>{start(9);m.b=[unit(20),unit(1)];dropBone(m,unit(50),m.b,["技能"]);draw()}')
  if width<=850:p.locator(".trayTabs button").last.click()
  button=p.locator('button[onclick="boneMenu(0)"]')
  assert button.inner_text()=='贴附 · 百兽之王'
  button.click()
  assert '野兽' in p.locator('dialog h3').inner_text() and '+4/+4' in p.locator('dialog h3').inner_text()
  entries=p.locator('dialog button.entry')
  assert '技能仅给第 2 格' in entries.last.inner_text()
  entries.last.click()
  p.locator('.board [data-slot="0"]').click()
  assert '亡灵 / 野兽' in p.locator('.panel .sheetTitle').inner_text()
  assert p.evaluate('m.b.every(v=>nativeType(v,2))&&!has(m.b[0],50)&&has(m.b[1],50)')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.evaluate("""()=>{start(9);m.b=[unit(33),unit(50),unit(19)];arrange(m.b);
    m.b[1].undead=true;m.b[1].skills.push(23);m.b[2].z=2;sel=0;draw();ability(33)}""")
  entries.filter(has_text='百兽之王').first.click()
  choice=entries.filter(has_text='技能 · 基础效果')
  assert choice.locator('.skillRow').count()==2
  assert '+4/+4' in choice.inner_text() and '获得残骸时' in choice.inner_text()
  choice.click()
  if width<=850:p.locator(".trayTabs button").last.click()
  assert '百兽之王' in button.inner_text() and '+4/+4' not in button.inner_text()
  button.click()
  gold=entries.filter(has_text='守墓人')
  assert '+8/+8' in gold.locator('.attachedSkills').inner_text()
  assert p.evaluate("info.scrollWidth<=info.clientWidth")
  gold.click()
  assert p.evaluate("m.b.some(v=>v.id===19&&has(v,50)&&has(v,23))")
  assert p.evaluate("""()=>{const html=boneSkills({技能:[22,98]})
    return html.includes('首次击杀敌军')&&!html.includes('脆弱、圣盾')&&!html.includes('开战暂回手')}""")
  if width==390:
   p.evaluate("""()=>{start(9);m.b=[unit(19)];m.reserve=[unit(5)]
    m.bones=Array.from({length:16},()=>({攻击:2}));draw()}""")
   tabs=p.locator('.trayTabs button')
   tray=p.locator('.boneTray')
   hand=p.locator('.hand .held').first
   def layout():
    return p.locator('.board').bounding_box()['y'],p.locator('.commandRow').bounding_box()['height']
   before=layout()
   tabs.last.click()
   assert not hand.is_visible() and layout()==before
   tray.evaluate('el=>el.scrollTop=90')
   p.evaluate('draw()')
   assert tray.evaluate('el=>el.scrollTop')==90
   tray.locator('button').last.click()
   entries.first.click()
   assert tray.is_visible() and tray.locator('button').count()==15
   tabs.first.click()
   assert hand.is_visible()
   tabs.last.click()
   p.set_viewport_size(dict(width=1280,height=900))
   p.wait_for_selector('.boardActions .boneChoice')
   assert hand.is_visible()
   p.set_viewport_size(dict(width=390,height=900))
   p.wait_for_selector('.boneTray .boneChoice',state='attached')
   tabs.last.click()
   p.evaluate('()=>{m.bones.length=1;draw()}')
   tray.locator('button').first.click()
   entries.first.click()
   assert hand.is_visible() and tabs.count()==0
  assert not errors,errors
  p.close()
  print(width,'ok')
