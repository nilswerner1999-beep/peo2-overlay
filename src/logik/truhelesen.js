// Liest ein offenes Truhenfach aus einem Bildschirmfoto: Runen und Werkbank-Sphaeren mit Menge. Alle Masse gelten bei 1440 Pixel Bildhoehe.
const F=69,G=23,X0=24,Y0=169,TEIL=70,H=35;
const BREIT=890,HOCH=1015; // dieser Ausschnitt links oben genuegt
// Feste Plaetze im Waehrungsfach: linke obere Ecke des Symbols
const FEST={exalted:[51,476],artificers:[771,296],scrap:[681,413],whetstone:[771,413]};
// Alle Plaetze des Waehrungsfachs (linke obere Ecke des Rahmens). Jeder Platz gehoert immer derselben Waehrung
const PLATZ={};{const reihe=(y,x,l)=>l.forEach((id,i)=>{if(id)PLATZ[id]=[x[i],y]}),l3=[47,129,211];
 reihe(203,l3,['transmute','greater-orb-of-transmutation','perfect-orb-of-transmutation']);reihe(293,l3,['aug','greater-orb-of-augmentation','perfect-orb-of-augmentation']);reihe(383,l3,['regal','greater-regal-orb','perfect-regal-orb']);reihe(473,l3,['exalted','greater-exalted-orb','perfect-exalted-orb']);reihe(563,l3,['chaos','greater-chaos-orb','perfect-chaos-orb']);
 reihe(203,[319,408,500],['alch','vaal','annul']);reihe(293,[319,408,500],['chance','fracturing-orb','divine']);reihe(383,[363,452],['mirror','hinekoras-lock']);reihe(203,[607,688,768],['lesser-jewellers-orb','greater-jewellers-orb','perfect-jewellers-orb']);reihe(293,[768],['artificers']);reihe(410,[588,678,768],['etcher','scrap','whetstone']);reihe(500,[678,768],['bauble','gcp']);reihe(617,[768],['wisdom']);reihe(733,[273,363,453,543],['transmutation-shard','regal-shard','chance-shard','artificers-shard'])}
// Belegte Plaetze sind blau hinterlegt, leere grau oder golden
function belegt(c){let n=0,g=0;for(let y=3;y<66;y+=2)for(let x=3;x<66;x+=2){if(x>12&&x<56&&y>12&&y<56)continue;const p=(y*F+x)*3;g++;const r=c[p],h=c[p+1],b=c[p+2],s=r+h+b;if(b>r+22&&b>h+22||s>=12&&b/s>.44&&b>r*1.5&&b>h*1.3)n++}return n/g>.3}
// Kommt das Bild zu hell oder zu dunkel an, zaehlt nur der Abstand der Farben: Der dunkelste Ton wird auf fast schwarz gelegt
function klar(px){const h=[new Uint32Array(256),new Uint32Array(256),new Uint32Array(256)];let n=0;for(let i=0;i<px.length;i+=4*13){for(let k=0;k<3;k++)h[k][px[i+k]]++;n++}const t=h.map(x=>{let s=0,p=0;while(p<255&&(s+=x[p])<n*.01)p++;return p});if(Math.min(...t)<28)return px;const o=new Uint8Array(px.length),u=Math.min(...t)-8;for(let i=0;i<px.length;i+=4){for(let k=0;k<3;k++)o[i+k]=Math.max(0,Math.round((px[i+k]-u)*255/(255-u)));o[i+3]=255}return o}
const zelle=(px,W,x,y,rgb)=>{const o=new Float32Array(F*F*3),R=rgb?0:2,B=rgb?2:0;for(let j=0;j<F;j++)for(let i=0;i<F;i++){const p=((y+j)*W+x+i)*4,q=(j*F+i)*3;o[q]=px[p+R];o[q+1]=px[p+1];o[q+2]=px[p+B]}return o};
function gauss(a,s){const r=Math.ceil(3*s),k=[];let z=0;for(let i=-r;i<=r;i++){const v=Math.exp(-i*i/2/s/s);k.push(v);z+=v}const t=new Float32Array(F*F),o=new Float32Array(F*F),g=v=>v<0?0:v>=F?F-1:v;
 for(let y=0;y<F;y++)for(let x=0;x<F;x++){let v=0;for(let i=-r;i<=r;i++)v+=a[y*F+g(x+i)]*k[i+r];t[y*F+x]=v/z}for(let y=0;y<F;y++)for(let x=0;x<F;x++){let v=0;for(let i=-r;i<=r;i++)v+=t[g(y+i)*F+x]*k[i+r];o[y*F+x]=v/z}return o}
// Farbmuster des ganzen Symbols, ohne die Zahl oben links
function muster(c){const o=new Float32Array(G*G*3);for(let y=0;y<F;y++)for(let x=0;x<F;x++)for(let k=0;k<3;k++)o[((y/3|0)*G+(x/3|0))*3+k]+=c[(y*F+x)*3+k]/9;
 const da=i=>{const y=i/G|0,x=i%G;return!(y<8&&x<10)&&y>0&&x>0&&y<G-1&&x<G-1};for(let k=0;k<3;k++){let m=0,n=0;for(let i=0;i<G*G;i++)if(da(i)){m+=o[i*3+k];n++}m/=n;for(let i=0;i<G*G;i++)o[i*3+k]=da(i)?o[i*3+k]-m:0}
 let q=0;for(const v of o)q+=v*v;q=Math.sqrt(q)||1;for(let i=0;i<o.length;i++)o[i]/=q;return o}
// Das leuchtende Zeichen in der Mitte der Rune, ohne Rahmen
function zeichen(c,stufe){const h=new Float32Array(F*F);for(let i=0;i<F*F;i++)h[i]=c[i*3]*.6+Math.min(c[i*3+1],c[i*3+2])*.4;const a=gauss(h,.8),b=gauss(h,3.5);for(let i=0;i<F*F;i++)h[i]=Math.max(0,a[i]-b[i]);const k=gauss(h,1.3);
 const [cx,cy,ra,rb,w]=stufe==='lesser'?[32,30,18,16,-20]:[34,29,20,16,-35],co=Math.cos(w*Math.PI/180),si=Math.sin(w*Math.PI/180),o=new Float32Array(H*H);
 for(let y=0;y<F;y++)for(let x=0;x<F;x++){const u=(x-cx)*co+(y-cy)*si,v=-(x-cx)*si+(y-cy)*co;if((u/ra)**2+(v/rb)**2<=1&&!(y<20&&x<22))o[(y>>1)*H+(x>>1)]+=k[y*F+x]/4}return o}
function passung(a,b){const n=H*H;let am=0,bm=0;for(let i=0;i<n;i++){am+=a[i];bm+=b[i]}am/=n;bm/=n;let aa=0,bb=0;for(let i=0;i<n;i++){aa+=(a[i]-am)**2;bb+=(b[i]-bm)**2}const q=Math.sqrt(aa*bb)||1;let best=-1;
 for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){let s=0;for(let y=Math.max(0,dy);y<Math.min(H,H+dy);y++)for(let x=Math.max(0,dx);x<Math.min(H,H+dx);x++)s+=a[y*H+x]*b[(y-dy)*H+x-dx];s=(s-n*am*bm)/q;if(s>best)best=s}return best}
const punkt=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s};
// Zusammenhaengende weisse Teile in der Ecke oben links, von links nach rechts
function teile(c,b=48,h=30,vx=0,vy=0,hell=205){const an=new Uint8Array(b*h),nr=new Uint8Array(b*h),l=[];for(let y=0;y<h;y++)for(let x=0;x<b;x++){const p=((y+vy)*F+x+vx)*3;an[y*b+x]=Math.min(c[p],c[p+1],c[p+2])>hell?1:0}
 for(let p=0;p<b*h;p++){if(!an[p]||nr[p])continue;const q=[p],t={x0:b,x1:0,y0:h,y1:0,px:[]};nr[p]=1;while(q.length){const i=q.pop(),x=i%b,y=i/b|0;t.px.push([x,y]);t.x0=Math.min(t.x0,x);t.x1=Math.max(t.x1,x);t.y0=Math.min(t.y0,y);t.y1=Math.max(t.y1,y);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=b||Y>=h)continue;const j=Y*b+X;if(an[j]&&!nr[j]){nr[j]=1;q.push(j)}}}l.push(t)}return l.sort((a,b)=>a.x0-b.x0)}
const bild=t=>{const s=new Set(t.px.map(([x,y])=>(x-t.x0)+','+(y-t.y0)));return s};
function gleich(a,b){let best=0;for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){let n=0;for(const p of a){const [x,y]=p.split(',');if(b.has((+x+dx)+','+(+y+dy)))n++}best=Math.max(best,n/(a.size+b.size-n))}return best}
let D=null;const laden=()=>{if(D)return D;const d=require('../daten/truhe.json'),f=(s,n)=>{const b=Buffer.from(s,'base64'),o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=b.readInt8(i);return o},norm=v=>{let q=0;for(const x of v)q+=x*x;q=Math.sqrt(q)||1;return v.map(x=>x/q)};
 D={stufen:Object.entries(d.stufen).map(([k,v])=>[k,norm(f(v,G*G*3))]),runen:d.runen.map(r=>({...r,z:f(r.z,H*H)})),dinge:Object.entries(d.dinge).map(([k,v])=>[k,norm(f(v,G*G*3))]),ziffern:d.ziffern.map(z=>[z[0],new Set(z[1])]),gemmen:Object.entries(d.gemmen).map(([k,v])=>[k,norm(f(v,G*G*3))]),roemisch:d.roemisch.map(z=>[z[0],new Set(z[1])])};return D};
// Roemische Stufe unten rechts auf ungeschnittenen Gemmen, von rechts nach links gelesen
const ROEM=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX'];
const glyphen=(c,hell=190)=>teile(c,55,22,14,42,hell).filter(t=>t.y1-t.y0>=11&&t.y1-t.y0<=16&&t.y0>=3&&t.x1-t.x0<=14);
// Klebt ein heller Punkt des Symbols an der Zahl, hilft eine strengere Helligkeit
let WEICH=false;const streng3=c=>stufeBei(c,190)??stufeBei(c,212)??stufeBei(c,228),stufe=c=>WEICH?require('./fachlesen').stufe(c):streng3(c);
function stufeBei(c,hell){const d=laden(),l=glyphen(c,hell).reverse();let n='',links=null;for(const t of l){if(links===null?t.x1<46:links-t.x1>5)break;const b=bild(t);let w=null;for(const [z,v] of d.roemisch){const g=gleich(b,v);if(!w||g>w[1])w=[z,g]}if(w[1]<.68)return null;n=w[0]+n;links=t.x0}const i=ROEM.indexOf(n);return i>0?i:null}
function gemme(c){const d=laden(),m=muster(c),s=d.gemmen.map(([k,v])=>[k,punkt(m,v)]).sort((a,b)=>b[1]-a[1]);if(s[0][1]<.8||s[0][1]-s[1][1]<(s[0][1]<.9?.25:.05))return null;const n=stufe(c);return n?{id:`uncut-${s[0][0]}-gem-${n}`,p:s[0][1]}:{unklar:s[0][1]}}
function menge(c,hell){const d=laden();let n='',ende=null;for(const t of teile(c,62,30,0,0,hell)){if(t.y1-t.y0<10||t.y1-t.y0>18||t.x1-t.x0>12||t.y0>12)continue;if(ende===null?t.x0>14:t.x0-ende<1||t.x0-ende>6)continue;const b=bild(t);let w=null;for(const [z,v] of d.ziffern){const g=gleich(b,v);if(!w||g>w[1])w=[z,g]}if(w[1]<.72){if(ende!==null)break;continue}n+=w[0];ende=t.x1}return n?+n:null}
function rune(c){const d=laden(),m=muster(c);const st=d.stufen.map(([k,v])=>[k,punkt(m,v)]).sort((a,b)=>b[1]-a[1]),s=st[0];if(s[1]<.7)return null;
 // Sehr harte Bilder (HDR) verfaerben den Rahmen. Dann reicht er knapper, dafuer muss das Zeichen umso klarer passen
 const knapp=s[1]<.87;if(knapp&&(s[1]<.78||s[1]-st[1][1]<.08))return{unklar:s[1]};
 const z=zeichen(c,s[0]),l={},eigen=new Set(d.runen.filter(r=>r.stufe===s[0]).map(r=>r.art));for(const r of d.runen){if(eigen.has(r.art)&&r.stufe!==s[0])continue;const p=passung(z,r.z)+(r.stufe===s[0]?.02:0);if(p>(l[r.art]??-1))l[r.art]=p}const e=Object.entries(l).sort((a,b)=>b[1]-a[1]);
 if(e[0][1]<(knapp?.93:.82)||e[0][1]-e[1][1]<(knapp?.06:.015))return{unklar:e[0][1]};return{id:(s[0]==='normal'?'':s[0]+'-')+e[0][0]+'-rune',p:e[0][1],abstand:e[0][1]-e[1][1]}}
// Ist ein normales 12 x 12 Fach offen? Die goldenen Linien liegen genau alle 70 Pixel
function raster(px,W){const l=(x,y)=>{const p=(y*W+x)*4;return px[p]+px[p+1]+px[p+2]};let gut=0,n=0;for(let k=0;k<=12;k++){for(let j=0;j<12;j++){const y=Y0+34+j*TEIL,x=X0-1+k*TEIL,a=Y0-1+k*TEIL,b=X0+34+j*TEIL;n+=2;const s=Math.max(l(x,y),l(x-1,y),l(x+1,y)),t=Math.max(l(b,a),l(b,a-1),l(b,a+1));if(s>l(x-5,y)+35&&s>l(x+5,y)+35)gut++;if(t>l(b,a-5)+35&&t>l(b,a+5)+35)gut++}}return gut/n}
// Liegt ueberhaupt etwas drin? Der blaue Grund fehlt auf harten Bildern, dann zaehlen helle Stellen in der Mitte
function besetzt(c){if(belegt(c))return true;let n=0,g=0;for(let y=14;y<58;y+=2)for(let x=12;x<58;x+=2){const p=(y*F+x)*3;g++;if(Math.max(c[p],c[p+1],c[p+2])>105)n++}return n/g>.07}
// Gelernte Symbole: Farbmuster als Text, damit sie in den Speicher passen
const packe=m=>Buffer.from(Int8Array.from(m,v=>Math.max(-127,Math.min(127,Math.round(v*600)))).buffer).toString('base64');
const pack0=s=>{const b=Buffer.from(s,'base64'),o=new Float32Array(G*G*3);let q=0;for(let i=0;i<o.length;i++){o[i]=b.readInt8(i);q+=o[i]*o[i]}q=Math.sqrt(q)||1;for(let i=0;i<o.length;i++)o[i]/=q;return o};
// Muster aus den offiziellen Bildern, nur wenn deren Selbstpruefung bestanden ist. Die Datei wird je Stand einmal gelesen
let bildM=null;function bilder(datei){if(!datei)return null;try{const z=require('fs').statSync(datei).mtimeMs;if(bildM?.datei!==datei||bildM.z!==z){const j=JSON.parse(require('fs').readFileSync(datei,'utf8'));bildM={datei,z,l:j.aktiv?Object.entries(j.m).map(([id,m])=>[id,pack0(m[0]),pack0(m[1])]):[]}}return bildM}catch{return null}}
function ausBild(m,b){if(!b?.l.length)return null;let e=[null,-1],z=-1;for(const [id,n,h] of b.l){const p=Math.max(punkt(m,n),punkt(m,h));if(p>e[1]){z=e[1];e=[id,p]}else if(p>z)z=p}
 // Sehr aehnliche Runen liegen nur gut 0,02 auseinander, das reicht bei einem klaren Treffer. Bei schwachen Treffern muss der Abstand gross sein
 return(e[1]>=.86&&e[1]-z>=.015||e[1]>=.78&&e[1]-z>=.1)&&e[0][0]!=='~'?e[0]:null}
function lies(px,W,Hh,rgb,gelernt,bildDatei,genau=true){WEICH=!genau;const offiziell=bilder(bildDatei);const kenne=Object.entries(gelernt||{}).flatMap(([id,l])=>l.map(x=>[id,pack0(x)])),fremd=[];if(W<BREIT||Hh<HOCH)return{fehlt:'klein'};px=klar(px);const d=laden(),o={};let unklar=0;
 let fest=0;const da={};for(const [id,[x,y]] of Object.entries(FEST)){const c=zelle(px,W,x,y,rgb),p=punkt(muster(c),d.dinge.find(z=>z[0]===id)[1]);if(p>.55)fest++;const n=p>.8?menge(c):0;/* Zahl nicht lesbar: alten Stand behalten */if(n!==null)da[id]=n}
 if(fest>=3){for(const [id,[x,y]] of Object.entries(PLATZ)){const c=zelle(px,W,x,y,rgb);if(!belegt(c)){da[id]=0;continue}const vx=x+(FEST[id]?4:0),vy=y+(FEST[id]?3:0),weich=()=>require('./fachlesen').zahl(px,W,Hh,rgb,vx,vy,genau),streng=()=>menge(zelle(px,W,vx,vy,rgb))??menge(c),n=genau?streng()??weich():weich();if(n!==null)da[id]=n;else{delete da[id];unklar++}}return{fach:'waehrung',vorrat:da,unklar}}
 const FA=require('./fachlesen'),atlas=FA.laden(bildDatei&&String(bildDatei).replace(/muster\.json$/,'atlas.bin'));
 const r=raster(px,W);if(r<.4){// Kein normales Fach: vielleicht ein Spezialfach. Dann zaehlen die blau hinterlegten Felder
  const x=FA.lies(px,W,Hh,rgb,atlas,kenne,genau);if(x.fehlt)return{fehlt:x.fehlt==='bilder'?'bilder':'raster',r};if(!x.treffer.length||x.treffer.length<x.felder*.4)return{fehlt:'raster',r};const einzel={},halb=[];for(const t of x.treffer){if(t.id[0]==='@'){einzel[t.id.slice(1)]=(einzel[t.id.slice(1)]||0)+1;continue}if(/^uncut-/.test(t.id)){o[t.id]=(o[t.id]||0)+1;continue}if(t.n===null){halb.push(t.id);continue}o[t.id]=t.n}
  // Im Gemmenfach liegen auch fertige Gemmen. Die zaehlt niemand
  const gem=x.treffer.filter(t=>/^uncut-/.test(t.id)).length>=x.treffer.length*.6;return{fach:'spezial',vorrat:o,einzel,halb,unklar:0,wo:[],r,fremd:gem?[]:x.fremd.slice(0,24).map(f=>({px:[f.f.x,f.f.y,f.f.s],m:f.m}))}}
 const offen=[],einzel={};const wo=[];for(let j=0;j<12;j++)for(let i=0;i<12;i++){const c=zelle(px,W,X0+i*TEIL,Y0+j*TEIL,rgb);const x=gemme(c)||rune(c);if(x?.unklar){if(atlas)offen.push([i,j,c,1]);else{unklar++;wo.push([i+1,j+1])}continue}const zahl=()=>(genau?menge(c):null)??FA.zahl(px,W,Hh,rgb,X0+i*TEIL,Y0+j*TEIL,genau)??menge(c)??1;if(x){o[x.id]=(o[x.id]||0)+(/^uncut-/.test(x.id)?menge(c)??1:zahl());continue}
  const m=muster(c);let da=false;for(const [id,v] of d.dinge)if(punkt(m,v)>.88){o[id]=(o[id]||0)+zahl();da=true}if(da||!besetzt(c))continue;
  const k=kenne.map(([id,v])=>[id,punkt(m,v)]).sort((a,b)=>b[1]-a[1]),z=k.find(q=>q[0]!==k[0][0]);if(k[0]?.[1]>.88&&(!z||k[0][1]-z[1]>.03)){o[k[0][0]]=(o[k[0][0]]||0)+zahl();continue}if(atlas){offen.push([i,j,c,0,m]);continue}const bi=ausBild(m,offiziell);if(bi){o[bi]=(o[bi]||0)+(menge(c)??1);continue}fremd.push({x:i+1,y:j+1,m:packe(m)})}
 // Was die schnellen Muster nicht kennen, geht Punkt fuer Punkt gegen die Originalbilder
 if(offen.length){const P=([i,j])=>[X0+i*TEIL,Y0+j*TEIL],k=FA.kurveVon(px,W,Hh,rgb,atlas,offen.map(P));for(const f of offen){const [i,j,c,war,m]=f,[x,y]=P(f),b=FA.einzeln(px,W,Hh,rgb,atlas,x,y,k),tafel=b.id[0]==='@';if(b.klar&&b.w>=(tafel?.6:.86)||tafel&&b.w>=.6&&b.ab>=.1){if(tafel){const n=b.id.slice(1);einzel[n]=(einzel[n]||0)+1}else o[b.id]=(o[b.id]||0)+((genau?menge(c):null)??FA.zahl(px,W,Hh,rgb,x,y,genau)??1);continue}if(war){unklar++;wo.push([i+1,j+1])}else fremd.push({x:i+1,y:j+1,m:packe(m)})}}
 return{fach:'raster',vorrat:o,einzel,unklar,wo,r,fremd:fremd.length<=24?fremd:[]}}
module.exports={pack0,besetzt,packe,klar,lies,zelle,muster,zeichen,teile,bild,passung,rune,menge,gemme,glyphen,belegt,FEST,PLATZ,BREIT,HOCH,F,G,H,X0,Y0,TEIL};
