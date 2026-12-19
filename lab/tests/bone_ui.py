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
  assert '百兽之王' in button.inner_text() and '+4/+4' not in button.inner_text()
  button.click()
  gold=entries.filter(has_text='守墓人')
  assert '+8/+8' in gold.locator('.attachedSkills').inner_text()
  assert p.evaluate("info.scrollWidth<=info.clientWidth")
  gold.click()
  assert p.evaluate("m.b.some(v=>v.id===19&&has(v,50)&&has(v,23))")
  assert p.evaluate("""()=>{const html=boneSkills({技能:[22,98]})
    return html.includes('击杀敌军')&&!html.includes('脆弱、圣盾')&&!html.includes('开战暂回手')}""")
  assert not errors,errors
  p.close()
  print(width,'ok')
