// Originalbilder zu Namen: Basen, Einzigartige, Gemmen, Waehrung. Geladen wird ein Bild erst, wenn es gebraucht wird, danach liegt es auf diesem PC
const fs=require('fs'),path=require('path'),crypto=require('crypto');const D=require('./daten/spielbilder.json'),T=require('./daten/texte.json');
const WEB=s=>`https://raw.githubusercontent.com/repoe-fork/poe2/${s}/data/Art/`,DB='https://cdn.poe2db.tw/image/Art/',BEI=path.join(__dirname,'daten','gemmenbilder');
const PLATZ={helm:'Helmet',koerper:'Body Armour',handschuhe:'Gloves',stiefel:'Boots',guertel:'Belt',ring:'Ring',ring1:'Ring',ring2:'Ring',amulett:'Amulet',juwel:'Jewel',waffe:'Two Hand Sword',nebenhand:'Shield'};
const eigen=(o,k)=>Object.hasOwn(o,k)?o[k]:null;
// Name „A|B|platz:stiefel“: der erste Treffer zaehlt
// Magische Teile heissen „Natürliche Stein-Phiole des Destillateurs“: Dann zaehlt die laengste bekannte Basis, die darin steckt
const BASEN=Object.keys(T.basen).filter(n=>n.length>4&&Object.hasOwn(D.b,n)).sort((a,b)=>b.length-a.length).map(n=>[n.toLowerCase(),n]);
function finde(text){const l=String(text||'').split('|').map(x=>x.trim()).filter(Boolean),teil=l.some(n=>n.startsWith('platz:'));
 // „Schmiedehammer“ ist Waffe und Fertigkeit zugleich: Bei einem Teil zaehlt das Bild der Waffe
 for(const n of l){let f=eigen(D.b,n);if(f&&teil&&f.includes('SkillIcons'))f=D.b[Object.keys(D.b).filter(k=>k.startsWith(n+'#')).at(-1)]||null;if(f)return f}for(const n of l){if(n.length<9||n.startsWith('platz:')||!n.includes(' '))continue;const k=n.toLowerCase(),h=BASEN.find(([b])=>k.includes(b));if(h)return D.b[h[1]]}
 // Ein Bild der richtigen Art nur dort, wo gar kein Name dabeisteht. Fuer ein benanntes Teil waere es schlicht das falsche Bild, dann lieber das gezeichnete Symbol
 if(l.length===1&&teil)return D.art[PLATZ[l[0].slice(6)]]||null;return null}
const nachId=id=>{id=String(id||'').replace(/^~/,'');return finde(eigen(T.waehrung,id)||'')};
module.exports=({ordner,hole=(...a)=>fetch(...a)})=>{const offen=new Map();let pause=0;const url=b=>'data:image/webp;base64,'+b.toString('base64');
 async function lade(f){if(f[0]==='@')try{return url(fs.readFileSync(path.join(BEI,f.slice(1)+'.webp')))}catch{return null}
  const d=path.join(ordner,path.basename(f).replace(/[^\w-]/g,'_').slice(0,60)+'-'+crypto.createHash('sha1').update(f).digest('hex').slice(0,8)+'.webp');try{return url(fs.readFileSync(d))}catch{}
  if(Date.now()<pause)return null;
  for(const s of [WEB(D.stand),WEB('master'),DB])try{const r=await hole(s+encodeURI(f)+'.webp',{signal:AbortSignal.timeout(15000)});if(!r.ok)continue;const b=Buffer.from(await r.arrayBuffer());if(b.length>2e6||b.toString('latin1',0,4)!=='RIFF')continue;fs.mkdirSync(ordner,{recursive:true});fs.writeFileSync(d+'.neu',b);fs.renameSync(d+'.neu',d);return url(b)}catch{pause=Date.now()+20000;return null}
  return null}
 const hol=f=>{if(!f)return Promise.resolve(null);if(!offen.has(f))offen.set(f,lade(f).finally(()=>offen.delete(f)));return offen.get(f)};
 return{name:n=>hol(finde(n)),id:i=>hol(nachId(i))}};
Object.assign(module.exports,{finde,nachId,da:l=>(Array.isArray(l)?l:[]).slice(0,400).filter(n=>typeof n==='string'&&!!eigen(D.b,n))});
