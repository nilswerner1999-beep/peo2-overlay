// Klick oeffnet die Leiste, Ziehen verschiebt das Symbol. Bei einer Meldung wird daraus die Insel
const s=document.getElementById('s'),n=document.getElementById('n'),I=document.getElementById('i'),B=document.body;let p=null,zog=false;
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
s.onpointerdown=e=>{if(e.button)return;p={x:e.screenX,y:e.screenY};zog=false;s.setPointerCapture(e.pointerId);api.ruf('ziehen','los')};
s.onpointermove=e=>{if(!p)return;if(Math.hypot(e.screenX-p.x,e.screenY-p.y)>5)zog=true;if(zog)api.ruf('ziehen','mit')};
s.onpointerup=()=>{if(!p)return;p=null;if(zog)api.ruf('ziehen','ende');else api.ruf('auf')};
let nAlt=null;api.auf('stand',d=>{B.classList.remove('da');void s.offsetWidth;B.classList.add('da');setTimeout(()=>B.classList.remove('da'),500);if(d.n!==nAlt){nAlt=d.n;n.classList.remove('neu');void n.offsetWidth;n.classList.add('neu')}n.hidden=!d.n;n.textContent=d.n;s.title=d.n?`${d.n} Hinweise, klicken zum Öffnen`:'Leiste öffnen'});
const FA={stern:'gold',haken:'gruen',warnung:'rot',uhr:'blau',ziel:'orange',muenze:'gold'};
const $z=ms=>{document.getElementById('zeit')?.remove();if(!ms)return;const e=document.createElement('i');e.id='zeit';e.style.setProperty('--d',ms+'ms');s.append(e)};
const funken=()=>{if(B.classList.contains('ruhig'))return;for(let i=0;i<22;i++){const f=document.createElement('i');f.className='funke';f.style.cssText=`left:200px;top:38px;background:${['#ffd60a','#32d65c','#5eb0ff','#ff4f79'][i%4]};--x:${Math.round((Math.random()-.5)*380)}px;--y:${Math.round(Math.random()*130-20)}px;--r:${Math.round(Math.random()*500)}deg`;B.append(f);setTimeout(()=>f.remove(),1300)}};
api.auf('insel',m=>{B.classList.remove('feier');if(!m){B.classList.remove('offen');s.style.height='';setTimeout(()=>{if(!B.classList.contains('offen')){B.classList.remove('rechts','mitte');I.innerHTML='';$z(0);s.style.removeProperty('--u');s.style.removeProperty('--u2')}},400);return}
 I.innerHTML=`${kachel(m.art||'haken',FA[m.art]||'blau')}<b>${esc(m.t)}</b><span>${esc(m.z)}</span>${m.l?.length?`<ul>${m.l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}`;$z(m.ms);{const [u,v]={stern:['#ffb300','#ff4f79'],warnung:['#ff453a','#a83fe0'],uhr:['#1c86f2','#3fd6cf'],ziel:['#ff8a1f','#ff4f79'],muenze:['#ffc22e','#32d65c']}[m.art]||['#1fae49','#1c86f2'];s.style.setProperty('--u',u);s.style.setProperty('--u2',v)}B.classList.toggle('rechts',m.seite==='rechts');B.classList.toggle('mitte',m.seite==='mitte');
 void s.offsetWidth;B.classList.add('offen');s.style.height=Math.max(62,Math.min(198,I.offsetHeight+2))+'px';if(m.feier){B.classList.add('feier');setTimeout(funken,260)}});
api.auf('aussehen',x=>B.classList.toggle('ruhig',!x.bewegung));
