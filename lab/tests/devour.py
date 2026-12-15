from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    browser=w.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for width in (390,1280):
        p=browser.new_page(viewport=dict(width=width,height=844))
        p.set_default_timeout(3000)
        p.set_content((Path(__file__).resolve().parents[1]/'game.html').read_text())
        p.evaluate("""()=>{start(9);m.g=5;m.b=[unit(69)];arrange(m.b);m.reserve=[unit(37),unit(43)];draw()}""")
        p.locator('.board [data-slot="0"]').click()
        p.locator('[onclick="ability(69)"]').click()
        p.locator(".food").first.click()
        p.locator(".food").first.click()
        assert p.locator(".feast").is_disabled()
        p.locator(".close").click()
        assert p.evaluate('m.g===5&&m.reserve.length===2')
        p.locator('[onclick="ability(69)"]').click()
        for card in p.locator(".food").all(): card.click()
        assert "永久 +7/+6" in p.locator(".feast").inner_text()
        p.locator(".feast").click()
        assert p.evaluate('m.b[0].a===15&&m.b[0].h===14&&!m.reserve.length&&m.g===4')
        assert p.locator(".abyss .prey").count()==2
        assert "永久 +7/+6" in p.locator(".abyss strong").inner_text()
        p.locator(".abyss").wait_for(state="detached")
        p.emulate_media(reduced_motion="reduce")
        p.evaluate("""()=>{m.b[0].z=2;newTurn(m);m.reserve=[unit(37),unit(43)];sel=0;draw();ability(69)}""")
        for card in p.locator(".food").all(): card.click()
        p.locator(".feast").click()
        assert "永久 +14/+12" in p.locator(".abyss strong").inner_text()
        assert p.locator(".abyss .prey").count()==0
        p.close()
    browser.close()
print('dive UI passed')
