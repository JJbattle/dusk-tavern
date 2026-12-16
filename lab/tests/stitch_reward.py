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
  for chain in [False,True]:
   p.evaluate('''chain=>{
    start(9);m.l=3
    if(chain)repeat(2,()=>give(m,unit(27)))
    m.b=[unit(20),unit(20)]
    give(m,unit(20));draw()
   }''',chain)
   count=2 if chain else 1
   assert '发现×'+str(count) in p.locator('.hand .held').inner_text()
   p.locator('.hand .held').click()
   p.locator('dialog .cta').click()
   for i in range(count):
    assert '三连发现' in p.locator('dialog h2').inner_text()
    assert p.evaluate('pending.length===3&&pending.every(v=>v.l===4)')
    p.locator('dialog .cta').first.click()
   assert p.evaluate('!pending.length&&!info.open&&m.b[0].id===27&&m.reserve.length')==count
   assert not errors,errors
  p.close()
  print(width,'passed')
