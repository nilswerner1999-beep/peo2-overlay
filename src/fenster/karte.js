const K=document.getElementById('k'),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));let o,mehr=false;
const li=(l,z,c,n)=>(mehr?l:l.slice(0,n)).map(x=>`<li><span class="${c}">${z}</span> ${esc(x.t??x)}</li>`).join('');
const PKT={gruen:'🟢',gelb:'🟡',blau:'🔵',grau:'⚪',rot:'🔴'};
function mal(){
 if(o.fehler)K.innerHTML=`<p style="margin:0">${esc(o.fehler)}</p>`;
 else{const i=o.ich,m=o.markt;const viel=[i?.besser,i?.schlechter,m?.gut,m?.schwach].some(l=>l&&l.length>4)||(i?.warn||[]).length>3;
 K.innerHTML=`<h1>${esc(o.name)}</h1><div class="leise">${esc(o.basis!==o.name?o.basis+' · ':'')}${esc(o.klasse)}${o.ilvl?` · Itemstufe ${o.ilvl}`:''}</div>`+
 (o.preis?`<div class="u"><h2>Preis</h2><b class="gold">${esc(o.preis.text||'unbekannt')}</b><ul><li class="leise">${esc(o.preis.hinweis)}${o.preis.z?` ${o.preis.z} Angebote.`:''}</li></ul></div>`:'')+(o.fehler2?`<div class="u leise">${esc(o.fehler2)}</div>`:'')+
 (i?`<div class="u"><h2>Für mich${i.alt?` · statt ${esc(i.alt)} (${esc(i.slotName)})`:''}</h2><b class="${i.status}">${PKT[i.status]} ${esc(i.titel)}</b><ul>${li(i.warn,'⚠','gelb',3)}${li(i.besser,'✓','gruen',4)}${li(i.schlechter,'✗','rot',4)}</ul></div>`:'')+
 (m?`<div class="u"><h2>Markt</h2><b class="${m.status}">${PKT[m.status]} ${esc(m.titel)}</b><ul>${li(m.gut,'✓','gruen',4)}${li(m.schwach,'✗','rot',3)}</ul>${m.p!==null?`<div class="r"><span class="leise">Echter Preis:</span><button data-r="wertlos">wertlos</button><button data-r="mittel">mittel</button><button data-r="teuer">teuer</button></div>${m.status==='gelb'?'<div class="leise" style="font-size:12.5px;margin-top:5px">Im Spiel prüfen: Shift + Alt + Klick aufs Item</div>':''}`:''}</div>`:'')+
 `<div class="r">${viel?`<button id="m">${mehr?'Weniger':'Details'}</button>`:''}${o.links.map(l=>`<button data-l="${esc(l[1])}">${l[0]}</button>`).join('')}</div>`+(o.slots?`<div class="r">${o.slots.map(s=>`<button data-a="${s}">Als angelegt speichern${s==='ring1'?' (links)':s==='ring2'?' (rechts)':''}</button>`).join('')}</div>`:'')}
 api.ruf('hoehe',K.offsetHeight+2)}
api.auf('item',d=>{o=d;mehr=false;mal()});
K.onclick=async e=>{const b=e.target,d=b.dataset;if(b.id==='m'){mehr=!mehr;mal()}if(d.l)api.ruf('oeffnen',d.l);if(d.r){await api.ruf('rueck',d.r);b.parentNode.innerHTML='<span class="gruen">Gemerkt</span>'}if(d.a){await api.ruf('anlegen',d.a);b.textContent='Gespeichert';b.disabled=true}};
addEventListener('keydown',e=>e.key==='Escape'&&api.ruf('zu'));
