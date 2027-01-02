# Baut src/daten/lexikon.json und orte.json aus dem Datensatz von repoe-fork/poe2 (Spieltexte, deutsch).
# Aufruf: python3 werkzeug/lexikon.py <Ordner mit de.json, German_augments.json, German_mods.json, German_world_areas.json> <PoB Data-Ordner>
import json,re,sys,collections
Q,POB=sys.argv[1],sys.argv[2];J=lambda f:json.load(open(f'{Q}/{f}'))
cl=lambda s:re.sub(r'\s+',' ',re.sub(r'\[(?:[^\]|]*\|)?([^\]]*)\]',r'\1',s or '')).strip()
d,aug,mods,wa=J('de.json'),J('German_augments.json'),J('German_mods.json'),J('German_world_areas.json');T=json.load(open('src/daten/texte.json'));R=json.load(open('src/daten/raenge.json'))
KL={'Helmet':'Helm','Body Armour':'Körper','Gloves':'Handschuhe','Boots':'Stiefel','Belt':'Gürtel','Ring':'Ring','Amulet':'Amulett','Buckler':'Faustschild','TowerShield':'Turmschild','Focus':'Fokus','Targe':'Targe','CrestShield':'Wappenschild'}
SCH={'Buckler','TowerShield','Targe','CrestShield','Focus'};RUE=['Helmet','Body Armour','Gloves','Boots']
def zus(m):  # Itemklassen mit derselben Wirkung zusammenfassen
    o=collections.OrderedDict()
    for k,t in m:
        if t:o.setdefault(t,[]).append(k)
    r=[]
    for t,ks in o.items():
        n=[];s=set(ks)
        if set(RUE)<=s:n.append('Rüstung');s-=set(RUE)
        if SCH&s and len(SCH&s)>=4:n.append('Schilde');s-=SCH
        w=[k for k in s if k not in KL]
        if len(w)>4:n.append('Waffen');s-=set(w)
        n+=[KL.get(k,WN.get(k,k)) for k in ks if k in s];r.append(', '.join(n)+': '+t)
    return r
WN={'One Hand Mace':'Einhandkolben','Two Hand Mace':'Zweihandkolben','Warstaff':'Kampfstab','Bow':'Bogen','Crossbow':'Armbrust','Spear':'Speer','Wand':'Zauberstab','Staff':'Stab','Sceptre':'Zepter','Quiver':'Köcher','Talisman':'Talisman','One Hand Sword':'Einhandschwert','Two Hand Sword':'Zweihandschwert','Dagger':'Dolch','Flail':'Flegel','TrapTool':'Falle','Claw':'Klaue','One Hand Axe':'Einhandaxt','Two Hand Axe':'Zweihandaxt'}
mt=lambda i:cl((mods.get(i) or {}).get('text'))
ziel=lambda x:cl(x) if isinstance(x,str) else ', '.join(cl(y) for y in x)
ess={}
for f in ['Essence.lua']:
    for m in re.finditer(r'name = "([^"]+)".*?mods = \{(.*?)\}, \}',open(f'{POB}/{f}').read()):ess[m[1]]=zus([(k,mt(v)) for k,v in re.findall(r'\["([^"]+)"\] = "([^"]+)"',m[2])])
au={k:v for k,v in aug.items()}
L={};basis=collections.defaultdict(list);GEAR=set(KL)|set(WN)
for k,v in d.items():
    n=v['name'];c=v['item_class']
    if n not in T['basen'] or n in L or '[DNT]' in n:continue
    e=T['basen'][n];p=v['properties'];t=cl(p.get('description'));dr=cl(p.get('directions'));z=[];lv=(v.get('requirements') or {}).get('level') or 0
    if c=='SoulCore' and k in au:
        a=au[k];o=[]
        for kk,x in a['categories'].items():o.append((ziel(x.get('target') or kk),cl(' und '.join(x.get('stat_text') or []))))
        z=[f'{a_}: {b_}' for a_,b_ in o if b_][:6];lv=a.get('required_level') or lv;t=f"Höchstens {cl(a['limit'])}" if a.get('limit') else ''
    elif e in ess:z=ess[e][:6]
    elif c in GEAR or c in('UtilityFlask','LifeFlask','ManaFlask','Jewel','TowerAugmentation'):
        z=[x for x in (mt(i) for i in v['implicits']) if x][:3];t=''
    if not t and re.search(r'Stapel von|Kombiniere|nicht länger|Bring|Kann |Erforderlich|Reist|unbekannt',dr):t=dr
    L[n]=[e,c,t,z,lv]
    if c in GEAR:
        a=tuple(bool(p.get(x)) for x in('armour','evasion','energy_shield'));basis[(c,a)].append((lv,n))
# Naechstbessere Basis derselben Art, damit klar ist, wie lange sie in der Kampagne traegt
A=set(R['a']+R['ja']);B=set(R['b']+R['jb'])
for g,l in basis.items():
    norm=sorted(x for x in l if not L[x[1]][0].startswith(('Runeforged','Runemastered')));hoch=norm[-1][0] if norm else 0
    for lv,n in l:
        nx=next((x for x in norm if x[0]>=lv+4),None);r='A' if L[n][0] in A else 'B' if L[n][0] in B else ''
        L[n].append([nx[1] if nx else None,nx[0] if nx else None,r,1 if lv>=max(55,hoch-10) else 0])
json.dump(L,open('src/daten/lexikon.json','w'),ensure_ascii=False,separators=(',',':'))
# Orte: Kennung aus dem Spielprotokoll zu Name. 1 = Karte mit Boss, 2 = Stadt oder Versteck
O={}
for i,v in wa.items():
    n=cl(v['name'])
    if not n or n=='NULL':continue
    ruhe=v.get('is_town') or re.match(r'.*(Hideout|[Tt]own)|G_Endgame|ChayulaLeague$|Abyss_Hub|IncursionHub|Map_HildaCampsite',i)
    O[i]=[n]+([2] if ruhe else [1] if i.startswith('Map') and v.get('bosses') else [])
json.dump(O,open('src/daten/orte.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(L),'Gegenstände,',len(O),'Orte');print(collections.Counter(v[1] for v in L.values()))
