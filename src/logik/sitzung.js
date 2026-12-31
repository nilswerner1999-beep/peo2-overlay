// Was ist seit dem Start passiert? Karten mit Dauer, Tode, Aufstiege. Baut daraus die Meldungen fuer die Insel. Lebt nur im Speicher
const O=require('../daten/orte.json');
const ort=id=>{const x=O[id];return x?{name:x[0],boss:x[1]===1,ruhe:x[1]===2}:{name:null,boss:false,ruhe:/Hideout|[Tt]own/.test(id||'')}};
const dauer=ms=>{const s=Math.round(ms/1000);return s>=3600?`${Math.floor(s/3600)}:${String(Math.floor(s%3600/60)).padStart(2,'0')} Stunden`:`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')} Minuten`};
// Ab welcher Charakterstufe eine Fertigkeitengemme der Stufe 1 bis 20 geht (Spieldaten 1.0)
const GEMME=[1,3,6,10,14,18,22,26,31,36,41,46,52,58,64,66,72,78,84,90];
const gemStufe=l=>GEMME.filter(x=>x<=l).length;
module.exports=(jetzt=Date.now)=>{const S={start:null,karten:[],tode:0,von:null,bis:null};let a=null,ruheSeit=null;
 // Zeit in der Stadt oder im Versteck zaehlt nicht zur Karte
 const zeit=k=>k.zeit+(k.seit?jetzt()-k.seit:0),halt=()=>{if(a?.seit){a.zeit+=jetzt()-a.seit;a.seit=null}};
 return{S,ort,
  gebiet(e){S.start??=jetzt();const o=ort(e.id);if(e.karte&&!o.ruhe){const key=e.id+'|'+(e.saat||e.stufe);if(a&&a.key===key){a.seit??=jetzt();return{zurueck:true}}halt();a={key,name:o.name||'Karte',stufe:e.stufe,boss:o.boss,zeit:0,seit:jetzt(),tode:0,gemeldet:false};S.karten.push(a);if(S.karten.length>200)S.karten.shift();return{neu:a,nr:S.karten.length}}
   const war=a&&a.seit?a:null;halt();if(o.ruhe&&war&&!war.gemeldet&&war.zeit>=45e3){war.gemeldet=true;return{fertig:war,dauer:dauer(war.zeit),nr:S.karten.length}}return{ruhe:o.ruhe,name:o.name}},
  tod(){S.start??=jetzt();S.tode++;if(a?.seit)a.tode++;return S.tode},stufe(n){S.start??=jetzt();S.von??=n-1;S.bis=n},
  stand(){const k=S.karten.filter(x=>zeit(x)>=45e3),m=k.length?k.reduce((x,y)=>x+zeit(y),0)/k.length:0;return S.start?{seit:S.start,lauf:dauer(jetzt()-S.start),karten:S.karten.length,schnitt:m?dauer(m):null,tode:S.tode,stufen:S.bis?S.bis-S.von:0,letzte:S.karten.slice(-5).reverse().map(x=>({name:x.name,stufe:x.stufe,dauer:dauer(zeit(x)),tode:x.tode}))}:null}}};
Object.assign(module.exports,{ort,dauer,GEMME,gemStufe});
