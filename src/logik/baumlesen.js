// Liest den offenen Passivbaum aus einem Bildschirmfoto: erst Lage und Zoom finden, dann je Knoten die Ringfarbe pruefen.
const B=require('../daten/baum.json');const K=B.knoten;
const IDS=Object.keys(K).filter(i=>K[i].t!=='S'),NX=IDS.map(i=>K[i].x),NY=IDS.map(i=>K[i].y);
const XS=new Float32Array(IDS.length),YS=new Float32Array(IDS.length);
const RAD={k:49,A:49,N:76,J:62,K:110};// Radius des Rings in Baumeinheiten
// Mittelwert ueber ein Quadrat mit halber Kantenlaenge r, schnell ueber Summenbild
function weich(l,w,h,r){const S=new Float64Array((w+1)*(h+1));for(let y=0;y<h;y++){let z=0;for(let x=0;x<w;x++){z+=l[y*w+x];S[(y+1)*(w+1)+x+1]=S[y*(w+1)+x+1]+z}}const o=new Float32Array(w*h);
 for(let y=0;y<h;y++){const a=Math.max(0,y-r),b=Math.min(h,y+r+1);for(let x=0;x<w;x++){const c=Math.max(0,x-r),d=Math.min(w,x+r+1);o[y*w+x]=(S[b*(w+1)+d]-S[a*(w+1)+d]-S[b*(w+1)+c]+S[a*(w+1)+c])/((b-a)*(d-c))}}return o}
// Kleine helle Scheiben im halbierten Bild
function flecken(l,w,h,r,n){const a=weich(l,w,h,Math.max(1,Math.round(r*.7))),b=weich(l,w,h,Math.round(r*2.2)),d=new Float32Array(w*h);for(let i=0;i<d.length;i++)d[i]=(a[i]-b[i])/(b[i]+25);
 const p=[],m=Math.max(2,Math.round(r));for(let y=m;y<h-m;y++)for(let x=m;x<w-m;x++){const v=d[y*w+x];if(v<.12)continue;let max=true;for(let j=-m;j<=m&&max;j++)for(let i=-m;i<=m;i++)if(d[(y+j)*w+x+i]>v){max=false;break}if(max)p.push([x,y,v])}
 return p.sort((x,y)=>y[2]-x[2]).slice(0,n)}
// px: Bildpunkte BGRA (wie Electron sie liefert) oder RGBA mit rgb=true
// Je nach Bildschirm (HDR, Farbprofil) kommt die Aufnahme heller oder dunkler an als im Spiel. Der Grund des Baums hat normal die Helligkeit 27.
// Weicht der haeufigste dunkle Ton davon ab, wird das ganze Bild darauf zurueckgerechnet
function klar(px){const h=new Uint32Array(256);for(let i=0;i<px.length;i+=4*37)h[Math.round((px[i]+px[i+1]+px[i+2])/3)]++;let m=0,b=0;for(let i=3;i<130;i++){const s=h[i-1]+h[i]+h[i+1];if(s>b){b=s;m=i}}
 if(!b||m>=19&&m<=38)return px;const g=Math.log(27/255)/Math.log(m/255),t=new Uint8Array(256);for(let i=0;i<256;i++)t[i]=Math.round(255*Math.pow(i/255,g));const o=new Uint8Array(px.length);for(let i=0;i<px.length;i+=4){o[i]=t[px[i]];o[i+1]=t[px[i+1]];o[i+2]=t[px[i+2]];o[i+3]=255}return o}
function lage(px,W,H,rgb,nur){const w=W>>1,h=H>>1,l=new Float32Array(w*h);let blau=0,n=0;const R=rgb?0:2,Bl=rgb?2:0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let r=0,g=0,b=0;for(const [i,j] of [[0,0],[1,0],[0,1],[1,1]]){const p=((2*y+j)*W+2*x+i)*4;r+=px[p+R];g+=px[p+1];b+=px[p+Bl]}l[y*w+x]=(r+g+b)/12;if(y>h*.1&&y<h*.8&&!(x&3)&&!(y&3)){n++;if((b>r+16||b>r*1.2&&b>=16)&&r<4*55&&b<4*80)blau++}}
 // Der Baum hat fast ueberall denselben dunkelblauen Grund. Sonst gar nicht erst suchen
 if(blau/n<.3)return{blau:blau/n,fehlt:'grund'};
 const kand=[];const Z=6,BW=Math.ceil(w/Z)+2;
 const nimm=best=>{const g=fein(best,W,H);if(!g.s)return;const q=ringe(px,W,H,g,rgb),k=q.an.size+q.aus.size;g.ring=k/(k+q.unklar.size||1);g.n=k;if(k>=20&&(!sieger||g.ring>sieger.ring))sieger=g};let sieger=null;
 // Uebliche Zoomstufen zuerst. Passt eine eindeutig, muss man die anderen nicht mehr durchrechnen
 for(const [s0,s1] of nur?[nur]:[[.115,.17],[.17,.26],[.075,.115],[.26,.42],[.42,.68]]){const r=49*Math.sqrt(s0*s1)/2;let best=null;
  // Nah herangezoomt sind weniger Knoten im Bild. Zu viele Flecken waeren dann nur Rauschen
  const p=flecken(l,w,h,r,Math.max(70,Math.min(260,Math.round(W*H/(s0*s1)*1.2e-5))));if(p.length<25)continue;
  // Zum Abstimmen reichen die deutlichsten Flecken, das spart den Grossteil der Rechenzeit
  const v=p.slice(0,120);for(let s=s0;s<s1;s*=1.008){const f=s/2;for(let i=0;i<XS.length;i++){XS[i]=NX[i]*f;YS[i]=NY[i]*f}
   // Stimmen fuer die Verschiebung. Der Bildausschnitt liegt immer innerhalb des Baums
   const x0=-12800*f-0,y0=-12700*f,gw=Math.ceil((25500*f+w)/Z)+3,gh=Math.ceil((25400*f+h)/Z)+3,a=new Uint16Array(gw*gh);let m=0,mi=0;
   for(const q of v)for(let i=0,A=q[0]-x0,B2=q[1]-y0;i<XS.length;i++){const c=((A-XS[i])/Z|0),d=((B2-YS[i])/Z|0);if(c<0||d<0||c>=gw||d>=gh)continue;const j=d*gw+c;if(++a[j]>m){m=a[j];mi=j}}
   const quote=m/v.length;if(!best||quote>best.quote)best={quote,s,tx:((mi%gw+.5)*Z+x0)*2,ty:((mi/gw|0)+.5)*Z*2+y0*2,p,r}}
  if(best){kand.push(best);nimm(best);if(sieger&&sieger.ring>=.62&&sieger.n>=60&&sieger.treff/Math.min(sieger.sicht,sieger.flecken)>=.5)break}}
 if(!kand.length)return{fehlt:'flecken',blau:blau/n};
 // Es gewinnt die Zoomstufe, bei der die meisten Knoten wirklich einen Ring haben
 return sieger?{...sieger,blau:blau/n}:{fehlt:'passung',blau:blau/n}}
// Feinausrichtung: Knoten den naechsten Flecken zuordnen, Zoom und Verschiebung ausgleichen
function fein(best,W,H){let {s,tx,ty,p}=best,treff=0,sicht=0;for(const g of [16,10,7,5,4,4]){let n=0,sx=0,sy=0,su=0,sv=0,sxu=0,sxx=0;sicht=0;for(let i=0;i<NX.length;i++){const u=NX[i]*s+tx,v=NY[i]*s+ty;if(u<0||v<0||u>=W||v>=H)continue;sicht++;let d=g*g,t=null;for(const q of p){const a=q[0]*2+1-u,b=q[1]*2+1-v,e=a*a+b*b;if(e<d){d=e;t=q}}if(!t)continue;n++;const X=NX[i],Y=NY[i],U=t[0]*2+1,V=t[1]*2+1;sx+=X;sy+=Y;su+=U;sv+=V;sxu+=X*U+Y*V;sxx+=X*X+Y*Y}
  if(n<20)return{fehlt:'passung',quote:best.quote,n};const q=(sxu-(sx*su+sy*sv)/n)/(sxx-(sx*sx+sy*sy)/n);s=q;tx=(su-q*sx)/n;ty=(sv-q*sy)/n;treff=n}
 return{s,tx,ty,treff,flecken:p.length,sicht,quote:best.quote}}
// Ringfarbe je Knoten: golden = geskillt, grau = frei, sonst unklar (verdeckt, Mausvorschau, Leuchten)
function ringe(px,W,H,g,rgb,maske){const R=rgb?0:2,Bl=rgb?2:0,o={an:new Set(),aus:new Set(),unklar:new Set(),frei:new Set()};const N=28;
 for(const id of IDS){const k=K[id],u=k.x*g.s+g.tx,v=k.y*g.s+g.ty,rr=RAD[k.t]*g.s;if(u<rr*1.3||v<rr*1.3||u>=W-rr*1.3||v>=H-rr*1.3)continue;if(maske&&u>maske[0]-rr&&u<maske[2]+rr&&v>maske[1]-rr&&v<maske[3]+rr)continue;let gold=0,grau=0,n=0,orange=0;
  for(const f of [.82,.9])for(let a=0;a<N;a++){const p=(Math.round(v+Math.sin(a/N*6.2832)*rr*f)*W+Math.round(u+Math.cos(a/N*6.2832)*rr*f))*4,r=px[p+R],gr=px[p+1],b=px[p+Bl];n++;if(r>125&&r-b>42&&gr>b+18&&r>gr||r>105&&b<r*.74&&gr>b*1.14&&r>gr){gold++;if(gr<r*.69)orange++}else if(Math.abs(r-b)<48&&r>28&&r<175&&Math.abs(r-gr)<30)grau++}
  // Mit freien Punkten faerbt das Spiel alles Erreichbare orange (Gruen zu Rot um 0,58). Verteiltes ist hellgold (um 0,82)
  if(gold/n>=.45&&orange>gold*.5){o.aus.add(id);o.frei.add(id);continue}
  (gold/n>=.6?o.an:grau/n>=.68?o.aus:o.unklar).add(id)}
 return o}
// Neuer Punktestand. alt: bisher gespeicherte Knoten, start: Startknoten der Klasse
function stand(r,alt,start){const A=new Set(alt),sichtbar=i=>r.an.has(i)||r.aus.has(i)||r.unklar.has(i);
 // Unklare oder nicht sichtbare Knoten behalten ihren alten Stand
 // Ein unklarer Knoten zwischen zwei goldenen muss geskillt sein, sonst waere der Weg unterbrochen
 const bruecke=i=>r.unklar.has(i)&&(K[i].a||[]).filter(o=>r.an.has(o)||o===start).length>=2;
 const da=i=>r.an.has(i)||bruecke(i)||!r.aus.has(i)&&A.has(i);const neu=new Set(),q=[start],gesehen=new Set([start]);while(q.length)for(const o of K[q.pop()].a||[])if(!gesehen.has(o)&&K[o]?.t!=='S'&&da(o)){gesehen.add(o);neu.add(o);q.push(o)}
 const lose=[...r.an].filter(i=>!neu.has(i));
 return{belegt:[...neu],dazu:[...neu].filter(i=>!A.has(i)),weg:[...A].filter(i=>!neu.has(i)),wegFrei:[...A].filter(i=>!neu.has(i)&&r.frei?.has(i)).length,lose,sicht:[...A].filter(sichtbar).length,frei:r.frei?.size||0}}
// Mehrere Bilder zusammen: Der Baum passt nie ganz auf den Bildschirm. Was sicher gesehen wurde, bleibt, das neueste Bild gewinnt
const leereSicht=()=>({an:new Set(),aus:new Set(),unklar:new Map(),frei:new Set(),feld:null});
function sammle(b,x){for(const i of x.an){b.an.add(i);b.aus.delete(i);b.frei.delete(i);b.unklar.delete(i)}for(const i of x.aus){b.aus.add(i);b.an.delete(i);b.frei.delete(i);b.unklar.delete(i)}for(const i of x.frei)b.frei.add(i);for(const i of x.unklar)if(!b.an.has(i)&&!b.aus.has(i))b.unklar.set(i,(b.unklar.get(i)||0)+1);b.feld=x.feld;return b}
// Stand aus allen Bildern. Goldene Gruppen ohne Anschluss haengen ueber Knoten ausserhalb der Bilder am Rest: Der kuerzeste Weg dorthin gilt als vermutet
function gesamt(b,alt,start){const r={an:b.an,aus:b.aus,unklar:new Set(b.unklar.keys()),frei:b.frei};let s=stand(r,alt,start);const A=new Set(alt),verm=new Set();
 const sicher=i=>b.an.has(i)||b.aus.has(i),inseln=[];{const rest=new Set(s.lose);while(rest.size){const a=rest.values().next().value,l=[a];rest.delete(a);for(let i=0;i<l.length;i++)for(const o of K[l[i]].a||[])if(rest.delete(o))l.push(o);if(l.length>1)inseln.push(l)}}
 const netz=new Set([start,...s.belegt]);
 while(inseln.length){const ziel=new Map();inseln.forEach((l,n)=>l.forEach(i=>ziel.set(i,n)));const d=new Map(),vor=new Map(),eimer=[[...netz]];for(const i of netz)d.set(i,0);let treff=null;
  // Kosten in Zehnteln: frueher verteilte Knoten fast umsonst, neue 1
  for(let c=0;c<eimer.length&&!treff&&c<400;c++)for(const i of eimer[c]||[]){if(d.get(i)!==c)continue;if(ziel.has(i)){treff=i;break}for(const o of K[i]?.a||[]){if(K[o]?.t==='S'||!K[o]||K[o].g!==K[start].g&&K[o].g||b.aus.has(o))continue;const k=c+(b.an.has(o)||A.has(o)?1:10);if(k<(d.get(o)??1e9)){d.set(o,k);vor.set(o,i);(eimer[k]??=[]).push(o)}}}
  if(!treff)break;const n=ziel.get(treff);for(let i=treff;i!==undefined&&!netz.has(i);i=vor.get(i)){netz.add(i);if(!sicher(i))verm.add(i)}for(const i of inseln[n])netz.add(i);inseln.splice(n,1)}
 netz.delete(start);const belegt=[...netz];
 // Offen ist, was verteilt sein koennte und noch in keinem Bild zu sehen war
 const offen=new Set(verm);for(const i of belegt){if(!sicher(i)&&(b.unklar.get(i)||0)<2)offen.add(i);if(b.an.has(i))for(const o of K[i].a||[])if(o!==start&&K[o]&&K[o].t!=='S'&&!K[o].g&&!sicher(o)&&!b.unklar.has(o))offen.add(o)}
 return{belegt,dazu:belegt.filter(i=>!A.has(i)),weg:[...A].filter(i=>!netz.has(i)),wegFrei:[...A].filter(i=>!netz.has(i)&&b.frei.has(i)).length,lose:inseln.flat(),frei:b.frei.size,vermutet:[...verm],offen:[...offen],richtung:richtung(offen,b.feld)}}
// Wo vom letzten Bild aus das naechste Offene liegt
function richtung(offen,f){if(!f||!offen.size)return null;let be=null,bd=1e18;for(const i of offen){const x=K[i].x,y=K[i].y,dx=x<f[0]?x-f[0]:x>f[2]?x-f[2]:0,dy=y<f[1]?y-f[1]:y>f[3]?y-f[3]:0,d=dx*dx+dy*dy;if(d&&d<bd){bd=d;be=[dx,dy]}}if(!be)return null;const[x,y]=be;return Math.abs(x)>=Math.abs(y)?x<0?'links':'rechts':y<0?'oben':'unten'}
function lies(px,W,H,alt,start,rgb,{nur,maske}={}){px=klar(px);const g=lage(px,W,H,rgb,nur);if(!g.s)return{fehlt:g.fehlt,blau:g.blau};
 // Sicher nur, wenn genug Flecken auf Knoten sitzen und die meisten Knoten einen lesbaren Ring haben
 if(g.treff<30||g.treff/Math.min(g.sicht,g.flecken)<.35)return{fehlt:'passung',blau:g.blau};const r=ringe(px,W,H,g,rgb,maske);const k=r.an.size+r.aus.size;if(k<30||k/(k+r.unklar.size)<.6)return{fehlt:'ringe',blau:g.blau};const m=60,sicher={an:[...r.an],aus:[...r.aus],unklar:[...r.unklar],frei:[...r.frei],feld:[(m-g.tx)/g.s,(m-g.ty)/g.s,(W-m-g.tx)/g.s,(H-m-g.ty)/g.s]};return{...stand(r,alt,start),sicher,lage:g,zahl:[r.an.size,r.aus.size,r.unklar.size]}}
module.exports={leereSicht,sammle,gesamt,klar,lage,ringe,stand,lies,K,IDS,RAD};
