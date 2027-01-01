// Craft-Rezepte mit aktuellen Kosten. Was ein fertiges Teil bringt, weiss nur die Handelsseite: Dafuer gibt es eine fertige Suche.
const G=require('./regeln'),A=require('./aufwerten'),W=require('../daten/texte.json').waehrung;
const suche=(liga,o,tragen)=>{const f={type_filters:{filters:{...(o.klasse?{category:{option:o.klasse}}:{}),rarity:{option:o.selt},...(o.ilvl>1?{ilvl:{min:o.ilvl}}:{})}},misc_filters:{filters:{corrupted:{option:'false'}}}};if(tragen)f.req_filters={filters:{lvl:{max:tragen}}};if(o.preis)f.trade_filters={filters:{price:{max:o.preis}}};const PS={feuer:'fire_resistance',kaelte:'cold_resistance',blitz:'lightning_resistance'};const st=[...Object.entries(o.pseudo||{}).map(([k,min])=>['pseudo.pseudo_total_'+PS[k],min]),...Object.entries(o.werte||{}).map(([k,min])=>[A.statId(k),min]),...(o.mods||[]).map(([m,min])=>[A.idVon[m.toLowerCase()],min])].filter(x=>x[0]);
 return'https://www.pathofexile.com/trade2/search/poe2/'+encodeURIComponent(liga)+'?q='+encodeURIComponent(JSON.stringify({query:{status:{option:'securable'},...(o.basis?{type:o.basis}:{}),stats:[{type:'and',filters:st.map(([id,min])=>({id,value:{min}}))}],filters:f},sort:{price:'asc'}}))};
// Was das fertige Teil koennen soll. Damit sucht man, was es kostet, bevor man anfaengt
const FERTIG={resring:{klasse:'accessory.ring',werte:{feuer:20,alleres:8}},tempo:{klasse:'armour.boots',werte:{tempo:30,leben:60,feuer:25}},schwert:{klasse:'weapon.twosword',mods:[['#% increased Physical Damage',135]],werte:{}},abgrund:{klasse:'accessory.ring',werte:{leben:80,feuer:25}},ruestung:{klasse:'armour.chest',werte:{leben:180,feuer:28}},juwel:{klasse:'jewel',werte:{}}};
// Uebliche Preise fertiger Teile laut Craft-Guides zu 1.0, in Erhabenen. Nur eine grobe Richtung
const ETWA={resring:[4,5],tempo:[15,35],abgrund:[40,60]};
// ex: Kennung -> Preis oder null, da: Vorrat {id:n}
function liste({ex,da={},liga='Conquerors of Wraeclast',stufe=80}){return G.rezepte.rezepte.map(z=>{const frei={...da};let kosten=0,offen=0,unklar=false;
 const schritte=z.schritte.map(([t,mats,x])=>({t,x,mats:mats.map(([id,n])=>{const p=ex(id),hab=Math.min(n,Math.max(0,frei[id]||0));frei[id]=(frei[id]||0)-hab;if(p===null)unklar=true;else{kosten+=p*n;offen+=p*(n-hab)}return{id,n,hab,name:W[id],preis:p}})}));
 const alle=schritte.flatMap(s=>s.mats),e=ETWA[z.id]||null,mitte=e?(e[0]+e[1])/2:null;
 return{id:z.id,n:z.n,slot:z.slot,selt:z.selt,start:[...Object.keys(z.werte||{}),...(z.mods||[])].length,fuer:z.fuer,roh:z.roh,stopp:z.stopp,schritte,kosten:unklar&&!kosten?null:kosten,offen,unklar,da:alle.length>0&&alle.every(m=>m.hab>=m.n),teils:alle.some(m=>m.hab>0),etwa:e,
  // Nur zum Verkaufen gerechnet: Material muss deutlich unter dem Erloes liegen, die Basis kommt noch dazu
  lohnt:mitte===null?null:kosten<mitte*.7,eigen:/dich|dein/i.test(z.fuer),basisLink:suche(liga,z),fertigLink:FERTIG[z.id]?suche(liga,{...FERTIG[z.id],ilvl:1,selt:'rare'},/dich|dein/i.test(z.fuer)?stufe:null):null}})
 .sort((a,b)=>(b.da-a.da)||((b.lohnt===true)-(a.lohnt===true))||(b.eigen-a.eigen)||((a.lohnt===false)-(b.lohnt===false)))}
// Passt dieses Teil als Startpunkt fuer ein Rezept?
function passt(it){if(!it?.slot||it.verderbt||it.unidentifiziert)return null;const m=/Magisch/.test(it.seltenheit),n=/Normal/.test(it.seltenheit),phys=it.mods.find(x=>/^#% increased Physical Damage$/i.test(x.ref||'')&&['P','S'].includes(x.art))?.wert||0;let id=null;
 if(m&&it.slot==='stiefel'&&it.werte.tempo>=30)id='tempo';else if(m&&it.slot==='waffe'&&it.zweihand&&/schwert/i.test(it.klasse)&&phys>=135&&it.ilvl>=75)id='schwert';else if(m&&it.slot==='koerper'&&it.werte.leben>=180)id='ruestung';else if(n&&it.slot==='ring'&&it.ilvl>=65&&/Spektralring/.test(it.basis||it.name))id='resring';
 const z=id&&G.rezepte.rezepte.find(x=>x.id===id);return z?{id,n:z.n}:null}
// Warnungen zu genau diesem Teil, damit man nichts verschwendet
function warnungen(it){const o=[],r=it.roh||'';if(it.verderbt)o.push('Verderbt: Daran lässt sich nichts mehr ändern.');if(/^Gespiegelt/m.test(r))o.push('Gespiegelt: Daran lässt sich nichts mehr ändern.');if(/[Ee]ntweiht/.test(r)&&!it.verderbt)o.push('Schon entweiht: Ein zweiter Knochen wäre verschwendet.');
 const n=it.mods.filter(m=>['P','S'].includes(m.art)).length;if(/Selten/.test(it.seltenheit)&&!it.verderbt&&n>=4&&/[Ee]ntweiht/.test(r))o.push('Brüchig machen geht erst ab vier normalen Werten, entweihte zählen nicht mit.');return o}
module.exports={liste,passt,warnungen,suche};
