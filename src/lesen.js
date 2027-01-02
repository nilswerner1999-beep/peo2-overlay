// Liest das offene Charakterfenster: ein Bild pro Tastendruck oder Klick, ausgewertet nur auf diesem PC.
const {nativeImage,desktopCapturer,screen}=require('electron');const path=require('path');
// Suchbereiche bei 1440 Pixel Bildhoehe, grosszuegig: Der Text wird darin gesucht, ein paar Pixel Versatz stoeren nicht
const FELD={stufe:[84,162,362,208],staerke:[668,164,800,206],geschick:[668,196,800,238],intelligenz:[668,229,800,271],feuer:[268,624,432,680],kaelte:[646,624,808,680],blitz:[268,702,432,758],chaos:[646,702,808,758]};
let ocr=null;
function start(){if(zu)return Promise.reject(new Error('wird beendet'));return ocr??=(async()=>{const {createWorker}=require('tesseract.js');return createWorker('eng',1,{langPath:path.join(path.dirname(require.resolve('@tesseract.js-data/eng/package.json')),'4.0.0_best_int'),gzip:true,cacheMethod:'none'})})().catch(e=>{ocr=null;throw e})}
let wo=null;const schirm=f=>{wo=f};
// Jeder Druck auf die Taste macht genau ein Bild. Der Zaehler ist fuer den Selbsttest
let bilder=0;async function aufnahme(){bilder++;const d=wo?.()||screen.getDisplayNearestPoint(screen.getCursorScreenPoint());const g={width:Math.round(d.size.width*d.scaleFactor),height:Math.round(d.size.height*d.scaleFactor)};
 const q=await Promise.race([desktopCapturer.getSources({types:['screen'],thumbnailSize:g}),new Promise((_,f)=>setTimeout(()=>f(new Error('Windows hat kein Bild geliefert')),8000))]);return(q.find(s=>s.display_id===String(d.id))||q[0]).thumbnail}
const F=3; // Vergroesserung gegenueber 1440
// Schneidet den Bereich aus und behaelt nur Teile, die zur Textzeile gehoeren. stufe: Schwelle ueber dem Hintergrund
function feld(bild,b,s){const g=bild.getSize();const r={x:Math.max(0,Math.round(b[0]*s)),y:Math.max(0,Math.round(b[1]*s)),width:Math.round((b[2]-b[0])*s),height:Math.round((b[3]-b[1])*s)};if(r.x+r.width>g.width||r.y+r.height>g.height)return null;
 const t=bild.crop(r).resize({width:(b[2]-b[0])*F,height:(b[3]-b[1])*F,quality:'best'});const a=t.toBitmap(),{width:w,height:h}=t.getSize(),l=new Uint8Array(w*h);for(let i=0;i<w*h;i++)l[i]=Math.max(.114*a[i*4]+.587*a[i*4+1]+.299*a[i*4+2],.8*Math.max(a[i*4],a[i*4+1],a[i*4+2]));
 const st=[...l].sort((x,y)=>x-y);return{l,w,h,grund:st[st.length>>1]}}
function zeile(f,ueber){if(!f)return null;const{l,w,h,grund}=f,T=Math.min(200,grund+ueber),nr=new Int32Array(w*h),teile=[];
 for(let p=0;p<w*h;p++){if(nr[p]||l[p]<T)continue;const t={n:teile.length+1,x0:w,x1:0,y0:h,y1:0,z:0},q=[p];nr[p]=t.n;while(q.length){const c=q.pop(),x=c%w,y=c/w|0;t.z++;if(x<t.x0)t.x0=x;if(x>t.x1)t.x1=x;if(y<t.y0)t.y0=y;if(y>t.y1)t.y1=y;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=h)continue;const d=Y*w+X;if(!nr[d]&&l[d]>=T){nr[d]=t.n;q.push(d)}}}teile.push(t)}
 const rand=t=>t.x0<=1||t.y0<=1||t.x1>=w-2||t.y1>=h-2,hoch=t=>t.y1-t.y0+1;
 const gross=teile.filter(t=>!rand(t)&&hoch(t)>=9*F&&hoch(t)<=28*F&&t.x1-t.x0<=26*F);if(!gross.length)return null;
 // Zeile: Mitte der meisten grossen Teile
 const mitte=gross.map(t=>(t.y0+t.y1)/2).sort((x,y)=>x-y)[gross.length>>1],reihe=gross.filter(t=>Math.abs((t.y0+t.y1)/2-mitte)<6*F),oben=Math.min(...reihe.map(t=>t.y0))-2*F,unten=Math.max(...reihe.map(t=>t.y1))+2*F;
 const gut=new Set(teile.filter(t=>!rand(t)&&t.y0>=oben&&t.y1<=unten&&t.z>=2*F).map(t=>t.n));const x0=Math.min(...teile.filter(t=>gut.has(t.n)).map(t=>t.x0)),x1=Math.max(...teile.filter(t=>gut.has(t.n)).map(t=>t.x1));
 const R=30,W=x1-x0+1+2*R,H=unten-oben+1+2*R,o=Buffer.alloc(W*H*4,255);
 for(let y=Math.max(0,oben);y<=Math.min(h-1,unten);y++)for(let x=x0;x<=x1;x++){const p=y*w+x;let nah=gut.has(nr[p]);if(!nah)for(const d of [1,-1,w,-w])if(gut.has(nr[p+d]))nah=true;if(!nah)continue;const v=Math.max(0,Math.min(255,Math.round(255-(l[p]-(T-25))*255/60))),k=((y-oben+R)*W+x-x0+R)*4;o[k]=o[k+1]=o[k+2]=v}
 return nativeImage.createFromBitmap(o,{width:W,height:H}).toPNG()}
async function text(w,png,ziffern){await w.setParameters({tessedit_pageseg_mode:'7',tessedit_char_whitelist:ziffern?'0123456789%()-':''});return(await w.recognize(png)).data.text.trim()}
// hoehe: Bildhoehe, zu der das Bild gehoert (fuer den Test uebergebbar)
// Bleibt die Texterkennung stehen, wird sie nach der Frist neu gestartet. Sonst wuerde danach gar nichts mehr gelesen
const mitFrist=(f,ms)=>{let t;return Promise.race([f(),new Promise((_,x)=>{t=setTimeout(()=>{const o=ocr;ocr=null;o?.then(w=>w.terminate()).catch(()=>{});x(new Error('Die Texterkennung hat zu lange gebraucht'))},ms)})]).finally(()=>clearTimeout(t))};
function ausBild(bild,hoehe){const p=arbeit.catch(()=>{}).then(()=>mitFrist(()=>lesenJetzt(bild,hoehe),30000));arbeit=p.catch(()=>{});return p}
// Schadenszahl ueber der Lebensleiste des Bosses: helle Ziffern auf beliebigem Grund. px: RGBA, schon vergroessert. Zwei gleiche Lesungen zaehlen
// Das Charakterfenster laesst sich scrollen: Die Widerstandszeilen werden an ihren vier Symbolen gesucht. Ergebnis {dx,dy} oder null.
const SYM=require('./daten/symbole.json');let symMuster=null;const V=4,SG=14;
function normiert(v){for(let c=0;c<3;c++){let m=0;for(let i=c;i<v.length;i+=3)m+=v[i];m/=v.length/3;for(let i=c;i<v.length;i+=3)v[i]-=m}let q=0;for(const x of v)q+=x*x;q=Math.sqrt(q)||1;for(let i=0;i<v.length;i++)v[i]/=q;return v}
function zeilen(bild,s){symMuster??=Object.values(SYM).map(o=>({x:o.x,y:o.y,m:normiert(Float32Array.from(Buffer.from(o.b,'base64')))}));
 const X0=60,Y0=284,B=492,H=856,g=bild.getSize(),r={x:Math.round(X0*s),y:Math.round(Y0*s),width:Math.round(B*s),height:Math.round(H*s)};if(r.x+r.width>g.width||r.y+r.height>g.height)r.height=Math.min(r.height,g.height-r.y);if(r.x+r.width>g.width||r.height<200*s)return null;
 const w=B/V,h=Math.floor(r.height/s/V),t=bild.crop(r).resize({width:w,height:h,quality:'best'}).toBitmap();const p=new Float32Array(SG*SG*3);
 const wert=(o,dx,dy)=>{const x=Math.round((o.x-28-X0)/V)+dx,y=Math.round((o.y-28-Y0)/V)+dy;if(x<0||y<0||x+SG>w||y+SG>h)return-1;for(let j=0;j<SG;j++)for(let i=0;i<SG;i++)for(let c=0;c<3;c++)p[(j*SG+i)*3+c]=t[((y+j)*w+x+i)*4+2-c];normiert(p);let q=0;for(let i=0;i<p.length;i++)q+=p[i]*o.m[i];return q};
 let b=null;for(let dy=-92;dy<=6;dy++)for(let dx=-3;dx<=3;dx++){let sum=0,min=1;for(const o of symMuster){const q=wert(o,dx,dy);if(q<.3){min=-1;break}sum+=q;min=Math.min(min,q)}if(min<.6)continue;if(!b||sum>b.sum)b={dx:dx*V,dy:dy*V,sum}}
 return b&&b.sum/4>=.75?b:null}
// Liest dasselbe Feld mit mehreren Schwellen. Ein Wert zaehlt erst, wenn zwei Durchgaenge uebereinstimmen.
async function sicher(w,bild,b,s,ziffern,deute){const f=feld(bild,b,s),zahl=new Map();for(const u of [62,45,80,34,100]){const png=zeile(f,u);if(!png)continue;const r=deute((await text(w,png,ziffern)).replace(/\s+/g,ziffern?'':' '));if(r===null)continue;const n=(zahl.get(r)||0)+1;if(n>=2)return r;zahl.set(r,n)}return undefined}
const widerstand=t=>{const m=t.match(/^(-?\d{1,3})%?\(?(-?\d{1,3})%?\)?$/);if(!m)return null;const a=+m[1],b=+m[2];
 // Plausibel nur, wenn der angezeigte Wert zum Klammerwert passt
 return a===b||(a<b&&a>=75&&a<=90)?b:null};
async function lesenJetzt(bild,hoehe=bild.getSize().height){const s=hoehe/1440,w=await start();
 const stufe=await sicher(w,bild,FELD.stufe,s,false,t=>{const m=t.match(/(?:stufe|level)\s*(\d{1,3})\b/i);return m&&+m[1]>=1&&+m[1]<=100?+m[1]:null});if(stufe===undefined)return null;
 const o={stufe};for(const k of ['staerke','geschick','intelligenz']){const v=await sicher(w,bild,FELD[k],s,true,t=>/^\d{1,4}$/.test(t)?+t:null);if(v!==undefined)o[k]=v}
 const z=zeilen(bild,s);if(!z){o.verdeckt=true;return o}
 for(const k of ['feuer','kaelte','blitz','chaos']){const f=FELD[k];const v=await sicher(w,bild,[f[0]+z.dx,f[1]+z.dy,f[2]+z.dx,f[3]+z.dy],s,true,widerstand);if(v!==undefined)o[k]=v}
 return o}
// Fertigkeitenleiste unten rechts, auf 1440 Pixel Hoehe gebracht. Gibt Kennungen der Fertigkeiten zurueck oder null.
let lage=null;
function leiste(bild){const {AUS,erkenne}=require('./logik/skills');const g=bild.getSize(),s=g.height/1440,w=Math.round(AUS.b*s),h=Math.round(AUS.h*s);if(w>g.width)return null;
 const t=bild.crop({x:g.width-w,y:g.height-h,width:w,height:h}).resize({width:AUS.b,height:AUS.h,quality:'best'});const z=t.getSize();if(z.width!==AUS.b||z.height!==AUS.h)return null;
 const r=erkenne(t.toBitmap(),lage);if(r)lage=r.lage;if(!r)return r;const klar=r.ids.filter(Boolean).length>=4;return r.ids.map((x,i)=>x??(klar&&r.leer[i]?'':null))} // '' = Feld ist leer, null = nicht erkannt, etwa weil die Fertigkeit gerade laedt
// Beenden darf nie haengen: laufende Erkennung kurz abwarten, danach hoechstens zwei Sekunden aufs Abschalten
let zu=false,arbeit=Promise.resolve();const hoechstens=(p,ms)=>Promise.race([p.catch(()=>{}),new Promise(f=>setTimeout(f,ms))]);
// Bei offenem Inventar: ein kleines Farbmuster je Ausruestungsplatz, sonst null
function plaetze(bild,PLATZ){const {K,gleich}=require('./logik/plaetze'),I=require('./daten/inventar.json');const g=bild.getSize(),s=g.height/1432,X=x=>g.width-(2551-x)*s;
 const patch=([a,o,b,u],dx=0,dy=0)=>{const r={x:Math.round(X(a)+dx),y:Math.round(o*s+dy),width:Math.round((b-a)*s),height:Math.round((u-o)*s)};if(r.x<0||r.y<0||r.x+r.width>g.width||r.y+r.height>g.height)return null;const t=bild.crop(r).resize({width:K*4,height:K*4,quality:'best'}).toBitmap(),v=new Uint8Array(K*K*3);
  for(let j=0;j<K;j++)for(let i=0;i<K;i++)for(let c=0;c<3;c++){let q=0;for(let y=0;y<4;y++)for(let x=0;x<4;x++)q+=t[((j*4+y)*K*4+i*4+x)*4+2-c];v[(j*K+i)*3+c]=q/16}return v};
 const ref=I.bild.map(b=>new Uint8Array(Buffer.from(b,'base64')));let gut=0;I.felder.forEach((f,i)=>{let m=0;for(const d of [-6,0,6])for(const e of [-6,0,6]){const v=patch(f,d*s,e*s);if(v)m=Math.max(m,gleich(v,ref[i]))}if(m>=.8)gut++});if(gut<3)return null;
 const o={};for(const [k,[a,p,b,u]] of Object.entries(PLATZ)){const v=patch([a+8,p+8,b-8,u-8]);if(v)o[k]=v}return o}
// Ist der Passivbaum offen? Gibt den neuen Punktestand zurueck, sonst {fehlt}
// Baum und Truhe haben je einen eigenen Faden. Braucht einer zu lange, wird er beendet: Der naechste Tastendruck bekommt einen frischen, statt sich hinten anzustellen
const FAEDEN={};let fadenNr=0;const FRIST={baum:45000,truhe:20000};
function fadenWeg(art,grund){const f=FAEDEN[art];if(!f)return;delete FAEDEN[art];for(const x of f.warten.values())x({fehlt:grund});f.warten.clear();return f.w.terminate().catch(()=>{})}
function faden(d){if(zu)return Promise.resolve({fehlt:'ende'});let f=FAEDEN[d.art];if(!f){const {Worker}=require('worker_threads'),w=new Worker(path.join(__dirname,'baumarbeiter.js'));f=FAEDEN[d.art]={w,warten:new Map()};w.unref();const ich=f;w.on('message',({nr,r})=>{ich.warten.get(nr)?.(r);ich.warten.delete(nr)});w.on('error',()=>{if(FAEDEN[d.art]===ich)fadenWeg(d.art,'fehler')})}
 const nr=++fadenNr;return new Promise(ok=>{const t=setTimeout(()=>fadenWeg(d.art,'zeit'),FRIST[d.art]||45000);f.warten.set(nr,r=>{clearTimeout(t);ok(r)});f.w.postMessage({nr,...d})})}
// Offener Atlas-Baum: welcher es ist und welche Punkte leuchten
const atlas=bild=>{const g=bild.getSize();return faden({art:'atlas',px:new Uint8Array(bild.toBitmap()),w:g.width,h:g.height})};
const baum=(bild,alt,start,mehr)=>{const g=bild.getSize();return faden({art:'baum',px:new Uint8Array(bild.toBitmap()),w:g.width,h:g.height,alt,start,mehr})};
// Offene Tasche rechts unten. Andere Aufloesungen werden auf 1440 Pixel Hoehe gebracht, gebraucht wird nur der rechte Rand
function tasche(bild,gelernt,bilder){const g=bild.getSize(),s=g.height/1440,w=Math.round(900*s);if(w>g.width||g.height<700)return Promise.resolve({fehlt:'klein'});let t=bild.crop({x:g.width-w,y:0,width:w,height:g.height});if(s!==1)t=t.resize({width:900,height:1440,quality:'best'});const z=t.getSize();return faden({art:'tasche',px:new Uint8Array(t.toBitmap()),w:z.width,h:z.height,gelernt,bilder,genau:s===1})}
// Offenes Truhenfach, links oben. Andere Aufloesungen werden auf 1440 Pixel Hoehe gebracht
function truhe(bild,hoehe=bild.getSize().height,gelernt,bilder){const {BREIT,HOCH}=require('./logik/truhelesen'),s=hoehe/1440,g=bild.getSize(),w=Math.round(BREIT*s),h=Math.round(HOCH*s);if(w>g.width||h>g.height)return Promise.resolve({fehlt:'klein'});let t=bild.crop({x:0,y:0,width:w,height:h});if(s!==1)t=t.resize({width:BREIT,height:HOCH,quality:'best'});const z=t.getSize();return faden({art:'truhe',px:new Uint8Array(t.toBitmap()),w:z.width,h:z.height,gelernt,bilder,genau:s===1})}
// Steht links ueberhaupt eine Truhe? Geht in wenigen Millisekunden und spart die Suche nach Baum und Charakterfenster
function truheOffen(bild,hoehe=bild.getSize().height){const L=require('./logik/truhelesen'),s=hoehe/1440,g=bild.getSize(),w=Math.round(L.BREIT*s),h=Math.round(125*s);if(w>g.width||h>g.height)return false;let t=bild.crop({x:0,y:0,width:w,height:h});if(s!==1)t=t.resize({width:L.BREIT,height:125,quality:'best'});const z=t.getSize();return L.truheOffen(t.toBitmap(),z.width,z.height)>.7}
// Welches Fach gerade vorne ist: die Reiter oben und die Unterreiter als kleines Graubild
const REITER=[[60,126,800,166],[240,172,650,246]];
function truheReiter(bild,hoehe=bild.getSize().height){const s=hoehe/1440,o=[];for(const [x,y,b,h] of REITER){const r={x:Math.round(x*s),y:Math.round(y*s),width:Math.round((b-x)*s),height:Math.round((h-y)*s)},g=bild.getSize();if(r.x+r.width>g.width||r.y+r.height>g.height)return null;const t=bild.crop(r).resize({width:Math.round((b-x)/10),height:Math.round((h-y)/10),quality:'best'}).toBitmap();for(let i=0;i<t.length;i+=4)o.push((t[i]+t[i+1]+t[i+2])/3)}return o}
const reiterAnders=(a,b)=>!a||!b||a.length!==b.length||a.filter((v,i)=>Math.abs(v-b[i])>16).length>a.length*.03;
async function ende(){zu=true;await Promise.all(Object.keys(FAEDEN).map(a=>hoechstens(fadenWeg(a,'ende')||Promise.resolve(),2000)));await hoechstens(arbeit,2000);const o=ocr;ocr=null;if(o)await hoechstens(o.then(w=>w.terminate()),2000)}
// Ein Streifen mit heller Schrift: schwarz auf weiss bringen und lesen
async function streifen(k,px,w,h,q,psm,zeichen){const g=new Uint8Array(w*h);for(let i=0;i<w*h;i++)g[i]=Math.min(px[i*4],px[i*4+1],px[i*4+2]);const max=[...g].sort((a,c)=>c-a)[Math.round(w*h*.01)]||0;if(max<70)return'';const T=max*q,o=Buffer.alloc((w+40)*(h+40)*4,255);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=Math.max(0,Math.min(255,Math.round(255-(g[y*w+x]-T+20)*255/40))),i=((y+20)*(w+40)+x+20)*4;o[i]=o[i+1]=o[i+2]=v}await k.setParameters({tessedit_pageseg_mode:psm,tessedit_char_whitelist:zeichen});return(await k.recognize(nativeImage.createFromBitmap(o,{width:w+40,height:h+40}).toPNG())).data.text.trim()}
const danach=(f,ms)=>{const p=arbeit.catch(()=>{}).then(()=>mitFrist(f,ms));arbeit=p.catch(()=>{});return p};
// Ein Ausschnitt aus dem Bild, das der Tastendruck gemacht hat, in Farbe Rot-Gruen-Blau. Masse fuer 1440 Punkte Hoehe, x unter -5000 zaehlt ab der Mitte. m: Vergroesserung
function stueck(bild,x,y,w,h,m=1,bw=w*m,bh=h*m){const g=bild.getSize(),s=g.height/1440,r={x:Math.round(x<-5e3?g.width/2+(x+1e4)*s:x*s),y:Math.round(y*s),width:Math.round(w*s),height:Math.round(h*s)};if(r.x<0||r.y<0||r.x+r.width>g.width||r.y+r.height>g.height)return null;const a=bild.crop(r).resize({width:Math.round(bw),height:Math.round(bh),quality:'best'}),p=new Uint8Array(a.toBitmap()),z=a.getSize();for(let i=0;i<p.length;i+=4){const t=p[i];p[i]=p[i+2];p[i+2]=t}return[p,z.width,z.height]}
// Erfahrungsbalken ganz unten, 0 bis 1 oder null
const xp=bild=>{try{const q=stueck(bild,-1e4-520,1424,1040,16);return q&&require('./logik/xpbalken').erfahrung({px:q[0],w:q[1],h:q[2]})}catch{return null}};
// Offene Weltkarte: oben haengt ein goldenes Schild
function goldSchild(bild){const t=stueck(bild,-1e4-170,24,340,30,1,34,4);if(!t)return false;const q=t[0];let r=0,g=0,b=0;for(let i=0;i<q.length;i+=4){r+=q[i];g+=q[i+1];b+=q[i+2]}const n=q.length/4;return r/n>105&&g/r>.8&&b/r<.82&&b/r>.5}
// Leben, Schild: „2.374/2.374“ ueber der Lebenskugel. Zaehlt nur, wenn beide Lesungen gleich sind
const vital=b=>danach(async()=>{const l=[stueck(b,150,1056,128,30,3),stueck(b,150,1085,128,30,3)];if(!l[0]||!l[1])return null;const k=await start(),eins=async([px,w,h])=>{let a=null;for(const q of [.6,.72]){const m=(await streifen(k,px,w,h,q,'7','0123456789./,')).replace(/\s/g,'').match(/^([\d.,]{1,7})\/([\d.,]{1,7})$/);if(!m)return null;const z=m.slice(1).map(x=>/^\d{1,3}(?:[.,]\d{3})?$|^\d{1,5}$/.test(x)?+x.replace(/[.,]/g,''):NaN);if(z.some(x=>!Number.isFinite(x))||z[0]>z[1])return null;if(a!==null&&a!==z[1])return null;a=z[1]}return a};const leben=await eins(l[0]);if(!(leben>50))return null;return{leben,schild:await eins(l[1])||0}},12000);
// Weltkarte: Steht ueber dem Kartennamen „Karte abgeschlossen“? Gibt den Namen zurueck
const welt=b=>danach(async()=>{if(!goldSchild(b))return null;const l=[stueck(b,-1e4-186,1104,372,42,2),stueck(b,-1e4-280,1172,560,62,2)];if(!l[0]||!l[1])return null;const k=await start();for(const q of [.62,.74]){const t=(await streifen(k,...l[0],q,'7','')).toLowerCase().replace(/[^a-z ]/g,'');if(!/abgeschl|geschloss|completed?\b/.test(t))continue;const n=await streifen(k,...l[1],q,'7','');if(n.length>2)return n}return null},12000);
// Fach fuer Wegsteine: 16 Schilder mit der Anzahl je Stufe. Erkannt wird es an den dunklen Kaestchen, in denen die Zahlen stehen
function wegFach(bild,hoehe=bild.getSize().height){const s=hoehe/1440,g=bild.getSize(),l=[];for(let i=0;i<16;i++){const r={x:Math.round((69+94*(i%8))*s),y:Math.round((193.5+86.5*(i>>3))*s),width:Math.round(30*s),height:Math.round(28*s)};if(r.x+r.width>g.width||r.y+r.height>g.height)return Promise.resolve(null);const c=bild.crop(r).resize({width:120,height:112,quality:'best'}),px=c.toBitmap();
   // Rand des Kaestchens: gleichmaessig dunkel und fast farblos
   let n=0,m=0,q=0,f=0,hell=0,in0=0;for(let y=8;y<104;y+=3)for(let x=8;x<112;x+=3){const p=(y*120+x)*4;if(x>16&&x<102&&y>14&&y<98){in0++;if(Math.min(px[p],px[p+1],px[p+2])>170)hell++;continue}const v=(px[p]+px[p+1]+px[p+2])/3;n++;m+=v;q+=v*v;f+=Math.abs(px[p+2]-px[p])}m/=n;// HDR-Aufnahmen sind dort fast schwarz. Dann muss in jedem Kaestchen wirklich eine helle Zahl stehen
   if((m>14||hell>in0*.015&&hell<in0*.4)&&m<85&&Math.sqrt(q/n-m*m)<16&&f/n<28)l.push([px,120,112,i])}
  if(l.length<14)return Promise.resolve(null);return danach(async()=>{const k=await start(),n=Array(16).fill(0);let unklar=0;for(const [px,w,h,i] of l){let z='';for(const t of [.6,.72,.5]){z=(await streifen(k,px,w,h,t,'7','0123456789')).replace(/\D/g,'');if(z)break}if(z&&+z<1000)n[i]=+z;else unklar++}return{n,unklar}},25000)}
// Waehrungsmarkt: Ueberschrift suchen, darunter die Zeile mit beiden Namen und dem Verhaeltnis
function markt(bild,kennt=()=>true,hoehe=bild.getSize().height){return danach(async()=>{const s=hoehe/1440,g=bild.getSize(),r={x:Math.round(330*s),y:Math.round(55*s),width:Math.min(g.width-Math.round(330*s),Math.round(1130*s)),height:Math.round(240*s)};if(r.width<400)return null;const c=bild.crop(r).resize({width:Math.round(r.width/s*2),height:480,quality:'best'}),a=c.toBitmap(),z=c.getSize(),o=Buffer.alloc(a.length,255);for(let i=0;i<z.width*z.height;i++){const v=255-Math.max(0,Math.min(255,255-(Math.max(a[i*4],a[i*4+1],a[i*4+2])-90)*255/120));o[i*4]=o[i*4+1]=o[i*4+2]=v}
  const k=await start();await k.setParameters({tessedit_pageseg_mode:'6',tessedit_char_whitelist:''});for(const neg of [0,1]){await k.setParameters({tessedit_pageseg_mode:'6',tessedit_char_whitelist:''});if(neg)for(let i=0;i<o.length;i+=4)o[i]=o[i+1]=o[i+2]=255-o[i];const w=((await k.recognize(nativeImage.createFromBitmap(o,z).toPNG(),{},{blocks:true,text:true})).data.blocks||[]).flatMap(b=>b.paragraphs.flatMap(p=>p.lines.flatMap(l=>l.words)));
   // Das Verhaeltnis steht dreimal da. Irgendeine Zeile darunter hat links und rechts einen Namen, den es wirklich gibt
   const v=w.filter(x=>/^[\d.,]+:[\d.,]+$/.test(x.text)).sort((p,q)=>q.confidence-p.confidence)[0];if(!v)continue;const n=v.text.split(':').map(x=>parseFloat(x.replace(/\.(?=\d{3}\b)/g,'').replace(',','.'))),mx=(v.bbox.x0+v.bbox.x1)/2;if(!n.every(x=>x>0))continue;
   const mitte=x=>(x.bbox.y0+x.bbox.y1)/2,gut=w.filter(x=>/\p{L}{2}/u.test(x.text)),f=l=>l.sort((p,q)=>p.bbox.x0-q.bbox.x0).map(x=>x.text.replace(/[^\p{L}\d'()-]/gu,'')).join(' ');
   for(const a of gut){const z=gut.filter(x=>Math.abs(mitte(x)-mitte(a))<24),li=f(z.filter(x=>x.bbox.x1<mx-60)),re=f(z.filter(x=>x.bbox.x0>mx+60));if(li&&re&&kennt(li,re))return{will:li,biete:re,a:n[0],b:n[1]}}}return null},15000)}
// Brunnen der Seelen: drei Werte untereinander in der Bildmitte. Gibt alle gelesenen Zeilen zurueck, zugeordnet wird in wege.js
const brunnen=b=>danach(async()=>{const q=stueck(b,-1e4-520,230,1040,860,1.5);if(!q)return null;const k=await start(),o=new Set();for(const t of [.5,.66])for(const z of (await streifen(k,...q,t,'6','')).split(/\r?\n/)){const x=z.trim();if(x.replace(/[^\p{L}]/gu,'').length>=7)o.add(x)}return[...o]},15000);
module.exports={atlas,brunnen,wegFach,schirm,vital,welt,markt,truheOffen,truheReiter,reiterAnders,xp,bilder:()=>bilder,baum,truhe,tasche,plaetze,leiste,ende,aufnahme,ausBild,start};
