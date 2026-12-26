"""First match advice, mobile layout and persistence in the sandboxed launcher."""
from pathlib import Path
from playwright.sync_api import sync_playwright

base=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path='/usr/bin/chromium')
    for width,height in [(320,540),(390,620),(1280,720)]:
        p=browser.new_page(viewport=dict(width=width,height=height),has_touch=True,is_mobile=width<850)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(4000)
        p.set_content((base/'game.html').read_text())
        p.evaluate("()=>{start(9);m.shop=[unit(37),unit(1)];draw()}")
        assert '挑一张' in p.locator('#hint').inner_text()
        p.evaluate("act('buy',0)")
        assert p.evaluate("advice()[0].includes('上阵')")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        p.locator('.askCoach').tap()
        p.locator('#coachLocate').tap()
        assert p.locator('.hand .coachFocus').count()
        p.evaluate("()=>{act('deploy',0);m.c=4;m.g=4;round=2;hint='';draw()}")
        before=p.evaluate('JSON.stringify(m)')
        p.locator('.askCoach').tap()
        assert '还剩 0 金' in p.locator('#info').inner_text()
        p.locator('#coachLocate').tap()
        assert p.locator('.shopline .coachFocus').count()
        assert before==p.evaluate('JSON.stringify(m)')
        p.evaluate('()=>{m.g=6;m.shop=[unit(91)];draw()}')
        assert '还能买' in p.locator('#hint').inner_text()
        p.evaluate('()=>{m.reserve=[unit(37)];m.shop=[unit(37)];draw()}')
        assert '三连' in p.locator('#hint').inner_text()
        p.evaluate("()=>{m.reserve[0].unlockRound=4;draw()}")
        assert '三连' not in p.locator('#hint').inner_text()
        p.evaluate("()=>{m.g=0;freeze=true;draw()}")
        assert '冻好' in p.locator('#hint').inner_text()
        p.locator('.askCoach').tap()
        p.locator('.coachSwitch').tap()
        assert not p.locator('.askCoach').count()
        p.evaluate("help()")
        p.locator('.coachSwitch').tap()
        assert p.locator('.askCoach').count()
        p.evaluate('()=>{choose();start(9)}')
        assert not p.locator('.askCoach').count()
        assert not errors,errors
        p.close()
        print(width,'passed')
    p=browser.new_page(viewport=dict(width=390,height=620))
    p.set_default_timeout(7000)
    p.route('https://api.github.com/**',lambda r:r.abort())
    p.route('http://localhost/index.html',lambda r:r.fulfill(path=base/'index.html',content_type='text/html'))
    for first in (True,False):
        p.goto('http://localhost/index.html')
        p.locator('#manage:enabled').wait_for()
        p.locator('.door').click()
        f=p.frames[-1]
        f.locator('.routes .cta').click()
        assert bool(f.locator('.askCoach').count())==first
        p.wait_for_function("localStorage.getItem('dusk-coach-v1')==='1'")
    print('launcher persisted first match')
