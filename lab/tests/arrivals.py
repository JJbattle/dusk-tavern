from pathlib import Path
from playwright.sync_api import sync_playwright

game = (Path(__file__).resolve().parents[1] / 'game.html').read_text()
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for width in (320, 1280):
        page = browser.new_page(viewport=dict(width=width, height=844), reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda e: errors.append(e))
        page.set_content(game)
        for side in (0, 1):
            state = page.evaluate("""s=>{
              start(9); R=()=>.4; busy=true
              for(const seat of [m,foe]){seat.b=[unit(54)];seat.reserve=[]}
              ;[m,foe][s].reserve=[{...unit(55),handSlot:2}]
              const before=players.map(p=>p.h)
              const result=duel(m,foe)
              replay={...result,before,out:[]}
              show(0)
              return [result.win,result.frames.length,replay.frames.length,replay.frames[0].hand.length,m.h,foe.h]
            }""", side)
            assert state[:4] == [side, 2, 3, 1-side], state
            page.evaluate('show(1)')
            assert page.locator('.arriving').count() == 1
            event = page.locator('.event').inner_text()
            assert '胆小的鱼苗 从手牌登场' in event and '点伤害' in event, event
            assert page.evaluate('replay.frames[pos].hand.length===0')
            page.evaluate('show(2,true)')
            assert '补位存活' in page.locator('.ending').inner_text()
            page.evaluate('show(2);show(0);show(2)')
            assert '补位存活' in page.locator('.summary').inner_text()
            assert page.evaluate('[replay.frames.length,m.h,foe.h]') == [3,*state[4:]]
            assert not errors, errors
        page.close()
    browser.close()
print('Post-impact replay passed')
