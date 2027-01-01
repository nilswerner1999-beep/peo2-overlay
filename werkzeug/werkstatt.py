# Baut src/daten/werkstatt.json: Verderben-Verzauberungen, Blutspuren, Werte fuer Flaeschchen, Phiolen und Juwelen (deutsch, aus RePoE)
# Aufruf: python3 werkzeug/werkstatt.py <Ordner mit German_mods.json>
import json,re,sys
g=json.load(open(sys.argv[1]+'/German_mods.json'));cl=lambda s:re.sub(r'\s+',' ',re.sub(r'\[(?:[^\]|]*\|)?([^\]]*)\]',r'\1',s or '')).replace('\n',' ').strip()
ord_=lambda t:re.sub(r'\((\d+)-(\d+)\)',lambda m:f'({min(int(m[1]),int(m[2]))}-{max(int(m[1]),int(m[2]))})',t)
plus=lambda m:[w['tag'] for w in m['spawn_weights'] if w['weight']]
o={'korrupt':[],'blut':[],'flasche':[],'juwel':[]}
for k,m in g.items():
    t=ord_(cl(m.get('text')))
    if not t or '&lt;' in t or '<' in t:continue
    if m['domain']=='item' and m['generation_type']=='corrupted' and plus(m):o['korrupt'].append([t,plus(m)])
    if k.startswith('Conquerors') and m['domain']=='conquerors' and plus(m):o['blut'].append([t,plus(m)])
    if m['generation_type'] in('prefix','suffix') and plus(m):
        z=[m['generation_type'][0].upper(),t,m['required_level'],(m['groups'] or [k])[0],[[w['tag'],1 if w['weight'] else 0] for w in m['spawn_weights']]]
        if m['domain']=='flask':o['flasche'].append(z)
        if m['domain']=='misc' and any(x.endswith('jewel') for x in plus(m)) and not k.startswith('Abyss'):o['juwel'].append(z)
# Entweihte Werte mit ihrem Abgrund-Herrscher
HERR={'amanamu_mod':'A','kurgal_mod':'K','ulaman_mod':'U'};o['entweiht']=[[m['generation_type'][0].upper(),ord_(cl(m['text'])),h,[[w['tag'],1 if w['weight'] else 0] for w in m['spawn_weights']]] for m in g.values() if m['domain']=='desecrated' and m['generation_type'] in('prefix','suffix') and plus(m) and cl(m['text']) for h in [next((HERR[t] for t in m['implicit_tags'] if t in HERR),None)] if h]
# Alle Modifikatoren im Wortlaut des Spiels
en=json.load(open(sys.argv[1]+'/mods.json'));norm=lambda x:re.sub(r'\s+',' ',re.sub(r'\[(?:[^\]|]*\|)?([^\]]*)\]',r'\1',x or '')).strip();d={}
for k,m in en.items():
    a=(m.get('text') or '').split('\n');b=((g.get(k) or {}).get('text') or '').split('\n')
    if len(a)==len(b):
        for x,y in zip(a,b):
            if norm(y):d.setdefault(norm(x),norm(y))
o['de']={t:d[norm(t)] for m in json.load(open('src/daten/moeglich.json'))['mods'] for t in m['t'] if norm(t) in d}
json.dump(o,open('src/daten/werkstatt.json','w'),ensure_ascii=False,separators=(',',':'));print({k:len(v) for k,v in o.items()},{x for z in o['flasche'] for x,_ in z[4]},{x for z in o['juwel'] for x,_ in z[4]})
