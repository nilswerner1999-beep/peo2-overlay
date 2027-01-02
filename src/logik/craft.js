// Craft-Plan fuer genau dieses Item. GGG veroeffentlicht keine Haeufigkeiten: gerechnet wird mit den Messungen der Community, wie in der Werkstatt (haeufig.js).
const {refIch:refStart,marktSlot}=require('./werte');const P=require('./pool');const T=require('../daten/texte.json');
const {gewicht}=require('./haeufig');const WK=/Sword|Axe|Mace|Bow|Spear|Flail|Quarterstaff|Warstaff|Dagger|Claw|Talisman/;
// Gewicht eines Werts: alle Stufen, die auf dieser Itemstufe gehen. Der Rang zaehlt von der hoechsten Stufe aller Itemstufen
function gew(it,typ){const voll=new Map((P.pool({...it,ilvl:100})?.gruppen||[]).map(x=>[x.s+x.g,x.stufen.length])),waffe=it.slot==='waffe'&&WK.test(typ||'');return x=>{const n=Math.max(voll.get(x.s+x.g)||0,x.stufen.length);return x.stufen.reduce((a,m,i)=>a+gewicht(x.g,n-i,{waffe,slot:it.slot,text:m.t.join(' '),n}),0)}}
const anteil=l=>{const t=l.reduce((a,x)=>a+x.w0,0);return t?l.filter(x=>x.gut).reduce((a,x)=>a+x.w0,0)/t:0};
const nameVon=id=>T.waehrung[id]||id;
function modWert(w,g,it,ich){const refVon=k=>ich?refStart(k,it.slot):P.refFuer(it,k);if(w.key==='alleres')return ['feuer','kaelte','blitz'].reduce((a,k)=>a+(g[k]||0)*w.wert/refVon(k,it.slot),0);if(w.key==='alleattr')return ['staerke','geschick','intelligenz'].reduce((a,k)=>a+(g[k]||0)*w.wert/refVon(k,it.slot),0);
 if(!w.key||!g[w.key])return 0;if(w.lokal)return g[w.key]*w.lokal*.4;return g[w.key]*Math.min(1.2,w.wert/refVon(w.key,it.slot))}
function vorhanden(it,p){const n=new Set();for(const m of it.mods)if(m.ref)n.add(m.ref.toLowerCase());return x=>x.w.every(w=>n.has(w.n))||(x.w.length===1&&n.has(x.w[0].n))}
function ziele(it,g,ich){const p=P.pool(it);if(!p)return null;const hat=vorhanden(it,p),zu=P.gesperrt(it,p);const top=Object.values(g).sort((a,b)=>b-a).slice(0,5).reduce((a,b)=>a+b,0);const grenze=Math.max(.01,top*.04);const o={P:[],S:[]},wg=gew(it,p.typ);for(const x of p.gruppen){if(hat(x)||zu(x))continue;const v=x.w.reduce((a,w)=>a+modWert(w,g,it,ich),0);o[x.s].push({...x,v,w0:wg(x)})}
 for(const s of ['P','S']){o[s].sort((a,b)=>b.v-a.v);const b=o[s][0]?.v||0;o[s].forEach(x=>x.gut=x.v>=b*.45&&x.v>=grenze)}return{...o,typ:p.typ}}
const art=it=>/Selten/.test(it.seltenheit)?'rare':/Magisch/.test(it.seltenheit)?'magic':/Normal/.test(it.seltenheit)?'normal':null;
function offen(it){const r=art(it);if(it.verderbt||it.gespiegelt||!r)return{P:0,S:0};return{P:Math.max(0,3-it.prae),S:Math.max(0,3-it.suf)}}
// Was waere mit den besten erreichbaren Modifikatoren drin?
function potenzial(it,g){const z=ziele(it,g);if(!z)return null;const f=offen(it);return ['P','S'].reduce((a,s)=>a+z[s].slice(0,f[s]).reduce((b,x)=>b+x.v,0),0)}

// Anteil brauchbarer Modifikatoren unter allem, was auf die freien Plaetze kommen kann
function chance(it,g){const z=ziele(it,g);if(!z)return 0;const f=offen(it);const l=[...(f.P?z.P:[]),...(f.S?z.S:[])];return anteil(l)}
// Wie oft landet das Item ueber der Schwelle, wenn man alle freien Plaetze mit Orbs fuellt? 3000 feste Probelaeufe.
function erfolg(it,g,roh,ideal,schwelle){const z=ziele(it,g);if(!z)return 0;const f=offen(it);const n=f.P+f.S;if(!n)return 0;let x=12345;const r=()=>(x=(x*1103515245+12345)%2147483648)/2147483648;let ok=0;
 for(let i=0;i<3000;i++){let s=roh;const frei={...f},weg=new Set();for(let k=0;k<n;k++){const l=[];for(const a of ['P','S'])if(frei[a])for(const y of z[a])if(!weg.has(a+y.g))l.push([a,y]);if(!l.length)break;let q=r()*l.reduce((t,[,c])=>t+c.w0,0),j=0;while(j<l.length-1&&(q-=l[j][1].w0)>0)j++;const [a,y]=l[j];weg.add(a+y.g);frei[a]--;s+=y.v*(.6+.4*r())}
  if(s/ideal*100>=schwelle)ok++}
 return ok/3000}
function plan(it,g,zweck,m,preis,tausch){ // m = Marktergebnis {roh, ideal, schwelle}
 const z=ziele(it,g,zweck==='ich'),r=art(it);if(!z||!r||!it.slot)return{fehler:'Für diese Basis habe ich keine Mod-Tabelle.'};
 if(it.verderbt)return{fehler:'Verderbt: Das Item lässt sich nicht mehr verändern.'};
 const f=offen(it),S=[];const ex=id=>preis(id);const kost=id=>{const e=ex(id);return e===null?null:e};
 const add=(id,t,x={})=>S.push({n:typeof id==='string'?nameVon(id):id.map(nameVon).join(' + '),kosten:(typeof id==='string'?[id]:id).reduce((a,i)=>{const k=kost(i);return a===null||k===null?null:a+k},0),tausch:(typeof id==='string'?[id]:id).map(i=>tausch?.(i)).filter(Boolean),t,...x});
 const seite=s=>s==='P'?'Präfix':'Suffix';const ch=s=>anteil(z[s]);
 const essenzen=stufe=>P.M.ess.filter(e=>e.n.startsWith(stufe+' ')&&e.z[z.typ]!==undefined).map(e=>{const mod=P.M.mods[e.z[z.typ]];const w=P.wirkung(mod,z.typ);return{...e,mod,s:mod.s,v:w.reduce((a,x)=>a+modWert(x,g,it,zweck==='ich'),0),da:z[mod.s].every(x=>x.g!==mod.g),text:mod.t.map(P.de).join(', '),k:kost(e.id)}}).filter(e=>e.v>0&&!e.da).sort((a,b)=>b.v-a.v);
 const greater=it.ilvl>=44;
 if(r==='normal'){add('transmute','Macht die Basis magisch (1 Modifikator). Danach F4: Ist der Modifikator unbrauchbar, nimm eine andere Basis.');}
 if(r==='normal'||(r==='magic'&&it.prae+it.suf<2))add(greater&&(ex('greater-orb-of-augmentation')??9)<2?'greater-orb-of-augmentation':'aug','Füllt den zweiten Platz des magischen Items.');
 if(r!=='rare'){const e=essenzen('Greater').filter(e=>f[e.s]>0||r==='normal').slice(0,3);if(e.length){const b=e.find(x=>x.k!==null&&x.k<15)||e[0];add(b.id,`Macht es selten und gibt garantiert: ${b.text}.`+(e.length>1?` Alternativen: ${e.filter(x=>x!==b).map(x=>`${nameVon(x.id)} (${x.text})`).join('; ')}.`:''),{chance:1});f[b.s]=Math.max(0,f[b.s]-1);z[b.s]=z[b.s].filter(x=>x.g!==b.mod.g)}else add('regal','Macht es selten und gibt einen zufälligen Modifikator dazu.')}
 let frei=f.P+f.S;if(r!=='rare')frei=Math.min(frei,3);
 const unnuetz=it.mods.filter(x=>(x.art==='P'||x.art==='S')&&!(x.key&&g[x.key])&&!/resist|physical damage|attack speed|armour|evasion|energy shield/i.test(x.ref||''));
 if(frei>0){const cP=ch('P'),cS=ch('S');const alle=(f.P?z.P:[]).concat(f.S?z.S:[]);const cA=anteil(alle);
  const gr=ex('greater-exalted-orb'),no=ex('exalted')??1;const orb=it.ilvl>=35&&gr!==null&&gr<12&&frei<=3?'greater-exalted-orb':'exalted';
  const oT=orb==='greater-exalted-orb'?'Die größere Version lässt nur Modifikatoren ab Stufe 35 zu, die schwachen Stufen fallen weg.':'';
  const bess=f.P&&f.S?(cP>cS*1.6?'P':cS>cP*1.6?'S':null):null;
  if(bess){const om=bess==='P'?'omen-of-sinistral-exaltation':'omen-of-dextral-exaltation';const k=ex(om);const c=bess==='P'?cP:cS;
   if(k!==null&&k<(c/cA-1)*30)add([om,orb],`Das Omen erzwingt ein ${seite(bess)}. ${oT}`,{chance:c});else add(orb,`Fügt einen zufälligen Modifikator hinzu. ${oT} Mit ${nameVon(om)} wäre es sicher ein ${seite(bess)} (trifft ${oft(c)}), das lohnt hier aber kaum.`,{chance:cA})}
  else add(orb,`Fügt einen zufälligen Modifikator hinzu. ${oT}`,{chance:cA});
  if(frei>1)S.at(-1).t+=` Bis zu ${frei}-mal möglich. Nach jeder Sphäre F4 drücken und nur bei einem guten Treffer weitermachen.`;
  const kn=/waffe/.test(it.slot)||z.typ==='Quiver'?'jawbone':/ring|amulett|guertel/.test(it.slot)?'collarbone':'rib';const kid=(it.ilvl<=64&&(ex('gnawed-'+kn)??99)<(ex('preserved-'+kn)??99)?'gnawed-':'preserved-')+kn;
  if(ex(kid)!==null)add(kid,'Alternative für einen der freien Plätze: entweihter Modifikator, am Seelenbrunnen wählst du einen von drei. Nur einmal pro Item.',{alt:true,chance:Math.min(.95,1-(1-cA)**3)})}
 else if(r==='rare'){
  if(unnuetz.length&&unnuetz.length<=2){const s=unnuetz[0].art;const e=essenzen('Perfect').slice(0,2);if(e.length){const om=s==='P'?'omen-of-sinistral-crystallisation':'omen-of-dextral-crystallisation';const nr=it.mods.filter(x=>x.art===s).length;const c1=unnuetz.filter(x=>x.art===s).length/nr;add(e[0].id,`Entfernt einen zufälligen Modifikator und gibt garantiert: ${e[0].text}. Ohne Omen triffst du zu ${Math.round(unnuetz.length/(it.prae+it.suf)*100)} % einen der schwachen Modifikatoren, mit ${nameVon(om)} zu ${Math.round(c1*100)} %.`)}}
  else if(unnuetz.length>2)return{fehler:`Alle Plätze sind belegt und ${unnuetz.length} Modifikatoren sind schwach. Hier lohnt kein Orb mehr.`}}
 if(it.kopf.ruestung||it.kopf.ausweichen||it.kopf.schild||it.waffe){if((it.qualitaet||0)<20)add(it.waffe?'whetstone':'scrap',`Qualität auf 20 % (jetzt ${it.qualitaet||0} %). Nur, wenn du das Item behältst oder teuer verkaufst.`,{alt:true});if(!it.fassungen)add('artificers','Runenfassung einbauen, dann passende Rune. Nur, wenn du es behältst.',{alt:true})}
 const plus=['P','S'].reduce((a,s)=>a+z[s].slice(0,s==='P'?f.P:f.S).reduce((b,x)=>b+x.v,0),0);
 const jetzt=Math.round(Math.min(100,m.roh/m.ideal*100)),max=Math.round(Math.min(100,(m.roh+plus)/m.ideal*100));const wurf=S.find(x=>!x.alt&&x.chance!==undefined&&x.chance<1);const mies=wurf&&wurf.chance<.12;const sieg=zweck==='markt'&&r==='rare'&&f.P+f.S?erfolg(it,g,m.roh,m.ideal,m.schwelle):null;const knapp=max<m.schwelle+10;const lohnt=!knapp&&!mies&&(sieg===null||sieg>=.25||jetzt>=m.schwelle);
 const haupt=S.filter(x=>!x.alt&&x.kosten!==null).reduce((a,x)=>a+x.kosten,0);const alleK=haupt*(f.P+f.S);
 return{name:it.name,basis:it.basis,ilvl:it.ilvl,zweck,jetzt,max,lohnt,frei:{P:f.P,S:f.S},schritte:S,kosten:haupt,
  ziele:['P','S'].filter(s=>(s==='P'?f.P:f.S)>0).map(s=>({seite:seite(s),chance:ch(s),l:z[s].filter(x=>x.gut).slice(0,5).map(x=>x.best.t.map(P.de).join(' + '))})),
  rat:mies?`Trifft selten: im Schnitt ${Math.round(1/wurf.chance)} Versuche für einen guten Modifikator${wurf.kosten?`, rund ${Math.round(wurf.kosten/wurf.chance)} Erhabene`:''}. Das lohnt nicht.`:zweck==='markt'?(lohnt?(jetzt>=m.schwelle?`Das Item ist schon jetzt verkaufbar. Jede Sphäre ist eine Wette: Schau zuerst im Markt, was es ohne Craften bringt.`:sieg!==null?`Geschätzt ${oft(sieg)} wird daraus ein verkaufbares Item, Einsatz bis ca. ${Math.round(alleK)} Erhabene. Schau vorher im Markt, ob so ein Item mehr bringt.`:`Mit Glück wird es verkaufbar. Schau vorher im Markt, was so ein Item bringt.`):!knapp&&sieg!==null?`Lohnt nicht: Geschätzt nur ${oft(sieg)} wird daraus ein verkaufbares Item, bei bis zu ${Math.round(alleK)} Erhabene Einsatz.`:`Lohnt nicht: Selbst wenn jede Sphäre trifft, reicht es nicht für einen guten Preis.${it.ilvl<75?` Bei Itemstufe ${it.ilvl} sind die Spitzenstufen gesperrt.`:''} Spar dir die Sphären.`):`Beim Leveln ersetzt du Teile schnell. Für ein eigenes Item reichen 1 bis 3 einfache Sphären, teures Craften lohnt erst in Maps.`,
  stopp:'Aufhören, sobald eine Sphäre danebengeht und kein Platz mehr frei ist. Chaossphären und Vaalsphären hier nicht benutzen: Chaos kann den besten Modifikator entfernen, Vaal verderbt das Item endgültig.'}}
const oft=x=>x>=.9?'fast immer':x>=.6?'meistens':x>=.4?'etwa jedes zweite Mal':`etwa jedes ${Math.max(3,Math.round(1/Math.max(x,.01)))}. Mal`;
module.exports={gew,erfolg,chance,plan,potenzial,ziele,offen,modWert,art};
