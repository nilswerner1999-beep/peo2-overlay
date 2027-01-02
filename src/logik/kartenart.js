// Was ist eine Karte, und welche Stufe hat sie? Nur was man mit einem Wegstein oeffnet, hat eine Kartenstufe (Gebietsstufe minus 64).
// Die Verwelkte Weide (Karaffe des Wahnsinns), Hildas Lager und reine Boss-Arenen heissen im Protokoll auch „Map…“, sind aber keine Karten
const KEINE=/Hideout|TownMap|^Map_|^MapUberBoss_(?:Delirium|Ritual|Monolith|FallenStar|Divinity)|_Quest$/;
const istKarte=(id,n)=>!KEINE.test(id||'')&&(/^Map/.test(id)||n>=65&&/^(Conquerors_|ExpeditionLogBook|IncursionTemple)/.test(id));
// null: hat keine Kartenstufe, auch wenn das Gebiet Stufe 79 ist (Tempel, Logbuecher, feste Orte)
const OHNE=/^Map(?:UberBoss_(?!\w*Citadel$)|Mothersoul|Unique|VoidReliquary|LeaguePortal)/;
const tier=(id,n)=>istKarte(id,n)&&/^(Map|Conquerors_\w+_Endgame)/.test(id)&&!OHNE.test(id)&&n>=65?Math.min(16,n-64):null;
module.exports={istKarte,tier,KEINE};
