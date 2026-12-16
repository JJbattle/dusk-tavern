from pathlib import Path
from playwright.sync_api import sync_playwright
game=(Path(__file__).resolve().parents[1]/'game.html').read_text()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [390,1280]:
  p=b.new_page(viewport=dict(width=width,height=840))
  p.set_default_timeout(3000)
  p.set_content(game)
  p.evaluate("""()=>{start(9);m.b=[unit(0),unit(63),unit(55),Object.assign(unit(54),{z:2})];arrange(m.b);give(m,unit(60));draw();
   dropCard({zone:'reserve',u:m.reserve[0]},app.querySelector('[data-slot="4"]'))}""")
  assert p.locator('dialog[open] .cta').count()==3
  assert p.evaluate("m.prompts[0].valid.map(v=>v.id)")==[0,63,55]
  p.locator('dialog .cta').last.click()
  assert p.evaluate("m.reserve[0].id===55&&m.b[3].slot===4&&m.g===3")
  p.locator('.board [data-slot="1"]').click()
  p.locator('[onclick="ability(63)"]').click()
  p.locator('dialog[open] .entry b').first.click()
  assert p.evaluate("m.reserve[1].id===0&&m.g===2&&m.b.length===3&&m.b[1].z===2&&m.b[0].used.includes(63)")
  p.close()
 b.close()
print('return UI ok')
