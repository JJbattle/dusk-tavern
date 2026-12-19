from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for width in (320,390,1280):
        p=browser.new_page(viewport=dict(width=width,height=844))
        p.set_default_timeout(3500)
        errors=[]
        p.on('pageerror',lambda error:errors.append(str(error)))
        p.set_content((Path(__file__).resolve().parents[1]/'game.html').read_text())
        p.evaluate("()=>{start(9);m.shop=[unit(91)];draw()}")
        p.locator('[data-shop="0"]').click()
        p.locator('dialog .cta').last.click()
        assert p.evaluate("m.g===1&&m.reserve[0].id===91")
        p.locator('[data-hand="0"]').click()
        p.locator('dialog .cta').last.click()
        def ability(slot,id):
            p.locator(f'.board [data-slot="{slot}"]').click()
            p.locator(f'.formationLine [onclick="ability({id})"]').click()
        ability(0,91)
        assert p.evaluate("!m.g&&m.b[1].id===92")
        ability(1,92)
        assert p.evaluate("m.sacrifices===1&&m.b.length===1&&m.b[0].a===4&&!m.reserve.length")
        assert '献祭次数 1 次' in p.locator('.abyssCount').inner_text()
        p.emulate_media(reduced_motion='reduce')
        p.evaluate("()=>{m.g=1;m.reserve=[];m.b=[91,92,92].map(unit);arrange(m.b);draw()}")
        ability(0,91)
        assert p.evaluate("m.reserve[0].id===92&&m.reserve[0].z===2")
        for z in [1,2]:
            p.emulate_media(reduced_motion='no-preference' if z==1 else 'reduce')
            p.evaluate("""z=>{start(9);m.g=5;m.sacrifices=3;m.reserve=[{...unit(69),z}];m.shop=[1,2,3,4,72].map(unit);draw();act('deploy',0)}""",z)
            assert p.evaluate("m.shop.length===0")
            assert p.locator(".abyss .prey").count()==(5 if z==1 else 0)
            assert f"+{15*z+5}/+{15*z+5}" in p.locator(".abyss strong").inner_text()
            ability(0,69)
            assert p.evaluate("m.g===1&&m.reserve[0].id===69")
            p.evaluate("act('roll')")
            assert p.evaluate("m.reserve[0].a")==8+15*z+5
        p.evaluate("""()=>{start(9);m.g=1;m.b=[unit(91),unit(1)];m.b[0].skills.push(69,24);
           m.b[0].used.push(24);sel=0;draw()}""")
        row=p.locator('.formationLine')
        assert row.locator('button.cta').count()==3
        assert row.locator('[onclick="ability(69)"]').is_disabled()
        assert '本轮已用' in row.locator('[onclick="ability(24)"]').inner_text()
        assert row.locator('[onclick="ability(91)"]').is_enabled()
        assert row.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
        p.evaluate('()=>{sel=1;draw()}')
        assert not row.locator('button.cta').count() and '法术' not in row.inner_text()
        assert not errors, errors
        p.close()
    browser.close()
print('servant, offering, triple and leviathan UI passed')
