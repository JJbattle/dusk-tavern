"""Robot catalog, promotion, discovery, and battle playback at three widths."""
from pathlib import Path
from playwright.sync_api import sync_playwright
html=(Path(__file__).resolve().parents[1]/'game.html').read_text()
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width in (320,390,1280):
        p=browser.new_page(viewport=dict(width=width,height=850),reduced_motion='reduce')
        p.set_default_timeout(3500)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_content(html)
        p.locator('.routes button').filter(has_text='机器人').click()
        assert p.locator('.book .preview').count()==18
        assert '暮星' in p.locator('.book').inner_text()
        p.locator('dialog .close').click()
        p.evaluate("""()=>{start(9);m.b=[unit(93),unit(110)];m.b[0].task=4;m.b[1].task=1;arrange(m.b);draw()}""")
        p.locator('.board [data-slot="0"]').click()
        p.locator('button').filter(has_text='计划手册').click()
        p.locator('dialog .close').click()
        p.locator('button').filter(has_text='晋升 · 0费').click()
        assert p.locator('dialog .entry').count()==3
        p.locator('dialog .entry').first.click()
        for i in [1,2]:
            p.locator('dialog .entry').nth(i).click()
        p.locator('dialog button').filter(has_text='确认晋升').click()
        assert '暮星 · 发现' in p.locator('dialog').inner_text()
        p.locator('dialog .cta').first.click()
        assert p.evaluate("""()=>m.b[0].l===2&&m.b[0].design&&has(m.b[0],93)&&m.b[1].task===0&&
          m.reserve[0].task===Math.ceil(robotGoal(m.reserve[0])/2)&&document.documentElement.scrollWidth<=innerWidth""")
        p.evaluate("""()=>{m.b=[98,96,109,110].map(unit);foe.b=[unit(1)];foe.b[0].h=60;
          busy=true;replay={...duel(m,foe),before:players.map(v=>v.h),out:[]};show(0)}""")
        assert '持有计划' in p.locator('.event').inner_text()
        p.locator('footer button').filter(has_text='直接结算').click()
        assert '协作传递' in p.locator('.arena').inner_text()
        p.evaluate("""()=>{m.b=[94,93,50,11].map(unit);arrange(m.b);m.trades=6;closeShop(m);
          foe.b=[Object.assign(unit(1),{h:100,a:0})];replay={...duel(m,foe),before:players.map(v=>v.h),out:[]};show(0)}""")
        assert '免费升至' in p.locator('.jobList').inner_text()
        assert '地火巨像' in p.locator('.payLog').inner_text()
        assert p.locator('.kingGift').all_inner_texts()==['+4/+4']*4
        assert p.evaluate('()=>document.documentElement.scrollWidth<=innerWidth')
        p.locator('footer button').filter(has_text='直接结算').click()
        assert '墩布协同' in p.locator('.summary .payLog').inner_text()
        assert not errors,errors
        p.close()
        print(width,'OK')
    browser.close()
