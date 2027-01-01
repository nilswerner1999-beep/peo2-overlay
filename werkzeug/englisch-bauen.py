# Baut src/daten/englisch-spiel.json: amtliche Spieltexte deutsch -> englisch. Aufruf: python3 werkzeug/englisch-bauen.py <Klon von repoe-fork/poe2>
import json,re,sys,collections
Q=sys.argv[1];J=lambda f:json.load(open(f'{Q}/data/{f}'));R='src/daten/'
cl=lambda s:re.sub(r'[ \t]+',' ',re.sub(r'\[(?:[^\]|]*\|)?([^\]]*)\]',r'\1',s or '')).strip()
ZAHL=re.compile(r'[+-]?(?:\((?:[+-]?\d+(?:[.,]\d+)?)-(?:-?\d+(?:[.,]\d+)?)\)|\d+(?:[.,]\d+)?)')
T=json.load(open(R+'texte.json'))
def zahlen(s):return [x.replace(',','.').replace('+','') for x in ZAHL.findall(s)]
def paar(d,e):
    a,b=zahlen(d),zahlen(e);kd=re.sub(r'\s+',' ',ZAHL.sub('#',d)).strip()
    if a==b or len(a)!=len(b) and not a and not b:return kd,ZAHL.sub('#',e)
    if sorted(a)==sorted(b):
        frei=list(range(len(a)));i=iter(b)
        def f(_):
            x=next(i);p=next(q for q in frei if a[q]==x);frei.remove(p);return '#'+chr(97+p)
        return kd,ZAHL.sub(f,e)
    return None
texte={};da=set();schlecht=0
def dazu(d,e):
    global schlecht
    d,e=cl(d),cl(e)
    if not d or not e or d==e:return
    l=[(d,e)];x,y=d.split('\n'),e.split('\n')
    if len(x)==len(y)>1:l=([] if len(x)>2 else l)+list(zip(x,y))
    for a,b in l:
        if a==b:continue
        p=paar(a,b)
        if p is None:schlecht+=1;continue
        if p[0].lower() not in da:da.add(p[0].lower());texte[p[0]]=p[1]
# Nur Affixe, die auf Gegenstaenden vorkommen, keine Monster
MD,ME=J('German/mods.json'),J('mods.json')
for k,e in ME.items():
    if k in MD and e.get('domain') not in('monster','area_monster'):dazu(MD[k].get('text'),e.get('text'))
BD,BE=J('German/base_items.json'),J('base_items.json');namen={}
for k,e in BE.items():
    d=BD.get(k)
    if not d or '[DNT' in (e.get('name')or''):continue
    if d['name']!=e['name']:namen.setdefault(cl(d['name']),cl(e['name']))
    for f in('description','directions'):dazu(d['properties'].get(f),e['properties'].get(f))
for a,b in((J('German/augments.json'),J('augments.json')),):
    for k,e in b.items():
        for kk,x in e['categories'].items():
            y=(a.get(k)or{}).get('categories',{}).get(kk)
            if not y:continue
            s,t=y.get('stat_text')or[],x.get('stat_text')or[]
            for p,q in zip(s,t):dazu(p,q)
            dazu(' und '.join(s),' and '.join(t))
            for p,q in zip([y.get('target')] if isinstance(y.get('target'),str) else y.get('target')or[],[x.get('target')] if isinstance(x.get('target'),str) else x.get('target')or[]):namen.setdefault(cl(p),cl(q))
        if e.get('limit'):dazu(a[k].get('limit'),e['limit'])
W={}
a,b=J('German/world_areas.json'),J('world_areas.json')
for k,e in b.items():
    if k in a and a[k]['name']!=e['name']:W.setdefault(cl(a[k]['name']),cl(e['name']))
a,b=J('German/item_classes.json'),J('item_classes.json');klassen={a[k]['name']:b[k]['name'] for k in b if b[k].get('name')}
a,b=J('German/skill_gems.json'),J('skill_gems.json')
for k,e in b.items():
    d=(a.get(k)or{}).get('base_item');x=e.get('base_item')
    if d and x and d['display_name']!=x['display_name']:namen.setdefault(d['display_name'].replace(': {0}',''),x['display_name'].replace(': {0}',''))
a,b=J('German/passive_skill_trees/Default.json')['passives'],J('passive_skill_trees/Default.json')['passives'];baum={}
for k,e in b.items():
    n=(a.get(k)or{}).get('name')
    if n and e.get('name') and n!=e['name']:baum.setdefault(n,e['name'])
for d,e in {**T['basen'],**T['uniques'],**T['gemmen']}.items():
    if d!=e:namen[d]=e
L=json.load(open(R+'lexikon.json'))
for d,v in L.items():
    if d!=v[0]:namen[d]=v[0]
B=json.load(open(R+'baum.json'))
for k in [*B['knoten'].values(),*B['ersatz'].values()]:
    for x,y in zip(k.get('d')or[],k.get('s')or[]):dazu(x,y)
WS=json.load(open(R+'werkstatt.json'))
for e,d in WS['de'].items():dazu(d,e)
for d,v in T['mods'].items():
    e=v[0].replace('\n',' ')
    if v[1]==-1:
        e2=re.sub(r'\bincreased\b','reduced',e,count=1) if 'increased' in e else re.sub(r'\bmore\b','less',e,count=1);e='' if e2==e else e2
    if e and d not in da and v[2] is None and d.count('#')==e.count('#'):texte[d]=e
# Nur was gebraucht wird: Namen, die das Werkzeug kennt
kennt=set(T['basen'])|set(T['uniques'])|set(T['gemmen'])|set(L)|set(json.load(open(R+'gemmen.json')))
namen={d:e for d,e in namen.items() if d in kennt or len(d)>3 and not d.startswith('[')}
json.dump({'texte':texte,'namen':namen,'orte':W,'klassen':klassen,'baum':baum},open(R+'englisch-spiel.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(texte),'Texte',len(namen),'Namen',len(W),'Orte; ohne Paar:',schlecht)
