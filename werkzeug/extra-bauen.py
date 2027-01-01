# Baut src/daten/extra.json: alle Werte auf Tafeln und Relikten. Aufruf: python3 werkzeug/extra-bauen.py <Klon von repoe-fork/poe2>
import json,re,sys
J=lambda f:json.load(open(f'{sys.argv[1]}/data/{f}'));E,D=J('mods.json'),J('German/mods.json')
cl=lambda s:re.sub(r'\[(?:[^\]|]*\|)?([^\]]*)\]',r'\1',s or '')
norm=lambda s:re.sub(r'\s+',' ',re.sub(r'[+-]?(?:\([^)]*\)|\d+(?:[.,]\d+)?)','#',s)).strip().lower()
aus={'tafel':{},'relikt':{}}
for k,v in E.items():
    art={'tablet':'tafel','sanctum_relic':'relikt'}.get(v['domain'])
    if not art or v['generation_type']not in('prefix','suffix')or not v['text']:continue
    g=v['groups'][0];d,e=cl(D[k]['text']),cl(v['text']);a=aus[art].setdefault(g,{'a':v['generation_type'][0].upper(),'de':d.split('\n')[0],'k':[]})
    a['k']=sorted(set(a['k'])|{norm(z)for z in d.split('\n')+e.split('\n')})
    zahl=[float(x)for x in re.findall(r'\d+(?:\.\d+)?',d)]
    if zahl:a['max']=max(a.get('max',0),max(zahl))
json.dump(aus,open('src/daten/extra.json','w'),ensure_ascii=False,indent=0);print({k:len(v)for k,v in aus.items()})
