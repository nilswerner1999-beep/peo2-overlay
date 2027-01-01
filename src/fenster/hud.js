// Die Kartenleiste im Spiel: Name, Zeit, Vorsprung auf den eigenen Schnitt, Serie, Erfahrung und im Bosskampf die Uhr. Zaehlt selbst weiter, das Programm schickt nur Aenderungen
const $=s=>document.querySelector(s),esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));let o=null;
const mm=ms=>{const s=Math.max(0,Math.floor(ms/1000));return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`},sek=ms=>(ms/1000).toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1})+' s';
function tick(){if(!o?.karte)return;const k=o.karte,t=k.zeit+(k.seit?Date.now()-k.seit:0);$('#z').textContent=mm(t);const v=$('#v'),d=o.schnitt?t-o.schnitt:null;
 // Solange du schneller bist als dein Schnitt, steht da, wie viel Zeit noch bleibt
 v.textContent=d===null?'':d<0?`noch ${mm(-d)} bis zum Schnitt`:`+${mm(d)} über deinem Schnitt`;v.className=d===null?'':d<0?'gut':'schlecht';
 if(o.boss){const b=o.boss,e=$('#bz');if(e)e.textContent=b.seit?sek((b.ende||Date.now())-b.seit):'bereit'}}
function mal(){const h=$('#h'),L=$('#l');if(o?.leiter){h.classList.add('zu');L.hidden=false;L.innerHTML=leiterHtml(o.leiter,false,o.taste);return}L.hidden=true;if(!o||!o.karte){h.classList.add('zu');return}h.classList.remove('zu');document.body.classList.toggle('re',!!o.rechts);$('#n').textContent=o.karte.name;const s=$('#s'),n=o.serie||0;s.hidden=!o.zeigSerie||n<1;s.className='l '+(n>=10&&n>=(o.serieMax||0)-2?'rot':'');
 s.innerHTML=`${ikon('schild')}<span><b>${n}</b> ${n===1?'Karte':'Karten'} ohne Tod${o.serieMax>n?`, Rekord ${o.serieMax}`:n>1?', dein Rekord':''}</span>`;
 const x=$('#x');x.hidden=!o.xp;if(o.xp)x.innerHTML=`<span>${o.xp.karten?`Noch etwa <b>${o.xp.karten}</b> ${o.xp.karten===1?'Karte':'Karten'} bis Stufe ${o.xp.stufe}`:`<b>${Math.floor(o.xp.p*100)} %</b> bis Stufe ${o.xp.stufe}`}</span><i><u style="--p:${o.xp.p*100}%"></u></i>`;
 const b=$('#b');b.hidden=!o.boss;if(o.boss)b.innerHTML=`<div class="k"><span>${esc(o.boss.name||'Boss')}</span><strong id="bz"></strong></div><small>${o.boss.best?`Deine Bestzeit: ${sek(o.boss.best)}`:'Noch keine Bestzeit'}</small>`;tick()}
api.auf('hud',d=>{o=d;mal()});setInterval(tick,100);
