// Beobachtet den Kampf nur ueber Bilder vom Bildschirm: rote Lebensleiste des Bosses oben und die eigene Lebenskugel unten links.
// Kein Speicher, keine Eingabe. Alle Bilder kommen in halber Groesse bei 1440 Pixel Bildhoehe (oben) und einem Viertel (Kugel)
(function(raus){
// HDR-Aufnahmen kommen deutlich dunkler an, deshalb zaehlt vor allem das Verhaeltnis der Farben
const rot=(p,i)=>p[i]>36&&p[i]>p[i+1]*1.8&&p[i]>p[i+2]*1.6;
// Die Leiste steht mittig: links eine senkrechte Kante, rechts gleich weit von der Mitte. So wird sie mit vollem Leben gefunden
function suche({px,w,h}){const Z=[];for(let y=4;y<h-3;y++){let xl=-1;for(let x=Math.round(w*.1);x<w*.44;x++){if(!rot(px,(y*w+x)*4)||rot(px,(y*w+x-2)*4)||rot(px,(y*w+x-3)*4))continue;let n=0;for(let i=0;i<12;i++)if(rot(px,(y*w+x+i)*4))n++;if(n>=11){xl=x;break}}
  if(xl<0){Z.push(null);continue}let xe=-1;for(let x=Math.min(w-4,Math.round(w*.92));x>w/2;x--){if(!rot(px,(y*w+x)*4))continue;let n=0;for(let i=0;i<12;i++)if(rot(px,(y*w+x-i)*4))n++;if(n>=10){xe=x;break}}if(xe<0){Z.push(null);continue}
  let n=0;for(let x=xl;x<=xe;x+=2)if(rot(px,(y*w+x)*4))n++;Z.push(n/((xe-xl)/2+1)>.55?[xl,xe]:null)}
 let b=null;for(let i=0;i<Z.length;i++){if(!Z[i])continue;let j=i,mi=Z[i];while(j+1<Z.length&&(Z[j+1]?Math.abs(Z[j+1][0]-mi[0])<=1&&Math.abs(Z[j+1][1]-mi[1])<=2:Z[j+2]&&Math.abs(Z[j+2][0]-mi[0])<=1&&Math.abs(Z[j+2][1]-mi[1])<=2))j++;
  const n=j-i+1,[xl,xe]=mi;if(n>=6&&n<=34&&Math.abs(xl-(w-1-xe))<=4&&xe-xl>=w*.16&&(!b||n>b.n))b={xl,xr:xe,y0:i+4,y1:j+4,n};i=j}
 return b}
function fuellung({px,w},g){const a=Math.round(g.y0+(g.y1-g.y0)*.25),b=Math.round(g.y0+(g.y1-g.y0)*.75),voll=x=>{let n=0,m=0;for(let y=a;y<=b;y++){m++;if(rot(px,(y*w+x)*4))n++}return n/m>=.5};const V=[];for(let x=g.xl;x<=g.xr;x++)V.push(voll(x)?1:0);let links=0;for(let i=0;i<4;i++)links+=V[i+1]||0;
 let e=-1;for(let i=V.length-1;i>=0;i--){if(!V[i])continue;let n=0;for(let k=0;k<6;k++)n+=V[i-k]??1;if(n>=5){e=i;break}}
 return{da:links>=3,f:e<0?0:e>=V.length-4?1:(e+1)/V.length}}
// Welche Farbe hat der Name an der Leiste? Boss golden, seltene Gegner gelb, magische blau, normale weiss.
// Gold und Gelb liegen nah beieinander, deshalb zaehlt zusaetzlich die Breite: Die Leiste eines Bosses ist etwa 976 Pixel breit, jede andere 486 (bei 1440 Pixel Bildhoehe)
const BREIT=330;
function farbe({px,w,h},g){const b=g.xr-g.xl,x0=Math.round(g.xl+b*.1),x1=Math.round(g.xr-b*.1),zaehl=(y0,y1,min)=>{y0=Math.max(0,y0);y1=Math.min(h-1,y1);let mx=0;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=(y*w+x)*4;if(px[i+1]>px[i]*.33&&px[i+1]>mx)mx=px[i+1]}const T=Math.max(min,mx*.62),n={gold:0,gelb:0,blau:0,weiss:0};for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=(y*w+x)*4,r=px[i],q=px[i+1],c=px[i+2];if(q<T||q<r*.33)continue;if(c>r*1.15)n.blau++;else if(c<q*.8&&q<=r*.87)n.gold++;else if(c<q*.75)n.gelb++;else n.weiss++}return{n,s:n.gold+n.gelb+n.blau+n.weiss,a:Math.max(1,(y1-y0+1)*(x1-x0+1))}};
 const hh=g.y1-g.y0+1,wahl=(z,teil)=>{const[k,v]=Object.entries(z.n).sort((a,b)=>b[1]-a[1])[0];return v>z.s*teil?k:'weiss'};const in0=zaehl(g.y0,g.y1,52);if(in0.s>in0.a*.006)return wahl(in0,.5);
 for(const [y0,y1] of [[g.y1+2,g.y1+2+Math.round(hh*1.5)],[g.y0-2-Math.round(hh*1.5),g.y0-2]]){const z=zaehl(y0,y1,84);if(z.s>z.a*.012&&z.s<z.a*.3){const k=wahl(z,.66);if(k==='gold'||k==='gelb')return k}}return null}
// Lebenskugel: Wie hoch steht das Rot? Der untere Teil muss rot sein, sonst ist es ein Ladebildschirm oder etwas verdeckt sie
function kugel({px,w,h}){const r=h*.44,mx=w/2,my=h/2,Z=[];for(let y=Math.round(my-r*.9);y<=my+r*.86;y++){let n=0,m=0;const b=Math.sqrt(Math.max(0,r*r-(y-my)**2))*.78;for(let x=Math.round(mx-b);x<=mx+b;x++){m++;const i=(y*w+x)*4;if(px[i]>38&&px[i]>px[i+1]*1.5&&px[i]>px[i+2]*1.35)n++}Z.push(m>3?n/m:0)}
 const u=Z.slice(-3);if(u.filter(v=>v>.4).length<2)return null;let oben=Z.length;for(let i=Z.length-1;i>=0;i--){if(Z[i]>.4)oben=i;else if(!(Z[i-1]>.4||Z[i-2]>.4))break}return Math.min(1,(Z.length-oben)/(Z.length*.93))}
// Erfahrungsbalken ganz unten in der Mitte: 20 Felder, gefuellt ist er hell orange. Bild: 1040 x 16 bei 1440 Pixel Bildhoehe, mittig. null, wenn er nicht zu sehen ist
function erfahrung({px,w,h}){const warm=(x,y)=>{const i=(y*w+x)*4;return px[i]>95&&px[i]>px[i+1]*1.06&&px[i+1]>px[i+2]*1.08&&px[i]-px[i+2]>28},L=Math.round(w*(.5-515.8/1040)),R=Math.round(w*(.5+515.8/1040));let best=null;
 for(let y=1;y<h-2;y++){let bis=-1,leer=0,n=0;for(let x=L+3;x<=R;x++){if(warm(x,y)||warm(x,y+1)){bis=x;n++;leer=0}else if(++leer>14*w/1040)break}if(bis>L+6&&n/(bis-L)>.55&&(!best||n>best.n))best={n,bis,y}}
 // Rechts vom gefuellten Teil ist der Balken grau. Sonst ist es kein Balken
 if(!best)return null;{let g=0,m=0;for(let x=best.bis+6;x<R-4;x++){const i=(best.y*w+x)*4;m++;if(Math.abs(px[i]-px[i+2])<22&&px[i]<130)g++}if(m>20&&g/m<.85)return null}const p=(best.bis-L)/(R-L);return p>1.01?null:Math.max(0,Math.min(1,p))}
// t in Millisekunden. Gibt Ereignisse zurueck: boss, stand, pause, wucht, tot, weg, knapp
function neu(){let g=null,kand=null,alt=null,B=null,K={hoch:0,tief:0,min:1,n:0},Q={l:[],n:0,an:false,leer:0};
 const med=l=>{const s=[...l].sort((a,b)=>a-b);return s[s.length>>1]};
 const los=(t,f)=>({seit:null,f,t,weg:0,verlust:0,salve:0,salveT:0,treffer:0,v:[[t,f]],combo:0,comboT:0,hp:[],wuchtT:-1e9,phasen:1,max:0,salveMax:0});
 const hp=()=>{if(!B||B.hp.length<2)return null;const m=med(B.hp),nah=B.hp.filter(x=>Math.abs(x/m-1)<.25);return nah.length>=2&&nah.length>=B.hp.length*.6?med(nah):null};
 const ende=(t,o)=>{const b=B;B=null;if(!b.seit){o.push({art:'weg'});return}const vor=b.v.find(x=>x[0]>=b.t-700)||b.v[0],tempo=(vor[1]-b.f)/Math.max(.12,(b.t-vor[0])/1000),tot=b.f<=.06||b.f<=.4&&tempo*.6>=b.f;if(!tot){o.push({art:'weg'});return}
   B=b;const h=hp();B=null;const ms=Math.max(200,b.t-b.seit+60),ges=b.verlust+b.f;o.push({art:'tot',ms,hp:h?Math.round(h*ges):null,dps:h?Math.round(h*ges/(ms/1000)):null,wucht:b.max,phasen:b.phasen})};
 function oben(bild,t){const o=[];if(!B){let c=suche(bild);if(!c&&alt){const r=fuellung(bild,alt);if(r.da&&r.f>.05&&r.f<1){const y=(alt.y0+alt.y1)>>1;let k=0;for(let d=2;d<5;d++)if(!rot(bild.px,(y*bild.w+alt.xl-d)*4))k++;if(k>=2)c=alt}}
    if(!c){kand=null;return o}if(kand&&Math.abs(kand.c.xl-c.xl)<=2&&Math.abs(kand.c.y0-c.y0)<=2){if(++kand.n<(c===alt?4:3))return o;if(kand.nein)return o;if(c.xr-c.xl<BREIT){kand.nein=true;return o}const fa=farbe(bild,c);if(fa!=='gold'&&fa!=='gelb'){if(fa)kand.nein=true;if(fa||kand.n<9)return o}g=alt=c;const r=fuellung(bild,g);B=los(t,r.f);kand=null;o.push({art:'boss',g})}else kand={c,n:1};return o}
  const r=fuellung(bild,g);if(!r.da&&r.f<.5){if(++B.weg>=3)ende(t,o);return o}B.weg=0;const d=B.f-r.f;
  if(d<-.05){// Neue Phase oder der Boss heilt sich
    B.phasen++;B.salve=0;B.f=r.f;B.v=[[t,r.f]];B.t=t;return o}
  if(d>.0015){if(!B.seit)B.seit=B.t;B.verlust+=d;if(t-B.comboT>2100)B.combo=0;if(t-B.comboT>=90){B.combo++;B.comboT=t}if(!B.salve)B.salveT=B.t;B.salve+=d;B.treffer=t;B.f=r.f}
  else if(B.salve&&t-B.treffer>2100){o.push({art:'pause',p:B.salve,ms:B.treffer-B.salveT});B.salve=0}
  B.t=t;B.v.push([t,B.f]);while(B.v.length>2&&B.v[0][0]<t-1500)B.v.shift();
  const v=B.v.find(x=>x[0]>=t-380)||B.v[0],w=v[1]-B.f;B.max=Math.max(B.max,w);B.salveMax=Math.max(B.salveMax,B.salve);if(w>=.22&&t-B.wuchtT>6000&&B.f>.02){B.wuchtT=t;const h=hp();o.push({art:'wucht',p:w,n:h?Math.round(h*w):null})}
  if(B.seit){const h=hp();if(t-B.comboT>2100)B.combo=0;o.push({art:'stand',f:B.f,combo:B.combo,salve:B.salve,n:h?Math.round(h*B.salve):null,ms:t-B.seit})}
  return o}
 // Gelesene Schadenszahl. Sie gehoert zum Lebensverlust der laufenden Salve, daraus folgt das ganze Leben des Bosses. Was nicht dazu passt, ist verlesen
 function zahl(n,salve){if(!B||!(n>0)||salve<.02)return false;const x=n/salve,m=B.hp.length>=3?med(B.hp):null;if(m&&Math.abs(x/m-1)>.6)B.hp.push(x);else B.hp.push(x);if(B.hp.length>15)B.hp.shift();return true}
 function leben(bild,t){const v=kugel(bild),o=[];{// Wenig Leben heisst: unter 30 % von dem, was du zuletzt dauerhaft hattest. Wer Leben reserviert, hat nie eine volle Kugel
   if(v===null)Q.leer++;else{Q.leer=0;Q.l.push(v);if(Q.l.length>400)Q.l.shift()}const s=Q.l.length>=25?[...Q.l].sort((a,b)=>b-a)[Q.l.length>>3]:null,q=v===null||s===null||s<.15?null:v/s,an=q!==null&&(Q.an?q<.42:q<.3);Q.n=an!==Q.an?Q.n+1:0;// Fast leer sieht man kein Rot mehr. Dann bleibt die Warnung noch gut zwei Sekunden stehen
   if(Q.an&&v===null?Q.leer>20:Q.n>=2){Q.an=an;Q.n=0;o.push({art:'wenig',an,p:q})}}
  if(v===null){K.n=0;return o}if(v>=.68){if(K.tief&&t-K.tief<6000&&K.min<=.24)o.push({art:'knapp',p:K.min});K={hoch:t,tief:0,min:1,n:0};return o}
  if(v<=.24&&K.hoch&&(K.tief||t-K.hoch<2500)){K.n++;if(K.n>=2){K.tief=t;K.min=Math.min(K.min,v)}}return o}
 return{oben,zahl,leben,tot(){K={hoch:0,tief:0,min:1,n:0};Q.an=false},get ort(){return B?g:null},get salve(){return B?.salve||0},get boss(){return!!B}}}
raus({neu,farbe,suche,fuellung,kugel,erfahrung})})(x=>{if(typeof module!=='undefined'&&module.exports)module.exports=x;else window.Kampf=x});
