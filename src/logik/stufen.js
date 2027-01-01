// Wie gut ist ein einzelner Wert? Vergleicht mit allen Stufen, die es fuer diese Basis gibt. Dazu feste Grenzen, ab denen sich ein Blick auf den Preis lohnt.
const P=require('./pool');
const GUT=/resist|maximum life|increased (?:physical|spell) damage|movement speed|to level of all|to spirit|attack speed|adds .* damage|increased (?:armour|evasion|energy shield)|critical damage|rarity|cast speed/i;
const zahlen=t=>[...t.matchAll(/\((-?\d+(?:\.\d+)?)-(-?\d+(?:\.\d+)?)\)|(-?\d+(?:\.\d+)?)/g)].map(m=>m[1]!==undefined?[+m[1],+m[2]]:[+m[3],+m[3]]);
const wort=n=>['','höchste','zweithöchste','dritthöchste'][n]||`${n}. höchste`;
function eine(it,m){if(!m.ref||!['P','S'].includes(m.art))return null;const n=P.norm(m.ref.replace(/#/g,'1')),alle=P.pool({...it,ilvl:100});if(!alle)return null;
 for(const g of alle.gruppen){if(g.s!==m.art)continue;const l=g.stufen.map(s=>({l:s.l,i:s.t.findIndex(t=>P.norm(t)===n),s})).filter(x=>x.i>=0);if(!l.length)continue;
  const w=x=>{const a=zahlen(x.s.t[x.i]);return[a.reduce((q,b)=>q+b[0],0)/a.length,a.reduce((q,b)=>q+b[1],0)/a.length]};
  // Doppelwerte (z. B. Ruestung und Leben zusammen) haben eigene Gruppen. Nur vergleichen, wenn der Wert hineinpasst
  let t=-1;for(let i=l.length-1;i>=0;i--)if(Math.abs(m.wert)>=w(l[i])[0]*.999){t=i;break}if(t<0)continue;if(Math.abs(m.wert)>w(l.at(-1))[1]*1.3)continue;
  const top=l.at(-1),hier=l.filter(x=>x.l<=it.ilvl).at(-1)||l[0];return{text:m.text,rang:l.length-t,von:l.length,max:w(top)[1],maxHier:w(hier)[1],braucht:top.l,stufe:l[t].l,ref:m.ref,wort:wort(l.length-t)}}
 return null}
const alle=it=>it?.slot&&it.basisRein?it.mods.map(m=>eine(it,m)).filter(Boolean):[];
// Was auf dieser Basis wegen der Itemstufe nicht mehr geht. Nur gefragte Werte
function fehlt(it){const a=P.pool({...it,ilvl:100});if(!a)return[];const o=[];for(const g of a.gruppen){const top=g.stufen.at(-1);if(top.l<=it.ilvl||!GUT.test(top.t[0])||g.stufen.length<3)continue;o.push({l:top.l,t:P.de(top.t[0])})}return o.sort((x,y)=>x.l-y.l).slice(0,6)}
const summe=(it,k)=>it.werte[k]||0,res=it=>['feuer','kaelte','blitz'].map(k=>summe(it,k)),dick=it=>res(it).filter(x=>x>=28).length;
// Grenzen aus Loot-Guides, gegen die Mod-Tabellen geprueft. Gibt einen Satz zurueck, wenn das Teil einen Blick auf den Preis wert ist
function grenze(it){if(!it?.slot||it.unidentifiziert||/Einzigartig|Normal/.test(it.seltenheit)||it.verderbt)return null;const l=summe(it,'leben'),r=dick(it),mag=/Magisch/.test(it.seltenheit),v=k=>summe(it,k);
 const alleEle=it.mods.find(m=>/to all elemental resistances/i.test(m.ref||'')&&['P','S'].includes(m.art))?.wert||0;
 if(it.slot==='stiefel'){if(v('tempo')>=30)return`${Math.round(v('tempo'))} % Lauftempo, höchstens möglich sind 35 %`;if(v('tempo')>=25&&l>=80&&r>=2)return'Lauftempo, Leben und zwei Widerstände zusammen'}
 if(it.slot==='ring'){if(l>=120&&r>=1)return`${l} Leben und ein starker Widerstand`;if(alleEle>=12&&(l>=80||r>=1))return'Widerstand gegen alle Elemente und noch ein guter Wert';if(r>=2&&l>=80)return'Zwei starke Widerstände mit Leben'}
 if(it.slot==='amulett'){for(const [k,n] of [['nahkampfStufe','Nahkampf'],['zauberStufe','Zauber'],['projektilStufe','Projektil'],['kreaturStufe','Kreaturen']])if(v(k)>=3)return`+${v(k)} auf alle ${n}-Fertigkeiten, mehr geht nicht`;if(v('wille')>=47)return`${v('wille')} Wille, fast der Höchstwert`}
 if(it.slot==='guertel'&&l>=160)return`${l} Leben, das ist die höchste Stufe`;if(it.slot==='guertel'&&l>=120&&r>=2)return'Viel Leben und zwei starke Widerstände';
 if(it.slot==='koerper'){const d=(it.kopf.ruestung>=900||it.kopf.ausweichen>=900||it.kopf.schild>=350)?1:0;if((l>=180?1:0)+(r>=2?1:0)+d>=(mag?1:3)&&(l>=180||!mag))return mag?`${l} Leben: gute Craft-Basis`:'Viel Leben, zwei Widerstände und hohe Verteidigung'}
 if(['helm','handschuhe'].includes(it.slot)&&l>=120&&r>=2)return'Viel Leben und zwei starke Widerstände';
 if(it.slot==='waffe'){const s=alle(it).find(x=>/^#% increased (Physical|Spell) Damage$/i.test(x.ref)&&x.rang<=2);if(s)return`${s.text}: ${s.wort} Stufe`;const g=alle(it).find(x=>/to level of all/i.test(x.ref)&&x.rang<=1);if(g)return`${g.text}: höchste Stufe`;if((it.dpsArt?.['Physischer Schaden']||0)>=(it.zweihand?450:320))return`${Math.round(it.dpsArt['Physischer Schaden'])} physischer Schaden pro Sekunde`}
 // Magisch: ein einzelner Spitzenwert macht es zur Craft-Basis
 if(mag&&it.ilvl>=75){const t=alle(it).find(x=>x.rang===1&&x.von>=5&&GUT.test(x.ref));if(t)return`${t.text}: höchste Stufe, gesuchte Craft-Basis`}
 return null}
// Ein kurzer Satz zum besten Wert
function bester(it){const l=alle(it).filter(x=>GUT.test(x.ref)&&x.von>=4&&x.rang<=2).sort((a,b)=>a.rang-b.rang);return l[0]?`${l[0].text}: ${l[0].wort} Stufe`:null}
module.exports={eine,alle,fehlt,grenze,bester};
