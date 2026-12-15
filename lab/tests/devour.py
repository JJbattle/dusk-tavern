from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    browser=w.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for width in (390,1280):
        p=browser.new_page(viewport=dict(width=width,height=844))
        p.set_default_timeout(3000)
        p.set_content((Path(__file__).resolve().parents[1]/'game.html').read_text())
        p.evaluate("""()=>{start(9);m.g=5;m.b=[unit(69)];arrange(m.b);m.shop=[unit(37),unit(43)];draw()}""")
        p.locator('.board [data-slot="0"]').click()
        p.locator('[onclick="ability(69)"]').click()
        assert p.evaluate('!m.b.length&&m.shop.length===2&&m.g===1&&m.reserve[0].diving')
        assert '预计 +7/+6' in p.locator('.undeadRule').first.inner_text()
        p.get_by_role("button",name="⟳ 刷新").click()
        assert p.evaluate('m.reserve[0].a===15&&m.reserve[0].h===14&&!diver(m)&&m.g===0')
        p.close()
    browser.close()
print('dive UI passed')
