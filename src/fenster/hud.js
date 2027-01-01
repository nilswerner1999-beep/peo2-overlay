// Die schmale Zeile ueber dem Erfahrungsbalken. Stufe und Erfahrung bleiben stehen. Karte und Zeit zeigen sich nur am Anfang und am Ende, der Boss nur im Kampf
const $=s=>document.querySelector(s),esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));let o=null,kurz=0,was='';const KURZ=25e3;
const mm=ms=>{const s=Math.max(0,Math.floor(ms/1000));return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`},sek=ms=>(ms/1000).toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1})+' s',pz=x=>(x*100).toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1});
function tick(){const r=o?.reise,k=o?.karte||r;if(!k||o.leiter)return;const lauf=k.seit?Date.now()-k.seit:0,z=$('#z'),bz=$('#bz'),az=$('#az');if(z)z.textContent=mm(k.fertig||(k.zeit||0)+lauf);if(az)az.textContent=(m=>`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')} Std.`)(Math.floor((r.aktMs+lauf)/6e4));if(bz&&o.boss){const ms=o.boss.seit?(o.boss.ende||Date.now())-o.boss.seit:0;bz.textContent=ms?sek(ms):'';
  // Die letzten fuenf Sekunden vor deiner Bestzeit leuchtet die Uhr
  $('#b').classList.toggle('eng',!o.boss.ende&&o.boss.best>7000&&ms>o.boss.best-5000&&ms<o.boss.best)}
 // Wer die Uhr nicht dauernd will, sieht Ort und Zeit nur am Anfang
 $('#k').classList.toggle('weg',!!o.boss||o.uhr==='aus'||o.uhr==='kurz'&&Date.now()>kurz);$('#s').classList.toggle('boss',!!o.boss)}
// Der Craft-Plan malt sich nur neu, wenn sich etwas geaendert hat. Was gerade fertig wurde, hakt sich sichtbar ab
let planWar='',planFertig=[];function plan(L){const d=o.leiter,k=JSON.stringify(d);document.body.classList.toggle('ruhig',!!o.ruhig);if(k===planWar&&!L.hidden&&!L.classList.contains('raus'))return;const erst=L.hidden||L.classList.contains('raus')||!planWar,da=d.schritte.filter(x=>x.stand==='fertig').map(x=>x.k);
 L.hidden=false;L.className='';L.innerHTML=leiterHtml(d,false,o.taste);if(!erst)for(const x of da)if(!planFertig.includes(x))L.querySelector('.l-'+x)?.classList.add('eben');planWar=k;planFertig=da;void L.offsetWidth;L.className=erst?'auf':'neu'}
// Steht schon dasselbe da, bleibt es stehen. So gleiten Balken und nichts flackert
const setz=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}};
function erf(x){const e=$('#x');setz(e,`<span>Stufe <b>${o.stufe}</b></span>${x?`<b class="pz"></b>${x.neu?'<b class="plus"></b>':''}`:''}`);$('#xl').hidden=!x;if(x){$('#xl u').style.setProperty('--p',x.p*100+'%');e.querySelector('.pz').textContent=pz(x.p)+' %';const n=e.querySelector('.plus');if(n)n.textContent=`+${pz(x.neu)} %`}}
function mal(){const h=$('#h'),L=$('#l');document.documentElement.style.setProperty('--z',o?.z||1);if(o?.leiter){h.classList.add('zu');plan(L);return}L.hidden=true;planWar='';document.body.classList.toggle('ruhig',!!o?.ruhig);if(!o?.karte&&!o?.reise){h.classList.add('zu');return}h.classList.remove('zu');const r=o.reise,k=o.karte||r,neu=k.name+'|'+!!k.fertig+'|'+!!r;const K=$('#k'),weg=K.classList.contains('weg');
 if(neu!==was){was=neu;kurz=Date.now()+KURZ;K.className=(r?'reise ':k.fertig?'fertig ':'')+'neu'+(weg?' weg':'')}
 setz(K,`${r?`<span class="ak">${[1,2,3,4,5,6].map(a=>`<a class="${a<r.akt?'f':a===r.akt?'j':''}"></a>`).join('')}</span>`:ikon(k.fertig?'haken':'karte')}<span class="n">${esc(k.name)}</span><b id="z"></b>`);erf(o.xp);
 const s=$('#s'),n=o.serie||0,x=o.xp;let c='weg',t='';if(r){if(r.lohn){c='lohn';t=`${ikon('stern')}<b>${esc(r.lohn.bonus)}</b>${r.lohn.mehr?`<em>+${r.lohn.mehr}</em>`:''}`}else if(r.warn){c='warn';t=`${ikon('warnung')}<b>${r.warn.leicht?'Zu leicht':'Zu schwer'}</b><em>${r.warn.p} % Erfahrung</em>`}else if(r.geholt){c='da';t=`${ikon('haken')}<b>Alles geholt</b>`}else if(r.aktMs>6e4){c='';t=`${ikon('uhr')}<em>Akt ${r.akt}</em><b id="az"></b>`}}
  else if(x?.karten){c='';t=`${ikon('ziel')}<em>noch</em><b>${x.karten}</b><em>${x.karten===1?'Karte':'Karten'}</em>`}else if(n>1){c=n>=10?'heiss':'';t=`${ikon('schild')}<b>${n}</b><em>ohne Tod</em>`}else if(o.schnitt){c='';t=`${ikon('uhr')}<em>Schnitt</em><b>${mm(o.schnitt)}</b>`}
 s.className=c;setz(s,t);
 const b=$('#b');b.classList.toggle('weg',!o.boss);if(o.boss)setz(b,`${ikon('schwert')}<span class="n">${esc(o.boss.name||'Boss')}</span>${o.boss.best?`<em>Bestzeit ${sek(o.boss.best)}</em>`:''}<b id="bz"></b>`);tick()}
api.auf('hud',d=>{if(d?.raus){$('#l').className='raus';return}o=d;mal()});setInterval(tick,200);
