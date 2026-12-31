// Einzigartige Teile, die dein Build ausdruecklich verlangt. Ihr Sondereffekt steht in keinem Punktwert, deshalb darf kein Vergleich sie rauswerfen
const T=require('../daten/texte.json');const BU=require('./build');const DE={};for(const [d,e] of Object.entries(T.uniques))DE[e]??=d;
function namen(char){const b=BU.von(char);if(!b)return new Set();const jetzt=BU.stufe(b,BU.lv(char)),n=(jetzt.kaufen||[]).map(k=>DE[k.n]||k.n);
 for(const s of b.stufen){if(s.ab<=char.stufe||s===jetzt)for(const z of s.schritte||[])if(z[2]?.einzig)n.push(z[2].einzig)}return new Set(n)}
// Plaetze, auf denen so ein Teil steckt
const plaetze=char=>{const n=namen(char);return n.size?Object.entries(char.ausruestung||{}).filter(([,i])=>i&&/Einzigartig/.test(i.seltenheit||'')&&n.has(i.name)).map(([k])=>k):[]};
module.exports={namen,plaetze};
