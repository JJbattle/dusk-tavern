"""A visible slot near the scroll edge must remain under the finger."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    browser=w.chromium.launch(executable_path='/usr/bin/chromium')
    for width,height in [(390,620),(844,390)]:
        p=browser.new_page(has_touch=True,is_mobile=True,viewport=dict(width=width,height=height))
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_content((Path(__file__).resolve().parents[1]/'game.html').read_text())
        cd=p.context.new_cdp_session(p)
        def touch(t,x=0,y=0):
            cd.send('Input.dispatchTouchEvent',dict(type='touch'+t,touchPoints=[] if t in ('End','Cancel') else [dict(x=x,y=y)]))
        def center(q):
            r=p.locator(q).first.bounding_box()
            return r['x']+r['width']/2,r['y']+r['height']/2
        p.evaluate('''()=>{start(9);m.b=[unit(27),unit(1)];m.reserve=[1,2,3,4,5,6,7,8,9,10].map(unit);draw()}''')
        p.wait_for_timeout(250)
        field=p.locator('.playfield')
        for slot,mode in [(3,'Cancel'),(3,'Lost'),(3,'End'),(4,'End')]:
            field.evaluate("""f=>{f.scrollTop=f.scrollHeight
                const r=f.querySelector('.board [data-slot="3"]').getBoundingClientRect()
                f.scrollTop+=r.top-f.getBoundingClientRect().top-5}""")
            x,y=center('.held')
            xx,_=center(f'.board [data-slot="{slot}"]')
            yy=field.bounding_box()['y']+18
            assert p.evaluate('([x,y])=>document.elementFromPoint(x,y).closest("[data-slot]")?.dataset.slot',[xx,yy])==str(slot)
            old=field.evaluate('f=>f.scrollTop')
            touch('Start',x,y)
            if mode=='Cancel':p.wait_for_timeout(400)
            touch('Move',xx,yy)
            p.wait_for_timeout(350)
            assert field.evaluate('f=>f.scrollTop')==old
            assert p.locator(f'.board [data-slot="{slot}"].over').count()
            if mode=='Lost':
                touch('Move',xx,yy+12)
                p.wait_for_timeout(80)
                p.evaluate('drag.el.releasePointerCapture(drag.id)')
                touch('Move',xx+15,yy)
                p.wait_for_timeout(80)
                assert p.evaluate('!drag')
                touch('End')
            else:
                touch(mode)
            assert p.evaluate('!drag&&!document.querySelector(".floating")')
            assert p.evaluate('k=>!!atSlot(m.b,k)',slot)==(mode=='End')
        assert not errors,errors
        print(width,'passed')
        p.close()
