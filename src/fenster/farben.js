// Gemeinsam fuer Karte und Panel: Lootart, Element, Symbole und Farbkacheln
const loot=o=>{const s=o.seltenheit||'',k=o.klasse||'';return/Quest/.test(s+k)?'quest':/Einzig/.test(s)?'einzig':/Wegstein|Tafel/.test(k)?'karte':/Selten/.test(s)?'selten':/Magisch/.test(s)?'magisch':/Gemme/.test(s+k)?'gemme':/Währung/.test(s+k)?'waehrung':'normal'};
const elem=t=>/Feuer/.test(t)?'e-feuer':/Kälte/.test(t)?'e-kaelte':/Blitz/.test(t)?'e-blitz':/Chaos/.test(t)?'e-chaos':/^(max\w*\.? )?Leben/i.test(t)?'e-leben':'';
// f = gefuellt, sonst Linie. Alle auf 20 x 20 gezeichnet
const IK={
 flamme:['M10.300 2c.5 3.200 4.900 4.900 4.900 9.500a5.200 5.200 0 0 1-10.400 0c0-2 1-3.400 2.100-4.300.1 1.500.7 2.300 1.500 2.500C8 7 8.500 4.200 10.300 2z','f'],
 flocke:['M10 2.500v15M3.500 6.250l13 7.500M16.500 6.250l-13 7.500M7.900 3.700L10 5.700l2.100-2M7.900 16.300l2.100-2 2.100 2'],
 blitz:['M11.800 1.800L4.300 11.300h4.500L7.900 18.200l7.800-10h-4.600z','f'],
 chaos:['M10.300 10.200c.1-1.500 2.300-1.300 2.300.6 0 2.600-5.100 2.600-5.100-1 0-4.200 7.700-4 7.700 1.400 0 5.600-10.700 5.200-10.700-1.800 0-3.500 2.800-6.100 6.500-6.400'],
 herz:['M10 17.200S2.300 12.700 2.300 7.500A3.900 3.900 0 0 1 10 6a3.900 3.900 0 0 1 7.700 1.500c0 5.200-7.700 9.700-7.700 9.700z','f'],
 tropfen:['M10 2.200s5.700 6.100 5.700 9.900a5.700 5.700 0 0 1-11.400 0C4.300 8.300 10 2.200 10 2.200z','f'],
 schild:['M10 1.900l6.700 2.500v5.200c0 4.100-2.800 7-6.700 8.600-3.900-1.600-6.700-4.500-6.700-8.600V4.400z','f'],
 schwert:['M17 3l-1 3.800-7 7L6.200 11l7-7zM4.800 9.800l5.400 5.400M6.700 13.300L3.200 16.800'],
 tempo:['M4 5l5 5-5 5M10.500 5l5 5-5 5'],
 ziel:['M10 3.200a6.800 6.800 0 1 0 0 13.600 6.800 6.800 0 0 0 0-13.600zM10 1.500v4M10 14.500v4M1.500 10h4M14.500 10h4'],
 stern:['M10 2.200l2.400 4.900 5.400.8-3.900 3.800.9 5.300-4.800-2.500L5.200 17l.9-5.300-3.900-3.800 5.400-.8z','f'],
 muenze:['M10 2.800a7.200 7.200 0 1 0 0 14.400 7.200 7.200 0 0 0 0-14.400zM12.300 7.700c-.7-1.300-4.400-1.300-4.400.6 0 2 4.500 1.200 4.500 3.400 0 1.900-3.900 1.900-4.700.4M10 5.500v1.300M10 13.200v1.300'],
 haken:['M4 10.600l4 4 8-9'],
 ablage:['M10 2.800v8.800M6.300 8.200L10 11.800l3.700-3.600M3.200 12.500v4h13.600v-4'],
 wuerfel:['M5.300 3h9.400A2.300 2.300 0 0 1 17 5.300v9.400a2.300 2.300 0 0 1-2.300 2.300H5.300A2.300 2.300 0 0 1 3 14.700V5.300A2.300 2.300 0 0 1 5.300 3zM7 7h.01M13 7h.01M10 10h.01M7 13h.01M13 13h.01'],
 hammer:['M10.300 7.300L3.500 14.100l2.400 2.400 6.800-6.800M8.600 4.600l6.800 6.800 1.900-1.900-2-2 .2-2.200-2.700-2.700z'],
 teilen:['M10 3v3M10 8.500v3M10 14v3M6.300 6L2.500 10l3.800 4M13.700 6l3.800 4-3.800 4'],
 kreuz:['M5.500 5.500l9 9M14.500 5.500l-9 9'],
 lupe:['M8.800 3.200a5.600 5.600 0 1 0 0 11.200 5.600 5.600 0 0 0 0-11.200zM13 13l4 4'],
 person:['M10 3a3.300 3.300 0 1 0 0 6.600A3.300 3.300 0 0 0 10 3zM3.700 17c.6-3.500 3.200-5 6.300-5s5.700 1.500 6.300 5'],
 karte:['M3 5l4.600-2 4.800 2L17 3v12l-4.600 2-4.800-2L3 17zM7.600 3v12M12.400 5v12'],
 warnung:['M10 3l7.500 13.300h-15zM10 8v3.800M10 14.100h.01'],
 gemme:['M6 3.500h8L17.500 8 10 17 2.500 8zM2.500 8h15'],
 uhr:['M10 2.800a7.200 7.200 0 1 0 0 14.400 7.200 7.200 0 0 0 0-14.400zM10 6v4.200l2.800 1.800'],
 plus:['M10 4v12M4 10h12'],
 baum:['M10 17.500V10M10 10L4.800 6.500M10 10l5.200-3.500M10 10V5M3.500 5.500h.01M16.500 5.500h.01M10 2.800h.01'],
 regler:['M3 6h6.500M14 6h3M3 14h3M10.500 14H17M11.800 3.800a2.200 2.200 0 1 0 0 4.400 2.200 2.200 0 0 0 0-4.400zM8.200 11.800a2.200 2.200 0 1 0 0 4.400 2.200 2.200 0 0 0 0-4.400z'],
 truhe:['M3 9V6.500A3 3 0 0 1 6 3.500h8a3 3 0 0 1 3 3V9zM3 9h14v7.500H3zM10 8v4'],
 krone:['M4 24h24v4H4zM4 9l7 6 5-10 5 10 7-6-3 13H7z','f',32],
 kopf:['M16 3c7 0 11 5 11 11 0 4-2 6-4 8v5h-4v-3h-2v3h-2v-3h-2v3H9v-5c-2-2-4-4-4-8C5 8 9 3 16 3zm-5 9a3 3 0 100 6 3 3 0 000-6zm10 0a3 3 0 100 6 3 3 0 000-6z','f',32],
 pokal:['M9 3h14v3h6c0 7-3 10-7 11-1 3-3 4-4 5v3h5v4H9v-4h5v-3c-1-1-3-2-4-5C6 16 3 13 3 6h6z','f',32],
 trichter:['M3 3.800h14L11.700 10.500v6l-3.400-1.700v-4.300z','f']};
const ikon=n=>{const [d,f,v=20]=IK[n]||IK.plus;return`<svg class="ik${f?' voll':''}" viewBox="0 0 ${v} ${v}" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>`};
const kachel=(n,f)=>`<span class="ka k-${f}">${ikon(n)}</span>`;
// Welches Symbol und welche Farbe gehoert zu einem Wert?
const WERT=[[/Feuer/,'flamme','feuer'],[/Kälte/,'flocke','kaelte'],[/Blitz/,'blitz','blitz'],[/Chaos/,'chaos','chaos'],[/Element/,'flamme','lila'],[/Lebensraub|Leben/,'herz','leben'],[/Mana|Füllung|Wiederherst|Fläsch/,'tropfen','mana'],[/Rüstung|Ausweich|Energieschild|Block|Betäub/,'schild','grau'],[/tempo|geschwindigkeit/i,'tempo','gruen'],[/Kritisch|Krit|Treffgen/,'ziel','orange'],[/Stärke|Geschick|Intelligenz|Attribut/,'person','indigo'],[/Seltenheit/,'stern','gold'],[/Schaden|Stufe (Nahk|Zaub|aller)|Angriff|Zauber/i,'schwert','rot']];
const wertKachel=t=>{const w=WERT.find(([r])=>r.test(t));return w?kachel(w[1],w[2]):kachel('plus','grau')};
// Symbol zur Antwort, damit man sie auch ohne Farbe erkennt
const TAT=[[/^Angelegt/,'person'],[/^Anziehen/,'haken'],[/^Einsetzen/,'gemme'],[/^Aufheben/,'ablage'],[/^Noch nicht/,'uhr'],[/^(Verkaufen|Händler|Für Gold)/,'muenze'],[/^Mitnehmen/,'stern'],[/^Vielleicht verk/,'muenze'],[/^Vielleicht/,'wuerfel'],[/^(Behalten|Craften|Einpflanzen|Einmal)/,'hammer'],[/^(Zerlegen|Entzaubern)/,'teilen'],[/^(Erst|Preis|Unbekannt)/,'lupe'],[/^Spielen/,'karte'],[/^Vorsicht/,'warnung'],[/^Normale Gemme/,'gemme']];
const tatIkon=t=>ikon((TAT.find(([r])=>r.test(t||''))||[0,'kreuz'])[1]);

// Jede Waehrung hat ihre eigene Farbe und ihr eigenes Zeichen, damit man sie in einer langen Liste sofort findet
const DING={'raw-bloodstone':['gemme','#d0202c'],'bloodvial-of-komaki':['tropfen','#d0202c'],'bloodvial-of-eldra':['tropfen','#b5283f'],'bloodvial-of-rithva':['tropfen','#c9452a'],'bloodvial-of-sevira':['tropfen','#8f1d4a'],'crimson-iron':['hammer','#b4453c'],'sanguine-iron':['hammer','#d0202c'],'scarlet-hide':['schild','#a8503a'],'incurable-hide':['schild','#8a5a3c'],'vermilion-gold':['stern','#e0762e'],'auric-gold':['stern','#ffc22e'],divine:['stern','#ffc22e'],exalted:['stern','#ff8a1f'],chaos:['chaos','#a83fe0'],annul:['teilen','#5b6cff'],vaal:['tropfen','#d0202c'],regal:['stern','#2f96ff'],alch:['flamme','#7ac01e'],chance:['wuerfel','#12b5a4'],transmute:['plus','#3f7fe8'],aug:['plus','#9a5cf0'],scrap:['schild','#8393a3'],whetstone:['schwert','#d08a45'],etcher:['flamme','#c94fd0'],gcp:['gemme','#22b8e6'],bauble:['tropfen','#4fc6b4'],artificers:['hammer','#4a68f2'],wisdom:['lupe','#e2b04a'],mirror:['stern','#c9d6e0'],'fracturing-orb':['teilen','#e8457e'],'hinekoras-lock':['uhr','#5fd08a'],verisium:['hammer','#2a8fd6'],'exceptional-verisium':['hammer','#27c7d9'],'lesser-jewellers-orb':['gemme','#2fae5b'],'greater-jewellers-orb':['gemme','#e0a11c'],'perfect-jewellers-orb':['gemme','#ff5f7f'],'greater-regal-orb':['stern','#59aaff'],'greater-exalted-orb':['stern','#ff6a2a'],'greater-chaos-orb':['chaos','#c45cff'],'greater-orb-of-transmutation':['plus','#3fa8ff'],'greater-orb-of-augmentation':['plus','#c07bff']};
const RUNE=[[/glacial/,'flocke','#4fb6ff'],[/desert/,'flamme','#ff6a3d'],[/storm/,'blitz','#ffd021'],[/iron/,'schwert','#a9b6c2'],[/body/,'herz','#f0365e'],[/mind/,'tropfen','#4a6cff'],[/stone/,'schild','#b08a5a'],[/rebirth/,'herz','#34c76a'],[/inspiration/,'tropfen','#22c1d8'],[/resolve/,'schild','#d8a024'],[/robust/,'hammer','#e07b39'],[/adept/,'ziel','#a96bff'],[/vision/,'lupe','#46d9d2']];
const BUNT=['#ff5a50','#ff8a1f','#f2b705','#8bc220','#2bb75a','#12b5a4','#27b4e8','#3f7fe8','#6a66f5','#9a5cf0','#d04fd8','#f0457e','#c47a45','#5fa8a0'];
const hash=s=>[...String(s)].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
const dingArt=(id,fam)=>{id=String(id||'');if(DING[id])return DING[id];const sch=id.match(/^(.*)-shard$/);if(sch){const v={transmutation:'transmute',regal:'regal',chance:'chance',artificers:'artificers'}[sch[1]];if(v)return['teilen',DING[v][1]]}
 if(/-rune(-|$)/.test(id)||fam==='rune'){const z=RUNE.find(([r])=>r.test(id));if(z)return[z[1],z[2]]}const g=id.match(/^uncut-(support|skill|spirit)-gem-(\d+)/);if(g)return[g[1]==='spirit'?'stern':'gemme',{support:['#5fa0ff','#27b4e8','#12b5a4','#2bb75a','#f2b705'][Math.min(4,g[2]-1)],skill:['#6a66f5','#9a5cf0','#d04fd8','#f0457e'][Math.min(3,Math.floor(g[2]/6))],spirit:'#e9c46a'}[g[1]]];
 return[{zutat:'flamme',rune:'gemme',gemme:'gemme',karte:'karte',keim:'baum'}[fam]||'muenze',BUNT[hash(id)%BUNT.length]]};
const hell=h=>{const n=parseInt(h.slice(1),16);return((n>>16)*299+(n>>8&255)*587+(n&255)*114)/1000>165};
const dingKachel=(id,fam)=>{const [i,f]=dingArt(id,fam);return`<span class="ka bd k-x"${id?` data-bild="${String(id).replace(/[^\p{L}\d~-]/gu,'')}"`:''} style="--k:${f}${hell(f)?';color:#101012':''}">${ikon(i)}</span>`};
// Bild nach Namen: Gemmen, Basen, Einzigartige. Gibt es keins, bleibt das gezeichnete Symbol
const nameKachel=(n,i='stern',f='gold',zs='')=>`<span class="ka bd nb k-${f} ${zs}" data-bild="n:${esc(n)}">${ikon(i)}</span>`;
const SELT=o=>({einzig:'einzig',selten:'selten',magisch:'magisch'}[loot(o)]||'normal');
// Ein Ausruestungsteil mit dem Rahmen seiner Seltenheit
const teilKachel=(it,platz,zs='')=>nameKachel(`${it?.rein?.includes('#')?it.rein+'|':''}${it?.name||''}|${it?.basis||''}|${it?.rein||''}|platz:${platz||it?.slot||''}`,{waffe:'schwert',ring:'gemme',ring1:'gemme',ring2:'gemme',amulett:'gemme'}[platz]||'schild','teil',`r-${it?SELT(it):'normal'} ${zs}`);
const dunkler=(h,q=.62)=>'#'+[16,8,0].map(s=>Math.round((parseInt(h.slice(1),16)>>s&255)*q).toString(16).padStart(2,'0')).join('');

// Echte Bilder aus dem Spiel, sobald sie auf dem PC liegen. Bis dahin und ohne Bild bleibt das gezeichnete Symbol stehen
const BILD=new Map();const bildSetzen=e=>{const id=e.dataset.bild;e.removeAttribute('data-bild');if(!BILD.has(id))BILD.set(id,api.ruf('bild',id).catch(()=>null));BILD.get(id).then(u=>{if(!u)BILD.delete(id);if(!u||!e.isConnected)return;const i=new Image();i.alt='';i.src=u;i.onload=()=>{const z=e.querySelector('.zahl');e.replaceChildren(i,...(z?[z]:[]));e.classList.add('bild')}})};
const bilderSuchen=w=>{if(w.nodeType!==1)return;if(w.dataset.bild)bildSetzen(w);w.querySelectorAll('[data-bild]').forEach(bildSetzen)};
if(typeof MutationObserver!=='undefined')new MutationObserver(l=>{for(const m of l)m.addedNodes.forEach(bilderSuchen)}).observe(document.documentElement,{childList:true,subtree:true});
