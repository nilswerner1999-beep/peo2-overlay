// Was hat die letzte Karte gebracht? Gezaehlt wird die offene Tasche bei F3. Mitlesen beim Aufheben geht nicht, das steht nicht im Spielprotokoll
const MAX=60,ganz=(o,w)=>Object.entries(o).reduce((a,[id,n])=>a+(w(id)||0)*n,0);
module.exports=({S,sichern,ex,name,einzelName,sitz,gepruefte,dauer})=>{
 const aus=()=>new Set(S().beuteAus||[]),wert=o=>{const x=aus();return ganz(o,id=>x.has(id)?0:ex(id))};
 const karte=()=>sitz.S.karten.at(-1)||null,ms=k=>k.zeit+(k.seit?Math.max(0,Date.now()-k.seit):0);
 // Erst der Anfang der naechsten Karte beendet, was noch zu dieser gehoert
 const teile=(e,bis)=>gepruefte().filter(x=>x.istTeil&&x.kurz&&x.kurz.t!=='Angelegt'&&x.zeit>=e.ab&&x.zeit<bis).map(x=>({i:x.i,name:x.name,basis:x.basis,seltenheit:x.seltenheit,klasse:x.klasse,kurz:{t:x.kurz.t,z:x.kurz.z||'',farbe:x.kurz.farbe},wert:x.kurz.t==='Verkaufen'&&x.preis?.wert&&!x.preis.unsicher?x.preis.wert:0}));
 return{
  beuteGelesen:(r,truhe)=>{const k=karte();if(!k?.ab)return{leer:true};const l=S().beute||[],gleich=l[0]?.ab===k.ab?l[0]:null,vor=gleich?l[1]:l[0],roh={...r.vorrat};for(const id in roh)if(!(roh[id]>0))delete roh[id];
   // Liegt alles von der letzten Karte noch in der Tasche, zaehlt nur, was dazukam. Drei Sorten braucht es, sonst kann es Zufall sein
   const v=vor?.roh&&Object.keys(vor.roh).length>=3&&Object.entries(vor.roh).every(([id,n])=>(roh[id]||0)>=n)?vor.roh:null,neu={};for(const [id,n] of Object.entries(roh)){const d=n-(v?.[id]||0);if(d>0)neu[id]=d}
   const e={ab:k.ab,name:k.name,stufe:k.stufe,zone:!!k.zone,ms:ms(k),tode:k.tode,zeit:Date.now(),roh,l:neu,rest:!!v,einzel:r.einzel||{},...(truhe?{truhe:true}:{}),platz:(r.fremd||[]).length+(r.unklar||0)};
   // Steht die Truhe schon offen, kann ein Teil schon drin liegen. Eine leere Tasche sagt dann nichts
   if(truhe&&wert(neu)<1)return{leer:true};
   // Nochmal gelesen, nachdem schon etwas in der Truhe liegt: Dann gilt die vollere Tasche
   if(gleich&&wert(e.l)<wert(gleich.l)){Object.assign(gleich,{ms:e.ms,tode:e.tode})}else S().beute=[e,...(gleich?l.slice(1):l)].slice(0,MAX);
   sichern();const w=Math.round(wert(S().beute[0].l));return{ok:`${k.name}: ${w>=1?`etwa ${w.toLocaleString('de-DE')} Erhabene in der Tasche`:'noch nichts Wertvolles in der Tasche'}`,neu:!gleich}},
  beute:()=>{const l=S().beute||[],e=l[0]||null,k=karte(),x=aus(),offen=k?.ab&&k.ab!==e?.ab&&ms(k)>=45e3?{name:k.name,dauer:dauer(ms(k))}:null;let a=null;
   if(e){const t=teile(e,k?.ab>e.ab?k.ab:Infinity),tw=t.reduce((s,y)=>s+y.wert,0);if(t.length)e.tw=tw;
    a={name:e.name,stufe:e.stufe,zone:e.zone,dauer:dauer(e.ms),tode:e.tode,zeit:e.zeit,rest:e.rest,truhe:!!e.truhe,platz:e.platz,wert:wert(e.l),teilwert:e.tw||0,teile:t,einzel:Object.entries(e.einzel).map(([id,n])=>({id,n,name:einzelName(id,n),bild:einzelName(id,1)})),l:Object.entries(e.l).map(([id,n])=>({id,n,name:name(id),je:ex(id)||0,ex:(ex(id)||0)*n,aus:x.has(id)})).sort((p,q)=>p.aus-q.aus||q.ex-p.ex)}}
   const g=l.map(y=>({name:y.name,dauer:dauer(y.ms),ms:y.ms,tode:y.tode,zeit:y.zeit,wert:wert(y.l)+(y.tw||0)})),m=g.slice(0,20),sw=m.reduce((s,y)=>s+y.wert,0),sm=m.reduce((s,y)=>s+y.ms,0);
   return{akt:a,offen,letzte:g.slice(0,12),n:m.length,schnitt:m.length>=3?sw/m.length:null,stunde:m.length>=3&&sm>=6e5?sw/(sm/36e5):null}},
  beuteAus:id=>{const x=aus();x.has(id)?x.delete(id):x.add(String(id));S().beuteAus=[...x].slice(0,60);sichern();return true},
  beuteWeg:()=>{S().beute=(S().beute||[]).slice(1);sichern();return true}}};
