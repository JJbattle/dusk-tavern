from pathlib import Path
from playwright.sync_api import sync_playwright

game = (Path(__file__).resolve().parents[1] / 'game.html').read_text()
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for width in (320, 390, 1280):
        page = browser.new_page(viewport=dict(width=width, height=844))
        page.set_default_timeout(3000)
        errors = []
        page.on('pageerror', lambda e: errors.append(e))
        page.set_content(game)
        page.evaluate("""()=>{
          start(6);m.l=5;m.bought=2;m.shop=[unit(1)];draw();act('buy',0)
        }""")
        assert page.locator('dialog[open] .entry .cta').count()==3
        page.locator('dialog[open] .entry .cta').first.click()
        assert page.evaluate('m.reserve.length===2 && m.reserve.every(v=>nativeType(v,0))')
        page.evaluate("""()=>{
          m.b=[25,50,45,53,49,51,47].map(unit);foe.b=[unit(1)];foe.hero=9;draw()
          const before=players.map(p=>p.h)
          busy=true;rank=5;begin(duel(m,foe),before);show(0)
        }""")
        assert page.evaluate("[...document.querySelectorAll('.team')].length===2 && [...document.querySelectorAll('.team')].every(row=>row.children.length===7 && new Set([...row.children].map(e=>e.offsetTop)).size===1)")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        page.evaluate('show(replay.frames.length-1)')
        assert '40 → 36' in page.locator('.summary').inner_text()
        assert page.locator('.recap').count()==2
        assert '触发发现 1 次' in page.locator('.side0').inner_text()
        assert page.locator('.contributors img').count()==7
        page.locator('.breakdown summary').click()
        assert page.locator('.breakdown tbody tr').count()==10
        page.evaluate('show(0);show(replay.frames.length-1)')
        assert page.evaluate("foe.h===36 && document.documentElement.scrollWidth<=innerWidth")
        assert not errors, errors
        page.close()
        print(width, 'recap passed')
