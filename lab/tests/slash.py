from pathlib import Path
from playwright.sync_api import sync_playwright
game=(Path(__file__).resolve().parents[1]/'game.html').read_text()
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width in (320,390,1280):
        page=browser.new_page(viewport=dict(width=width,height=844))
        errors=[]
        page.on('pageerror',lambda e:errors.append(e))
        page.set_content(game)
        page.evaluate("""()=>{
          start(9);busy=true;R=()=>.8;speed=2
          m.b=[unit(52),unit(1),unit(1),unit(1)]
          foe.b=[0,1,2].map((i)=>({...unit(1),slot:i+2,a:1,h:80,guard:i===1,shield:i===0}))
          const before=players.map(p=>p.h)
          begin(duel(m,foe),before);clearTimeout(timer)
          for(const a of document.getAnimations()){a.pause();a.currentTime=285}
        }""")
        assert page.locator('.cleaveArc').count()==2, page.locator('.event').inner_text()
        assert page.locator('.shards').count()==1
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.evaluate('show(1,true);clearTimeout(timer)')
        assert page.locator('.cleaveArc').count()==0
        assert page.locator('.ice.burstFX').count()==1
        page.emulate_media(reduced_motion='reduce')
        page.evaluate('show(0,true);clearTimeout(timer)')
        assert page.locator('.burstFX').count()==0 and page.locator('.sweepTitle').count()==1
        page.emulate_media(reduced_motion="no-preference")
        page.evaluate("""()=>{
          start(9);busy=true;R=()=>.8
          m.b=[unit(52),unit(1),unit(1)]
          foe.b=[{...unit(1),guard:true},unit(51)]
          const before=players.map(p=>p.h)
          begin(duel(m,foe),before);clearTimeout(timer)
        }""")
        assert page.locator(".guardArc").count()==1
        assert page.locator(".cleaveArc").count()==1
        assert not errors,errors
        page.close()
    browser.close()
