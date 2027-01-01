const {app,BrowserWindow,globalShortcut,ipcMain,clipboard,screen,shell,dialog,Tray,Menu,nativeImage,safeStorage}=require('electron');
const path=require('path'),fs=require('fs');const lesen=require('./lesen');
const {autoUpdater}=require('electron-updater');
const TEST=process.argv.includes('--selbsttest');
const SPIEL='Path of Exile 2';
if(TEST)app.setPath('userData',path.join(app.getPath('temp'),'poe2-overlay-test-'+Date.now()));
if(!TEST&&!app.requestSingleInstanceLock())app.quit();
const win=process.platform==='win32'?require('./win'):{vorne:()=>0,titel:()=>'',nachVorne(){},ablageNr:()=>0,kopiere:()=>false,tasten:()=>false,schluss(){},waechter(){}};
let panel,karte,mini,durch=false,weit=false,tray,dienst,spielHwnd=0,spielGesehen=false,tastenAn=false,laeuft=false;
const seite=(w,n)=>w.loadFile(path.join(__dirname,'fenster',n));
const opt={frame:false,show:false,skipTaskbar:true,alwaysOnTop:true,fullscreenable:false,maximizable:false,minimizable:false,backgroundColor:'#1c1c1f',webPreferences:{preload:path.join(__dirname,'preload.js'),sandbox:true,contextIsolation:true}};
function sicher(w){w.setAlwaysOnTop(true,'screen-saver');w.webContents.setWindowOpenHandler(()=>({action:'deny'}));w.webContents.on('will-navigate',e=>e.preventDefault())}
// Ein Bild pro Tastendruck: Ist das Charakterfenster offen, werden Stufe, Attribute und Widerstaende uebernommen
// Klappt das Lesen nicht, bleibt das letzte Bild mit den Messwerten auf diesem PC liegen. Nur so laesst sich die Ursache finden. Es wird jedes Mal ueberschrieben
let diag=null;function diagSichern(bild,grund){try{const o=app.getPath('userData');fs.writeFileSync(path.join(o,'letzte-lesung.jpg'),bild.toJPEG(88));fs.writeFileSync(path.join(o,'letzte-lesung.json'),JSON.stringify({zeit:new Date().toISOString(),version:app.getVersion(),groesse:bild.getSize(),grund,...diag}))}catch{}}
// Drueckt man F3 mehrmals hintereinander, zaehlt nur das neueste Bild. Aeltere hoeren auf, statt sich anzustauen
let leseNr=0;
let reiterZuletzt=null;
async function truheLesen(bild,offen){reiterZuletzt=lesen.truheReiter(bild);const tr=await lesen.truhe(bild,undefined,dienst.gelernt(),symbole?.datei);if(tr.fehlt&&!offen)return null;
 const t3=dienst._s().tastePanel,t4=dienst._s().tasteItem;const r=tr.fehlt?{fehler:tr.fehlt==='zeit'?`Das Lesen hat zu lange gedauert. Drück nochmal ${t3}.`:tr.felder?`In diesem Fach kenne ich die Symbole noch nicht. Maus darauf und ${t4} geht immer.`:`Die Truhe ist offen, aber in diesem Fach sehe ich nichts, was ich zählen kann. Liegt hier etwas? Dann nimm die Maus von den Symbolen und drück nochmal ${t3}.`}:dienst.truheGelesen(tr);
 if(tr.fehlt)dienst.fremdVergessen();if(r.fehler||tr.unklar)diagSichern(bild,'truhe: '+(r.fehler||r.ok));panel.webContents.send('gelesen',{neu:[],fehlt:[],truhe:r.ok||r.fehler});return r}
async function charakterLesen(bild,laut,ohneBilder){const nr=++leseNr,alt=()=>nr!==leseNr,weg={abgebrochen:true};try{await new Promise(f=>setTimeout(f,60));if(alt())return weg;if(!ohneBilder&&lesen.truheOffen(bild))return await truheLesen(bild,true);const ids=lesen.leiste(bild);const dazu=ids?dienst.skillsLesen(ids):[];let baumZu=false;if(!ohneBilder){const t0=Date.now(),b=await lesen.baum(bild,...dienst.baumStand());if(alt())return weg;diag={baum:{fehlt:b.fehlt,blau:b.blau,ms:Date.now()-t0,zahl:b.zahl,lage:b.lage&&{s:b.lage.s,ring:b.lage.ring,treff:b.lage.treff}}};if(b.fehlt==='zeit'||/^fehler/.test(b.fehlt||'')){const t=b.fehlt==='zeit'?'Das Lesen hat zu lange gedauert. Drück nochmal '+dienst._s().tastePanel+'.':'Beim Lesen ging etwas schief: '+b.fehlt;diagSichern(bild,b.fehlt);panel.webContents.send('gelesen',{neu:[],fehlt:[],nur:t});return{fehler:t}}if(!b.fehlt){const r=dienst.baumGelesen(b,laut);if(r.ok){panel.webContents.send('gelesen',{neu:r.neu,fehlt:[],baum:true,rest:r.rest});return{ok:r.ok}}panel.webContents.send('gelesen',{neu:[],fehlt:[],hinweis:r.fehler,baum:true});return{fehler:r.fehler}}baumZu=b.fehlt!=='grund'&&b.blau>.6;const tr=await truheLesen(bild,false);if(tr)return tr;if(alt())return weg}if(!ohneBilder){const pl=lesen.plaetze(bild,dienst.platzfelder());if(pl){const an=dienst.bilderPruefen(pl);if(an.length)panel.webContents.send('gelesen',{neu:[],fehlt:[],anders:an})}}const w=await lesen.ausBild(bild);if(!w)diagSichern(bild,'nichts erkannt');if(!w&&baumZu){const t='Passivbaum nicht erkannt, der Stand hier ist noch der alte. Zoom im Passivbaum ganz heraus, nimm die Maus von den Knoten und drück nochmal '+dienst._s().tastePanel+'.';panel.webContents.send('gelesen',{neu:[],fehlt:[],nur:t});return{fehler:t}}
 if(!w){if(dazu.length)panel.webContents.send('gelesen',{neu:dazu,fehlt:[]});if(laut)return ids?{ok:'Fertigkeiten gelesen. Für Widerstände das Charakterfenster öffnen, für deine Punkte den Passivbaum.'}:{fehler:`Weder Charakterfenster noch Passivbaum noch Truhe erkannt${bild.isEmpty()?'. Die Aufnahme war leer: Spiel auf „Randloses Vollbild“ stellen':''}.`};return}
 const r=dienst.ablesen(w);r.verdeckt=!!w.verdeckt;r.neu.push(...dazu);panel.webContents.send('gelesen',r);return r}catch(e){return{fehler:'Ablesen fehlgeschlagen: '+e.message}}}
// Offizielle Symbolbilder: einmal laden, selbst pruefen, dann erkennt die Truhe fast alles ohne Anlernen
let symbole=null;const SB=require('./spielbild');let spielbild=null;function symboleStart(){const px=(d,g)=>{const n=nativeImage.createFromPath(d);return n.isEmpty()?null:(g?n.resize({width:g,height:g,quality:'best'}):n).toBitmap()};symbole=require('./symbole')({ordner:path.join(app.getPath('userData'),'symbole'),px});setTimeout(()=>symbole.atlas().catch(()=>{}).then(()=>symbole.holen()).then(async r=>{await symbole.atlas();return r}).then(()=>panel?.webContents.send('neu')).catch(()=>{}),1500)}
let liestGerade=false,f3Zeit=0;
async function lesenLaut(){const auf=()=>{if(!panel._geht)panel.setOpacity(durch?.8:1);karte.setOpacity(1)};panel.setOpacity(0);karte.setOpacity(0);await new Promise(f=>setTimeout(f,180));let b;try{b=await aufnahme()}finally{auf()}grund(b);let r=await charakterLesen(b,true);
  // Einmal in Ruhe nachfassen: Manchmal ist das erste Bild noch im Uebergang
  if(r?.fehler&&(panel.isVisible()&&!panel._geht)&&!/passt nicht|Startpunkt|geskillten/.test(r.fehler)){panel.setOpacity(0);karte.setOpacity(0);await new Promise(f=>setTimeout(f,600));try{b=await aufnahme()}finally{auf()}r=await charakterLesen(b,true)}return r}
// Der Passivbaum passt nie ganz auf den Bildschirm. Beim Mitlesen schiebt man ihn im Spiel herum, das Overlay macht nur Bilder und setzt sie zusammen
let mitlesen=null;const WO={links:['Links','nach rechts'],rechts:['Rechts','nach links'],oben:['Oben','nach unten'],unten:['Unten','nach oben']};
async function baumMitlesen(){if(mitlesen)return{};if(!spielSuchen())return{fehler:'Path of Exile 2 läuft gerade nicht.'};const m=mitlesen={stop:false},w=ms=>new Promise(f=>setTimeout(f,ms));const ende=Date.now()+90e3;let fest=null,leer=0,letzt='',rest=dienst.zustand().char.baumRest,gelesen=0;
 const zeig=(t,z,art='ziel')=>{if(letzt===t+z)return;letzt=t+z;const o=inselOrt();clearTimeout(inselZeit);inselAn={t};mini.setIgnoreMouseEvents(true);mini.setBounds({x:o.x,y:o.y,width:INSEL.b,height:INSEL.h});mini.webContents.send('insel',{t,z,art,seite:o.seite,ms:0,l:[]});if(!mini.isVisible())mini.showInactive()};
 const sag=()=>{const o=WO[rest?.wo];zeig(o?`${o[0]} fehlt noch etwas`:'Schieb den Baum einmal herum',o?`Zieh den Baum langsam ${o[1]}. Ich lese mit. ${dienst._s().tastePanel} beendet.`:`Ich lese mit, bis alles da ist. ${dienst._s().tastePanel} beendet.`)};
 try{schlange.length=0;if(panel.isVisible())panelWeg();win.nachVorne(spielHwnd);await w(450);sag();
  while(!m.stop&&Date.now()<ende){await w(350);if(win.vorne()!==spielHwnd){if(++leer>12)break;continue}const bild=await lesen.aufnahme();
   // Das eigene Fenster liegt auf dem Bild: Was darunter liegt, zaehlt nicht
   const d=screen.getDisplayNearestPoint(screen.getCursorScreenPoint()),b=mini.getBounds(),f=d.scaleFactor,maske=[b.x-d.bounds.x,b.y-d.bounds.y,b.x+b.width-d.bounds.x,b.y+b.height-d.bounds.y].map(x=>x*f);
   let r=await lesen.baum(bild,...dienst.baumStand(),{maske,nur:fest?[fest*.985,fest*1.015]:undefined});if(m.stop)break;if(r.fehlt){if(r.fehlt==='grund'&&++leer>8)break;if(r.fehlt!=='grund')fest=null;continue}
   leer=0;fest=r.lage.s;const g=dienst.baumGelesen(r,true);if(g.fehler)continue;gelesen++;rest=g.rest;if(!rest)break;sag()}
 }catch(e){return{fehler:'Ablesen fehlgeschlagen: '+e.message}}finally{mitlesen=null;inselWeg()}
 const z=dienst.zustand().char;panel.webContents.send('neu');await panelZeigen('baum');const t=!gelesen?'Ich habe den Passivbaum nicht gesehen. Öffne ihn im Spiel und versuch es nochmal.':rest?`${z.belegt.length} Punkte gelesen, ein Teil war noch nicht im Bild.`:`Passivbaum komplett gelesen: ${z.belegt.length} Punkte.`;setTimeout(()=>panel.webContents.send('pinmeldung',t),500);return{ok:t,rest}}
async function panelZeigen(auf){
 if(mitlesen){mitlesen.stop=true;return}
 const doppelt=Date.now()-f3Zeit<700;f3Zeit=Date.now();if(panel._geht)panelAus();let bildNeu=null;const ziel=typeof auf==='string'?auf:inselAn?.ziel;
 // Angepinnt: F3 liest nur ab, das Fenster bleibt stehen. Zweimal schnell F3 schliesst es trotzdem
 if(panel.isVisible()&&dienst._s().angepinnt){if(doppelt)return panelWeg();if(liestGerade)return;liestGerade=true;if(spielHwnd&&win.vorne()!==spielHwnd)win.nachVorne(spielHwnd);try{const r=await lesenLaut();if(panel.isVisible()&&!panel._geht)panel.webContents.send('pinmeldung',(r?.fehler||r?.ok||'Gelesen.')+` Angepinnt: Zweimal schnell ${dienst._s().tastePanel} schließt das Fenster.`)}catch{}finally{liestGerade=false}return}
 // Hat man im Spiel inzwischen ein anderes Truhenfach angeklickt, wird dieses gelesen. Sonst schliesst die Taste das Fenster
 if(panel.isVisible()){if(typeof auf!=='string'&&!doppelt&&!liestGerade&&!panel._geht&&reiterZuletzt&&spielHwnd&&win.vorne()===spielHwnd){liestGerade=true;try{panel.setOpacity(0);karte.setOpacity(0);await new Promise(f=>setTimeout(f,180));const b=await aufnahme();karte.setOpacity(1);if(lesen.truheOffen(b)&&lesen.reiterAnders(reiterZuletzt,lesen.truheReiter(b))){panel.setOpacity(durch?.8:1);await charakterLesen(b,true);return}}catch{}finally{karte.setOpacity(1);liestGerade=false}}return panelWeg()}
 if(typeof auf!=='string'&&spielHwnd&&win.vorne()===spielHwnd){try{const b=bildNeu=await aufnahme();charakterLesen(b,false)}catch{}if(panel.isVisible())return}
 miniWeg();panel.setBounds(masse());panel.setOpacity(1);grund(bildNeu);panel.webContents.send('zeigen',ziel||null);panel.show();panel.focus();updateSuchen();P.beiBedarf()}
// Schmale Leiste am Rand, breit nur fuer Baum und Tabellen. Gemerkt wird die Kante, an der sie haengt
const SCHMAL=500,WEIT=980; // samt 10 Pixel Rand rundum fuer den weichen Schatten
// Ansicht „Mitte“: volle Hoehe, links bleibt die Truhe frei, rechts das Inventar. Beide Fenster des Spiels sind immer gut 0,6 Bildschirmhoehen breit
const mitteAn=()=>dienst._s().ansicht==='mitte';
function masseMitte(d){const l=Math.round(d.height*.622),r=Math.round(d.height*.606),b=Math.max(440,d.width-l-r);return{x:d.x+Math.min(l,Math.max(0,Math.round((d.width-b)/2+(l-r)/2))),y:d.y,width:Math.round(b),height:d.height}}
function masse(){if(mitteAn()){const b=panel.getBounds(),d=panel.isVisible()?screen.getDisplayMatching(b):screen.getDisplayNearestPoint(screen.getCursorScreenPoint());return masseMitte(d.bounds)}const {seite,leiste:l}=dienst._s(),re=seite==='rechts';const da=l&&screen.getAllDisplays().find(({workArea:a})=>l.kante>=a.x-20&&l.kante<=a.x+a.width+20&&l.y>=a.y-10&&l.y<a.y+a.height-100);const d=(da||screen.getDisplayNearestPoint(screen.getCursorScreenPoint())).workArea;
 const b=Math.min(d.width-20,Math.max(440,(weit?l?.w:l?.s)||(weit?WEIT:SCHMAL))),h=Math.min(d.height,(da&&l.h)||Math.round(d.height*.88)),k=da?l.kante:re?d.x+d.width:d.x;
 return{x:Math.round(Math.max(d.x,Math.min(d.x+d.width-b,re?k-b:k))),y:Math.max(d.y,Math.min(da?l.y:d.y,d.y+d.height-h)),width:Math.round(b),height:h}}
function masseMerken(){if(!panel.isVisible()||TEST||mitteAn())return;const b=panel.getBounds(),{seite,leiste:l}=dienst._s();dienst.setze('leiste',{...l,kante:seite==='rechts'?b.x+b.width:b.x,y:b.y,h:b.height,[weit?'w':'s']:b.width})}
// Durchklicken: Die Leiste bleibt sichtbar, die Maus geht ins Spiel
function durchklicken(){if(!panel.isVisible())return;setzeDurch(!durch);if(durch){if(spielHwnd)win.nachVorne(spielHwnd)}else if(!spielHwnd||win.vorne()!==spielHwnd)panel.focus()}
// Solange Durchklicken an ist, bleibt diese eine Taste immer scharf, auch auf dem Desktop. Sonst kaeme man nicht mehr zurueck
function setzeDurch(an){const war=durch;durch=an;panel.setIgnoreMouseEvents(an);panel.setOpacity(an?.8:1);panel.webContents.send('durch',an);if(war&&!an&&!tastenAn)try{globalShortcut.unregister(dienst._s().tasteDurch)}catch{}}
// Rueckweg per Maus: Symbol unten rechts neben der Uhr
function trayKlick(){if(durch&&panel.isVisible()){setzeDurch(false);panel.focus();return}panelZeigen()}
// Kleines Symbol: ein Klick oeffnet die Leiste, ziehen verschiebt es
const MINI=54;function miniZeigen(){const m=dienst._s().mini;if(inselAn||!m?.an||panel.isVisible()||mini.isVisible())return;const d=screen.getPrimaryDisplay().workArea,ok=m.x!==undefined&&screen.getAllDisplays().some(({workArea:a})=>m.x>=a.x-5&&m.x<a.x+a.width-20&&m.y>=a.y-5&&m.y<a.y+a.height-20);mini.setBounds({x:ok?m.x:d.x+8,y:ok?m.y:d.y+Math.round(d.height*.3),width:MINI,height:MINI});try{const n=dienst.heute({protokollDa:!!log.pfad}).hinweise.filter(x=>x.w>=5).length;mini.webContents.send('stand',{n,fest:!!m.fest})}catch{}mini.showInactive()}
function miniWeg(){if(inselAn)return inselWeg();if(mini?.isVisible())mini.hide()}
// Die Show: grosse Momente quer ueber den Bildschirm. Klicks gehen immer durch, das Fenster ist nur da, solange etwas laeuft
let hype=null,auge=null,augeAn=false,augeWeg=0,augeFehl=0,ruheOrt=false,standAn=false;
function hypeOrt(){const d=screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).bounds;hype.setBounds({x:d.x,y:d.y+Math.round(d.height*.11),width:d.width,height:Math.max(420,Math.round(d.height*.5))});if(!hype.isVisible()){hype.showInactive();hype.moveTop()}}
function hypeZeig(e,probe){const s=dienst._s();if(!hype||s.hype==='aus'&&!probe)return false;if(!probe&&win.vorne()!==spielHwnd&&!panel.isVisible())return false;const h=dienst.hype(e,probe);if(!h)return false;hype.webContents.send('hypeArt',{ruhig:s.bewegung===false,ton:{aus:0,leise:1,laut:2.6}[s.hypeTon??'leise']});hypeOrt();hype.webContents.send('zeig',h);return true}
const HYP=require('./logik/hype');let probeNr=0;
function hypeProbe(){const e=HYP.PROBE[probeNr++%HYP.PROBE.length];return hypeZeig(e,true)}
// Was das Auge meldet. Waehrend des Kampfes laeuft der Anzeiger am Rand, die Karten kommen danach
function kampfEreignis(l){for(const e of l){if(e.art==='stand'||e.art==='pause'){const r=e.art==='stand'?HYP.ton(e.salve):null;if(!r&&!standAn)continue;if(win.vorne()!==spielHwnd)continue;if(r){if(!standAn)hypeOrt();standAn=true;hype.webContents.send('stand',{ton:r,p:Math.round(e.salve*100),n:e.n?HYP.gz(e.n):null})}else{standAn=false;hype.webContents.send('stand',null)}}
   else{if(standAn&&['tot','weg'].includes(e.art)){standAn=false;hype.webContents.send('stand',null)}if(['tot','wucht','knapp'].includes(e.art)){if(e.art==='knapp'&&Date.now()-todZeit<8000)continue;hypeZeig(e);if(e.art==='knapp'){const g=dienst.knapp();if(g)hypeZeig(g)}}}}}
// Meilensteine aus dem Lebenslauf: Vergleich vor und nach einem Ereignis
let tagGemeldet=null,pauseBis=0;
function meilenstein(vor,e){const n=stat?.kurz(e.zeit);if(!vor||!n)return[];const o=[];if(e.art==='gebiet'){if(n.karten>vor.karten)o.push({art:'karten',vor:vor.karten,n:n.karten});if(vor.tier&&n.tier>vor.tier)o.push({art:'tier',tier:n.tier,name:require('./logik/sitzung').ort(e.id).name});
  if(n.sonst>=5&&n.heute>n.sonst&&tagGemeldet!==n.tag){tagGemeldet=n.tag;if(vor.tag!==n.tag||vor.heute<=n.sonst)o.push({art:'tag',n:n.heute,alt:n.sonst,ms:n.heuteMs,tode:n.heuteTode})}
  const h=Math.floor((n.sitz?.ms||0)/36e5);if(h<(pauseBis||0))pauseBis=0;if(ruheOrt&&h>=2&&h>pauseBis){pauseBis=h;o.push({art:'pause',h,karten:n.sitz.karten,tode:n.heuteTode})}}return o}
// Das Auge sieht nur zu, wenn das Spiel vorne ist und du nicht in Stadt oder Versteck stehst
let todZeit=0;async function augeWaechter(istSpiel){if(!auge||TEST&&!auge._test)return;const soll=istSpiel&&!ruheOrt&&dienst._s().hype!=='aus'&&dienst.hypeAn('kampf')&&augeFehl<3;if(soll){augeWeg=0;if(augeAn)return;augeAn=true;try{const d=screen.getDisplayNearestPoint(screen.getCursorScreenPoint()),q=await require('electron').desktopCapturer.getSources({types:['screen'],thumbnailSize:{width:0,height:0}}),x=q.find(y=>y.display_id===String(d.id))||q[0];if(!x)throw new Error('kein Bildschirm');auge.webContents.send('los',{id:x.id,w:Math.round(d.size.width*d.scaleFactor),h:Math.round(d.size.height*d.scaleFactor)})}catch{augeAn=false;augeFehl++}}
 else if(augeAn&&++augeWeg>6){augeAn=false;auge.webContents.send('halt')}}
// Das kleine Symbol darf nie auf dem Bild sein, das gelesen wird: Es koennte ein Truhenfach verdecken
async function aufnahme(){if(hype?.isVisible()){hype.hide();await new Promise(f=>setTimeout(f,60))}const an=mini?.isVisible();if(an){miniWeg();await new Promise(f=>setTimeout(f,90))}try{return await lesen.aufnahme()}finally{if(an)miniZeigen()}}
// Die Insel: Das kleine Symbol klappt fuer eine Meldung auf und wird dann wieder klein. Klicks gehen dabei ins Spiel
const INSEL={b:420,h:262};let inselZeit=null,inselAn=null;const schlange=[];
function inselOrt(){const m=dienst._s().mini||{},d=screen.getPrimaryDisplay().workArea,da=m.an&&m.x!==undefined&&screen.getAllDisplays().find(({workArea:a})=>m.x>=a.x-5&&m.x<a.x+a.width-20&&m.y>=a.y-5&&m.y<a.y+a.height-20),w=da?da.workArea:d;
 if(!m.an)return{x:Math.round(d.x+d.width/2-INSEL.b/2),y:d.y+14,seite:'mitte'};const x=da?m.x:d.x+8,y=da?m.y:d.y+Math.round(d.height*.3),re=x+MINI/2>w.x+w.width/2;return{x:re?x+MINI-INSEL.b:x,y:Math.min(y,w.y+w.height-INSEL.h),seite:re?'rechts':'links'}}
function meldung(m){if(!m)return;if(mitlesen){dienst.meldungMerken(m);return}const art=dienst._s().meldungen||'alle';if(art==='aus'||art==='wichtig'&&(m.w||1)<2)return;dienst.meldungMerken(m);if(panel.isVisible()){panel.webContents.send('hinweis',m);return}if(!spielHwnd||win.vorne()!==spielHwnd)return;
 if(schlange.length>3)schlange.shift();schlange.push(m);if(!inselAn)inselNaechste()}
function inselNaechste(){clearTimeout(inselZeit);const m=schlange.shift();if(!m){if(inselAn){inselAn=null;mini.webContents.send('insel',null);inselZeit=setTimeout(()=>{if(inselAn)return;mini.hide();mini.setIgnoreMouseEvents(false);miniZeigen()},420)}return}
 const o=inselOrt();inselAn=m;mini.setIgnoreMouseEvents(true);mini.setBounds({x:o.x,y:o.y,width:INSEL.b,height:INSEL.h});const ms=m.w>=3?8500:m.l?.length?7000:5000;mini.webContents.send('insel',{...m,seite:o.seite,ms,taste:m.ziel?dienst._s().tastePanel:null});if(!mini.isVisible())mini.showInactive();inselZeit=setTimeout(inselNaechste,ms)}
function inselWeg(){clearTimeout(inselZeit);if(inselAn){inselAn=null;mini.webContents.send('insel',null)}mini.setIgnoreMouseEvents(false);if(mini.isVisible())mini.hide()}
// Glas, Schriftgroesse und Bewegung gelten fuer alle Fenster
function aussehen(){const s=dienst._s(),x={glas:s.glas??84,schrift:s.schrift||'normal',bewegung:s.bewegung!==false,ansicht:s.ansicht||'leiste'};for(const w of [panel,karte,mini])w?.webContents.send('aussehen',x);return x}
// Beim Schliessen gleitet das Fenster erst hinaus. Das Spiel hat die Tasten sofort, Klicks gehen schon durch
function panelWeg(){if(panel._geht||!panel.isVisible())return;if(durch)setzeDurch(false);if(spielHwnd)win.nachVorne(spielHwnd);if(dienst._s().bewegung===false){panel._geht=1;return panelAus()}panel.setIgnoreMouseEvents(true);panel.webContents.send('geht');panel._geht=setTimeout(panelAus,200)}
function panelAus(){clearTimeout(panel._geht);panel._geht=null;panel.setIgnoreMouseEvents(false);panel.hide();miniZeigen()}
// Milchglas: Das Bild, das F3 ohnehin aufnimmt, liegt winzig und verwischt hinter dem Fenster. Dafuer wird nie extra aufgenommen, es bleibt auf diesem PC
const ortVon=()=>{const b=panel.getBounds(),d=screen.getDisplayMatching(b);return{x:b.x-d.bounds.x,y:b.y-d.bounds.y,w:d.bounds.width,h:d.bounds.height,id:d.id}};
function grund(b){try{const o=ortVon();if(!b||b.isEmpty()||screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).id!==o.id)b=null;panel.webContents.send('grund',b?{bild:b.resize({width:240,quality:'good'}).toDataURL(),...o}:null)}catch{panel.webContents.send('grund',null)}}
const lage=()=>panel.isVisible()&&panel.webContents.send('lage',ortVon());
// Karte schliesst sich von selbst, sobald die Maus Item und Karte verlaesst
let folge=null;function verfolge(){clearInterval(folge);let weg=0;folge=setInterval(()=>{if(!karte.isVisible()||karte._fest)return;const p=screen.getCursorScreenPoint(),m=karte._maus,b=karte.getBounds(),r=45;const nah=Math.abs(p.x-m.x)<r&&Math.abs(p.y-m.y)<r||p.x>b.x-r&&p.x<b.x+b.width+20&&p.y>b.y-20&&p.y<b.y+b.height+20;weg=nah?0:weg+1;if(weg>=3)karteWeg()},80)}
function karteWeg(){clearInterval(folge);karte._fest=false;karte._ort=null;if(karte.isVisible())karte.hide();globalShortcut.unregister('Escape')}
// Teure Funde und grosse Verbesserungen feiern, jedes Teil nur einmal
const bejubelt=new Set();function itemJubel(o){try{if(!o||o.angelegt)return;const k=o.name+'|'+(o.ich?.prozent||'')+'|'+(o.preis?.wert||'');if(bejubelt.has(k))return;const w=o.preis&&!o.preis.unsicher?o.preis.wert:0,p=o.ich?.status==='gruen'?o.ich.prozent||0:0;if(w>=75){bejubelt.add(k);hypeZeig({art:'jackpot',wert:w,text:String(o.preis.text).replace(/^ca\. /,'').replace(/ pro Stück$/,''),name:o.name})}else if(p>=25){bejubelt.add(k);hypeZeig({art:'besser',p:Math.round(p),name:o.name})}}catch{}}
async function itemPruefen(){
 if(laeuft)return;if(karte.isVisible()){const p=screen.getCursorScreenPoint(),m=karte._maus;const gleich=Math.hypot(p.x-m.x,p.y-m.y)<12;if(gleich||!karte._fest){karteWeg();if(gleich)return}}
 laeuft=true;
 try{
  const vorher=await clipboard.readText(),nr=win.ablageNr();const maus=screen.getCursorScreenPoint();
  win.kopiere(); // genau ein Tastendruck pro Hotkey
  for(let i=0;i<30&&win.ablageNr()===nr;i++)await new Promise(f=>setTimeout(f,20));
  let o;if(win.ablageNr()===nr)o={fehler:'Nichts kopiert. Maus direkt aufs Item halten. Läuft das Spiel als Administrator, starte auch das Overlay als Administrator.'};
  else{await new Promise(f=>setTimeout(f,30));const t=await clipboard.readText();const d=screen.getDisplayNearestPoint(maus).bounds;o=dienst.bewerte(t,{links:(maus.x-d.x)/d.height,rechts:(d.x+d.width-maus.x)/d.height,oben:(maus.y-d.y)/d.height});if(o.gelernt)panel.webContents.send('neu');if(o.angelegt){panel.webContents.send('neu');aufnahme().then(b=>charakterLesen(b,false,true)).catch(()=>{})}await clipboard.writeText(vorher)}
  karteZeigen(o,maus);itemJubel(o);return o;
 }finally{laeuft=false}}
function karteZeigen(o,maus){karte._maus=maus;karte.webContents.send('item',{...o,_fest:!!karte._fest});globalShortcut.register('Escape',karteWeg)}
function karteLegen(h){const o=karte._fest?karte._ort:null,m=karte._maus||{x:0,y:0};const d=screen.getDisplayNearestPoint(o||m).workArea;const z={klein:.9,gross:1.14}[dienst._s().schrift]||1,b=Math.round(400*z);h=Math.min(Math.ceil(h),d.height-20);
 let x=m.x+28;if(x+b>d.x+d.width)x=m.x-b-28;const y=Math.max(d.y+8,Math.min(m.y-60,d.y+d.height-h-8));
 if(o){karte.setBounds({x:o.x,y:Math.max(d.y,Math.min(o.y,d.y+d.height-h)),width:b,height:h});if(!karte.isVisible())karte.showInactive();return}
 karte.setBounds({x:Math.max(d.x,Math.round(x)),y:Math.round(y),width:b,height:h});if(!karte.isVisible()){karte.showInactive();verfolge()}}
// Spielprotokoll: nur lesen, nur neue Zeilen, nur Stufe und Gebiet. Alle zwei Sekunden ein Blick auf die Dateigroesse
const PK=require('./logik/protokoll');const log={pfad:null,pos:0,rest:''};
function logFinden(){const p=dienst._s().protokoll;if(!p?.an)return null;if(p.pfad&&fs.existsSync(p.pfad))return p.pfad;let b=null;for(const f of PK.PFADE)try{const m=fs.statSync(f).mtimeMs;if(!b||m>b.m)b={f,m}}catch{}return b?.f||null}
function logLesen(von,bis){const h=fs.openSync(log.pfad,'r');try{const b=Buffer.alloc(bis-von);fs.readSync(h,b,0,b.length,von);return b.toString('utf8')}finally{fs.closeSync(h)}}
// Statistik: liest das ganze Spielprotokoll einmal in Ruhe durch, danach nur noch das Neue. Gespeichert werden Summen, keine Zeilen
let stat=null,statVoll=false,statWarte=[],statZeit=null;const statDatei=()=>path.join(app.getPath('userData'),'statistik.json');
const statSichern=()=>{clearTimeout(statZeit);statZeit=setTimeout(()=>{try{stat.S.pos=log.pos;fs.writeFileSync(statDatei()+'.neu',JSON.stringify(stat.S));fs.renameSync(statDatei()+'.neu',statDatei())}catch{}},3000)};
const statNamen=()=>dienst._s().profile.map(p=>p.imSpiel).filter(Boolean);const statKenn=()=>[...new Set(statNamen())].sort().join('|');
async function statStart(neu){if(!log.pfad||stat?.S.pfad===log.pfad&&!neu)return;statVoll=false;let alt=null;try{alt=JSON.parse(fs.readFileSync(statDatei(),'utf8'))}catch{}if(alt&&(alt.pfad!==log.pfad||alt.pos>log.pos||alt.v!==3||alt.eigen!==statKenn()))alt=null;const pfad=log.pfad,ende=log.pos;
 stat=require('./logik/statistik')({eigen:statNamen,start:{...alt,v:3,pfad,eigen:statKenn()}});let pos=alt?.pos||0,rest='';
 try{while(pos<ende&&log.pfad===pfad){const bis=Math.min(ende,pos+4194304),t=rest+logLesen(pos,bis);pos=bis;const i=t.lastIndexOf('\n');rest=t.slice(i+1).slice(-4000);for(const z of t.slice(0,i+1).split(/\r?\n/))if(z.includes('] : ')||z.includes('Generating level')){const e=PK.zeile(z.trimEnd());if(e)stat.ereignis(e)}await new Promise(f=>setTimeout(f,15))}}catch{}
 // Noch kein Name bekannt: Steht genau einer mit deiner Stufe im Protokoll, bist du das. Sonst fragt die Seite
 if(!dienst.zustand().char.imSpiel){const c=dienst.zustand().char,l=stat.namen().filter(x=>x.stufe===c.stufe&&!statNamen().includes(x.n));if(l.length===1){dienst.imSpiel(l[0].n);return statStart(true)}}
 statVoll=true;for(const e of statWarte.splice(0))stat.ereignis(e);statSichern()}
// Eine Abfrage je Tastendruck oder Klick: tippt „/kills“ in den Chat. Das ist ein Befehl ans Spiel, niemand sonst sieht ihn
let killZeit=0;async function killsFragen(){const warte=ms=>new Promise(f=>setTimeout(f,ms)),vorn=()=>win.titel(win.vorne())===SPIEL;if(!log.pfad)return{fehler:'Dafür muss ich das Spielprotokoll lesen können. Schalte es in den Einstellungen ein.'};if(Date.now()-killZeit<4000)return{};
 if(!vorn()){if(!spielSuchen())return{fehler:'Path of Exile 2 läuft gerade nicht.'};win.nachVorne(spielHwnd);await warte(400);if(!vorn())return{fehler:'Das Spiel kam nicht nach vorne. Klick einmal hinein und versuch es nochmal.'}}
 killZeit=Date.now();const alt=clipboard.readText();clipboard.writeText('/kills');log.erwartet=Date.now();win.tasten([0x0D]);await warte(120);if(!vorn())return{fehler:'Das Spiel ist nicht mehr vorne.'};win.tasten([0x11,0x56]);await warte(120);win.tasten([0x0D]);await warte(500);if(alt&&clipboard.readText()==='/kills')clipboard.writeText(alt);
 for(let i=0;i<24;i++){if(!log.erwartet)return{ok:true};logSchauen();await warte(250)}log.erwartet=0;return{fehler:'Das Spiel hat nicht geantwortet. Tipp „/kills“ einmal selbst in den Chat und schau, ob eine Zahl kommt.'}}
function logEreignis(e,still){if(e.art==='kills'){if(still)return;log.erwartet=0;if(!statVoll){statWarte.push(e);return}const r=stat.ereignis(e);statSichern();if(r&&r.neu!==null)hypeZeig({art:'kills',vor:e.n-r.neu,n:e.n});if(!r)meldung({t:`${e.n.toLocaleString('de-DE')} Kills`,z:'Sag mir unter „Statistik“ noch, welcher Charakter du bist.',art:'ziel',w:2});if(r){const z=x=>x.toLocaleString('de-DE');meldung({t:`${z(r.n)} Kills`,z:r.neu===null?'Ab jetzt zähle ich mit.':`${z(r.neu)} seit dem letzten Mal`+(r.karten>0?`, ${z(Math.round(r.neu/r.karten))} je Karte`:''),art:'ziel',w:2,feier:r.neu>0});panel.webContents.send('neu')}return}
 const vorher=!still&&statVoll?stat?.kurz(e.zeit):null;if(!still&&stat){if(statVoll){stat.ereignis(e);statSichern()}else statWarte.push(e)}if(e.art==='gebiet')ruheOrt=require('./logik/sitzung').ort(e.id).ruhe;const r=dienst.protokollEreignis(e,still);if(!still&&r?.tod){todZeit=Date.now();auge?.webContents.send('gestorben')}let gezeigt=false;if(!still){const mehr=meilenstein(vorher,e);for(const h of[...(r?.hype||[]),...mehr]){if(h.art==='stufe'&&vorher){const nach=stat?.kurz(e.zeit),a=nach?.bei[e.stufe-1],b=nach?.bei[e.stufe];if(a&&b){h.ms=b[0]-a[0];h.karten=b[1]-a[1]}}if(hypeZeig(h)&&h.art==='karte')gezeigt=true}}if(!still&&statVoll&&stat.S.eigen!==statKenn())statStart(true);if(!r)return;if(r.stufe&&dienst._s().filterAuto&&dienst.filterBereit())filterSchreiben();if(!still){if(r.hinweis){if(gezeigt&&r.ersetzt)dienst.meldungMerken(r.hinweis);else meldung(r.hinweis)}if(r.stufe||r.neu)panel.webContents.send('neu')}}
function logStart(){log.pfad=logFinden();log.rest='';if(!log.pfad)return;try{log.pos=fs.statSync(log.pfad).size;
  // Zum Start nur das letzte Gebiet, damit nichts Altes gemeldet wird
  const l=PK.lies(logLesen(Math.max(0,log.pos-6291456),log.pos));dienst.protokollRueckblick(l);const g=l.filter(x=>x.art==='gebiet').at(-1);if(g)logEreignis(g,true);statStart()}catch{log.pfad=null}}
function logSchauen(){if(!log.pfad)return;try{const n=fs.statSync(log.pfad).size;if(n<log.pos){log.pos=n;log.rest='';return}if(n===log.pos)return;const von=Math.max(log.pos,n-1048576),t=log.rest+logLesen(von,n);log.pos=n;const i=t.lastIndexOf('\n');log.rest=t.slice(i+1).slice(-4000);const neu=t.slice(0,i+1),l=PK.lies(neu);for(const e of l)logEreignis(e);
 // Gerade gefragt, aber der Wortlaut ist unbekannt: Dann ist die erste Systemzeile mit genau einer Zahl die Antwort
 if(log.erwartet&&Date.now()-log.erwartet<8000)for(const z of neu.split(/\r?\n/)){const q=!PK.zeile(z)&&PK.zahlZeile(z);if(q){logEreignis({art:'kills',n:q.n,zeit:PK.uhr(z)||Date.now()});break}}}catch{}}
// Regeln (Filter-Raenge, Rezepte, Kampagne, Builds) kommen wie die Preise von GitHub, ohne neue Version
const regelDatei=()=>path.join(app.getPath('userData'),'regeln.json');
async function regelnHolen(){try{const r=await fetch('https://raw.githubusercontent.com/nilswerner1999-beep/peo2-overlay/daten/regeln.json',{cache:'no-store',signal:AbortSignal.timeout(20000)});if(!r.ok)return;const t=await r.text();if(t.length>3e6)return;if(dienst.regelnNeu(JSON.parse(t)).ok){fs.writeFileSync(regelDatei(),t);if(dienst._s().filterAuto&&dienst.filterBereit())filterSchreiben();panel.webContents.send('neu')}}catch{}}
// Bild und Stand in eine Datei. Der GitHub-Zugang ist nie dabei
async function problem(){const b=dienst.problemBericht();const an=panel.isVisible();let bild=null;try{if(an)panel.setOpacity(0);miniWeg();await new Promise(f=>setTimeout(f,200));bild=await aufnahme()}catch{}finally{if(an)panel.setOpacity(1)}
 const n=new Date().toISOString().slice(0,16).replace(/[:T]/g,'-'),f=path.join(app.getPath('downloads'),`PoE2-Overlay-Problem-${n}.json`);fs.writeFileSync(f,JSON.stringify({version:app.getVersion(),...b,protokollGefunden:!!log.pfad,bild:bild?'data:image/jpeg;base64,'+bild.toJPEG(82).toString('base64'):null}));if(!TEST)shell.showItemInFolder(f);return{ok:true,datei:f}}
function filterSchreiben(){const o=path.join(app.getPath('documents'),'My Games','Path of Exile 2');fs.mkdirSync(o,{recursive:true});const f=path.join(o,'PoE2-Overlay.filter');fs.writeFileSync(f,dienst.filterText());return f}
// Neue Versionen laden im Hintergrund, installiert wird erst auf Klick
// Gesucht wird beim Start, beim Oeffnen des Panels (hoechstens alle 10 Minuten) und auf Klick in den Einstellungen
const up=require('./update')(autoUpdater,{melde:s=>panel?.webContents.send('updatestand',s),fertig:v=>{panel?.webContents.send('update',v);vonSelbst(v)}});
const updateSuchen=klick=>TEST?Promise.resolve(up.stand):up.suchen(klick);
// Ohne Klick: beim Beenden, oder direkt nach dem Start, solange das Spiel noch nicht laeuft. Jede Version nur ein Versuch, damit nichts im Kreis laeuft
const startZeit=Date.now();function vonSelbst(v){const s=dienst?._s();if(TEST||!v||!s||s.updateAuto===false||s.updateVersuch===v||spielGesehen||Date.now()-startZeit>120e3)return;dienst.setze('updateVersuch',v);lesen.ende().finally(()=>{app.beendet=true;autoUpdater.quitAndInstall(true,true)})}
function updates(){autoUpdater.logger=null;autoUpdater.autoInstallOnAppQuit=false;updateSuchen();setInterval(()=>updateSuchen(),30*60e3)}
// Preise. Der Zugang fuer GitHub liegt verschluesselt auf diesem PC und verlaesst main.js nur in Richtung GitHub.
let prStand={art:'',text:''};const zugangDatei=()=>path.join(app.getPath('userData'),'zugang.bin'),cacheDatei=()=>path.join(app.getPath('userData'),'daten.json');
const zugang=()=>{try{return safeStorage.decryptString(fs.readFileSync(zugangDatei()))}catch{return null}};
function zugangSetzen(t){t=String(t||'').trim();if(!t){fs.rmSync(zugangDatei(),{force:true});return{ok:true}}if(!/^github_pat_\w{20,}$/.test(t))return{fehler:'Das sieht nicht nach einem Zugang aus. Er beginnt mit „github_pat_“.'};if(!safeStorage.isEncryptionAvailable())return{fehler:'Windows kann hier nichts verschlüsselt speichern.'};fs.writeFileSync(zugangDatei(),safeStorage.encryptString(t));return{ok:true}}
const P=require('./preise')({hole:(...a)=>fetch(...a),warte:ms=>new Promise(f=>setTimeout(f,ms)),jetzt:()=>Date.now(),zugang,
 neu:d=>{dienst.daten(d);fs.writeFileSync(cacheDatei(),JSON.stringify(d));if(dienst._s().filterAuto)filterSchreiben();panel.webContents.send('neu');for(const m of dienst.preisMeldungen())meldung(m)},melde:m=>{prStand=m;panel.webContents.send('preisstand',m)}});
async function preiseStart(){try{const d=JSON.parse(fs.readFileSync(cacheDatei(),'utf8'));if(P.gueltig(d)){dienst.daten(d);P.merke(d);if(dienst._s().filterAuto)filterSchreiben();panel.webContents.send('neu')}}catch{}
 const p=P.aktualisieren(false);if(TEST)await p;setInterval(()=>P.beiBedarf(),30*60e3)}
function tasten(an,alle){if(an===tastenAn&&!alle)return;tastenAn=an;const s=dienst._s();for(const [t,f] of [[s.tastePanel,panelZeigen],[s.tasteItem,itemPruefen],[s.tasteDurch,durchklicken],...(s.tasteKills?[[s.tasteKills,()=>killsFragen().then(r=>r?.fehler&&meldung({t:'Kills nicht gezählt',z:r.fehler,art:'warnung',w:2}))]]:[])])try{if(an){if(!globalShortcut.isRegistered(t))globalShortcut.register(t,f)}else if(alle||!durch||f!==durchklicken)globalShortcut.unregister(t)}catch{}
 if(!an)karteWeg()}
// Das Spiel zaehlt auch, wenn es noch nie vorne war, etwa nach einem Neustart des Overlays
function spielSuchen(){if(!win.lebt(spielHwnd))spielHwnd=win.finde(SPIEL);return spielHwnd}
function waechter(){const h=win.vorne();const istSpiel=h&&win.titel(h)===SPIEL;if(istSpiel){spielHwnd=h;spielGesehen=true}else spielSuchen();const an=!!istSpiel||!!BrowserWindow.getFocusedWindow();if(!an)miniWeg();else if(istSpiel)miniZeigen();tasten(an);augeWaechter(!!istSpiel)}
// Englisch: Die Fenster holen sich die Woerter beim Laden. Umschalten laedt sie neu
const englisch=()=>dienst?._s().sprache==='en';let woerter=null;const wt=()=>woerter??={texte:require('./daten/englisch-texte.json'),spiel:require('./daten/englisch-spiel.json')};let ueb=null;
const ue=t=>{if(!englisch())return t;ueb??=require('./fenster/uebersetzen').bau(wt().texte,wt().spiel);return ueb(t)};
ipcMain.on('sprache',e=>{e.returnValue=englisch()?wt():null});
function trayText(){if(!tray)return;tray.setToolTip(ue('PoE2-Overlay: F3 Leiste, F4 Item'));tray.setContextMenu(Menu.buildFromTemplate([{label:ue('Leiste öffnen'),click:trayKlick},{label:ue('Mit Windows starten'),type:'checkbox',checked:app.getLoginItemSettings().openAtLogin,click:m=>app.setLoginItemSettings({openAtLogin:m.checked})},{type:'separator'},{label:ue('Beenden'),click:()=>app.quit()}]))}
// Der eigene Installer fuer einen Mitspieler bringt eine kleine Datei mit: Sprache und Build fuer den ersten Start. Gilt nur einmal
function startVorgabe(){try{const d=JSON.parse(fs.readFileSync(path.join(process.resourcesPath,'start.json'),'utf8'));dienst.startVorgabe(d)}catch{}}
ipcMain.handle('ruf',async(e,k,...a)=>{
 if(k==='kopieren'){await clipboard.writeText(String(a[0]));return true}
 if(k==='zu')return e.sender===karte.webContents?karteWeg():panelWeg();
 if(k==='breit'){if(weit!==!!a[0]){weit=!!a[0];if(panel.isVisible())panel.setBounds(masse())}return true}
 if(k==='klein'){dienst.setze('mini',{...dienst._s().mini,an:true});panelWeg();return true}
 if(k==='auf'){if(!panel.isVisible())panelZeigen();return true}
 if(k==='ziehen'){const m=dienst._s().mini;if(m.fest)return;const c=screen.getCursorScreenPoint();if(a[0]==='los')mini._zug={x:c.x-mini.getBounds().x,y:c.y-mini.getBounds().y};else if(mini._zug){const x=c.x-mini._zug.x,y=c.y-mini._zug.y;mini.setBounds({x,y,width:MINI,height:MINI});if(a[0]==='ende'){mini._zug=null;dienst.setze('mini',{...m,x,y})}}return}
 // Durchsichtige Fenster kann Windows nicht selbst in der Groesse aendern: Griffe am Rand
 if(k==='ansicht'){dienst.setze('ansicht',a[0]==='mitte'?'mitte':'leiste');aussehen();panel.setBounds(masse());lage();return mitteAn()}
 if(k==='groesse'){if(mitteAn())return;const c=screen.getCursorScreenPoint(),b=panel.getBounds();if(a[0]==='los')panel._gr={c,b,re:dienst._s().seite==='rechts',art:a[1]};else if(panel._gr){const g=panel._gr,d=screen.getDisplayMatching(g.b).workArea;let{x,y,width:w,height:h}=g.b;if(g.art!=='unten'){const dx=c.x-g.c.x;w=Math.max(440,Math.min(d.width,g.b.width+(g.re?-dx:dx)));if(g.re)x=g.b.x+g.b.width-w}if(g.art!=='seite')h=Math.max(420,Math.min(d.y+d.height-y,g.b.height+c.y-g.c.y));panel.setBounds({x:Math.round(x),y,width:Math.round(w),height:Math.round(h)});if(a[0]==='ende'){panel._gr=null;masseMerken()}}return}
 if(k==='aussehen')return aussehen();
 if(k==='symbolStand')return symbole?.stand||null;
 if(k==='problem')return problem().catch(e=>({fehler:'Speichern fehlgeschlagen: '+e.message}));
 if(k==='protokollStand')return!dienst._s().protokoll?.an?{text:'Ausgeschaltet.'}:log.pfad?{gut:true,text:'Gefunden: '+log.pfad}:{text:'Client.txt nicht gefunden. Sie liegt im Spielordner unter „logs“.'};
 if(k==='protokollWahl'){const r=await dialog.showOpenDialog(panel,{title:ue('Client.txt im Ordner „logs“ von Path of Exile 2 wählen'),filters:[{name:'Client.txt',extensions:['txt']}],properties:['openFile']});if(r.canceled)return{};const f=r.filePaths[0];if(!/client\.txt$/i.test(f))return{fehler:'Das ist nicht die Client.txt.'};dienst.setze('protokoll',{an:true,pfad:f});logStart();return{ok:true}}
 if(k==='killsFragen')return killsFragen();
 if(k==='baumMitlesen')return baumMitlesen();
 if(k==='kampf')return kampfEreignis(a[0]);if(k==='kampfZahl')return lesen.schaden(a[0],a[1],a[2]);if(k==='kampfAuge'){if(a[0])augeFehl=0;else{augeAn=false;augeFehl++}return}if(k==='hypeWeg'){hype?.hide();return}if(k==='hypeProbe')return hypeProbe();
 if(k==='ichBin'){dienst.imSpiel(a[0]);await statStart(true);return true}
 if(k==='statistik'){const c=dienst.zustand().char;return{rekorde:c.rekorde||null,bestzeit:c.bestzeit||null,hypeAn:dienst._s().hype!=='aus'&&dienst.hypeAn('kampf'),name:c.imSpiel||c.name,stufe:c.stufe,log:!!log.pfad,fertig:statVoll,namen:stat?.namen()||[],wer:c.imSpiel||null,taste:dienst._s().tasteKills,...(c.imSpiel&&stat?.seite(c.imSpiel))}}
 if(k==='heute')return dienst.heute({protokollDa:!!log.pfad});
 if(k==='lesen'){karteWeg();return lesenLaut()}
 if(k==='angepinnt')return!!dienst._s().angepinnt;
 if(k==='anpinnen'){const an=!dienst._s().angepinnt;dienst.setze('angepinnt',an);if(spielHwnd)win.nachVorne(spielHwnd);return an}
 if(k==='fest'){karte._fest=!karte._fest;if(!karte._fest)karte._ort=null;return karte._fest}
 if(k==='craften'){karteWeg();if(!panel.isVisible())panelZeigen();panel.webContents.send('reiter',['rezepte','preis'].includes(a[0])?a[0]:'craft');return}
 if(k==='setze'&&['goldKnapp','modus','filterStrenge','toene'].includes(a[0])){dienst.setze(...a);if(dienst._s().filterAuto&&dienst.filterBereit())filterSchreiben();return true}
 if(k==='chanceGehtNicht'){const r=dienst.chanceGehtNicht(...a);if(r&&dienst._s().filterAuto&&dienst.filterBereit())filterSchreiben();return r}
 if(k==='filter'){const f=filterSchreiben();dienst.setze('filterAuto',true);return f}
 if(k==='version')return{version:app.getVersion(),update:up.bereit,stand:up.stand};
 if(k==='updatesuchen')return updateSuchen(true);
 if(k==='updaten'){if(!await up.holen())return false;await lesen.ende();app.beendet=true;autoUpdater.quitAndInstall(true,true);return true}
 if(k==='hoehe')return karteLegen(a[0]);
 if(k==='bild'){const n=String(a[0]||'');spielbild??=SB({ordner:path.join(app.getPath('userData'),'spielbilder')});return n.startsWith('n:')?spielbild.name(n.slice(2)):symbole?.bild(n)||spielbild.id(n)}
 if(k==='bildDa')return SB.da(a[0]);
 if(k==='oeffnen'){const u=new URL(a[0]);if(u.protocol==='https:'&&['poe2db.tw','www.poe2wiki.net','www.pathofexile.com','duckduckgo.com','poe2.re','github.com','mobalytics.gg','poe.ninja','www.poe-vault.com','metaroad.gg'].includes(u.host))shell.openExternal(u.href);return}
 if(k==='aktualisieren')return P.aktualisieren(true);
 if(k==='zugang')return zugangSetzen(a[0]);
 if(k==='preisstand')return{...prStand,zugang:fs.existsSync(zugangDatei())};
 if(k==='build'){const b=dienst.buildDatei();const o=path.join(app.getPath('documents'),'My Games','Path of Exile 2','BuildPlanner');fs.mkdirSync(o,{recursive:true});const f=path.join(o,b.name+'.build');fs.writeFileSync(f,b.inhalt);return f}
 if(k==='mitte'){dienst.setze('leiste',null);dienst.setze('ansicht','leiste');aussehen();panel.setBounds(masse());return}
 if(k.startsWith('_')||k==='daten'||k==='filterText'||k==='bewerte'||k==='ablesen'||k==='skillsLesen'||k==='bilderPruefen'||k==='urteile'||k==='protokollEreignis'||k==='protokollRueckblick'||k==='meldungMerken'||k==='preisMeldungen'||k==='regelnNeu'||k==='problemBericht'||k==='startVorgabe'||typeof dienst[k]!=='function'||!Object.hasOwn(dienst,k))throw new Error('unbekannt: '+k);
 let vor=null;if(k==='setze'&&/^taste/.test(a[0])){vor=true;tasten(false,true)}
 const r=await dienst[k](...a);if(vor)waechter();if(k==='setze'&&['glas','schrift','bewegung'].includes(a[0]))aussehen();
 if(k==='setze'&&a[0]==='protokoll')logStart();if(k==='setze'&&a[0]==='mini'&&!a[1]?.an)miniWeg();
 if(k==='setze'&&a[0]==='sprache'){trayText();for(const w of [panel,karte,mini,hype])w.webContents.reload()}if(k==='anlegen'||k==='zurueck')panel.webContents.send('neu');return r});
app.on('second-instance',()=>panel&&(durch||!panel.isVisible())&&trayKlick());
app.on('window-all-closed',()=>{});
app.whenReady().then(async()=>{
 dienst=require('./dienst')(path.join(app.getPath('userData'),'speicher.json'));
 try{dienst.regelnNeu(JSON.parse(fs.readFileSync(regelDatei(),'utf8')))}catch{}
 if(!TEST)startVorgabe();
 panel=new BrowserWindow({...opt,transparent:true,backgroundColor:'#00000000',resizable:false,hasShadow:false,width:SCHMAL,height:800,minWidth:440,minHeight:420,title:'PoE2-Overlay'});mini=new BrowserWindow({...opt,width:MINI,height:MINI,resizable:false,transparent:true,backgroundColor:'#00000000',focusable:false,hasShadow:false,title:'PoE2-Overlay Symbol'});sicher(mini);await seite(mini,'mini.html');hype=new BrowserWindow({...opt,width:1200,height:600,resizable:false,transparent:true,backgroundColor:'#00000000',focusable:false,hasShadow:false,title:'PoE2-Overlay Show',webPreferences:{...opt.webPreferences,autoplayPolicy:'no-user-gesture-required',backgroundThrottling:false}});sicher(hype);hype.setIgnoreMouseEvents(true);await seite(hype,'hype.html');auge=new BrowserWindow({...opt,width:320,height:200,title:'PoE2-Overlay Auge',webPreferences:{...opt.webPreferences,backgroundThrottling:false}});sicher(auge);await seite(auge,'auge.html');karte=new BrowserWindow({...opt,transparent:true,backgroundColor:'#00000000',hasShadow:false,width:400,height:300,resizable:false,title:'PoE2-Overlay Karte'});
 sicher(panel);sicher(karte);await seite(panel,'panel.html');await seite(karte,'karte.html');
 panel.on('moved',masseMerken);panel.on('move',lage);panel.on('resize',lage);mini.on('close',e=>{if(!app.beendet)e.preventDefault()});
 karte.on('will-move',()=>{if(karte._fest)return;karte._fest=true;karte.webContents.send('festgesteckt')});karte.on('moved',()=>{if(karte._fest){const b=karte.getBounds();karte._ort={x:b.x,y:b.y}}});
 panel.on('close',e=>{if(!app.beendet){e.preventDefault();panelWeg()}});karte.on('close',e=>{if(!app.beendet){e.preventDefault();karteWeg()}});
 app.on('before-quit',e=>{if(app.beendet)return;app.beendet=true;e.preventDefault();win.waechter(8000);lesen.ende().finally(()=>{const v=up.bereit,s=dienst._s();if(!TEST&&v&&s.updateAuto!==false&&s.updateVersuch!==v){dienst.setze('updateVersuch',v);autoUpdater.quitAndInstall(true,false)}else app.quit()})});
 tray=new Tray(nativeImage.createFromPath(path.join(__dirname,'fenster','symbol.png')));trayText();tray.on('click',trayKlick);
 setInterval(waechter,300);logStart();setInterval(logSchauen,2000);setInterval(()=>{if(!log.pfad)logStart()},60e3);lesen.start().catch(()=>{});await preiseStart();
 if(TEST)require('./selbsttest')({app,panel,karte,mini,protokoll:{ereignis:logEreignis},problem,win,dienst,screen,clipboard,SPIEL,mitlesen:baumMitlesen,show:{auge,hype,probe:hypeProbe,an:x=>{auge._test=x;ruheOrt=false;if(!x&&augeAn){augeAn=false;auge.webContents.send('halt')}},stand:()=>({augeAn,augeFehl})},kills:{frage:killsFragen,vergiss:()=>{spielHwnd=0},log:f=>{log.pfad=f;log.pos=0;log.rest='';return statStart(true)}}});else{updates();symboleStart();panelZeigen();regelnHolen();setInterval(regelnHolen,3*3600e3);if(process.argv.includes('--endetest'))setTimeout(()=>app.quit(),4000)}
});
app.on('will-quit',()=>globalShortcut.unregisterAll());
app.on('quit',()=>{try{tray?.destroy()}catch{}win.schluss(0)});
