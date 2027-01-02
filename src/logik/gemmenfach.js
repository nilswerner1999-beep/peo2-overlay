// Das Gemmenfach ist laenger als ein Bildschirm. Jeder Tastendruck zeigt einen Ausschnitt, hier werden die Ausschnitte zusammengesetzt.
// Der Rollbalken sagt, wo der Ausschnitt liegt. Masse bei 1440 Punkten Bildhoehe
const VON=252,BIS=992,OBEN=250,SICHT=747,X=[826,850],SPIEL=26,FRISCH=15*6e4;
// Heller, goldener Griff im dunklen Balken. null: kein Balken, dann passt alles auf einen Blick
function balken(px,W,H,rgb){const R=rgb?0:2,B=rgb?2:0;let best=null;for(let x=X[0];x<=X[1];x++){let a=null,n=0,fremd=0;const l=[];for(let y=VON-6;y<=BIS+6&&y<H;y++){const p=(y*W+x)*4,r=px[p+R],g=px[p+1],b=px[p+B],an=r>95&&r>=g&&r>b*1.2;if(an){a??=y;n++}else if(a!==null){l.push([a,y]);a=null}}if(a!==null)l.push([a,Math.min(BIS+7,H)]);
  // Kleine Luecken im Griff gehoeren dazu
  const z=[];for(const s of l){const v=z.at(-1);if(v&&s[0]-v[1]<=4)v[1]=s[1];else z.push([...s])}z.sort((p,q)=>q[1]-q[0]-(p[1]-p[0]));if(!z.length)continue;fremd=n-(z[0][1]-z[0][0]);const h=z[0][1]-z[0][0];if(h>=36&&h<=BIS-VON-8&&fremd<=h*.1&&(!best||h>best.h))best={h,von:z[0][0],bis:z[0][1]}}
 return best&&{von:best.von,bis:best.bis}}
// Ausschnitt in der Hoehe des ganzen Fachs: ab, bis, ganz
function lage(b){if(!b)return{ab:0,bis:SICHT,ganz:SICHT};const L=BIS-VON,ganz=SICHT*L/(b.bis-b.von),ab=Math.max(0,Math.min(ganz-SICHT,(b.von-VON)/L*ganz));return{ab,bis:ab+SICHT,ganz}}
const passt=(a,b,d=0)=>Math.abs(a.x-b.x)<=12&&Math.abs(a.y+d-b.y)<=14;
// alt: bisheriger Stand oder null. s: {zellen:[{x,y,id}], balken}. id null: Gemme erkannt, Stufe nicht lesbar
function fuege(alt,s,t=Date.now()){const l=lage(s.balken),neu=s.zellen.map(z=>({x:z.x,y:z.y-OBEN+l.ab,id:z.id,art:z.art}));
 const start=()=>({zeit:t,ganz:l.ganz,zellen:neu,da:[[l.ab,l.bis]]});if(!alt||t-alt.zeit>FRISCH||!s.balken||Math.abs(alt.ganz-l.ganz)>alt.ganz*.05)return start();
 // Der Balken ist auf ein paar Punkte genau. Die Gemmen, die auf beiden Bildern sind, ziehen den Ausschnitt an die richtige Stelle
 const im=alt.zellen.filter(z=>z.y>l.ab+20&&z.y<l.bis-90);let d=0,best=-1;for(let k=0;k<=SPIEL;k++)for(const v of k?[k,-k]:[0]){const n=im.filter(z=>neu.some(q=>passt(q,z,v)&&(q.id===z.id||!q.id||!z.id))).length;if(n>best){best=n;d=v}}
 // Passt es nicht zusammen, wurde inzwischen etwas umgeraeumt: neu anfangen
 if(im.length>=2&&best<im.length*.6)return start();const ab=l.ab+d,bis=l.bis+d;for(const z of neu)z.y+=d;
 // Was jetzt zu sehen ist, gilt. Am Rand abgeschnittene Felder bleiben vom alten Bild
 const bleibt=alt.zellen.filter(z=>!neu.some(q=>passt(q,z))&&(z.y<ab+20||z.y>bis-90)),zellen=[...bleibt,...neu.map(q=>q.id?q:alt.zellen.find(z=>z.id&&passt(q,z))||q)];
 const da=[...alt.da,[ab,bis]].sort((a,b)=>a[0]-b[0]).reduce((o,x)=>{const v=o.at(-1);if(v&&x[0]<=v[1]+4)v[1]=Math.max(v[1],x[1]);else o.push([...x]);return o},[]);return{zeit:t,ganz:alt.ganz,zellen,da}}
// Was fehlt noch? null: alles gesehen
function rest(f){if(!f)return null;const o=f.da[0][0]>SPIEL,u=f.da.at(-1)[1]<f.ganz-SPIEL;return f.da.length>1?'mitte':o?'oben':u?'unten':null}
const vorrat=f=>{const o={};for(const z of f.zellen)if(z.id)o[z.id]=(o[z.id]||0)+1;return o};
module.exports={balken,lage,fuege,rest,vorrat,FRISCH};
