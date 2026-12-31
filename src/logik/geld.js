// Geld verstaendlich machen: alles in allen drei Waehrungen, in ganzen Saetzen und mit den Zahlen, die man im Spiel eintippt.
const N={divine:['Göttliche','Göttliche Sphäre'],chaos:['Chaos','Chaossphäre'],exalted:['Erhabene','Erhabene Sphäre']};
const z=x=>x>=100?Math.round(x).toLocaleString('de-DE'):x.toLocaleString('de-DE',{maximumFractionDigits:x>=10?1:2});
const inEx=r=>({divine:r.exalted,chaos:r.exalted/r.chaos,exalted:1});
function um(menge,von,r){const e=menge*inEx(r)[von];return Object.fromEntries(Object.entries(inEx(r)).map(([k,v])=>[k,e/v]))}
// So, wie man es im Kopf sagen wuerde: grosse Scheine zuerst
function satz(ex,r){const w=inEx(r);if(ex<1)return`weniger als 1 Erhabene`;const d=Math.floor(ex/w.divine+1e-9),rest=ex-d*w.divine,c=rest>=w.chaos*3?Math.floor(rest/w.chaos+1e-9):0,e=Math.round(rest-c*w.chaos);const t=[d?`${d} Göttliche`:'',c?`${c} Chaos`:'',e&&!(d>=3)?`${e} Erhabene`:''].filter(Boolean);return t.join(' und ')||'0 Erhabene'}
const lage=(vorrat,r)=>{const w=inEx(r),l=Object.keys(N).map(k=>({k,n:N[k][1],m:vorrat?.[k]?.n||0})),ex=l.reduce((a,x)=>a+x.m*w[x.k],0);return{l,ex,div:ex/w.divine,satz:satz(ex,r)}};
// Ist der Preis fuer dich viel? Gemessen an dem, was du hast
function einordnen(ex,habe){if(!habe)return'Lies erst dein Währungsfach ein, dann sage ich dir, ob das viel für dich ist.';const p=ex/habe;return p>1?`Das kannst du dir noch nicht leisten: Dir fehlen etwa ${z(ex-habe)} Erhabene.`:p>.5?`Teuer für dich: ${Math.round(p*100)} % von allem, was du hast.`:p>.15?`Überleg kurz: ${Math.round(p*100)} % von deinem Geld.`:`Günstig für dich: nur ${p<.01?'unter 1':Math.round(p*100)} % von deinem Geld.`}
// Zahlen fuer den Waehrungsmarkt: ganze Zahlen, 3 % unter dem Kurs, damit es schnell weggeht
function tausche(menge,von,nach,kurs){const v=kurs(von),n=kurs(nach);if(!v||!n||von===nach||!(menge>=1))return null;const roh=menge*v/n*.97,gib=Math.floor(menge);if(roh>=1)return{gib,nimm:Math.floor(roh),je:v/n};const brauch=Math.ceil(n/v/.97);return{zuwenig:true,brauch,je:v/n}}
module.exports={N,um,satz,lage,einordnen,tausche,z,inEx};
