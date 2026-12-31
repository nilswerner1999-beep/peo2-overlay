# Traegt fehlende und falsch benannte Gegenstaende in texte.json nach. Vergleicht mit allem, was die Handelsseite kennt.
# Aufruf: python3 -I werkzeug/luecken.py <base_items en> <base_items de> <items.ndjson von Exiled-Exchange-2> [uniques de] [gems de]
import json,sys
P='src/daten/texte.json';T=json.load(open(P));e=json.load(open(sys.argv[1]));d=json.load(open(sys.argv[2]));I=[json.loads(x) for x in open(sys.argv[3]) if x.strip()]
by={}
for k,v in e.items():
    if v.get('name') and (d.get(k) or {}).get('name'):by.setdefault(v['name'],[]).append(d[k]['name'])
neu=0
for a,b in list(T['basen'].items()):
    if b in by and a not in by[b]:
        n=by[b][0];print('umbenannt',a,'->',n);T['basen'].pop(a);T['basen'][n]=b
        for i,x in T['waehrung'].items():
            if x==a:T['waehrung'][i]=n
kn=set(T['basen'].values())
for i in I:
    r=i.get('refName')
    if i['namespace']=='ITEM' and r and r not in kn and r in by and by[r][0] not in T['basen']:T['basen'][by[r][0]]=r;kn.add(r);neu+=1
print('neu',neu)
for ns,f in(('UNIQUE','uniques'),('GEM','gemmen')):
    da=set(T[f].values());print(ns,'fehlen',sorted({i.get('refName') or i.get('name') for i in I if i['namespace']==ns and (i.get('refName') or i.get('name')) and (i.get('refName') or i.get('name')) not in da})[:80])
json.dump(T,open(P,'w'),ensure_ascii=False,separators=(',',':'))
