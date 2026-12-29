const K=document.getElementById('k'),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));let o,mehr=false,fest=false;
const NADEL='<button id="f" title="Offen lassen" aria-label="Offen lassen"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5.500 2h5M6.200 2v4.500L4 9h8L9.800 6.500V2M8 9v5"/></svg></button>';
const kuerze=(l,n)=>mehr?l:l.slice(0,n);
// "+69 Leben (Zusatz)" wird zu Zahl | Text | Zusatz
const delta=(l,c,n)=>kuerze(l,n).map(x=>{const t=x.t??x,m=t.match(/^([+−][\d.,]+\s?%?)\s+(.*?)(?:\s\((.*)\))?$/);return m?`<div class="d"><b class="${c}">${esc(m[1].replace(/%/,' %').replace('  ',' '))}</b><span>${esc(m[2])}${m[3]?`<small>${esc(m[3])}</small>`:''}</span></div>`:`<div class="d"><b class="${c}">${c==='gruen'?'+':'−'}</b><span>${esc(t)}</span></div>`}).join('');
const quote=(l,f,n)=>kuerze(l,n).map(x=>{const m=x.t.match(/^(.*): (\d+) % vom Spitzenwert$/);return m?`<div class="q"><span>${esc(m[1])}</span><i style="--p:${Math.min(100,m[2])}%;--f:var(--${f})"></i><span>${m[2]} %</span></div>`:`<div class="q" style="grid-template-columns:1fr"><span class="leise" style="text-align:left">${esc(x.t)}</span></div>`}).join('');
function ichKurz(i){const p=i.prozent===undefined?'':i.prozent>100?'mehr als doppelt so gut':`${i.prozent>0?'+':i.prozent<0?'−':'±'}${Math.abs(i.prozent)} % für dich`;
 if(i.status==='gruen')return[/leer|frei/.test(i.titel)?'Anziehen':i.prozent===undefined?i.titel:'Anziehen',/leer|frei/.test(i.titel)?'Platz ist frei':p];
 if(/^Nicht tragbar/.test(i.titel))return['Nicht tragbar',i.titel.replace(/^.*: /,'')];if(/^Aufheben/.test(i.titel))return['Für später',i.titel.replace(/^Aufheben: /,'')];if(/trägst/.test(i.titel))return['Angelegt','trägst du gerade'];
 if(i.prozent===undefined||i.passtNicht)return i.passtNicht?['Passt nicht',null,i.titel]:[i.titel,''];if(i.status==='rot')return['Schlechter',p];return['Gleich gut',p]}
function marktKurz(m){if(m.levelItem)return['Inserieren','als Level-Item'];if(m.status==='gelb')return['Preis prüfen',m.p!==null&&m.p!==undefined?`${m.p} % vom Ideal`:''];if(m.status==='blau')return[m.max&&m.p?'Craften':'Craft-Basis',m.max&&m.p?`klappt in ca. ${Math.round(m.sieg*100)} % der Fälle`:''];if(m.unid)return['Unbekannt','erst identifizieren'];return['Kein Wert',m.p!==null&&m.p!==undefined?`${m.p} % vom Ideal`:'']}
const feld=(n,st,[a,b])=>`<div class="feld ${st}"><small>${n}</small><b>${esc(a)}</b>${b?`<span>${esc(b)}</span>`:''}</div>`;
function mal(){
 if(o.fehler){K.innerHTML=`<p class="satz" style="margin:0">${esc(o.fehler)}</p>`;return api.ruf('hoehe',K.offsetHeight+2)}
 const kopf=`${NADEL}<h1>${esc(o.name)}</h1><div class="meta">${esc(o.basis&&o.basis!==o.name?o.basis:o.klasse||'')}${o.ilvl?`, Itemstufe ${o.ilvl}`:''}</div>`;
 if(o.angelegt){K.innerHTML=kopf+`<div class="urteil">${feld(o.angelegt.name,'gruen',[o.angelegt.gleich?'Schon gespeichert':'Als angelegt gespeichert',''])}</div>${o.ausbau.length?`<h2>Beim Ersatz darauf achten</h2>${o.ausbau.map(x=>`<div class="satz" style="margin:0">${esc(x)}</div>`).join('')}`:''}${o.angelegt.gleich?'':'<div class="r"><button id="z">Rückgängig</button></div>'}`;K.querySelector('#f').classList.toggle('an',fest);return api.ruf('hoehe',K.offsetHeight+2)}
 const i=o.ich,m=o.markt,pr=o.preis;const ik=i&&ichKurz(i);
 const viel=[i?.besser,i?.schlechter,m?.gut,m?.schwach].some(l=>l&&l.length>4)||(i?.warn||[]).length>3;
 const preisFeld=pr?feld('Preis',pr.wert===null||pr.wert===undefined?'':pr.wert<1?'':'gelb',[pr.wert!==null&&pr.wert<1?'Unverkäuflich':String(pr.text).replace(/ \(.*?\)/g,'').replace(/^ca\. /,''),(String(pr.text).match(/\((.*?)\)/)||[])[1]||'']):'';
 K.innerHTML=kopf+`<div class="urteil">${i?feld('Für mich',i.status,ik):''}${preisFeld||(m?feld('Markt',m.status,marktKurz(m)):'')}</div>`+
 (o.fehler2?`<p class="satz" style="margin-top:10px">${esc(o.fehler2)}</p>`:'')+
 (pr?`<p class="satz" style="margin-top:11px">${esc(pr.hinweis)}</p>`:'')+
 (i&&(ik[2]||i.warn.length||i.besser.length||i.schlechter.length)?`<h2>${i.alt?`Gegen ${esc(i.alt)} <small>${esc(i.slotName)}</small>`:'Für mich'}</h2>${ik[2]?`<p class="satz">${esc(ik[2])}</p>`:''}${kuerze(i.warn,3).map(w=>`<div class="w">${esc(w)}</div>`).join('')}${delta(i.besser,'gruen',4)}${delta(i.schlechter,'rot',4)}`:'')+
 (m&&(m.gut.length||m.schwach.length||m.tipp)?`<h2>Markt</h2>${quote(m.gut,'moos',4)}${quote(m.schwach,'ziegel',3)}${m.tipp?`<p class="satz" style="margin-top:6px">${esc(m.tipp)} Preis im Spiel: Shift + Alt + Klick.</p>`:''}`:'')+
 (o.verwerten&&!o.behalten?`<h2>${esc(o.verwerten.haupt.t)} <small>${esc(o.verwerten.haupt.e)}</small></h2>${o.verwerten.sonst.slice(0,2).map(x=>`<div class="satz leise" style="margin:0">oder ${esc(x.t.replace(/^Beim/,'beim'))}: ${esc(x.e)}</div>`).join('')}`:'')+
 (m&&m.p!==null&&m.p!==undefined?`<div class="r"><span class="leise">Echter Preis</span><div class="wahl"><button data-r="wertlos">wertlos</button><button data-r="mittel">mittel</button><button data-r="teuer">teuer</button></div></div>`:'')+
 `<div class="r">${o.craft?'<button id="c">Craft-Plan</button>':''}<button data-l="${esc(o.links[2][1])}">Trade</button>${(o.slots||[]).map(s=>`<button data-a="${s}">${s==='ring1'?'Ring links merken':s==='ring2'?'Ring rechts merken':'Als angelegt merken'}</button>`).join('')}</div>
 <div class="r" style="margin-top:6px;margin-left:-8px">${viel?`<button class="still" id="m">${mehr?'Weniger zeigen':'Alles zeigen'}</button>`:''}${o.links.slice(0,2).map(l=>`<button class="still" data-l="${esc(l[1])}">${l[0]}</button>`).join('')}</div>`;
 K.querySelector('#f').classList.toggle('an',fest);api.ruf('hoehe',K.offsetHeight+2)}
api.auf('item',d=>{o=d;mehr=false;fest=false;mal()});
K.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(b.id==='z'){await api.ruf('zurueck');b.textContent='Zurückgenommen';b.disabled=true}if(b.id==='c')api.ruf('craften');if(b.id==='f'){fest=await api.ruf('fest');b.classList.toggle('an',fest)}if(b.id==='m'){mehr=!mehr;mal()}if(d.l)api.ruf('oeffnen',d.l);if(d.r){await api.ruf('rueck',d.r);b.closest('.r').innerHTML='<span class="leise">Preis gemerkt</span>'}if(d.a){await api.ruf('anlegen',d.a);b.textContent='Gespeichert';b.disabled=true}};
document.fonts.ready.then(()=>o&&mal());
addEventListener('keydown',e=>e.key==='Escape'&&api.ruf('zu'));
