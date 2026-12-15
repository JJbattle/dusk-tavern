from pathlib import Path
from playwright.sync_api import sync_playwright
game=(Path(__file__).resolve().parents[1]/'game.html').read_text()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [390,1280]:
  p=b.new_page(viewport=dict(width=width,height=840))
  p.set_default_timeout(3000)
  p.set_content(game)
  p.evaluate("""()=>{start(9);m.b=[unit(0),unit(63),Object.assign(unit(54),{z:2})];arrange(m.b);give(m,unit(61));draw();
   dropCard({zone:'reserve',u:m.reserve[0]},app.querySelector('[data-slot="4"]'))}""")
  assert p.locator('dialog[open] .cta').count()==2
  p.locator('dialog .cta').first.click()
  assert p.evaluate("m.reserve[0].id===0&&m.reserve[0].shield&&m.b[2].slot===4&&m.g===3")
  p.locator('.board [data-slot="1"]').click()
  p.locator('[onclick="ability(63)"]').click()
  p.locator('dialog[open] .entry b').click()
  assert p.evaluate("m.reserve[1].id===61&&m.g===2&&m.b.length===2&&m.b[1].z===2&&m.b[0].used.includes(63)")
  p.close()
 b.close()
print('return UI ok')
