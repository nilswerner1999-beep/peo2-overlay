# Baut src/daten/skilltags.json: Merkmale der Fertigkeiten, auf die sich Werte wie „Schaden mit Pflanzen-Fertigkeiten“ beziehen.
# Aufruf: python3 werkzeug/skilltags-bauen.py <skill_gems.json> <skills.json>   (repoe-fork/poe2, data/)
import json,sys,re,collections
J=lambda p:json.load(open(p,encoding='utf8'));G,S=J(sys.argv[1]),J(sys.argv[2]);T=collections.defaultdict(set);WILL={'plant','fragment','hazard','grenade','trap','shapeshift','totem','warcry','slam'}
for g in G.values():
    for s in g.get('grants_skills') or []:T[s]|=WILL&set(g.get('tags') or [])
o={}
for x in J('src/daten/skills.json'):
    i=x['id'];t=json.dumps(S.get(i) or {});b=re.search(r'"description": "((?:[^"\\]|\\.)*)"',t);d=b[1] if b else '';a=set(T[i])
    for k,r in (('corpse',r'Corpse'),('sand',r'Sand Disk'),('ambush',r'Ambush'),('fragment',r'Fragment')):
        if re.search(r,d+x['n']):a.add(k)
    if a:o[i]=sorted(a)
json.dump(o,open('src/daten/skilltags.json','w',encoding='utf8'),separators=(',',':'));print(len(o),collections.Counter(k for v in o.values() for k in v))
