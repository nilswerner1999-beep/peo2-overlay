// Liest das offene Charakterfenster: ein Bild pro Tastendruck oder Klick, ausgewertet nur auf diesem PC.
const {nativeImage,desktopCapturer,screen}=require('electron');const path=require('path');
// Felder bei 1440 Pixel Bildhoehe, vom linken oberen Rand
const FELD={stufe:[98,172,350,200],staerke:[690,172,775,200],geschick:[690,204,775,232],intelligenz:[690,237,775,264],feuer:[285,636,415,668],kaelte:[660,636,792,668],blitz:[285,714,415,746],chaos:[660,714,792,746]};
let ocr=null;
function start(){if(zu)return Promise.reject(new Error('wird beendet'));return ocr??=(async()=>{const {createWorker}=require('tesseract.js');return createWorker('eng',1,{langPath:path.join(path.dirname(require.resolve('@tesseract.js-data/eng/package.json')),'4.0.0_best_int'),gzip:true,cacheMethod:'none'})})().catch(e=>{ocr=null;throw e})}
async function aufnahme(){const d=screen.getDisplayNearestPoint(screen.getCursorScreenPoint());const g={width:Math.round(d.size.width*d.scaleFactor),height:Math.round(d.size.height*d.scaleFactor)};
 const q=await desktopCapturer.getSources({types:['screen'],thumbnailSize:g});return(q.find(s=>s.display_id===String(d.id))||q[0]).thumbnail}
function feld(bild,b,s,klein){const g=bild.getSize();const r={x:Math.round(b[0]*s),y:Math.round(b[1]*s),width:Math.round((b[2]-b[0])*s),height:Math.round((b[3]-b[1])*s)};if(r.x+r.width>g.width||r.y+r.height>g.height)return null;
 const w=(b[2]-b[0])*4,h=(b[3]-b[1])*4;const t=bild.crop(r).resize({width:w,height:h,quality:'best'});const a=t.toBitmap(),z=t.getSize(),R=30,W=z.width+2*R,H=z.height+2*R;const o=Buffer.alloc(W*H*4,255);const T=klein?85:120;
 for(let y=0;y<z.height;y++)for(let x=0;x<z.width;x++){const i=(y*z.width+x)*4;const l=Math.max(.114*a[i]+.587*a[i+1]+.299*a[i+2],.8*Math.max(a[i],a[i+1],a[i+2]));const v=l>T+45?0:l<T-25?255:Math.round(255-(l-T+25)*255/70);const k=((y+R)*W+x+R)*4;o[k]=o[k+1]=o[k+2]=v}
 return nativeImage.createFromBitmap(o,{width:W,height:H}).toPNG()}
async function text(w,png,ziffern){await w.setParameters({tessedit_pageseg_mode:'7',tessedit_char_whitelist:ziffern?'0123456789%()-':''});return(await w.recognize(png)).data.text.trim()}
// hoehe: Bildhoehe, zu der das Bild gehoert (fuer den Test uebergebbar)
function ausBild(bild,hoehe){const p=arbeit.catch(()=>{}).then(()=>lesenJetzt(bild,hoehe));arbeit=p.catch(()=>{});return p}
async function lesenJetzt(bild,hoehe=bild.getSize().height){const s=hoehe/1440,w=await start();
 const st=feld(bild,FELD.stufe,s,false);const m=st&&(await text(w,st,false)).match(/stufe\s*(\d{1,3})/i);if(!m||+m[1]<1||+m[1]>100)return null;
 const o={stufe:+m[1]};for(const k of ['staerke','geschick','intelligenz']){const t=(await text(w,feld(bild,FELD[k],s,false),true)).match(/^\d{1,4}$/);if(t)o[k]=+t[0]}
 for(const k of ['feuer','kaelte','blitz','chaos']){const t=(await text(w,feld(bild,FELD[k],s,true),true)).match(/^(-?\d{1,3})%?\((-?\d{1,3})%?\)$/);
  // Plausibel nur, wenn der angezeigte Wert zum Klammerwert passt
  if(t&&(+t[1]===+t[2]||(+t[1]<+t[2]&&+t[1]>=75&&+t[1]<=90)))o[k]=+t[2]}
 return o}
// Fertigkeitenleiste unten rechts, auf 1440 Pixel Hoehe gebracht. Gibt Kennungen der Fertigkeiten zurueck oder null.
let lage=null;
function leiste(bild){const {AUS,erkenne}=require('./logik/skills');const g=bild.getSize(),s=g.height/1440,w=Math.round(AUS.b*s),h=Math.round(AUS.h*s);if(w>g.width)return null;
 const t=bild.crop({x:g.width-w,y:g.height-h,width:w,height:h}).resize({width:AUS.b,height:AUS.h,quality:'best'});const z=t.getSize();if(z.width!==AUS.b||z.height!==AUS.h)return null;
 const r=erkenne(t.toBitmap(),lage);if(r)lage=r.lage;return r&&r.ids}
// Beenden darf nie haengen: laufende Erkennung kurz abwarten, danach hoechstens zwei Sekunden aufs Abschalten
let zu=false,arbeit=Promise.resolve();const hoechstens=(p,ms)=>Promise.race([p.catch(()=>{}),new Promise(f=>setTimeout(f,ms))]);
// Bei offenem Inventar: ein kleines Farbmuster je Ausruestungsplatz, sonst null
function plaetze(bild,PLATZ){const {K,gleich}=require('./logik/plaetze'),I=require('./daten/inventar.json');const g=bild.getSize(),s=g.height/1432,X=x=>g.width-(2551-x)*s;
 const patch=([a,o,b,u],dx=0,dy=0)=>{const r={x:Math.round(X(a)+dx),y:Math.round(o*s+dy),width:Math.round((b-a)*s),height:Math.round((u-o)*s)};if(r.x<0||r.y<0||r.x+r.width>g.width||r.y+r.height>g.height)return null;const t=bild.crop(r).resize({width:K*4,height:K*4,quality:'best'}).toBitmap(),v=new Uint8Array(K*K*3);
  for(let j=0;j<K;j++)for(let i=0;i<K;i++)for(let c=0;c<3;c++){let q=0;for(let y=0;y<4;y++)for(let x=0;x<4;x++)q+=t[((j*4+y)*K*4+i*4+x)*4+2-c];v[(j*K+i)*3+c]=q/16}return v};
 const ref=I.bild.map(b=>new Uint8Array(Buffer.from(b,'base64')));let gut=0;I.felder.forEach((f,i)=>{let m=0;for(const d of [-6,0,6])for(const e of [-6,0,6]){const v=patch(f,d*s,e*s);if(v)m=Math.max(m,gleich(v,ref[i]))}if(m>=.8)gut++});if(gut<3)return null;
 const o={};for(const [k,[a,p,b,u]] of Object.entries(PLATZ)){const v=patch([a+8,p+8,b-8,u-8]);if(v)o[k]=v}return o}
async function ende(){zu=true;await hoechstens(arbeit,2000);const o=ocr;ocr=null;if(o)await hoechstens(o.then(w=>w.terminate()),2000)}
module.exports={plaetze,leiste,ende,aufnahme,ausBild,start};
