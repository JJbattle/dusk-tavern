"""Rehearse with real touch/mouse events, then buy and deploy in a clean match."""
from pathlib import Path
from playwright.sync_api import sync_playwright

game=(Path(__file__).resolve().parents[1]/'game.html').read_text()
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path='/usr/bin/chromium')
    for width,height in [(320,540),(390,620),(1280,720)]:
        mobile=width<850
        p=browser.new_page(viewport=dict(width=width,height=height),has_touch=mobile,is_mobile=mobile)
        p.set_default_timeout(3500)
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.set_content(game)
        session=p.context.new_cdp_session(p)

        def center(selector):
            r=p.locator(selector).first.bounding_box()
            x,y=r['x']+r['width']/2,r['y']+r['height']/2
            assert 0<x<width and 0<y<height,(selector,r)
            return x,y

        def drag(target='[data-land]',cancel=False):
            x,y=center('[data-drop]')
            a,b=center(target)
            if mobile:
                for i in range(6):
                    session.send('Input.dispatchTouchEvent',dict(type='touchMove' if i else 'touchStart',
                        touchPoints=[dict(x=x+(a-x)*i/5,y=y+(b-y)*i/5)]))
                session.send('Input.dispatchTouchEvent',dict(type='touchCancel' if cancel else 'touchEnd',touchPoints=[]))
            else:
                p.mouse.move(x,y)
                p.mouse.down()
                p.mouse.move(a,b,steps=6)
                p.mouse.up()
            assert not p.locator('.practiceGhost').count()

        saved=p.evaluate('[heroChoices,tribeOrder,difficulty]')
        p.get_by_text('新手教学',exact=True).click()
        p.get_by_text('直接加练').click()
        p.locator('.previous').click()
        assert '八位英雄' in p.locator('.lesson h3').inner_text()
        action=p.locator('.lesson .cta')
        action.click()
        drag('.lessonHead')
        assert '再松手' in p.locator('.lesson h3').inner_text()
        if mobile:
            drag(cancel=True)
        for turn in (1,2):
            drag()
            assert '手牌拖到空位' in p.locator('.lesson h3').inner_text()
            if turn==1:
                p.locator('.previous').click()
                assert '把商品拖到手牌' in p.locator('.lesson h3').inner_text()
                drag()
            drag()
            if turn==2:
                drag()
            assert '开战' in action.inner_text()
            for _ in range(3):
                action.click()
            assert '2 点英雄伤害' in p.locator('.lesson').inner_text()
            if turn==1:
                action.click()
        p.get_by_text('加练酒馆操作').click()
        for i in range(7):
            if i==3:
                drag()
            else:
                action.click()
        assert action.count()==3
        assert len(set(action.evaluate_all("buttons=>buttons.map(b=>b.offsetTop)")))==1
        action.last.click()
        p.locator('.previous').click()
        chosen=action.first.inner_text().strip().splitlines()[0]
        action.first.click()
        assert chosen in p.locator('.lessonBody').inner_text()
        for i in range(8,13):
            if i==9:
                drag()
            else:
                action.click()
        assert saved==p.evaluate('[heroChoices,tribeOrder,difficulty]')
        p.locator('.heroes button').nth(p.evaluate('heroChoices.findIndex(h=>h!==8)')).click()
        assert p.evaluate('m.g===3 && round===1 && m.h===40 && !m.b.length && !m.reserve.length')
        # Use the tutorial unit so battlecries that create hand cards and fragile deaths don't affect the assertions.
        p.evaluate('()=>{m.shop=[unit(37)];draw()}')
        p.locator('.shop [data-index]').first.click()
        p.locator('dialog .cta').last.click()
        p.locator('.hand [data-index]').first.click()
        p.locator('dialog .cta').last.click()
        assert p.evaluate('m.b.length===1 && !m.reserve.length')
        p.locator('.recruitTable footer .cta').click()
        p.evaluate('show(replay.frames.length-1)')
        p.locator('.summary .cta').click()
        assert p.evaluate('round===2 && m.b.length===1 && m.g===4')
        assert not errors,errors
        print(width,'passed')
        p.close()
