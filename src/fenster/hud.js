// Die schmale Zeile ueber dem Erfahrungsbalken. Stufe und Erfahrung bleiben stehen. Karte und Zeit zeigen sich nur am Anfang und am Ende, der Boss nur im Kampf
const $=s=>document.querySelector(s),esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));let o=null,kurz=0,was='';const KURZ=25e3;
const mm=ms=>{const s=Math.max(0,Math.floor(ms/1000));return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`},sek=ms=>(ms/1000).toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1})+' s',pz=x=>(x*100).toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1});
function tick(){if(!o?.karte)return;const k=o.karte,t=k.fertig||k.zeit+(k.seit?Date.now()-k.seit:0),z=$('#z'),bz=$('#bz');if(z)z.textContent=mm(t);if(bz&&o.boss){const ms=o.boss.seit?(o.boss.ende||Date.now())-o.boss.seit:0;bz.textContent=ms?sek(ms):'';
  // Die letzten fuenf Sekunden vor deiner Bestzeit leuchtet die Uhr
  $('#b').classList.toggle('eng',!o.boss.ende&&o.boss.best>7000&&ms>o.boss.best-5000&&ms<o.boss.best)}
 // Die Uhr verschwindet nach einer knappen halben Minute von selbst
 $('#x').classList.toggle('weg',!!o.boss);$('#k').classList.toggle('weg',!!o.boss||o.uhr==='aus'||o.uhr!=='immer'&&Date.now()>kurz)}
// Der Craft-Plan malt sich nur neu, wenn sich etwas geaendert hat. Was gerade fertig wurde, hakt sich sichtbar ab
let planWar='',planFertig=[];function plan(L){const d=o.leiter,k=JSON.stringify(d);document.body.classList.toggle('ruhig',!!o.ruhig);if(k===planWar&&!L.hidden&&!L.classList.contains('raus'))return;const erst=L.hidden||L.classList.contains('raus')||!planWar,da=d.schritte.filter(x=>x.stand==='fertig').map(x=>x.k);
 L.hidden=false;L.className='';L.innerHTML=leiterHtml(d,false,o.taste);if(!erst)for(const x of da)if(!planFertig.includes(x))L.querySelector('.l-'+x)?.classList.add('eben');planWar=k;planFertig=da;void L.offsetWidth;L.className=erst?'auf':'neu'}
function mal(){const h=$('#h'),L=$('#l');document.documentElement.style.setProperty('--z',o?.z||1);if(o?.leiter){h.classList.add('zu');plan(L);return}L.hidden=true;planWar='';if(!o?.karte){h.classList.add('zu');return}h.classList.remove('zu');const k=o.karte,neu=k.name+'|'+(k.seit||'')+'|'+!!k.fertig;if(neu!==was){was=neu;kurz=Date.now()+KURZ}
 $('#k').className=(k.fertig?'fertig ':'')+($('#k').classList.contains('weg')?'weg':'');$('#k').innerHTML=`${ikon(k.fertig?'haken':'karte')}<span class="n">${esc(k.name)}</span><b id="z"></b>`;
 const x=o.xp;$('#x').innerHTML=`<span>Stufe <b>${o.stufe}</b></span>${x?`<i><u style="--p:${Math.max(2,x.p*100)}%"></u></i><b>${pz(x.p)} %</b>${x.neu?`<b class="plus">+${pz(x.neu)} %</b>`:''}${x.karten?`<em>noch ${x.karten} ${x.karten===1?'Karte':'Karten'}</em>`:''}`:''}`;
 const n=o.serie||0,s=$('#s');s.className=(n>=10?'heiss ':'')+(n<5||x?.karten?'weg':'');s.innerHTML=`${ikon('schild')}<b>${n}</b><span>ohne Tod</span>`;
 const b=$('#b');b.classList.toggle('weg',!o.boss);if(o.boss)b.innerHTML=`${ikon('schwert')}<span class="n">${esc(o.boss.name||'Boss')}</span><b id="bz"></b>${o.boss.best?`<em>Bestzeit ${sek(o.boss.best)}</em>`:''}`;tick()}
api.auf('hud',d=>{if(d?.raus){$('#l').className='raus';return}o=d;mal()});setInterval(tick,200);
