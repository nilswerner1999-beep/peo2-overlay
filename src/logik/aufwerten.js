// Welches Teil bringt beim Austausch am meisten? Vergleicht jedes Teil mit dem, was auf deiner Stufe realistisch ist.
const T=require('../daten/texte.json');const {W,SLOTNAME,RES,refVon}=require('./werte');const U=require('./urteil');const C=require('./craft');const P=require('./pool');const H=require('./trade');
const DEF=['ruestung','ausweichen','schild','dps'];
const idVon={};for(const [n,[ref]] of Object.entries(T.mods)){const id=T.ids[n];if(id&&id.startsWith('explicit.'))idVon[ref.toLowerCase()]??=id}
const HAND={alleres:idVon['#% to all elemental resistances'],alleattr:idVon['# to all attributes'],seltenheit:T.ids['#% erhöhte seltenheit gefundener gegenstände']};
const statId=k=>HAND[k]||(W[k]?.[2]||[]).map(r=>idVon[r.toLowerCase()]).find(Boolean)||null;
const dpsZiel=st=>650*Math.pow(Math.min(80,st)/80,1.6)*.8;
function liste(char,liga,budget){const aus=[];
 for(const [slot,it] of Object.entries(char.ausruestung)){if(!it||!it.slot)continue;
  // Widerstaende zaehlen nur, soweit sie ohne dieses Teil noch fehlen
  const rest=U.bedarf({...char,ausruestung:{...char.ausruestung,[slot]:null}});const g={...char.gewichte};for(const r of rest)if(r.fehlt<=0)g[r.k]=0;
  let jetzt,soll,wunsch=[];
  if(slot==='waffe'){jetzt=it.kopf.dps||0;soll=dpsZiel(char.stufe);wunsch=[{t:`Mindestens ${Math.round(Math.max(jetzt*1.15,soll))} Schaden pro Sekunde`}]}
  else{const mods=Object.fromEntries(Object.entries(it.werte).filter(([k])=>!DEF.includes(k)));jetzt=U.punkte(mods,g,slot,char).sum;
   const leer={...it,mods:[],prae:0,suf:0,ilvl:char.stufe,seltenheit:'Selten',verderbt:false,gespiegelt:false};const z=C.ziele(leer,g,true);if(!z)continue;
   const gut=y=>y.key&&!y.lokal&&!DEF.includes(y.key);const w=[...z.P.filter(x=>x.w.some(gut)).slice(0,3),...z.S.filter(x=>x.w.some(gut)).slice(0,3)].filter(x=>x.v>0);soll=w.reduce((a,x)=>a+x.v,0)*.6;
   wunsch=w.sort((a,b)=>b.v-a.v).slice(0,5).map(x=>{const y=x.w.find(gut),min=Math.max(1,Math.floor(y.wert*.6));const n={alleres:['Alle Elementarwiderstände','%'],alleattr:['Alle Attribute','']}[y.key]||[W[y.key][0],W[y.key][3]||''];return{k:y.key,min,t:`${n[0]} ab ${min}${n[1]?' '+n[1]:''}`}})}
  if(!soll)continue;const quote=Math.round(Math.min(100,jetzt/soll*100));
  aus.push({slot,name:SLOTNAME[slot],teil:it.name,quote,wunsch:wunsch.map(x=>x.t),link:suche(it,slot,wunsch,char,liga,budget,jetzt,soll)})}
 return aus.sort((a,b)=>a.quote-b.quote)}
// Welche Verteidigung traegst du? Danach richtet sich, welche Ruestung ueberhaupt in Frage kommt.
function verteidigung(char){const s={ruestung:0,ausweichen:0,schild:0};for(const i of Object.values(char.ausruestung))for(const k in s)s[k]+=(i?.kopf?.[k]||0)*(k==='schild'?3:1);return Object.entries(s).sort((a,b)=>b[1]-a[1])[0][0]}
function suche(it,slot,wunsch,char,liga,budget,jetzt,soll){const ohne=k=>(char.attribute[k]||0)-(it.werte[k]||0)-(it.runenWerte?.[k]||0);
 const f={type_filters:{filters:{category:{option:H.KAT[it.art]},rarity:{option:'nonunique'}}},req_filters:{filters:{lvl:{max:char.stufe},str:{max:ohne('staerke')},dex:{max:ohne('geschick')},int:{max:ohne('intelligenz')}}},trade_filters:{filters:{price:{option:'exalted',max:budget}}}};
 const stats=[];
 if(slot==='waffe')f.equipment_filters={filters:{dps:{min:Math.round(Math.max(jetzt*1.15,soll))}}};
 else{const fest=w=>w.k==='tempo'||w.k==='leben';const muss=wunsch.filter(w=>fest(w)&&statId(w.k)),kann=wunsch.filter(w=>!fest(w)&&statId(w.k));if(muss.length)stats.push({type:'and',filters:muss.map(w=>({id:statId(w.k),value:{min:w.k==='tempo'?Math.max(w.min,it.werte.tempo||0):w.min},disabled:false}))});
  if(['helm','koerper','handschuhe','stiefel'].includes(slot)){const d=verteidigung(char);const min=Math.round(Math.max((it.kopf[d]||0)*.75,refVon(d,slot)*Math.pow(Math.min(80,char.stufe)/80,1.3)*.35));f.equipment_filters={filters:{[{ruestung:'ar',ausweichen:'ev',schild:'es'}[d]]:{min}}}}
  if(kann.length)stats.push({type:'count',value:{min:Math.min(2,kann.length)},filters:kann.map(w=>({id:statId(w.k),value:{min:w.min},disabled:false}))})}
 if(!stats.length)stats.push({type:'and',filters:[]});
 return'https://www.pathofexile.com/trade2/search/poe2/'+encodeURIComponent(liga)+'?q='+encodeURIComponent(JSON.stringify({query:{status:{option:'securable'},stats,filters:f},sort:{price:'asc'}}))}
module.exports={verteidigung,liste,statId};
