from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
base=Path(__file__).resolve().parent
def read(name):
    return (base/name).read_text(encoding='utf-8')
modules=['data','cards','recruit','combat','match','art','ui','replay']
js='\n;\n'.join(read('src/'+m+'.js') for m in modules)
page=read('src/page.html').replace('/* THEME */',read('src/theme.css')).replace('/* SCRIPTS */',js)
(base/'index.html').write_text(page,encoding='utf-8')
with ZipFile(base/'tavern.zip','w',ZIP_DEFLATED) as z:
    z.write(base/'index.html','暮星酒馆·四族试验场.html')
    z.write(base/'BALANCE.md','白板测试与建议.txt')
    z.write(base/'README.md','说明.txt')
    z.write(base/'CARDS.md','卡表.txt')
