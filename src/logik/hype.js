// Aus Ereignissen werden grosse Momente: Titel, Zahlen, Rekorde. stufe 1 bis 4 bestimmt, wie heftig es knallt
const gz=n=>n>=1e6?`${(n/1e6).toLocaleString('de-DE',{maximumFractionDigits:n>=1e7?1:2})} Mio.`:Math.round(n).toLocaleString('de-DE'),sek=ms=>ms<6e4?`${(ms/1000).toLocaleString('de-DE',{maximumFractionDigits:1,minimumFractionDigits:1})} s`:`${Math.floor(ms/6e4)}:${String(Math.round(ms%6e4/1000)).padStart(2,'0')} min`,pz=p=>Math.round(p*100);
const SERIE={5:'Läuft bei dir',10:'Unaufhaltsam',20:'Unantastbar',30:'Unsterblich',50:'Legendär',100:'Göttlich'},KILLS=[1e3,5e3,1e4,25e3,5e4,1e5,25e4,5e5,1e6,25e5,5e6,1e7];
const RANG=[[.85,'SSS'],[.6,'SS'],[.4,'S'],[.25,'A'],[.15,'B'],[.08,'C'],[.03,'D']],rang=p=>RANG.find(r=>p>=r[0])?.[1]||null;
// r: Rekorde des Charakters, werden hier fortgeschrieben
function hype(e,r={}){
 if(e.art==='tot'){const s=e.ms/1000,t=s<3?'Pulverisiert':s<8?'Geschmolzen':s<20?'Zerlegt':s<60?'Erledigt':'Niedergerungen';const schnell=!r.bossMs||e.ms<r.bossMs,dps=e.dps&&(!r.dps||e.dps>r.dps),war=!!r.bossMs;if(schnell)r.bossMs=e.ms;if(dps)r.dps=e.dps;r.bosse=(r.bosse||0)+1;
  return{stufe:s<3?4:s<8?3:2,farbe:s<8?'glut':'blut',titel:t,unter:e.ort?`Boss in „${e.ort}“`:'Boss besiegt',werte:[['Zeit',sek(e.ms)],...(e.hp?[['Schaden',gz(e.hp)]]:[]),...(e.dps?[['pro Sekunde',gz(e.dps)]]:[])],rekord:war&&schnell?'Schnellster Boss':war&&dps?'Meister Schaden':null}}
 if(e.art==='wucht'){const neu=!r.wucht||e.p>r.wucht,war=!!r.wucht;if(neu)r.wucht=e.p;return{stufe:e.p>=.5?3:2,farbe:'blitz',titel:e.p>=.5?'Vernichtend':e.p>=.35?'Brachial':'Volltreffer',gross:e.n?gz(e.n):`${pz(e.p)} %`,unter:e.n?`${pz(e.p)} % vom Boss auf einen Schlag`:'vom Boss auf einen Schlag',rekord:war&&neu&&e.p>=.3?'Härtester Treffer':null}}
 if(e.art==='knapp'){const p=Math.max(1,pz(e.p));return{stufe:2,farbe:'leben',titel:p<=8?'Dem Tod entkommen':'Das war knapp',gross:`${p} %`,unter:'Leben war noch übrig'}}
 if(e.art==='stufe')return{stufe:e.stufe%10===0?4:3,farbe:'gold',titel:`Stufe ${e.stufe}`,unter:e.stufe===100?'Mehr geht nicht':'Aufstieg'};
 if(e.art==='bestzeit')return{stufe:2,farbe:'eis',titel:'Neue Bestzeit',gross:e.zeit,unter:`${e.ort}, ${Math.round(e.ms/1000)} Sekunden schneller`};
 if(e.art==='serie'){const t=SERIE[e.n];return t?{stufe:e.n>=20?4:3,farbe:'lila',titel:t,gross:`${e.n} Karten`,unter:'ohne einen einzigen Tod'}:null}
 if(e.art==='kills'){const m=KILLS.filter(x=>x>(e.vor||0)&&x<=e.n).at(-1);return m&&e.vor?{stufe:m>=1e5?4:3,farbe:'blut',titel:`${gz(m)} Kills`,unter:'Keiner steht mehr auf'}:null}
 if(e.art==='jackpot')return{stufe:e.wert>=(e.div||300)?4:3,farbe:'gold',titel:'Jackpot',gross:e.text,unter:e.name};
 if(e.art==='besser')return{stufe:e.p>=50?3:2,farbe:'gruen',titel:'Dickes Upgrade',gross:`+${e.p} %`,unter:e.name};
 return null}
const PROBE=[{art:'wucht',p:.42,n:1240000},{art:'tot',ms:4200,hp:5301044,dps:1262153,ort:'Steppe'},{art:'knapp',p:.06},{art:'stufe',stufe:80},{art:'serie',n:10},{art:'jackpot',text:'2 Göttliche',name:'Sphäre der Wahl',wert:600,div:300},{art:'bestzeit',zeit:'3:12 Minuten',ort:'Steppe',ms:24000},{art:'besser',p:38,name:'Waffe'},{art:'kills',vor:99000,n:100400}];
module.exports={hype,rang,gz,sek,PROBE,SERIE};
