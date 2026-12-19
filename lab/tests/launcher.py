"""Offline integration test. Uses local fixtures for GitHub and the launcher."""
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
import base64, hashlib, re, shutil

base=Path(__file__).resolve().parents[1]
html=ZipFile(base/'tavern.zip').read('暮星酒馆·五族试验场.html')
assert html==(base/'index.html').read_bytes()
game=(base/'game.html').read_bytes()
def package(game):
    sha=hashlib.sha1(b'blob '+str(len(game)).encode()+b'\0'+game).hexdigest()
    return dict(sha=sha,path='lab/game.html',content=base64.b64encode(game).decode(),encoding='base64')
old=package(game)
new=package(re.sub(rb'dusk-build" content="(\d+)',lambda m:b'dusk-build" content="'+str(int(m[1])+1).encode(),game))
assert old['sha'].encode() in html
def api(route):
    assert 'authorization' not in route.request.headers
    headers={'access-control-allow-origin':'*','access-control-expose-headers':'ETag','etag':'"ver"'}
    if mode=='offline':return route.abort()
    if mode=='denied':return route.fulfill(status=404,headers=headers)
    if mode=='unchanged':
        assert route.request.headers['if-none-match']=='"ver"'
        return route.fulfill(status=304,headers=headers)
    return route.fulfill(json={'old':old,'new':new,'bad':dict(new,sha='0'*40)}[mode],headers=headers)
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=shutil.which('chromium'))
    for width in [390,1300]:
        p=browser.new_page(viewport=dict(width=width,height=860),has_touch=width<500,is_mobile=width<500)
        p.set_default_timeout(6000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.route('http://localhost/index.html',lambda r:r.fulfill(body=html,content_type='text/html'))
        p.route('https://api.github.com/**',api)
        def check(pkg):
            p.locator("#manage:enabled").wait_for()
            if p.locator('.door').count():
                p.locator('.door').click()
                assert p.locator('#wait').count()==0
                assert not p.frames[-1].locator('.inn').count()
            assert pkg['sha'][:8] in p.locator('#status').inner_text()
            assert p.frames[-1].locator('.heroes button').count()==3
            assert not errors,errors
        mode='denied'
        p.goto('http://localhost/index.html')
        check(old)
        mode='old';p.reload();check(old)
        assert '最新' in p.locator('#status').inner_text()
        mode='unchanged';p.reload();check(old)
        mode='bad';p.reload();check(old)
        assert '校验失败' in p.locator('#status').inner_text()
        mode='new';p.reload();check(new)
        mode='offline';p.reload();check(new)
        p.locator('#manage').click();p.locator('#forget').click()
        p.locator("#msg").filter(has_text="已清除").wait_for()
        p.reload();check(old)
        p.frames[-1].locator('.heroes button:not([onclick^="start(8,"])').first.click()
        mode='new';p.locator('#manage').click();p.locator('#check').click()
        p.locator('#apply').wait_for(state='visible')
        assert p.frames[-1].locator('.board').count()==1
        p.locator('#apply').click()
        assert '确认结束' in p.locator('#apply').inner_text()
        assert p.frames[-1].locator('.board').count()==1
        p.locator('#apply').click();p.locator('#settings').wait_for(state='hidden')
        check(new)
        # A manual check in the lobby switches immediately, without a reload.
        p.locator('#manage').click();p.locator('#forget').click()
        p.locator("#msg").filter(has_text="已清除").wait_for()
        mode='offline';p.reload();check(old)
        mode='new';p.locator('#manage').click();p.locator('#check').click()
        p.locator('#settings').wait_for(state='hidden')
        check(new)
        assert len(p.frames)==2
        assert p.frames[-1].locator('meta[name=dusk-build]').get_attribute('content')==str(int(re.search(rb'dusk-build" content="(\d+)',game)[1])+1)
        print(width,'passed')
        p.close()
    # An older launcher mounts the new game in an unnamed, sandboxed frame.
    p=browser.new_page(viewport=dict(width=360,height=640))
    p.set_content('<iframe sandbox="allow-scripts" style="width:340px;height:590px"></iframe>')
    p.evaluate("html=>document.querySelector('iframe').srcdoc=html",game.decode())
    frame=p.frame_locator('iframe')
    frame.locator('.door').click(timeout=4000)
    frame.locator('.heroes button:not([onclick^="start(8,"])').first.click(timeout=4000)
    assert frame.locator('.board').count()==1
    p.close()
