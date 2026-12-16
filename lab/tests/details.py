from pathlib import Path
from playwright.sync_api import sync_playwright
game=(Path(__file__).resolve().parents[1]/'game.html').read_text()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [390,1280]:
  p=b.new_page(viewport=dict(width=width,height=900))
  errors=[]
  p.on('pageerror',lambda e:errors.append(e))
  p.set_default_timeout(2500)
  p.emulate_media(reduced_motion='reduce');p.set_content(game)
  p.evaluate('()=>{info.close();start(9);m.b=[unit(11),unit(12),unit(4)];m.trades=5;m.reserve=[{...unit(55),fryGrowth:4}];m.shop=[{...unit(51),z:2}];draw()}')
  assert p.locator('[data-slot="0"] .giantProgress').count()==1
  assert p.locator('.giantProgress').count()==1
  assert '5/6' in p.locator('.giantProgress').inner_text()
  assert '4/9' in p.locator('.hand .fryCount').inner_text()
  p.locator('[data-shop="0"]').first.hover()
  p.wait_for_selector('.sheet .keywordSide')
  p.evaluate("inspect('shop',0)")
  grid=p.locator('dialog .detailGrid')
  effect=grid.locator('.effect').inner_text()
  assert '+16/+16' in effect and '+8/+8' not in effect and '金色' not in effect
  assert grid.locator('.keywordSide b').all_text_contents().count('亡语')==1
  assert grid.evaluate('g=>g.scrollWidth<=g.clientWidth+1')
  a=grid.locator('.sheetTitle').bounding_box()
  c=grid.locator('.keywordSide').bounding_box()
  assert c['y']>=a['y']+a['height'] if width<680 else c['x']>=a['x']+a['width']
  p.evaluate("()=>{info.close();m.market=2;m.heat=1;m.b[1].z=2;battlecry(m,m.b[1]);draw()}")
  assert p.locator('dialog .cta').count()==2
  p.locator('dialog .cta').last.click()
  assert p.evaluate('m.b[2].a')==8
  p.evaluate('book(3,true)')
  assert '鱼人侠' in p.locator('.book').inner_text()
  for gold in ('true','false'):
   p.evaluate('book(2,'+gold+')')
   card=p.locator('.book [data-book="52"]')
   assert card.locator('p').inner_text()=='风怒。第一击顺劈，第二击冻结主目标。'
  assert not errors, errors
  p.close()
