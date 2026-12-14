from pathlib import Path
from playwright.sync_api import sync_playwright

game = (Path(__file__).resolve().parents[1] / 'game.html').read_text()
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for width in (390,1280):
        p = browser.new_page(viewport=dict(width=width,height=840))
        p.set_default_timeout(3000)
        p.set_content(game)
        for level in range(1,6):
            p.evaluate("""l=>{
                start(9); repeat(3,()=>give(m,unit(54)));m.l=l;draw()
                if(l%2)dropCard({zone:'reserve',u:m.reserve[0]},app.querySelector('.board .slot'))
                else act('deploy',0)
            }""",level)
            assert p.locator('dialog[open] .entry .cta').count()==3
            assert p.evaluate('m.reserve.length')==0
            assert p.evaluate('new Set(pending.map(v=>v.id)).size')==3
            assert p.evaluate('pending.map(v=>v.l)')==[min(level+1,5)]*3
            p.keyboard.press('Escape')
            j=level%3
            expected=p.evaluate('j=>pending[j].id',j)
            p.locator('dialog[open] .entry .cta').nth(j).click()
            assert p.evaluate('m.reserve.map(v=>v.id)')==[expected,55,55]
            assert p.evaluate('!pending.length && !info.open && !takeDiscovery(0)')
        p.evaluate("()=>{start(3);m.pot=[unit(1),unit(1)];act('cook',0)}")
        assert '出锅' in p.locator('dialog h2').inner_text()
        p.locator('dialog .entry .cta').first.click()
        assert p.evaluate('m.reserve.length')==1
        p.close()
    browser.close()
print('discovery ok')
