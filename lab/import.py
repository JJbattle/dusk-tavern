from pathlib import Path
import json,re
s=Path('../FACTION_DESIGN.md').read_text()
cards=[]
for section in ('6.1','5.3','6.2','6.3'):
 lines=s.split('### '+section)[1].split('\n##')[0].splitlines()
 rows=[list(map(str.strip,l.strip('|').split('|'))) for l in lines if re.match(r'^\| *[1-5] *\|',l)]
 assert len(rows)==18
 for l,n,stats,f,g,*_ in rows:
    i=len(cards)
    stats={5:'4/5',9:'6/7',48:'5/4',49:'6/7',50:'9/9',51:'5/7',52:'7/8',53:'8/8'}.get(i,stats)
    f={3:'战吼：获得2个1/1晶核',6:'手动刷新后当前所有商品+1/+1',39:'实际受伤，永久+1/+1',50:'未定，暂不入池',52:'开战调用左邻战吼、右邻亡语',53:'风怒。攻击时解冻其他友军，使其永久+8/+8',9:'在场时所有友军、手牌额外视为元素',48:'其他友军攻击不高于自身时，本场加上自身攻击'}.get(i,f)
    if g=='—':g={1:'+2/+2',2:'4次',6:'+2/+2',7:'两个',10:'保底4个',11:'+4/+4或+10/+10',12:'100%',14:'+4/+4',15:'两个',16:'50%',17:'两个目标',36:'前两次',37:'+2/+4',38:'右邻先攻两次',39:'+2/+2',40:'+4/+4',42:'+4/+4',43:'+4/+2',44:'两个',46:'前四次',48:'加上自身双倍攻击',52:'各两次',53:'+16/+16'}.get(i,'效果不变')
    if i==54:f,g='战吼：将一张胆小的鱼苗加入手牌。亡语：随机召唤一个手牌鱼人。','战吼加入两张，亡语召唤两个。'
    cards.append([int(l),n,*map(int,stats.split('/')),f,g])
Path('src/data.js').write_text('const rows='+json.dumps(cards,ensure_ascii=False,indent=None).replace('], [','],\n['))
book='# 四族试验场 · 金色栏仅列变化\n'
for i,r in enumerate(cards):
 if i%18==0:book+='\n## '+['元素','亡灵','野兽','鱼人'][i//18]+'\n\n星级 | 名称 | 攻血 | 普通 | 金色变化\n---|---|---|---|---\n'
 l,n,a,h,f,g=r
 book+=f'{l} | {n} | {a}/{h} | {f} | {g}\n'
Path('CARDS.md').write_text(book)
