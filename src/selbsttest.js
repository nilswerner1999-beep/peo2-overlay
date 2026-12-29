// Laeuft auf dem Windows-Rechner von GitHub: ein Testfenster spielt das Spiel nach.
const {BrowserWindow,ipcMain}=require('electron');const fs=require('fs'),path=require('path');
module.exports=async({app,panel,karte,win,dienst,screen,clipboard,SPIEL})=>{
 const aus=path.resolve('selbsttest');fs.mkdirSync(aus,{recursive:true});const log=[];const ok=(n,b,x='')=>{log.push(`${b?'OK    ':'FEHLER'} ${n} ${x}`);console.log(log.at(-1))};const w=ms=>new Promise(f=>setTimeout(f,ms));
 const bild=async(f,n)=>fs.writeFileSync(path.join(aus,n+'.png'),(await f.webContents.capturePage()).toPNG());
 try{
  const proben=JSON.parse(fs.readFileSync(path.join(__dirname,'daten','proben.json'),'utf8'));
  const g=new BrowserWindow({width:900,height:600,title:SPIEL,webPreferences:{nodeIntegration:true,contextIsolation:false}});g.on('page-title-updated',e=>e.preventDefault());
  ipcMain.on('test-kopie',()=>clipboard.writeText(proben[0]));await g.loadURL('data:text/html,<body style="background:black">');
  await g.webContents.executeJavaScript(`const {ipcRenderer}=require('electron');window.n=0;window.taste=[];addEventListener('keydown',e=>{taste.push(e.code);if(e.code==='KeyC'&&e.ctrlKey&&e.altKey){n++;ipcRenderer.send('test-kopie')}});0`);
  g.show();g.focus();win.nachVorne(g.getNativeWindowHandle().readInt32LE());await w(1500);
  ok('Spielfenster erkannt',win.titel(win.vorne())===SPIEL,JSON.stringify(win.titel(win.vorne())));
  ok('Preise geladen',dienst.kurse().length>50,dienst.kurse().length+' Kurse, Stand '+dienst.zustand().stand);
  await clipboard.writeText('vorher');win.tasten([0x73]);await w(2500);
  ok('F4 öffnet Karte',karte.isVisible());ok('Genau eine Kopier-Eingabe',await g.webContents.executeJavaScript('n')===1,JSON.stringify(await g.webContents.executeJavaScript('taste')));
  const ab=await clipboard.readText();ok('Zwischenablage wiederhergestellt',ab==='vorher',ab.slice(0,30));
  const t=await karte.webContents.executeJavaScript('document.body.innerText');ok('Karte zeigt Item',/Animus|Test/.test(t));fs.writeFileSync(path.join(aus,'karte.txt'),t);await bild(karte,'karte');
  ok('Spiel behält Fokus',win.titel(win.vorne())===SPIEL);
  win.tasten([0x73]);await w(700);ok('F4 schließt Karte',!karte.isVisible());
  const cp=screen.getCursorScreenPoint();win.tasten([0x73]);await w(1800);ok('Karte wieder offen',karte.isVisible());win.maus(5,700);await w(900);ok('Karte schließt beim Wegbewegen der Maus',!karte.isVisible());win.maus(cp.x,cp.y);
  {const {autoUpdater:au2}=require('electron-updater');au2.logger=null;au2.autoDownload=false;let v='';try{v=(await au2.checkForUpdates())?.updateInfo?.version||''}catch(e){v='Fehler '+e.message.split('\n')[0]}ok('Update-Suche antwortet',/^\d+\.\d+\.\d+$/.test(v),v)}{const {safeStorage:ss}=require('electron');ok('Zugang lässt sich verschlüsselt speichern',ss.isEncryptionAvailable()&&ss.decryptString(ss.encryptString('probe'))==='probe')}ok('Update-Angaben vorhanden',fs.existsSync(path.join(process.resourcesPath,'app-update.yml')));ok('Aufwerten-Liste',dienst.aufwerten().length>=8);
  ok('Filter erzeugt',dienst.filterText().length>5000,dienst.filterText().length+' Zeichen');fs.writeFileSync(path.join(aus,'PoE2-Overlay.filter'),dienst.filterText());
  win.tasten([0x72]);await w(1500);ok('F3 öffnet Panel',panel.isVisible());const b=panel.getBounds(),d=screen.getPrimaryDisplay().workArea;ok('Panel oben mittig',Math.abs(b.x+b.width/2-(d.x+d.width/2))<3&&b.y===d.y,JSON.stringify(b));
  const L=require('./lesen');const tb=require('electron').nativeImage.createFromPath(path.join(__dirname,'daten','testbild.png'));const cw=await L.ausBild(tb,1440);ok('Charakterfenster lesen',JSON.stringify(cw)===JSON.stringify({stufe:53,staerke:155,geschick:85,intelligenz:37,feuer:123,kaelte:91,blitz:63,chaos:0}),JSON.stringify(cw));
  const au=await L.aufnahme();ok('Bildschirmaufnahme',au.getSize().width>600,JSON.stringify(au.getSize()));ok('Ohne Charakterfenster keine Werte',await L.ausBild(au)===null);
  {const NI=require('electron').nativeImage,lb=NI.createFromPath(path.join(__dirname,'daten','leiste.png')),W=2560,Hh=1440,voll=Buffer.alloc(W*Hh*4,20),lp=lb.toBitmap(),gz=lb.getSize();for(let y=0;y<gz.height;y++)lp.copy(voll,((Hh-gz.height+y)*W+W-gz.width)*4,y*gz.width*4,(y+1)*gz.width*4);const ids=L.leiste(NI.createFromBitmap(voll,{width:W,height:Hh}));ok('Fertigkeitenleiste lesen',!!ids&&ids.filter(Boolean).length===7,JSON.stringify(ids));ok('Ohne Leiste keine Fertigkeiten',L.leiste(au)===null);if(ids)dienst.skillsLesen(ids)}
  {const NI=require('electron').nativeImage,ib=NI.createFromPath(path.join(__dirname,'daten','testinventar.jpg')),W=2551,Hh=1432,voll=Buffer.alloc(W*Hh*4,25),q=ib.toBitmap(),z=ib.getSize();for(let y=0;y<z.height;y++)q.copy(voll,((130+y)*W+1690)*4,y*z.width*4,(y+1)*z.width*4);const PF=dienst.platzfelder(),b1=L.plaetze(NI.createFromBitmap(voll,{width:W,height:Hh}),PF);const zwei=Buffer.from(voll);for(let y=460;y<605;y++)for(let x=1872;x<2018;x++){const k=(y*W+x)*4;zwei[k]=(x*7+y)%200;zwei[k+1]=(y*5)%180;zwei[k+2]=(x*3)%220}const b2=L.plaetze(NI.createFromBitmap(zwei,{width:W,height:Hh}),PF);const PL=require('./logik/plaetze');let s=PL.pruefe({},b1||{}).stand,r1=PL.pruefe(s,b1||{}),r2=PL.pruefe(r1.stand,b2||{}),r3=PL.pruefe(r2.stand,b2||{});ok('Inventar erkannt, geändertes Teil gemeldet',!!b1&&Object.keys(b1).length===10&&!r1.neu.length&&!r2.neu.length&&r3.neu.join()==='handschuhe',JSON.stringify([b1&&Object.keys(b1).length,r1.neu,r2.neu,r3.neu]));ok('Ohne Inventar keine Plätze',L.plaetze(au,PF)===null)}
  for(const r of ['kurse','truhe','craft','verwerten','filter','verlauf','auf','charakter','baum','einst']){await panel.webContents.executeJavaScript(`tab('${r}')`);await w(900);await bild(panel,'panel-'+r)}
  win.tasten([0x72]);await w(900);ok('F3 schließt Panel',!panel.isVisible());ok('Fokus zurück im Spiel',win.titel(win.vorne())===SPIEL,win.titel(win.vorne()));
 }catch(e){ok('Ablauf',false,e.stack)}
 fs.writeFileSync(path.join(aus,'ergebnis.txt'),log.join('\n'));app.beendet=true;await require('./lesen').ende();await w(500);app.exit(log.some(l=>l.startsWith('FEHLER'))?1:0)};
