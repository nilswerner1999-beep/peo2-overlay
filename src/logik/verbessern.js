// Was laesst sich an deiner Ausruestung mit wenig Geld verbessern, ohne sie zu ersetzen?
const T=require('../daten/texte.json');const {SLOTNAME,RES,W}=require('./werte');const U=require('./urteil');const BA=require('./basis');
// Runen fuer Ruestungsteile: [Kennung, ab Stufe, Wert]
const RUNEN={feuer:[['greater-desert-rune',30,18],['desert-rune',15,14],['lesser-desert-rune',0,10]],kaelte:[['greater-glacial-rune',30,18],['glacial-rune',15,14],['lesser-glacial-rune',0,10]],blitz:[['greater-storm-rune',30,18],['storm-rune',15,14],['lesser-storm-rune',0,10]],leben:[['greater-body-rune',30,75],['body-rune',15,60],['lesser-body-rune',0,30]]};
const EISEN=[['greater-iron-rune',30,18],['iron-rune',15,16],['lesser-iron-rune',0,14]];
const RUEST=new Set(['helm','koerper','handschuhe','stiefel','nebenhand']);
// da: Vorrat. Eine vorhandene Rune mit mindestens drei Vierteln der besten Wirkung geht vor
const wahl=(l,st,da={})=>{const b=l.find(x=>x[1]<=st),h=l.find(x=>x[1]<=st&&da[x[0]]>0&&x[2]>=b[2]*.75);return h||b};
// ex: Kennung -> Preis in Erhabenen oder null. quoten: slot -> Prozent aus der Aufwerten-Liste
function liste(char,ex,quoten={},vorrat={},budget=5){const {waffenRune}=require('./ausbau');const da={...vorrat},nimm=r=>{if(da[r[0]]>0)da[r[0]]--;return r};const fehlt=Object.fromEntries(U.bedarf(char).filter(b=>b.k!=='chaos').map(b=>[b.k,b.fehlt]));const aus=[];const n=id=>T.waehrung[id]||id;const summe=l=>l.some(x=>x===null)?null:l.reduce((a,b)=>a+b,0);
 const teile=Object.entries(char.ausruestung).filter(([,i])=>i?.slot&&!i.verderbt&&!i.gespiegelt).sort((a,b)=>(quoten[b[0]]??50)-(quoten[a[0]]??50));
 for(const [slot,it] of teile){const ruest=RUEST.has(it.slot)&&(it.kopf.ruestung||it.kopf.ausweichen||it.kopf.schild),waffe=it.slot==='waffe'&&it.waffe;if(!ruest&&!waffe)continue;
  const leer=Math.max(0,it.fassungen-BA.belegt(it)),neu=Math.max(0,BA.fassMax(it)-it.fassungen);
  for(let i=0;i<leer+neu;i++){const bohren=i>=leer;let r,wirkung,k=null,einheit='';
   if(waffe){const w=waffenRune(it,char.stufe,da,ex,budget);if(!w)break;r=nimm(w.r);wirkung=`+${Math.round(w.plus)} Schaden pro Sekunde`}
   else{k=Object.keys(fehlt).filter(x=>fehlt[x]>0).sort((a,b)=>fehlt[b]-fehlt[a])[0]||'leben';r=nimm(wahl(RUNEN[k],char.stufe,da));if(k!=='leben')einheit=' %';wirkung=`+${r[2]}${einheit} ${W[k][0]}`;if(k!=='leben')fehlt[k]=Math.max(0,fehlt[k]-r[2])}
   aus.push({slot,name:SLOTNAME[slot],teil:it.name,wirkung,k,wert:waffe?0:r[2],ids:[r[0],...(bohren?['artificers']:[])],kosten:summe([ex(r[0]),...(bohren?[ex('artificers')]:[])]),was:`${bohren?`${n('artificers')} (baut eine Fassung ein), dann `:'Freie Fassung: '}${n(r[0])}`,bald:(quoten[slot]??100)<30})}
  if(it.qualitaet<20&&!waffe&&it.kopf.ruestung){const plus=Math.round(it.kopf.ruestung*1.2/(1+it.qualitaet/100)-it.kopf.ruestung);if(plus>=20)aus.push({slot,name:SLOTNAME[slot],teil:it.name,wirkung:`ca. +${plus} Rüstung`,kosten:null,ids:['scrap'],was:`${n('scrap')}: Qualität von ${it.qualitaet||0} auf 20 %${ex('scrap')?` (je Stück ca. ${ex('scrap').toLocaleString('de-DE',{maximumSignificantDigits:2})} Erhabene)`:''}`,bald:(quoten[slot]??100)<30,klein:plus<60||(ex('scrap')||0)>1})}
  if(waffe&&it.qualitaet<20)aus.push({slot,name:SLOTNAME[slot],teil:it.name,wirkung:`bis zu ${20-it.qualitaet} % mehr physischer Grundschaden`,kosten:null,ids:['whetstone'],was:`${n('whetstone')}: Qualität von ${it.qualitaet||0} auf 20 %`,bald:false})}
 const rang=x=>(x.bald?100:0)+(x.klein?50:0)+(x.k&&x.k!=='leben'?0:x.k==='leben'?10:20)+(x.kosten??3);return aus.sort((a,b)=>rang(a)-rang(b))}
// Diese Dinge merkt sich das Tool bei F4 als Vorrat
const NUTZT=new Set(['artificers','scrap','whetstone','etcher',...Object.values(RUNEN).flat().map(x=>x[0]),...EISEN.map(x=>x[0]),'greater-mind-rune','greater-inspiration-rune','greater-body-rune','greater-stone-rune','greater-vision-rune']);
module.exports={wahl,NUTZT,liste,RUNEN,EISEN};
