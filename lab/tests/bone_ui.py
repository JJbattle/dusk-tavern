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
  assert '野兽' in button.inner_text() and '百兽之王' in button.inner_text()
  button.click()
  entries=p.locator('dialog button.entry')
  assert '技能仅给第 2 格' in entries.last.inner_text()
  entries.last.click()
  p.locator('.board [data-slot="0"]').click()
  assert '亡灵 / 野兽' in p.locator('.panel .sheetTitle').inner_text()
  assert p.evaluate('m.b.every(v=>nativeType(v,2))&&!has(m.b[0],50)&&has(m.b[1],50)')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not errors,errors
  p.close()
  print(width,'ok')
