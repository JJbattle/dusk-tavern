from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=810,height=850))
 p.on('pageerror',lambda e:print(e))
 p.set_content((Path(__file__).resolve().parents[1]/'game.html').read_text())
 result=p.evaluate("""()=>{
 const rows=defs.map(d=>cardArt(d.id))
 document.body.innerHTML='<div id="sheet" style="display:grid;grid-template-columns:repeat(9,90px);text-align:center;font-size:13px;color:white;background:#182238">'+rows.map((img,i)=>'<div>'+img.replace('<img','<img style="width:64px;height:64px;image-rendering:pixelated;display:block;margin:auto"')+names[i]+'</div>').join('')+'</div>'
 return [rows.length,new Set(rows).size]
 }""")
 assert result==[111,111],result
 p.locator('#sheet').screenshot(path='/tmp/dusk-sheet.png')
 b.close()
