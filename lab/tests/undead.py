from pathlib import Path
from playwright.sync_api import sync_playwright
game=(Path(__file__).resolve().parents[1]/'game.html').read_text()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in (320,390,1280):
  p=b.new_page(viewport=dict(width=width,height=870))
  p.set_default_timeout(3500)
  p.set_content(game)
  p.locator('.level button').get_by_text("挑战").click()
  assert p.evaluate('difficulty===2 && document.documentElement.scrollWidth<=innerWidth')
  p.evaluate("start(9);m.shop=[unit(18)];draw()")
  rule=p.locator('.undeadRule')
  assert '+1 攻击' in rule.inner_text()
  p.evaluate("m.b=[unit(18),unit(30)];draw()")
  assert '+2 攻击' in rule.inner_text()
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.evaluate("m.b[1].z=2;draw()")
  assert '+3 攻击' in rule.inner_text()
  p.evaluate('fight();show(replay.frames.length-1)')
  assert p.locator('.summary').count()
  print(width,'ok')
