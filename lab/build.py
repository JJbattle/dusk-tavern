from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
base=Path(__file__).resolve().parent
def read(name):
    return (base/name).read_text(encoding='utf-8')
modules=['data','cards','rewards','recruit','neutral','combat','match','art','effects','ui','controls','replay']
js='\n;\n'.join(read('src/'+m+'.js') for m in modules)
page=read('src/page.html').replace('/* THEME */',read('src/theme.css')).replace('/* SCRIPTS */',js)
import base64, hashlib, time, re
game=base/'game.html'
last=game.read_text(encoding='utf-8') if game.exists() else ''
tag='<meta name="dusk-build" content="{}">'
version=int(time.time()*1000)
old=re.search(tag.format(r'(\d+)'),last)
if old:
    version=max(version,int(old[1])+1)
    if last.replace(old[0],'',1)==page:version=int(old[1])
payload=page.replace('<title>',tag.format(version)+'<title>',1).encode()
game.write_bytes(payload)
sha=hashlib.sha1(b'blob '+str(len(payload)).encode()+b'\0'+payload).hexdigest()
launcher=read('src/launcher.html').replace('/* LAUNCHER */',read('src/launcher.js'))
launcher=launcher.replace('__PACKAGE__',base64.b64encode(payload).decode()).replace('__HASH__',sha).replace('__BUILD__',str(version))
(base/'index.html').write_bytes(launcher.encode('utf-8'))
import json, subprocess
prizes=json.loads(subprocess.check_output(['node','-e',read('src/rewards.js')+'\nconsole.log(JSON.stringify(prizes))']))
doc="""# 奖励池 · 每次四选一

第 6 和第 9 回合招募开始时各选一次。每次从本轮的 8 张体系牌中抽 2 张，再从 3 张通用牌中抽 2 张，均不重复。选中立即生效，持续本局，不占场地和手牌。所有 AI 遵循相同的抽取规则，白板模式也有奖励。

每张场上随从、每张手牌为所属种族各计 1 票。附加种族也计票，金色没有额外权重。每张体系牌按对应种族的票数加权，抽中一张后移除该牌再抽第二张。纯族必出本族两张，混编可能跨族，空场空手时等权。只统计自己拥有的随从，货架、残骸、晶核不参与。

"""
for t,items in prizes.items():
    doc+=f'## 第 {t} 回合\n\n体系 | 名称 | 效果\n---|---|---\n'
    for i,(name,desc) in enumerate(items):
        doc+=['元素','亡灵','野兽','鱼人','通用'][min(4,i//2)]+' | '+name+' | '+desc+'\n'
    doc+='\n'
(base/'REWARDS.md').write_text(doc,encoding='utf-8')
with ZipFile(base/'tavern.zip','w',ZIP_DEFLATED) as z:
    z.write(base/'index.html','暮星酒馆·四族试验场.html')
    z.write(base/'REWARDS.md','奖励池.txt')
    z.write(base/'README.md','说明.txt')
    z.write(base/'CARDS.md','卡表.txt')
    z.write(base/'FISH.md','鱼人分类.txt')
