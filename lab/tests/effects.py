from pathlib import Path
from playwright.sync_api import sync_playwright

game = (Path(__file__).resolve().parents[1] / 'game.html').read_text()
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for width in (390, 1280):
        page = browser.new_page(viewport=dict(width=width, height=844))
        errors = []
        page.on('pageerror', lambda e: errors.append(e))
        page.set_content(game)
        page.evaluate('''()=>{
            start(9); m.shop=[unit(51)]; m.reserve=[unit(54)]; m.b=[unit(0)]; draw()
        }''')
        assert page.locator('.shop .seal').count() == 4
        assert page.locator('.hand .s-cry').count() == 1
        page.evaluate("act('deploy',0)")
        assert page.locator('.board .s-cry').count() == 1
        assert page.locator(".board .skillFlash").inner_text()=="战吼"
        page.evaluate('''()=>{
            R=()=>.75; m.b=[unit(0)]; foe.b=[Object.assign(unit(54),{reborn:true,h:1,a:4})]
            busy=true; rank=5; begin(duel(m,foe),players.map(p=>p.h)); clearTimeout(timer)
        }''')
        assert page.locator('.strike .aura-shield').count() == 1
        assert page.locator('.strike .crack').count() == 1
        assert '复生' in page.locator('.graveMark').inner_text()
        assert "亡语" in page.locator(".target .skillFlash").inner_text()
        page.evaluate('()=>{show(1,true); clearTimeout(timer)}')
        assert '复生' in page.locator('.event').inner_text()
        assert page.locator('.team .arriving').count() == 1
        page.evaluate('()=>{show(2,true); clearTimeout(timer)}')
        assert page.locator('.attackReason').inner_text() == '风怒'
        assert page.locator('.s-reborn,.s-shield').count() == 0
        page.emulate_media(reduced_motion='reduce')
        page.evaluate('()=>{show(0,true); clearTimeout(timer)}')
        assert page.evaluate('document.querySelector(".s-wind").getAnimations().length') == 0
        assert not errors, errors
        page.evaluate("""()=>{m.b=[38,50,37].map(unit);foe.b=[unit(1)];busy=true;begin(duel(m,foe),players.map(p=>p.h));clearTimeout(timer)}""")
        assert "协同" in page.locator(".team").last.locator('[data-slot="1"] .skillFlash').inner_text()
        page.close()
    browser.close()
print('keyword effects ok')
