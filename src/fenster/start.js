// Als Letztes geladen, wenn alle Seiten da sind
const alteTab=tab;tab=window.tab=async(t,o)=>{H.onclick=null;const w=abBis-performance.now();if(w>0)await new Promise(f=>setTimeout(f,w));await alteTab(t,o)};
for(const k of Object.keys(SEITEN)){const f=SEITEN[k];SEITEN[k]=async()=>{await f();if(akt===k)gruppiere(H)}}
lade().then(()=>{document.body.classList.toggle('anrechts',Z.s.seite==='rechts');tab(Z.neu?'start':'heute')});
