// Welches Teil bringt beim Austausch am meisten? Vergleicht jedes Teil mit dem, was auf deiner Stufe realistisch ist.
const T=require('../daten/texte.json');const {W,SLOTNAME,RES,refVon,refIch}=require('./werte');const U=require('./urteil');const C=require('./craft');const P=require('./pool');const H=require('./trade');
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
  aus.push({slot,name:SLOTNAME[slot],teil:it.name,quote,wunsch:wunsch.map(x=>x.t),...links(slot,char,liga,budget)})}
 return aus.sort((a,b)=>a.quote-b.quote)}
// Welche Verteidigung traegst du? Danach richtet sich, welche Ruestung ueberhaupt in Frage kommt.
function verteidigung(char){const s={ruestung:0,ausweichen:0,schild:0};for(const i of Object.values(char.ausruestung))for(const k in s)s[k]+=(i?.kopf?.[k]||0)*(k==='schild'?3:1);return Object.entries(s).sort((a,b)=>b[1]-a[1])[0][0]}
// Bewertete Suche: Die Handelsseite rechnet jeden Fund mit deinen Gewichten durch und stellt den besten nach oben.
const IMPL=['alleres','feuer','kaelte','blitz','chaos','leben','mana'];
const proEinheit=(char,slot)=>{const g=char.gewichte,o={};const rest=U.bedarf({...char,ausruestung:{...char.ausruestung,[slot]:null}});const voll=Object.fromEntries(rest.map(r=>[r.k,r.fehlt<=3]));
 for(const k of Object.keys(W)){if(DEF.includes(k)||!g[k]||voll[k])continue;o[k]=g[k]/refIch(k,slot)}const e=['feuer','kaelte','blitz'].reduce((a,k)=>a+(o[k]||0),0);if(e)o.alleres=e;const at=['staerke','geschick','intelligenz'].reduce((a,k)=>a+(o[k]||0),0);if(at)o.alleattr=at;return o};
// Nur Werte, die es auf diesem Platz gibt. Die Seite nimmt hoechstens etwa 30 Filter an
function gewichtet(it,slot,char){const w=proEinheit(char,slot);const ziel={...it,ilvl:Math.max(60,char.stufe)};const l=Object.entries(w).filter(([k])=>statId(k)).map(([k,v])=>({k,v,max:P.besterWert(ziel,k)||0})).filter(x=>x.max).sort((a,b)=>b.v*b.max-a.v*a.max).slice(0,11);
 const gr=Math.max(...l.map(x=>x.v*x.max),1e-9);const f=l.map(x=>({...x,gw:Math.round(x.v*x.max/gr*100/x.max*100)/100})).filter(x=>x.gw>0);const fl=[];
 for(const x of f){fl.push([statId(x.k),x.gw]);if(x.k==='flachEle')for(const r of ['adds # to # cold damage to attacks','adds # to # lightning damage to attacks'])if(idVon[r])fl.push([idVon[r],x.gw]);if(['ring','amulett','guertel'].includes(it.slot)&&IMPL.includes(x.k))fl.push([statId(x.k).replace('explicit.','implicit.'),x.gw])}
 const je=Object.fromEntries(f.map(x=>[x.k,x.gw]));const jetzt=Object.entries(it.werte).reduce((a,[k,v])=>a+(je[k]||0)*v,0);
 return{filter:fl,jetzt}}
// muss: Werte, die der Fund auf jeden Fall haben soll
function links(slot,char,liga,budget,muss=[]){const it=char.ausruestung[slot];const ohne=k=>Math.max(0,(char.attribute[k]||0)-(it.werte[k]||0)-(it.runenWerte?.[k]||0));
 const f={type_filters:{filters:{category:{option:H.KAT[it.art]},rarity:{option:'nonunique'}}},req_filters:{filters:{lvl:{max:char.stufe},str:{max:ohne('staerke')},dex:{max:ohne('geschick')},int:{max:ohne('intelligenz')}}},trade_filters:{filters:{price:{option:'exalted',max:budget}}}};
 const url=(stats,sort)=>'https://www.pathofexile.com/trade2/search/poe2/'+encodeURIComponent(liga)+'?q='+encodeURIComponent(JSON.stringify({query:{status:{option:'securable'},stats,filters:f},sort}));
 const und={type:'and',filters:muss.filter(m=>statId(m.k)).map(m=>({id:statId(m.k),value:{min:m.min},disabled:false}))};
 if(slot==='waffe'){const jetzt=it.kopf.dps||0;f.equipment_filters={filters:{dps:{min:Math.round(Math.max(jetzt*1.15,dpsZiel(char.stufe)))}}};return{link:url([und],{price:'asc'}),billig:null}}
 if(slot==='stiefel'&&!muss.some(m=>m.k==='tempo')&&char.gewichte.tempo)und.filters.push({id:statId('tempo'),value:{min:Math.max(10,it.werte.tempo||0)},disabled:false});
 if(['helm','koerper','handschuhe','stiefel'].includes(slot)){const d=verteidigung(char);f.equipment_filters={filters:{[{ruestung:'ar',ausweichen:'ev',schild:'es'}[d]]:{min:Math.round(Math.max((it.kopf[d]||0)*.75,refVon(d,slot)*Math.pow(Math.min(80,char.stufe)/80,1.3)*.35))}}}}
 const g=gewichtet(it,slot,char);if(!g.filter.length)return{link:url([und],{price:'asc'}),billig:null};
 const summe={type:'weight',value:{min:Math.max(1,Math.ceil(g.jetzt*1.1))},filters:g.filter.map(([id,weight])=>({id,value:{weight},disabled:false}))};
 return{link:url([summe,und],{'statgroup.0':'desc'}),billig:url([summe,und],{price:'asc'})}}
module.exports={verteidigung,liste,statId,links,gewichtet};
