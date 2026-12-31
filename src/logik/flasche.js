// Flaeschchen im direkten Vergleich mit dem, das du traegst. Es zaehlt, was beim Trinken wirklich ankommt.
const z=(t,r)=>{const m=t.match(r);return m?parseFloat(m[1].replace(/\.(?=\d{3}\b)/g,'').replace(',','.')):0};
function lies(it){if(it.art!=='Flask')return null;const t=it.roh.replace(/ \(augmented\)/g,'').replace(/(\d)\([\d.,-]+\)/g,'$1');const art=/Regeneriert [\d.,]+ Mana/.test(t)?'mana':/Regeneriert [\d.,]+ Leben/.test(t)?'leben':null;if(!art)return null;
 const f={art,menge:z(t,/Regeneriert ([\d.,]+) (?:Leben|Mana) über/),sek:z(t,/über ([\d.,]+) Sekunde/)||1,braucht:z(t,/Verbraucht ([\d.,]+) von/)||10,max:z(t,/Verbraucht [\d.,]+ von ([\d.,]+)/),hat:z(t,/Hat derzeit ([\d.,]+) Füllung/),sofort:Math.min(100,/^Wiederherstellung wird sofort|^Sofortige Wiederherstellung/m.test(t)?100:z(t,/([\d.,]+)% der Wiederherstellung wird sofort/)),
  niedrig:z(t,/([\d.,]+)% mehr Wiederherstellung, wenn/),kill:z(t,/([\d.,]+)% Chance, eine Füllung zu erhalten/),proSek:z(t,/([\d.,]+) Füllungen pro Sekunde/),kostet:z(t,/Entfernt bei Nutzung ([\d.,]+)%/)};if(!f.menge||!f.max)return null;
 f.mal=Math.floor(f.max/f.braucht);f.erste=f.menge*(f.sofort/100+(1-f.sofort/100)*Math.min(1,1/f.sek));f.vorrat=f.mal*f.menge*(1+f.kill/200+f.proSek*.8);f.wert=f.menge*(1+f.niedrig/250);return f}
// Prozent besser als das alte. Beim Leben zaehlt die erste Sekunde am meisten, beim Mana auch, wie lange es reicht
function vergleiche(n,a){const g=n.art==='leben'?[.6,.2,.2]:[.45,.25,.3],q=(x,y)=>Math.min(3,x/y);return Math.round(((g[0]*q(n.erste*(1+n.niedrig/250),a.erste*(1+a.niedrig/250))+g[1]*q(n.wert,a.wert)+g[2]*q(n.vorrat,a.vorrat))-1-(n.kostet-a.kostet)/300)*100)}
const kom=x=>String(Math.round(x*10)/10).replace('.',',');
function unterschiede(n,a,fuell){const N=n.art==='leben'?'Leben':'Mana',b=[],s=[],d=(x,y,t,min=1)=>{const v=Math.round(x-y);if(Math.abs(v)>=min)(v>0?b:s).push({t:`${v>0?'+':'−'}${Math.abs(v)} ${t}`})};
 d(n.menge,a.menge,`${N} pro Schluck`);d(n.erste,a.erste,`${N} in der ersten Sekunde`);d(n.mal,a.mal,'Schlucke, bis es leer ist');d(n.sofort,a.sofort,'% davon sofort');d(n.niedrig,a.niedrig,`% mehr, wenn dein ${N} niedrig ist`);d(n.kill,a.kill,'% Chance auf eine Füllung pro Gegner');
 if(n.kostet!==a.kostet){const x=n.kostet||a.kostet,andere=n.art==='leben'?'Mana':'Leben',m=Math.round((n.kostet?n:a).menge*x/100);(n.kostet?s:b).push({t:n.kostet?`−${m} ${andere} bei jedem Schluck`:`+${m} ${andere}, weil der Schluck nichts mehr kostet`})}return{b,s}}
const NAME={leben:'Lebensfläschchen',mana:'Manafläschchen'};
module.exports={lies,vergleiche,unterschiede,NAME};
