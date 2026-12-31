// Versteht die Zeilen aus dem Spielprotokoll (Client.txt). Nur Stufe und Gebiet, nie der Chat.
// Vor jeder Chatzeile steht # $ % & @ oder ein Name. Systemzeilen beginnen direkt mit „: “, nur die werden gelesen
const GEBIET=/Generating level (\d+) area "([^"]{1,60})"/,STUFE=/\] : (\S{1,40}) \(([^)]{1,60})\) .{0,30}\b(?:Stufe|level) (\d{1,3})\b/i;
const ORTE=[...new Set(require('../daten/kampagne.json').map(k=>k.ort))].sort((a,b)=>b.length-a.length);
function zeile(z){let m=z.match(GEBIET);if(m)return{art:'gebiet',stufe:+m[1],id:m[2],karte:/^Map/.test(m[2]),akt:+(m[2].match(/^G(\d)_/)||[])[1]||null};m=z.match(STUFE);if(m&&+m[3]>=2&&+m[3]<=100)return{art:'stufe',name:m[1],klasse:m[2],stufe:+m[3]};
 const s=(z.match(/\] : (.{3,90})$/)||[])[1];if(s&&/betreten|entered/i.test(s)){const o=ORTE.find(x=>s.toLowerCase().includes(x.toLowerCase().replace(/^(das|die|der) /,'')));if(o)return{art:'ort',ort:o}}return null}
// Alles in einem Textstueck, in Reihenfolge
const lies=t=>t.split(/\r?\n/).map(z=>zeile(z.trimEnd())).filter(Boolean);
const PFADE=['Program Files (x86)/Steam/steamapps/common/','Program Files/Steam/steamapps/common/','SteamLibrary/steamapps/common/','Steam/steamapps/common/','Games/Steam/steamapps/common/','Games/SteamLibrary/steamapps/common/','Steam Library/steamapps/common/','Spiele/Steam/steamapps/common/','Spiele/SteamLibrary/steamapps/common/','Program Files (x86)/Grinding Gear Games/','Program Files/Grinding Gear Games/','Grinding Gear Games/','Games/','Spiele/'].flatMap(p=>['C','D','E','F','G','H'].map(l=>`${l}:/${p}Path of Exile 2/logs/Client.txt`));
module.exports={zeile,lies,PFADE};
