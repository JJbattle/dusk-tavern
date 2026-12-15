from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
    b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width in (390,1280):
        p=b.new_page(viewport=dict(width=width,height=844))
        p.set_default_timeout(3000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(e))
        p.set_content((Path(__file__).resolve().parents[1]/'game.html').read_text())
        for level in (3,5):
            p.evaluate("level=>{start(7);m.l=level;m.b=[{...unit(45),slot:2,a:32,h:53}];draw()}",level)
            p.locator('.board [data-slot="2"]').click()
            p.get_by_text('升星发现' if level==5 else '同星发现',exact=True).click()
            assert p.evaluate('new Set(m.shape.choices.map(x=>x.id)).size===3')
            p.locator('dialog[open] button').first.click()
            assert p.evaluate('m.b[0].slot===2&&m.b[0].a===32&&m.b[0].h===53&&m.used')
            assert p.evaluate('m.b[0].l')==(5 if level==5 else 4)
        p.evaluate("()=>{start(4);draw()}")
        for i in (2,3):
            p.locator('.heroActions button').nth(i).click()
            assert p.evaluate('m.g===2') and p.evaluate('m.mark')==i
        p.evaluate("()=>{start(8);round=5;newTurn(m);spend(m,3);draw()}")
        p.locator('.heroActions button').click()
        assert p.evaluate('m.bank===3')
        assert not errors,errors
        p.close()
    b.close()
print('hero trial UI passed')
