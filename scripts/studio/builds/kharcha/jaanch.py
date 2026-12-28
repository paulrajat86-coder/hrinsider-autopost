# Written by Claude Code for prompt 1: find what repeats, what is small and often, and check it against the total.
import csv,collections as C
R=list(csv.DictReader(open('statement.csv')));D=[r for r in R if r['Debit']];g=C.defaultdict(list)
for r in D:g[r['Details']].append(r)
tot=sum(int(r['Debit']) for r in D);print('total kharcha',tot,'| entries',len(D),'| mahine',C.Counter(r['Date'][:7] for r in D))
b=4200
for r in R:b+=int(r['Credit'] or 0)-int(r['Debit'] or 0);assert b==int(r['Balance'])
print('balance har line pe milta hai')
print('\nHAR MAHINE KATNE WALE');s=0
for k,v in sorted(g.items(),key=lambda x:-sum(int(r['Debit']) for r in x[1])):
    if k.startswith('AUTOPAY'):t=sum(int(r['Debit']) for r in v);s+=t;print(f"{k:28}{v[0]['Debit']:>6} x{len(v)} = {t}  pehli baar {v[0]['Date']}")
m=sum(int(g[k][-1]['Debit']) for k in g if k.startswith('AUTOPAY'));print('3 mahine',s,'| ab har mahina',m,'| saal',m*12)
print('\nCHHOTA PAR ROZ')
for k,v in g.items():
    t=sum(int(r['Debit']) for r in v)
    if len(v)>=10 and t/len(v)<350:print(f"{k:28} {len(v)} baar, {t}, din {len({r['Date'] for r in v})}")
