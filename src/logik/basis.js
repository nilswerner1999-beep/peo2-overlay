// Ist das eine gute Craft-Basis, egal ob fuer dich? Nutzt nur, was am Item steht, plus eine Liste gefragter Basen.
const T=require('../daten/texte.json');const L=require('../daten/craftbasen.json');const {MARKT,marktSlot}=require('./werte');
const A=new Set(L.a),B=new Set(L.b),CH=new Set(L.chance);const SCHMUCK=new Set(['ring','amulett','guertel']);
const ziel=it=>['Wand','Staff'].includes(it.art)?80:82; // ab hier sind alle Spitzenstufen moeglich
const fassMax=it=>it.zweihand||it.slot==='koerper'?2:1;
const name=en=>Object.entries(T.uniques).find(([,x])=>x===en)?.[0]||en;
const STARK=/increased physical damage$|to level of all|increased movement speed$|to spirit$|increased spirit$|increased maximum life$|to maximum life$|increased spell damage$|critical damage bonus$|increased attack speed$|increased armour$|increased evasion rating$|increased energy shield$/i;
// uniques: aktuelle Preisliste (n, b, div, z, c)
function pruefe(it,uniques=[]){if(!it?.slot||it.verderbt||it.gespiegelt||/Einzigartig/.test(it.seltenheit)||!it.basisRein)return null;
 const en=T.basen[it.basisRein],normal=/Normal/.test(it.seltenheit),magisch=/Magisch/.test(it.seltenheit),selten=/Selten/.test(it.seltenheit),schmuck=SCHMUCK.has(it.slot);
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
 let chance=null;if(normal&&CH.has(en)){const u=uniques.filter(x=>x.b===en&&!x.c&&x.div>=1&&(x.z||0)>=5).sort((a,b)=>b.div-a.div)[0];if(u){chance={name:name(u.n),div:u.div};if(!stufe){stufe='vielleicht';art='chance'}}}
 if(!stufe)return null;
 if(art!=='chance')tun=bruch.length?'Nicht verwerten. Im Markt nach demselben brüchigen Modifikator suchen und etwas darunter anbieten.':stufe==='ja'?'Unberührt lassen und so verkaufen: Bastler zahlen für die saubere Basis. Selbst craften lohnt nur mit Plan.':'Preis im Markt ansehen. Ab etwa 5 Erhabenen Sphären einstellen, sonst verwerten.';
 return{stufe,art,gruende,tun,chance,titel:art==='chance'?'Vielleicht: Basis für ein teures einzigartiges Item':stufe==='ja'?'Sehr gute Craft-Basis':'Vielleicht: Craft-Basis'}}
module.exports={pruefe,ziel,A:L.a,B:L.b,CHANCE:L.chance,fassMax};
