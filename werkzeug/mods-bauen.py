# Baut src/daten/moeglich.json (welche Modifikatoren auf welche Basis koennen) direkt aus den Spieldateien, und T.basenDoppel: gleicher deutscher Name, verschiedene Basen
# Aufruf: python3 werkzeug/mods-bauen.py <Klon repoe-fork/poe2> <Klon PathOfBuilding-PoE2>   (PoB nur fuer die Zuordnung der Essenzen)
import json,re,sys,collections
Q=sys.argv[1]+'/data/';J=lambda p:json.load(open(p,encoding='utf8'));M,B,BD=J(Q+'mods.json'),J(Q+'base_items.json'),J(Q+'German/base_items.json');old=J('src/daten/moeglich.json');T=J('src/daten/texte.json')
cl=lambda s:re.sub(r'\[(?:[^\]|]*\|)?([^\]]*)\]',r'\1',s or '')
# Spannen immer klein nach gross, damit Vergleiche stimmen
text=lambda s:[re.sub(r'\s+',' ',re.sub(r'\((-?[\d.]+)-(-?[\d.]+)\)',lambda m:'(%s-%s)'%tuple(sorted(m.groups(),key=float)),z)).strip() for z in cl(s).split('\n')]
mods=[];idx={}
for k,m in M.items():
    if m['domain']!='item' or m['generation_type'] not in('prefix','suffix') or not m.get('text') or not m.get('groups'):continue
    w=[[x['tag'],1 if x['weight'] else 0] for x in m['spawn_weights']]
    idx[k]=len(mods);mods.append({'s':m['generation_type'][0].upper(),'t':text(m['text']),'l':m['required_level'],'g':m['type'],'w':w,**({'x':m['groups'][0]} if m['groups'][0]!=m['type'] else {})})
ess=[];kenn={e['n']:e['id'] for e in old['ess']}
q=open(sys.argv[2]+'/src/Data/Essence.lua',encoding='utf8').read()
for n,z in re.findall(r'name = "([^"]+)", type = "[^"]*", tierLevel = \d+, mods = \{([^}]*)\}',q):
    o={s:idx[i] for s,i in re.findall(r'\["([^"]+)"\] = "([^"]+)"',z) if i in idx}
    if o and n in kenn:ess.append({'n':n,'id':kenn[n],'z':o})
nutz={i for e in ess for i in e['z'].values()};behalten=[i for i,m in enumerate(mods) if i in nutz or any(x for _,x in m['w'])];neu={a:b for b,a in enumerate(behalten)}
mods=[mods[i] for i in behalten]
for e in ess:e['z']={s:neu[i] for s,i in e['z'].items()}
# Merkmale der Basen. Genesis-Baum-Werte gibt es nur dort, nie beim normalen Craften
basen={};spiel=collections.defaultdict(list)
for k,x in B.items():
    if x['release_state']=='released' and not x['name'].startswith('['):spiel[x['name']].append((k,x))
TYP={}
for n,b in old['basen'].items():TYP.setdefault(next((x['item_class'] for _,x in spiel.get(n,[])),None),b['t'])
for n,l in spiel.items():
    k,x=l[0]
    if n not in old['basen'] and not(x['domain']=='item' and x['item_class'] in TYP and re.search('Weapons|Armours|Rings|Amulets|Belts|Quivers',k)):continue
    g=[t for t in x['tags'] if not t.endswith('_basetype') and t!='not_for_sale'];
    if 'ItemCanAlsoRollRingMods' in x['implicits']:g.append('ring')
    basen[n]={'t':old['basen'].get(n,{}).get('t') or TYP[x['item_class']],'g':sorted(set(g))}
json.dump({'mods':mods,'basen':basen,'ess':ess},open('src/daten/moeglich.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
d=collections.defaultdict(dict)
for k,x in B.items():
    if x['release_state']=='released' and re.search('Weapons|Armours|Rings|Amulets|Belts|Quivers',k) and not x['name'].startswith('['):
        r=x['requirements']or{};d[BD[k]['name']][x['name']]=[r.get('level',0),x['name'],x['item_class'],r.get('strength',0),r.get('dexterity',0),r.get('intelligence',0)]
T['basenDoppel']={n:sorted(l.values()) for n,l in d.items() if len(l)>1}
json.dump(T,open('src/daten/texte.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print('Mods',len(mods),'vorher',len(old['mods']),'| Basen',len(basen),'vorher',len(old['basen']),'| Essenzen',len(ess),'vorher',len(old['ess']));print('neue Basen',sorted(set(basen)-set(old['basen']))[:40]);print('weg',sorted(set(old['basen'])-set(basen)));print(T['basenDoppel'])
