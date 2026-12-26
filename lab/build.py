from pathlib import Path
import base64, hashlib, time, re
from zipfile import ZipFile, ZIP_DEFLATED
base=Path(__file__).resolve().parent
def read(name):
    return (base/name).read_text(encoding='utf-8')
modules=['data','cards','rewards','recruit','neutral','robots','combat','match','art','effects','ui','lesson','coach','controls','replay']
js='\n;\n'.join(read('src/'+m+'.js') for m in modules)
js=js.replace('__STAR_PORTRAIT__',base64.b64encode((base/'src/dusk-star.webp').read_bytes()).decode('ascii'))
js=js.replace('__STAR_YAWN__',base64.b64encode((base/'src/dusk-yawn.webp').read_bytes()).decode('ascii'))
js=js.replace('__STAR_SOLO__',base64.b64encode((base/'src/dusk-solo.webp').read_bytes()).decode('ascii'))
page=read('src/page.html').replace('/* THEME */',read('src/theme.css')).replace('/* SCRIPTS */',js)

welcome=read('src/welcome.html')
for asset in ['night','sign','dunbu']:
    welcome=welcome.replace('__'+asset.upper()+'__',base64.b64encode((base/f'src/{asset}.webp').read_bytes()).decode())
page=page.replace('<!-- WELCOME -->',welcome)
game=base/'game.html'
last=game.read_text(encoding='utf-8') if game.exists() else ''
tag='<meta name="dusk-build" content="{}">'
version=int(time.time()*1000)
old=re.search(tag.format(r'(\d+)'),last)
if old:
    version=max(version,int(old[1])+1)
    if last.replace(old[0],'',1)==page:version=int(old[1])
payload=page.replace('<title>',tag.format(version)+'<title>',1).encode()
if len(payload)>1048576: raise ValueError('超过启动器更新上限')
game.write_bytes(payload)
sha=hashlib.sha1(b'blob '+str(len(payload)).encode()+b'\0'+payload).hexdigest()
launcher=read('src/launcher.html').replace('/* LAUNCHER */',read('src/launcher.js'))
launcher=launcher.replace('__PACKAGE__',base64.b64encode(payload).decode()).replace('__HASH__',sha).replace('__BUILD__',str(version))
(base/'index.html').write_bytes(launcher.encode('utf-8'))
import json, subprocess
prizes=json.loads(subprocess.check_output(['node','-e',read('src/rewards.js')+'\nconsole.log(JSON.stringify(prizes))']))
doc="""# 奖励池 · 每次四选一

第 6 和第 9 回合招募开始时各选一次。每次从本轮的 10 张体系牌中抽 2 张，再从 3 张通用牌中抽 2 张，均不重复。选中立即生效，持续本局，不占场地和手牌。所有 AI 遵循相同的抽取规则，白板模式也有奖励。

循环任务进度跨轮保留，溢出的进度计入下一次。任务发现、奖励晶核和盛宴赠送的狩猎首领在满手时排队，腾出位置后领取。连胜者的馈赠只要求累计两胜。

第 9 轮选奖前达标会锁定一个体系候选，另一个仍随机。元素共鸣完成 3 次可选元素洪流，死者的遗产粉碎 6 次可选死亡国度，天然猎场捕猎 3 次可选盛宴，群体意识完成 3 次可选万兽齐心，育苗池完成 3 次可选无尽洄游，流水线津贴完成 2 次可选并联供能。

天然猎场按酒馆等级生成独立猎物，空场跳过。一至五星依次为林间野兔 3/3、山地羚羊 6/4、厚皮野猪 4/10、荒原巨鹿 10/10、远古猛犸 12/18。盛宴每次为猎手以外的友军独立分配部位。利爪、血肉、脏器各 30%，分别永久获得全部攻击、全部生命或一半攻血（向上取整）。兽骨 6%，永久 +2/+2 并获得一个未持有的圣盾、坚韧或嘲讽。兽魂 4%，永久获得风怒，已有则改为利爪。

每张场上随从、每张手牌为所属种族各计 1 票。附加种族也计票，金色没有额外权重。每张体系牌按对应种族的票数加权，抽中一张后移除该牌再抽第二张。纯族必出本族两张，混编可能跨族，空场空手时等权。只统计自己拥有的随从，货架、残骸、晶核不参与。

"""
for t,items in prizes.items():
    doc+=f'## 第 {t} 回合\n\n体系 | 名称 | 效果\n---|---|---\n'
    for i,(name,desc) in enumerate(items):
        doc+=['元素','亡灵','野兽','鱼人','通用','机器人'][5 if i>=11 else min(4,i//2)]+' | '+name+' | '+desc+'\n'
    doc+='\n'
(base/'REWARDS.md').write_text(doc,encoding='utf-8')
# Keep the offline reference and the in-game catalog on the same card data.
rows=json.loads(read('src/data.js').split('=',1)[1])
cards={r[1]:r for r in rows}
for file in ('CARDS.md','FISH.md'):
    lines=read(file).replace('金色变化','金色效果').splitlines()
    for i,line in enumerate(lines):
        fields=line.split(' | ')
        if len(fields)!=5 or not fields[0].isdigit():
            continue
        tier,name,a,h,normal,gold=cards[fields[1]][:6]
        if name=='小型缝合怪':
            gold='无金色形态，三连改为普通巨型缝合怪'
        lines[i]=f'{tier} | {name} | {a}/{h} | {normal} | {gold}'
    (base/file).write_text('\n'.join(lines)+'\n',encoding='utf-8')
with ZipFile(base/'tavern.zip','w',ZIP_DEFLATED) as z:
    z.write(base/'index.html','暮星酒馆·五族试验场.html')
    z.write(base/'REWARDS.md','奖励池.txt')
    z.write(base/'ROBOT_RULES.md','机器人规则.txt')
    z.write(base/'README.md','说明.txt')
    z.write(base/'CARDS.md','卡表.txt')
    z.write(base/'FISH.md','鱼人分类.txt')
