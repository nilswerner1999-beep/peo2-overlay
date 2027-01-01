// Dein Vermoegen: alles Handelbare aus der Truhe in Erhabenen, mit Verlauf. Ein Eintrag je Lesen, aeltere werden zu Tagen zusammengefasst
const TAG=864e5;const tag=t=>{const d=new Date(t);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
// vorrat: {id:{n,f4}}, ex: id -> Wert in Erhabenen
const summe=(vorrat,ex)=>{let s=0;const l=[];for(const [id,v] of Object.entries(vorrat||{})){if(v.f4||!(v.n>0))continue;const e=ex(id);if(!(e>0))continue;const w=e*v.n;s+=w;l.push({id,n:v.n,ex:w})}return{ex:s,liste:l.sort((a,b)=>b.ex-a.ex)}};
// Neuer Stand in den Verlauf. Innerhalb von zehn Minuten wird der letzte ersetzt: Mehrere Faecher nacheinander sind ein Lesen
function merke(verlauf,ex,t=Date.now()){const l=[...(verlauf||[])],z=l.at(-1);if(z&&t-z.t<6e5&&l.length>1)l[l.length-1]={t:z.t,ex:Math.round(ex),u:t};else if(z&&t-(z.u||z.t)<6e5)l[l.length-1]={...z,ex:Math.round(ex),u:t};else l.push({t,ex:Math.round(ex)});
 const neu=l.filter(x=>t-x.t<3*TAG),alt=new Map();for(const x of l)if(t-x.t>=3*TAG)alt.set(tag(x.t),x);return[...alt.values(),...neu].slice(-240)}
// Gewinn seit einem Zeitpunkt: letzter Stand davor gegen jetzt. Ohne Stand davor zaehlt der erste danach
function gewinn(verlauf,seit,t=Date.now()){const l=verlauf||[];if(l.length<2)return null;const vor=l.filter(x=>x.t<=seit).at(-1)||l.find(x=>x.t>seit),z=l.at(-1);if(!vor||vor===z)return null;const ms=Math.max(6e4,t-seit);return{ex:z.ex-vor.ex,stunde:ms>=12e5?(z.ex-vor.ex)/(ms/36e5):null}}
// Sparziel: Wie weit, und wie lange noch bei deinem Tempo der letzten sieben Tage?
function ziel(z,ex,verlauf,t=Date.now()){if(!z||!(z.ex>0))return null;const l=(verlauf||[]).filter(x=>t-x.t<7*TAG),a=l[0],b=l.at(-1),tage=a&&b?(b.t-a.t)/TAG:0,je=tage>=.5?(b.ex-a.ex)/tage:null,rest=Math.max(0,z.ex-ex);return{...z,hat:Math.round(ex),anteil:Math.min(1,ex/z.ex),rest:Math.round(rest),jeTag:je===null?null:Math.round(je),tage:rest&&je>0?Math.ceil(rest/je):null}}
// Jetzt verkaufen oder warten? Aus dem Kurs der letzten sieben Tage: Lage zwischen Tief und Hoch und die Richtung zuletzt
function rat(reihe){const v=(reihe||[]).filter(Number.isFinite);if(v.length<5)return null;const a=Math.min(...v),b=Math.max(...v),z=v.at(-1),sp=b/a-1;if(sp<.08)return{k:'egal',t:'Kurs steht still',z:'Verkaufen, wann du willst.'};const p=(z-a)/(b-a),d=z/v.at(-3)-1;
 if(p>=.8&&d<=.02)return{k:'jetzt',t:'Jetzt verkaufen',z:'Der Kurs ist nahe am Wochenhoch und steigt nicht mehr.'};if(p>=.8)return{k:'steigt',t:'Steigt noch',z:`In zwei Tagen ${Math.round(d*100)} % mehr. Wer sicher gehen will, verkauft die Hälfte.`};
 if(p<=.25&&d>-.06)return{k:'warten',t:'Lieber warten',z:'Der Kurs ist nahe am Wochentief und fällt nicht mehr.'};if(d<=-.06)return{k:'faellt',t:'Fällt gerade',z:`In zwei Tagen ${Math.round(-d*100)} % weniger. Nicht liegen lassen, wenn du es nicht brauchst.`};return{k:'egal',t:'Normaler Preis',z:'Weder besonders hoch noch niedrig.'}}
// Was hat sich seit dem gemerkten Preis verdoppelt?
function explosion(vorrat,ex,basis,t=Date.now()){const b={...(basis||{})},o=[];for(const [id,v] of Object.entries(vorrat||{})){const e=ex(id);if(v.f4||!(v.n>0)||!(e>0)||['divine','exalted','chaos'].includes(id))continue;const a=b[id];if(!a||t-a.t>4*TAG){b[id]={e,t};continue}if(e>=a.e*2&&e*v.n>=10){o.push({id,n:v.n,p:Math.round((e/a.e-1)*100),ex:e*v.n});b[id]={e,t}}else if(e<a.e)b[id]={e,t:a.t}}for(const k in b)if(!vorrat?.[k])delete b[k];return{basis:b,l:o.sort((x,y)=>y.ex-x.ex)}}
module.exports={summe,merke,gewinn,ziel,rat,explosion,tag};
