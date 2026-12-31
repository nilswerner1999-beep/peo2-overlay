// Als Letztes geladen, wenn alle Seiten da sind
const alteTab=tab;tab=window.tab=async t=>{H.onclick=null;await alteTab(t);if(akt===t)gruppiere(H)};
lade().then(()=>tab(Z.neu?'start':'heute'));
