from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
    b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width in (320,390,1280):
        p=b.new_page(viewport=dict(width=width,height=760))
        errors=[]
        p.on('pageerror',lambda e:errors.append(e))
        p.set_default_timeout(3500)
        p.set_content(Path('game.html').read_text())
        p.evaluate("()=>{start(9);round=6;m.l=3;m.b=[unit(48),unit(37)];m.offer=[604,605,608,610];rewardMenu()}")
        p.locator('[onclick="takePrize(604)"]').click()
        assert '厚皮野猪' in p.locator('.huntLog').inner_text()
        p.evaluate('()=>{for(round=7;round<=9;round++)offerRound(m);round=9;rewardMenu()}')
        assert '进阶' in p.locator('[onclick="takePrize(904)"]').inner_text()
        p.locator('[onclick="takePrize(904)"]').click()
        assert p.evaluate('m.reserve[0].id===41 && document.documentElement.scrollWidth<=innerWidth')
        p.evaluate('()=>{start(9);m.rewards=[601];m.progress[601]=4;m.reserve=[unit(0)];draw();act("deploy",0)}')
        assert '元素共鸣' in p.locator('#info').inner_text()
        p.locator('#info .cta').first.click()
        assert p.evaluate('m.reserve.length===2')
        assert not errors,errors
        p.close()
        print(width,'passed')
    b.close()
