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
let diag=null;function diagSichern(bild,grund){try{const o=app.getPath('userData');/* Die Truhe bekommt eine eigene Datei, sonst ueberschreibt sie das naechste F3 im Freien */const nm=/^truhe/.test(grund)?'letzte-truhe':'letzte-lesung';fs.writeFileSync(path.join(o,nm+'.jpg'),bild.toJPEG(88));fs.writeFileSync(path.join(o,nm+'.json'),JSON.stringify({zeit:new Date().toISOString(),version:app.getVersion(),groesse:bild.getSize(),grund,...diag}))}catch{}}
// Drueckt man F3 mehrmals hintereinander, zaehlt nur das neueste Bild. Aeltere hoeren auf, statt sich anzustauen
let leseNr=0;
let reiterZuletzt=null;
async function truheLesen(bild,offen){reiterZuletzt=lesen.truheReiter(bild);/* Im selben Bild liegt rechts die Tasche */if(offen)lesen.tasche(bild,dienst.gelernt(),symbole?.datei).then(ts=>{if(!ts.fehlt)dienst.beuteGelesen(ts,true)}).catch(()=>{});if(offen){const wf=await lesen.wegFach(bild).catch(()=>null);if(wf){const r=dienst.steineGelesen(wf);panel.webContents.send('gelesen',{neu:[],fehlt:[],truhe:r.ok});return r}}const tr=await lesen.truhe(bild,undefined,dienst.gelernt(),symbole?.datei);if(tr.fehlt&&!offen)return null;
 const t3=dienst._s().tastePanel,t4=dienst._s().tasteItem;const r=tr.fehlt?{fehler:tr.fehlt==='zeit'?`Das Lesen hat zu lange gedauert. Drück nochmal ${t3}.`:tr.felder?`In diesem Fach kenne ich die Symbole noch nicht. Maus darauf und ${t4} geht immer.`:`Die Truhe ist offen, aber in diesem Fach sehe ich nichts, was ich zählen kann. Liegt hier etwas? Dann nimm die Maus von den Symbolen und drück nochmal ${t3}.`}:dienst.truheGelesen(tr);if(r.ok){dienst.vermoegenMerken();erfolgCheck()}
 if(tr.fehlt)dienst.fremdVergessen();if(r.fehler||tr.unklar||tr.halb?.length)diagSichern(bild,'truhe: '+(r.fehler||r.ok));panel.webContents.send('gelesen',{neu:[],fehlt:[],truhe:r.ok||r.fehler});return r}
async function charakterLesen(bild,laut,ohneBilder,baumLaut=laut){const nr=++leseNr,alt=()=>nr!==leseNr,weg={abgebrochen:true};try{await new Promise(f=>setTimeout(f,60));if(alt())return weg;if(!ohneBilder){const p=lesen.xp(bild);if(p!==null){dienst.xpMerken(p);hudSenden()}}if(!ohneBilder&&lesen.truheOffen(bild))return await truheLesen(bild,true);const ids=lesen.leiste(bild);const dazu=ids?dienst.skillsLesen(ids):[];let baumZu=false;if(!ohneBilder){const t0=Date.now(),b=await lesen.baum(bild,...dienst.baumStand());if(alt())return weg;diag={baum:{fehlt:b.fehlt,blau:b.blau,ms:Date.now()-t0,zahl:b.zahl,lage:b.lage&&{s:b.lage.s,ring:b.lage.ring,treff:b.lage.treff}}};if(b.fehlt==='zeit'||/^fehler/.test(b.fehlt||'')){const t=b.fehlt==='zeit'?'Das Lesen hat zu lange gedauert. Drück nochmal '+dienst._s().tastePanel+'.':'Beim Lesen ging etwas schief: '+b.fehlt;diagSichern(bild,b.fehlt);panel.webContents.send('gelesen',{neu:[],fehlt:[],nur:t});return{fehler:t}}if(!b.fehlt){const r=dienst.baumGelesen(b,baumLaut);if(r.ok){panel.webContents.send('gelesen',{neu:r.neu,fehlt:[],baum:true,rest:r.rest});return{ok:r.ok}}panel.webContents.send('gelesen',{neu:[],fehlt:[],hinweis:r.fehler,baum:true});return{fehler:r.fehler}}baumZu=b.fehlt!=='grund'&&b.blau>.6;if(!baumZu){const a=await lesen.atlas(bild);if(alt())return weg;if(!a.fehlt){const r=dienst.atlasGelesen(a);panel.webContents.send('gelesen',{neu:[],fehlt:[],atlas:r.ok});return{ok:r.ok}}}const tr=await truheLesen(bild,false);if(tr)return tr;if(alt())return weg}if(!ohneBilder){const pl=lesen.plaetze(bild,dienst.platzfelder());if(pl){const an=dienst.bilderPruefen(pl);if(an.length)panel.webContents.send('gelesen',{neu:[],fehlt:[],anders:an})}}const w=await lesen.ausBild(bild);if(!w&&!ohneBilder){const k=await marktBlick(bild);if(k)return k;const n=await lesen.welt(bild).catch(()=>null),h=n&&dienst.karteFertig(n);if(h){hypeZeig(h);hudSenden()}}if(!w&&!ohneBilder){const ts=await lesen.tasche(bild,dienst.gelernt(),symbole?.datei).catch(()=>({fehlt:'fehler'}));if(alt())return weg;if(!ts.fehlt){const r=dienst.beuteGelesen(ts);if(r.ok){panel.webContents.send('gelesen',{neu:[],fehlt:[],beute:r.ok,springt:r.neu});return{ok:r.ok}}}}if(!w&&!ohneBilder)await vitalLesen(bild);if(!w)diagSichern(bild,'nichts erkannt');if(!w&&baumZu){const t='Passivbaum nicht erkannt, der Stand hier ist noch der alte. Zoom im Passivbaum ganz heraus, nimm die Maus von den Knoten und drück nochmal '+dienst._s().tastePanel+'.';panel.webContents.send('gelesen',{neu:[],fehlt:[],nur:t});return{fehler:t}}
 if(!w){if(dazu.length)panel.webContents.send('gelesen',{neu:dazu,fehlt:[]});if(laut)return ids?{ok:'Fertigkeiten gelesen. Für Widerstände das Charakterfenster öffnen, für deine Punkte den Passivbaum.'}:{fehler:`Weder Charakterfenster noch Passivbaum noch Truhe erkannt${bild.isEmpty()?'. Die Aufnahme war leer: Spiel auf „Randloses Vollbild“ stellen':''}.`};return}
 const r=dienst.ablesen(w);r.verdeckt=!!w.verdeckt;r.neu.push(...dazu);panel.webContents.send('gelesen',r);return r}catch(e){return{fehler:'Ablesen fehlgeschlagen: '+e.message}}}
// Offizielle Symbolbilder: einmal laden, selbst pruefen, dann erkennt die Truhe fast alles ohne Anlernen
let symbole=null;const SB=require('./spielbild');let spielbild=null;function symboleStart(){const px=(d,g)=>{const n=nativeImage.createFromPath(d);return n.isEmpty()?null:(g?n.resize({width:g,height:g,quality:'best'}):n).toBitmap()};symbole=require('./symbole')({ordner:path.join(app.getPath('userData'),'symbole'),px});setTimeout(()=>symbole.atlas().catch(()=>{}).then(()=>symbole.holen()).then(async r=>{await symbole.atlas();return r}).then(()=>panel?.webContents.send('neu')).catch(()=>{}),1500)}
let liestGerade=false,f3Zeit=0;
async function lesenLaut(){const auf=()=>{if(!panel._geht)panel.setOpacity(durch?.94:1);karte.setOpacity(1)};panel.setOpacity(0);karte.setOpacity(0);await new Promise(f=>setTimeout(f,180));let b;try{b=await aufnahme()}finally{auf()}grund(b);const r=await charakterLesen(b,true);
  return r}
// Gefuehrt einlesen: Das Overlay sagt, was als Naechstes dran ist. Jedes Bild macht ein eigener Druck auf die Taste, nichts laeuft von selbst mit.
// So verlangen es die Regeln von GGG: Bildschirm oder Zwischenablage hoechstens einmal je Tastendruck lesen
let fuehren=null,fuehrZeit=null;const WO={links:['Links','nach rechts'],rechts:['Rechts','nach links'],oben:['Oben','nach unten'],unten:['Unten','nach oben']};
const FN={waehrung:'Währungsfach',runen:'Runen',gemmen:'Gemmen',essenzen:'Essenzen',riss:'Riss',delirium:'Delirium',ritual:'Ritual',expedition:'Expedition',abgrund:'Abgrund',kerne:'Seelenkerne',idole:'Idole'};
function fuehrZeig(){const f=fuehren;if(!f)return;const s=dienst._s(),t3=s.tastePanel,gr=dienst.gemmenRest();let t,z,l=[];
 if(f.art==='auffrischen'){const w=dienst.wieder(),x=w.schritte.find(y=>!y.da);if(!x)return;const teil=x.anders?.[0]||x.fehlt?.[0];t=teil?`${teil} einlesen`:`${w.schritte.length-w.offen+1} von ${w.schritte.length}: ${x.t}`;z=teil?`Im Inventar die Maus auf das Teil halten und ${s.tasteItem} drücken.`:x.nochmal?`Fast geschafft: Noch einmal ${t3} drücken.`:x.taste?`Taste ${x.taste}, dann ${t3} drücken.`:`Bei jedem Fach einmal ${t3} drücken.`;if(x.fach){l=x.fach.filter(y=>!y.da&&!y.frei).map(y=>`Fehlt noch: ${y.n}`);if(gr){t='Gemmenfach geht noch weiter';z=`Nach ${gr==='oben'?'oben':'unten'} blättern und nochmal ${t3} drücken.`}}}
 else if(f.art==='truhe'){t=f.fertig.size?`${f.fertig.size} ${f.fertig.size===1?'Fach':'Fächer'} gelesen`:'Truhe und ein Fach öffnen';z=`Bei jedem Fach einmal ${t3} drücken. Zweimal schnell beendet.`;if(f.fertig.size)l=[`Fertig: ${[...f.fertig].map(k=>FN[k]||k).join(', ')}`];if(gr){t='Gemmenfach geht noch weiter';z=`Nach ${gr==='oben'?'oben':'unten'} blättern und nochmal ${t3} drücken.`}}
 else{const o=WO[dienst.zustand().char.baumRest?.wo];t=o?`Baum noch nicht ganz gelesen: ${o[0]} fehlt ein Stück`:'Passivbaum öffnen';z=o?`Erst ganz herauszoomen. Reicht das nicht, den Baum mit der Maus ${o[1]} ziehen. Dann ${t3}.`:`Ganz herauszoomen und ${t3} drücken.`}
 if(f.fehler)l=[f.fehler,...l];const o=inselOrt();clearTimeout(inselZeit);inselAn={t};mini.setIgnoreMouseEvents(true);mini.setBounds({x:o.x,y:o.y,width:INSEL.b,height:INSEL.h});mini.webContents.send('insel',{t,z,art:'ziel',seite:o.seite,ms:0,l:l.slice(0,3)});if(!mini.isVisible())mini.showInactive()}
function fuehrStart(art){if(fuehren)return{};if(!spielSuchen())return{fehler:'Path of Exile 2 läuft gerade nicht.'};fuehren={art,fertig:new Set(),fehler:''};clearTimeout(fuehrZeit);fuehrZeit=setTimeout(()=>fuehrEnde(),3e5);if(panel.isVisible())panelWeg();win.nachVorne(spielHwnd);setTimeout(fuehrZeig,450);return{}}
async function fuehrEnde(){const f=fuehren;if(!f)return;fuehren=null;clearTimeout(fuehrZeit);inselWeg();panel.webContents.send('neu');const z=dienst.zustand().char,ok=f.art==='auffrischen'?(dienst.wieder().offen?'':'Alles auf dem neuesten Stand.'):f.art==='truhe'?(f.fertig.size?`${f.fertig.size} ${f.fertig.size===1?'Fach':'Fächer'} gelesen.`:''):z.baumRest?`${z.belegt.length} Punkte gelesen, ein Teil war noch nicht im Bild.`:`Passivbaum komplett gelesen: ${z.belegt.length} Punkte.`;await panelZeigen({auffrischen:'heute',truhe:'vermoegen',baum:'baum'}[f.art]);if(ok)setTimeout(()=>panel.webContents.send('pinmeldung',ok),500)}
// Ein Druck auf die Taste waehrend der Fuehrung: ein Bild lesen, abhaken, weiter
async function fuehrTaste(){const f=fuehren,doppelt=Date.now()-f3Zeit<700;f3Zeit=Date.now();if(doppelt)return fuehrEnde();if(f.liest)return;f.liest=true;try{const vor={...(dienst._s().faecher||{})},b=await aufnahme(),r=await charakterLesen(b,true,false,f.art==='baum');if(fuehren!==f)return;for(const [k,t] of Object.entries(dienst._s().faecher||{}))if(vor[k]!==t&&FN[k])f.fertig.add(k);f.fehler=r?.fehler||'';klang(r?.fehler?'nichts':'gut',.6)}catch(e){f.fehler='Ablesen fehlgeschlagen: '+e.message}finally{f.liest=false}
 if(f.art==='auffrischen'&&!dienst.wieder().offen||f.art==='baum'&&!f.fehler&&!dienst.zustand().char.baumRest)return fuehrEnde();fuehrZeig()}
let ortWo=null;
// Nach dem Entweihen: Steht der Brunnen der Seelen offen, liest die Taste die drei Werte und nennt den besten. Sonst macht sie, was sie immer macht
async function brunnenTaste(){liestGerade=true;try{const r=dienst.brunnenLies(await lesen.brunnen(await aufnahme())||[]);if(!r)return false;klang('gut',.6);hypeZeig({art:'hinweis',t:r.egal?'Keiner hilft dir viel':`Nimm: ${r.best}`,z:r.egal?`Am ehesten: ${r.best}`:r.gut?'Das ist einer deiner Wunschwerte.':'Kein Wunschwert dabei, das ist der beste der drei.',bild:'haken',w:1});hudSenden();return true}catch{return false}finally{liestGerade=false}}
async function panelZeigen(auf){
 if(hudZiehen){hudFertig();if(typeof auf!=='string')return}
 if(fuehren&&typeof auf!=='string')return fuehrTaste();
 if(typeof auf!=='string'&&!panel.isVisible()&&!liestGerade&&spielHwnd&&win.vorne()===spielHwnd&&dienst.brunnenWartet()&&await brunnenTaste())return;
 const doppelt=Date.now()-f3Zeit<700;f3Zeit=Date.now();if(panel._geht)panelAus();let bildNeu=null;let ziel=typeof auf==='string'?auf:zielMerk&&zielMerk.bis>Date.now()?zielMerk.ziel:null;zielMerk=null;
 // Angepinnt: F3 liest nur ab, das Fenster bleibt stehen. Zweimal schnell F3 schliesst es trotzdem
 if(panel.isVisible()&&dienst._s().angepinnt){if(doppelt)return panelWeg();if(liestGerade)return;liestGerade=true;if(spielHwnd&&win.vorne()!==spielHwnd)win.nachVorne(spielHwnd);try{const r=await lesenLaut();if(panel.isVisible()&&!panel._geht)hypeZeig({art:'hinweis',t:r?.fehler?'Nicht erkannt':'Abgelesen',z:r?.fehler||r?.ok||'',bild:r?.fehler?'warnung':'haken',w:1,l:[`Angepinnt: Zweimal schnell ${dienst._s().tastePanel} schließt das Fenster.`]})}catch{}finally{liestGerade=false}return}
 // Hat man im Spiel inzwischen ein anderes Truhenfach angeklickt, wird dieses gelesen. Sonst schliesst die Taste das Fenster
 if(panel.isVisible()){if(typeof auf!=='string'&&!doppelt&&!liestGerade&&!panel._geht&&reiterZuletzt&&spielHwnd&&win.vorne()===spielHwnd){liestGerade=true;try{panel.setOpacity(0);karte.setOpacity(0);await new Promise(f=>setTimeout(f,180));const b=await aufnahme();karte.setOpacity(1);const anders=lesen.truheOffen(b)&&lesen.reiterAnders(reiterZuletzt,lesen.truheReiter(b));if(anders||lesen.truheOffen(b)&&dienst.gemmenRest()){panel.setOpacity(durch?.94:1);const r=await charakterLesen(b,true);if(anders||!r?.gleich)return}}catch{}finally{karte.setOpacity(1);liestGerade=false}}return panelWeg()}
 if(typeof auf!=='string'&&spielHwnd&&win.vorne()===spielHwnd){try{const b=bildNeu=await aufnahme();charakterLesen(b,false)}catch{}if(panel.isVisible())return;ortWo=bildNeu&&lesen.truheOffen(bildNeu)?'truhe':ruheOrt?'stadt':'karte';if(!ziel&&log.pfad)ziel=dienst.merkOrt(ortWo)[ortWo]||{truhe:'berater',stadt:'craft',karte:'heute'}[ortWo];if(typeof auf!=='string'&&dienst.wieder().aktiv)ziel='heute'}
 miniWeg();panel.setBounds(masse());panel.setOpacity(1);grund(bildNeu);panel.webContents.send('zeigen',ziel||null);panel.show();panel.focus();updateSuchen();P.beiBedarf()}
// Schmale Leiste am Rand, breit nur fuer Baum und Tabellen. Gemerkt wird die Kante, an der sie haengt
const SCHMAL=500,WEIT=980; // samt 10 Pixel Rand rundum fuer den weichen Schatten
// Ansicht „Mitte“: volle Hoehe, links bleibt die Truhe frei, rechts das Inventar. Beide Fenster des Spiels sind immer gut 0,6 Bildschirmhoehen breit
const mitteAn=()=>dienst._s().ansicht==='mitte';
function masseMitte(d){const l=Math.round(d.height*.622),r=Math.round(d.height*.606),b=Math.max(440,d.width-l-r);return{x:d.x+Math.min(l,Math.max(0,Math.round((d.width-b)/2+(l-r)/2))),y:d.y,width:Math.round(b),height:d.height}}
function masse(){if(mitteAn()){const b=panel.getBounds(),d=panel.isVisible()?screen.getDisplayMatching(b):spielSchirm();return masseMitte(d.bounds)}const {seite,leiste:l}=dienst._s(),re=seite==='rechts';const da=l&&screen.getAllDisplays().find(({workArea:a})=>l.kante>=a.x-20&&l.kante<=a.x+a.width+20&&l.y>=a.y-10&&l.y<a.y+a.height-100);const d=(da||spielSchirm()).workArea;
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
// Die Show: eine Sorte Meldung fuer alles, vom Hinweis bis zum Rekord. Klicks gehen immer durch, das Fenster ist nur da, solange etwas laeuft
const SHOW=require('./logik/show'),HYP=require('./logik/hype');
// Alles erscheint nur auf dem Bildschirm, auf dem das Spiel laeuft, egal wo die Maus gerade ist
let schirmMerk=null;function spielSchirm(){try{const r=spielHwnd&&win.lebt(spielHwnd)?win.rechteck(spielHwnd):null;if(r)schirmMerk=screen.getDisplayMatching(screen.screenToDipRect(null,r)).id}catch{}return screen.getAllDisplays().find(d=>d.id===schirmMerk)||screen.getPrimaryDisplay()}
lesen.schirm(spielSchirm);
let hype=null,hud=null,ruheOrt=false,zielMerk=null,grossZahl=0,goldZahl=Math.floor(Math.random()*40),lahmGesagt=false;const puffer=[];let pufferT=null;
const std=()=>new Date().getHours(),lautJetzt=()=>SHOW.laut(dienst._s().show,std()),spielVorn=()=>!!spielHwnd&&win.vorne()===spielHwnd;
// Kleine Karten sitzen rechts unter der Minikarte. Haengt das Fenster rechts, kommen sie links
const linksAn=()=>!!panel?.isVisible()&&!mitteAn()&&dienst._s().seite==='rechts';
// Das Show-Fenster ist nur so gross wie noetig: ein kleiner Platz unten links neben der Mitte oder rechts am Rand. Den ganzen Bildschirm nimmt es nur fuer Effekte und grosse Karten
const zoomVon=d=>Math.max(.82,Math.min(1.6,d.height/1440));
let hypeRaum=null;function hypeOrt(raum='voll'){const d=spielSchirm().bounds,z=zoomVon(d),h=d.height;if(hype.isVisible()&&hypeRaum&&hypeRaum!==raum)raum='voll';const b=raum==='unten'?{x:d.x+Math.round(h*.611)-8,y:d.y+h-Math.round(h*.0225+30*z)-Math.round(260*z),width:Math.round(372*z),height:Math.round(260*z)}:raum==='seite'?{x:linksAn()?d.x:d.x+d.width-Math.round(300*z),y:d.y+Math.round(h*.6),width:Math.round(300*z),height:Math.round(190*z)}:{x:d.x,y:d.y,width:d.width,height:h};if(hypeRaum!==raum||!hype.isVisible()){hypeRaum=raum;hype.webContents.send('raum',{raum,z})}hype.setBounds(b);if(!hype.isVisible()){hype.showInactive();hype.moveTop()}}
const artSenden=()=>{const s=dienst._s(),v=SHOW.voll(s.show);hype.webContents.send('hypeArt',{ruhig:s.bewegung===false,sanft:!v.blitze,sparen:v.sparen})};
// In einer Karte oder einem Gebiet, das Spiel vorne und kein Fenster offen. Das weiss das Overlay aus der Protokolldatei
const spaeter=[],unterwegs=()=>spielVorn()&&!ruheOrt&&!panel.isVisible();
const nachholen=()=>{if(!spaeter.length||!ruheOrt)return;puffer.push(...spaeter.splice(0));clearTimeout(pufferT);pufferT=setTimeout(ausgeben,TEST?60:450)};
function hypeZeig(e,probe){const s=dienst._s();if(!hype||s.hype==='aus'&&!probe)return false;const h=dienst.hype(e,probe);if(!h)return false;if(!probe&&!spielVorn()&&!panel.isVisible())return false;h.c=SHOW.fuer(s.show,h.id);if(!h.c.an&&!probe)return false;if(probe){sende(h,true);return true}
 if(unterwegs()){if(SHOW.WARTET.has(h.id)){spaeter.push(h);if(spaeter.length>5)spaeter.shift();return true}h.c=SHOW.inKarte(h.c);h.zeile=true}
 // Was fast gleichzeitig kommt, wird eine Karte
 puffer.push(h);clearTimeout(pufferT);pufferT=setTimeout(ausgeben,TEST?60:450);return true}
function ausgeben(){const l=puffer.splice(0).sort((a,b)=>SHOW.rang(b)-SHOW.rang(a)),h=l.shift();if(!h)return;h.dazu=[...(h.dazu||[]),...l.flatMap(x=>x.id==='hinweis'&&h.id!=='hinweis'&&(x.liste?.length)?x.liste.map(t=>({titel:'',unter:t,bild:x.bild})):[{titel:x.titel,unter:x.gross?'':x.unter,gross:x.gross,bild:x.bild}])].slice(0,4);
 sende(h)}
const FEST=new Set(['jackpot','stufe','erfolg','besser','craft','serie','kills','tag','tier','explosion','erstes','fund','ende']);
async function sende(h,probe){const s=dienst._s(),v=SHOW.voll(s.show),gross=SHOW.GROSS.has(h.c.g),text=[h.titel,h.unter,h.tipp,...(h.liste||[]),...(h.dazu||[]).map(d=>d.titel+d.unter)].join(' ').length;
 if(!probe){if(gross)grossZahl++;if(FEST.has(h.id))dienst.hoehepunkt({...h,foto:undefined,bild2:undefined,c:undefined});}
 const st=dienst.sitzung(),stufe=v.steigern&&gross&&!probe&&!h.zeile?Math.min(3,Math.floor((st?.laufMs||0)/36e5)+Math.floor(grossZahl/5)):0;
 const eig=v.ev?.[h.id]?.spr?.length;h.spruch=h.id==='hinweis'?null:dienst.spruch(h.id);h.eigen=!!eig;
 h.thema=v.thema;h.links=linksAn();h.wo=v.ort==='rechts'?'seite':'unten';h.ms=SHOW.dauer(h.c.g,text);if(h.bild==='warnung'){h.ms=8000;h.farbeEl='rot'}h.laut=lautJetzt();h.ton=SHOW.klingt(v,h.c);h.goldig=v.gold&&!h.zeile&&h.id!=='hinweis'&&!probe&&++goldZahl%50===0;h.brennt=!!v.rahmen&&!h.zeile&&dienst.zustand().char.serie>=10;h.schritt=h.id==='serie'?HYP.SERIE.indexOf(parseInt(h.gross,10)):undefined;h.extra=[[],['rand'],['rand','funken'],['rand','funken','welle']][stufe];if(h.bild2)h.foto=h.bild2;if(s.spar){h.c={...h.c,e:[]};h.extra=[];h.brennt=false}
 const klein=!h.c.e.length&&!h.extra.length&&!h.goldig&&!['banner','voll'].includes(h.c.g);artSenden();hypeOrt(klein?h.c.g==='klein'&&h.wo==='seite'?'seite':'unten':'voll');hype.webContents.send('zeig',h)}
const bildOrdner=()=>{const o=path.join(app.getPath('pictures'),'PoE2-Overlay');fs.mkdirSync(o,{recursive:true});return o};
function hypeProbe(id){const k=id&&HYP.BEISPIEL[id]?id:SHOW.IDS[probeNr++%SHOW.IDS.length];const e=HYP.BEISPIEL[k];return hypeZeig(e,k)}let probeNr=1;
const klangOrdner=()=>{const o=path.join(app.getPath('music'),'PoE2-Overlay');fs.mkdirSync(o,{recursive:true});return o};
const klang=(n,v=1,schritt)=>{const l=lautJetzt()*v;if(hype&&l>0)hype.webContents.send('klang',{n,laut:l,schritt})};
// ---- Kartenleiste im Spiel. Nur in Karten, nie in Stadt oder Versteck
const HUD={b:470,h:34,cb:380};// Selbst verschoben: gemerkt als Anteil am Bildschirm, damit es auf jeder Aufloesung passt
const hudPlatz=d=>{const z=zoomVon(d),hh=Math.round(HUD.h*z),b=Math.round(HUD.b*z),p=dienst._s().hudPos;if(p&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1)return{x:d.x+Math.round(p.x*(d.width-b)),y:d.y+Math.round(p.y*(d.height-hh)),width:b,height:hh};return{x:d.x+Math.round(d.height*.611)-4,y:d.y+d.height-Math.round(d.height*.0225)-hh,width:Math.round(HUD.b*z),height:hh}};
// Verschieben: Solange das laeuft, nimmt die Zeile die Maus an. Sonst gehen Klicks immer ins Spiel
let hudZiehen=null;function hudVerschieben(){if(!hud)return false;if(panel.isVisible())panelWeg();clearTimeout(hudZiehen);hudZiehen=setTimeout(hudFertig,12e4);greifen(false);setTimeout(hudSenden,260);return true}
function hudFertig(){if(!hudZiehen)return;clearTimeout(hudZiehen);hudZiehen=null;hud._zug=null;hud.setIgnoreMouseEvents(true,{forward:true});hud.hide();hudSenden()}
// Gezogen wird hier und nicht im Fenster: Ueber dem Spiel kommen dort nicht alle Mausbewegungen an, dann blieb die Zeile stehen.
// Die Knoepfe rechts bleiben Knoepfe
let griff=null;function greifen(fest){clearInterval(griff);let war=win.links(),zug=null;const ende=()=>{clearInterval(griff);griff=null;hud._zug=hud._zugP=null};
 if(fest){const c=screen.getCursorScreenPoint(),b=hud.getBounds();zug=hud._zugP={x:c.x-b.x,y:c.y-b.y}}
 griff=setInterval(()=>{if(!hud||!fest&&!hudZiehen||fest&&!hud._planDa)return ende();const unten=win.links(),c=screen.getCursorScreenPoint(),b=hud.getBounds(),d=spielSchirm().bounds;
  if(!fest&&unten&&!war){const z=zoomVon(d),knopf=Math.round((dienst._s().hudPos?210:80)*z);if(c.x>=b.x&&c.x<b.x+b.width-knopf&&c.y>=b.y&&c.y<b.y+b.height)zug=hud._zug={x:c.x-b.x,y:c.y-b.y}}war=unten;
  if(!zug)return fest?ende():undefined;/* Mit der eingestellten Hoehe rechnen: Windows macht das Fenster etwas hoeher, sonst springt die Zeile beim Loslassen */const tief=fest?Math.round(d.height*.7):d.height-Math.round(HUD.h*zoomVon(d)),x=Math.max(d.x,Math.min(d.x+d.width-b.width,c.x-zug.x)),y=Math.max(d.y,Math.min(d.y+tief,c.y-zug.y));if(x!==b.x||y!==b.y)hud.setBounds({x,y,width:b.width,height:b.height});
  if(!unten){zug=null;dienst.setze(fest?'planPos':'hudPos',{x:(x-d.x)/Math.max(1,d.width-b.width),y:(y-d.y)/Math.max(1,tief)});if(fest)return ende();hud._zug=null;hudSenden()}},12)}
// Der Craft-Plan steht, wo du ihn hinziehst. Sonst oben in der Mitte zwischen Truhe und Inventar
const planPlatz=d=>{const z=zoomVon(d),b=Math.min(d.width,Math.round(HUD.cb*z)),h=Math.round(d.height*.9),p=dienst._s().planPos;return p&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1?{x:d.x+Math.round(p.x*(d.width-b)),y:d.y+Math.round(p.y*d.height*.7),width:b,height:h}:{x:d.x+Math.round((d.width-b)/2),y:d.y+Math.round(d.height*.07),width:b,height:h}};
function planZug(art){if(art==='los'&&hud?._planDa)greifen(true)}
// Liegt das grosse Fenster an derselben Stelle, geht das Fenster vor und die Leiste bleibt weg
const hudVerdeckt=h=>{if(!panel?.isVisible())return false;const p=panel.getBounds();return p.x<h.x+h.width&&p.x+p.width>h.x&&p.y<h.y+h.height&&p.y+p.height>h.y};
function hudSenden(){if(!hud||TEST&&!hud._test)return;const s=dienst._s(),v=SHOW.voll(s.show),d=spielSchirm().bounds;
 if(hudZiehen){if(!hud._zug)hud.setBounds(hudPlatz(d));hud.setIgnoreMouseEvents(false);hud.webContents.send('hud',{schieben:true,z:zoomVon(d),eigen:!!s.hudPos});if(!hud.isVisible()){hud.showInactive();hud.moveTop()}return}
 // Beim Craften steht statt der Leiste der Craft-Begleiter da, zwischen Truhe und Inventar
 const lt=spielVorn()&&!panel.isVisible()&&(hud._plan=dienst.leiterZeigen(ruheOrt,log.pfad))?dienst.leiterJetzt():null;if(lt?.schritte){hud._planDa=true;hud._zugP||hud.setBounds(planPlatz(d));hud.webContents.send('hud',{leiter:lt,z:zoomVon(d),taste:s.tasteItem,ruhig:s.bewegung===false});if(!hud.isVisible()){hud.showInactive();hud.moveTop()}return}
 const l=v.leiste?dienst.leiste():null;if(l?.reise&&statVoll){const k=stat?.kurz();l.reise.aktMs=k?.akte?.[l.reise.akt]?.ms??null}const an=!!l&&(!ruheOrt||!!l.rast)&&spielVorn()&&!hudVerdeckt(hudPlatz(d));const planWeg=hud._planDa;hud._planDa=false;if(!an){if(hud.isVisible()){if(planWeg&&spielVorn()&&!panel.isVisible()){hud._raus=Date.now()+320;hud.webContents.send('hud',{raus:true});setTimeout(hudSenden,340)}else if(!(hud._raus>Date.now()))hud.hide()}return}
 // Schmale Zeile direkt ueber dem Erfahrungsbalken, links neben der Ritual-Anzeige. Der Platz aendert sich nie
 const z=zoomVon(d);hud.setBounds(hudPlatz(d));
 hud.webContents.send('hud',{...l,z,uhr:v.uhr,ruhig:s.bewegung===false,xp:v.xp?l.xp:null});if(!hud.isVisible()){hud.showInactive();hud.moveTop()}}
// Aus dem Bild, das du gerade mit der Taste gemacht hast: dein Leben, hoechstens alle fuenf Minuten, und das Verhaeltnis im offenen Waehrungsmarkt
let vitalZeit=0;async function vitalLesen(b){if(Date.now()-vitalZeit<3e5)return;try{const v=await lesen.vital(b);if(v){vitalZeit=Date.now();dienst.vitalMerken(v)}}catch{}}
async function marktBlick(b){try{const m=await lesen.markt(b,(x,y)=>!!(dienst.marktId(x)&&dienst.marktId(y)));const r=m&&dienst.marktGelesen(m);if(!r)return null;const ok='Kurs aus dem Währungsmarkt gelesen. Er gilt jetzt überall im Overlay.';panel.webContents.send('gelesen',{neu:[],fehlt:[],nur:ok});return{ok}}catch{return null}}
// Zahlen aus dem Spielprotokoll fuer Erfolge, Bilanz und Vergleich
const stSeite=()=>{const n=dienst.zustand().char.imSpiel;return statVoll&&n&&stat?.seite(n)||null};
function erfolgCheck(){try{for(const x of dienst.erfolgPruefen(stSeite()).slice(0,3))hypeZeig({art:'erfolg',n:x.n,t:x.t,stufe:x.stufe,wort:x.art})}catch{}}
// Meilensteine aus dem Lebenslauf: Vergleich vor und nach einem Ereignis
let tagGemeldet=null;
function meilenstein(vor,e){const n=stat?.kurz(e.zeit);if(!vor||!n)return[];const o=[];if(e.art==='gebiet'){
  // Neuer Akt: Zeit, Tode und Belohnungen des alten, verglichen mit deinem schnellsten frueheren Charakter
  const am=Math.max(0,...Object.keys(vor.akte).map(Number)),ende=e.karte&&!vor.karten&&am>=5;if(am&&(e.akt>am||ende)){const c=dienst.zustand().char,alle=Object.values(n.akte),x=ende?{ms:alle.reduce((a,y)=>a+y.ms,0),tode:alle.reduce((a,y)=>a+y.tode,0)}:n.akte[am],l=dienst.kampagneSeite().liste.filter(y=>ende||y.akt===am),off=l.find(y=>!y.ok),alt=Object.entries(stat.S.wer).filter(([k,d])=>k!==stat.S.zuletzt&&statNamen().includes(k)&&d.abschnitt[ende?'K':am+1]).map(([,d])=>ende?Object.entries(d.abschnitt).filter(([a])=>/^\d$/.test(a)).reduce((a,[,y])=>a+y.ms,0):d.abschnitt[am]?.ms||0).filter(y=>y>6e4);if(x?.ms>6e4)o.push({art:'akt',akt:am,fertig:ende,ms:x.ms,tode:x.tode,stufe:c.stufe,hat:l.filter(y=>y.ok).length,von:l.length,alt:alt.length?Math.min(...alt):null,offen:off?`${off.bonus}, ${off.ort}`:null})}
  if(n.karten>vor.karten)o.push({art:'karten',vor:vor.karten,n:n.karten});if(vor.tier&&n.tier>vor.tier){o.push({art:'tier',tier:n.tier,name:require('./logik/sitzung').ort(e.id).name});if(n.tier===15&&dienst.erstes('t15'))o.push({art:'erstes',text:'Deine erste Karte der Stufe 15'})}
  if(n.sonst>=5&&n.heute>n.sonst&&tagGemeldet!==n.tag){tagGemeldet=n.tag;if(vor.tag!==n.tag||vor.heute<=n.sonst)o.push({art:'tag',n:n.heute,alt:n.sonst,ms:n.heuteMs,tode:n.heuteTode})}}return o}
// Das kleine Symbol darf nie auf dem Bild sein, das gelesen wird: Es koennte ein Truhenfach verdecken
async function aufnahme(){if(hype?.isVisible()||hud?.isVisible()){hype.hide();hud?.hide();await new Promise(f=>setTimeout(f,60))}const an=mini?.isVisible();if(an){miniWeg();await new Promise(f=>setTimeout(f,90))}try{return await lesen.aufnahme()}finally{if(an)miniZeigen();hudSenden()}}
// Die Insel: Das kleine Symbol klappt fuer eine Meldung auf und wird dann wieder klein. Klicks gehen dabei ins Spiel
const INSEL={b:420,h:262};let inselZeit=null,inselAn=null;
// Fest in der freien Mitte des Spielbildschirms, nicht am kleinen Symbol: Dort lag der Hinweis ueber den Truhenfaechern
const inselOrt=()=>require('./logik/inselplatz')(spielSchirm().bounds,INSEL.b);
function meldung(m){if(!m)return;if(fuehren){dienst.meldungMerken(m);return}const art=dienst._s().meldungen||'alle';if(art==='aus'||art==='wichtig'&&(m.w||1)<2)return;dienst.meldungMerken(m);if(m.ziel)zielMerk={ziel:m.ziel,bis:Date.now()+9000};hypeZeig({art:'hinweis',t:m.t,z:m.z,bild:m.art,w:m.w,l:[...(m.l||[]),...(m.ziel?[`${dienst._s().tastePanel}: ${({baum:'zum Baum',berater:'zur Truhe',probleme:'woran es liegt',charakter:'zu deinen Werten',meldungen:'mehr dazu'})[m.ziel]||'öffnen'}`]:[])]})}
function inselWeg(){clearTimeout(inselZeit);if(inselAn){inselAn=null;mini.webContents.send('insel',null)}mini.setIgnoreMouseEvents(false);if(mini.isVisible())mini.hide()}
// Glas, Schriftgroesse und Bewegung gelten fuer alle Fenster
function aussehen(){const s=dienst._s(),x={glas:s.glas??84,schrift:s.schrift||'normal',bewegung:s.bewegung!==false,spar:!!s.spar,ansicht:s.ansicht||'leiste'};for(const w of [panel,karte,mini])w?.webContents.send('aussehen',x);return x}
// Beim Schliessen gleitet das Fenster erst hinaus. Das Spiel hat die Tasten sofort, Klicks gehen schon durch
function panelWeg(){if(panel._geht||!panel.isVisible())return;if(durch)setzeDurch(false);if(spielHwnd)win.nachVorne(spielHwnd);if(dienst._s().bewegung===false){panel._geht=1;return panelAus()}panel.setIgnoreMouseEvents(true);panel.webContents.send('geht');panel._geht=setTimeout(panelAus,200)}
function panelAus(){clearTimeout(panel._geht);panel._geht=null;panel.setIgnoreMouseEvents(false);panel.hide();miniZeigen()}
// Milchglas: Das Bild, das F3 ohnehin aufnimmt, liegt winzig und verwischt hinter dem Fenster. Dafuer wird nie extra aufgenommen, es bleibt auf diesem PC
const ortVon=()=>{const b=panel.getBounds(),d=screen.getDisplayMatching(b);return{x:b.x-d.bounds.x,y:b.y-d.bounds.y,w:d.bounds.width,h:d.bounds.height,id:d.id}};
function grund(b){try{const o=ortVon();if(!b||b.isEmpty()||spielSchirm().id!==o.id)b=null;panel.webContents.send('grund',b?{bild:b.resize({width:240,quality:'good'}).toDataURL(),...o}:null)}catch{panel.webContents.send('grund',null)}}
const lage=()=>panel.isVisible()&&panel.webContents.send('lage',ortVon());
// Karte schliesst sich von selbst, sobald die Maus Item und Karte verlaesst
let folge=null;function verfolge(){clearInterval(folge);let weg=0;folge=setInterval(()=>{if(!karte.isVisible()||karte._fest)return;const p=screen.getCursorScreenPoint(),m=karte._maus,b=karte.getBounds(),r=45;const nah=Math.abs(p.x-m.x)<r&&Math.abs(p.y-m.y)<r||p.x>b.x-r&&p.x<b.x+b.width+20&&p.y>b.y-20&&p.y<b.y+b.height+20;weg=nah?0:weg+1;if(weg>=3)karteWeg()},80)}
function karteWeg(){clearInterval(folge);karte._fest=false;karte._ort=null;if(karte.isVisible())karte.hide();globalShortcut.unregister('Escape')}
// Teure Funde und grosse Verbesserungen feiern, jedes Teil nur einmal
const bejubelt=new Set();function itemJubel(o){try{if(!o||o.angelegt)return;const k=o.name+'|'+(o.ich?.prozent||'')+'|'+(o.preis?.wert||'');if(bejubelt.has(k))return;const w=o.preis&&!o.preis.unsicher?o.preis.wert:0,p=o.ich?.status==='gruen'?o.ich.prozent||0:0;if(o.treffer){dienst.erstes('craft');hypeZeig({art:'craft',text:o.treffer.text,n:o.treffer.n})}if(w>=20){bejubelt.add(k);dienst.fund(o.name,w);if(w>=75&&dienst.erstes('fund'))hypeZeig({art:'erstes',text:'Dein erster Fund ab 75 Erhabenen'});erfolgCheck();hypeZeig({art:'jackpot',div:dienst.zustand().raten?.exalted||300,wert:w,text:String(o.preis.text).replace(/^ca\. /,'').replace(/ pro Stück$/,''),name:o.name})}else if(p>=25){bejubelt.add(k);hypeZeig({art:'besser',p:Math.round(p),name:o.name})}}catch{}}
// Der Klang verraet den Wert, bevor du hinsiehst
function preisKlang(o){if(!o||o.fehler||o.angelegt||!SHOW.voll(dienst._s().show).preis)return;const w=(o.preis&&!o.preis.unsicher&&+o.preis.wert)||0,g=o.kurz?.farbe;klang(w>=300?'jackpot':w>=50?'muenzen':w>=5||g==='gruen'?'gut':w>=1||['gelb','gold','blau'].includes(g)?'wenig':'nichts',.7)}
async function itemPruefen(){
 if(laeuft)return;if(karte.isVisible()){const p=screen.getCursorScreenPoint(),m=karte._maus;const gleich=Math.hypot(p.x-m.x,p.y-m.y)<12;if(gleich&&!karte._mehr){karte._mehr=true;karte.webContents.send('mehr');return}if(gleich||!karte._fest){karteWeg();if(gleich)return}}
 laeuft=true;
 try{
  const nr=win.ablageNr();const maus=screen.getCursorScreenPoint();
  win.kopiere(); // genau eine Tastenkombination je Druck, danach genau einmal die Zwischenablage lesen
  for(let i=0;i<30&&win.ablageNr()===nr;i++)await new Promise(f=>setTimeout(f,20));
  let o;if(win.ablageNr()===nr)o={fehler:'Nichts kopiert. Maus direkt aufs Item halten. Läuft das Spiel als Administrator, starte auch das Overlay als Administrator.'};
  else{await new Promise(f=>setTimeout(f,30));const t=await clipboard.readText();const d=screen.getDisplayNearestPoint(maus).bounds;o=dienst.bewerte(t,{links:(maus.x-d.x)/d.height,rechts:(d.x+d.width-maus.x)/d.height,oben:(maus.y-d.y)/d.height});if(o.gelernt)panel.webContents.send('neu');if(o.angelegt)panel.webContents.send('neu')}
  if(panel.isVisible()&&!o.fehler)panel.webContents.send('craftneu');if(o.leiter||hud?._planDa)hudSenden();if(o.leiter){if((o.leiter.neuGut||[]).length&&!o.treffer)klang('amboss',.45)}karteZeigen(o,maus);itemJubel(o);preisKlang(o);return o;
 }finally{laeuft=false}}
function karteZeigen(o,maus){karte._maus=maus;karte._mehr=!o.kurz||!!o.angelegt||!!o.fehler;karte.webContents.send('item',{...o,_fest:!!karte._fest});globalShortcut.register('Escape',karteWeg)}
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
// Ist das Protokoll geloescht oder gewechselt, bleiben die alten Zahlen als fruehere Liga stehen
const archivDatei=()=>path.join(app.getPath('userData'),'statistik-frueher.json'),archivLesen=()=>{try{return JSON.parse(fs.readFileSync(archivDatei(),'utf8'))}catch{return[]}};
function statArchiv(alt){try{const t=require('./logik/statistik')({eigen:statNamen,start:alt}),l=archivLesen();for(const n of Object.keys(alt.wer||{})){const x=t.seite(n);if(!x||!x.spiel)continue;const e={n,seit:x.seit,bis:alt.wer[n].bis||null,stufe:x.stufen.at(-1)?.s||null,karten:x.karten,tode:x.tode,kills:x.kills,spiel:x.spiel,serieBest:x.serieBest,tier:x.tier},i=l.findIndex(y=>y.n===n&&y.seit===e.seit);if(i>=0)l[i]=e;else l.push(e)}fs.writeFileSync(archivDatei(),JSON.stringify(l.slice(-60)))}catch{}}
async function statStart(neu){if(!log.pfad||stat?.S.pfad===log.pfad&&!neu)return;statVoll=false;let alt=null;try{alt=JSON.parse(fs.readFileSync(statDatei(),'utf8'))}catch{}if(alt&&(alt.pfad!==log.pfad||alt.pos>log.pos||alt.v!==6||alt.eigen!==statKenn())){if(alt.pos>log.pos||alt.pfad!==log.pfad)statArchiv(alt);alt=null}const pfad=log.pfad,ende=log.pos;
 stat=require('./logik/statistik')({eigen:statNamen,start:{...alt,v:6,pfad,eigen:statKenn()}});let pos=alt?.pos||0,rest='';
 try{while(pos<ende&&log.pfad===pfad){const bis=Math.min(ende,pos+4194304),t=rest+logLesen(pos,bis);pos=bis;const i=t.lastIndexOf('\n');rest=t.slice(i+1).slice(-4000);for(const z of t.slice(0,i+1).split(/\r?\n/))if(z.includes('] : ')||z.includes('Generating level')){const e=PK.zeile(z.trimEnd());if(e)stat.ereignis(e)}await new Promise(f=>setTimeout(f,15))}}catch{}
 // Noch kein Name bekannt: Steht genau einer mit deiner Stufe im Protokoll, bist du das. Sonst fragt die Seite
 if(!dienst.zustand().char.imSpiel){const c=dienst.zustand().char,l=stat.namen().filter(x=>x.stufe===c.stufe&&!statNamen().includes(x.n));if(l.length===1){dienst.imSpiel(l[0].n);return statStart(true)}}
 statVoll=true;for(const e of statWarte.splice(0))stat.ereignis(e);if(dienst.stufeRichten(stat.S.wer)&&dienst._s().filterAuto&&dienst.filterBereit())filterSchreiben();statSichern();erfolgCheck();hudSenden()}
// Eine Abfrage je Tastendruck oder Klick: tippt „/kills“ in den Chat. Das ist ein Befehl ans Spiel, niemand sonst sieht ihn
let killZeit=0;async function killsFragen(){const warte=ms=>new Promise(f=>setTimeout(f,ms)),vorn=()=>win.titel(win.vorne())===SPIEL;if(!log.pfad)return{fehler:'Dafür muss ich das Spielprotokoll lesen können. Schalte es in den Einstellungen ein.'};if(Date.now()-killZeit<4000)return{};
 if(!vorn()){if(!spielSuchen())return{fehler:'Path of Exile 2 läuft gerade nicht.'};win.nachVorne(spielHwnd);await warte(400);if(!vorn())return{fehler:'Das Spiel kam nicht nach vorne. Klick einmal hinein und versuch es nochmal.'}}
 killZeit=Date.now();clipboard.writeText('/kills');log.erwartet=Date.now();win.tasten([0x0D]);await warte(120);if(!vorn())return{fehler:'Das Spiel ist nicht mehr vorne.'};win.tasten([0x11,0x56]);await warte(120);win.tasten([0x0D]);
 for(let i=0;i<24;i++){if(!log.erwartet)return{ok:true};logSchauen();await warte(250)}log.erwartet=0;return{fehler:'Das Spiel hat nicht geantwortet. Tipp „/kills“ einmal selbst in den Chat und schau, ob eine Zahl kommt.'}}
function logEreignis(e,still){if(e.art==='kills'){if(still)return;log.erwartet=0;if(!statVoll){statWarte.push(e);return}const r=stat.ereignis(e);statSichern();if(r&&r.neu!==null)hypeZeig({art:'kills',vor:e.n-r.neu,n:e.n});if(!r)meldung({t:`${e.n.toLocaleString('de-DE')} Kills`,z:'Sag mir unter „Statistik“ noch, welcher Charakter du bist.',art:'ziel',w:2});if(r){const z=x=>x.toLocaleString('de-DE');meldung({t:`${z(r.n)} Kills`,z:r.neu===null?'Ab jetzt zähle ich mit.':`${z(r.neu)} seit dem letzten Mal`+(r.karten>0?`, ${z(Math.round(r.neu/r.karten))} je Karte`:''),art:'ziel',w:2,feier:r.neu>0});panel.webContents.send('neu')}return}
 const vorher=!still&&statVoll?stat?.kurz(e.zeit):null;if(!still&&stat){if(statVoll){stat.ereignis(e);statSichern()}else statWarte.push(e)}if(e.art==='gebiet'){ruheOrt=require('./logik/sitzung').ort(e.id).ruhe;if(!still&&ruheOrt)setTimeout(nachholen,TEST?60:1500);}if(!still&&e.art==='stufe'&&statNamen().length&&!statNamen().includes(e.name)&&e.stufe!==dienst.zustand().char.stufe+1&&dienst.zustand().char.gebiet&&!ruheOrt)hypeZeig({art:'gruppe',name:e.name,stufe:e.stufe});const r=dienst.protokollEreignis(e,still);if(!still&&e.art==='gebiet'){const g=dienst.wiederGruss();if(g)setTimeout(()=>hypeZeig(g),2500)}let gezeigt=false;if(!still){const mehr=meilenstein(vorher,e);for(const h of[...(r?.hype||[]),...mehr]){if(h.art==='stufe'&&vorher){const nach=stat?.kurz(e.zeit),a=nach?.bei[e.stufe-1],b=nach?.bei[e.stufe];if(a&&b){h.ms=b[0]-a[0];h.karten=b[1]-a[1]}}if(hypeZeig(h)&&h.art==='karte')gezeigt=true}}if(!still&&statVoll&&stat.S.eigen!==statKenn())statStart(true);if(!still){if(['gebiet','stufe'].includes(e.art)){erfolgCheck();if(e.art==='gebiet'){const c=dienst.zustand().char,v=SHOW.voll(dienst._s().show);if(e.karte&&!ruheOrt){if(c.xp)dienst.xpMerken(c.xp.p,1);if(v.rahmen&&(c.serie||0)>=5&&spielVorn()&&dienst._s().hype!=='aus'&&!dienst._s().spar){hypeOrt();hype.webContents.send('rahmen',{n:c.serie,thema:v.thema})}}}}hudSenden()}if(!r)return;if(r.stufe&&dienst._s().filterAuto&&dienst.filterBereit())filterSchreiben();if(!still){if(r.hinweis){if(gezeigt&&r.ersetzt)dienst.meldungMerken(r.hinweis);else meldung(r.hinweis)}if(r.stufe||r.neu)panel.webContents.send('neu')}}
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
// Laeuft das Spiel nicht und das Fenster ist zu, installiert sich die neueste Version jederzeit von allein. Direkt davor wird nochmal nachgesehen
let ruheSeit=0,ruheLaeuft=false;async function ruheUpdate(){const s=dienst?._s();if(TEST||ruheLaeuft||!up.bereit||!s||s.updateAuto===false||s.updateVersuch===up.bereit)return;if(spielSuchen()||panel.isVisible()||fuehren){ruheSeit=0;return}ruheSeit||=Date.now();if(Date.now()-ruheSeit<45e3)return;ruheLaeuft=true;try{const v=await up.holen();if(!v||spielSuchen()||panel.isVisible())return;dienst.setze('updateVersuch',v);await lesen.ende();app.beendet=true;autoUpdater.quitAndInstall(true,true)}catch{}finally{ruheLaeuft=false}}
function updates(){autoUpdater.logger=null;autoUpdater.autoInstallOnAppQuit=false;updateSuchen();setInterval(()=>updateSuchen(),10*60e3);setInterval(ruheUpdate,15e3)}
// Preise. Der Zugang fuer GitHub liegt verschluesselt auf diesem PC und verlaesst main.js nur in Richtung GitHub.
let prStand={art:'',text:''};const zugangDatei=()=>path.join(app.getPath('userData'),'zugang.bin'),cacheDatei=()=>path.join(app.getPath('userData'),'daten.json');
const zugang=()=>{try{return safeStorage.decryptString(fs.readFileSync(zugangDatei()))}catch{return null}};
function zugangSetzen(t){t=String(t||'').trim();if(!t){fs.rmSync(zugangDatei(),{force:true});return{ok:true}}if(!/^github_pat_\w{20,}$/.test(t))return{fehler:'Das sieht nicht nach einem Zugang aus. Er beginnt mit „github_pat_“.'};if(!safeStorage.isEncryptionAvailable())return{fehler:'Windows kann hier nichts verschlüsselt speichern.'};fs.writeFileSync(zugangDatei(),safeStorage.encryptString(t));return{ok:true}}
const P=require('./preise')({hole:(...a)=>fetch(...a),warte:ms=>new Promise(f=>setTimeout(f,ms)),jetzt:()=>Date.now(),zugang,
 neu:d=>{dienst.daten(d);fs.writeFileSync(cacheDatei(),JSON.stringify(d));if(dienst._s().filterAuto)filterSchreiben();panel.webContents.send('neu');for(const x of dienst.explosionen().slice(0,2))hypeZeig({art:'explosion',ding:x.id,...x});dienst.vermoegenMerken();for(const m of dienst.preisMeldungen())meldung(m)},melde:m=>{prStand=m;panel.webContents.send('preisstand',m)}});
async function preiseStart(){try{const d=JSON.parse(fs.readFileSync(cacheDatei(),'utf8'));if(P.gueltig(d)){dienst.daten(d);P.merke(d);if(dienst._s().filterAuto)filterSchreiben();panel.webContents.send('neu')}}catch{}
 const p=P.aktualisieren(false);if(TEST)await p;setInterval(()=>P.beiBedarf(),30*60e3)}
function stummUm(){const v=SHOW.voll(dienst._s().show);dienst.showSetze({stumm:!v.stumm});hypeZeig({art:'hinweis',t:v.stumm?'Ton ist an':'Ton ist aus',z:`${dienst._s().tasteStumm} schaltet um.`,bild:'haken',w:1})}
function tasten(an,alle){if(an===tastenAn&&!alle)return;tastenAn=an;const s=dienst._s();for(const [t,f] of [[s.tastePanel,panelZeigen],[s.tasteItem,itemPruefen],[s.tasteDurch,durchklicken],...(s.tasteStumm?[[s.tasteStumm,stummUm]]:[]),...(s.tasteKills?[[s.tasteKills,()=>killsFragen().then(r=>r?.fehler&&meldung({t:'Kills nicht gezählt',z:r.fehler,art:'warnung',w:2}))]]:[])])try{if(an){if(!globalShortcut.isRegistered(t))globalShortcut.register(t,f)}else if(alle||!durch||f!==durchklicken)globalShortcut.unregister(t)}catch{}
 if(!an)karteWeg()}
// Das Spiel zaehlt auch, wenn es noch nie vorne war, etwa nach einem Neustart des Overlays
function spielSuchen(){if(!win.lebt(spielHwnd))spielHwnd=win.finde(SPIEL);return spielHwnd}
function waechter(){const h=win.vorne();const istSpiel=h&&win.titel(h)===SPIEL;if(istSpiel){spielHwnd=h;spielGesehen=true}else spielSuchen();const an=!!istSpiel||!!BrowserWindow.getFocusedWindow();if(!an)miniWeg();else if(istSpiel)miniZeigen();tasten(an);{const st=!!istSpiel&&!ruheOrt&&!!dienst._s().angepinnt;if(panel&&panel._still!==st){panel._still=st;panel.webContents.send('spielt',st)}}if(hud?._plan&&!dienst.leiterZeigen(ruheOrt,log.pfad)){hud._plan=false;hudSenden()}if(!!istSpiel!==!!hud?._war){hud._war=!!istSpiel;hudSenden()}}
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
 if(k==='baumMitlesen')return fuehrStart('baum');if(k==='auffrischen')return fuehrStart('auffrischen');
 if(k==='hudVerschieben')return hudVerschieben();if(k==='planZug')return planZug(a[0]);if(k==='planNormal'){dienst.setze('planPos',null);hudSenden();return true}if(k==='hudFertig')return hudFertig();if(k==='hudNormal'){dienst.setze('hudPos',null);hudSenden();return true}
 if(k==='hudMaus'){if(hudZiehen)return;hud?.setIgnoreMouseEvents(!a[0],{forward:true});return}if(k==='hypeWeg'){hype?.hide();return}if(k==='hypeProbe')return hypeProbe(a[0]);
 if(k==='hypeLahm'){if(!lahmGesagt){lahmGesagt=true;dienst._s().sparTipp=true;meldung({t:'Gerade ruckelt es',z:'Ich zeige ab jetzt weniger Effekte. In den Einstellungen gibt es dafür den Sparmodus.',art:'tempo',w:2})}return}
 if(k==='klangProbe')return klang(String(a[0]||'glocke'));if(k==='hoeheZeig'){const h=dienst.zustand().char.hoehe?.[a[0]];if(!h)return false;h.c=SHOW.fuer(dienst._s().show,h.id);sende({...h,zeit:undefined},true);return true}
 if(k==='klangOrdner'){const o=klangOrdner();shell.openPath(o);return o}if(k==='klangListe'){hype?.webContents.send('klang',{leeren:true});try{return fs.readdirSync(klangOrdner()).filter(f=>/\.(mp3|wav|ogg)$/i.test(f)).slice(0,60)}catch{return[]}}if(k==='klangDatei'){const n=path.basename(String(a[0]||''));if(!/\.(mp3|wav|ogg)$/i.test(n))return null;try{const f=path.join(klangOrdner(),n);return fs.statSync(f).size>4e6?null:fs.readFileSync(f)}catch{return null}}
 if(k==='bildSpeichern'){const m=String(a[0]||'').match(/^data:image\/png;base64,([A-Za-z0-9+/=]{100,9000000})$/);if(!m)return{fehler:'Das Bild ist leer.'};const f=path.join(bildOrdner(),`${new Date().toLocaleString('sv-SE').replace(/[: ]/g,'-')} Bilanz.png`);fs.writeFileSync(f,Buffer.from(m[1],'base64'));if(!TEST)shell.showItemInFolder(f);return{ok:true,datei:f}}
 if(k==='bilderOrdner'){shell.openPath(bildOrdner());return true}if(k==='truheMitlesen')return fuehrStart('truhe');if(k==='ligen')return archivLesen();
 if(k==='seiteMerk'){if(ortWo&&panel.isVisible()&&!['start','einst','studio','teil','ding'].includes(a[0]))dienst.merkOrt(ortWo,a[0]);return true}
 if(k==='todesSeite')return dienst.todesSeite(stSeite()?.todL);if(k==='woche')return dienst.woche(stSeite()?.tage);if(['erfolgeSeite','bilanz','meinCode','vergleichSeite'].includes(k))return dienst[k](stSeite());if(k==='erfolgPruefen')return[];
 if(k==='bilanzZeigen'){const b=dienst.bilanz(stSeite());if(b)hypeZeig({art:'ende',titel:b.titel,satz:b.satz,lauf:b.lauf,werte:b.werte});return!!b}
 if(k==='ichBin'){dienst.imSpiel(a[0]);await statStart(true);return true}
 if(k==='statistik'){const c=dienst.zustand().char;return{rekorde:c.rekorde||null,bestzeit:c.bestzeit||null,name:c.imSpiel||c.name,stufe:c.stufe,log:!!log.pfad,fertig:statVoll,namen:stat?.namen()||[],wer:c.imSpiel||null,taste:dienst._s().tasteKills,...(c.imSpiel&&stat?.seite(c.imSpiel))}}
 if(k==='kampagneSeite')return{...dienst.kampagneSeite(),zeiten:statVoll&&dienst.zustand().char.imSpiel&&stat?.S.wer[dienst.zustand().char.imSpiel]?.abschnitt||null};if(k==='heute')return dienst.heute({protokollDa:!!log.pfad});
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
 if(k==='bild'){const n=String(a[0]||'');spielbild??=SB({ordner:path.join(app.getPath('userData'),'spielbilder'),hole:(...x)=>require('electron').net.fetch(...x)});return n.startsWith('n:')?spielbild.name(n.slice(2)):symbole?.bild(n)||spielbild.id(n)}
 if(k==='bildDa')return SB.da(a[0]);
 if(k==='oeffnen'){const u=new URL(a[0]);if(u.protocol==='https:'&&['poe2db.tw','www.poe2wiki.net','www.pathofexile.com','duckduckgo.com','poe2.re','github.com','mobalytics.gg','poe.ninja','www.poe-vault.com','www.youtube.com','metaroad.gg','beta.craftofexile.com','www.craftofexile.com'].includes(u.host)){shell.openExternal(u.href);return true}return{fehler:'Diese Seite öffnet das Overlay nicht.'}}
 if(k==='aktualisieren')return P.aktualisieren(true);
 if(k==='zugang')return zugangSetzen(a[0]);
 if(k==='preisstand')return{...prStand,zugang:fs.existsSync(zugangDatei())};
 if(k==='build'){const b=dienst.buildDatei();const o=path.join(app.getPath('documents'),'My Games','Path of Exile 2','BuildPlanner');fs.mkdirSync(o,{recursive:true});const f=path.join(o,b.name+'.build');fs.writeFileSync(f,b.inhalt);return f}
 if(k==='mitte'){dienst.setze('leiste',null);dienst.setze('ansicht','leiste');aussehen();panel.setBounds(masse());return}
 if(k.startsWith('_')||k==='daten'||k==='filterText'||k==='bewerte'||k==='ablesen'||k==='skillsLesen'||k==='bilderPruefen'||k==='urteile'||k==='protokollEreignis'||k==='protokollRueckblick'||k==='meldungMerken'||k==='preisMeldungen'||k==='regelnNeu'||k==='problemBericht'||k==='startVorgabe'||k==='leiterSeh'||k==='atlasGelesen'||k==='brunnenLies'||k==='gemStand'||k==='hoehepunkt'||k==='fund'||k==='todMerken'||typeof dienst[k]!=='function'||!Object.hasOwn(dienst,k))throw new Error('unbekannt: '+k);
 let vor=null;if(k==='setze'&&/^taste/.test(a[0])){vor=true;tasten(false,true)}
 const r=await dienst[k](...a);if(vor)waechter();if(k==='setze'&&['glas','schrift','bewegung','spar'].includes(a[0]))aussehen();if(['setze','showSetze','showEv','leiterStart','leiterStop','leiterFest','leiterWahl','leiterKorr','zielSetze'].includes(k))hudSenden();
 if(k==='setze'&&a[0]==='protokoll')logStart();if(k==='setze'&&a[0]==='mini'&&!a[1]?.an)miniWeg();
 if(k==='setze'&&a[0]==='sprache'){trayText();for(const w of [panel,karte,mini,hype,hud])w.webContents.reload()}if(k==='anlegen'||k==='zurueck')panel.webContents.send('neu');return r});
app.on('second-instance',()=>panel&&(durch||!panel.isVisible())&&trayKlick());
app.on('window-all-closed',()=>{});
app.whenReady().then(async()=>{
 dienst=require('./dienst')(path.join(app.getPath('userData'),'speicher.json'));dienst.ruhigSchreiben();dienst.bossNeu();
 try{dienst.regelnNeu(JSON.parse(fs.readFileSync(regelDatei(),'utf8')))}catch{}
 if(!TEST)startVorgabe();
 panel=new BrowserWindow({...opt,transparent:true,backgroundColor:'#00000000',resizable:false,hasShadow:false,width:SCHMAL,height:800,minWidth:440,minHeight:420,title:'PoE2-Overlay'});mini=new BrowserWindow({...opt,width:MINI,height:MINI,resizable:false,transparent:true,backgroundColor:'#00000000',focusable:false,hasShadow:false,title:'PoE2-Overlay Symbol'});sicher(mini);await seite(mini,'mini.html');hype=new BrowserWindow({...opt,width:1200,height:600,resizable:false,transparent:true,backgroundColor:'#00000000',focusable:false,hasShadow:false,title:'PoE2-Overlay Show',webPreferences:{...opt.webPreferences,autoplayPolicy:'no-user-gesture-required',backgroundThrottling:false}});sicher(hype);hype.setIgnoreMouseEvents(true);await seite(hype,'hype.html');hud=new BrowserWindow({...opt,width:HUD.b,height:HUD.h,resizable:false,transparent:true,backgroundColor:'#00000000',focusable:false,hasShadow:false,title:'PoE2-Overlay Kartenleiste',webPreferences:{...opt.webPreferences,backgroundThrottling:false}});sicher(hud);hud.setIgnoreMouseEvents(true,{forward:true});await seite(hud,'hud.html');karte=new BrowserWindow({...opt,transparent:true,backgroundColor:'#00000000',hasShadow:false,width:400,height:300,resizable:false,title:'PoE2-Overlay Karte'});
 sicher(panel);sicher(karte);await seite(panel,'panel.html');await seite(karte,'karte.html');
 panel.on('moved',masseMerken);for(const e of ['show','hide','moved','resized'])panel.on(e,hudSenden);panel.on('move',lage);panel.on('resize',lage);mini.on('close',e=>{if(!app.beendet)e.preventDefault()});
 karte.on('will-move',()=>{if(karte._fest)return;karte._fest=true;karte.webContents.send('festgesteckt')});karte.on('moved',()=>{if(karte._fest){const b=karte.getBounds();karte._ort={x:b.x,y:b.y}}});
 panel.on('close',e=>{if(!app.beendet){e.preventDefault();panelWeg()}});karte.on('close',e=>{if(!app.beendet){e.preventDefault();karteWeg()}});
 app.on('before-quit',e=>{if(app.beendet)return;app.beendet=true;e.preventDefault();const su=dienst._s(),will=!TEST&&up.bereit&&su.updateAuto!==false;win.waechter(will?60000:8000);if(will)for(const w of [panel,karte,mini,hype,hud])try{w.hide()}catch{}Promise.race([will?up.holen().catch(()=>null):null,new Promise(f=>setTimeout(f,will?50000:0))]).then(()=>lesen.ende()).finally(()=>{const v=up.bereit,s=dienst._s();if(!TEST&&v&&s.updateAuto!==false&&s.updateVersuch!==v){dienst.setze('updateVersuch',v);autoUpdater.quitAndInstall(true,false)}else app.quit()})});
 tray=new Tray(nativeImage.createFromPath(path.join(__dirname,'fenster','symbol.png')));trayText();tray.on('click',trayKlick);
 setInterval(waechter,300);logStart();setInterval(logSchauen,2000);setInterval(()=>{if(!log.pfad)logStart()},60e3);lesen.start().catch(()=>{});await preiseStart();
 // Das Spiel hat immer Vorrang: Alle eigenen Prozesse laufen mit niedrigerer Prioritaet
 const leiser=()=>{for(const m of app.getAppMetrics())try{require('os').setPriority(m.pid,10)}catch{}};leiser();setInterval(leiser,6e4);
 if(TEST)require('./selbsttest')({app,panel,karte,mini,protokoll:{ereignis:logEreignis},problem,win,dienst,screen,clipboard,SPIEL,fuehren:{start:fuehrStart,an:()=>!!fuehren},bilder:lesen.bilder,show:{hype,hud,verschieben:hudVerschieben,fertig:hudFertig,platz:()=>hudPlatz(spielSchirm().bounds),probe:hypeProbe,senden:hudSenden,an:x=>{hud._test=x;ruheOrt=false}},kills:{frage:killsFragen,vergiss:()=>{spielHwnd=0},log:f=>{log.pfad=f;log.pos=0;log.rest='';return statStart(true)}}});else{updates();symboleStart();panelZeigen();regelnHolen();setInterval(regelnHolen,3*3600e3);if(process.argv.includes('--endetest'))setTimeout(()=>app.quit(),4000)}
});
app.on('will-quit',()=>{globalShortcut.unregisterAll();dienst?.sofort()});
app.on('quit',()=>{try{tray?.destroy()}catch{}dienst?.sofort();win.schluss(0)});
