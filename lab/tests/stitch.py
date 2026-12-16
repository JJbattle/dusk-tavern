from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
    b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width in [390,320,1280]:
        p=b.new_page(viewport=dict(width=width,height=960))
        p.set_content((Path(__file__).resolve().parents[1]/'game.html').read_text())
        p.evaluate("()=>{start(9);m.b=[20,1].map(unit);m.bones=[{攻击:5}];draw();boneMenu(0)}")
        entries=p.locator('dialog[open] button.entry')
        assert entries.count()==2 and '缝合共享' in entries.last.inner_text()
        entries.last.click()
        assert p.evaluate("!m.bones.length&&m.b.every(v=>v.a===defs[v.id].a+5)")
        p.evaluate('''()=>{start(9);m.b=[27,1,8,43,20,2].map(unit);draw()}''')
        row=p.locator('.board')
        p.evaluate("m.b=[27,1,2,3,37,40,7].map(unit);m.b[0].z=2;draw()")
        assert row.locator('.linked').count()==7
        assert row.locator('.stitchEffect').all_text_contents()==['成型','顺劈','顺劈','风怒','风怒','坚韧','坚韧']
        assert row.locator('.stitchBonus').count()==7
        assert '先承伤' in row.locator('[data-slot="6"]').inner_text()
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.evaluate('moveBoard(m.b[0],1);draw()')
        assert '移至1格' in row.inner_text() and row.locator('.linked').count()==0
        p.evaluate("m.b=[27,1,8,43,20,2].map(unit);draw()")
        assert row.locator('.linked').count()==6
        assert p.evaluate('!m.b[1].wind&&!m.b[2].cleave&&!m.b[3].tough')
        row.screenshot(path=f'/tmp/stitch{width}.png')
        src=row.locator('[data-slot="2"]').bounding_box()
        dst=row.locator('[data-slot="6"]').bounding_box()
        p.mouse.move(src['x']+18,src['y']+50)
        p.mouse.down()
        p.mouse.move(dst['x']+18,dst['y']+50,steps=6)
        assert row.locator('.waiting').count()==4
        assert p.evaluate('m.b[2].slot===2')
        p.mouse.up()
        assert p.evaluate('atSlot(m.b,6).id===8')
        assert row.locator('.waiting').count()==4
        assert '顺劈' in row.locator('[data-slot="2"]').inner_text()
        assert row.locator('.linked').count()==2
        p.evaluate("moveBoard(m.b[0],6);draw()")
        assert '越界' in row.inner_text()
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.evaluate("""()=>{
          m.b=[20,20,27,42,50,3].map(unit);draw()
          R=()=>0;foe.b=Array.from({length:6},()=>({...unit(1),a:100,h:1000}))
        }""")
        assert row.locator('.linked').count()==6
        assert row.inner_text().count('接点')==2
        assert row.inner_text().count('先承伤')==1
        assert '先承伤' in row.locator('[data-slot="5"]').inner_text()
        p.evaluate("""()=>{
          const before=players.map(v=>v.h)
          busy=true;rank=5;begin(duel(m,foe),before);show(0)
        }""")
        assert '缝合协同' in p.locator('.event').inner_text()
        assert p.locator('.team [data-slot="5"][data-cover]').count()==1
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        print(width,'ok')
