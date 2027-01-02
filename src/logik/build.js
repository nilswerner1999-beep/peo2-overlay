// Fertige Builds zum Nachspielen: Was gilt auf deiner Stufe, was fehlt dir noch, welche Punkte kommen als Naechstes?
const L=[require('../daten/build-blitzpfeil.json'),require('../daten/build-blitzklinge.json'),require('../daten/build-ausweiden.json'),require('../daten/build-spectre.json')];
// Der Hochlevel-Build bringt seine Schritte als „plan“ mit, damit aeltere Versionen sie uebergehen
const norm=b=>{for(const s of b.stufen)if(s.plan&&!s.schritte)s.schritte=s.plan;if(b.willeAb&&!b.wille)b.wille=b.willeAb;return b};const VON=Object.fromEntries(L.map(b=>[b.id,norm(b)]));
const T=require('../daten/texte.json');const B=require('./baum');
const von=char=>VON[char?.build]||null;
const stufe=(b,st)=>b.stufen.find(x=>st<=x.bis)||b.stufen.at(-1);
// Wer den Abschnitt schon fertig hat, bekommt den naechsten, auch wenn die Stufe noch nicht reicht. char.vorgerueckt: {id, ab}
const lv=char=>char?.vorgerueckt?.id===char?.build?Math.max(char.stufe,char.vorgerueckt?.ab||0):char.stufe;
const deB={};for(const [d,e] of Object.entries(T.basen))deB[e]??=d;for(const [d,l] of Object.entries(T.basenDoppel||{}))for(const x of l)deB[x[1]]??=d;
// Punkte dieser Stufe: noch offen (in sinnvoller Reihenfolge), nicht (mehr) im Build, und zu welchem Waffensatz sie gehoeren
function plan(char,st=lv(char)){const b=von(char);if(!b)return null;const g=b.baeume[stufe(b,st).baum],da=new Set(char.belegt||[]),ziel=new Set(g.p);const satz={};for(const n of [1,2])for(const i of g['s'+n])satz[i]=n;
 return{offen:g.p.filter(i=>!da.has(i)),zuviel:(char.belegt||[]).filter(i=>!ziel.has(i)),satz,gesamt:zahl(g.p,satz),frei:zahl(g.p.filter(i=>!da.has(i)),satz)}}
// Ein Waffensatz-Punkt gilt fuer beide Saetze: 10 Knoten in Satz 1 und 10 in Satz 2 kosten zusammen 10 Punkte
const zahl=(l,satz)=>l.filter(i=>!satz[i]).length+Math.max(...[1,2].map(n=>l.filter(i=>satz[i]===n).length));
// Umlernen in Runden: Im Spiel geht ein Punkt nur raus, wenn danach alles andere noch am Startpunkt haengt.
// questPunkte: Kennt der Build die Punkte aus der Kampagne, wird nie mehr eingeplant, als man auf der Stufe ohne Aszendenz hat.
// Jede Runde nimmt hoechstens n Punkte raus und setzt genau so viele neue, immer nur an Stellen, die dann erreichbar sind
function runden(char,n=8){const p=plan(char);if(!p||!p.zuviel.length)return[];const q=von(char).questPunkte,hoechst=q?char.stufe-1+q:Infinity;const start=B.klasse(char.klasse).start,da=new Set(char.belegt),rot=new Set(p.zuviel),neu=[...p.offen],out=[];
 const ganz=weg=>{const er=new Set([start]),q=[start];while(q.length)for(const o of B.K[q.pop()].a)if(o!==weg&&da.has(o)&&!er.has(o)){er.add(o);q.push(o)}return er};
 while(rot.size){const raus=[],rein=[];const lose=[...da].length-(ganz().size-1);let letzt=null;
  while(raus.length<n&&rot.size){const geht=[...rot].filter(i=>da.size-1-(ganz(i).size-1)<=lose);if(!geht.length)break;
   // Beim selben Ast bleiben, damit man nicht quer durch den Baum klickt
   const i=geht.find(x=>letzt&&B.K[letzt].a.includes(x))||geht[0];da.delete(i);rot.delete(i);raus.push(i);letzt=i}
  while(rein.length<raus.length&&da.size<hoechst){const i=neu.find(x=>B.K[x].a.some(o=>o===start||da.has(o)));if(!i)break;neu.splice(neu.indexOf(i),1);da.add(i);rein.push(i)}
  if(!raus.length)break;out.push({raus,rein})}
 return out}
const ATT=[['staerke','Stärke'],['geschick','Geschick'],['intelligenz','Intelligenz']];
const bogen=(b,st)=>({jetzt:[...b.bogen].reverse().find(x=>x.ab<=st)||null,naechster:b.bogen.find(x=>x.ab>st)||null});
const namen=x=>x.en.map(e=>deB[e]||e).join(' oder ');
// Was jetzt am meisten bringt, das Dringende zuerst. ziel: Reiter, der dabei hilft
function tun(char,taste='F3',item='F4'){const b=von(char),st=char.stufe,s=stufe(b,lv(char)),n0=b.stufen[b.stufen.indexOf(s)+1],n=n0?.titel?null:n0,a=char.ausruestung||{},l=[];const p=plan(char);const z=(ik,t,x,ziel)=>l.push({ik,t,z:x,ziel});
 const fehlen=['waffe','nebenhand','helm','koerper','handschuhe','stiefel','guertel','amulett','ring1','ring2'].filter(k=>!a[k]).length;
 if(fehlen>=5)z('schild','Ausrüstung einlesen',`Inventar im Spiel öffnen, Maus auf ein angelegtes Teil, ${item}. Einmal für jedes Teil. Erst dann stimmt „Anziehen“ oder „Liegen lassen“.`,'charakter');
 if(!char.belegt?.length)z('baum','Passivbaum einlesen',`Passivbaum im Spiel öffnen und ${taste} drücken. Danach steht hier, welcher Punkt als Nächstes kommt.`,'baum');
 else{if(p.zuviel.length)z('baum',`${p.zuviel.length} ${p.zuviel.length===1?'Punkt gehört':'Punkte gehören'} nicht zum Build`,'Umlernen kostet nur Gold. Rot markiert unter „Baum“.','baum');if(p.offen.length){const k=B.knoten(p.offen[0],char.klasse);z('baum',`Nächster Punkt: ${(k.d[0]||k.n)}`,`Noch ${p.frei} ${p.frei===1?'Punkt':'Punkte'}, bis der Baum ${s.titel?`für „${s.titel}“`:`für Stufe ${s.ab} bis ${s.bis}`} fertig ist.`,'baum')}}
 if(char.belegt?.length||char.skills?.some(Boolean)){if(char.skills?.some(Boolean)){const f=s.f.filter(x=>x.id&&!x.wille&&!char.skills.includes(x.id)).map(x=>x.n);if(f.length)z('flamme',`Fehlt in deiner Leiste: ${f.join(', ')}`,'Holst du aus einer ungeschnittenen Fertigkeitengemme.')}}
 const at=(x,wann)=>ATT.map(([k,t],i)=>({t,f:x.attr[i]-(char.attribute?.[k]||0),x:x.attr[i]})).filter(y=>y.f>0).map(y=>`${y.f} ${y.t}`);
 const jetzt=at(s),bald=n&&n.ab-st<=6?at(n):[];if(jetzt.length)z('person',`Dir fehlt ${jetzt.join(' und ')}`,s.attrText||'So viel brauchen die Unterstützungsgemmen dieser Stufe. Hol es über die Attribut-Punkte im Baum.','baum');else if(bald.length)z('person',`Bis Stufe ${n.ab} brauchst du noch ${bald.join(' und ')}`,'Dann kommen stärkere Unterstützungsgemmen. Hol es über die Attribut-Punkte im Baum oder über Ringe und Amulett.','baum');
 if(a.stiefel&&!(a.stiefel.werte.tempo>0))z('tempo','Deine Stiefel haben kein Lauftempo',st>=65?'In Karten macht das am meisten aus, für Tempo und zum Ausweichen. Nimm welche mit mindestens 25 %.':'Der Build setzt überall darauf. Schau bei jedem Stufenaufstieg kurz beim Händler vorbei, auch magische reichen.','markt');
 const bo=bogen(b,st);if(bo.jetzt&&a.waffe&&a.waffe.art==='Bow'&&(a.waffe.erfordert?.stufe||0)<bo.jetzt.ab-2)z('ziel',`Dein Bogen ist zu alt: hol dir ${namen(bo.jetzt)}`,`Ab Gegenstandsstufe ${bo.jetzt.ilvl}. Sphären und Runen lohnen sich genau dafür.`,'markt');else if(bo.naechster)z('ziel',`Nächster großer Bogen ab Stufe ${bo.naechster.ab}: ${namen(bo.naechster)}`,`Gegenstandsstufe ${bo.naechster.ilvl} oder höher. Heb dir Sphären und Runen dafür auf.`);
 const fl=b.flasche.filter(x=>x<=st).at(-1),fn=b.flasche.find(x=>x>st);z('tropfen',fn?`Fläschchen: neue Größe ab Stufe ${fn}`:'Fläschchen: größte Größe kaufen',`${fl?`Deine sollten schon von Stufe ${fl} sein. `:''}Beim Leben ist „Wiederherstellung wird sofort angewendet“ am besten.`);
 return l}
// Ist ein Schritt geschafft? Ohne Regel null, dann gibt es auch keinen Haken
// Steckt die Unterstuetzung drin? Gibt es Haken je Gemme, zaehlen nur die. So faellt auf, wenn der Plan spaeter eine neue dazubekommt
const gemDrin=(char,f,u)=>{const h=char.haken||{};return Object.keys(h).some(k=>k.startsWith('s:'+f+'|'))?!!h['s:'+f+'|'+u]:!!h['g:'+f]};
const KAMP=()=>require('./regeln').kampagne;
const gemFertig=(char,f)=>f.u.length>0&&f.u.every(u=>gemDrin(char,f.n,u));
const gemAlle=(char,s)=>{const b=von(char);return!!b&&(s||stufe(b,lv(char))).f.filter(f=>f.u.length&&!f.frei).every(f=>gemFertig(char,f))};
function erledigt(p,char,s){if(!p)return null;if(p.gemmen)return gemAlle(char,s);const a=Object.values(char.ausruestung||{}).filter(Boolean),sk=(char.skills||[]).filter(Boolean);
 if(p.gemq){const g=char.gemStand?.[p.gemq];return!!g&&g.qual>=20}if(p.salbe)return require('./buildcheck').salbung(char.ausruestung?.amulett?.roh,char)?.id===p.salbe;
 if(p.hand)return!!char.haken?.[p.hand];if(p.geholt)return!!char.geholt?.[p.geholt];
 // Selbst erkannt: Belohnungen bis zu diesem Akt, Punkte auf dem Stand deiner Stufe, Widerstandsziel, Alter des Bogens, Wille auf dem Amulett
 if(p.kampagne)return KAMP().filter(k=>k.akt<=p.kampagne&&!/Aszendenz/.test(k.bonus)).every(k=>char.geholt?.[k.id]);if(p.stand)return!!char.belegt?.length&&(char.baumStufe??0)>=char.stufe&&!plan(char).zuviel.length;
 if(p.wmin)return!!(char.gelesen||char.ausruestung?.helm)&&require('./urteil').bedarf(char).filter(x=>x.k!=='chaos').every(x=>x.jetzt>=p.wmin);if(p.bogen){const w=char.ausruestung?.waffe,z=bogen(von(char),char.stufe).jetzt;return w?.art==='Bow'&&(!z||(w.erfordert?.stufe||0)>=z.ab-2)}if(p.amuwille)return(char.ausruestung?.amulett?.werte.wille||0)>=p.amuwille;if(p.einzig)return a.some(i=>i.name===p.einzig);if(p.wid)return!!char.ausruestung?.helm&&require('./urteil').bedarf(char).filter(x=>x.k!=='chaos').every(x=>x.jetzt>=75);
 if(p.baum)return!!char.belegt?.length&&!plan(char).zuviel.length;if(p.punkte)return!!char.belegt?.length&&char.stufe>=(p.punkte>1?p.punkte:91)&&!plan(char).offen.length;if(p.chaos)return!!char.gelesen&&(require('./urteil').bedarf(char).find(x=>x.k==='chaos')?.jetzt||0)>=p.chaos;if(p.phiolen)return!!char.phiolen?.length&&!require('./phiolen').rat(char).tausch.length;if(p.tempo)return(char.ausruestung?.stiefel?.werte.tempo||0)>=p.tempo;if(p.rein)return sk.length>0&&p.rein.every(x=>sk.includes(x))&&!p.raus.some(x=>sk.includes(x));return null}
// Alles fuer die Seite „Build“. wahl: Index der Stufe, die angezeigt werden soll
function seite(char,wahl,taste,item){const b=von(char);if(!b)return null;const s=stufe(b,lv(char)),i=b.stufen.indexOf(s),w=b.stufen[wahl]?+wahl:i,x=b.stufen[w],v=b.stufen[w-1];const p=plan(char,x.ab),da=new Set((char.skills||[]).filter(Boolean));
 // Was aus der Stufe davor noch fehlt, bleibt vorn stehen. Ein Schwert-Schritt faellt weg, die neue Stufe hat ihren eigenen
 // Beim Hochleveln loest die neue Stufe die alten Schritte ab. Nur verpasste Aszendenzen bleiben stehen
 const verpasst=x.schritte&&w===i&&!b.nurFolgen?b.stufen.slice(0,i).flatMap(q=>q.schritte||[]).filter(q=>q[2]?.bleibt).map(([t,z,p])=>({t,z,...p,ok:erledigt(p,char)})).filter(q=>!q.ok):[];
 const offen=!b.nurFolgen?verpasst:x.schritte&&w===i&&i>0?(b.stufen[i-1].schritte||[]).map(([t,z,p])=>({t,z,...(p||{}),ok:erledigt(p,char,b.stufen[i-1])})).filter(s=>!s.ok).map(s=>s.dps?{...s,z:s.z.replace(/^Kommt zuletzt\. /,'')}:s):[];
 // Schwerter sind teuer und Punkte kommen mit der Stufe: beides hinter alles, was sofort geht
 const rang=s=>s.punkte||s.stand?2:s.dps||s.spaet?1:0;
 return{id:b.id,eigen:!!b.eigen,raus:x.raus?x.raus.map(y=>({...y,an:da.has(y.id)})):null,name:b.name,autor:b.autor,quelle:b.quelle,danach:b.danach,stand:b.stand,stufen:b.stufen.map(y=>y.titel||(y.bis>=100?`ab ${y.ab}`:`${y.ab}–${y.bis}`)),note:x.note||null,schritte:x.schritte?[...offen,...x.schritte.map(([t,z,p])=>({t,z,...(p||{}),ok:erledigt(p,char,x)}))].sort((a,b)=>rang(a)-rang(b)):null,kaufen:x.kaufen||null,attrText:x.attrText||null,karten:x.ab>=65||!!b.nurFolgen,ikone:b.ikone||'blitz',aktuell:i,wahl:w,tun:w===i?tun(char,taste,item).filter(t=>b.eigen&&x.schritte?['schild','person'].includes(t.ik):!b.nurFolgen||da.has(x.f[0].id)||!['baum','flamme'].includes(t.ik)):null,attr:x.attr,
  f:x.f.map(y=>{const a=v?.f.find(q=>q.n===y.n);return{...y,el:EL(y.id),an:da.has(y.id),neu:!!v&&!a,neuU:v&&a?y.u.filter(u=>!a.u.includes(u)):[]}}),weg:v?v.f.filter(y=>!x.f.some(q=>q.n===y.n)).map(y=>y.n):[],
  bogenbau:b.bogenbau||null,tipps:x.tipps||b.tipps,satz2:x.f.some(y=>y.set===2)?x.satz2||b.satz2:null,punkte:p.frei,gesamt:p.gesamt,orbs:x.orbs||b.orbs,spiel:x.spiel?x.spiel.map(y=>({...y,l:y.l?.[0]})):b.spiel.map(y=>({...y,l:y.l?.[0].filter(n=>x.f.some(q=>n.includes(q.n)||/Blitzruten/.test(n))),tausch:y.tausch?y.tausch.replace(/„Elementare Bewaffnung I+“/,'„'+(x.f[0].u.find(u=>/^Elementare Bewaffnung/.test(u))||'Elementare Bewaffnung I')+'“'):null})),teile:x.teile||b.teile,asz:b.aszendenzPunkte,quests:b.quests}}
// Neues Profil aus einem Build
function profil(id,VORLAGEN){const b=VON[id];if(!b||!b.start)return null;const g=b.start;const c={name:b.name,build:b.id,klasse:b.klasse,aszendenz:b.aszendenz,stufe:g.stufe,attribute:{...g.attribute},abzug:g.abzug,zielAbzug:Math.min(60,g.abzug+10),vorlage:b.vorlage,gewichte:{...VORLAGEN[b.vorlage]},schwelle:5,ohneTreff:2,ausruestung:{},belegt:[],geplant:[],
  ...(g.skills?{skills:g.skills}:{}),
  // Diese Werte enthalten die Ausruestung schon, die das Tool noch nicht kennt
  extra:Object.fromEntries(Object.entries(g.wid).map(([k,v])=>[k,v+(k==='chaos'?0:g.abzug)]))};c.geplant=plan(c).offen;return c}
const EL=id=>{const x=require('./skills').VON[id],e=Object.entries(x?.el||{}).sort((a,b)=>b[1]-a[1])[0]?.[0];return{feuer:'Feuer',kaelte:'Kälte',blitz:'Blitz'}[e]||({IceTippedArrowsPlayer:'Kälte',WindDancerPlayer:'Ausweich'}[id])||'Angriff'};
const liste=()=>L.map(b=>({id:b.id,ikone:b.ikone||'blitz',eigen:!!b.eigen,name:b.name,kurz:b.kurz,autor:b.autor,klasse:b.klasse,aszendenz:b.aszendenz,nurFolgen:!!b.nurFolgen,start:!!b.start}));
module.exports={norm,lv,gemDrin,gemFertig,gemAlle,VON,von,stufe,plan,runden,tun,seite,profil,liste,bogen,namen};
