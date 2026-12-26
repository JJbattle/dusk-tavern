"""Replay snapshots, keyword origin, desktop hover and phone long press.
Set DUSK_SHOTS to export snapshots, optionally DUSK_OLD for baseline HTML.
"""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
lab=Path(__file__).resolve().parents[1]
old=os.getenv('DUSK_OLD')
shots=os.getenv('DUSK_SHOTS')
setup="""()=>{
  R=()=>.31;start(9);busy=true
  m.b=[110,93,96,101,105,98,107].map(unit)
  m.b[0].happy=true
  foe.b=[0,1,4,52,51,55,1].map(i=>({...unit(i),a:3,h:50}))
  const before=players.map(v=>v.h)
  replay={...duel(m,foe),before,out:[]}
  show(0)
}"""
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width in (390,1280,320):
        heights=[]
        for path in ([Path(old)] if old else [])+[lab/'game.html']:
            phone=width<600
            p=browser.new_page(viewport=dict(width=width,height=844),has_touch=phone,reduced_motion='reduce')
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.set_default_timeout(3200)
            p.set_content(path.read_text())
            p.evaluate(setup)
            label='old' if str(path)==old else 'new'
            if shots:p.screenshot(path=f'{shots}/{label}-{width}.png')
            heights.append(p.locator('footer').bounding_box()['y'])
            if label=='old':
                p.close()
                continue
            print(width, heights, p.locator('.shift').inner_text())
            assert '开工 7' in p.locator('.shift').inner_text()
            assert '摸鱼至' not in p.locator('.arena').inner_text()
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
            p.evaluate('show(0,true)')
            p.locator('.payLog summary').click()
            assert p.evaluate('!playing && document.querySelector("details[open]")!==null')
            assert '开工 ·' in p.locator('.payLog').inner_text()
            p.evaluate("""()=>{
              start(9);busy=true;R=()=>.75
              const v={...unit(93),wind:true,shield:true,venom:true}
              const b=unit(96)
              applyInheritance(v,b,['关键词','技能'])
              b.a=8;b.h=120;b.guard=true
              m.b=[b,unit(108)]
              foe.b=[{...unit(1),h:90,a:2,guard:true},unit(1)]
              const before=players.map(v=>v.h)
              replay={...duel(m,foe),before,out:[]}
              show(0)
            }""")
            card=p.locator('.team').last.locator('[data-slot="0"]')
            if phone:
                p.evaluate('speed=.5;show(0,true)')
                c=card.bounding_box()
                session=p.context.new_cdp_session(p)
                session.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=c['x']+10,y=c['y']+20)]))
            else:card.hover()
            sheet=p.locator('.sheet .detailGrid')
            sheet.wait_for()
            if shots:p.screenshot(path=f'{shots}/keys-{width}.png')
            assert sheet.locator('.traits').first.bounding_box()['y']<sheet.locator('.effect').bounding_box()['y']
            assert '继承' in sheet.locator('.traits').first.inner_text()
            assert '继承' in sheet.locator('.passed').inner_text()
            assert sheet.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
            if phone:
                assert not p.evaluate('playing')
                session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
            assert p.evaluate("""()=>{
              const frames=replay.frames.slice(0,-1)
              const used=frames.find(f=>f[0].some(u=>u.spent?.venom&&u.spent.shield))
              const el=document.createElement('div')
              el.innerHTML=cardDetails(used[0].find(u=>u.id===96))
              const gone=el.querySelector('.spent').textContent
              const tower=frames[0][0].find(u=>u.id===108)
              return gone.includes('烈毒')&&gone.includes('圣盾')&&cardDetails(tower).includes('本场</small>')&&!m.b[0].spent
            }"""
            )
            p.evaluate('''()=>{
              show(replay.frames.findIndex(f=>f[0].some(u=>u.spent?.venom&&u.spent.shield)))
              showCard(app.querySelectorAll('.team')[1].querySelector('[data-slot="0"]'))
            }''')
            assert '已消耗' in sheet.locator('.spent').inner_text()
            if shots:p.screenshot(path=f'{shots}/spent-{width}.png')
            assert p.evaluate('''()=>{
              swallowUntil=0
              show(0,true)
              app.querySelector('.team .card').click()
              return info.open&&!playing&&!!info.querySelector('.effect')
            }''')
            assert not errors,errors
            p.close()
    browser.close()
