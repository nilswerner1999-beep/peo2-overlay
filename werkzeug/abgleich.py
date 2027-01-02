# Vergleicht alle Daten des Overlays mit den aktuellen Spieldateien. Aendert nichts, zeigt nur Abweichungen.
# Aufruf: python3 werkzeug/abgleich.py <Klon repoe-fork/poe2> <Klon PathOfBuilding-PoE2>
import json,re,sys,collections,subprocess,glob
Q,POB=sys.argv[1]+'/data/',sys.argv[2]+'/src/';J=lambda p:json.load(open(p,encoding='utf8'));L=lambda n:J(f'src/daten/{n}.json')
cl=lambda s:re.sub(r'\s+',' ',re.sub(r'\[(?:[^\]|]*\|)?([^\]]*)\]',r'\1',s or '')).strip()
def norm(t):
    t=re.sub(r'\((-?[\d.]+)[-–](-?[\d.]+)\)',lambda m:'(%s-%s)'%tuple(sorted(m.groups(),key=float)),cl(t));return re.sub(r'\s+',' ',t).lower()
M,MD,B,BD,G,GD,A,AD,U,UD,W,WD=[J(Q+p) for n in('mods','base_items','skill_gems','augments','uniques','world_areas') for p in(n+'.json','German/'+n+'.json')]
fehler=0
def zeig(t,l,n=12):
    global fehler;l=list(l);fehler+=len(l);print(('OK    ' if not l else 'FEHLT ')+t+(f': {len(l)}' if l else ''));[print('        ',str(x)[:260]) for x in l[:n]]
T=L('texte');R=[x for x in B.values() if x['release_state']=='released']
# 1 Modifikatoren
g=collections.defaultdict(list)
for k,m in M.items():
    if m['domain']=='item' and m['generation_type'] in('prefix','suffix'):g[(m['generation_type'][0].upper(),tuple(sorted(norm(z) for z in (m['text']or'').split('\n'))))].append((k,m))
P=L('moeglich');a=[];ben=set()
for m in P['mods']:
    l=g.get((m['s'],tuple(sorted(norm(z) for z in m['t']))),[]);b=[(k,x) for k,x in l if x['required_level']==m['l'] and [[w['tag'],1 if w['weight'] else 0] for w in x['spawn_weights']]==m['w']]
    ben|={k for k,_ in b}
    if not b:a.append((m['t'],m['l'],[x['required_level'] for _,x in l]))
zeig('Modifikatoren: Text, Stufe, Basen',a)
zeig('Modifikatoren im Spiel, die uns fehlen',[(k,cl(m['text']),m['required_level'],[w['tag'] for w in m['spawn_weights'] if w['weight']]) for l in g.values() for k,m in l if k not in ben and any(w['weight'] for w in m['spawn_weights'])],30)
# 2 Basen
en=collections.defaultdict(list)
for k,x in B.items():
    if x['release_state']=='released':en[x['name']].append(x)
a=[];KL={'Body Armour','Helmet','Gloves','Boots','Ring','Amulet','Belt'}
for n,b in P['basen'].items():
    if n not in en:a.append((n,'gibt es nicht'));continue
    ts=[set(t for t in x['tags'] if not t.endswith('_basetype')) for x in en[n]]
    ring={'ring'} if any('ItemCanAlsoRollRingMods' in x['implicits'] for x in en[n]) else set()
    if not any(set(b['g'])==(t-{'not_for_sale'})|ring for t in ts):a.append((n,sorted(set(b['g'])^ts[0])))
zeig('Basen: Merkmale fuer Modifikatoren',a)
de={k:x['name'] for k,x in BD.items()};EN2DE=collections.defaultdict(set)
for k,x in B.items():EN2DE[x['name']].add(de.get(k))
zeig('Basen: deutsche Namen',[(d,e,sorted(map(str,EN2DE[e]))) for d,e in T['basen'].items() if e in EN2DE and d not in EN2DE[e]and d!=e],20)
zeig('Basen, die uns fehlen',sorted({x['name'] for x in R if re.search('Weapons|Armours|Rings|Amulets|Belts|Flasks|Jewels|Quivers',next(k for k in [x['inherits_from']])) and x['name'] not in T['basen'].values() and x['name'] not in {y[1] for l in T['basenDoppel'].values() for y in l} and not x['name'].startswith('[') and 'not_for_sale' not in x['tags'] and not re.search('Claw|Blade$|Fists|Golden ',x['name'])}),30)
# 3 Anforderungen: hoechster Wert je Attribut unter allen Basen dieser Art und Stufe
bed=L('bedarf');a=[];real=collections.defaultdict(lambda:[0,0,0])
for k,x in B.items():
    r=x.get('requirements')
    if x['release_state']=='released' and r:
        for c in (x['item_class'],):
            z=real[(c,r['level'])];[z.__setitem__(i,max(z[i],r[n])) for i,n in enumerate(('strength','dexterity','intelligence'))]
KN={'Quarterstaff':'Warstaff','Trap':'TrapTool','Tower Shield':'TowerShield','Crest Shield':'CrestShield'}
for k,l in bed.items():
    c=KN.get(k.split('|')[0],k.split('|')[0])
    for s0,*v in l:
        if s0 and any(w>m for w,m in zip(v,real[(c,s0)])):a.append((k,s0,v,real[(c,s0)]))
zeig('Anforderungen je Stufe',a)
# 4 Gemmen
GN=L('gemmen');gd={};
for k,x in G.items():
    bi=x.get('base_item')or{};n=((GD.get(k)or{}).get('base_item')or{}).get('display_name')
    if n and bi.get('release_state')=='released' and bi['display_name']!='Coming Soon' and not n.startswith('['):
        alt=gd.get(n)
        if not alt or T['gemmen'].get(n)==bi['display_name'] and (alt[0]!=bi['display_name'] or x['crafting_level']>alt[1]['crafting_level']):gd[n]=(bi['display_name'],x)
zeig('Gemmen: deutsche Namen',[(d,e) for d,e in T['gemmen'].items() if d!=e and d not in gd and not any(v[0]==e for v in gd.values())],20)
zeig('Gemmen: falsche Zuordnung',[(d,e,gd[d][0]) for d,e in T['gemmen'].items() if d in gd and gd[d][0]!=e])
zeig('Schneidbare Gemmen, die uns fehlen',[(d,v[0],v[1]['gem_type']) for d,v in gd.items() if v[1]['crafting_level']>0 and d not in T['gemmen'] and v[0] not in T['gemmen'].values()],40)
a=[]
for d,o in GN.items():
    if d not in gd or not o.get('u'):continue
    x=gd[d][1];w=x['requirement_weights'];soll=[i for i,k in enumerate(('strength','dexterity','intelligence')) if w[k]]
    if x['crafting_level']!=o['s'] or soll and o.get('a') not in soll:a.append((d,gd[d][0],'Stufe',o['s'],x['crafting_level'],'Attribut',o.get('a'),soll))
zeig('Gemmen: Stufe der Rohgemme und Attribut',a,20)
# 5 Passivbaum
t=J(sorted(glob.glob(POB+'TreeData/[0-9]*/tree.json'))[-1])['nodes'];K={**L('baum')['ersatz'],**L('baum')['knoten']};a=[];b=[]
for i,n in t.items():
    if i not in K:
        if n.get('name') and n.get('stats') and not n.get('ascendancyName'):b.append((i,n['name'],n.get('ascendancyName')))
        continue
    wort=lambda x:re.sub(r'^-(\d+)% increased',r'\1% reduced',re.sub(r'^[•n](?=[\sS])','',norm(x)).strip()).replace(' of skills','');z=[wort(x) for s in n.get('stats',[]) for x in s.split('\n')];h=[wort(x) for s in K[i].get('s',[]) for x in s.split('\n')]
    if sorted(z)!=sorted(h) or cl(n['name'])!=cl(K[i]['n']):a.append((i,n['name'],K[i]['n'],n.get('stats'),K[i].get('s')))
zeig('Passivbaum: Name und Werte',a);zeig('Passivbaum: Knoten nicht bei uns',b);zeig('Passivbaum: bei uns zu viel',[(i,K[i]['n']) for i in L('baum')['knoten'] if i not in t])
# 6 Einzigartige
ud={k:x['name'] for k,x in UD.items()};E=collections.defaultdict(set)
for k,x in U.items():E[x['name']].add(ud.get(k))
zeig('Einzigartige: deutsche Namen',[(d,e,E[e]) for d,e in T['uniques'].items() if e in E and d not in E[e] and d!=e]);zeig('Einzigartige, die uns fehlen',[(e,E[e]) for e in E if e not in T['uniques'].values()],20)
# 7 Gebiete
O=L('orte');zeig('Gebiete: Namen',[(k,O[k][0],WD[k]['name']) for k in O if k in WD and O[k][0].strip()!=cl(WD[k]['name'])]);zeig('Gebiete, die uns fehlen',[(k,x['name']) for k,x in W.items() if k not in O and k!='NULL' and x['name'] and x['name']!='NULL'],20)
# 8 Runen mit festen Zahlen aus dem Code
js="const V=require('./src/logik/verbessern');console.log(JSON.stringify({...V.RUNEN,eisen:V.EISEN}))";RU=json.loads(subprocess.check_output(['node','-e',js]))
wn=T['waehrung'];nachid={}
for k,x in B.items():
    i=re.sub(r"[^a-z0-9]+",'-',x['name'].lower().replace("'",'')).strip('-');nachid[i]=(k,x)
a=[]
for kk,l in RU.items():
    for i,ab,wert in l:
        k=nachid.get(i)
        if not k or k[0] not in A:a.append((i,'nicht gefunden'));continue
        x=A[k[0]];txt=[z for c in x['categories'].values() for z in c['stat_text']]
        if x.get('required_level',0)!=ab or not any(re.search(rf'(?<!\d){wert}(?!\d)',cl(z)) for z in txt):a.append((i,ab,wert,x.get('required_level'),[cl(z) for z in txt][:4]))
zeig('Runen: Stufe und Wirkung',a)
# 9 Phiolen
js="console.log(JSON.stringify(require('./src/logik/phiolen').L.map(x=>[x.en,x.ab,x.dauer,x.braucht,x.max,x.was])))";a=[]
for n,ab,d,br,mx,was in json.loads(subprocess.check_output(['node','-e',js])):
    x=en[n][0];p=x['properties'];s=(x.get('requirements')or{}).get('level') or x['drop_level']
    if (s,(p['duration']or 0)/10,p['charges_per_use'],p['charges_max'])!=(ab,d,br,mx):a.append((n,(ab,d,br,mx),(s,p['duration'],p['charges_per_use'],p['charges_max']),[cl(M[i]['text']) for i in x['implicits'] if i in M]))
zeig('Phiolen: Stufe, Dauer, Fuellungen',a)
# 10 Essenzen
e={};q=open(POB+'Data/Essence.lua').read()
for n,z in re.findall(r'name = "([^"]+)", type = "[^"]*", tierLevel = \d+, mods = \{([^}]*)\}',q):e[n]=dict(re.findall(r'\["([^"]+)"\] = "([^"]+)"',z))
a=[]
for o in P['ess']:
    if o['n'] not in e:a.append((o['n'],'gibt es nicht'));continue
    for s,i in o['z'].items():
        mid=e[o['n']].get(s);x=M.get(mid)
        if not x or sorted(norm(z) for z in x['text'].split('\n'))!=sorted(norm(z) for z in P['mods'][i]['t']):a.append((o['n'],s,P['mods'][i]['t'],mid,x and cl(x['text'])))
zeig('Essenzen: Wert je Teil',a);zeig('Essenzen, die uns fehlen',[n for n in e if n not in {o['n'] for o in P['ess']}],20)
# 11 Waehrung
zeig('Waehrung: deutsche Namen',[(i,d,sorted(map(str,EN2DE[nachid[i][1]['name']]))) for i,d in wn.items() if i in nachid and d not in EN2DE[nachid[i][1]['name']]],20)
# 12 Filterbasen und Raenge
al={x['name'] for x in B.values()};zeig('Filter: Basen, die es nicht gibt',[x for x in L('filterbasen') if x not in al]);ra=L('raenge');zeig('Filter: Raenge, die es nicht gibt',[x for k in('a','b','c','ja','jb','jc') for x in ra[k] if x not in al]);cb=L('craftbasen');zeig('Craftbasen',[x for k in('a','b','chance') for x in cb[k] if x not in al]+[x for x in cb['nie'] if x not in E])
aff={m['name'] for m in M.values()};zeig('Filter: Namen von Modifikatoren',[x for _,l in ra['mods'] for x in l if x not in aff])
print('\nAbweichungen gesamt',fehler)
