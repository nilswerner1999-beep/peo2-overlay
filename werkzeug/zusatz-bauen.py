# Symbole, die nicht in der Liste der Handelsseite stehen: Spieldaten-Klon (repoe-fork/poe2) -> src/daten/zusatz/*.png
# Aufruf: python3 werkzeug/zusatz-bauen.py <Klon>
import json,re,sys,os,subprocess
from PIL import Image
K=sys.argv[1];R=os.path.join(os.path.dirname(__file__),'..','src','daten');W=json.load(open(R+'/texte.json'))['waehrung'];S=json.load(open(R+'/symbolbilder.json'))
slug=lambda n:re.sub(r'[^a-z0-9]+','-',n.lower().replace("'",'').replace('\u2019','')).strip('-')
kurz={'transmute':'orb-of-transmutation','regal':'regal-orb'}
B={}
for v in json.load(open(K+'/data/base_items.json')).values():
    f=(v.get('visual_identity')or{}).get('dds_file')
    if f:B.setdefault(slug(v['name']),f[:-4])
will={}
for i in W:
    if i in S or '~'+i in S or i.startswith('uncut'):continue
    f=B.get(kurz.get(i,i))
    if f:will[i]=f
    else:print('ohne Bild',i)
T={'breach':'Riss','delirium':'Delirium','expedition':'Expedition','ritual':'Ritual','abyss':'Abgrund','boss':'Aufseher','generic':'Bestrahlte','incursion':'Tempel'}
for v in json.load(open(K+'/data/base_items.json')).values():
    f=(v.get('visual_identity')or{}).get('dds_file')or''
    if re.search(r'PrecursorTablet|UltimatumTrialItem|/Sanctum/BalbalaCoin1|/Sanctum/SanctumKey',f) and not v['name'].startswith('Test of'):will['@'+slug(v['name'])]=f[:-4];
p={i:'data/'+f+'.png' for i,f in will.items()}
subprocess.run(['git','-C',K,'checkout','-q','HEAD','--',*sorted(set(p.values()))],check=False,stderr=subprocess.DEVNULL)
os.makedirs(R+'/zusatz',exist_ok=True);namen={}
import glob
DE={v['id']:v['name'] for v in []}
for i,f in p.items():
    q=K+'/'+f
    if not os.path.exists(q):print('fehlt',i,f);continue
    im=Image.open(q).convert('RGBA')
    if im.size[0]!=im.size[1]:continue
    im.resize((78,78),Image.LANCZOS).save(f'{R}/zusatz/{i}.png',optimize=True)
print(len(os.listdir(R+'/zusatz')),sorted(x for x in os.listdir(R+'/zusatz') if x[0]=='@'))
