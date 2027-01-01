// Erfolge: Name, was zu tun ist, Stufe (1 Bronze, 2 Silber, 3 Gold), Bedingung. geheim heisst: steht erst da, wenn er freigeschaltet ist
// d: Zahlen aus Statistik, Rekorden und Vermoegen. Eine Zahl [jetzt, ziel] gibt Fortschritt, ein Wahrheitswert nur geschafft oder nicht
const L=[
 ['k1','Erste Schritte','10 Karten spielen',1,d=>[d.karten,10]],['k2','Kartenleser','100 Karten spielen',2,d=>[d.karten,100]],['k3','Weltenbummler','500 Karten spielen',3,d=>[d.karten,500]],
 ['s1','Vorsichtig','10 Karten ohne Tod',1,d=>[d.serieBest,10]],['s2','Unsterblich','50 Karten ohne Tod',2,d=>[d.serieBest,50]],['s3','Legende','100 Karten ohne Tod',3,d=>[d.serieBest,100]],
 ['b1','Erster Boss','Einen Boss besiegen, während das Overlay zusieht',1,d=>[d.bosse,1]],['b2','Bossjäger','25 Bosse besiegen',2,d=>[d.bosse,25]],['b3','Bossschreck','100 Bosse besiegen',3,d=>[d.bosse,100]],
 ['z1','Kurzer Prozess','Einen Boss in unter 10 Sekunden besiegen',1,d=>d.bossMs>0&&d.bossMs<1e4],['z2','Augenblick','Einen Boss in unter 5 Sekunden besiegen',3,d=>d.bossMs>0&&d.bossMs<5e3],
 ['d1','Kräftig','100.000 Schaden je Sekunde gegen einen Boss',1,d=>[d.dps,1e5]],['d2','Zerstörer','1 Mio. Schaden je Sekunde gegen einen Boss',2,d=>[d.dps,1e6]],['d3','Naturgewalt','10 Mio. Schaden je Sekunde gegen einen Boss',3,d=>[d.dps,1e7]],
 ['w1','Wuchtig','Ein Treffer mit 25 % vom Bossleben',1,d=>[Math.round(d.wucht*100),25]],['w2','Halber Boss','Ein Treffer mit 50 % vom Bossleben',3,d=>[Math.round(d.wucht*100),50]],
 ['e1','Halbstark','Stufe 50 erreichen',1,d=>[d.stufe,50]],['e2','Endgame','Stufe 70 erreichen',1,d=>[d.stufe,70]],['e3','Veteran','Stufe 85 erreichen',2,d=>[d.stufe,85]],['e4','Meister','Stufe 95 erreichen',3,d=>[d.stufe,95]],
 ['t1','Höher hinaus','Eine Karte der Stufe 5 spielen',1,d=>[d.tier,5]],['t2','Gipfelstürmer','Eine Karte der Stufe 10 spielen',2,d=>[d.tier,10]],['t3','Ganz oben','Eine Karte der Stufe 15 spielen',3,d=>[d.tier,15]],
 ['x1','Schnitter','10.000 Kills',1,d=>[d.kills,1e4]],['x2','Ein-Mann-Armee','100.000 Kills',2,d=>[d.kills,1e5]],['x3','Ausgelöscht','1 Mio. Kills',3,d=>[d.kills,1e6]],
 ['v1','Sparbuch','100 Erhabene in der Truhe',1,d=>[d.vermoegen,100]],['v2','Wohlhabend','1.000 Erhabene in der Truhe',2,d=>[d.vermoegen,1000]],['v3','Schatzkammer','10.000 Erhabene in der Truhe',3,d=>[d.vermoegen,1e4]],
 ['f1','Glückspilz','Ein Fund ab 75 Erhabenen',1,d=>[d.fund,75]],['f2','Der große Wurf','Ein Fund ab 1.000 Erhabenen',3,d=>[d.fund,1000]],
 ['a1','Voll gerüstet','Alle Plätze gespeichert',1,d=>d.platzVoll],['a2','Dicke Haut','Feuer, Kälte und Blitz auf 75 %',2,d=>d.widVoll],['a3','Rundum geschützt','Auch Chaos auf 75 %',3,d=>d.chaosVoll],
 ['m1','Dranbleiber','7 Tage hintereinander spielen',1,d=>[d.folge,7]],['m2','Tagwerk','30 Karten an einem Tag',2,d=>[d.kartenTag,30]],
 ['g1','Katze mit neun Leben','9-mal knapp überlebt',2,d=>d.knapp>=9,1],['g2','Nachteule','Zwischen 2 und 4 Uhr eine Karte gespielt',1,d=>d.nacht,1],['g3','Haaresbreite','Mit 5 % Leben oder weniger überlebt',2,d=>d.min>0&&d.min<=.05,1],['g4','Phönix','Nach einem Tod 10 Karten ohne weiteren',2,d=>d.comeback>=10,1],['g5','Frühaufsteher','Zwischen 5 und 7 Uhr eine Karte gespielt',1,d=>d.frueh,1]];
const STUFE=['','Bronze','Silber','Gold'];
const leer={karten:0,serieBest:0,serie:0,bosse:0,bossMs:0,dps:0,wucht:0,stufe:0,tier:0,kills:0,vermoegen:0,fund:0,folge:0,kartenTag:0,knapp:0,min:0,comeback:0,nacht:false,frueh:false,platzVoll:false,widVoll:false,chaosVoll:false};
const ok=(x,d)=>{const r=x[4](d);return Array.isArray(r)?r[0]>=r[1]:!!r};
// da: {id: Zeit}. Gibt die neuen zurueck und schreibt sie ein
function pruefe(d0,da={},t=Date.now()){const d={...leer,...d0},neu=[];for(const x of L)if(!da[x[0]]&&ok(x,d)){da[x[0]]=t;neu.push({id:x[0],n:x[1],t:x[2],stufe:x[3],art:STUFE[x[3]],geheim:!!x[5]})}return neu}
function seite(d0,da={}){const d={...leer,...d0},l=L.map(x=>{const z=da[x[0]]||null,r=x[4](d),g=!!x[5];return{id:x[0],n:g&&!z?'Geheimer Erfolg':x[1],t:g&&!z?'Finde selbst heraus, wofür es ihn gibt.':x[2],stufe:x[3],art:STUFE[x[3]],geheim:g,zeit:z,...(Array.isArray(r)?{jetzt:Math.min(r[0]||0,r[1]),ziel:r[1]}:{})}});return{l,da:l.filter(x=>x.zeit).length,von:l.length,naechst:l.filter(x=>!x.zeit&&x.ziel).sort((a,b)=>b.jetzt/b.ziel-a.jetzt/a.ziel).slice(0,3)}}
module.exports={L,STUFE,pruefe,seite};
