from pathlib import Path
from playwright.sync_api import sync_playwright

html=(Path(__file__).resolve().parents[1]/'index.html').read_text()
with sync_playwright() as w:
    b=w.chromium.launch(executable_path='/usr/bin/chromium')
    for mode in ['skip','offline','slow','broken','blocked']:
        p=b.new_page(viewport={'width':360,'height':620},java_script_enabled=mode!='blocked')
        p.set_default_timeout(9500)
        # Simulate a browser that never completes opening the cache.
        if mode=='skip':p.add_init_script('indexedDB.open=()=>({})')
        if mode=='slow':
            p.add_init_script("window.fetch=(url,{signal})=>new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason)))")
        doc=html.replace('dusk-ready-v1','ignore-ready') if mode=='broken' else html
        p.route('http://localhost/index.html',lambda r:r.fulfill(body=doc,content_type='text/html'))
        p.route('https://api.github.com/**',lambda r:r.abort())
        p.goto('http://localhost/index.html')
        if mode=='blocked':
            assert 'JavaScript' in p.locator('#tip').inner_text()
        elif mode=='broken':
            p.locator('#retry').wait_for()
            assert '没有响应' in p.locator('#loading').inner_text()
            assert p.locator('#download').is_visible()
        else:
            if mode=='skip':
                assert '1 / 4' in p.locator('#loading').inner_text()
                p.locator('#skip').click()
            if mode=='slow':
                p.locator('#loading').filter(has_text='2 / 4').wait_for()
                p.locator('#elapsed').filter(has_text='秒').wait_for()
            p.locator('#manage:enabled').wait_for()
            assert p.frames[-1].locator('.heroes button').count()==3
            assert {'skip':'跳过','offline':'连接 GitHub','slow':'超时'}[mode] in p.locator('#status').inner_text()
        print(mode,'ok',flush=True)
        p.close()
    b.close()
