# Baut src/daten/atlasbaum.json aus den Spieldaten. Aufruf: python3 werkzeug/atlasbaum-bauen.py <Atlas.json englisch> <Atlas.json deutsch>   (repoe-fork/poe2, data/passive_skill_trees/ und data/German/passive_skill_trees/)
import json,math,re,sys
J=lambda p:json.load(open(p,encoding='utf8'));E,D=J(sys.argv[1]),J(sys.argv[2]);P,G=E['passives'],D['passives']
cl=lambda s:re.sub(r'\[(?:[^\]|]*\|)?([^\]]*)\]',r'\1',s or '').strip()
wort=lambda s:sorted(set(re.findall(r'\[([A-Za-z]+)',s)))
def marke(v):return [wort(t) for t in v['stat_text'] if t.strip()]
def text(v):return [re.sub(r'\s*\n\s*',' ',cl(t)) if not re.search(r'\n\s*[-\d]',t) else cl(t) for t in v['stat_text'] if t.strip()]
W={}
for g in E['groups']:
    for q in g['passives']:
        r=q['radius'];a=2*math.pi*q['position_clockwise']/E['skills_per_orbit'][r];W[str(q['hash'])]=(round(g['x']+E['orbit_radii'][r]*math.sin(a)),round(g['y']-E['orbit_radii'][r]*math.cos(a)),q['connections'])
b={};en={}
for h,(x,y,con) in W.items():
    v,g=P[h],G[h];s=(v.get('atlas_subtree') or {}).get('id','Kern');t='S' if v['is_atlas_root'] else 'W' if v['is_multiple_choice'] else 'K' if v['is_keystone'] else 'N' if v['is_notable'] else 'k'
    o={'x':x,'y':y,'t':t,'n':cl(g['name']),'z':text(g),'i':v['icon'].split('/')[-1][:-4],'w':marke(v),'c':[]}
    for a,e in [(o['n'],cl(v['name'])),*zip(o['z'],text(v))]:
        if a and e:en[a]=e
    if v.get('variants'):
        o['o']=[]
        for k in v['variants']:
            k=str(k)
            if k not in P:continue
            o['o'].append({'id':k,'n':cl(G[k]['name']),'z':text(G[k]),'w':marke(P[k])})
            for a,e in [(cl(G[k]['name']),cl(P[k]['name'])),*zip(text(G[k]),text(P[k]))]:
                if a and e:en[a]=e
    b.setdefault(s,{})[h]=o
for h,(x,y,con) in W.items():
    for s in b.values():
        for c in con:
            c=str(c if isinstance(c,int) else c.get('hash',c.get('id')))
            if h in s and c in s:
                if c not in s[h]['c']:s[h]['c'].append(c)
                if h not in s[c]['c']:s[c]['c'].append(h)
json.dump(b,open('src/daten/atlasbaum.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
p='src/daten/englisch-spiel.json';d=J(p);neu=0
for a,e in en.items():
    if a not in d['baum']:d['baum'][a]=e;neu+=1
roh=open(p,encoding='utf8').read();ein=roh.startswith('{\n')
open(p,'w',encoding='utf8').write(json.dumps(d,ensure_ascii=False,indent=0 if ein else None,separators=None if ein else (',',':'))+('\n' if roh.endswith('\n') else ''))
print({k:len(v) for k,v in b.items()},neu)
# Zusammengezaehlte Zeilen („30% erhoehte ...“) brauchen die Uebersetzung mit Platzhalter
import collections
Z=re.compile(r'\d+(?:[.,]\d+)?');mal=collections.Counter(Z.sub('{}',t) for x in b.values() for k in x.values() for q in [k,*k.get('o',[])] for t in q['z'] if len(Z.findall(t))==1)
p='src/daten/englisch-texte.json';d=J(p);neu=0
for a,e in en.items():
    k=Z.sub('{}',a)
    if mal[k]>1 and len(Z.findall(a))==1 and Z.findall(a)==Z.findall(e) and k not in d:d[k]=Z.sub('{}',e);neu+=1
open(p,'w',encoding='utf8').write(json.dumps(d,ensure_ascii=False,indent=0)+'\n');print(neu,'mit Platzhalter')
