// Zweiter Installer, gleiches Programm: startet auf Englisch und mit dem Schemen-Build. Updates kommen vom selben Ort wie bei allen anderen
const b=require('../package.json').build;
module.exports={...b,directories:{output:'dist-en'},extraResources:[{from:'werkzeug/start-en.json',to:'start.json'}],nsis:{...b.nsis,artifactName:'PoE2-Overlay-English-Setup.exe'}};
