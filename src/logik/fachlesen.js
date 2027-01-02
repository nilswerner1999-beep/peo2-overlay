// Liest Spezialfaecher (Essenz, Runen, Riss, Delirium, Ritual, Expedition, Abgrund, Fragmente, Gemmen), ohne deren Aufbau zu kennen:
// Belegte Felder haben blauen Grund. Jedes davon wird mit den Originalbildern des Spiels verglichen, erst grob, dann Punkt fuer Punkt.
const L=require('./truhelesen');const N=70,G=L.G; // N: Kantenlaenge, auf die Feld und Symbol gebracht werden
// Tonkurven: wie hell eine Farbe des Originals auf der Aufnahme ankommt. Gleich, HDR zu dunkel, HDR zu hell
const kurve=(x,y)=>Uint8Array.from({length:256},(_,v)=>{let i=0;while(i<x.length-2&&v>x[i+1])i++;const t=Math.max(0,Math.min(1,(v-x[i])/(x[i+1]-x[i])));return Math.round(y[i]*(1-t)+y[i+1]*t)});
const KURVEN=[kurve([0,255],[0,255]),require('./symbolbild').HART,kurve([0,4,24,44,64,84,104,124,144,160,255],[8,17,55,84,119,151,181,214,244,255,255]),kurve([0,60,120,200,255],[0,75,150,235,255]),
 // Gemessen an echten HDR-Aufnahmen des Overlays: Dunkles fast schwarz, Helles steil nach oben
 kurve([0,5,20,35,50,65,80,95,110,125,140,155,170,200,255],[0,1,6,15,28,46,68,99,123,170,205,220,238,251,255])];
const GRUND=[3,3,54];
// Felder mit blauem Grund als zusammenhaengende Flaechen. Aneinander liegende werden geteilt
function felder(px,W,H,rgb){const R=rgb?0:2,B=rgb?2:0,m=new Uint8Array(W*H);for(let i=0;i<W*H;i++){const r=px[i*4+R],g=px[i*4+1],b=px[i*4+B];// HDR-Aufnahmen kommen viel dunkler an: Dann ist der Grund nur noch etwa 0, 1, 12
  m[i]=b>r+14&&b>g+14&&b>r*1.45&&r<70&&g<70&&b<150||b>=6&&b<=45&&b>=r*2+3&&b>=g*1.7+2?1:0}
 const nr=new Uint8Array(W*H),roh=[],q=new Int32Array(W*H);for(let p=0;p<W*H;p++){if(!m[p]||nr[p])continue;let e=0,a=0;q[e++]=p;nr[p]=1;let x0=W,x1=0,y0=H,y1=0;while(a<e){const i=q[a++],x=i%W,y=(i/W)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(x&&m[i-1]&&!nr[i-1]){nr[i-1]=1;q[e++]=i-1}if(x<W-1&&m[i+1]&&!nr[i+1]){nr[i+1]=1;q[e++]=i+1}if(y&&m[i-W]&&!nr[i-W]){nr[i-W]=1;q[e++]=i-W}if(y<H-1&&m[i+W]&&!nr[i+W]){nr[i+W]=1;q[e++]=i+W}}
  if(e>60)roh.push([x0,y0,x1+1,y1+1,e])}
 // Ein grosses Symbol kann den Grund in mehrere Stuecke teilen: Stuecke zusammenlegen, solange daraus hoechstens ein Feld wird
 roh.sort((a,b)=>b[4]-a[4]);const l=[];for(const f of roh){const z=l.find(o=>Math.max(o[2],f[2])-Math.min(o[0],f[0])<=74&&Math.max(o[3],f[3])-Math.min(o[1],f[1])<=74&&(Math.min(o[2],f[2])-Math.max(o[0],f[0])>-6||Math.min(o[3],f[3])-Math.max(o[1],f[1])>-6));if(z){z[0]=Math.min(z[0],f[0]);z[1]=Math.min(z[1],f[1]);z[2]=Math.max(z[2],f[2]);z[3]=Math.max(z[3],f[3]);z[4]+=f[4]}else l.push([...f])}
 const o=[];for(const [x0,y0,x1,y1,n] of l){const w=x1-x0,h=y1-y0;if(n<150||w<50||h<50)continue;
  if(w<=76&&h<=76){if(Math.abs(w-h)<=5)o.push([x0,y0,w,h]);continue}
  // Nebeneinander liegende Felder sind manchmal zusammengewachsen. Der Abstand zweier Felder ist ihre Groesse plus hoechstens 15 Punkte Rahmen
  const teil=(lang,kurz)=>{const g=kurz>=65?70:kurz>=56?63:0;if(!g||kurz>76)return null;for(let k=2;k<=12;k++){const p=(lang-g)/(k-1);if(p>=g-1&&p<=g+15)return Array.from({length:k},(_,i)=>[Math.round(i*p),g])}return null};
  const q=teil(w,h);if(q){for(const [d,g] of q)o.push([x0+d,y0,g,h]);continue}const s2=teil(h,w);if(s2){for(const [d,g] of s2)o.push([x0,y0+d,w,g]);continue}
  if(Math.abs(w-h)<=6&&w>=110&&w<=150)o.push([x0,y0,w,h])}
 // In einem Fach sind alle Felder gleich gross (63 oder 70). Die blaue Flaeche ist oft ein paar Punkte kleiner: Spiel in beide Richtungen merken
 const k=o.filter(f=>f[2]<80),s=k.filter(f=>f[2]>=65||f[3]>=65).length>=k.length/2?70:63;
 return o.filter(f=>f[2]>80||Math.max(f[2],f[3])>=s-7&&Math.max(f[2],f[3])<=s+4).map(([x,y,w,h])=>{if(w>80)return{x,y,s:Math.max(w,h),dx:[0],dy:[0]};const sp=(a,b)=>{const z=[];for(let d=Math.min(0,b-s)-1;d<=Math.max(0,b-s)+1;d++)z.push(d);return z};return{x,y,s,w,h,dx:sp(x,w),dy:sp(y,h)}})}
// Ausschnitt auf n x n bringen
function hole(px,W,H,rgb,x,y,w,h,n=N){const o=new Float32Array(n*n*3),R=rgb?0:2,B=rgb?2:0,K=[R,1,B];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=Math.max(0,Math.min(W-1.01,x+(i+.5)*w/n-.5)),v=Math.max(0,Math.min(H-1.01,y+(j+.5)*h/n-.5)),a=u|0,b=v|0,fu=u-a,fv=v-b,p=(b*W+a)*4,q=p+W*4;for(let k=0;k<3;k++){const c=K[k];o[(j*n+i)*3+k]=(px[p+c]*(1-fu)+px[p+4+c]*fu)*(1-fv)+(px[q+c]*(1-fu)+px[q+4+c]*fu)*fv}}return o}
// Alles ausser Rand und der Zahl oben links
const DRIN=[],SICHT=(x,y)=>x>2&&y>2&&x<N-3&&y<N-3&&!(x<30&&y<28);for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(SICHT(x,y))DRIN.push(y*N+x);
const norm=(f,k)=>{const n=DRIN.length,o=new Float32Array(n*3),m=[0,0,0];for(let i=0;i<n;i++)for(let c=0;c<3;c++){const v=k?k[Math.round(f[DRIN[i]*3+c])]:f[DRIN[i]*3+c];o[i*3+c]=v;m[c]+=v}for(let c=0;c<3;c++)m[c]/=n;let q=0;for(let i=0;i<n;i++)for(let c=0;c<3;c++){const v=o[i*3+c]-=m[c];q+=v*v}q=Math.sqrt(q)||1;for(let i=0;i<o.length;i++)o[i]/=q;return o};
const grob=(f,k)=>{const o=new Float32Array(G*G*3),z=new Float32Array(G*G),s=G/N;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const j=Math.min(G-1,y*s|0)*G+Math.min(G-1,x*s|0);z[j]++;for(let c=0;c<3;c++){const v=f[(y*N+x)*3+c];o[j*3+c]+=k?k[Math.round(v)]:v}}const da=i=>{const y=i/G|0,x=i%G;return!(y<10&&x<10)&&y>0&&x>0&&y<G-1&&x<G-1},m=[0,0,0];let n=0;for(let i=0;i<G*G;i++)if(da(i)){n++;for(let c=0;c<3;c++)m[c]+=o[i*3+c]/=z[i]}let q=0;for(let i=0;i<G*G;i++)for(let c=0;c<3;c++){const v=o[i*3+c]=da(i)?o[i*3+c]-m[c]/n:0;q+=v*v}q=Math.sqrt(q)||1;for(let i=0;i<o.length;i++)o[i]/=q;return o};
const punkt=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s};
// atlas: {ids, px: Uint8Array mit N x N BGRA je Symbol, Farben schon mit der Deckkraft verrechnet}
function werk(atlas){const S=atlas.ids.map((id,i)=>{const p=atlas.px.subarray(i*N*N*4,(i+1)*N*N*4),f=new Float32Array(N*N*3);for(let j=0;j<N*N;j++){const a=p[j*4+3]/255;for(let c=0;c<3;c++)f[j*3+c]=Math.min(255,GRUND[c]*(1-a)+p[j*4+2-c])}return{id,f,p,g:[],n:[]}});
 const G1=(s,k)=>s.g[k]??=grob(s.f,KURVEN[k]),N1=(s,k)=>s.n[k]??=norm(s.f,KURVEN[k]);
 // Farbton unabhaengig von der Helligkeit, nur wo das Symbol deckt
 const farbe=(c,s,k)=>{let e=0,n=0;const K=KURVEN[k];for(const i of DRIN){if(s.p[i*4+3]<200)continue;n++;const a=c[i*3],b=c[i*3+1],d=c[i*3+2],m=(a+b+d)/3,A=K[Math.round(s.f[i*3])],B=K[Math.round(s.f[i*3+1])],D=K[Math.round(s.f[i*3+2])],M=(A+B+D)/3;e+=Math.abs(a-m-A+M)+Math.abs(b-m-B+M)+Math.abs(d-m-D+M)}return n?e/n/3:99};
 // Eine Aufnahme hat ueberall dieselbe Tonkurve
 function tonkurve(cs){let be=0,bw=-1;KURVEN.forEach((_,k)=>{let w=0;for(const c of cs){const g=grob(c);let m=0;for(const s of S){const p=punkt(g,G1(s,k));if(p>m)m=p}w+=m}if(w>bw){bw=w;be=k}});return be}
 function bestimme(holen,k,xs,ys){const mx=xs[xs.length>>1],my=ys[ys.length>>1],g=grob(holen(mx,my)),l=S.map(s=>[s,punkt(g,G1(s,k))]).sort((a,b)=>b[1]-a[1]).slice(0,24).map(([s])=>({s,w:-1,c:null}));let ort=[mx,my],ow=-1;
  for(const dx of xs)for(const dy of ys){const c=holen(dx,dy),n=norm(c);for(const x of l){const p=punkt(n,N1(x.s,k));if(p>x.w){x.w=p;x.c=c}if(p>ow){ow=p;ort=[dx,dy]}}}
  l.sort((a,b)=>b.w-a.w);const t=l[0],nah=l.filter(x=>x.w>t.w-.08);for(const x of nah){x.e=farbe(x.c,x.s,k);x.z=x.w-x.e*.006}nah.sort((a,b)=>b.z-a.z);const a=nah[0],b=nah.find(x=>x.s.id!==a.s.id);
  // Form und Farbton zusammen: Essenzen gleicher Groesse unterscheidet nur die Farbe, Runen nur die Form
  // Kommt weit und breit nichts anderes in Frage, reicht eine schwaechere Aehnlichkeit. Fruchtkeimen verdeckt die Stufe ein Stueck des Bildes
  const klar=a.w>=.8&&(!b||a.z-b.z>=.012)||!b&&a.w>=(/wombgift$/.test(a.s.id)?.5:.72);return{ort,id:a.s.id,w:a.w,e:a.e,klar,zweiter:b?.s.id,ab:b?a.z-b.z:1}}
 return{tonkurve,bestimme}}
// Zahl oben links: Ziffernbilder in Graustufen vergleichen. Das klappt auch auf weichen oder umgerechneten Aufnahmen
const formen=l=>l.map(([z,pk])=>{const P=pk.map(p=>p.split(',').map(Number)),w=Math.max(...P.map(p=>p[0]))+1,h=Math.max(...P.map(p=>p[1]))+1,W=w+2,H=h+2,a=new Float32Array(W*H),o=new Float32Array(W*H);for(const [x,y] of P)a[(y+1)*W+x+1]=1;let m=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){let v=0,g=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const k=(i?1:2.4)*(j?1:2.4);g+=k;const X=x+i,Y=y+j;if(X>=0&&Y>=0&&X<W&&Y<H)v+=a[Y*W+X]*k}m+=o[y*W+x]=v/g}m/=W*H;let q=0;for(let i=0;i<o.length;i++){o[i]-=m;q+=o[i]*o[i]}q=Math.sqrt(q);return{z,w,h,W,H,o:o.map(v=>v/q)}});let ZI=null,RO=null;const ziffern=()=>ZI??=formen(require('../daten/truhe.json').ziffern),roemisch=()=>RO??=formen(require('../daten/truhe.json').roemisch);
// Beste Form in einem kleinen Suchbereich, unabhaengig von Helligkeit und Kontrast
const sucher=(v,B,T,formen)=>(xa,xe,ya,ye)=>{let b={g:-1};for(const t of formen)for(let x0=Math.max(1,xa);x0<=xe;x0++)for(let y0=Math.max(1,ya);y0<=ye;y0++){if(x0+t.W>B||y0+t.H>T)continue;const n=t.W*t.H;let m=0,q=0,s=0;for(let j=0;j<t.H;j++)for(let i=0;i<t.W;i++)m+=v[(y0-1+j)*B+x0-1+i];m/=n;for(let j=0;j<t.H;j++)for(let i=0;i<t.W;i++){const d=v[(y0-1+j)*B+x0-1+i]-m;q+=d*d;s+=d*t.o[j*t.W+i]}const g=q<n*400?-1:s/Math.sqrt(q);if(g>b.g)b={g,z:t.z,x:x0,y:y0,w:t.w,h:t.h}}return b};
const tinte=(v,B,r)=>{let m=0;for(let j=0;j<r.h;j++)for(let i=0;i<r.w;i++)m=Math.max(m,v[(r.y+j)*B+r.x+i]);return m};
// Roemische Stufe unten rechts auf ungeschnittenen Gemmen, von rechts nach links. c: Feld mit 69 x 69 Punkten
const ROEM=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX'];
function stufe(c){const F=L.F,B=F,T=30,v=new Float32Array(B*T);for(let j=0;j<T;j++)for(let i=0;i<B;i++){const p=((j+F-T)*F+i)*3;v[j*B+i]=Math.min(c[p],c[p+1],c[p+2])}const suche=sucher(v,B,T,roemisch());const a=suche(36,66,2,17);if(a.g<.7)return null;const unten=a.y+a.h,rechts=b=>b.x+b.w;
 // Ganz nach rechts gehen, dann nach links lesen. Bleibt daneben etwas Unklares stehen, gibt es keine Stufe statt einer falschen
 let b=a;for(let k=0;k<4;k++){const r=suche(rechts(b)-1,Math.min(66,rechts(b)+5),b.y-2,b.y+2);if(r.g<.66||Math.abs(r.y+r.h-unten)>2)break;b=r}
 let n=b.z;for(let k=0;k<5;k++){const l=suche(Math.max(1,b.x-15),b.x-4,b.y-2,b.y+2),nah=rechts(l)<=b.x+2&&b.x-rechts(l)<=5&&Math.abs(l.y+l.h-unten)<=2;if(l.g<.7||!nah){if(l.g>.55&&tinte(v,B,l)>.85*tinte(v,B,b))return null;break}n=l.z+n;b=l}const i=ROEM.indexOf(n);return i>0?i:null}
// II oder III unten rechts auf groesseren und perfekten Sphaeren: helle senkrechte Striche mit dunklem Rand, alle 6 Punkte einer. Ohne Striche ist es die normale Sorte
function sorte(c){const F=L.F,l=(x,y)=>{const p=(y*F+x)*3;return Math.min(c[p],c[p+1],c[p+2])},strich=(x,y)=>{let n=0;for(let j=0;j<11;j++){const m=(l(x,y+j)+l(x+1,y+j))/2;if(m>110&&l(x-1,y+j)<m*.45&&l(x+3,y+j)<m*.45)n++}return n>=8};let b=1;for(let y=45;y<=52;y++)for(let x=54;x<=64;x++){if(!strich(x,y))continue;let n=1;for(let k=1;k<4&&[0,-1,1].some(d=>strich(x-6*k+d,y));k++)n++;if(n>b)b=n}return b>3?1:b}
// Auf hellen Symbolen verschwimmt die Zahl. Dann hilft eine strenge Helligkeit, mehrere Stufen stimmen ab
function hart(px,W,H,rgb,x,y){const st={};for(const [dx,dy] of [[0,0],[1,0],[0,1],[-1,0],[0,-1]]){if(x+dx<0||y+dy<0||x+dx+L.F>W||y+dy+L.F>H)continue;const c=L.zelle(px,W,x+dx,y+dy,rgb);for(const h of [205,225,240,250]){const n=L.menge(c,h);if(n!==null)st[n]=(st[n]||0)+1}}const l=Object.entries(st).sort((a,b)=>b[1]-a[1]);return l.length&&(!l[1]||l[0][1]>=l[1][1]*2)?+l[0][0]:null}
// Jede Ziffer ist weiss mit einem schwarzen Rand von einem Punkt. Der Rand bleibt auch dort dunkel, wo ein helles Symbol bis an die Zahl reicht.
// Deshalb zaehlen beide: wie viel der Ziffer hell und wie viel vom Rand dunkel ist. Das haelt auch grelle HDR-Aufnahmen aus
let RA=null;const randformen=()=>RA??=require('../daten/truhe.json').ziffern.map(([z,pk])=>{const G=pk.map(p=>p.split(',').map(Number)),s=new Set(pk),O=new Map();for(const [x,y] of G)for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const k=(x+i)+','+(y+j);if(!s.has(k))O.set(k,[x+i,y+j])}return{z,G,O:[...O.values()],w:Math.max(...G.map(p=>p[0]))+1,h:Math.max(...G.map(p=>p[1]))+1}});
function rand(px,W,H,rgb,x,y){const B=66,T=30,v=new Float32Array(B*T);for(let j=0;j<T;j++)for(let i=0;i<B;i++){const X=x+i,Y=y+j;if(X>=0&&Y>=0&&X<W&&Y<H){const p=(Y*W+X)*4;v[j*B+i]=Math.min(px[p],px[p+1],px[p+2])}}
 // Wie hell ist Weiss hier? Der hellste Bereich links oben, wo nur die Zahl steht
 const l=[];for(let j=3;j<24;j++)for(let i=3;i<22;i++)l.push(v[j*B+i]);l.sort((a,b)=>b-a);const hi=l[14];if(hi<50)return null;const hell=hi*.62,dunkel=hi*.42;
 const suche=(xa,xe,ya,ye,vor)=>{let b=null,z2=0;for(const t of randformen())for(let x0=xa;x0<=xe;x0++)for(let y0=ya;y0<=ye;y0++){if(x0<1||y0<1||x0+t.w>=B||y0+t.h>=T)continue;let g=0,o=0,on=0;for(const [i,j] of t.G)if(v[(y0+j)*B+x0+i]>=hell)g++;g/=t.G.length;if(g<.8)continue;for(const [i,j] of t.O){const X=x0+i;if(vor&&X<vor.x+vor.w)continue;on++;const q=v[(y0+j)*B+X];if(q<=dunkel)o++;else if(q<hell)o+=.5}o=on?o/on:0;const s=g+o;if(!b||s>b.s){if(b&&b.z!==t.z)z2=Math.max(z2,b.s);b={s,g,o,z:t.z,x:x0,y:y0,w:t.w,h:t.h}}else if(t.z!==b.z)z2=Math.max(z2,s)}return b&&{...b,ab:b.s-z2}};
 let b=suche(3,15,3,12);if(!b||b.s<1.72)return null;for(;;){const l=b.x>10?suche(Math.max(2,b.x-13),b.x-6,b.y-4,b.y+4):null;if(l&&l.s>=1.72&&l.x+l.w<=b.x+2)b=l;else break}let n=b.z;
 for(let k=0;k<4;k++){const r=suche(b.x+b.w-1,b.x+b.w+4,Math.max(3,b.y-4),b.y+4,b);if(!r||r.s<1.62)break;if(r.s<1.72||r.ab<.04)return null;n+=r.z;b=r}return +n}
// genau: Die Aufnahme ist nicht umgerechnet. Dann stimmen die Ziffern auf den Punkt, und das strenge Verfahren geht vor
function zahl(px,W,H,rgb,x,y,genau){const sicher=rand(px,W,H,rgb,x,y);if(sicher!==null)return sicher;if(genau){const n=hart(px,W,H,rgb,x,y);if(n!==null)return n}const B=66,T=30,v=new Float32Array(B*T);for(let j=0;j<T;j++)for(let i=0;i<B;i++){const X=x+i,Y=y+j;if(X>=0&&Y>=0&&X<W&&Y<H){const p=(Y*W+X)*4;v[j*B+i]=Math.min(px[p],px[p+1],px[p+2])}}
 const beste=sucher(v,B,T,ziffern());let b=beste(3,15,3,11);if(b.g<.66)return genau?null:hart(px,W,H,rgb,x,y);const unten=b.y+b.h;let n=b.z,e=b.x+b.w;
 for(;;){const l=b.x>11?beste(Math.max(3,b.x-13),b.x-7,b.y-1,b.y+1):{g:-1};if(l.g>.72&&l.x+l.w<=b.x+1&&Math.abs(l.y+l.h-unten)<=3){n=l.z+n;b=l}else break}
 for(let k=0;k<4;k++){const r=beste(e-1,e+5,b.y-2,b.y+3),gerade=Math.abs(r.y+r.h-unten)<=3&&Math.abs(r.y-b.y)<=3;const hell=tinte(v,B,r)>.85*tinte(v,B,b);if(r.g<.74||!gerade||!hell){if(!genau&&gerade&&hell&&r.g>.62)return null;break}n+=r.z;e=r.x+r.w}return +n}
const gelernt=(m,kenne)=>{if(!kenne.length)return null;const v=L.pack0(m),k=kenne.map(([id,x])=>[id,punkt(v,x)]).sort((a,b)=>b[1]-a[1]),z=k.find(q=>q[0]!==k[0][0]);return k[0][1]>.9&&(!z||k[0][1]-z[1]>.03)?k[0][0]:null};
let merk=null;const bauen=atlas=>{if(merk?.a!==atlas)merk={a:atlas,w:werk(atlas)};return merk.w};
function lies(px,W,H,rgb,atlas,kenne=[],genau=true){const fl=felder(px,W,H,rgb);if(!fl.length)return{fehlt:'felder'};if(!atlas?.ids?.length)return{fehlt:'bilder'};const w=bauen(atlas),holen=f=>(dx,dy)=>hole(px,W,H,rgb,f.x+dx,f.y+dy,f.s,f.s);
 const k=w.tonkurve(fl.filter((_,i)=>i%Math.ceil(fl.length/8)===0).map(f=>holen(f)(f.dx[f.dx.length>>1],f.dy[f.dy.length>>1]))),treffer=[],fremd=[];
 for(const f of fl){const c=f.s===70&&f.x+L.F<=W&&f.y+L.F<=H?L.zelle(px,W,f.x,f.y,rgb):null,ge=c&&L.gemme(c);if(ge?.id){treffer.push({id:ge.id,n:1,f});continue}const b=w.bestimme(holen(f),k,f.dx,f.dy);// Im Gemmenfach sind die Felder kleiner, die Ziffern aber gleich gross. Ohne lesbare Stufe wird nicht geraten
  if(/^uncut-/.test(b.id)&&(b.klar||b.w>=.62)){const e=(d,g)=>stufe(hole(px,W,H,rgb,f.x+(f.w??f.s)-69+d,f.y+(f.h??f.s)-69+g,69,69,69)),n=e(0,0)??e(1,0)??e(0,1)??e(-1,0)??e(0,-1),art=b.id.replace(/\d+$/,'');treffer.push({id:n?art+n:null,art,n:1,f});continue}
  // Thaumaturgisches Flussmittel: ein Bild fuer alle Stufen, die Stufe steht als roemische Zahl unten rechts. Anders als Gemmen stapelt es sich
  if(/^thaumaturgic-flux-/.test(b.id)&&(b.klar||b.w>=.62)){let n=null;for(const [d,g] of [[0,0],[1,0],[0,1],[-1,0],[0,-1]])if(n=stufe(hole(px,W,H,rgb,f.x+(f.w??f.s)-69+d,f.y+(f.h??f.s)-69+g,69,69,69)))break;if(n>=1&&n<=20)treffer.push({id:'thaumaturgic-flux-'+n,n:zahl(px,W,H,rgb,f.x+b.ort[0],f.y+b.ort[1],genau)??1,f,w:b.w||.62});continue}
  if(b.klar)treffer.push({id:b.id,n:zahl(px,W,H,rgb,f.x+b.ort[0],f.y+b.ort[1],genau),f,w:b.w});else{const m=L.packe(L.muster(L.zelle(px,W,Math.min(f.x,W-L.F),Math.min(f.y,H-L.F),rgb))),e=gelernt(m,kenne);if(e)treffer.push({id:e,n:zahl(px,W,H,rgb,f.x+b.ort[0],f.y+b.ort[1],genau),f,w:1});else fremd.push({f,m,...b})}}
 // Jedes Ding hat im Spezialfach nur einen Platz. Zweimal dasselbe heisst: Das schlechtere ist etwas, das ich nicht kenne
 const beste={};for(const t of treffer)if(t.w&&(!beste[t.id]||t.w>beste[t.id].w))beste[t.id]=t;const einzel=treffer.filter(t=>t.art||/^uncut-|^@/.test(t.id)||beste[t.id]===t);for(const t of treffer)if(!einzel.includes(t))fremd.push({f:t.f,id:t.id,w:t.w,e:0,m:L.packe(L.muster(L.zelle(px,W,Math.min(t.f.x,W-L.F),Math.min(t.f.y,H-L.F),rgb)))});treffer.length=0;treffer.push(...einzel);
 return{kurve:k,treffer,fremd,felder:fl.length}}
// Ein einzelnes Feld im normalen Fach
const einzeln=(px,W,H,rgb,atlas,x,y,k)=>bauen(atlas).bestimme((dx,dy)=>hole(px,W,H,rgb,x+dx,y+dy,70,70),k,[-1,0,1],[-1,0,1]);
const kurveVon=(px,W,H,rgb,atlas,l)=>bauen(atlas).tonkurve(l.slice(0,10).map(([x,y])=>hole(px,W,H,rgb,x,y,70,70)));
// Atlas von der Platte, je Stand einmal
let platte=null;function laden(datei){if(!datei)return null;try{const fs=require('fs'),z=fs.statSync(datei).mtimeMs;if(platte?.datei!==datei||platte.z!==z){const b=fs.readFileSync(datei),n=b.readUInt32LE(0),ids=JSON.parse(b.subarray(4,4+n).toString('utf8'));platte={datei,z,a:{ids,px:new Uint8Array(b.buffer,b.byteOffset+4+n,ids.length*N*N*4)}}}return platte.a}catch{return null}}
const packen=(ids,stuecke)=>{const k=Buffer.from(JSON.stringify(ids)),l=Buffer.alloc(4);l.writeUInt32LE(k.length);return Buffer.concat([l,k,...stuecke])};
module.exports={rand,stufe,sorte,einzeln,kurveVon,laden,packen,N,felder,lies,hole,werk,zahl,KURVEN};
