// Wie oft triffst du? Rechnet mit Stufe, Geschick, Ausruestung und Baum. Treffgenauigkeit zaehlt damit nur so viel, wie sie wirklich an Schaden bringt.
const B=require('./baum');
// Ausweichwert normaler Monster je Stufe (Path of Building 2)
const AUSW=[24,30,36,43,49,56,63,70,77,84,91,98,105,113,120,128,136,144,152,160,168,176,185,193,202,211,220,229,238,247,257,266,276,286,296,306,316,326,337,347,358,369,380,391,403,414,426,438,449,462,474,486,499,511,524,537,551,564,578,591,605,619,634,648,663,677,692,708,723,738,754,770,786,803,819,836,853,870,887,905,923,941,959,977,996,1015,1034,1053,1073,1093,1113,1133,1154,1174,1195,1217,1238,1260,1282,1304];
const cache=new WeakMap();
function ausBaum(char){const b=char.belegt;if(b&&cache.has(b))return cache.get(b);const o={proz:0,plus:0};for(const id of b||[])for(const z of B.K[id]?B.knoten(id,char.klasse).s:[]){let m;if(m=z.match(/^(\d+)% (increased|reduced) (?:Melee )?Accuracy Rating(?: with (?:Melee|Two Handed)[\w ]*)?$/i))o.proz+=(/red/i.test(m[2])?-1:1)*m[1];else if(m=z.match(/^\+(\d+) to Accuracy Rating$/i))o.plus+=+m[1]}if(b)cache.set(b,o);return o}
const teil=i=>(i?.werte?.genauigkeit||0)+(i?.runenWerte?.genauigkeit||0);
// Gesamtwert ohne den Platz „ohne“, dazu ein Zusatz
function wert(char,ohne,zusatz=0){const b=ausBaum(char);let s=6*(char.stufe||1)+6*(char.attribute?.geschick||0)+b.plus+zusatz;for(const [k,i] of Object.entries(char.ausruestung||{}))if(k!==ohne)s+=teil(i);return s*(1+b.proz/100)}
// Etwas strenger als ein normaler Gegner direkt vor dir: 20 % mehr Ausweichwert, 3 Meter Abstand
const ABSTAND=1-.9*(3-2)/7;
const quote=(a,st)=>{const e=AUSW[Math.min(99,Math.max(0,st-1))]*1.2,x=a*ABSTAND;return Math.max(.05,Math.min(1,1.25*x/(x+.3*e)))};
const chance=(char,ohne,zusatz)=>quote(wert(char,ohne,zusatz),char.stufe||1);
module.exports={wert,chance,quote,AUSW};
