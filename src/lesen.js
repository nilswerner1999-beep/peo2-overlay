// Liest das offene Charakterfenster: ein Bild pro Tastendruck oder Klick, ausgewertet nur auf diesem PC.
const {nativeImage,desktopCapturer,screen}=require('electron');const path=require('path');
// Suchbereiche bei 1440 Pixel Bildhoehe, grosszuegig: Der Text wird darin gesucht, ein paar Pixel Versatz stoeren nicht
const FELD={stufe:[84,162,362,208],staerke:[668,164,800,206],geschick:[668,196,800,238],intelligenz:[668,229,800,271],feuer:[268,624,432,680],kaelte:[646,624,808,680],blitz:[268,702,432,758],chaos:[646,702,808,758]};
let ocr=null;
function start(){if(zu)return Promise.reject(new Error('wird beendet'));return ocr??=(async()=>{const {createWorker}=require('tesseract.js');return createWorker('eng',1,{langPath:path.join(path.dirname(require.resolve('@tesseract.js-data/eng/package.json')),'4.0.0_best_int'),gzip:true,cacheMethod:'none'})})().catch(e=>{ocr=null;throw e})}
async function aufnahme(){const d=screen.getDisplayNearestPoint(screen.getCursorScreenPoint());const g={width:Math.round(d.size.width*d.scaleFactor),height:Math.round(d.size.height*d.scaleFactor)};
 const q=await desktopCapturer.getSources({types:['screen'],thumbnailSize:g});return(q.find(s=>s.display_id===String(d.id))||q[0]).thumbnail}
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
function ausBild(bild,hoehe){const p=arbeit.catch(()=>{}).then(()=>lesenJetzt(bild,hoehe));arbeit=p.catch(()=>{});return p}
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
let baumW=null,baumNr=0;const baumWarten=new Map();
function faden(d){if(zu)return Promise.resolve({fehlt:'ende'});if(!baumW){const {Worker}=require('worker_threads');baumW=new Worker(path.join(__dirname,'baumarbeiter.js'));baumW.unref();baumW.on('message',({nr,r})=>{baumWarten.get(nr)?.(r);baumWarten.delete(nr)});baumW.on('error',()=>{for(const f of baumWarten.values())f({fehlt:'fehler'});baumWarten.clear();baumW=null})}
 const nr=++baumNr;return Promise.race([new Promise(f=>{baumWarten.set(nr,f);baumW.postMessage({nr,...d})}),new Promise(f=>setTimeout(()=>f({fehlt:'zeit'}),45000))])}
const baum=(bild,alt,start,mehr)=>{const g=bild.getSize();return faden({art:'baum',px:new Uint8Array(bild.toBitmap()),w:g.width,h:g.height,alt,start,mehr})};
// Offenes Truhenfach, links oben. Andere Aufloesungen werden auf 1440 Pixel Hoehe gebracht
function truhe(bild,hoehe=bild.getSize().height,gelernt,bilder){const {BREIT,HOCH}=require('./logik/truhelesen'),s=hoehe/1440,g=bild.getSize(),w=Math.round(BREIT*s),h=Math.round(HOCH*s);if(w>g.width||h>g.height)return Promise.resolve({fehlt:'klein'});let t=bild.crop({x:0,y:0,width:w,height:h});if(s!==1)t=t.resize({width:BREIT,height:HOCH,quality:'best'});const z=t.getSize();return faden({art:'truhe',px:new Uint8Array(t.toBitmap()),w:z.width,h:z.height,gelernt,bilder,genau:s===1})}
async function ende(){zu=true;const b=baumW;baumW=null;for(const f of baumWarten.values())f({fehlt:'ende'});baumWarten.clear();if(b)await hoechstens(b.terminate(),2000);await hoechstens(arbeit,2000);const o=ocr;ocr=null;if(o)await hoechstens(o.then(w=>w.terminate()),2000)}
module.exports={baum,truhe,plaetze,leiste,ende,aufnahme,ausBild,start};
