# Baut src/daten/wegsteine.json: alle Werte, die auf Wegsteinen vorkommen, mit ihrer Beute. Aufruf: python3 werkzeug/wegsteine-bauen.py <Klon von repoe-fork/poe2>
import json,re,sys
Q=sys.argv[1];J=lambda f:json.load(open(f'{Q}/data/{f}'));E,D=J('mods.json'),J('German/mods.json')
cl=lambda s:re.sub(r'\[(?:[^\]|]*\|)?([^\]]*)\]',r'\1',s or '')
LOHN=[('fund',r'(\d+)% (?:more|increased) Waystones found'),('selten',r'(\d+)% (?:more|increased) Rarity of Items'),('gruppe',r'(\d+)% (?:more|increased) Pack size'),('monster',r'^(\d+)% (?:more|increased) (?:Magic and Rare|number of Rare) Monsters'),('kraft',r'Monsters have (\d+)% (?:more|increased) Effectiveness')]
NEBEN=re.compile(r'Rare Monsters have \d+% more chance of Monster Modifiers')
norm=lambda s:re.sub(r'\s+',' ',re.sub(r'[+-]?(?:\([^)]*\)|\d+(?:[.,]\d+)?)','#',s)).strip().lower()
aus={}
for k,v in E.items():
    if v['domain']not in('area','desecrated')or v['generation_type']not in('prefix','suffix')or not v['text']:continue
    tags=[w['tag']for w in v['spawn_weights']if w['weight']]
    if v['domain']=='desecrated'and not any('map' in t for t in tags):continue
    if not tags:continue
    e,d=cl(v['text']).split('\n'),cl(D[k]['text']).split('\n')
    lohn={};weg=set()
    for i,z in enumerate(e):
        if NEBEN.search(z):weg.add(i)
        for n,r in LOHN:
            m=re.search(r,z)
            if m:lohn[n]=int(m[1]);weg.add(i)
    if len(e)!=len(d):print('Zeilen ungleich',k);continue
    de=[z for i,z in enumerate(d)if i not in weg];en=[z for i,z in enumerate(e)if i not in weg]
    g=re.sub(r'\d+$','',k);a=aus.setdefault(g,{'a':v['generation_type'][0].upper(),'de':de[0],'en':en[0],'k':sorted({norm(z)for z in de+en}),'lohn':lohn,'st':[],'e':v['domain']=='desecrated'})
    a['k']=sorted(set(a['k'])|{norm(z)for z in de+en});a['de'],a['en']=de[0],en[0]
    a['st'].append([next((t.replace('map_key_','')for t in tags),''),re.findall(r'\([\d.,+-]+\)|\d+',de[0])[:1]])
json.dump(aus,open('src/daten/wegsteine.json','w'),ensure_ascii=False,indent=0)
for g,a in aus.items():print(g,a['a'],'D'if a['e']else'',a['de'],a['lohn'],len(a['st']))
