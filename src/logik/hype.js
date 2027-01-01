// Aus Ereignissen werden Karten fuer die Show: Symbol, Titel, Zahl, Werte, Vergleich. stufe 1 bis 4 bestimmt, wie lange und wie lebhaft
const komma=(n,d=1)=>n.toLocaleString('de-DE',{maximumFractionDigits:d,minimumFractionDigits:d});
const gz=n=>n>=1e6?`${(n/1e6).toLocaleString('de-DE',{maximumFractionDigits:n>=1e7?1:2})} Mio.`:Math.round(n).toLocaleString('de-DE'),sek=ms=>ms<6e4?`${komma(ms/1000)} s`:`${Math.floor(Math.round(ms/1000)/60)}:${String(Math.round(ms/1000)%60).padStart(2,'0')} min`,pz=p=>Math.round(p*100);
const std=ms=>{const m=Math.round(ms/6e4);return m>=60?`${Math.floor(m/60)} Std. ${m%60} Min.`:`${m} Min.`};
const SERIE=[10,25,50,75,100,150,200,300,500],KILLS=[1e3,5e3,1e4,25e3,5e4,1e5,25e4,5e5,1e6,25e5,5e6,1e7],KARTEN=[10,25,50,100,250,500,750,1000,1500,2000,3000,5000];
// Diese Gruppen lassen sich einzeln abschalten
const GRUPPE={tot:'kampf',wucht:'kampf',knapp:'kampf',gefahr:'kampf',karte:'karten',bestzeit:'karten',tier:'karten',stufe:'aufstieg',jackpot:'funde',besser:'funde',serie:'ziele',kills:'ziele',karten:'ziele',tag:'ziele',pause:'pausen'};
const GRUPPEN=[['kampf','Kampf'],['karten','Karten'],['aufstieg','Aufstieg'],['funde','Funde'],['ziele','Meilensteine'],['pausen','Pausen']];
// Farbe des Anzeigers nach Anteil am Bossleben
const ton=p=>p>=.5?'rot':p>=.25?'orange':p>=.1?'gold':p>=.03?'blau':null;
const mittel=l=>l.length?l.reduce((a,b)=>a+b,0)/l.length:null;
// Zwei Balken untereinander: dieses Mal und der eigene Schnitt. Kuerzer ist besser
const gegen=(jetzt,sonst,t='Dein Schnitt')=>sonst?{zeilen:[['Jetzt',jetzt,sek(jetzt)],[t,sonst,sek(sonst)]],gut:jetzt<sonst}:null;
// r: Rekorde des Charakters, werden hier fortgeschrieben
function hype(e,r={}){
 if(e.art==='tot'){const s=e.ms/1000,war=!!r.bossMs,schnell=!war||e.ms<r.bossMs,dps=e.dps&&(!r.dps||e.dps>r.dps),hart=e.hp&&(!r.hp||e.hp>r.hp),l=r.kaempfe||[],hier=e.ort?l.filter(k=>k.ort===e.ort).map(k=>k.ms):[],sch=hier.length?mittel(hier):l.length>=3?mittel(l.map(k=>k.ms)):null;
  if(schnell)r.bossMs=e.ms;if(dps)r.dps=e.dps;if(hart)r.hp=e.hp;r.bosse=(r.bosse||0)+1;r.kaempfe=[...l,{t:e.zeit||Date.now(),ort:e.ort||null,ms:e.ms,...(e.hp?{hp:e.hp}:{}),...(e.dps?{dps:e.dps}:{}),w:Math.round((e.wucht||0)*100)}].slice(-40);
  return{stufe:s<5?4:3,farbe:'rot',bild:'schwert',titel:'Boss besiegt',unter:e.ort||'',gross:sek(e.ms),werte:[...(e.hp?[['Schaden',gz(e.hp)]]:[]),...(e.dps?[['pro Sekunde',gz(e.dps)]]:[]),...(e.wucht?[['härtester Treffer',`${pz(e.wucht)} %`]]:[]),['Bosse gesamt',gz(r.bosse)]].slice(-4),balken:gegen(e.ms,sch,hier.length?'Hier sonst':'Dein Schnitt'),rekord:war&&schnell?'Neuer Rekord':war&&dps?'Meister Schaden':null}}
 if(e.art==='wucht'){const war=!!r.wucht,neu=!war||e.p>r.wucht;if(neu)r.wucht=e.p;return{stufe:e.p>=.4?3:2,farbe:'orange',bild:'blitz',titel:e.p>=.4?'Riesentreffer':'Starker Treffer',unter:`${pz(e.p)} % vom Boss auf einmal`,gross:e.n?gz(e.n):`${pz(e.p)} %`,rekord:war&&neu?'Dein härtester':null}}
 if(e.art==='knapp'){r.knapp=(r.knapp||0)+1;const p=Math.max(1,pz(e.p));return{stufe:2,farbe:'rosa',bild:'herz',titel:'Knapp überlebt',unter:`Nur noch ${p} % Leben`,gross:`${p} %`,voll:e.p}}
 if(e.art==='gefahr')return{stufe:2,farbe:'rot',bild:'warnung',titel:'Vorsicht, das wird eng',unter:`${e.n}-mal fast gestorben in dieser Karte`,tipp:e.tipp||'Lass mehr Abstand oder brich die Karte ab, ein Tod kostet Erfahrung.'};
 if(e.art==='stufe')return{stufe:e.stufe%10===0?4:3,farbe:'gold',bild:'stern',titel:`Stufe ${e.stufe}`,unter:e.stufe===100?'Mehr geht nicht':'Aufstieg',werte:[...(e.ms?[['gebraucht',std(e.ms)]]:[]),...(e.karten?[['Karten dafür',gz(e.karten)]]:[]),...(e.frei?[['Punkte frei',gz(e.frei)]]:[])],tipp:e.punkt?`Nächster Punkt: ${e.punkt}`:null};
 if(e.art==='bestzeit')return{stufe:2,farbe:'gruen',bild:'uhr',titel:'Neue Bestzeit',unter:e.ort,gross:e.zeit,werte:[['schneller',sek(e.ms)]]};
 if(e.art==='karte')return{stufe:1,farbe:'blau',bild:'karte',titel:e.name,unter:`Karte ${e.nr} in dieser Sitzung`,gross:sek(e.ms),werte:[...(e.stunde?[['Karten je Stunde',komma(e.stunde)]]:[]),['Tode',gz(e.tode||0)],...(e.serie>1?[['ohne Tod',`${gz(e.serie)} Karten`]]:[])],balken:gegen(e.ms,e.schnitt)};
 if(e.art==='tier')return{stufe:3,farbe:'lila',bild:'karte',titel:`Erste Karte der Stufe ${e.tier}`,unter:e.name||'',gross:`T${e.tier}`};
 if(e.art==='serie'){if(!SERIE.includes(e.n))return null;return{stufe:e.n>=50?4:3,farbe:'lila',bild:'schild',titel:'Ohne einen Tod',unter:'Serie läuft weiter',gross:`${e.n} Karten`,rekord:e.best?'Längste Serie':null}}
 if(e.art==='kills'||e.art==='karten'){const k=e.art==='kills',L=k?KILLS:KARTEN,m=L.filter(x=>x>(e.vor||0)&&x<=e.n).at(-1),naechst=L.find(x=>x>e.n);return m&&(e.vor||!k)?{stufe:m>=(k?1e5:500)?4:3,farbe:k?'rot':'blau',bild:k?'schwert':'karte',titel:k?`${gz(m)} Kills`:`${gz(m)} Karten`,unter:k?'mit diesem Charakter':'gespielt mit diesem Charakter',tipp:naechst?`Nächstes Ziel: ${gz(naechst)}`:null}:null}
 if(e.art==='tag')return{stufe:3,farbe:'gold',bild:'stern',titel:'Bester Tag bisher',unter:`Vorher waren es ${gz(e.alt)} Karten`,gross:`${gz(e.n)} Karten`,werte:[['im Kampf',std(e.ms)],['Tode',gz(e.tode||0)]]};
 if(e.art==='pause')return{stufe:1,farbe:'tuerkis',bild:'uhr',titel:`${e.h} Stunden am Stück`,unter:'Kurz aufstehen und was trinken?',werte:[['Karten',gz(e.karten||0)],['Tode',gz(e.tode||0)]]};
 if(e.art==='jackpot')return{stufe:e.wert>=(e.div||300)?4:3,farbe:'gold',bild:'muenze',titel:'Wertvoller Fund',gross:e.text,unter:e.name};
 if(e.art==='besser')return{stufe:e.p>=50?3:2,farbe:'gruen',bild:'haken',titel:'Großes Upgrade',gross:`+${e.p} %`,unter:e.name};
 return null}
const PROBE=[{art:'tot',ms:8400,hp:5301044,dps:631077,wucht:.34,ort:'Steppe'},{art:'karte',name:'Steppe',nr:8,ms:192e3,schnitt:241e3,stunde:11.4,tode:0,serie:12},{art:'wucht',p:.42,n:1240000},{art:'stufe',stufe:80,ms:47*6e4,karten:9,frei:1,punkt:'Schnelle Reflexe'},{art:'knapp',p:.06},{art:'jackpot',text:'2 Göttliche',name:'Sphäre der Wahl',wert:600,div:300},{art:'serie',n:25,best:true},{art:'bestzeit',zeit:'3:12 min',ort:'Steppe',ms:24000},{art:'besser',p:38,name:'Waffe'},{art:'tag',n:31,alt:27,ms:3.2*36e5,tode:2},{art:'kills',vor:99000,n:100400},{art:'tier',tier:15,name:'Steppe'},{art:'pause',h:2,karten:18,tode:1}];
module.exports={hype,ton,gz,sek,std,PROBE,SERIE,GRUPPE,GRUPPEN};
