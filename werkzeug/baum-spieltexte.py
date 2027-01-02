# Traegt fuer Baumzeilen ohne deutschen Text die amtliche Uebersetzung aus den Spieldateien ein.
# Aufruf: python3 werkzeug/baum-spieltexte.py <Klon repoe-fork/poe2>
import json,re,sys,collections
J=lambda p:json.load(open(p,encoding='utf8'));E,D=J(sys.argv[1]+'/data/stats_by_file.json'),J(sys.argv[1]+'/data/German/stats_by_file.json');P='src/daten/baum.json';K=J(P)
cl=lambda s:re.sub(r'[ \t]+',' ',re.sub(r'\[(?:[^\]|]*\|)?([^\]]*)\]',r'\1',s)).strip()
sig=lambda v:(tuple(v['files']),tuple(sorted(str(t.get('stat')) for t in v['tokens'] if t['type']!='literal')),tuple(map(str,v['implied_stats'] or [])))
ge,gd=collections.defaultdict(list),collections.defaultdict(list)
for k,v in E.items():ge[sig(v)].append(k)
for k,v in D.items():gd[sig(v)].append(k)
ZAHL=r'[+-]?\d+(?:\.\d+)?';plat=lambda s:re.sub(r'[+-]?\{(\d?)[^}]*\}',lambda m:'{%s}'%(m[1] or 0),s);form=lambda s:re.sub(ZAHL,'#',re.sub(r'\{\d\}','#',s)).lower().lstrip('•- ').strip()
fest=lambda s:sorted(x.lstrip('+') for x in re.findall(ZAHL,re.sub(r'\{\d\}','',s)))
idx={}
for s,l in ge.items():
    r=gd.get(s)
    if not r or len(r)!=len(l):continue
    # Gleiche Kennung, gleiche Anzahl: Beide Sprachen stehen in derselben Reihenfolge. Feste Zahlen muessen uebereinstimmen, sonst gilt die ganze Gruppe nicht
    if any(fest(plat(cl(a)))!=fest(plat(cl(b))) or a.count('\n')!=b.count('\n') for a,b in zip(l,r)) and len(l)>1:
        paare=[(a,b) for a,b in zip(l,r) if len(l)<3 or fest(plat(cl(a)))==fest(plat(cl(b)))] if sum(fest(plat(cl(a)))==fest(plat(cl(b))) for a,b in zip(l,r))>len(l)*.9 else []
    else:paare=list(zip(l,r))
    for a,b in paare:
        x,y=plat(cl(a)).split('\n'),plat(cl(b)).split('\n')
        if len(x)==len(y):
            for p,q in zip(x,y):
                if 'DNT' not in p and p!=q:idx.setdefault(form(p),[]).append((p,q))
def deutsch(z):
    for p,q in idx.get(form(z),[]):
        # Vorlage mit Platzhaltern auf die Zeile legen und die Zahlen uebernehmen
        t=p.lstrip('•- ').strip();zz=z.lstrip('•- ').strip();rx='^'+re.sub(r'\\\{(\d)\\\}',lambda m:f'(?P<n{m[1]}>{ZAHL})',re.escape(t),count=0)+'$'
        try:m=re.match(rx,zz,re.I)
        except re.error:continue
        if not m:continue
        o=q.lstrip('•- ').strip()
        for k,v in m.groupdict().items():o=o.replace('{%s}'%k[1:],v)
        if '{' in o:continue
        return ('• ' if z.startswith('•') else '')+o
    return None
neu=0;rest=set();bsp=[]
for g in('knoten','ersatz'):
    for x in K[g].values():
        for i,(s,d) in enumerate(zip(x.get('s',[]),x.get('d',[]))):
            if s==d and re.search('[a-z]{3}',s):
                u=deutsch(s)
                if u:x['d'][i]=u;neu+=1;bsp.append((s,u))
                else:rest.add(s)
json.dump(K,open(P,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print('uebersetzt',neu,'bleibt englisch',len(rest));import random;random.seed(4)
for a,b in random.sample(bsp,min(22,len(bsp))):print('  ',a,'=>',b)
print([r[:90] for r in sorted(rest)[:10]])
