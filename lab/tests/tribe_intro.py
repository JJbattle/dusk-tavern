from pathlib import Path
from playwright.sync_api import sync_playwright

base = Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    b = w.chromium.launch(executable_path='/usr/bin/chromium')
    p = b.new_page(viewport=dict(width=390, height=844), has_touch=True)
    p.set_default_timeout(6000)
    p.route('https://api.github.com/**', lambda r: r.abort())
    p.route('http://localhost/index.html', lambda r: r.fulfill(path=base/'index.html', content_type='text/html'))
    for first in (True, False):
        p.goto('http://localhost/index.html')
        p.locator('#manage:enabled').wait_for()
        p.locator('.door').tap()
        f = p.frames[-1]
        f.evaluate('()=>{start(9);m.shop=[unit(96)];draw()}')
        note = f.locator('#app .tribeIntro')
        assert not note.count()
        f.evaluate("act('buy',0)")
        if first:
            assert '初识野兽' in note.inner_text() and '初识机器人' in note.inner_text()
            f.locator(".readIntro").tap()
            assert "初识野兽" in f.locator("#info").inner_text()
            f.locator("#info .cta").tap()
            assert not f.locator(".readIntro").count()
            f.evaluate("()=>{give(m,unit(96));draw()}")
            assert not note.count()
            p.wait_for_function("localStorage.getItem('dusk-tribes-v1')==='36'")
        else:
            assert not note.count()
            f.evaluate("()=>{give(m,unit(1));draw()}")
            assert '初识元素' in note.inner_text()
    print('offline tribe introductions passed')
