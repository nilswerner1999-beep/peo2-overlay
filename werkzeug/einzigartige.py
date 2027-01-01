# Gleicht die deutschen Namen der Einzigartigen mit dem Datensatz ab: fehlende Namen, geaenderte Schreibweisen und deutsche Doppelnamen
# Aufruf: einzigartige.py <uniques.json englisch> <uniques.json deutsch>   (repoe-fork/poe2, data/ und data/German/)
import sys,json,collections
en,de=[json.load(open(f)) for f in sys.argv[1:3]];T=json.load(open('src/daten/texte.json'));B=json.load(open('src/daten/spielbilder.json'))
g=collections.defaultdict(dict)
for k,v in de.items():
    if k in en and not v['is_alternate_art']:g[v['name']][en[k]['name']]=v
doppel={}
for n,x in g.items():
    if n.startswith('Der Straßenkrieger'):continue
    for e,v in x.items():
        f=v['visual_identity']['dds_file'][4:-4]
        if len(x)>1:doppel.setdefault(n,{})[v['item_class']]=e;B['b'][f'{n}#{v["item_class"]}']=f
        else:T['uniques'][n]=e;B['b'].setdefault(n,f)
T['doppel']=doppel
json.dump(T,open('src/daten/texte.json','w'),ensure_ascii=False,separators=(',',':'));json.dump(B,open('src/daten/spielbilder.json','w'),ensure_ascii=False,separators=(',',':'));print(doppel)
