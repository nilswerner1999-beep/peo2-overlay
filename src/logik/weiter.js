// Urteile fuer alles ausser Ausruestung, und: was tun mit Items, die keiner braucht?
const T=require('../daten/texte.json');const B=require('./baum');
const GEFAHR=/durchdringt|schadens als extra|zu allen widerst|weniger wiederh|sind verflucht|stehlen bei/i;
// Was bringt das Zerlegen oder Entzaubern wirklich? 1 Stueck je 5 % Qualitaet, 1 Handwerkerscherbe je Fassung, Splitter je nach Seltenheit.
const {ZAUBER}=require('./werte');const qualOrb=it=>it.waffe||it.slot==='waffe'?(ZAUBER.has(it.art)?'etcher':'whetstone'):'scrap';
const splitter=(ex,orb,s)=>{const a=ex(orb),b=ex(s);const v=Math.min(a===null?Infinity:a/10,b===null?Infinity:b);return Number.isFinite(v)?v:0};
// Ab diesem Wert in Erhabenen lohnt es sich, ein Teil extra dafuer mitzunehmen. Karte und Filter nutzen dieselbe Grenze.
// Einzelne Scherben liegen darunter: Erst 10 ergeben eine Sphaere, die man tauschen kann.
const abWert=()=>.5;
// Liegt es schon im Inventar, ist eine Scherbe trotzdem besser als etwas Gold
const GO=require('./goldwert');const besserAlsGold=it=>GO.gut(it)?.5:.15;
// Was du wirklich bekommst: Scherben nicht in Bruchteile von Erhabenen umrechnen
const ertrag=x=>/^\d+× [^+]*[Ss]cherbe/.test(x.e)&&!/\+/.test(x.e)?`${x.e}, 10 davon sind 1 Sphäre`:x.v>=.05?`${x.e}, ca. ${x.v.toLocaleString('de-DE',{maximumSignificantDigits:2})} Erhabene`:x.e;
function verwerte(it,ex){const w=[];if(!it.slot)return{haupt:{t:'Beim Händler verkaufen',e:'Gold',text:'Gold',v:0},sonst:[],wert:0};const N=T.waehrung,q=['ring','amulett','guertel'].includes(it.slot)?0:it.qualitaet||0,st=q/5,f=it.fassungen||0;const zahl=x=>x.toLocaleString('de-DE',{maximumFractionDigits:0});
 if(f||q){const n=Math.floor(st),rest=q%5;w.push({t:'Zerlegen an der Werkbank',e:[q?(n?`${zahl(n)}${rest?` bis ${n+1}`:''}× ${N[qualOrb(it)]}`:`vielleicht 1× ${N[qualOrb(it)]}`):'',f?`${f}× ${N['artificers-shard']}`:''].filter(Boolean).join(' + '),v:st*(ex(qualOrb(it))||0)+f*splitter(ex,'artificers','artificers-shard')})}
 if(/Selten/.test(it.seltenheit)){const n=it.prae+it.suf>=6?2:1;w.push({t:'Entzaubern beim Händler',e:`${n}× ${N['regal-shard']}`,v:n*splitter(ex,'regal','regal-shard')})}
 if(/Einzig/.test(it.seltenheit))w.push({t:'Entzaubern beim Händler',e:`1× ${N['chance-shard']}`,v:splitter(ex,'chance','chance-shard')});
 if(/Magisch/.test(it.seltenheit))w.push({t:'Entzaubern beim Händler',e:`1× ${N['transmutation-shard']}`,v:splitter(ex,'transmute','transmutation-shard')});
 w.sort((a,b)=>b.v-a.v);const h={t:'Beim Händler verkaufen',e:'Gold',v:0};const wert=w[0]?.v||0;
 // Gold nur, wenn sonst fast nichts herauskommt
 const viel=GO.gut(it);if(viel)h.e=h.text='viel Gold';if(!w.length||wert<besserAlsGold(it))w.unshift(h);else w.push(h);for(const x of w)x.text??=ertrag(x);return{haupt:w[0],sonst:w.slice(1),wert}}
// Uebersicht mit aktuellen Preisen
function uebersicht(ex){const N=T.waehrung,l=[];const z=(was,gibt,v,wo)=>l.push({was,gibt,v,wo});const W='Werkbank',H='Händler';
 for(const [n,o] of [['Rüstungsteil','scrap'],['Waffe','whetstone'],['Zauberwaffe','etcher']])if(ex(o)!==null)for(const q of [20,10,5])z(`${n} mit ${q} % Qualität`,`${q/5}× ${N[o]}`,q/5*ex(o),W);
 z('Einzigartiges Item',`1× ${N['chance-shard']}`,splitter(ex,'chance','chance-shard'),H);z('Seltenes Item mit 6 Modifikatoren',`2× ${N['regal-shard']}`,2*splitter(ex,'regal','regal-shard'),H);z('Anderes seltenes Item',`1× ${N['regal-shard']}`,splitter(ex,'regal','regal-shard'),H);z('Je Fassung',`1× ${N['artificers-shard']}`,splitter(ex,'artificers','artificers-shard'),W);z('Magisches Item',`1× ${N['transmutation-shard']}`,splitter(ex,'transmute','transmutation-shard'),H);
 return l.sort((a,b)=>b.v-a.v)}
function sonstiges(it,char){const a=it.art,mods=it.mods;const roll=mods.filter(m=>m.roll!==null);const r=roll.length?roll.reduce((x,m)=>x+m.roll,0)/roll.length:null;
 if(a==='Jewel'){const p=mods.map(m=>({m,w:B.textWert((m.ref||'').replace(/#/g,()=>Math.abs(m.wert)),require('./skills').sicht(char))}));const s=p.reduce((x,y)=>x+y.w,0);const gut=p.filter(x=>x.w>4);
  return{ich:{status:s>=25?'gruen':s>=12?'gelb':'grau',titel:s>=25?'Für dich gut, einsetzen':s>=12?'Für dich brauchbar':'Bringt dir wenig',warn:[],besser:gut.map(x=>({t:x.m.text})),schlechter:p.filter(x=>x.w<=4).map(x=>({t:x.m.text+' (nützt dir kaum)'}))},markt:/Selten/.test(it.seltenheit)&&mods.length>=3?{p:null,status:'gelb',titel:'Preis prüfen: seltene Juwelen sind gefragt',gut:[],schwach:[]}:{p:null,status:'grau',titel:'Meist wenig wert',gut:[],schwach:[]}}}
 if(a==='Flask'||a==='Charm'){const top=mods.length&&mods.every(m=>m.level&&m.level<=2);return{ich:{status:top||(r??0)>.75?'gelb':'grau',titel:a==='Flask'?(top?'Starkes Fläschchen':'Normales Fläschchen'):top?'Starke Phiole':'Normale Phiole',warn:it.erfordert.stufe>char.stufe?[`Erst ab Stufe ${it.erfordert.stufe}`]:[],besser:mods.filter(m=>m.level&&m.level<=2).map(m=>({t:`${m.text} (Stufe ${m.level}, nahe am Maximum)`})),schlechter:mods.filter(m=>!m.level||m.level>2).map(m=>({t:`${m.text}${m.level?` (Stufe ${m.level}, 1 wäre das Beste)`:''}`}))},markt:top&&it.ilvl>=80?{p:null,status:'gelb',titel:'Preis prüfen',gut:[],schwach:[]}:{p:null,status:'grau',titel:'Kaum handelbar: nimm die höchste Basis, die du tragen kannst',gut:[],schwach:[]}}}
 if(a==='Map'){const g=mods.filter(m=>GEFAHR.test(m.text));return{ich:{status:g.length>1?'rot':g.length?'gelb':'gruen',titel:g.length>1?'Vorsicht, gefährliche Modifikatoren':g.length?'Machbar, ein gefährlicher Modifikator':'Gut spielbar',warn:g.map(m=>m.text),besser:[],schlechter:mods.filter(m=>!g.includes(m)).map(m=>({t:m.text}))}}}
 if(a==='TowerAugment')return{markt:{p:null,status:'gelb',titel:'Preis prüfen: Tafeln sind handelbar',gut:mods.map(m=>({t:m.text})),schwach:[]}};
 return{grund:/Gemme/.test(it.seltenheit)?'Für diese Gemme gibt es keinen Kurs im Währungsmarkt.':/Quest/.test(it.seltenheit+it.klasse)?'Quest-Item: behalten.':'Dafür gibt es gerade keinen Kurs. Klick auf „Handelsseite“ und vergleich die Angebote.'}}
module.exports={abWert,splitter,uebersicht,verwerte,sonstiges};
