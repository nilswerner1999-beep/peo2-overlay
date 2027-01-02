// Was hat die letzte Karte gebracht? Zahlen kommen aus der offenen Tasche bei F3
Object.assign(SEITEN,{
async tasche(){const d=await R('beute'),a=d.akt,f3=esc(Z.s.tastePanel),f4=esc(Z.s.tasteItem),rund=x=>zahl(x>=10?Math.round(x):x,2),mx=Math.max(1,...d.letzte.map(x=>x.wert));
 const wie=`Öffne nach der Karte dein Inventar und drück ${f3}, bevor du alles in die Truhe legst.`;
 if(!a){H.innerHTML=`<div class="leer">${kachel('karte','lila')}<b>Was hat die Karte gebracht?</b><p><span>${wie}</span> <span>Dann steht hier, was drin war und was es wert ist.</span></p></div>`;return}
 const ge=a.wert+a.teilwert,top=a.l.find(x=>!x.aus&&x.ex>0);
 H.innerHTML=(d.offen?`<p class="gelb"><span>${esc(d.offen.name)} (${esc(d.offen.dauer)}) ist noch nicht gezählt.</span> <span>${wie}</span></p>`:'')
 +`<section class="dran ${top?'mb ta-h':''}"><small>${esc(a.name)}${a.zone?'':`, Stufe ${a.stufe}`}</small><b>${ge>=1?`<span class="gz" data-zz="${Math.round(ge)}">${Math.round(ge).toLocaleString('de-DE')}</span> Erhabene`:'Nichts Wertvolles dabei'}</b><p><span>${esc(a.dauer)}${a.tode?`, ${a.tode===1?'ein Tod':a.tode+' Tode'}`:', ohne Tod'}</span>${d.schnitt?`<br><span>Im Schnitt ${rund(d.schnitt)} je Karte${d.stunde?`, etwa ${rund(d.stunde)} je Stunde auf Karten`:''}</span>`:''}</p>${top?`<span class="gb" aria-hidden="true">${dingKachel(top.id)}</span>`:''}</section>`
 +(a.truhe?`<p class="leise">Gezählt bei offener Truhe. Was du da schon hineingelegt hattest, fehlt hier. Genauer wird es mit ${f3}, bevor du die Truhe öffnest.</p>`:'')
 +(a.rest?'<p class="leise">Was von der Karte davor noch in der Tasche lag, ist abgezogen.</p>':'')
 +(a.l.length?`<h2>In der Tasche</h2><div class="ta-g">${a.l.map(x=>`<button class="${x.aus?'aus':''}" data-ta="${esc(x.id)}" title="${x.aus?'Wieder mitzählen':'Nicht mitzählen'}">${dingKachel(x.id)}<span><b>${zahl(x.n)}× ${esc(x.name)}</b><small>${x.aus?'zählt nicht mit':x.ex>=.1?`${rund(x.ex)} Erhabene`:x.je?'kaum etwas wert':'kein Preis'}</small></span></button>`).join('')}</div><p class="leise klein">Hast du etwas immer dabei, tipp es an. Dann zählt es nicht mehr mit.</p>`:'')
 +(a.einzel.length?`<h2>Preis hängt an den Werten</h2><div class="pg">${a.einzel.map(x=>`<div class="pz">${nameKachel(x.bild,"karte","lila")}<div><b>${zahl(x.n)} ${esc(x.name)}</b><p>Maus darauf und ${f4}</p></div></div>`).join('')}</div>`:'')
 +(a.teile.length?`<h2>Auf der Karte geprüft</h2><div class="pg">${a.teile.map(x=>`<div class="pz bz"><span class="chip a-${x.kurz.farbe}">${tatIkon(x.kurz.t)}${esc(x.kurz.t)}</span><div><b class="l-${loot(x)}">${esc(x.name)}</b><p>${esc(x.kurz.z||x.basis||'')}</p></div></div>`).join('')}</div>`:'')
 +(a.platz?`<p class="leise">${a.platz===1?'Ein weiterer Platz ist belegt':`${a.platz} weitere Plätze sind belegt`}, meist mit Ausrüstung. Die Werte stehen nicht im Bild: Maus darauf und ${f4}.</p>`:'')
 +(d.letzte.length>1?`<h2>Die letzten Karten</h2><div class="ta-v">${d.letzte.map(x=>`<div><span>${esc(x.name)}<small>${esc(x.dauer)}${x.tode?`, ${x.tode===1?'ein Tod':x.tode+' Tode'}`:''}</small></span><i style="--b:${Math.max(1,x.wert/mx*100)}%"></i><b>${rund(x.wert)}</b></div>`).join('')}</div><p class="leise klein">Werte in Erhabenen, mit den Preisen von heute.</p>`:'')
 +'<p><button class="klein still" id="taw">Diese Karte aus der Liste nehmen</button></p>';
 H.onclick=async e=>{const t=e.target.closest('button');if(!t)return;const o=H.scrollTop;if(t.dataset.ta)await R('beuteAus',t.dataset.ta);else if(t.id==='taw')await R('beuteWeg');else return;await tab('tasche');H.scrollTop=o}}
});
