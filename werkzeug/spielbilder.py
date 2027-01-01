# Baut src/daten/spielbilder.json: deutscher Name -> Originalbild. Geladen werden die Bilder erst auf dem PC (siehe src/spielbild.js).
# Nur Symbole, die es dort noch nicht gibt (neue Fertigkeiten), liegen klein in src/daten/gemmenbilder.
# Aufruf: spielbilder.py <klon von repoe-fork/poe2> <klon von PathOfBuilding-PoE2>
import sys,re,json,struct,subprocess,io,os,glob,zstandard,numpy as np
from PIL import Image
RP,POB=sys.argv[1:3];T=json.load(open('src/daten/texte.json'));lade=lambda f:json.load(open(f'{RP}/data/{f}.json'))
git=lambda *a:subprocess.check_output(['git','-C',RP,*a],text=True)
da={z[9:-5].lower():z[9:-5]for z in git('ls-tree','-r','--name-only','HEAD').split('\n')if z.startswith('data/Art/')and z.endswith('.webp')}
pfad=lambda d:da.get(re.sub(r'\.dds$','',d or '')[4:].lower())
b={}
for g in lade('German/skill_gems').values():
    f=pfad(g.get('icon_dds_file'));n=(g.get('base_item')or{}).get('display_name')
    if f and n:b.setdefault(n,f)
for x in lade('German/base_items').values():
    f=pfad((x.get('visual_identity')or{}).get('dds_file'))
    if f and x['name']:b.setdefault(x['name'],f)
en={}
for u in lade('uniques').values():
    f=pfad((u.get('visual_identity')or{}).get('dds_file'))
    if f and not u.get('is_alternate_art'):en.setdefault(u['name'],f)
for d,e in T['uniques'].items():
    if e in en:b[d]=en[e]
# Nur Namen, die das Overlay kennt
b={n:f for n,f in b.items()if n in T['basen']or n in T['gemmen']or n in T['uniques']or n in set(T['waehrung'].values())}
# Ersatz je Art: das haeufigste einfache Bild, falls eine ganz neue Basis noch kein Bild hat
art={}
for n,a in T['art'].items():
    if n in b and n not in T['uniques']:art.setdefault(a,b[n])
# ---- Neue Fertigkeiten aus Path of Building 2
def bc1(b,w,h):
    a=np.frombuffer(b,dtype=np.uint8).reshape(-1,8);c0=a[:,0].astype(int)|a[:,1].astype(int)<<8;c1=a[:,2].astype(int)|a[:,3].astype(int)<<8
    e=lambda c:np.stack([(c>>11&31)*255//31,(c>>5&63)*255//63,(c&31)*255//31],1)
    p,q=e(c0),e(c1);g=(c0>c1)[:,None];P=np.stack([p,q,np.where(g,(2*p+q)//3,(p+q)//2),np.where(g,(p+2*q)//3,0)],1)
    ix=a[:,4:8].astype(np.uint32);ix=ix[:,0]|ix[:,1]<<8|ix[:,2]<<16|ix[:,3]<<24;o=np.zeros((h,w,3),np.uint8)
    for i in range(16):o[i//4::4,i%4::4]=P[np.arange(len(a)),(ix>>(2*i))&3].reshape(-1,w//4,3)
    return o
S=POB+'/src/Data/Skills/';r=zstandard.ZstdDecompressor().stream_reader(open(S+'gem-icons_64_64_BC1.dds.zst','rb')).read();n=struct.unpack('<5I',r[128:148])[3];L=(len(r)-148)//n
t=open(S+'SkillAssets.lua').read();t=t[t.index('gem-icons_64_64'):];IX={a:int(x)-1 for a,x in re.findall(r'\["([^"]+)"\]=(\d+)',t)}
ic={}
for f in glob.glob(S+'*.lua'):
    for m in re.split(r'\nskills\["',open(f).read())[1:]:
        i=re.search(r'\bicon = "([^"]*)"',m)
        if i:ic[m.split('"')[0]]=i[1]
nach={}
for m in re.split(r'\n\t\["',open(POB+'/src/Data/Gems.lua').read())[1:]:
    nm=re.search(r'name = "([^"]*)"',m);g=re.search(r'grantedEffectId = "(\w+)"',m)
    if nm and g and ic.get(g[1])in IX:nach.setdefault(nm[1],ic[g[1]])
O='src/daten/gemmenbilder';os.makedirs(O,exist_ok=True)
for f in glob.glob(O+'/*'):os.remove(f)
fehlt=[]
for d,e in T['gemmen'].items():
    if d in b:continue
    i=nach.get(e)
    if not i:fehlt.append(d);continue
    k=re.sub(r'\W','',os.path.basename(i).split('.')[0]);p=f'{O}/{k}.webp'
    if not os.path.exists(p):Image.fromarray(bc1(r[148+IX[i]*L:148+IX[i]*L+2048],64,64)).save(p,quality=88)
    b[d]='@'+k
json.dump({'stand':git('rev-parse','HEAD').strip(),'art':art,'b':b},open('src/daten/spielbilder.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(b),'Bilder, davon beigelegt',len(os.listdir(O)),'| Gemmen ohne Bild',len(fehlt),fehlt[:30],'| Arten',len(art))
print({k:sum(x in b for x in(v if k!='waehrung'else v.values()))for k,v in T.items()if k in('basen','gemmen','uniques','waehrung')})
for x in('Geladener Schlag','Sandabrieb','Regen aus Stahl','Umwandlungssphäre','Geschärftes Langschwert','Blutige Klinge'):print(x,b.get(x))
