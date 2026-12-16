from pathlib import Path
from playwright.sync_api import sync_playwright

game = (Path(__file__).resolve().parents[1] / 'game.html').read_text()
with sync_playwright() as w:
    b = w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width in (390,1280):
        p=b.new_page(viewport=dict(width=width,height=900))
        p.set_default_timeout(3000)
        p.set_content(game)
        p.evaluate('()=>{start(9);m.b=[unit(0),unit(55)];core(m,2,4);draw()}')
        c=p.locator('.crystal')
        c.drag_to(p.locator('.board [data-slot="1"]'))
        assert p.evaluate('m.reserve.length===1 && m.b[1].a===1')
        c.drag_to(p.locator('.board [data-slot="0"]'))
        assert p.evaluate('!m.reserve.length && m.b[0].a===4 && m.b[0].h===5')
        p.evaluate('()=>{m.b.push(unit(9));core(m,4,1);draw()}')
        c.click()
        p.locator('dialog .entry').nth(1).click()
        assert p.evaluate('!m.reserve.length && m.b[1].a===5 && m.b[1].h===4')
        for tier in [1,2,5]:
            p.evaluate('l=>{start(9);m.l=l;m.market=2;m.heat=1;m.rewards=[900];core(m,3,1);core(m,1,1);give(m,unit(3));act("deploy",2)}',tier)
            n=2 if tier==1 else 3
            assert p.locator('dialog[open] .cta').count()==n
            assert p.evaluate('new Set(pending.map(v=>v.id)).size')==n
            assert p.evaluate('pending.every(v=>nativeType(v,0)&&v.l<=m.l&&v.a===21&&v.h===18)')
            pick=p.evaluate('pending[1].id')
            p.locator('dialog .cta').nth(1).click()
            assert p.evaluate('m.reserve.map(v=>v.id)')==[pick]
        p.evaluate('''()=>{start(9);m.l=3;round=5;m.b=[unit(8),unit(1)];foe.b=[{...unit(1),a:0,h:10}];core(m,2,3);
          busy=true;duel(m,foe);busy=false;prep()}''')
        assert p.evaluate('m.coreOffers.length===1 && m.offer.length===4')
        p.locator('.prizegrid button').first.click()
        assert '晶核发现' in p.locator('dialog h2').inner_text()
        p.locator('dialog .cta').first.click()
        assert p.evaluate('m.reserve.length===1&&m.reserve[0].a===6&&m.reserve[0].h===5&&!m.coreOffers.length')
        p.close()
    b.close()
print('cores ok')
