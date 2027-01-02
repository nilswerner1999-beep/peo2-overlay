# Basen, die im Spiel je nach Grundwert oder Stufe anders aussehen: schreibt „Basis#Merkmal“ in src/daten/spielbilder.json
# Aufruf nach spielbilder.py: bildvarianten.py <German/base_items.json aus repoe-fork/poe2>
import sys,json,re,collections
p='src/daten/spielbilder.json';D=json.load(open(p,encoding='utf8'));T=json.load(open('src/daten/texte.json',encoding='utf8'))['basen'];g=collections.defaultdict(dict)
for k,x in json.load(open(sys.argv[1],encoding='utf8')).items():
    d=(x.get('visual_identity')or{}).get('dds_file')
    if d and x['name'] in T and x.get('release_state')=='released' and re.search(r'/(Weapons|Armours)/',k):
        m=next((n for e,n in(('Fire','Feuer'),('Ice','Eis'),('Cold','Eis'),('Lightning','Blitz'))if e in ''.join(x.get('implicits')or[])+''.join(x.get('skills_granted')or[])),None)
        g[x['name']].setdefault(d[4:-4],(m,x['requirements']['level']if x.get('requirements')else 0))
D['v']={}
for n,v in g.items():
    if len(v)<2:continue
    art='element'if all(m for m,_ in v.values())and len({m for m,_ in v.values()})==len(v)else'stufe'
    D['v'][n]=sorted((m if art=='element'else s)for m,s in v.values())
    for f,(m,s)in v.items():D['b'][f'{n}#{m if art=="element"else s}']=f
json.dump(D,open(p,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'));print(json.dumps(D['v'],ensure_ascii=False,indent=1))
