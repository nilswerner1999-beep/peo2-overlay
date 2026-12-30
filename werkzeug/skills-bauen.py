# Baut src/daten/skills.json: Kennwerte der Fertigkeitssymbole (keine Bilder) und was die Fertigkeit fuer Schaden macht.
# Quellen: Path of Building 2 (MIT), deutsche Namen aus Exiled Exchange 2 (MIT). Aufruf: skills-bauen.py <pob> <ee2-items.ndjson>
import sys,re,json,struct,base64,zstandard,numpy as np
from PIL import Image
POB,EE=sys.argv[1:3];S=POB+'/src/Data/Skills/'
def bc1(b,w,h):
    a=np.frombuffer(b,dtype=np.uint8).reshape(-1,8);c0=a[:,0].astype(int)|a[:,1].astype(int)<<8;c1=a[:,2].astype(int)|a[:,3].astype(int)<<8
    e=lambda c:np.stack([(c>>11&31)*255//31,(c>>5&63)*255//63,(c&31)*255//31],1)
    p,q=e(c0),e(c1);g=(c0>c1)[:,None];P=np.stack([p,q,np.where(g,(2*p+q)//3,(p+q)//2),np.where(g,(p+2*q)//3,0)],1)
    ix=a[:,4:8].astype(np.uint32);ix=ix[:,0]|ix[:,1]<<8|ix[:,2]<<16|ix[:,3]<<24;o=np.zeros((h,w,3),np.uint8)
    for i in range(16):o[i//4::4,i%4::4]=P[np.arange(len(a)),(ix>>(2*i))&3].reshape(-1,w//4,3)
    return o
r=zstandard.ZstdDecompressor().stream_reader(open(S+'gem-icons_64_64_BC1.dds.zst','rb')).read();n=struct.unpack('<5I',r[128:148])[3];L=(len(r)-148)//n
t=open(S+'SkillAssets.lua').read();t=t[t.index('gem-icons_64_64'):];IX={a:int(b)-1 for a,b in re.findall(r'\["([^"]+)"\]=(\d+)',t)}
def kenn(i): # nur die Mitte des Symbols (Zierrahmen stoeren so nicht), 12x12 Farbmittel
    im=Image.fromarray(bc1(r[148+i*L:148+i*L+2048],64,64));return im.crop((16,16,48,48)).resize((12,12),Image.BOX).tobytes()
DE={}
for z in open(EE):
    j=json.loads(z)
    if j['namespace']=='GEM':DE.setdefault(j['refName'],j['name'])
gems=set(re.findall(r'grantedEffectId = "(\w+)"',open(POB+'/src/Data/Gems.lua').read()));aus={}
for f in('act_str','act_dex','act_int','other'):
    for m in re.split(r'\nskills\["',open(S+f+'.lua').read())[1:]:
        id=m.split('"')[0];ic=re.search(r'icon = "([^"]*)"',m);nm=re.search(r'name = "([^"]*)',m)
        if not ic or ic[1] not in IX or not nm:continue
        std=bool(re.match(r'Melee\w*Player$|\w*Default\w*Player$',id))
        if id not in gems and not std:continue
        ty=set(re.findall(r'SkillType\.(\w+)',m[:m.index('castTime')if'castTime'in m else 4000]));d=(re.search(r'description = "([^"]*)',m)or['',''])[1];wt=re.search(r'weaponTypes = \{(.*?)\n\t\}',m,re.S)
        el={}
        for k,e in(('fire','feuer'),('cold','kaelte'),('lightning','blitz')):
            c=[int(x)for x in re.findall(r'"active_skill_base_physical_damage_%_to_convert_to_'+k+r'", *(\d+)',m)]
            if c:el[e]=max(c)/100
            elif k.capitalize()in ty:el[e]=1 if 'Spell'in ty else .5
        if sum(el.values())>1:
            s=sum(el.values());el={k:round(v/s,2)for k,v in el.items()}
        dmg=bool(ty&{'Hit','DamageOverTime'}or('Damage'in ty))
        x={'id':id,'n':'Standardangriff'if std else DE.get(nm[1],nm[1]),'el':el}
        if std:x['std']=1
        if not dmg:x['hilf']=1
        if 'Spell'in ty:x['zauber']=1
        if 'Minion'in ty or 'CreatesMinion'in ty:x['diener']=1
        if 'Area'in ty:x['fl']=1
        if 'Melee'in ty:x['nah']=1
        if 'Warcry'in ty:x['schrei']=1
        if 'Slam'in ty:x['wucht']=1
        if re.search(r'Bleeding|Blood Loss',d):x['blut']=1
        if re.search(r'Poison',d):x['gift']=1
        for a,b in(('SummonsTotem','totem'),('Projectile','projektil'),('AppliesCurse','fluch'),('Shapeshift','gestalt')):
            if a in ty:x[b]=1
        if 'Buried Blade'in d:x['klingen']=1
        if 'Ready Stance'in d:x['bereit']=1
        if wt:x['w']=re.findall(r'\["([^"]+)"\]',wt[1])
        aus.setdefault(ic[1],[]).append(x)
l=[]
for ic,v in aus.items():
    v.sort(key=lambda x:(x.get('std',0),x['id'] not in gems));x=v[0]
    x['b']=base64.b64encode(kenn(IX[ic])).decode();l.append(x)
    if len(v)>1:x['auch']=[y['n']for y in v[1:]if y['n']!=x['n']]or None
    if not x.get('auch'):x.pop('auch',None)
json.dump(l,open('src/daten/skills.json','w'),ensure_ascii=False,separators=(',',':'));print(len(l),'Symbole, ohne deutschen Namen:',sum(1 for x in l if x['n']not in DE.values() and not x.get('std')))
