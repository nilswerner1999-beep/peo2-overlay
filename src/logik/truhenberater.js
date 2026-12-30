// Was tun mit dem, was in der Truhe liegt? Teilt den Vorrat auf in verkaufen, benutzen, behalten und Kleinkram.
const T=require('../daten/texte.json');const {RUNEN,EISEN}=require('./verbessern');
const zahl=x=>x.toLocaleString('de-DE',{maximumSignificantDigits:2}),name=id=>T.waehrung[id]||id;
const GELD={exalted:'Damit bezahlst du auf dem Markt',divine:'Damit bezahlst du teure Teile',chaos:'Damit bezahlst du mittlere Teile'};
// Davon lohnt sich eine kleine Reserve, der Rest wird verkauft: [Menge, wofuer]
const RESERVE={artificers:[2,'für Fassungen in neuen Teilen'],transmute:[10,'macht weiße Teile magisch'],aug:[10,'gibt magischen Teilen den zweiten Modifikator'],regal:[3,'macht magische Teile selten'],alch:[2,'macht weiße Teile sofort selten'],wisdom:[1e9,'zum Identifizieren'],'exceptional-verisium':[0,'']};
const NUTZEN={'lesser-jewellers-orb':'Gibt einer Fertigkeit 3 Plätze für Unterstützungsgemmen','greater-jewellers-orb':'Gibt einer Fertigkeit 4 Plätze für Unterstützungsgemmen. Nimm deine Hauptfertigkeit'};
const SCHERBE={'transmutation-shard':'transmute','regal-shard':'regal','chance-shard':'chance','artificers-shard':'artificers'};
const DUENN=100; // so viele Stueck muessen gehandelt werden, damit der Preis als sicher gilt
// Naechste Groesse einer Rune: drei gleiche ergeben an der Umschmiedebank eine
const groesser=id=>/^lesser-.*-rune$/.test(id)?id.slice(7):/-rune$/.test(id)&&!/^(greater|perfect)-/.test(id)?'greater-'+id:null;
// vorrat: {id: Anzahl}, kurse: [{id,div,vol,m}], exProDiv, plan: [{id,n,t}] = dafuer brauchst du es selbst, stufe: Charakterstufe
function berate(vorrat,kurse,exProDiv,plan,stufe){const K=Object.fromEntries(kurse.map(k=>[k.id,k])),ex=id=>K[id]?K[id].div*exProDiv:null,duenn=id=>!K[id]||K[id].vol/K[id].div<DUENN;
 const o={verkaufen:[],benutzen:[],behalten:[],kram:[]},da=Object.fromEntries(Object.entries(vorrat).filter(([,n])=>n>0)),rest={...da},grund={};
 // 1. Was dein Charakter jetzt brauchen kann. Gibt es Gleichwertiges billiger, ist Verkaufen und Neukaufen besser
 for(const p of plan){if(!(rest[p.id]>0))continue;const n=Math.min(p.n,rest[p.id]),fam=[...Object.values(RUNEN),EISEN].find(l=>l.some(r=>r[0]===p.id));const ich=fam?.find(r=>r[0]===p.id);
  const b=ich&&fam.filter(r=>r[0]!==p.id&&r[1]<=stufe&&r[2]>=ich[2]&&ex(r[0])!==null&&!duenn(r[0])).sort((x,y)=>ex(x[0])-ex(y[0]))[0];if(b&&!duenn(p.id)&&ex(p.id)>ex(b[0])*1.5+1){grund[p.id]=`Kauf dafür ${name(b[0])} für ca. ${zahl(ex(b[0]))} Erhabene, die ist ${b[2]>ich[2]?'sogar besser':'genauso gut'}`;continue}
  rest[p.id]-=n;const alt=o.benutzen.find(x=>x.id===p.id&&x.t===p.t);if(alt)alt.n+=n;else o.benutzen.push({id:p.id,name:name(p.id),n,t:p.t})}
 // 2. Ungeschnittene Gemmen: die hoechsten selbst benutzen
 for(const [art,wieviel,t] of [['skill',3,'Hebt eine Fertigkeit auf Stufe'],['spirit',1,'Hebt eine Wille-Fertigkeit auf Stufe'],['support',1,'Für eine neue Unterstützungsgemme bis Stufe']]){let offen=wieviel;for(const [id,st] of Object.keys(da).map(i=>[i,i.match(new RegExp(`^uncut-${art}-gem-(\\d+)$`))]).filter(x=>x[1]).map(([i,m])=>[i,+m[1]]).sort((a,b)=>b[1]-a[1])){if(!offen)break;const n=Math.min(offen,rest[id]);if(!n)continue;offen-=n;rest[id]-=n;o.benutzen.push({id,name:name(id),n,t:`${t} ${st}`})}}
 for(const [id,n0] of Object.entries(da)){let n=rest[id];if(!n)continue;const je=ex(id);
  if(GELD[id]){o.behalten.push({id,name:name(id),n,t:GELD[id]});continue}
  if(NUTZEN[id]){o.benutzen.push({id,name:name(id),n,t:NUTZEN[id]});continue}
  if(SCHERBE[id]){const z=SCHERBE[id],w=ex(z);o.behalten.push({id,name:name(id),n,t:`Noch ${Math.max(1,10-n%10)}, dann wird daraus 1 ${name(z)}${w?` (ca. ${zahl(w)} Erhabene)`:''}`});continue}
  // Reserve
  let res=0,wofuer='';if(RESERVE[id])[res,wofuer]=RESERVE[id];else if(/^greater-/.test(id)&&Object.values(RUNEN).some(l=>l[0][0]===id)&&je!==null&&je<2.5&&n===n0){res=1;wofuer='für dein nächstes Rüstungsteil'}
  res=Math.min(res,n);const weg=n-res,summe=je===null?null:je*weg;
  const behalte=res+(n0-n);
  if(weg&&summe!==null&&Math.floor(summe*.97)>=1){const k=K[id],g=k.m&&K[k.m]&&k.m!=='exalted'?weg*k.div/K[k.m].div:0;const [gegen,nimm]=g*.97>=3?[k.m,Math.floor(g*.97)]:['exalted',Math.floor(summe*.97)];
   o.verkaufen.push({id,name:name(id),n:weg,behalte,je,summe,gegen:({exalted:'Erhabene',divine:'Göttliche',chaos:'Chaos'})[gegen]||name(gegen),nimm,erloes:nimm*ex(gegen),duenn:duenn(id),t:[grund[id],res?`${res} behalten: ${wofuer}`:''].filter(Boolean).join('. ')});continue}
  if(res&&(res>=n||weg*(je||0)<1)){o.behalten.push({id,name:name(id),n,t:wofuer[0].toUpperCase()+wofuer.slice(1)});continue}
  const gr=groesser(id),gw=gr&&ex(gr);if(n>=3&&gw&&!duenn(gr)&&gw>=1&&gw>3*(je||0)*1.2){o.benutzen.push({id,name:name(id),n:3,t:`An der Umschmiedebank zusammenlegen: 3 davon werden 1 ${name(gr)} (ca. ${zahl(gw)} Erhabene)`});continue}
  if(je===null)o.behalten.push({id,name:name(id),n,t:'Kein Preis bekannt. Nicht wegwerfen'});else o.kram.push({id,name:name(id),n,t:`zusammen ca. ${zahl(je*n)} Erhabene`})}
 // Preise mit wenig Handel nach unten
 o.verkaufen.sort((a,b)=>a.duenn-b.duenn||b.summe-a.summe);o.sicher=o.verkaufen.filter(x=>!x.duenn).reduce((a,x)=>a+x.erloes,0);o.unsicher=o.verkaufen.filter(x=>x.duenn).reduce((a,x)=>a+x.erloes,0);return o}
module.exports={berate,RESERVE,DUENN};
