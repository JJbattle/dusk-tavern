"""Short touch drags keep purchases in hand. All slots fit a portrait screen."""
from pathlib import Path
from playwright.sync_api import sync_playwright

html=(Path(__file__).resolve().parents[1]/'game.html').read_text()
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path='/usr/bin/chromium')
    for width,height in [(390,844),(1280,720)]:
        p=browser.new_page(viewport=dict(width=width,height=height),has_touch=True,is_mobile=width<800)
        p.set_default_timeout(2500)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_content(html)
        p.evaluate("""()=>{
          start(0);m.l=5;m.g=10;m.shop=[110,27,43,51,6,60].map(unit)
          m.b=[27,94,99,104,61,2,23].map(unit);arrange(m.b)
          m.reserve=[1,2,3,4,5,6,7,8,9,10].map(unit)
          m.bones=[{技能:[50,98],种族:[2]}];sel=2;draw()
        }""")
        assert p.evaluate("""()=>{
          const foot=document.querySelector('footer').getBoundingClientRect().top
          const row=document.querySelector('.shop')
          return row.scrollWidth<=row.clientWidth+1&&
            [...document.querySelectorAll('.shop .card,.board .stats,.hand .held')].every(el=>el.getBoundingClientRect().bottom<=foot+1)
        }""")
        p.locator('.shopText').click()
        assert p.locator('.shop .rules').first.is_visible()
        p.locator('.shopText').click()
        p.evaluate("()=>{m.b=[];m.reserve=[];sel=null;draw()}")
        session=p.context.new_cdp_session(p)
        def center(selector):
            r=p.locator(selector).first.bounding_box()
            return r['x']+r['width']/2,r['y']+r['height']/2
        def drag(src,dest):
            x,y=center(src)
            xx,yy=center(dest)
            for i in range(11):
                session.send('Input.dispatchTouchEvent',dict(type='touchMove' if i else 'touchStart',
                    touchPoints=[dict(x=x+(xx-x)*i/10,y=y+(yy-y)*i/10)]))
            session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
            p.wait_for_timeout(100)
        if width<=850:p.locator(".trayTabs button").last.tap()
        assert ("切回手牌" if width<=850 else "挑一张") in p.locator("#hint").inner_text()
        drag('.shop img','.tradeBar')
        assert p.evaluate('m.g===7&&!m.b.length&&m.reserve[0]?.id===110')
        p.locator("#hint").filter(has_text="上阵").wait_for(timeout=4000)
        drag('.held','[data-slot="3"]')
        assert p.evaluate('m.b[0]?.slot===3&&!m.reserve.length')
        p.locator("#hint").filter(has_text="还能买").wait_for(timeout=4000)
        drag('[data-slot="3"]','.tradeBar')
        assert p.evaluate('m.g===8&&!m.b.length&&!m.reserve.length')
        assert not errors,errors
        p.close()
        print(width,'ok')
    browser.close()
