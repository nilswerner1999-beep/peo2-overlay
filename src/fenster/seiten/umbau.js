// Umbau-Assistent: immer nur ein Schritt gross, mit nummerierten Klicks
let umWahl=null;
Object.assign(SEITEN,{
async umbau(){const u=await R('umbau');if(!u)return tab('build');const n=u.schritte.length;{const v=u.schritte[u.jetzt];umPruefen({fertig:u.fertig,von:n,t:v?.t||''})}if(u.fertig>=n)umWahl??=null;const i=umWahl??u.jetzt,x=u.schritte[i];
 if(i<0||!x){H.innerHTML=`<section class="dran"><small>${esc(u.name)}</small><b>Umbau geschafft</b><p>Ab jetzt zeigt dir „Build“, was auf deiner Stufe als Nächstes kommt.</p><button class="haupt" data-zi="build">Zum Build</button></section>`;H.onclick=e=>{const z=e.target.dataset.zi;if(z)tab(z)};return}
 const off=u.schritte.map((s,j)=>({s,j})).filter(y=>!y.s.ok&&y.j!==i),ge=u.schritte.map((s,j)=>({s,j})).filter(y=>y.s.ok),zeile=({s,j})=>`<button class="pz sz" data-sw="${j}">${s.ok?kachel('haken','gruen'):`<span class="ka k-grau">${j+1}</span>`}<div><b class="${s.ok?'leise':''}">${esc(s.t)}</b>${s.spaeter&&!s.ok?'<p>verschoben</p>':''}</div></button>`;
 H.innerHTML=`<section class="dran"><small>Schritt ${i+1} von ${n}${x.ok?', geschafft':x.spaeter?', verschoben':''}</small><b>${esc(x.t)}</b><div class="fort"><i style="width:${u.fertig/n*100}%"></i></div><p>${esc(x.z.replace(/ (Suchen kannst du ihn unten|Welche in welche)[^.]*\./,'').replace(/^Welche in welche[^.]*\. /,''))}${x.preis?` Kostet gerade <b>${EX(x.preis)}</b>.`:''}</p>
 <div class="reihe">${x.link?`<button class="haupt" data-ln="${esc(x.link)}">Suchen</button>`:''}${x.ziel?`<button class="${x.link?'':'haupt'}" data-zi="${x.ziel}">${{baum:'Zum Baum',wid:'Widerstände ansehen',gemmen:'Zu den Gemmen',phiolen:'Phiolen ansehen'}[x.ziel]}</button>`:''}${x.hand&&!x.ok&&!x.gemmen?`<button class="${x.link||x.ziel?'':'haupt'}" data-hk="${x.hand}">Erledigt</button>`:x.hand&&x.ok&&!x.gemmen?`<button data-hk="${x.hand}">Doch nicht erledigt</button>`:''}${!x.ok&&u.fertig<n-1?`<button id="spae">${x.spaeter?'Doch jetzt':'Später'}</button>`:''}</div></section>
 <h2>So geht es</h2><ol class="schr">${(x.so||[]).map(s=>`<li><div><p>${esc(s)}</p></div></li>`).join('')}</ol>
 ${x.hand&&!x.gemmen||x.ok?'':'<p class="txt" style="margin:8px 4px 0">Das Overlay erkennt diesen Schritt selbst und hakt ihn ab.</p>'}
 ${off.length?`<h2>Danach</h2><div class="pg">${off.map(zeile).join('')}</div>`:''}
 ${ge.length?zu('Geschafft',`<div class="pg">${ge.map(zeile).join('')}</div>`,`${ge.length} Schritt${ge.length>1?'e':''}`):''}
 ${u.danach?zu(`Ab Stufe ${u.danach.ab}: ${esc(u.danach.titel)}`,`<div class="pg">${u.danach.schritte.map(t=>`<div class="pz">${kachel('stern','gold')}<div><b>${esc(t)}</b></div></div>`).join('')}</div>`,`${u.danach.schritte.length} Schritte`):''}
 ${nav([['build','blitz','blitz','Dein ganzer Build','Fertigkeiten, Spielweise, Ausrüstung, Aszendenz']])}`;
 H.onclick=async e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;if(d.ln)return R('oeffnen',d.ln);if(d.zi){H.scrollTop=0;return tab(d.zi)}if(d.sw!==undefined){umWahl=+d.sw===u.jetzt?null:+d.sw;H.scrollTop=0;return tab('umbau')}
  if(d.hk){const h={...(Z.char.haken||{})};h[d.hk]=!h[d.hk];await R('charSetze',{haken:h});umWahl=null;await tab('umbau');H.scrollTop=0;return melde(h[d.hk]?'Geschafft':'Wieder offen',0,true)}
  if(t.id==='spae'){const s=Z.char.umbauSpaeter||[];await R('charSetze',{umbauSpaeter:x.spaeter?s.filter(y=>y!==x.t):[...s,x.t]});umWahl=null;H.scrollTop=0;tab('umbau')}}},
});
