from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    browser = w.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for width in (320, 1280):
        page = browser.new_page(viewport=dict(width=width, height=844))
        errors = []
        page.on('pageerror', lambda e: errors.append(e))
        page.set_content((Path(__file__).resolve().parents[1]/'game.html').read_text())
        page.evaluate("""()=>{
          start(9);m.b=[unit(70)];m.reserve=[unit(69)]
          foe.b=[{...unit(1),a:99,h:14}];R=()=>0
          busy=true;rank=5;begin(duel(m,foe),players.map(p=>p.h));show(1)
        }""")
        assert '深海巨兽 从手牌登场' in page.locator('.event').inner_text()
        assert '深海巨兽' in page.locator('.team .arriving').inner_text()
        page.evaluate('show(2,true)')
        assert '反击' in page.locator('.event').inner_text()
        assert '深海巨兽' in page.locator('.team .strike').inner_text()
        assert '万潮召集者' in page.locator('.team .strike').get_attribute('data-reason')
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert not errors, errors
        page.close()
    browser.close()
print('queued fish replay passed')
