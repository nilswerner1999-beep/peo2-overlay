# Baut src/daten/gemmen.json: noetige Rohgemme, Attribut und Familie jeder Gemme. Quelle: Path of Building 2 (MIT), Namen aus texte.json
# Aufruf: gemmen-bauen.py <pob>
import re,json,sys,glob
P=sys.argv[1]+'/src/Data/';T=json.load(open('src/daten/texte.json'))['gemmen'];de={}
for d,e in T.items():de.setdefault(e,d)
S={}
for f in glob.glob(P+'Skills/*.lua'):
    for m in re.finditer(r'skills\["([^"]+)"\] = \{(.*?)\n\}\n',open(f).read(),re.S):S[m[1]]=m[2]
o={}
for m in re.finditer(r'\n\t\["([^"]+)"\] = \{(.*?)\n\t\},',open(P+'Gems.lua').read(),re.S):
    x=lambda k:(re.search(k+r' = "?([^",\n]+)"?,',m[2])or[0,None])[1];n=de.get(x('name'))
    if not n:continue
    r=re.search(r'spiritReservationFlat = (\d+)',S.get(x('grantedEffectId'),''));sup=x('gemType')=='Support';a=[int(x(k)or 0)for k in('reqStr','reqDex','reqInt')]
    e={'s':int(x('Tier')or 0)}
    if sup:e['u']=1;e['a']=a.index(max(a))if max(a)else 3;e['f']=x('gemFamily')
    if r:e['w']=int(r[1])
    o[n]=e
json.dump(o,open('src/daten/gemmen.json','w'),ensure_ascii=False,separators=(',',':'));print(len(o),sum(1 for v in o.values()if v.get('u')))
