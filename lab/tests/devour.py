from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    browser=w.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for width in (390,1280):
        p=browser.new_page(viewport=dict(width=width,height=844))
        p.set_default_timeout(3000)
        p.set_content((Path(__file__).resolve().parents[1]/'game.html').read_text())
        p.evaluate("""()=>{start(9);m.b=[unit(69)];arrange(m.b);m.shop=[unit(37),unit(43)];draw()}""")
        p.locator('.board [data-slot="0"]').click()
        p.locator('[onclick="ability(69)"]').click()
        target=p.locator('dialog[open] .entry').nth(1)
        assert '13/12' in target.inner_text()
        target.click()
        assert p.evaluate('!m.b.length&&m.shop[1].id===69&&m.shop[1].a===13&&m.g===3')
        p.evaluate("()=>{act('buy',1);dropCard({zone:'reserve',u:m.reserve[0]},app.querySelector('[data-slot=\"1\"]'))}")
        p.locator('.board [data-slot="1"]').click()
        assert p.evaluate('m.b[0].slot===1&&m.g===0&&m.b[0].used.includes(69)')
        p.close()
    browser.close()
print('devour UI passed')
