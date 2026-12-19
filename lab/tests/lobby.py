from pathlib import Path
from playwright.sync_api import sync_playwright
game=(Path(__file__).resolve().parents[1]/'game.html').read_text()
with sync_playwright() as w:
    b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width in [320,390,820,1280]:
        p=b.new_page(viewport=dict(width=width,height=860))
        p.set_default_timeout(3000)
        p.set_content(game)
        cards=p.locator('.heroes button')
        assert '4 族' in p.locator('.poolLabel').inner_text()
        p.evaluate('()=>{tribeOrder=[5,3,2,1,0];heroOrder=[6,1,2,3];renderLobby()}')
        p.locator('.level button').nth(1).click()
        assert '3 族' in p.locator('.poolLabel').inner_text()
        assert '雪芯' not in cards.locator('b').all_text_contents()
        cards.first.click()
        assert p.evaluate('activeTribes.join() === "5,3,2" && players.every(p=>p.hero!==6&&p.shop.every(available))')
        p.evaluate('choose()')
        p.locator('.level button').last.click()
        assert '5 族' in p.locator('.poolLabel').inner_text()
        if width in (320,390):
            p.set_viewport_size(dict(width=width,height=590))
            assert p.locator(".routes .cta").bounding_box()["y"]+32<=590
        names=cards.locator('b').all_text_contents()
        assert len(set(names))==len(names)==3 and '白板' not in names
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.locator('.routes button').first.click()
        p.locator('dialog .close').click()
        assert names==cards.locator('b').all_text_contents()
        cards.nth(1).click()
        assert p.evaluate('heroes[m.hero]')==names[1]
        assert p.evaluate('difficulty===2&&players.length===8&&new Set(players.map(v=>v.hero)).size===8')
        p.evaluate('()=>{R=()=>0;rank=1;finish()}')
        assert cards.locator('b').all_text_contents()==['符火师','逆时客','星瞳']
        p.evaluate('()=>{R=()=>0.999;rank=1;finish()}')
        assert cards.locator('b').all_text_contents()==['眠月','换形师','雪芯']
        p.locator('.routes .cta').click()
        assert p.evaluate('players.every(v=>v.hero===9)')
        p.close()
        print(width,'passed')
    b.close()
