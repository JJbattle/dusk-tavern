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
        p.evaluate("""()=>{start(9);R=()=>0;m.b=[93,94,96,101,103,107,110].map(unit);m.b[0].task=robotGoal(m.b[0]);arrange(m.b);draw()}""")
        assert '计划手册' not in p.locator('body').inner_text()
        assert '另两台机器人' in p.locator('.jobList').inner_text()
        assert p.locator('.board .robotProgress').count()==7
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.locator('.board [data-slot="0"]').click()
        upgrade=p.locator('button').filter(has_text='晋升 · 1费')
        p.evaluate("()=>{m.g=0;draw();offerPromotion()}")
        assert upgrade.is_disabled() and not p.evaluate("info.open")
        p.evaluate("()=>{m.g=2;draw()}")
        upgrade.click()
        assert p.evaluate("m.g===2")
        assert p.locator('dialog .entry').count()==3
        labels=p.locator('.keepLabel')
        assert '身材' in labels.first.inner_text() and '技能' in labels.nth(1).inner_text()
        assert p.evaluate("document.querySelectorAll('dialog [data-book]')[0].dataset.book===document.querySelectorAll('dialog [data-book]')[1].dataset.book")
        p.locator('dialog .entry').nth(1).click()
        assert p.evaluate("()=>!info.open&&m.g===1&&m.b[0].l===2&&has(m.b[0],93)&&m.b[0].task===0")
        assert p.evaluate("sel===null") and not p.locator('.board .selected').count()
        layout=p.evaluate("m.b.map(v=>[v.id,v.slot])")
        p.locator('.board [data-slot="1"]').click()
        assert p.evaluate("sel===1") and p.evaluate("m.b.map(v=>[v.id,v.slot])")==layout
        p.evaluate("""()=>{m.b=[unit(98)];m.b[0].task=4;arrange(m.b);sel=0;draw();offerPromotion()}""")
        plan=p.locator('dialog .upgradePlan').filter(has_text='身材与种族').first
        assert '鱼人' in plan.locator('small').first.inner_text()
        plan.click()
        assert p.evaluate('nativeType(m.b[0],3)&&machine(m.b[0])')
        for rank in (1,2):
            p.evaluate("""z=>{m.g=1;m.b=[unit(94),unit(105)];m.b[1].z=z;m.b[0].task=2;m.b[0].shield=true;m.b[0].skills.push(93);m.b[0].ranks={93:2};
                arrange(m.b);sel=0;draw();offerPromotion()}""",rank)
            if rank==1:
                original=p.locator('.upgradePlan').all_inner_texts()
                p.locator('.upgradePlan').first.click()
                assert p.locator('.extraLabel').count()==2
                p.get_by_text('返回原方案').click()
                assert original==p.locator('.upgradePlan').all_inner_texts()
                p.locator('.upgradePlan').first.click()
                preview=p.locator('.upgradePlan').filter(has_text='额外继承 · 技能')
            else:
                preview=p.locator('.upgradePlan').first
            assert preview.locator('.skillRow').count()==2
            inherited=preview.locator('.skillRow').all_inner_texts()
            assert '金色 · 右舷哨兵' in inherited[1] and '+2/+2' in inherited[1]
            assert '摸鱼至' not in ''.join(inherited)
            assert p.evaluate("info.scrollWidth<=info.clientWidth")
            preview.click()
            assert p.evaluate("m.g===0&&has(m.b[0],94)&&m.b[0].l===2")
            assert p.evaluate("sel===null") and not p.locator('.board .selected').count()
            assert p.evaluate("!!m.b[0].shield")==(rank==2)
        p.evaluate("R=Math.random;void 0")
        p.evaluate("""()=>{m.b=[96,94,99].map(unit);foe.b=[{...unit(1),h:70,a:0}];
          busy=true;replay={...duel(m,foe),before:players.map(v=>v.h),out:[]};show(0,true)}""")
        assert '+' in p.locator('.restGrowth').first.inner_text()
        assert '本场' in p.locator('.payLog').inner_text()
        assert '摸鱼' in p.locator('.event').inner_text()
        assert p.locator('.team .loafing').count()==3
        p.evaluate("show(2)")
        assert p.locator('.team .working').count()>=1
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.locator('footer button').filter(has_text='直接结算').click()
        assert '开工与晋升' in p.locator('.summary').inner_text()
        p.evaluate("""()=>{m.b=[110,93,96,101,105,98,107].map(unit);m.b[0].happy=true;foe.b=[{...unit(1),h:70,a:0}];
          replay={...duel(m,foe),before:players.map(v=>v.h),out:[]};show(0)}""")
        assert p.locator('.team .working').count()==7
        assert '暮星' in p.locator('.payLog').inner_text()
        p.evaluate("show(replay.frames.findIndex(f=>f.signals?.some(s=>s.label.resonance)))")
        assert p.locator(".restGrowth").filter(has_text="共鸣").count()>0
        p.evaluate("show(0)")
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.evaluate("show(0,true)")
        assert not p.locator(".starScene").count()
        p.emulate_media(reduced_motion="no-preference")
        p.evaluate("show(0,true)")
        assert p.locator(".starScene img").count()==1
        assert p.evaluate("""()=>{const img=document.querySelector(".starScene img"); return img.decode().then(()=>img.naturalWidth===384 && img.src!==document.querySelector(".team .starPortrait").src)}""")
        p.evaluate("show(0)")
        assert not p.locator(".starScene").count()
        p.evaluate("""()=>{R=()=>0.1;m.b=[{...unit(110),happy:true}];foe.b=[{...unit(50),a:999,h:1}];
          replay={...duel(m,foe),before:players.map(v=>v.h),out:[]};show(0)}""")
        assert '抱墩布回窝' in p.locator('.homecoming').all_inner_texts()
        assert '敌方百兽之王 回窝' in p.locator('.deathText').inner_text()
        assert '阵亡' not in p.locator('.deathText').inner_text()
        p.evaluate('show(replay.frames.length-1)')
        assert '抱墩布回窝' in p.locator('.arena').inner_text()
        assert p.evaluate("departureText([[{id:110,h:0}],[{id:94,h:0}]])").endswith('阵亡　敌方瞌睡小铁皮')
        for zone in ['shop','reserve','b']:
            p.evaluate("""zone=>{R=Math.random;start(9);m.g=0;m.b=[unit(110)];m.shop=[];m.reserve=[];m[zone].push(unit(50));sel=null;draw()}""",zone)
            assert p.locator('.hugReady').count()==2
            p.locator('.board .hugReady').first.click()
            p.locator('.hugButton').click()
            assert p.evaluate("m.b[0].happy&&nativeType(m.b[0],2)&&m.g===0")
            assert not p.locator('.hugReady').count()
            assert p.locator('.cuddle').count()
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert not errors,errors
        p.close()
        print(width,'OK')
    browser.close()
