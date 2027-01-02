# Baut src/daten/juwelen.json: alle Werte, die auf Rubin, Smaragd und Saphir fallen koennen.
# Aufruf: python3 werkzeug/juwelen-bauen.py <mods.json> <German/mods.json>   (repoe-fork/poe2)
import json,re,sys
J=lambda p:json.load(open(p,encoding='utf8'));E,D,T=J(sys.argv[1]),J(sys.argv[2]),J('src/daten/texte.json');cl=lambda s:re.sub(r'\[(?:[^\]|]*\|)?([^\]]*)\]',r'\1',s or '').strip();o=[];ohne=[];en={}
for k,v in E.items():
    w={x['tag']:x['weight'] for x in v.get('spawn_weights',[])};f=''.join(a for a,t in(('R','strjewel'),('S','dexjewel'),('B','intjewel')) if w.get(t,0)>0)
    if not f or v['generation_type'] not in('prefix','suffix') or len(f)==3 and '\n' in v['text']:continue
    d,e=cl(D[k]['text']),cl(v['text'])
    if '\n' in e or not e:continue
    n=re.sub(r'\((-?[\d.]+)-(-?[\d.]+)\)','#',d);n=re.sub(r'\d+(?:\.\d+)?','#',n).replace('+#','#').lower();i={'#% erhöhte rüstung':'explicit.stat_2866361420','#% erhöhter ausweichwert':'explicit.stat_2106365538','#% erhöhte angriffsgeschwindigkeit':'explicit.stat_681332047'}.get(n) or T['ids'].get(n)# Auf Ausruestung heisst der Wert gleich, gilt dort aber nur fuer das Teil
    if not i:ohne.append(n)
    o.append({'f':f,'s':v['generation_type'][0].upper(),'g':(v.get('groups') or [k])[0],'t':d,'e':e,**({'i':i} if i else {})})
    en[d]=e
json.dump(o,open('src/daten/juwelen.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'));print(len(o),'ohne Suche',len(ohne),ohne[:30])
