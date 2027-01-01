// Updates: holt immer die neueste Version, auch wenn schon eine aeltere fertig heruntergeladen ist.
// au = autoUpdater, melde(art,text) fuer die Anzeige, fertig(version|null) fuer den Knopf
module.exports=(au,{melde,fertig,uhr=Date.now,geduld=20e3})=>{let bereit=null,laeuft=null,zuletzt=0,stand={art:'',text:''},phase='';
 const sage=(art,text)=>{stand={art,text};melde(stand)},kurz=e=>String(e?.message||e).split('\n')[0].slice(0,140),istBereit=()=>sage('bereit',`Version ${bereit} ist bereit.`);
 au.on('download-progress',p=>{if(phase==='laedt')sage('laedt',`Update wird geladen: ${Math.round(p.percent)} %`)});au.on('error',()=>{});
 function suchen(klick){if(laeuft)return laeuft;if(!klick&&uhr()-zuletzt<10*60e3)return Promise.resolve(stand);zuletzt=uhr();phase='sucht';sage('sucht','Suche nach Updates …');
  return laeuft=(async()=>{try{const r=await au.checkForUpdates();if(!r?.isUpdateAvailable){sage('aktuell','Du hast die neueste Version.');return stand}
    const v=r.updateInfo.version;
    // Der neue Download ersetzt den alten auf der Platte, der alte darf dann nicht mehr installiert werden
    if(v!==bereit){bereit=null;fertig(null)}phase='laedt';if(!bereit)sage('laedt',`Version ${v} wird geladen …`);await r.downloadPromise;bereit=v;istBereit();fertig(v)}
   catch(e){if(bereit)istBereit();else sage('fehler',(phase==='laedt'?'Update fehlgeschlagen: ':'Update-Suche fehlgeschlagen: ')+kurz(e))}
   finally{phase='';laeuft=null}return stand})()}
 // Vor dem Installieren immer frisch nachsehen, und zwar so lange, bis nichts Neueres mehr kommt. So springt das Overlay direkt auf die letzte
 // Version, statt jede dazwischen einzeln zu installieren. Antwortet das Netz nicht, wird genommen, was schon da ist
 async function holen(){const warte=async s=>{let t;await Promise.race([s,new Promise(r=>{t=setTimeout(r,geduld)})]);clearTimeout(t);if(phase==='laedt')await s};
  if(laeuft)await warte(laeuft);for(let i=0;i<4;i++){const vor=bereit;await warte(suchen(true));if(!bereit||bereit===vor)break}return bereit}
 return{suchen,holen,get bereit(){return bereit},get stand(){return stand}}};
