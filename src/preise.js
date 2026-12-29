// Holt die Preisdatei von GitHub und startet auf Wunsch den Preis-Lauf. poe.ninja selbst wird vom PC aus nie angefragt.
const API='https://api.github.com/repos/nilswerner1999-beep/peo2-overlay/',ROH='https://raw.githubusercontent.com/nilswerner1999-beep/peo2-overlay/daten/daten.json';
const gueltig=d=>!!(d&&Array.isArray(d.kurse)&&d.kurse.length&&d.raten&&Number.isFinite(Date.parse(d.stand)));
const ALT=60*60e3,PAUSE=20*60e3;
// o: {hole:fetch, warte:ms=>Promise, jetzt:()=>ms, zugang:()=>Text oder null, neu:daten=>{}, melde:{art,text}=>{}}
module.exports=function(o){let stand=0,letzterStart=-Infinity,laeuft=null,letzterAbruf=-Infinity;
 const uhr=ms=>new Date(ms).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
 async function lies(){letzterAbruf=o.jetzt();let f;
  // Zuerst die Schnittstelle (frisch), sonst die normale Adresse (bis zu 5 Minuten alt)
  for(const [u,h] of [[API+'contents/daten.json?ref=daten',{Accept:'application/vnd.github.raw+json'}],[ROH,{}]])try{const r=await o.hole(u,{headers:h,cache:'no-store',signal:AbortSignal.timeout(20000)});if(!r.ok)throw new Error('Antwort '+r.status);const d=await r.json();if(!gueltig(d))throw new Error('Preisdatei unvollständig');
   const s=Date.parse(d.stand);if(s<=stand)return false;stand=s;o.neu(d);return true}catch(e){f=e}
  throw f}
 async function start(){const t=o.zugang();if(!t)return'ohne';const r=await o.hole(API+'actions/workflows/daten.yml/dispatches',{method:'POST',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+t},body:JSON.stringify({ref:'main'}),signal:AbortSignal.timeout(20000)});
  if(r.ok){letzterStart=o.jetzt();return'ok'}throw new Error(r.status===401?'Der GitHub-Zugang ist ungültig oder abgelaufen.':r.status===403||r.status===404?'Dem GitHub-Zugang fehlt das Recht „Actions: Read and write“ für peo2-overlay.':'GitHub antwortet mit '+r.status+'.')}
 // klick: vom Knopf. Sonst startet der Lauf nur, wenn die Preise aelter als eine Stunde sind.
 function aktualisieren(klick){if(laeuft)return laeuft;return laeuft=(async()=>{try{o.melde({art:'laeuft',text:'Schaue nach neuen Preisen …'});const neu=await lies();const alter=o.jetzt()-stand;
   if(neu&&alter<10*60e3)return o.melde({art:'gut',text:`Neue Preise von ${uhr(stand)} Uhr.`});
   if(alter<(klick?10*60e3:ALT)||o.jetzt()-letzterStart<PAUSE&&!klick)return o.melde({art:'gut',text:`Preise von ${uhr(stand)} Uhr.`});
   if(o.jetzt()-letzterStart<3*60e3)return o.melde({art:'gut',text:'Der Preis-Lauf wurde gerade erst gestartet.'});
   if(await start()==='ohne')return o.melde({art:'ohne',text:`Auf GitHub liegt nichts Neueres als ${uhr(stand)} Uhr.`});
   o.melde({art:'laeuft',text:'GitHub holt neue Preise, das dauert etwa eine Minute …'});
   for(let i=0;i<12;i++){await o.warte(15000);try{if(await lies())return o.melde({art:'gut',text:`Neue Preise von ${uhr(stand)} Uhr.`})}catch{}}
   o.melde({art:'fehler',text:'GitHub hat nach drei Minuten noch nichts geliefert. Versuch es später nochmal.'})
  }catch(e){o.melde({art:'fehler',text:e.name==='TypeError'||e.name==='TimeoutError'?'GitHub ist gerade nicht erreichbar.':e.message})}})().finally(()=>{laeuft=null})}
 return{aktualisieren,beiBedarf:()=>o.jetzt()-letzterAbruf>5*60e3?aktualisieren(false):Promise.resolve(),merke:d=>{if(gueltig(d))stand=Math.max(stand,Date.parse(d.stand))},gueltig}};
