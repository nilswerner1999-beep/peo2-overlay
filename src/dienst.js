// Alles, was Panel und Karte koennen, ohne Electron. main.js reicht die Aufrufe nur durch.
const fs=require('fs');
const {lies}=require('./logik/item');const {W,SLOTS,SLOTNAME,VORLAGEN,MARKT,RES}=require('./logik/werte');
const U=require('./logik/urteil');const S=require('./logik/suche');const B=require('./logik/baum');const T=require('./daten/texte.json');
const C=require('./logik/craft');const V=require('./logik/weiter');const H=require('./logik/trade');const F=require('./logik/filter');
// Lage der Ausruestungsplaetze im Inventar: Abstand vom rechten Rand und von oben, geteilt durch die Bildhoehe
const PLATZ={waffe:[1770,160,1915,447],nebenhand:[2318,160,2465,447],helm:[2043,145,2190,290],koerper:[2043,302,2190,517],amulett:[2215,285,2293,360],ring1:[1940,370,2018,447],ring2:[2215,370,2293,447],handschuhe:[1872,460,2018,605],stiefel:[2215,460,2363,605],guertel:[2043,530,2190,605]};
const platzVon=(l,it)=>{if(!l||!it.slot)return null;const x=2551-l.rechts*1432,y=l.oben*1432;const t=Object.entries(PLATZ).find(([,[a,b,c,d]])=>x>=a&&x<=c&&y>=b&&y<=d)?.[0];if(!t)return null;const s=t.replace(/\d/,'');if(it.slot==='waffe'&&it.zweihand&&t==='nebenhand')return'waffe';return s===it.slot?t:null};
const START=require('./daten/startprofil.json');
const KAT={Currency:'Währung',Fragments:'Fragmente',Abyss:'Abgrund',UncutGems:'Rohe Gemmen',LineageSupportGems:'Lineage-Gemmen',Essences:'Essenzen',SoulCores:'Seelenkerne',Idols:'Idole',Runes:'Runen',Ritual:'Omen und Ritual',Expedition:'Expedition',Delirium:'Delirium',Breach:'Riss',Verisium:'Verisium',Forgemarks:'Schmiedezeichen'};
const kopie=x=>JSON.parse(JSON.stringify(x));
const VORGABE=()=>({profile:[kopie(START)],aktiv:0,favoriten:['divine','exalted','chaos','annul','vaal','regal','alch'],einheit:'exalted',alarme:[],eigene:[],rueck:[],marktFaktor:{},schwellePreis:45,schwelleCraft:30,goldKnapp:true,filterArt:'kampagne',tastePanel:'F3',tasteItem:'F4',deckkraft:95});

module.exports=function(datei){
 let s=VORGABE(),daten=null,letztes=null,letzterPlan=null;const exWert=id=>{const k=daten?.kurse.find(k=>k.id===id);return k?k.div*daten.raten.exalted:null};
 try{const g=JSON.parse(fs.readFileSync(datei,'utf8'));s={...VORGABE(),...g}}catch(e){if(e.code!=='ENOENT'){try{fs.copyFileSync(datei,datei+'.defekt')}catch{}}}
 // Gespeicherte Teile mit dem aktuellen Leser neu einlesen, damit Updates greifen
 for(const p of s.profile)for(const [k,i] of Object.entries(p.ausruestung||{}))if(i?.roh){const n=lies(i.roh);if(n)p.ausruestung[k]=n}
 const sichern=()=>{const t=datei+'.neu';fs.writeFileSync(t,JSON.stringify(s));fs.renameSync(t,datei)};
 const char=()=>s.profile[s.aktiv]||s.profile[0];
 const marktG=()=>{const o={};for(const [slot,g] of Object.entries(MARKT)){o[slot]={};for(const [k,v] of Object.entries(g))o[slot][k]=v*(s.marktFaktor[k]||1)}return o};
 const EN2ID={};
 const preis=div=>{if(!daten||!div)return null;const r=daten.raten;const ex=div*r.exalted;const z=(x,n=2)=>x.toLocaleString('de-DE',{maximumSignificantDigits:x>=100?Math.max(3,String(Math.round(x)).length):3});return div>=1?`${z(div)} Divine (${z(ex)} Exalted)`:`${z(ex)} Exalted (${z(div*r.chaos)} Chaos)`};
 // Verlauf jeder Waehrung kommt gegen ihr meistgehandeltes Paar. Hier wird alles auf die Anzeige-Einheit umgerechnet.
 const verlauf=(id,m,tiefe=0)=>{if(id==='divine')return[1,1,1];const k=m[id];const w=k?.w;if(!w||w.length<3||tiefe>3)return null;const i=x=>x===null||x===undefined?NaN:1+x/100;const e=[1,i(w.at(-2)),i(w.at(-1))];if(k.m==='divine'||!k.m)return e;const p=verlauf(k.m,m,tiefe+1);return p&&e.map((x,j)=>x*p[j])};
 const kurse=()=>{if(!daten)return[];const m=Object.fromEntries(daten.kurse.map(k=>[k.id,k]));const eh=verlauf(s.einheit,m);return daten.kurse.map(k=>{const v=k.id===s.einheit?null:verlauf(k.id,m);const r=v&&eh?v.map((x,j)=>x/eh[j]):null;const t=(a,b)=>r&&Number.isFinite(r[a]/r[b])?(r[a]/r[b]-1)*100:null;return{...k,name:T.waehrung[k.id]||k.n,kat:KAT[k.k]||k.k,ex:k.div*daten.raten.exalted,ch:k.div*daten.raten.chaos,t7:t(2,0),t1:t(2,1),fav:s.favoriten.includes(k.id)}})};
 const alarme=()=>{const m=Object.fromEntries(kurse().map(k=>[k.id,k]));return s.alarme.map(a=>{const k=m[a.id];const w=k?(a.einheit==='divine'?k.div:a.einheit==='chaos'?k.ch:k.ex):null;return{...a,name:k?.name||a.id,wert:w,an:w!==null&&(a.art==='ueber'?w>=a.grenze:w<=a.grenze)}})};
 const A={
  // ---- Zustand
  zustand:()=>({s:{...s,profile:s.profile.map(p=>p.name),rueck:s.rueck.length},char:char(),bedarf:U.bedarf(char()),W,SLOTS,SLOTNAME,vorlagen:Object.keys(VORLAGEN),RES,klassen:B.klassen.map(k=>({n:k.n,asz:k.asz})),stand:daten?.stand,liga:daten?.liga,ggg:daten?.ggg,raten:daten?.raten,alarme:alarme(),vorschlaege:A.vorschlaege()}),
  setze:(k,v)=>{if(!['favoriten','einheit','alarme','eigene','schwellePreis','schwelleCraft','goldKnapp','filterArt','tastePanel','tasteItem','deckkraft','panelPos'].includes(k))throw new Error('unbekannt');s[k]=v;sichern();return true},
  charSetze:(aend)=>{const c=char();for(const [k,v] of Object.entries(aend))if(['name','klasse','aszendenz','stufe','attribute','abzug','zielAbzug','extra','gewichte','schwelle','belegt','geplant'].includes(k))c[k]=v;if(aend.vorlage&&VORLAGEN[aend.vorlage]){c.vorlage=aend.vorlage;c.gewichte={...VORLAGEN[aend.vorlage]}}if(aend.klasse){c.belegt=[];c.geplant=[]}sichern();return A.zustand()},
  profil:(akt,arg)=>{if(akt==='waehle')s.aktiv=arg;if(akt==='neu'){s.profile.push({...kopie(START),name:arg||'Neuer Charakter',ausruestung:{},belegt:[],geplant:[],stufe:1,attribute:{staerke:0,geschick:0,intelligenz:0},abzug:0});s.aktiv=s.profile.length-1}if(akt==='weg'&&s.profile.length>1){s.profile.splice(s.aktiv,1);s.aktiv=0}sichern();return A.zustand()},
  // ---- Kurse
  daten:d=>{if(d&&d.kurse&&d.raten)daten=d;return !!daten},
  kurse,
  // ---- Truhe
  suchen:()=>({gruppen:S.GRUPPEN,mod:S.MOD,eigene:s.eigene,limit:S.LIMIT}),
  bauSuche:(liste,und)=>S.bau(liste,und),
  // ---- Item
  bewerte:(text,lage)=>{const it=lies(text);if(!it)return{fehler:'Kein Item erkannt. Maus direkt aufs Item halten und nochmal drücken.'};letztes=it;const platz=platzVon(lage,it);
   const o={name:it.name,basis:it.basis,klasse:it.klasse,seltenheit:it.seltenheit,ilvl:it.ilvl,links:A.links(it)};
   if(/Einzigartig/.test(it.seltenheit)){const en=T.uniques[it.name]||it.name;const bEn=T.basen[it.basis];const l=(daten?.uniques||[]).filter(u=>u.n===en&&!!u.c===it.verderbt);const treff=l.filter(u=>u.b===bEn);const li=(treff.length?treff:l).sort((a,b)=>a.div-b.div);
    o.preis=li.length?{text:li.length>1&&li.at(-1).div>li[0].div*1.05?`${preis(li[0].div)} bis ${preis(li.at(-1).div)}`:preis(li[0].div),z:li.reduce((a,b)=>a+(b.z||0),0),hinweis:'Richtwert für den Namen. Deine Rolls können deutlich davon abweichen.'}:{text:null,hinweis:daten?'Kein Preis bekannt. Mit Shift + Alt + Klick im Market prüfen.':'Noch keine Preisdaten geladen.'}}
   else if(!it.slot){const id=Object.entries(T.waehrung).find(([,n])=>n===it.name)?.[0];const k=id&&kurse().find(k=>k.id===id);if(k){const st=(it.roh.match(/Stapelgröße: ([\d.]+)/)||[])[1];const m=st?+st.replace(/\./g,''):1;o.preis={text:preis(k.div)+' pro Stück',hinweis:m>1?`Dein Stapel (${m}): ${preis(k.div*m)}`:`Handelsvolumen: ${Math.round(k.vol).toLocaleString('de-DE')} Divine`}}else{const x=V.sonstiges(it,char());o.ich=x.ich;o.markt=x.markt;o.fehler2=x.grund}}
   if(it.slot&&platz){const c=char(),alt=c.ausruestung[platz];const gleich=alt&&alt.roh===it.roh;A.anlegen(platz);o.angelegt={slot:platz,name:SLOTNAME[platz],gleich};const z=C.ziele(it,c.gewichte);o.ausbau=z?[...z.P,...z.S].filter(x=>x.v>0).sort((a,b)=>b.v-a.v).slice(0,5).map(x=>require('./logik/pool').de(x.best.t[0])):[];return o}
   if(it.slot){const traegt=Object.entries(char().ausruestung).find(([,x])=>x?.roh===it.roh);o.ich=traegt?{status:'grau',titel:'Das trägst du gerade',warn:[],besser:[],schlechter:[]}:U.fuerMich(it,char());if(!/Einzigartig/.test(it.seltenheit))o.markt=U.markt(it,{marktGewichte:marktG(),schwellePreis:s.schwellePreis,schwelleCraft:s.schwelleCraft});o.slots=it.slot==='ring'?['ring1','ring2']:[it.slot];const gut=o.ich?.status==='gruen'||o.ich?.status==='gelb';if(o.markt){const st=o.markt.status;if(st==='gelb')o.markt.tipp=o.markt.levelItem?'Für 1 Exalted in den Händler-Tab (Ange). Nach 1 bis 2 Tagen nicht verkauft: verwerten.':'Erst im Market ansehen, dann in den Händler-Tab (Ange) legen.';if(st==='weg'||(st==='grau'&&!o.markt.p))o.verwerten=V.verwerte(it,exWert,s.goldKnapp);if(st==='blau')o.verwerten=null}o.behalten=gut;const p=A.craftPlan('markt');o.craft=!!p&&!p.fehler&&(p.frei.P+p.frei.S>0||/Normal|Magisch/.test(it.seltenheit)||p.schritte.some(x=>!x.alt))}
   return o},
  anlegen:slot=>{if(!letztes)return false;const c=char(),alt=c.ausruestung[slot];const sum=(i,k)=>i?(i.werte[k]||0)+(i.runenWerte[k]||0):0;if(alt)for(const k of ['staerke','geschick','intelligenz'])c.attribute[k]=Math.round((c.attribute[k]||0)+sum(letztes,k)-sum(alt,k));c.ausruestung[slot]=letztes;sichern();return true},
  craftPlan:zweck=>{if(!letztes||!letztes.slot)return letzterPlan={fehler:'Erst ein Ausrüstungsteil mit '+s.tasteItem+' prüfen.'};const m=marktG()[letztes.slot];const c=char();const g=zweck==='ich'?c.gewichte:m;const mm=U.markt(letztes,{marktGewichte:marktG(),schwellePreis:s.schwellePreis});let roh=mm.roh??0,ideal=mm.ideal??1,schwelle=s.schwellePreis;if(zweck==='ich'){roh=U.punkte(letztes.werte,g,letztes.slot,c).sum;const z=C.ziele(letztes,g);ideal=z?Math.max(roh,['P','S'].reduce((a,k)=>a+z[k].slice(0,3).reduce((b,x)=>b+x.v,0),0)):1;schwelle=0}return letzterPlan=C.plan(letztes,g,zweck,{roh,ideal,schwelle},exWert)},
  filterText:()=>F.baue({kurse:daten.kurse,uniques:daten.uniques,exProDiv:daten.raten.exalted,char:char(),streng:s.filterArt,stand:new Date(daten.stand).toLocaleString('de-DE')}),filterStil:()=>F.STIL,filterBereit:()=>!!daten,
  ablegen:slot=>{delete char().ausruestung[slot];sichern();return A.zustand()},
  links:it=>{const en=T.basen[it.basis]||T.uniques[it.name];const q=/Einzigartig/.test(it.seltenheit)?(T.uniques[it.name]||it.name):(en||it.basis);return[['PoE2DB','https://poe2db.tw/de/'+encodeURIComponent(q.replace(/ /g,'_').replace(/'/g,''))],['Wiki','https://www.poe2wiki.net/index.php?search='+encodeURIComponent(q)],['Trade',H.link(it,daten?.liga||'Conquerors of Wraeclast')]]},
  nachschlagen:t=>{const f=Object.entries({...T.basen,...T.uniques}).find(([d])=>d.toLowerCase()===t.trim().toLowerCase());const q=f?f[1]:t.trim();return{en:q,poe2db:f?'https://poe2db.tw/de/'+encodeURIComponent(q.replace(/ /g,'_').replace(/'/g,'')):'https://duckduckgo.com/?q='+encodeURIComponent('site:poe2db.tw/de '+q),wiki:'https://www.poe2wiki.net/index.php?search='+encodeURIComponent(q)}},
  // ---- Rueckmeldung und Vorschlaege
  rueck:stufe=>{if(!letztes||!letztes.slot)return 0;const m=U.markt(letztes,{marktGewichte:marktG()});s.rueck.push({stufe,slot:letztes.slot,werte:letztes.werte,p:m.p,zeit:Date.now()});if(s.rueck.length>500)s.rueck.shift();sichern();return s.rueck.length},
  vorschlaege:()=>{const r=s.rueck.filter(x=>x.slot!=='waffe');if(s.rueck.length<30)return{noch:30-s.rueck.length,liste:[]};const {refVon}=require('./logik/werte');const l=[];
   for(const k of Object.keys(W)){const q=g=>{const x=r.filter(i=>i.stufe===g&&MARKT[i.slot]?.[k]);return x.length>=4?x.reduce((a,i)=>a+Math.min(1.2,(i.werte[k]||0)/refVon(k,i.slot)),0)/x.length:null};const t=q('teuer'),w=q('wertlos');if(t===null||w===null)continue;if(t-w>.25)l.push({k,f:1.2,t:`${W[k][0]} höher gewichten: teure Items hatten davon ${Math.round((t-w)*100)} Punkte mehr als wertlose`});if(w-t>.15)l.push({k,f:.8,t:`${W[k][0]} niedriger gewichten: kam öfter auf wertlosen Items vor`})}
   const th=s.rueck.filter(x=>x.stufe==='teuer'&&x.p<s.schwellePreis).length;if(th>=3)l.push({k:'_schwelle',f:-5,t:`Schwelle „Preis prüfen“ um 5 Punkte senken: ${th} teure Items lagen darunter`});return{noch:0,liste:l}},
  annehmen:(k,f)=>{if(k==='_schwelle')s.schwellePreis=Math.max(20,s.schwellePreis+f);else if(W[k])s.marktFaktor[k]=Math.min(3,Math.max(.3,(s.marktFaktor[k]||1)*f));s.rueck=[];sichern();return A.zustand()},
  // ---- Baum
  baum:()=>{const c=char();const kl=B.klasse(c.klasse);const o={};for(const id of Object.keys(B.K)){const k=B.knoten(id,c.klasse);if(!k.g)o[id]={x:k.x,y:k.y,n:k.n,d:k.d,a:k.a,t:k.t}}return{knoten:o,start:kl.start}},
  rat:()=>{const c=char();const S2=[...new Set([...c.belegt,...c.geplant])];return{ist:c.belegt.length,plan:c.geplant,liste:B.empfehlungen(S2,c.klasse,c.vorlage).map(e=>({id:e.id,weg:e.weg,punkte:e.punkte,pp:Math.round(e.proPunkt*10)/10,n:e.n.n,d:e.n.d,schritte:e.weg.map(i=>B.knoten(i,c.klasse).n)})),schwach:B.schwach(c.belegt,c.klasse,c.vorlage).map(e=>({id:e.id,n:e.n.n,d:e.n.d})),planText:c.geplant.map(i=>{const k=B.knoten(i,c.klasse);return{id:i,n:k.n,d:k.d}}),genau:c.vorlage==='Zweihand-Nahkampf'}},
  wegZu:id=>{const c=char();return B.weg(new Set([...c.belegt,...c.geplant,B.klasse(c.klasse).start]),id)},
  buildDatei:()=>{const c=char();return{name:(c.name||'Charakter').replace(/[^\wäöüÄÖÜß -]/g,'')+' Plan',inhalt:B.buildDatei(c.name+' Plan',c.belegt,c.geplant,c.aszendenz)}},
 };
 A._s=()=>s;return A;
};
