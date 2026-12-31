let rzAuf=null;
Object.assign(SEITEN,{
async rezepte(){const p=await R('rezepte'),pr=x=>x===null?'Preis unbekannt':x<.95?'unter 1 Erhabene':`ca. ${Math.round(x)} Erhabene`;const da=p.liste.filter(z=>z.da),gut=p.liste.filter(z=>z.lohnt!==false),nein=p.liste.filter(z=>z.lohnt===false);
 const karte=z=>`<details class="rz" data-rz="${z.id}" ${rzAuf===z.id||rzAuf===null&&z===gut[0]?'open':''}><summary><b>${esc(z.n)}</b><span>${z.da?'<span class="chip a-gruen">Material da</span>':`<span class="leise">Material ${pr(z.offen)}${z.teils?', etwas hast du':''}</span>`}</span></summary>
  <div class="box"><p class="leise">${esc(z.fuer)}.${z.etwa?` Fertige Teile bringen laut Guides etwa ${z.etwa[0]} bis ${z.etwa[1]} Erhabene${z.lohnt?'':', das deckt gerade nicht einmal das Material'}.`:''}</p>
  <ol class="schr"><li><div><b>Ausgangsteil besorgen</b><p>${esc(z.roh)}.</p><div class="reihe"><button class="klein" data-ln="${esc(z.basisLink)}">Ausgangsteil suchen</button>${z.fertigLink?`<button class="klein still" data-ln="${esc(z.fertigLink)}">Was kostet es fertig?</button>`:''}</div></div></li>
  ${z.schritte.map(s=>`<li><div><b>${esc(s.t)}</b>${s.mats.length?`<div class="sts">${s.mats.map(m=>`<span class="st ${m.hab>=m.n?'da':''}">${m.hab>=m.n?ikon('haken'):''}<b>${m.n>1?m.n+'× ':''}${esc(m.name)}</b>${m.hab>=m.n?'':` ${pr(m.preis===null?null:m.preis*m.n)}`}</span>`).join('')}</div>`:''}${s.x?`<p>${esc(s.x)}</p>`:''}</div></li>`).join('')}</ol>
  <p class="gelb" style="margin:0">Wann aufhören: ${esc(z.stopp)}</p></div></details>`;
 H.innerHTML=`<p style="margin-top:0">Erst ansehen, was das fertige Teil kostet. Oft ist fertig kaufen billiger als selbst bauen.${p.gelesen?'':` Öffne dein Währungsfach und drück ${esc(p.f3)}, dann steht hier, was du schon hast.`}</p>${p.kampagne?'<p class="gelb">In der Kampagne lohnt sich Craften noch nicht, die Teile sind schnell zu klein.</p>':''}
 <h2>Das kannst du jetzt craften</h2><div><p>${da.length?da.map(z=>`<b class="gruen">${esc(z.n)}</b>`).join(', ')+'. Du brauchst nur noch das Ausgangsteil.':p.gelesen?'Für kein Rezept hast du schon alles da.':'Dafür muss ich deine Truhe kennen.'}</p></div>
 <h3>Rezepte</h3>${gut.map(karte).join('')}${nein.length?`<h3 class="leise">Lohnt sich bei den Preisen gerade nicht</h3>${nein.map(karte).join('')}`:''}
 ${nav([['craft','hammer','blau','Craft-Plan für dein letztes Teil','Schritt für Schritt mit Chancen und Kosten']])}${zu('Damit du nichts verschwendest',`<div class="pg">${p.fehler.map(([a,b])=>`<div class="pz">${kachel('warnung','orange')}<div><b>${esc(a)}</b><p>${esc(b)}</p></div></div>`).join('')}</div>`,`${p.fehler.length} Tipps`)}`;
 H.querySelectorAll('.rz').forEach(d=>d.ontoggle=()=>{if(d.open){rzAuf=d.dataset.rz;H.querySelectorAll('.rz').forEach(x=>{if(x!==d)x.open=false})}});
 H.onclick=e=>{const l=e.target.closest('[data-ln]')?.dataset.ln;if(l)R('oeffnen',l)}},
});
