// Zeigt das Overlay auf Englisch. Gerechnet wird weiter mit den deutschen Texten, uebersetzt wird erst beim Anzeigen.
// {s} setzt ein Mehrzahl-s, wenn dort etwas steht, {x} laesst das Stueck weg.
// Spieltexte kommen aus den amtlichen Spieldaten (englisch-spiel.json), eigene Texte aus englisch-texte.json. {} ist ein Platzhalter.
(function(raus){
const ZAHL=/[+-]?\d+(?:[.,]\d+)*(?:\((?:-?\d+(?:[.,]\d+)?)-(?:-?\d+(?:[.,]\d+)?)\))?|[+-]?\((?:-?\d+(?:[.,]\d+)?)[-–](?:-?\d+(?:[.,]\d+)?)\)/g;
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
// 1.234,5 wird 1,234.5
const zahl=s=>s.replace(/(?<![\d.,])\d{1,3}(?:\.\d{3})+(?![\d.])(?:,\d+)?/g,x=>x.replace(/[.,]/g,c=>c==='.'?',':'.')).replace(/(?<![\d.,])(\d+),(\d+)(?![\d,])/g,(m,a,b)=>/^[1-9]\d{0,2}$/.test(a)&&b.length===3?m:a+'.'+b).replace(/(\d) %/g,'$1%').replace(/„/g,'“').replace(/“([^“”]*)“/g,'“$1”');
function bau(texte,spiel,mehr){
 const voll=new Map(),vorl=new Map(),muster=[],merk=new Map();
 const k=s=>s.replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
 for(const q of [spiel.klassen,spiel.orte,spiel.baum,spiel.namen,mehr||{}])for(const d in q)voll.set(k(d),q[d]);
 for(const d in spiel.texte)vorl.set(k(d).toLowerCase(),spiel.texte[d]);
 // Laengere Texte werden auch Satz fuer Satz gemerkt, denn manche Seiten zeigen nur den ersten oder haengen etwas an
 const SATZ=/(?<=(?<!\bca|\babout)[.!?]) +(?=[A-ZÄÖÜ„“\d])/;
 for(const d in texte){const n=k(d);if(!n.includes('{}')){voll.set(n,texte[d]);const a=n.split(SATZ),b=texte[d].split(SATZ);if(a.length>1&&a.length===b.length)a.forEach((x,i)=>{if(!voll.has(x))voll.set(x,b[i])});if(/#/.test(n))vorl.set(n.toLowerCase(),texte[d]);continue}const t=n.split('{}');muster.push({r:new RegExp('^'+t.map(esc).join('(.*?)')+'$','s'),fest:t.reduce((a,x)=>x.length>a.length?x:a,'').trim(),n:t.join('').replace(/\s/g,'').length,en:texte[d]})}
 muster.sort((a,b)=>b.n-a.n);
 const spielText=s=>{const w=s.match(ZAHL)||[],e=vorl.get(s.replace(ZAHL,'#').toLowerCase());if(e===undefined)return null;let i=0;if(/#[a-e]\b/.test(e))return e.replace(/#([a-e])/g,(_,c)=>zahl(w[c.charCodeAt(0)-97]??''));return e.replace(/#/g,()=>zahl(w[i++]??''))};
 // null = nicht uebersetzbar
 const nurZeichen=s=>!/[A-Za-zÄÖÜäöüß]{2}/.test(s);
 function kern(s,tief){if(nurZeichen(s))return zahl(s);if(merk.has(s))return merk.get(s);let e=voll.get(s);if(e===undefined)e=spielText(s);
  // Am Satzanfang gross geschrieben, in der Liste klein
  if(e==null&&/^[A-ZÄÖÜ][a-zäöü]/.test(s)){const x=voll.get(s[0].toLowerCase()+s.slice(1));if(x)e=x[0].toUpperCase()+x.slice(1)}
  // Erst die Vorlagen, bei denen auch jede Luecke bekannt ist. Bleibt ein Name offen, gilt die laengste passende Vorlage erst, wenn nichts Besseres da ist
  let offen=null;if(e==null&&tief<6){for(const m of muster){if(m.fest&&!s.includes(m.fest))continue;const t=s.match(m.r);if(!t)continue;let un=0;const aus=[];for(let i=1;i<t.length;i++){const x=k(t[i]);if(x&&x.length>1&&kern(x,tief+1)==null)un=/[.!?] +\S/.test(x)||m.n<5?2:Math.max(un,1);aus.push(wort(t[i],tief+1))}
   if(un===2||un&&offen!=null)continue;let i=0;const r=m.en.replace(/\{([sx]?)\}/g,(_,a)=>{const x=aus[i++]??'';return a==='s'?(x.trim()?'s':''):a==='x'?'':x});if(un)offen=r;else{e=r;break}}}
  if(e==null&&tief<6)e=teile(s,tief+1);if(e==null)e=offen;if(e!=null)merk.set(s,e);return e??null}
 // Unbekannter Satz: an Satzenden, Zeilen, Anfuehrungszeichen und Aufzaehlungen trennen. Gilt nur, wenn jedes Stueck bekannt ist
 function teile(s,tief){let m=s.match(/^„([^„“]*)“([.,:!?]?)$/);if(m)return'“'+wort(m[1],tief)+'”'+m[2];m=s.match(/^\((.*)\)$/s);if(m){const x=kern(m[1],tief);return x==null?null:`(${x})`}
  m=s.match(/^(.*?)([.:,;!?…]+)$/s);if(m&&m[1]&&!/[.!?] +[A-ZÄÖÜ„\d]/.test(m[1])){const x=kern(m[1],tief);if(x!=null)return x+m[2]}m=s.match(/^([+−-]?[\d.,]+ ?%|[+\-−–•·×✓✔→›]|[+−-]?\d+[.)]?×?|[+−-]?[\d.,]+)\s+(.*)$/s);if(m){const x=kern(m[2],tief);if(x!=null)return zahl(m[1])+' '+x}
  for(const [r,en] of [[/(?<=(?<!\bca|\bPhys|\bzusätzl)[.!?]) +(?=[A-ZÄÖÜ„\d])/,' '],[/\n/,'\n'],[/ · /,' · '],[/: /,': '],[/; /,'; '],[/, /,', '],[/ und /,' and '],[/ oder /,' or '],[/ \+ /,' + '],[/ › /,' › '],[/ statt /,' instead of '],[/ \/ /,' / '],[/ (?=\()/,' ']]){const l=s.split(r);if(l.length<2)continue;const o=l.map(x=>x?kern(x.trim(),tief):'');if(o.every(x=>x!=null))return o.join(en);
   // Mehrere Saetze: bekannte uebersetzen, der Rest bleibt stehen
   if(tief===1&&en===' '&&r.source.startsWith('(?<=')&&o.some((x,i)=>x!=null&&/[A-Za-zÄÖÜäöü]{3}/.test(l[i])))return o.map((x,i)=>x??l[i]).join(en)}
  return null}
 function wort(s,tief=0){const v=s.match(/^\s*/)[0],n=s.slice(v.length).match(/\s*$/)[0],c=k(s);if(!c)return s;const e=kern(c,tief);return v+(e==null?c:e)+n}
 const t=s=>{const r=wort(String(s));return r};t.kennt=s=>kern(k(s),0)!=null;t.muster=muster;let rueck=null;t.zurueck=n=>{rueck??=new Map(Object.entries(spiel.namen).map(([d,e])=>[e,d]));return rueck.get(n)??n};return t}
// Im Fenster: alles, was ins Bild kommt, wird uebersetzt
function fenster(t){const ATT=['title','placeholder','aria-label','data-tt'],fertig=new WeakMap();const AUS=new Set(['SCRIPT','STYLE','TEXTAREA']);
 const text=n=>{const d=n.data;if(!d||fertig.get(n)===d)return;const p=n.parentElement;if(p&&(AUS.has(p.tagName)||p.closest('[data-roh]')))return;if(p?.tagName==='OPTION'&&!p.hasAttribute('value'))p.setAttribute('value',d.trim());const e=t(d);window.Sprache.fehlt?.(d,e);fertig.set(n,e);if(e!==d)n.data=e};
 const marke=e=>{for(const a of ATT){const v=e.getAttribute?.(a);if(v&&e['_ü'+a]!==v){const x=t(v);window.Sprache.fehlt?.(v,x);e['_ü'+a]=x;if(x!==v)e.setAttribute(a,x)}}};
 const baum=w=>{if(w.nodeType===3)return text(w);if(w.nodeType!==1&&w.nodeType!==11)return;if(w.nodeType===1)marke(w);const g=document.createTreeWalker(w,5);let n;while(n=g.nextNode())n.nodeType===3?text(n):marke(n)};
 const d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');Object.defineProperty(Element.prototype,'innerHTML',{...d,set(h){d.set.call(this,h);if(this.tagName!=='TEMPLATE')baum(this)}});
 new MutationObserver(l=>{for(const m of l){if(m.type==='characterData')text(m.target);else if(m.type==='attributes')marke(m.target);else for(const n of m.addedNodes)baum(n)}}).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATT});
 document.documentElement.lang='en';baum(document.documentElement)}
raus({bau,fenster})})(x=>{if(typeof module!=='undefined'&&module.exports)module.exports=x;else window.Sprache=x});
