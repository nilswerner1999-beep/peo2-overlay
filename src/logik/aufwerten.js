// Welches Teil bringt beim Austausch am meisten? Vergleicht jedes Teil mit dem, was auf deiner Stufe realistisch ist.
const T=require('../daten/texte.json');const {W,SLOTNAME,RES,refVon,refIch}=require('./werte');const U=require('./urteil');const C=require('./craft');const P=require('./pool');const H=require('./trade');
const DEF=['ruestung','ausweichen','schild','dps'];
const idVon={};for(const [n,[ref]] of Object.entries(T.mods)){const id=T.ids[n];if(id&&id.startsWith('explicit.'))idVon[ref.toLowerCase()]??=id}
const HAND={alleres:idVon['#% to all elemental resistances'],alleattr:idVon['# to all attributes'],seltenheit:T.ids['#% erhöhte seltenheit gefundener gegenstände']};
const statId=k=>HAND[k]||(W[k]?.[2]||[]).map(r=>idVon[r.toLowerCase()]).find(Boolean)||null;
// Zaehlt der Schaden der Waffe ueberhaupt? Bei Kreaturen und Zaubern nicht, dort zaehlt, was draufsteht
const schlaegt=char=>(char.gewichte?.dps||0)>0;
const dpsZiel=st=>650*Math.pow(Math.min(80,st)/80,1.6)*.8;
function liste(char,liga,budget){const aus=[],fest=require('./fest').plaetze(char);
 for(const [slot,it] of Object.entries(char.ausruestung)){if(!it||!it.slot||fest.includes(slot))continue;
  // Widerstaende zaehlen nur, soweit sie ohne dieses Teil noch fehlen
  const rest=U.bedarf({...char,ausruestung:{...char.ausruestung,[slot]:null}});const g={...char.gewichte};for(const r of rest)if(r.fehlt<=0)g[r.k]=0;
  let jetzt,soll,wunsch=[];
  if(slot==='waffe'&&schlaegt(char)){jetzt=it.kopf.dps||0;soll=dpsZiel(char.stufe)*(it.art==='Bow'?.85:1);wunsch=[{t:`Mindestens ${Math.round(Math.max(jetzt*1.15,soll))} Schaden pro Sekunde`}]}
  else{const mods=Object.fromEntries(Object.entries(it.werte).filter(([k])=>!DEF.includes(k)));jetzt=U.punkte(mods,g,slot,char).sum;
   const leer={...it,mods:[],prae:0,suf:0,ilvl:char.stufe,seltenheit:'Selten',verderbt:false,gespiegelt:false};const z=C.ziele(leer,g,true);if(!z)continue;
   const gut=y=>y.key&&!y.lokal&&!DEF.includes(y.key);const w=[...z.P.filter(x=>x.w.some(gut)).slice(0,3),...z.S.filter(x=>x.w.some(gut)).slice(0,3)].filter(x=>x.v>0);soll=w.reduce((a,x)=>a+x.v,0)*.6;
   wunsch=w.sort((a,b)=>b.v-a.v).filter((x,i,l)=>l.findIndex(z=>z.w.find(gut).key===x.w.find(gut).key)===i).slice(0,5).map(x=>{const y=x.w.find(gut),min=Math.max(1,Math.floor(y.wert*.6));const n={alleres:['Alle Elementarwiderstände','%'],alleattr:['Alle Attribute','']}[y.key]||[W[y.key][0],W[y.key][3]||''];return{k:y.key,min,t:`${n[0]} ab ${min}${n[1]?' '+n[1]:''}`}})}
  if(!soll)continue;const quote=Math.round(Math.min(100,jetzt/soll*100));
  aus.push({slot,name:SLOTNAME[slot],teil:it.name,quote,wunsch:wunsch.filter(x=>!x.k||!((it.werte?.[x.k]||0)>=x.min)).map(x=>x.t),...links(slot,char,liga,budget)})}
 return aus.sort((a,b)=>a.quote-b.quote)}
// Welche Verteidigung traegst du? Danach richtet sich, welche Ruestung ueberhaupt in Frage kommt.
function verteidigung(char){const s={ruestung:0,ausweichen:0,schild:0};for(const i of Object.values(char.ausruestung))for(const k in s)s[k]+=(i?.kopf?.[k]||0)*(k==='schild'?3:1);if(char.vorlage==='Bogen')s.ausweichen+=1;return Object.entries(s).sort((a,b)=>b[1]-a[1])[0][0]}
// Was du tragen kannst. Achtung: Setzt man ein Attribut-Limit, wirft die Handelsseite alle Teile raus, die dieses Attribut gar nicht verlangen.
// Darum nur begrenzen, wenn das Teil das Attribut sicher verlangt und du davon wirklich zu wenig hast. Schmuck, Koecher und Guertel verlangen nie Attribute
const BED=require('../daten/bedarf.json'),TNAME={Warstaff:'Quarterstaff',TrapTool:'Trap'},HAUPT={ruestung:'str',ausweichen:'dex',schild:'int'};
function tragbar(char,art,ohne,vert){const f={lvl:{max:char.stufe}},K=[['str','staerke'],['dex','geschick'],['int','intelligenz']];const st=Math.min(80,char.stufe),hoechst=l=>[1,2,3].map(i=>Math.max(0,...(l||[]).filter(x=>x[0]<=st).slice(-3).map(x=>x[i])));
 if(['Helmet','Body Armour','Gloves','Boots'].includes(art)){const h=HAUPT[vert||verteidigung(char)],i=K.findIndex(x=>x[0]===h);if(hoechst(BED[art+'|'+h])[i]>ohne(K[i][1]))f[h]={max:ohne(K[i][1])}}
 else{const l=(BED[TNAME[art]||art]||[]).filter(x=>x[0]<=st).slice(-3),n=hoechst(l);K.forEach(([k,a],i)=>{if(l.length&&l.every(x=>x[i+1]>0)&&n[i]>ohne(a))f[k]={max:ohne(a)}})}
 return f}
// Bewertete Suche: Die Handelsseite rechnet jeden Fund mit deinen Gewichten durch und stellt den besten nach oben.
const IMPL=['alleres','feuer','kaelte','blitz','chaos','leben','mana'];
const proEinheit=(char,slot,it)=>{const g=char.gewichte,o={};const rest=U.bedarf({...char,ausruestung:{...char.ausruestung,[slot]:null}});
 // Ein Widerstand zaehlt nur, wenn auch ein sehr guter Fund noch ganz in die Luecke passt. Sonst verspricht die Suche zu viel
 const voll=Object.fromEntries(rest.map(r=>[r.k,r.fehlt<Math.max(15,P.besterWert({...it,ilvl:char.stufe},r.k)||0)]));
 for(const k of Object.keys(W)){if(DEF.includes(k)||!g[k]||voll[k])continue;if(k==='genauigkeit'){const p=g[k]*U.trefferPunkte(char,slot,250,g)/250;if(p>1e-4)o[k]=p;continue}o[k]=g[k]/refIch(k,slot)}const e=['feuer','kaelte','blitz'].reduce((a,k)=>a+(o[k]||0),0);if(e)o.alleres=e;const at=['staerke','geschick','intelligenz'].reduce((a,k)=>a+(o[k]||0),0);if(at)o.alleattr=at;return o};
// Was dein jetziges Teil auf der Karte wert ist, Runen eingerechnet, und was ein Fund mindestens erreichen muss, damit dort „Anziehen“ steht
const huerde=(it,slot,char)=>{const w={...it.werte};for(const [k,v] of Object.entries(it.runenWerte||{}))w[k]=(w[k]||0)+v;return U.punkte(w,char.gewichte,slot,char).sum*(1+(char.schwelle+1)/100)};
// Nur Werte, die es auf diesem Platz gibt. Die Seite nimmt hoechstens etwa 30 Filter an. sicher: Punkte, die der Fund schon durch die verlangte Ruestung mitbringt
function gewichtet(it,slot,char,sicher=0){const w=proEinheit(char,slot,it);const ziel={...it,ilvl:Math.max(60,char.stufe)};const l=Object.entries(w).filter(([k])=>statId(k)).map(([k,v])=>({k,v,max:P.besterWert(ziel,k)||0})).filter(x=>x.max).sort((a,b)=>b.v*b.max-a.v*a.max).slice(0,11);
 const gr=Math.max(...l.map(x=>x.v*x.max),1e-9),f=l.map(x=>({...x,gw:Math.floor(x.v*1e4/gr)/100})).filter(x=>x.gw>0);const fl=[];
 for(const x of f){fl.push([statId(x.k),x.gw]);if(x.k==='flachEle')for(const r of ['adds # to # cold damage to attacks','adds # to # lightning damage to attacks'])if(idVon[r])fl.push([idVon[r],x.gw]);if(['ring','amulett','guertel'].includes(it.slot)&&IMPL.includes(x.k))fl.push([statId(x.k).replace('explicit.','implicit.'),x.gw])}
 return{filter:fl,min:Math.max(1,Math.ceil((huerde(it,slot,char)-sicher)*100/gr))}}
// muss: Werte, die der Fund auf jeden Fall haben soll
function links(slot,char,liga,budget,muss=[]){const it=char.ausruestung[slot];const ohne=k=>Math.max(0,(char.attribute[k]||0)-(it.werte[k]||0)-(it.runenWerte?.[k]||0));
 const f={type_filters:{filters:{category:{option:H.KAT[it.art]},rarity:{option:'nonunique'}}},req_filters:{filters:tragbar(char,it.art,ohne)},trade_filters:{filters:{price:{option:'exalted',max:budget}}}};
 const url=(stats,sort)=>'https://www.pathofexile.com/trade2/search/poe2/'+encodeURIComponent(liga)+'?q='+encodeURIComponent(JSON.stringify({query:{status:{option:'securable'},stats,filters:f},sort}));
 const und={type:'and',filters:muss.filter(m=>statId(m.k)).map(m=>({id:statId(m.k),value:{min:m.min},disabled:false}))};
 // Andere Teile duerfen durch den Tausch nicht ausfallen: fehlende Attribute muss der Fund mitbringen
 for(const k of ['staerke','geschick','intelligenz']){const brauch=Math.max(0,...Object.entries(char.ausruestung).filter(([s,i])=>i&&s!==slot&&(i.erfordert?.[k]||0)<=(char.attribute[k]||0)).map(([,i])=>i.erfordert?.[k]||0));const fehlt=Math.ceil(brauch-ohne(k));if(fehlt>0)und.filters.push({id:statId(k),value:{min:fehlt},disabled:false})}
 if(slot==='waffe'&&schlaegt(char)){const jetzt=it.kopf.dps||0;f.equipment_filters={filters:{dps:{min:Math.ceil(Math.max(jetzt*1.15,dpsZiel(char.stufe)*(it.art==='Bow'?.85:1),char.gewichte.dps?huerde(it,slot,char)*refIch('dps',slot)/char.gewichte.dps:0))}}};return{link:url([und],{price:'asc'}),billig:null}}
 if(slot==='stiefel'&&!muss.some(m=>m.k==='tempo')&&char.gewichte.tempo)und.filters.push({id:statId('tempo'),value:{min:Math.max(10,it.werte.tempo||0)},disabled:false});
 let sicher=0;if(['helm','koerper','handschuhe','stiefel'].includes(slot)){const d=verteidigung(char),min=Math.round(Math.max((it.kopf[d]||0)*.75,refVon(d,slot)*Math.pow(Math.min(80,char.stufe)/80,1.3)*.35));f.equipment_filters={filters:{[{ruestung:'ar',ausweichen:'ev',schild:'es'}[d]]:{min}}};sicher=U.punkte({[d]:min},char.gewichte,slot,char).sum}
 const g=gewichtet(it,slot,char,sicher);if(!g.filter.length)return{link:url([und],{price:'asc'}),billig:null};
 const summe={type:'weight',value:{min:g.min},filters:g.filter.map(([id,weight])=>({id,value:{weight},disabled:false}))};
 return{link:url([summe,und],{'statgroup.0':'desc'}),billig:url([summe,und],{price:'asc'})}}
module.exports={tragbar,verteidigung,liste,statId,links,gewichtet,idVon};
