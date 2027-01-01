// Als Letztes geladen, wenn alle Seiten da sind
const alteTab=tab;tab=window.tab=async(t,o)=>{H.onclick=null;if(t!==akt)popWeg();const w=abBis-performance.now();if(w>0)await new Promise(f=>setTimeout(f,w));await alteTab(t,o)};
for(const k of Object.keys(SEITEN)){const f=SEITEN[k];SEITEN[k]=async()=>{await f();if(akt!==k)return;gruppiere(H);const d=H.querySelector('.dran:not(.mb)'),q=document.querySelector(`#dock [data-t="${oberster(k)}"] .ik`);if(d&&q&&oberster(k)!=='heute'&&k!=='studio'){const w=document.createElement('span');w.className='wz';w.append(q.cloneNode(true));d.prepend(w)}nachSeite()}}
lade().then(()=>{document.body.classList.toggle('anrechts',Z.s.seite==='rechts');let w=null;try{w=sessionStorage.getItem('seite');sessionStorage.removeItem('seite')}catch{}tab(Z.neu?'start':w||'heute').then(async()=>{if(!Z.neu&&await R('tour')!=='4')tour()})});

