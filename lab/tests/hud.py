from pathlib import Path
from playwright.sync_api import sync_playwright

html = (Path(__file__).resolve().parents[1] / 'game.html').read_text()
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for width in (320, 390, 860, 1280):
        page = browser.new_page(viewport=dict(width=width, height=480))
        page.set_default_timeout(3000)
        page.set_content(html)
        for hero in range(10):
            page.evaluate('h=>{start(h);m.g=10;draw()}', hero)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), (width, hero)
        page.evaluate('()=>{start(4);m.g=10;draw();const field=document.querySelector(".playfield");field.scrollTop=field.scrollHeight}')
        assert page.evaluate('scrollY===0&&document.querySelector(".playfield").scrollTop>0')
        assert 0 <= page.locator('.power').bounding_box()['y'] < 12
        if width <= 850:
            page.locator('.readPower').click()
            assert '影猎手' in page.locator('#info').inner_text()
            page.locator('#info .close').click()
        buttons=page.locator('.heroActions button')
        assert buttons.all_inner_texts()==['元素 ◉1','亡灵 ◉1','野兽 ◉1','鱼人 ◉1','机器人 ◉1']
        buttons.last.click()
        assert buttons.last.inner_text() == '✓ 机器人'
        buttons.first.click()
        assert page.locator('.money').inner_text() == '◉ 9 金币'
        page.evaluate("act('roll')")
        assert page.locator('.money').inner_text() == '◉ 8 金币'
        amount=page.evaluate("8-price(m.shop[0])")
        page.evaluate("act('buy',0)")
        assert page.locator('.money').inner_text() == f'◉ {amount} 金币'
        page.close()
    browser.close()
