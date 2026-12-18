"""Scroll the recruitment rows together on mobile, including after rotation."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    browser = w.chromium.launch(executable_path='/usr/bin/chromium')
    page = browser.new_page(has_touch=True, is_mobile=True)
    page.set_content((Path(__file__).resolve().parents[1]/'game.html').read_text())
    page.evaluate("""()=>{
        start(9)
        m.shop=[1,2,3,4,5,6].map(unit)
        m.b=[93,94,95,96,97,98,99].map(unit)
        m.reserve=[0,1,2,3,4,5,6,7,8,9].map(unit)
        sel=0
        draw()
    }""")
    for width,height in [(390,844),(844,390),(1280,600),(320,560)]:
        page.set_viewport_size(dict(width=width,height=height))
        mobile = width <= 850
        page.wait_for_selector('.playfield .hand' if mobile else '.panel > .commandRow .hand',timeout=2500)
        delta = page.evaluate("""()=>{
            const field=document.querySelector('.playfield')
            const positions=()=>['.shop','.board','.hand','.power','footer'].map(
                s=>document.querySelector(s).getBoundingClientRect().top)
            field.scrollTop=0
            const before=positions()
            field.scrollTop=100
            return positions().map((y,i)=>Math.round(before[i]-y))
        }""")
        assert delta[0]>0 and delta==[delta[0],delta[0],delta[0] if mobile else 0,0,0], (width,delta)
        assert page.evaluate("""()=>{
            const offset=document.querySelector('.playfield').scrollTop
            draw()
            return document.querySelector('.playfield').scrollTop===offset &&
                document.querySelectorAll('.hand .held').length===10 &&
                document.documentElement.scrollWidth<=innerWidth
        }"""), width
        print(width,delta)
    browser.close()
