# Streicht aus src/daten/craftbasen.json alles, was die Sphaere der Moeglichkeiten nicht machen kann.
# Quelle: Herkunft je Unique aus dem PoE2-Wiki, gepflegt in guybnd/woke-poe-trade (MIT), renderer/public/data/poe2/uniques.json
# Aufruf: chance-pruefen.py <uniques.json>
import json,sys
W=json.load(open(sys.argv[1]))['uniques'];p='src/daten/craftbasen.json';L=json.load(open(p))
nie={n for n,w in W.items() if w.get('restricted') or w.get('noDrop') or w.get('removed')}|set(L['nie'])
frei={w['base'] for n,w in W.items() if n not in nie and w.get('base')}
weg=[b for b in L['chance'] if b not in frei];L['chance']=[b for b in L['chance'] if b in frei];L['nie']=sorted(nie)
json.dump(L,open(p,'w'),ensure_ascii=False,separators=(',',':'));print('Gestrichen:',weg,'| gesperrte Uniques:',len(nie),'| Basen:',len(L['chance']))
