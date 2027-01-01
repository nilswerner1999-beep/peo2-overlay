// Was ist seit dem Start passiert? Karten mit Dauer, Tode, Aufstiege. Baut daraus die Meldungen fuer die Insel. Lebt nur im Speicher
const O=require('../daten/orte.json');
const ort=id=>{const x=O[id];return x?{name:x[0],boss:x[1]===1,ruhe:x[1]===2}:{name:null,boss:false,ruhe:/Hideout|[Tt]own/.test(id||'')}};
const dauer=ms=>{const s=Math.round(ms/1000);return s>=3600?`${Math.floor(s/3600)}:${String(Math.floor(s%3600/60)).padStart(2,'0')} Stunden`:`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')} Minuten`};
// Ab welcher Charakterstufe eine Fertigkeitengemme der Stufe 1 bis 20 geht (Spieldaten 1.0)
const GEMME=[1,3,6,10,14,18,22,26,31,36,41,46,52,58,64,66,72,78,84,90];
const gemStufe=l=>GEMME.filter(x=>x<=l).length;
// Ab dieser Pause beginnt eine neue Sitzung, etwa nach einem Spielende
const PAUSE=75*60e3;
module.exports=(jetzt=Date.now)=>{const leer=()=>({start:null,karten:[],tode:0,von:null,bis:null,letztes:null});let S=leer(),a=null;
 // Es zaehlt die Uhrzeit aus dem Protokoll. Zeit in der Stadt oder im Versteck gehoert nicht zur Karte
 const uhr=e=>{const t=Number.isFinite(e?.zeit)?e.zeit:jetzt();if(S.letztes&&t-S.letztes>PAUSE){S=leer();a=null}S.letztes=t;S.start??=t;return t};
 const zeit=(k,t=jetzt())=>k.zeit+(k.seit?Math.max(0,t-k.seit):0),halt=t=>{if(a?.seit){a.zeit+=Math.max(0,t-a.seit);a.seit=null}};
 return{get S(){return S},ort,neu(){S=leer();a=null},
  gebiet(e){const t=uhr(e),o=ort(e.id);
   // Unbekanntes Endgame-Gebiet, ohne dass eine Karte laeuft: zaehlt als eigene Karte. Lieber eine zu viel als ein Overlay, das nicht weiss, wo du bist
   if(!o.ruhe&&(e.karte||e.stufe>=65&&!a?.seit&&!/^(C_)?G\d|^Character/.test(e.id||''))){const key=e.id+'|'+(e.saat||e.stufe);if(a&&a.key===key){a.seit??=t;return{zurueck:true}}halt(t);
    // Ueber einen Zwischenhalt zurueck in eine Karte von eben: Sie laeuft weiter
    const i=S.karten.slice(-4).findLast(k=>k.key===key);if(i&&e.saat){S.karten.splice(S.karten.indexOf(i),1);S.karten.push(i);a=i;a.seit=t;return{zurueck:true}}
    // Erst mit der naechsten Karte ist die vorige wirklich fertig: Zwischendurch geht man oft ins Versteck
    const davor=a&&a.zeit>=120e3?a:null;a={key,name:o.name||'Karte',stufe:e.stufe,boss:o.boss,zeit:0,seit:t,tode:0,gemeldet:0};S.karten.push(a);if(S.karten.length>200)S.karten.shift();return{neu:a,nr:S.karten.length,davor,davorDauer:davor?dauer(davor.zeit):null}}
   // Nebengebiete einer Karte (Riss, Abgrund, Boss) zaehlen weiter mit
   if(!o.ruhe&&a?.seit&&e.stufe>=65)return{neben:true,name:o.name};
   const war=a?.seit?a:null;halt(t);if(o.ruhe&&war&&war.zeit-war.gemeldet>=45e3){const erst=!war.gemeldet;war.gemeldet=war.zeit;return{pause:war,erst,dauer:dauer(war.zeit),nr:S.karten.length}}return{ruhe:o.ruhe,name:o.name}},
  tod(e){uhr(e);S.tode++;if(a?.seit)a.tode++;return S.tode},stufe(n,e){uhr(e);S.von??=n-1;S.bis=n},
  stand(){const T=Math.min(jetzt(),(S.letztes||0)+PAUSE),k=S.karten.filter(x=>zeit(x,T)>=45e3),m=k.length?k.reduce((x,y)=>x+zeit(y,T),0)/k.length:0;return S.start?{seit:S.start,lauf:dauer(T-S.start),karten:S.karten.length,schnitt:m?dauer(m):null,schnittMs:m||null,gemessen:k.length,laufMs:T-S.start,tode:S.tode,stufen:S.bis?S.bis-S.von:0,letzte:S.karten.slice(-5).reverse().map(x=>({name:x.name,stufe:x.stufe,dauer:dauer(zeit(x,T)),laeuft:!!x.seit,tode:x.tode}))}:null}}};
Object.assign(module.exports,{ort,dauer,GEMME,gemStufe});
