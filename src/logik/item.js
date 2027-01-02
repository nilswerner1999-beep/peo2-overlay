// Liest den deutschen Itemtext (Strg+Alt+C) und macht daraus Werte.
const T=require('../daten/texte.json');const {W}=require('./werte');
const refZuKey={};for(const [k,v] of Object.entries(W))for(const r of v[2])refZuKey[r.toLowerCase()]=k;
// deutsche Texte, die in den Quelldaten nur mit Karten-Zusatz stehen
const DIREKT={'#% erhöhte seltenheit gefundener gegenstände':'seltenheit','#% erhöhter elementarschaden mit angriffsfertigkeiten':'eleAngriff','gewährt # leben pro getroffenem gegner':'lebenTreffer'};
const zahl=s=>parseFloat(s.replace(/[.,](?=\d{3}(\D|$))/g,'').replace(',','.'));
const ZAHL=/([+-]?\d+(?:[.,]\d+)?)(?:\((-?\d+(?:[.,]\d+)?)-(-?\d+(?:[.,]\d+)?)\))?/g;

function modZeile(roh){
 const text=roh.replace(/\s+—\s+Nicht skalierbarer Wert.*/,'').replace(/\s*\((rune|implicit|crafted|enchant|fractured|desecrated|augmented)\)\s*$/i,'').trim();
 const werte=[];const klar=text.replace(ZAHL,(m,a,b,c)=>{werte.push({w:zahl(a),min:b?zahl(b):null,max:c?zahl(c):null});return a});
 const norm=text.replace(ZAHL,'#').replace(/\s+/g,' ').toLowerCase();
 let t=T.mods[norm],rest=werte;
 if(!t){ // manche Texte enthalten feste Zahlen: einzelne Platzhalter zurueckversuchen
  for(let i=0;i<werte.length&&!t;i++){let j=-1;const v=norm.replace(/#/g,()=>++j===i?String(Math.abs(werte[i].w)):'#');if(T.mods[v]){t=T.mods[v];rest=werte.filter((_,x)=>x!==i)}}
 }
 const ref=t?t[0]:null,vz=t?t[1]:1;
 let key=DIREKT[norm]||(ref?refZuKey[ref.toLowerCase()]:null);
 const wert=rest.length?vz*rest.reduce((s,x)=>s+x.w,0)/rest.length:(t&&t[2])||0;
 const m=rest.find(x=>x.max!==null);let roll=null;
 if(m&&m.max!==m.min)roll=Math.max(0,Math.min(1,(m.w-m.min)/(m.max-m.min)));
 return{text:klar,norm,ref,key,wert,roll};
}
const {ZAUBER}=require('./werte');
const ART={Helmet:'helm','Body Armour':'koerper',Gloves:'handschuhe',Boots:'stiefel',Belt:'guertel',Amulet:'amulett',Ring:'ring',Shield:'nebenhand',CrestShield:'nebenhand',Targe:'nebenhand',Buckler:'nebenhand',Focus:'nebenhand',Quiver:'nebenhand'};
const ZWEI=new Set(['Two Hand Sword','Two Hand Axe','Two Hand Mace','Warstaff','Bow','Crossbow','Staff','Talisman']);const WAFFEN=new Set([...ZWEI,'One Hand Sword','One Hand Axe','One Hand Mace','Spear','Flail','Dagger','Claw','Wand','Sceptre','TrapTool']);
const namenLang=Object.keys(T.basen).sort((a,b)=>b.length-a.length);
// Magische Items tragen Zusaetze im Namen: laengste bekannte Basis suchen
function basisSuche(it){for(const n of [it.basis,it.basis.replace(/ \(hochwertig\)$/,''),it.basis.replace(/^Außergewöhnliche[rs]? /,'')])if(T.basen[n])return n;const l=it.basis.toLowerCase();return namenLang.find(n=>n.length>4&&l.includes(n.toLowerCase()))||null}
// Sieben deutsche Namen stehen fuer mehrere Basen (drei verschiedene „Verzierte Langschwerter“). Klasse, Attribute und Stufe sagen, welche es ist
function welche(it){const l=Object.hasOwn(T.basenDoppel||{},it.basisRein||'')?T.basenDoppel[it.basisRein]:null;if(!l)return null;const k=it.klasse||'',e=it.erfordert;let m=l.filter(x=>/One Hand/.test(x[2])?/Einhand/i.test(k):/Two Hand/.test(x[2])?!/Einhand/i.test(k):true);if(!m.length)m=l;
 return m.find(x=>x[3]===e.staerke&&x[4]===e.geschick&&x[5]===e.intelligenz)||m.filter(x=>x[0]<=e.stufe).at(-1)||m[0]}
const KL=[[/^helme?$/i,'helm'],[/^körperrüst/i,'koerper'],[/^handschuhe/i,'handschuhe'],[/^stiefel/i,'stiefel'],[/^gürtel/i,'guertel'],[/^amulett/i,'amulett'],[/^ringe?$/i,'ring'],[/^(schilde?|buckler|fokus|foki|köcher|tartsche)/i,'nebenhand']];

function lies(text){
 if(/^\s*Item Class: /.test(text||'')){const e=text,it=lies(require('./englisch').nachDeutsch(text));if(it)it.englisch=e;return it}
 if(!/^\s*Gegenstandsklasse: /.test(text))return null;
 const teile=text.replace(/\r/g,'').trim().split(/\n-{4,}\n/).map(t=>t.split('\n').map(z=>z.trim()).filter(Boolean));
 const kopf=teile[0];const feld=(p)=>{for(const t of teile)for(const z of t)if(z.startsWith(p))return z.slice(p.length).trim();return null};
 const it={klasse:kopf[0].slice(19).trim(),seltenheit:(feld('Seltenheit: ')||''),roh:text,mods:[],werte:{},runenWerte:{},runen:[]};
 const namen=kopf.slice(1).filter(z=>!z.startsWith('Seltenheit: ')&&!z.startsWith('Du kannst diesen'));
 it.name=namen[0]||'';it.basis=namen[1]||namen[0]||'';
 it.ilvl=parseInt(feld('Gegenstandsstufe: '))||0;
 it.verderbt=teile.some(t=>t.includes('Verderbt'));it.gespiegelt=teile.some(t=>t.includes('Gespiegelt'));
 it.unidentifiziert=teile.some(t=>t.some(z=>/^(Nicht identifiziert|Unidentifiziert)(\s*\(.*\))?$/i.test(z)));
 it.fassungen=((feld('Fassungen: ')||'').match(/S/g)||[]).length;
 const n=p=>{const f=feld(p);return f?zahl(f.replace(/\.(?=\d{3}\b)/g,'')):0};
 it.kopf={ruestung:n('Rüstung: '),ausweichen:n('Ausweichwert: '),schild:n('Energieschild: ')};
 const aps=n('Angriffe pro Sekunde: ');it.waffe=aps>0;
 if(it.waffe){let s=0;const art={};for(const t of teile)for(const z of t){const m=z.match(/^(Physischer Schaden|Elementarschaden|Feuerschaden|Kälteschaden|Blitzschaden|Chaosschaden): (.*)/);if(m){let a=0;for(const p of m[2].replace(/[.,](?=\d{3}\b)/g,'').matchAll(/(\d+)-(\d+)/g))a+=(+p[1]+ +p[2])/2;art[m[1]]=a*aps;s+=a*aps}}it.kopf.dps=s;it.dpsArt=art;it.aps=aps}
 const erf=feld('Erfordert: ')||'';const e=r=>{const m=erf.match(r);return m?+m[1]:0};
 it.erfordert={stufe:e(/Stufe (\d+)/),staerke:e(/(\d+) (?:\(\w+\) )?(?:Str|Stärke)/),geschick:e(/(\d+) (?:\(\w+\) )?(?:Ges|Geschick)/),intelligenz:e(/(\d+) (?:\(\w+\) )?(?:Int)/)};
 it.basisRein=basisSuche(it);it.art=(it.basisRein&&T.art[it.basisRein])||(/^(?:Wegsteine?|Waystones?)$/i.test(it.klasse||'')?'Map':null);it.qualitaet=n('Qualität: ');{const d=welche(it);if(d){it.basisEn=d[1];it.basisStufe=d[0];if(!(d[2] in ART))it.art=d[2]}}
 it.slot=ART[it.art]||(it.waffe||WAFFEN.has(it.art)?'waffe':null)||(it.art?null:(KL.find(([r])=>r.test(it.klasse))||[])[1]||null);
 it.zweihand=it.art?ZWEI.has(it.art):/^(zweihand|bögen|kampfstäbe|armbrüste|kriegsstäbe|stäbe|talismane)/i.test(it.klasse);
 // Mods
 let akt=null;it.prae=0;it.suf=0;
 for(const t of teile.slice(1))for(const z of t){
  const h=z.match(/^\{ (.*?)(?: "(.*?)")?(?: \((?:Level|Stufe): (\d+)\))?(?: — (.*))? \}$/);
  if(h){const art=/Präfix/.test(h[1])?'P':/Suffix/.test(h[1])?'S':/Implizit/.test(h[1])?'I':'X';if(art==='P')it.prae++;if(art==='S')it.suf++;akt={art,bruechig:/Brüchig/.test(h[1]),name:h[2]||'',level:h[3]?+h[3]:null,teil:t};continue}
  if(/^(Verderbt|Gespiegelt|Hinweis: |Stapelgröße: )/.test(z))continue;if(/\(rune\)$/i.test(z)){const m=modZeile(z);it.runen.push(m);addiere(it.runenWerte,m,it);continue}
  if(akt&&akt.teil===t){const m=modZeile(z);m.art=akt.art;m.level=akt.level;if(akt.bruechig)m.bruechig=true;m.gruppe=akt.name;it.mods.push(m);addiere(it.werte,m,it)}
 }
 it.erweitert=it.mods.length>0;
 // Waffenschaden, Ruestung usw. kommen aus dem Kopf (dort sind lokale Mods schon drin)
 if(it.waffe){it.werte.dps=it.kopf.dps;delete it.werte.angrifftempo;delete it.werte.krit}
 for(const k of ['ruestung','ausweichen','schild'])if(it.kopf[k]&&it.slot&&it.slot!=='waffe')it.werte[k]=it.kopf[k];
 const max=/Selten/.test(it.seltenheit)?3:/Magisch/.test(it.seltenheit)?1:0;
 it.frei=it.verderbt||it.gespiegelt?0:Math.max(0,max-it.prae)+Math.max(0,max-it.suf);
 it.freiText=it.frei?[max-it.prae>0?`${max-it.prae} Präfix`:'',max-it.suf>0?`${max-it.suf} Suffix`:''].filter(Boolean).join(', '):'';
 return it;
}
function addiere(ziel,m,it){
 const plus=(k,w)=>ziel[k]=(ziel[k]||0)+w;
 if(m.key){plus(m.key,m.wert);return}
 const r=(m.ref||'').toLowerCase();
 if(/^# to level of all (fire|cold|lightning|chaos|physical) spell skills$/.test(r)){plus('zauberStufe',m.wert);m.key='zauberStufe';return}
 if((ZAUBER.has(it.art)||it.art==='Focus')&&/^#% increased (fire|cold|lightning|chaos|elemental|spell physical) damage$/.test(r)){plus('zauberSchaden',m.wert);m.key='zauberSchaden';return}
 if(r==='#% to all elemental resistances')['feuer','kaelte','blitz'].forEach(k=>plus(k,m.wert));
 else if(r==='# to all attributes')['staerke','geschick','intelligenz'].forEach(k=>plus(k,m.wert));
 else if(/^#% to (fire|cold|lightning) and (cold|lightning|chaos|fire) resistances?$/.test(r)){const N={fire:'feuer',cold:'kaelte',lightning:'blitz',chaos:'chaos'};r.match(/fire|cold|lightning|chaos/g).forEach(x=>plus(N[x],m.wert))}
 else if(/^# to armour$/.test(r)&&it.slot&&!it.kopf.ruestung)plus('ruestung',m.wert);
 else if(/^# to evasion rating$/.test(r)&&it.slot&&!it.kopf.ausweichen)plus('ausweichen',m.wert);
 else if(/^# to maximum energy shield$/.test(r)&&it.slot&&!it.kopf.schild)plus('schild',m.wert);
}
module.exports={lies,modZeile,zahl};
