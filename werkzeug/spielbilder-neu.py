# Traegt Bilder nach, die es im Spiel gibt, aber noch nicht in repoe-fork/poe2. Das Overlay laedt sie dann von poe2db.tw.
# Aufruf: python3 werkzeug/spielbilder-neu.py <German/base_items.json> <German/uniques.json>   (nach spielbilder.py)
import json,re,sys
J=lambda p:json.load(open(p,encoding='utf8'));p='src/daten/spielbilder.json';S,T=J(p),J('src/daten/texte.json')
cl=lambda n:re.sub(r'\[(?:[^\]|]*\|)?([^\]]*)\]',r'\1',n or '').strip();will=set(T['basen'])|set(T['waehrung'].values());n=0
def nimm(v,alle):
    global n
    f=(v.get('visual_identity') or {}).get('dds_file');k=cl(v.get('name'))
    if f and k and k not in S['b'] and (alle or k in will):S['b'][k]=f.replace('Art/','',1)[:-4];n+=1
for v in J(sys.argv[1]).values():nimm(v,False)
u=J(sys.argv[2])
for v in (u.values() if isinstance(u,dict) else u):nimm(v,True)
roh=open(p,encoding='utf8').read();open(p,'w',encoding='utf8').write(json.dumps(S,ensure_ascii=False,separators=(',',':'))+('\n' if roh.endswith('\n') else ''));print(n,'nachgetragen')
