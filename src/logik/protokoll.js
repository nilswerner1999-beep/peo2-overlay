// Versteht die Zeilen aus dem Spielprotokoll (Client.txt): Stufe, Gebiet, Tode, Belohnungen. Nie der Chat.
// Vor jeder Chatzeile steht # $ % & @ oder ein Name. Systemzeilen beginnen direkt mit „: “, nur die werden gelesen
const GEBIET=/Generating level (\d+) area "([^"]{1,60})"(?: with seed (\d+))?/,STUFE=/\] : (\S{1,40}) \(([^)]{1,60})\) .{0,30}\b(?:Stufe|level) (\d{1,3})\b/i;
const TOD=/\] : (\S{1,40}) (?:has been slain|wurde (?:getötet|erschlagen|besiegt|niedergestreckt|umgebracht))\b/i,PUNKT=/\] : (?!\S+: )[^:]{0,60}(Passiv\S*punkt|Passive Skill Point|Waffensatz\S*punkt)/i;
// Antwort auf „/kills“. Der genaue Wortlaut wechselt mit der Sprache, deshalb nur: Systemzeile, eine Zahl, ein Wort fuers Toeten
const ZAHLZ=/\] : ([^:]{0,80}?)(\d{1,3}(?:[.,\u00a0 ]\d{3})+|\d+)([^:\d]{0,80})$/,TOETEN=/\bkill|getötet|erlegt|besiegt|erschlagen|niedergestreckt|tötung/i;
const zahlZeile=z=>{const m=z.match(ZAHLZ);return m?{n:+m[2].replace(/\D/g,''),text:m[1]+m[3]}:null};
const ORTE=[...new Set(require('../daten/kampagne.json').map(k=>k.ort))].sort((a,b)=>b.length-a.length);
const ORTE_EN=(()=>{const o=require('../daten/englisch-spiel.json').orte;return ORTE.filter(x=>o[x]).map(x=>[o[x],x])})();
// Jede Zeile beginnt mit der Uhrzeit des Spiels. Damit stimmen Dauer und Zahl der Karten auch nach einem Neustart des Overlays
const uhr=z=>{const m=z.match(/^(\d{4})\/(\d\d)\/(\d\d) (\d\d):(\d\d):(\d\d) /);return m?new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5],+m[6]).getTime():null};
const zeile=z=>{const e=lesZeile(z),t=e&&uhr(z);return t?{...e,zeit:t}:e};
// Endgame-Karten heissen nicht alle „Map…“: Seit „Conquerors of Wraeclast“ gibt es Conquerors_…_Endgame, Burgen, Logbuecher und Atziris Tempel. Dieselben Namen kommen in der Kampagne mit kleiner Stufe vor
const istKarte=(id,n)=>!/Hideout|TownMap/.test(id)&&(/^Map/.test(id)||n>=65&&/^(Conquerors_|ExpeditionLogBook|IncursionTemple)/.test(id));
function lesZeile(z){let m=z.match(GEBIET);if(m)return{art:'gebiet',stufe:+m[1],id:m[2],karte:istKarte(m[2],+m[1]),akt:+(m[2].match(/^G(\d)_/)||[])[1]||null,...(m[3]?{saat:m[3]}:{})};m=z.match(STUFE);if(m&&+m[3]>=2&&+m[3]<=100)return{art:'stufe',name:m[1],klasse:m[2],stufe:+m[3]};
 m=z.match(TOD);if(m)return{art:'tod',name:m[1]};if(PUNKT.test(z))return{art:'punkt'};{const q=TOETEN.test(z)&&zahlZeile(z);if(q)return{art:'kills',n:q.n}}
 const s=(z.match(/\] : (.{3,90})$/)||[])[1];if(s&&/betreten|entered/i.test(s)){const o=ORTE.find(x=>s.toLowerCase().includes(x.toLowerCase().replace(/^(das|die|der) /,'')));if(o)return{art:'ort',ort:o};const e=ORTE_EN.find(([x])=>s.toLowerCase().includes(x.toLowerCase().replace(/^the /,'')));if(e)return{art:'ort',ort:e[1]}}return null}
// Alles in einem Textstueck, in Reihenfolge
const lies=t=>t.split(/\r?\n/).map(z=>zeile(z.trimEnd())).filter(Boolean);
const PFADE=['Program Files (x86)/Steam/steamapps/common/','Program Files/Steam/steamapps/common/','SteamLibrary/steamapps/common/','Steam/steamapps/common/','Games/Steam/steamapps/common/','Games/SteamLibrary/steamapps/common/','Steam Library/steamapps/common/','Spiele/Steam/steamapps/common/','Spiele/SteamLibrary/steamapps/common/','Program Files (x86)/Grinding Gear Games/','Program Files/Grinding Gear Games/','Grinding Gear Games/','Games/','Spiele/'].flatMap(p=>['C','D','E','F','G','H'].map(l=>`${l}:/${p}Path of Exile 2/logs/Client.txt`));
module.exports={zahlZeile,uhr,zeile,lies,PFADE};
