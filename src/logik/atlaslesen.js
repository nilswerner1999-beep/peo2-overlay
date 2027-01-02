// Liest einen offenen Atlas-Baum aus dem Bildschirmfoto: Lage und Art des Baums ueber die Ringe der Knoten, dann je Knoten, ob der Ring leuchtet.
// Die Ansicht zeigt selten den ganzen Baum. Deshalb gilt ein Ergebnis nur fuer die Knoten im Bild, der Rest bleibt, wie er war
const B=require('../daten/atlasbaum.json');
const RAD={K:88,N:62,k:34};// Mitte des Rings in Baumeinheiten
const KN=Object.fromEntries(Object.entries(B).map(([s,b])=>[s,Object.entries(b).filter(([,x])=>x.t!=='S').map(([id,x])=>({id,x:x.x,y:x.y,t:x.t}))]));
const WINKEL=Array.from({length:16},(_,i)=>[Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)]);
// Bild auf ein Viertel verkleinert, Helligkeit
function klein(px,W,H){const q=4,w=W/q|0,h=H/q|0,l=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;for(const [a,b] of [[0,0],[2,0],[0,2],[2,2]]){const p=((y*q+b)*W+x*q+a)*4;s+=px[p]+px[p+1]+px[p+2]}l[y*w+x]=s/12}return{l,w,h,q}}
// Wie sehr sieht ein Punkt nach der Mitte eines Rings mit Radius r aus: Ring hell, direkt ausserhalb dunkel
function antwort({l,w,h},r){const o=new Float32Array(w*h),in_=WINKEL.map(([c,s])=>Math.round(c*r)+Math.round(s*r)*w),au=WINKEL.map(([c,s])=>Math.round(c*(r*1.33+1))+Math.round(s*(r*1.33+1))*w),m=Math.ceil(r*1.33+2);
 for(let y=m;y<h-m;y++)for(let x=m;x<w-m;x++){const p=y*w+x;let a=0,b=0,n=0;for(let i=0;i<16;i++){const u=l[p+in_[i]],v=l[p+au[i]];a+=u;b+=v;if(u>v+12)n++}o[p]=n>=10?Math.min(1,(a-b)/16/60)*n/16:0}return o}
function suche(px,W,H){const k=klein(px,W,H),grund=H/1440*.445;let best=null,zweit=0;
 for(const f of [1,.92,1.08,.84,1.17]){const s=grund*f,g=s/k.q,A={};for(const t of ['K','N','k'])A[t]=antwort(k,RAD[t]*g);
  // In den Nebenbaeumen koennen kleine Knoten so gross sein wie im Hauptbaum die mittleren
  const nk=new Float32Array(A.N.length);for(let i=0;i<nk.length;i++)nk[i]=Math.max(A.N[i],A.k[i]);const kn=new Float32Array(nk.length);for(let i=0;i<kn.length;i++)kn[i]=Math.max(A.K[i],A.N[i]);
  for(const [art,l] of Object.entries(KN)){const X=l.map(n=>Math.round(n.x*g)),Y=l.map(n=>Math.round(n.y*g)),M=l.map(n=>art==='Kern'?A[n.t]:n.t==='k'?nk:kn),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);let b=null;
   for(let dy=-y1+k.h*.25|0;dy<k.h*.75-y0;dy++)for(let dx=-x1+k.w*.3|0;dx<k.w*.7-x0;dx++){let sum=0,n=0;for(let i=0;i<X.length;i++){const x=X[i]+dx,y=Y[i]+dy;if(x<8||y<20||x>=k.w-8||y>=k.h-8)continue;n++;sum+=M[i][y*k.w+x];if(n===12&&sum<1)break}
    if(n<12)continue;const w=sum/(n+4);if(!b||w>b.w)b={art,w,n,dx,dy,s,treff:sum/n}}
   if(b){if(!best||b.w>best.w){if(best&&best.art!==b.art)zweit=Math.max(zweit,best.w);best=b}else if(b.art!==best.art)zweit=Math.max(zweit,b.w)}}
  if(best&&best.w>.45)break}
 return best&&{...best,zweit,dx:best.dx*k.q,dy:best.dy*k.q}}
// Genaue Lage in voller Aufloesung: jeden Ring im Umkreis von wenigen Punkten treffen, davon der Mittelwert
const hell=(px,p)=>(px[p]+px[p+1]+px[p+2])/3;
function ring(px,W,H,x,y,r){let s=0,t=0;for(const [c,d] of WINKEL){const a=(Math.round(y+d*r)*W+Math.round(x+c*r))*4,b=(Math.round(y+d*r*1.35)*W+Math.round(x+c*r*1.35))*4;if(a<0||b<0||a>=px.length||b>=px.length)return-99;s+=hell(px,a);t+=hell(px,b)}return(s-t)/16}
function fein(px,W,H,g){let best=null;for(let ds=-6;ds<=6;ds++){const s=g.s*(1+ds*.005);for(let dy=-8;dy<=8;dy+=2)for(let dx=-8;dx<=8;dx+=2){let w=0,n=0;for(const k of KN[g.art]){const x=k.x*s+g.dx+dx+(g.mx*(g.s-s)),y=k.y*s+g.dy+dy+(g.my*(g.s-s)),r=RAD[k.t]*s;if(x<r*1.5||y<80||x>W-r*1.5||y>H-r*1.5)continue;n++;w+=ring(px,W,H,x,y,r)}if(n&&(!best||w/n>best.w))best={w:w/n,s,dx:g.dx+dx+g.mx*(g.s-s),dy:g.dy+dy+g.my*(g.s-s)}}}return best}
// Anteil des Rings, der orange glueht
function glut(px,W,H,x,y,r){let best=0;for(const f of [.82,.9,.98,1.06,1.14]){let n=0;for(let i=0;i<32;i++){const a=i*Math.PI/16,p=(Math.round(y+Math.sin(a)*r*f)*W+Math.round(x+Math.cos(a)*r*f))*4;const R=px[p+2],G=px[p+1],Bl=px[p];if(R>150&&R-Bl>70&&R>G*1.15)n++}best=Math.max(best,n/32)}return best}
function lies({px,w:W,h:H}){if(W<900||H<600)return{fehlt:'klein'};const g=suche(px,W,H);if(!g||g.w<.34||g.w<g.zweit*1.3)return{fehlt:'atlas',lage:g};const im=KN[g.art].filter(k=>{const x=k.x*g.s+g.dx,y=k.y*g.s+g.dy;return x>0&&y>0&&x<W&&y<H});g.mx=im.reduce((a,k)=>a+k.x,0)/im.length;g.my=im.reduce((a,k)=>a+k.y,0)/im.length;
 const f=fein(px,W,H,g),an=[],aus=[],wert={};for(const k of KN[g.art]){const r=RAD[k.t]*f.s,x=k.x*f.s+f.dx,y=k.y*f.s+f.dy;
  // Oben liegt die Titelzeile, unten die Spielleiste. Knoten darunter zaehlen nicht
  if(x<r*1.3||y<H*.05+r||x>W-r*1.3||y>H-r*1.4)continue;const q=glut(px,W,H,x,y,r),z=ring(px,W,H,x,y,r);wert[k.id]=[+q.toFixed(2),Math.round(z),Math.round(x),Math.round(y)];if(q>=.25)an.push(k.id);else if(z>8)aus.push(k.id)}
 return{art:g.art,an,aus,lage:{...g,...f},wert}}
module.exports={lies,B,KN};
