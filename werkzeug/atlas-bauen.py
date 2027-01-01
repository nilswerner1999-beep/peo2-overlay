# Alle Symbole, die in der Truhe liegen koennen, auf einem Blatt: Spieldaten-Klon (repoe-fork/poe2) -> src/daten/atlas.png und atlas.json
# Der Server der Handelsseite liefert sie nur mit 64 Punkten und bei Runen mit falscher Transparenz
# Aufruf: python3 werkzeug/atlas-bauen.py <Klon>
import json,re,sys,os,subprocess,base64
from PIL import Image
K=sys.argv[1];R=os.path.join(os.path.dirname(__file__),'..','src','daten');W=json.load(open(R+'/texte.json'))['waehrung'];S=json.load(open(R+'/symbolbilder.json'))
slug=lambda n:re.sub(r'[^a-z0-9]+','-',n.lower().replace("'",'').replace('\u2019','')).strip('-')
kurz={'transmute':'orb-of-transmutation','regal':'regal-orb'}
B={}
for v in json.load(open(K+'/data/base_items.json')).values():
    f=(v.get('visual_identity')or{}).get('dds_file')
    if f:B.setdefault(slug(v['name']),f[:-4])
will={}
for i,u in S.items():
    f=json.loads(base64.b64decode(u.split('/')[0]+'=='))[2]['f'];will[i.lstrip('~')]='Art/'+f
for i in W:
    if i in S or '~'+i in S or i.startswith('uncut'):continue
    f=B.get(kurz.get(i,i))
    if f:will[i]=f
    else:print('ohne Bild',i)
T={'breach':'Riss','delirium':'Delirium','expedition':'Expedition','ritual':'Ritual','abyss':'Abgrund','boss':'Aufseher','generic':'Bestrahlte','incursion':'Tempel'}
for v in json.load(open(K+'/data/base_items.json')).values():
    f=(v.get('visual_identity')or{}).get('dds_file')or''
    if re.search(r'PrecursorTablet|UltimatumTrialItem|/Sanctum/BalbalaCoin1|/Sanctum/SanctumKey|/BreachFruit\d',f) and not v['name'].startswith('Test of'):will['@'+slug(v['name'])]=f[:-4];
p={i:'data/'+f+'.png' for i,f in will.items()}
gibt=set(subprocess.run(['git','-C',K,'ls-tree','-r','--name-only','HEAD'],capture_output=True,text=True).stdout.split('\n')) # ein fehlendes Bild laesst sonst alle ausfallen
subprocess.run(['git','-C',K,'checkout','-q','HEAD','--',*sorted(set(p.values())&gibt)],check=True)
N=70;ids=[];bl=[]
for i,f in sorted(p.items()):
    q=K+'/'+f
    if not os.path.exists(q):print('fehlt',i);continue
    im=Image.open(q).convert('RGBa')
    if im.size[0]!=im.size[1]:continue
    ids.append(i);bl.append(im.resize((N,N),Image.LANCZOS).convert('RGBA'))
B2=Image.new('RGBA',(25*N,-(-len(ids)//25)*N))
for n,im in enumerate(bl):B2.paste(im,(n%25*N,n//25*N))
B2.save(R+'/atlas.png',optimize=True);json.dump(ids,open(R+'/atlas.json','w'));print(len(ids),[i for i in ids if i[0]=='@'])
