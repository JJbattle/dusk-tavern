from pathlib import Path
from playwright.sync_api import sync_playwright

game = (Path(__file__).resolve().parents[1] / 'game.html').read_text()
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for width in (320, 1280):
        p = browser.new_page(viewport=dict(width=width, height=640), has_touch=True)
        p.set_default_timeout(2500)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.set_content(game)
        heroes = p.locator('.heroes b').all_text_contents()
        enter = p.get_by_text('新手教学', exact=True)
        enter.tap()
        p.locator('.lesson .cta').tap()
        p.locator('.close').tap()
        enter.tap()
        recruit = ['.pick','.cta','.pick','.cta','.cta']
        fight = ['.cta'] * 4
        for selector in ['.cta'] + recruit + fight + recruit + ['.pick','.pick'] + fight[:-1]:
            assert p.locator('dialog').evaluate('d=>d.scrollWidth<=d.clientWidth')
            p.locator('.lesson '+selector).first.tap()
        p.get_by_text('加练酒馆操作').tap()
        for _ in range(13):
            p.locator('.lesson .cta').first.tap()
        assert not p.locator('dialog').is_visible()
        assert heroes == p.locator('.heroes b').all_text_contents()
        assert not errors, errors
        p.close()
        print(width, 'passed')
