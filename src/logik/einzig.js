// Englischer Name eines Einzigartigen. Manche deutschen Namen gibt es doppelt („Atziris Verachtung“ ist ein Speer und ein Helm), dann entscheidet die Art
const T=require('../daten/texte.json');
const art=it=>T.art[it?.basisRein]||T.art[it?.basis]||(it?.slot==='helm'?'Helmet':null)||it?.art||null;
const en=it=>T.doppel?.[it?.name]?.[art(it)]||T.uniques[it?.name]||it?.name;
module.exports={en,art,bild:it=>T.doppel?.[it?.name]&&art(it)?`${it.name}#${art(it)}`:null};
