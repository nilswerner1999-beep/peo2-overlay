// Umschmieden (Liga „Conquerors of Wraeclast“): Ein Material setzt eine Schmiedespur an die Stelle eines Werts deiner Wahl.
// An der Umschmiedewerkbank werden alle Spuren zu neuen, bruechigen Werten. Pro Teil geht das nur einmal.
// Grenzen aus den Spieldaten: normale Spuren nur bis Itemstufe 64, aufwertende bis 35, groessere bringen Werte ab Stufe 35, perfekte ab 50
const C=require('./craft'),P=require('./pool'),T=require('../daten/texte.json');
const MAT={waffe:{auf:'crimson-copper',n:'crimson-iron',g:'sanguine-iron',p:'sovereign-iron'},ruestung:{auf:'crimson-leather',n:'scarlet-hide',g:'incurable-hide',p:'undying-hide'},schmuck:{auf:'crimson-silver',n:'vermilion-gold',g:'auric-gold',p:'eternal-gold'}};
const gruppe=it=>['ring','amulett'].includes(it.slot)?'schmuck':['helm','koerper','handschuhe','stiefel','guertel'].includes(it.slot)?'ruestung':it.slot==='waffe'?'waffe':it.art==='Quiver'?'waffe':it.slot==='nebenhand'?'ruestung':null;
const name=id=>T.waehrung[id]||id;
// Diese Werte sind nie Schrott, auch wenn die Gewichtung sie nicht kennt. Ohne Attribute oder gesenkte Anforderungen koennte man das Teil nicht mehr tragen
const FEST=/resist|physical damage|attack speed|movement speed|increased armour|increased evasion|energy shield|to armour|to evasion|spirit|attack skills|attribute|to (strength|dexterity|intelligence)/i;
function plan(it,g,preis,{ich=true}={}){if(!it?.slot||!/Selten/.test(it.seltenheit||''))return{fehler:'Umschmieden geht nur bei seltenen Teilen.'};if(it.verderbt||it.gespiegelt)return{fehler:'Daran lässt sich nichts mehr ändern.'};
 if(it.mods.some(m=>m.bruechig)||/\(fractured\)|Brüchiger Gegenstand/i.test(it.roh||''))return{fehler:'Das Teil hat schon einen brüchigen Wert. Umschmieden geht nur einmal.'};
 const gr=gruppe(it),p=P.pool(it);if(!gr||!p)return{fehler:'Für diese Basis habe ich keine Tabelle.'};
 const stufe=it.ilvl<=64?'n':'g',min=stufe==='n'?0:35,id=MAT[gr][stufe],ex=preis(id);
 const belegt=new Set(it.mods.filter(m=>m.ref).map(m=>m.ref.toLowerCase())),seite={P:[],S:[]},gewS={P:[],S:[]},wg=C.gew(it,p.typ);
 for(const x of p.gruppen){if(!seite[x.s]||x.best.l<min||x.w.some(w=>belegt.has(w.n)))continue;seite[x.s].push(x.w.reduce((a,w)=>a+C.modWert(w,g,it,ich),0));gewS[x.s].push(wg(x))}
 const top=Object.fromEntries(['P','S'].map(s=>[s,Math.max(0,...seite[s])])),gesamt=Math.max(top.P,top.S);if(!gesamt)return{fehler:'Für diese Basis habe ich keine Tabelle.'};
 const wert=m=>m.key&&g[m.key]?C.modWert({key:m.key,wert:m.wert},g,it,ich):0;
 const schlecht=it.mods.filter(m=>['P','S'].includes(m.art)&&!/entweiht/i.test(m.zeile||'')&&!FEST.test(m.ref||'')&&wert(m)<top[m.art]*.25);
 if(!schlecht.length)return{fehler:'Kein Wert ist so schwach, dass sich der Tausch lohnt.'};
 const marken=schlecht.map(m=>{const l=seite[m.art],gw=gewS[m.art],ges=gw.reduce((a,b)=>a+b,0),c=ges?l.reduce((a,v,i)=>a+(v>=top[m.art]*.45&&v>=gesamt*.15?gw[i]:0),0)/ges:0;return{t:m.text,seite:m.art==='P'?'Präfix':'Suffix',chance:c}});
 const mind=1-marken.reduce((a,m)=>a*(1-m.chance),1);
 return{name:it.name,slot:it.slot,ilvl:it.ilvl,mat:{id,n:name(id),preis:ex},anzahl:marken.length,kosten:ex===null?null:ex*marken.length,marken,mind}}
// Auf-Werten: nur ganz am Anfang der Kampagne
const aufwerten=it=>{const gr=gruppe(it||{});return gr&&/Selten/.test(it.seltenheit||'')&&it.ilvl<=35&&!it.verderbt?name(MAT[gr].auf):null};
// Ein Satz je Material: worauf, bis wohin, was kommt heraus
const AUF={waffe:'Waffen und Köcher',ruestung:'Rüstung und Gürtel',schmuck:'Ringe und Amulette'},BLUT={'bloodvial-of-komaki':'eine Waffe','bloodvial-of-eldra':'ein Rüstungsteil','bloodvial-of-rithva':'einen Ring oder ein Amulett','bloodvial-of-sevira':'einen Gürtel oder ein Amulett'};
const wofuer=id=>{for(const [g,m] of Object.entries(MAT))for(const [a,i] of Object.entries(m))if(i===id)return a==='auf'?`${AUF[g]}: hebt einen guten Wert um eine Stufe. Nur bis Itemstufe 35.`:`${AUF[g]}: tauscht einen schlechten Wert aus. ${{n:'Nur bis Itemstufe 64.',g:'Geht auf jeder Itemstufe, der neue Wert ist mindestens mittelgut.',p:'Geht auf jeder Itemstufe, der neue Wert ist mindestens gut. Nur für fast perfekte Teile, sonst verkaufen.'}[a]}`;return BLUT[id]?`Für ${BLUT[id]}: tauscht ein Suffix gegen einen besonderen Wert, den es nur so gibt. Welcher kommt, ist Zufall.`:id==='raw-bloodstone'?'Juwelen: tauscht einen schlechten Wert aus.':null};
module.exports={wofuer,MAT,plan,gruppe,aufwerten,name};
