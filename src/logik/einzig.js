// Englischer Name eines Einzigartigen. Manche deutschen Namen gibt es doppelt („Atziris Verachtung“ ist ein Speer und ein Helm), dann entscheidet die Art
const T=require('../daten/texte.json');
const art=it=>T.art[it?.basisRein]||T.art[it?.basis]||(it?.slot==='helm'?'Helmet':null)||it?.art||null;
const en=it=>T.doppel?.[it?.name]?.[art(it)]||T.uniques[it?.name]||it?.name;
// Gleiche Basis, anderes Aussehen: Der Turnierpanzer ist mit Kaeltewiderstand blau, mit Feuerwiderstand rot. Andere Basen wechseln mit der Stufe
const V=require('../daten/spielbilder.json').v||{};
function variante(it){const v=it&&!/^(Einzigartig|Unique)/.test(it.seltenheit||'')&&Object.hasOwn(V,it.basisRein||'')?V[it.basisRein]:null;if(!v)return null;
 if(typeof v[0]==='number'){const st=it.basisStufe??(it.erfordert?.stufe||0),x=v.filter(n=>n<=st).pop()??v[0];return`${it.basisRein}#${x}`}
 const l=/Implizit[^\n]*\n([^\n]+)/.exec(it.roh||'')?.[1]||'',f=/Reinheit [^\n]*/.exec(it.roh||'')?.[0]||'',t=l+' '+f,x=/Feuer/.test(t)?'Feuer':/Kälte|Eis/.test(t)?'Eis':/Blitz/.test(t)?'Blitz':null;return x&&v.includes(x)?`${it.basisRein}#${x}`:null}
module.exports={en,art,bild:it=>T.doppel?.[it?.name]&&art(it)?`${it.name}#${art(it)}`:variante(it)};
