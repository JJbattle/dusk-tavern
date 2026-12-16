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
  p.evaluate('book(4)')
  assert p.locator('.book .preview').count()==20  # 19 regulars and the neutral offering
  assert p.evaluate('new Set([...document.querySelectorAll(".book img")].map(i=>i.src)).size')==20
  p.evaluate('()=>{info.close();start(0);m.l=5;m.shop=[90,83,82,87,88,79].map(unit);draw()}')
  assert p.evaluate("document.documentElement.scrollWidth<=innerWidth && !app.innerText.includes('NaN')")
  if width>620: assert p.evaluate('()=>{const s=app.querySelector(".shop");return s.scrollWidth<=s.clientWidth+1}')
  p.evaluate('()=>{m.b=[unit(1)];arrange(m.b);give(m,unit(72));act("deploy",0)}')
  assert p.locator('dialog .cta').count()==1
  p.locator('dialog .cta').click()
  assert p.evaluate('!info.open&&m.b[0].h===5&&m.b[0].guard')
  p.evaluate('()=>{give(m,unit(72));act("deploy",0)}')
  assert p.locator('dialog .cta').count()==2
  p.locator('dialog .cta').filter(has_text='移除嘲讽').click()
  assert p.evaluate('!info.open&&m.b[0].a===5&&!m.b[0].guard&&m.b[0].h===5')
  p.evaluate('()=>{start(9);m.b=[unit(55)];arrange(m.b);repeat(3,()=>give(m,unit(79)));act("deploy",0)}')
  assert '三连' in p.locator('dialog h2').inner_text()
  p.locator('dialog .cta').first.click()
  p.locator('dialog .cta').first.click()
  assert p.evaluate('pending.every(v=>v.t===3&&v.l===2)&&pending.length===3')
  p.locator('dialog .cta').first.click()
  assert p.evaluate('!info.open&&m.reserve.length===2&&m.b.length===1')
  p.evaluate('()=>{start(9);m.b=[unit(90),unit(0)];sel=0;draw();ability(90)}')
  p.locator('dialog .entry b').first.click()
  assert p.evaluate('m.g===1&&m.b[0].a===10&&m.b.length===1')
  p.evaluate('()=>{start(9);give(m,unit(77));act("deploy",0)}')
  assert p.evaluate('pending.length===3&&pending.every(v=>v.l===4)')
  p.locator('dialog .cta').first.click()
  assert p.evaluate('m.reserve[0].l===4&&!m.due.length')
  p.evaluate('()=>{start(9);give(m,unit(73));act("deploy",0)}')
  assert '还剩 3 轮' in p.locator('.due').inner_text()
  assert not errors,errors
  p.close()
 b.close()
print('neutral UI ok')
