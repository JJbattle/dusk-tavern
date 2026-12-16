"""Touch reordering keeps the board still, even within the edge scroll zone."""
from playwright.sync_api import sync_playwright
from pathlib import Path

with sync_playwright() as w:
    browser=w.chromium.launch(executable_path='/usr/bin/chromium')
    for width,height in [(360,560),(390,844),(844,350)]:
        p=browser.new_page(viewport=dict(width=width,height=height),has_touch=True,is_mobile=True)
        p.set_content((Path(__file__).resolve().parents[1]/'game.html').read_text())
        p.evaluate('()=>{start(9);m.b=[unit(1),unit(3)];draw()}')
        if height<400:
            p.locator('.board').evaluate("e=>e.scrollIntoView({block:'center'})")
        session=p.context.new_cdp_session(p)
        def center(n):
            r=p.locator(f'.board [data-slot="{n}"]').bounding_box()
            return r['x']+r['width']/2,r['y']+r['height']/2
        def move(a,b):
            y0=p.evaluate('scrollY')
            x,y=center(a)
            xx,yy=center(b)
            assert 0<y<height
            for i in range(11):
                session.send('Input.dispatchTouchEvent',dict(type='touchMove' if i else 'touchStart',
                    touchPoints=[dict(x=x+(xx-x)*i/10,y=y+(yy-y)*i/10)]))
                p.wait_for_timeout(25)
            session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
            assert p.evaluate('scrollY')==y0
        move(0,6)
        assert p.evaluate('m.b.map(v=>[v.id,v.slot])')==[[3,1],[1,6]]
        move(6,1)
        assert p.evaluate('m.b.map(v=>[v.id,v.slot])')==[[1,1],[3,6]]
        move(1,0)
        assert p.evaluate('m.b.map(v=>[v.id,v.slot])')==[[1,0],[3,6]]
        print(width,'passed')
        p.close()
