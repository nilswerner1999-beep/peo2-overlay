// Werkbank: Ein Bauplan zum Durchtippen. Oben liegt das Teil mit seinen sechs Plaetzen, darunter das Material. Jeder Schritt zeigt, was sich am Teil aendert
const WKF={normal:['Weiß',0],magisch:['Blau',1],selten:['Gelb',3]},WKS=new Map();let wkL=[],wkUhr=null;
// Rechnet vor, wie das Teil nach jedem Schritt aussieht. Zufaelliges bleibt als Zufall sichtbar
const wkStaende=({selt='normal',start=[],schritte})=>{let f=selt,w=start.map(x=>({...x})),q=false,ru=0;const n=s=>w.filter(x=>x.s===s).length,frei=s=>n(s)<WKF[f][1];
 const dazu=(s,t,a)=>{s=s&&frei(s)?s:n('P')<=n('S')&&frei('P')?'P':frei('S')?'S':frei('P')?'P':null;if(s)w.push({s,t,a,neu:1})};
 return schritte.map((x,i)=>{w=w.map(({neu,...y})=>y);let seite=null;if(i===0&&!x.mats.length)w=w.map(y=>({...y,neu:1}));
  for(const m of x.mats){const id=m.id,z=x.mal||m.n0||1;
   if(/^omen/.test(id)){seite=/sinistral/.test(id)?'P':/dextral/.test(id)?'S':null;if(/putrefaction/.test(id))w=w.map(y=>({...y,t:'',a:'entweiht',neu:1}))}
   else if(/transmut/.test(id)){f='magisch';dazu(null,'','zufall')}
   else if(/^aug|augment/.test(id)||/exalted/.test(id))for(let k=0;k<z;k++)dazu(seite,'','zufall');
   else if(/regal/.test(id)){f='selten';dazu(null,'','zufall')}
   else if(/^perfect-essence/.test(id)){const k=w.findIndex(y=>y.a==='mies'&&y.s==='S');if(k>=0)w.splice(k,1);dazu('S',x.wert?.t||'','sicher')}
   else if(/essence/.test(id)){f='selten';dazu(x.wert?.s||(/abrasion|body/.test(id)?'P':'S'),x.wert?.t||'','sicher')}
   else if(/^preserved|^gnawed|^ancient/.test(id)){if(!w.some(y=>y.a==='entweiht'))dazu(null,'','entweiht')}
   else if(/whetstone|scrap|etcher|catalyst/.test(id))q=true}
  if(/mschmieden/.test(x.t)){const k=w.some(y=>y.a==='mies')?y=>y.a==='mies':(l=>y=>y===l)(w.filter(y=>y.a==='zufall').at(-1));w=w.map(y=>k(y)?{...y,a:'neu',t:'',neu:1}:y)}
  if(/Qualität/.test(x.t))q=true;if(/Runen/.test(x.t))ru=2;
  return{f,w:w.map(y=>({...y})),q,ru}})};
const WKA={gut:['','gut'],sicher:['sicher','si'],zufall:['Zufall','zuf'],mies:['schlechter Wert','mies'],neu:['neu gewürfelt','neuw'],entweiht:['du wählst aus drei','ent']};
const wkPlatz=(x,offen)=>x?`<div class="wp ${WKA[x.a][1]} ${x.neu?'frisch':''}">${x.t?wertKachel(x.t):kachel({zufall:'wuerfel',mies:'kreuz',neu:'hammer',entweiht:'chaos',sicher:'haken'}[x.a]||'stern',{zufall:'grau',mies:'rot',neu:'orange',entweiht:'lila',sicher:'gruen'}[x.a]||'gold')}<span>${x.t?esc(x.t):WKA[x.a][0]}${x.t&&WKA[x.a][0]?`<small>${WKA[x.a][0]}</small>`:''}</span></div>`:`<div class="wp leer0 ${offen?'':'sperr'}"><span>${offen?'frei':'noch zu'}</span></div>`;
const wkPreis=x=>x===null||x===undefined?'Preis unbekannt':x<.95?'unter 1 Erhabene':`ca. ${zahl(Math.round(x))} Erhabene`;
// Material als Bildchen mit Preis oder Bestand. Antippen oeffnet die Karte dazu
const matChip=m=>`<button class="mc ${m.da?'da':''}" data-dn2="${esc(m.n)}">${dingKachel(m.id)}<span><b>${m.n0>1?m.n0+'× ':''}${esc(m.n)}</b><small>${m.da?`${m.hast?`${zahl(m.hast)} hast du`:'hast du'}`:wkPreis(m.ex)}</small></span></button>`;
// p: {id, bild, platz, selt, start, schritte:[{t,z,mats:[{id,n,n0,hast,da,ex}],wert,mal,extra}]}
const werkbank=p=>{const i=wkL.push({...p,st:wkStaende(p)})-1;return`<div class="wk" data-wk0="${i}"><div class="wkb"><div class="wkt0"><div class="wki">${teilKachel(p.bild,p.platz)}<i class="wkq">20 %</i><i class="wkr"></i><i class="wkr"></i></div><b class="wkf"></b></div><div class="wkp"></div></div>
 <div class="wks">${p.schritte.map((s,j)=>`<button data-wj="${j}" aria-label="Schritt ${j+1}: ${esc(s.t)}">${s.mats[0]?dingKachel(s.mats.at(-1).id):/Runen|Qualität/.test(s.t)?kachel('gemme','tuerkis'):/Aufdecken/.test(s.t)?kachel('lupe','lila'):teilKachel(p.bild,p.platz)}<em>${j+1}</em>${s.mats.length&&s.mats.every(m=>m.da)?`<u>${ikon('haken')}</u>`:''}</button>`).join('<i></i>')}<button class="wkl" data-wl aria-label="Abspielen"><svg viewBox="0 0 20 20"><path d="M6 3.500v13l11-6.500z"/></svg></button></div><div class="wkx"></div></div>`};
const wkZeig=(el,j,still)=>{const p=wkL[el.dataset.wk0];if(!p)return;j=Math.max(0,Math.min(p.schritte.length-1,j));WKS.set(p.id,j);const s=p.schritte[j],z=p.st[j],cap=WKF[z.f][1];el.dataset.f=z.f;el.classList.toggle('still',!!still);
 $('.wkf',el).textContent=WKF[z.f][0];const k=$('.wki .ka',el);k.classList.remove('r-normal','r-magisch','r-selten','r-einzig');k.classList.add('r-'+z.f);$('.wkq',el).classList.toggle('an',z.q);el.querySelectorAll('.wkr').forEach((r,n)=>r.classList.toggle('an',n<z.ru));
 const spalte=(a,t)=>{const l=z.w.filter(x=>x.s===a);return`<div><small>${t}</small>${[0,1,2].map(n=>wkPlatz(l[n],n<cap)).join('')}</div>`};$('.wkp',el).innerHTML=spalte('P','Präfix')+spalte('S','Suffix');
 el.querySelectorAll('[data-wj]').forEach((b,n)=>{b.classList.toggle('an',n===j);b.classList.toggle('war',n<j)});
 const letzter=j===p.schritte.length-1;$('.wkx',el).innerHTML=`<b>${esc(s.t)}</b>${s.mats.length?`<div class="mcs">${s.mats.map(matChip).join('')}</div>`:''}${s.z?`<p>${esc(s.z)}</p>`:''}<div class="reihe">${s.extra||''}<button class="klein ${letzter?'still':''} wkw" data-ww="${letzter?0:j+1}">${letzter?'Von vorn':'Nächster Schritt'}</button></div>`;
 if(!still&&!document.body.classList.contains('ruhig')){const i=$('.wki',el);i.classList.remove('hit');void i.offsetWidth;i.classList.add('hit')}};
const wkStart=()=>{clearInterval(wkUhr);H.querySelectorAll('.wk').forEach(e=>wkZeig(e,WKS.get(wkL[e.dataset.wk0]?.id)||0,true))};
const wkNeu=()=>{wkL=[];clearInterval(wkUhr)};
// true, wenn der Klick zur Werkbank gehoerte
const wkKlick=e=>{const d2=e.target.closest('[data-dn2]')?.dataset.dn2;if(d2){dingPop(d2);return true}const b=e.target.closest('.wk button'),el=b?.closest('.wk');if(!b)return false;clearInterval(wkUhr);if(b.dataset.wj!==undefined)wkZeig(el,+b.dataset.wj);else if(b.dataset.ww!==undefined)wkZeig(el,+b.dataset.ww);else if(b.dataset.wl!==undefined){let j=0;wkZeig(el,0);const n=wkL[el.dataset.wk0].schritte.length;wkUhr=setInterval(()=>{if(!el.isConnected||++j>=n)return clearInterval(wkUhr);wkZeig(el,j)},1500)}else return false;return true};
// Schritt in einer Liste: das Material selbst ist die Nummer
const bildSchritt=(t,id,html,i,kl='')=>`<li class="bi ${kl}">${id?String(id).startsWith('n:')?nameKachel(id.slice(2),'hammer','lila'):dingKachel(id):kachel('stern','gold')}<em>${i}</em><div><b>${esc(t)}</b>${html}</div></li>`;
