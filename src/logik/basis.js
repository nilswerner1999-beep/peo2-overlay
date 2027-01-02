// Ist das eine gute Craft-Basis, egal ob fuer dich? Nutzt nur, was am Item steht, plus eine Liste gefragter Basen.
const T=require('../daten/texte.json');const L=require('../daten/craftbasen.json');const {MARKT,marktSlot}=require('./werte');
const A=new Set(L.a),B=new Set(L.b),CH=new Set(L.chance),NIE=new Set(L.nie);// chance: nur Basen, deren Unique die Sphaere wirklich machen kann. Boss-Beute kann sie nie
// gesperrt: Basen, bei denen das Spiel die Sphaere bei dir schon abgelehnt hat
const chancen=(en,uniques,gesperrt=[])=>CH.has(en)&&!gesperrt.includes(en)?uniques.filter(x=>x.b===en&&!x.c&&!NIE.has(x.n)):[];
const SCHMUCK=new Set(['ring','amulett','guertel']);
const ziel=it=>['Wand','Staff'].includes(it.art)?80:82; // ab hier sind alle Spitzenstufen moeglich
const fassMax=it=>it.zweihand||it.slot==='koerper'?2:1;
// Zwei gleiche Runen fasst das Spiel in einer Zeile zusammen (+36 % sind zweimal +18 %). Zaehlt, wie viele Fassungen wirklich belegt sind.
const STUFEN=[[/^#% to (Fire|Cold|Lightning) Resistance$/i,[10,14,18,22]],[/^# to maximum Life$/i,[30,60,75,90]],[/^# to maximum Mana$/i,[20,30,40,50]],[/^#% increased (Physical Damage|Armour.*|Evasion.*|Energy Shield)$/i,[14,16,18,20]],[/^Adds # to # Fire Damage$/i,[5,9,14.5,18.5]],[/^Adds # to # Cold Damage$/i,[4,8,12,18]],[/^Adds # to # Lightning Damage$/i,[5.5,10.5,15.5,20.5]]];
function belegt(it){const l=it.runen||[];if(!l.length||l.length>=it.fassungen)return Math.min(l.length,it.fassungen||l.length);let n=0;for(const m of l){const s=STUFEN.find(([r])=>r.test(m.ref||''));
  // Unbekannte Zeile: lieber keine freie Fassung versprechen als eine falsche
  if(!s)return it.fassungen;n+=s[1].some(v=>Math.abs(v-m.wert)<.01)?1:s[1].some(v=>s[1].some(w=>Math.abs(v+w-m.wert)<.01))?2:it.fassungen}return Math.min(it.fassungen,n)}
const name=en=>Object.entries(T.uniques).find(([,x])=>x===en)?.[0]||en;
const STARK=/increased physical damage$|to level of all|increased movement speed$|to spirit$|increased spirit$|increased maximum life$|to maximum life$|increased spell damage$|critical damage bonus$|increased attack speed$|increased armour$|increased evasion rating$|increased energy shield$/i;
// uniques: aktuelle Preisliste (n, b, div, z, c)
// kampagne: nur Basen melden, die auch unbearbeitet gefragt sind (zusaetzliche Fassung, ueber 20 % Qualitaet, bruechiger Spitzenmodifikator)
function pruefe(it,uniques=[],kampagne=false,gesperrt=[]){if(!it?.slot||it.verderbt||it.gespiegelt||/Einzigartig/.test(it.seltenheit)||!it.basisRein)return null;
 const en=it.basisEn||T.basen[it.basisRein],normal=/Normal/.test(it.seltenheit),magisch=/Magisch/.test(it.seltenheit),selten=/Selten/.test(it.seltenheit),schmuck=SCHMUCK.has(it.slot);
 const gut=A.has(en),ok=B.has(en),z=ziel(it),hoch=it.ilvl>=z,gruende=[];let punkte=0,tun='',art='basis';const g=MARKT[marktSlot(it)]||{};
 const fass=!schmuck&&it.fassungen>fassMax(it),qual=!schmuck&&it.qualitaet>20;
 if(fass)gruende.push(`Außergewöhnlich: ${it.fassungen} Fassungen, normal sind höchstens ${fassMax(it)}`);if(qual)gruende.push(`Außergewöhnlich: ${it.qualitaet} % Qualität, normal sind höchstens 20 %`);
 const aussen=fass||qual;if(aussen)punkte+=selten?1:2;
 const spitze=m=>(m.art==='P'||m.art==='S')&&m.level&&m.level<=2&&((g[m.key]||0)>=2.5||STARK.test(m.ref||''));
 const bruch=it.mods.filter(m=>m.bruechig&&spitze(m)),top=it.mods.filter(m=>!m.bruechig&&spitze(m));
 if(bruch.length){punkte+=hoch?3:2;gruende.push(`Brüchiger Spitzenmodifikator: ${bruch.map(m=>m.text).join(', ')}. Er bleibt beim Craften immer erhalten`)}
 if(magisch&&top.length&&hoch){punkte+=2;gruende.push(`Magisch mit Spitzenmodifikator: ${top.map(m=>m.text).join(', ')}`)}
 if(!punkte&&!hoch){}else if(gut){punkte+=1;gruende.push('Eine der gefragtesten Basen ihrer Art')}else if(ok)gruende.push('Ordentliche Basis, aber nicht die beste ihrer Art');
 if(hoch&&(punkte||(normal||magisch)&&(ok||schmuck))){gruende.push(`Itemstufe ${it.ilvl}: Alle Spitzenstufen sind möglich`);if((normal||magisch)&&(gut||schmuck))punkte+=1}
 else if(punkte)gruende.push(`Itemstufe ${it.ilvl}: Für alle Spitzenstufen bräuchte es ${z}, das drückt den Preis`);
 // Seltene Items ohne bruechigen Spitzenmodifikator taugen kaum als Basis: Ihre Modifikatoren wird man nicht los
 let stufe=punkte>=3&&hoch?'ja':punkte>=1&&(aussen||bruch.length||hoch&&!selten)?'vielleicht':null;
 let chance=null;if(normal&&CH.has(en)){const l=chancen(en,uniques,gesperrt),u=l.filter(x=>x.div>=1&&(x.z||0)>=5).sort((a,b)=>b.div-a.div)[0];if(u){chance={en,name:name(u.n),div:u.div,andere:[...new Set(l.filter(x=>x.n!==u.n).map(x=>name(x.n)))]};if(!stufe){stufe='vielleicht';art='chance'}}}
 if(!stufe||kampagne&&!aussen&&!bruch.length)return null;if(kampagne)chance=null;
 if(art!=='chance')tun=bruch.length?'Nicht verwerten. Im Markt nach demselben brüchigen Modifikator suchen und etwas darunter anbieten.':stufe==='ja'?'Unberührt lassen und so verkaufen: Bastler zahlen für die saubere Basis. Selbst craften lohnt nur mit Plan.':'Preis im Markt ansehen. Ab etwa 5 Erhabenen Sphären einstellen, sonst verwerten.';
 return{stufe,art,gruende,tun,chance,titel:art==='chance'?'Vielleicht: Basis für ein teures einzigartiges Item':stufe==='ja'?'Sehr gute Craft-Basis':'Vielleicht: Craft-Basis'}}
// Anleitung fuer die Sphaere der Moeglichkeiten. wert und sphaere in Erhabenen. Die echte Trefferquote veroeffentlicht GGG nicht, deshalb steht hier nur, ab wann es sich lohnen wuerde
function chanceWeg(c,taste){const z=(x,n=0)=>x.toLocaleString('de-DE',{maximumFractionDigits:n}),v=c.sphaere?Math.floor(c.wert/c.sphaere):0;
 return{schritte:[['Weiß lassen','Keine andere Sphäre benutzen. Es klappt nur bei normalen Items. Nimm eine Basis mit hoher Itemstufe: Ob sie zählt, darüber sind sich die Quellen uneinig.'],
  ['Sphäre der Möglichkeiten holen',`${c.sphaere?`Im Währungsmarkt ca. ${z(c.sphaere,1)} Erhabene. `:''}Oder 10 Scherben der Möglichkeiten sammeln: Die gibt es, wenn du einzigartige Items beim Händler entzauberst.`],
  ['Benutzen','Rechtsklick auf die Sphäre, dann Linksklick auf das Item. Meldet das Spiel „Gegenstand kann nicht seltener werden“, geht es mit dieser Basis nicht. Die Sphäre behältst du dann. Klick unten auf „Geht nicht“, dann schlage ich sie nie wieder vor.'],
  ['Ergebnis',`Treffer: ${c.andere?.length?`${c.name} oder ${c.andere.join(', ')}`:c.name}. Dann ${taste} drücken und verkaufen. Daneben: Item und Sphäre sind weg.`]],
  rat:v?`Lohnt sich nur, wenn mindestens 1 von ${z(v)} Versuchen trifft. Die echte Quote veröffentlicht GGG nicht, bei sehr teuren Teilen zählten Spieler über 1.000 Versuche je Treffer. Sicherer ist: Sphäre für ca. ${z(c.sphaere,1)} Erhabene verkaufen.`:'Reines Glücksspiel: Die Trefferquote veröffentlicht GGG nicht.'}}
module.exports={chancen,chanceWeg,pruefe,ziel,A:L.a,B:L.b,CHANCE:L.chance,fassMax,belegt};
