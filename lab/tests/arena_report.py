"""Summarise arena.cjs JSON files. Rates are conditional on the stated cohort."""
import json,sys,statistics as st
def rate(group,f):
    return round(100*st.mean(int(f(x)) for x in group),1) if group else '-'
def report(group):
    r9=[p for p in group if p.get('t9') is not None]
    power=sorted(p['power'] for p in group if 'power' in p)
    print(len(group),rate(group,lambda p:p['place']==1),rate(group,lambda p:p['place']<=4),
        rate(group,lambda p:0<p['t5']<=8),rate(r9,lambda p:p['online']),
        len(power),int(st.median(power)) if power else '-',power[int(.9*len(power))] if power else '-')
for path in sys.argv[1:]:
    data=json.load(open(path))
    print(path,'seats win% top4% T8five% T9engine% T12n median p90')
    for mode in [2,0]:
        rows=[x for x in data if x['d']==mode]
        for new in sorted(set(x['new'] for x in rows)):
            group=[x for x in rows if x['new']==new]
            print(mode,'new' if new else 'old',end=' ')
            report(group)
            if mode==2:
                for t in (0,1,2,3,5):
                    print('  ',t,end=' ')
                    report([x for x in group if x.get('t9')==t])
    cohort=[x for x in data if x['d']==2 and 'audit' in x]
    if cohort:
        totals={k:sum(x['audit'][k] for x in cohort) for k in cohort[0]['audit']}
        print('T9 robot challenge cohort:',len(cohort),'zero ticks:',sum(not x['audit']['ticks'] for x in cohort),
              'median ticks:',st.median(x['audit']['ticks'] for x in cohort),totals)
