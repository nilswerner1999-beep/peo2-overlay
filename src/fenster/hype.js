// Die Show. Klicks gehen durch, das Fenster ist nur da, solange etwas zu sehen ist
const $=s=>document.querySelector(s),M=$('#m'),B=document.body,cv=$('#c'),x=cv.getContext('2d'),esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const FARBEN={glut:['#ffb300','#ff3d1f','#fff1c9'],blut:['#ff5a50','#d0002a','#ffe0dc'],blitz:['#5ec8ff','#3a55ff','#eefaff'],leben:['#ff4f79','#c01550','#ffe6ee'],gold:['#ffd60a','#ff8a00','#fffbe0'],eis:['#7ff0e6','#1c86f2','#f0ffff'],lila:['#cf8bff','#6e2bf0','#f8ecff'],gruen:['#6dff8f','#0a9a52','#efffee']};
let teile=[],ringe=[],lauf=null,letzt=0,W=0,H=0,ruhig=false,ton=1;const schlange=[];let an=null;
const gr=()=>{W=innerWidth;H=innerHeight;const q=Math.min(1,1500/W);cv.width=W*q;cv.height=H*q;x.setTransform(q,0,0,q,0,0)};addEventListener('resize',gr);gr();
// Funken: schnelle Striche mit Schwerkraft, dazu Druckwellen
function knall(cx,cy,n,f,wucht){if(ruhig)return;for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(.25+Math.random()**2*1.5)*wucht;teile.push({x:cx+Math.cos(a)*40,y:cy+Math.sin(a)*14,vx:Math.cos(a)*v*1.7,vy:Math.sin(a)*v*.8-.12*wucht,l:0,m:420+Math.random()*900,d:1+Math.random()*2.8,f:f[i%3]})}ringe.push({x:cx,y:cy,l:0,m:520,r:W*.34*Math.min(1.3,wucht),f:f[0]});if(wucht>1)ringe.push({x:cx,y:cy,l:-110,m:620,r:W*.42,f:f[1]});los()}
function los(){if(!lauf){letzt=performance.now();lauf=requestAnimationFrame(takt)}}
function takt(t){const d=Math.min(40,t-letzt);letzt=t;x.clearRect(0,0,W,H);x.globalCompositeOperation='lighter';
 for(const r of ringe){r.l+=d;if(r.l<0)continue;const q=r.l/r.m,e=1-(1-q)**3;x.beginPath();x.ellipse(r.x,r.y,r.r*e,r.r*e*.34,-.04,0,7);x.strokeStyle=r.f;x.globalAlpha=Math.max(0,1-q)*.75;x.lineWidth=14*(1-q)+1;x.stroke()}ringe=ringe.filter(r=>r.l<r.m);
 for(const p of teile){p.l+=d;p.vy+=d*.0011;p.vx*=.985;p.vy*=.99;const ox=p.x,oy=p.y;p.x+=p.vx*d;p.y+=p.vy*d;x.beginPath();x.moveTo(ox-p.vx*16,oy-p.vy*16);x.lineTo(p.x,p.y);x.strokeStyle=p.f;x.globalAlpha=Math.max(0,1-p.l/p.m);x.lineWidth=p.d;x.stroke()}teile=teile.filter(p=>p.l<p.m);x.globalAlpha=1;
 if(teile.length||ringe.length)lauf=requestAnimationFrame(takt);else{lauf=null;x.clearRect(0,0,W,H);fertig()}}
// Klaenge entstehen hier, ohne Dateien: tiefer Schlag, Rauschen, heller Nachhall
let ac=null;function klang(stufe,hell){if(!ton)return;ac??=new AudioContext();const t=ac.currentTime+.05,g=ac.createGain();g.gain.value=ton*.16;g.connect(ac.destination);
 const o=ac.createOscillator(),og=ac.createGain();o.frequency.setValueAtTime(150+stufe*10,t);o.frequency.exponentialRampToValueAtTime(34,t+.42);og.gain.setValueAtTime(1,t);og.gain.exponentialRampToValueAtTime(.001,t+.55+stufe*.1);o.connect(og).connect(g);o.start(t);o.stop(t+1);
 const l=ac.sampleRate*.35,b=ac.createBuffer(1,l,ac.sampleRate),q=b.getChannelData(0);for(let i=0;i<l;i++)q[i]=(Math.random()*2-1)*(1-i/l)**3;const r=ac.createBufferSource(),f=ac.createBiquadFilter(),rg=ac.createGain();r.buffer=b;f.type='lowpass';f.frequency.value=1400+stufe*700;rg.gain.value=.5;r.connect(f).connect(rg).connect(g);r.start(t);
 if(hell)[0,.07,.14,.21].slice(0,1+stufe).forEach((d,i)=>{const s=ac.createOscillator(),sg=ac.createGain();s.type='triangle';s.frequency.value=440*[1,1.25,1.5,2][i];sg.gain.setValueAtTime(0,t+.12+d);sg.gain.linearRampToValueAtTime(.32,t+.14+d);sg.gain.exponentialRampToValueAtTime(.001,t+.75+d);s.connect(sg).connect(g);s.start(t+.12+d);s.stop(t+1+d)})}
const fertig=()=>{if(!an&&!schlange.length&&!lauf&&!kAn)api.ruf('hypeWeg')};
function zeig(h){an=h;B.className=(ruhig?'ruhig ':'')+h.farbe;const T=[...window.hypeText(h.titel)],g=Math.min([0,74,92,112,136][h.stufe],W*.92/(T.length*.62));M.style.setProperty('--g',g+'px');
 M.innerHTML=`<div class="hieb"></div><div class="t">${T.map((c,i)=>`<b style="--i:${i}">${c===' '?'&nbsp;':esc(c)}</b>`).join('')}</div>${h.gross?`<div class="z">${esc(h.gross)}</div>`:''}${h.werte?.length?`<div class="w">${h.werte.map(([k,w],i)=>`<div style="--i:${i}"><b>${esc(w)}</b><small>${esc(k)}</small></div>`).join('')}</div>`:''}<div class="u">${esc(h.unter)}</div>${h.rekord?`<div class="r">${esc(h.rekord)}</div>`:''}`;
 M.className='da'+(ruhig?'':' bebt');const f=FARBEN[h.farbe],cy=H*.42;setTimeout(()=>knall(W/2,cy,[0,26,54,100,170][h.stufe],f,[0,.55,.75,1,1.35][h.stufe]),90);if(h.stufe>=4)[420,700].forEach((ms,i)=>setTimeout(()=>knall(W*(i?.68:.32),cy-30,46,f,.7),ms));if(h.rekord)setTimeout(()=>knall(W/2+Math.min(590,W*.46)*.86,cy-70,26,f,.45),900);klang(h.stufe,!['blut','leben'].includes(h.farbe));
 setTimeout(()=>{M.className='da ab';setTimeout(()=>{M.className='';M.innerHTML='';an=null;const n=schlange.shift();n?zeig(n):fertig()},360)},h.dauer||[0,1900,2300,2900,3500][h.stufe])}
api.auf('zeig',h=>{if(an){schlange.push(h);schlange.sort((a,b)=>b.stufe-a.stufe);schlange.length=Math.min(schlange.length,2)}else zeig(h)});
// Combo am Rand
let kAn=false,kZeit=null,rang='';const KF={D:'eis',C:'eis',B:'blitz',A:'lila',S:'gold',SS:'glut',SSS:'glut'};
api.auf('stand',s=>{const k=$('#k');if(!s||!s.rang){clearTimeout(kZeit);kZeit=setTimeout(()=>{k.classList.remove('da');rang='';setTimeout(()=>{kAn=false;fertig()},340)},s?1200:60);return}
 clearTimeout(kZeit);kAn=true;if(s.rang!==rang){rang=s.rang;const f=FARBEN[KF[rang]];['--a','--b','--c'].forEach((n,i)=>k.style.setProperty(n,f[i]));const r=$('#rg');r.textContent=rang;r.classList.remove('neu');void r.offsetWidth;r.classList.add('neu');if(rang[0]==='S')knall(W-110,H*.08+50,26+rang.length*14,f,.4)}
 $('#sz').textContent=s.n||`${s.p} %`;$('#sl').textContent=s.n?`Schaden, ${s.p} % vom Boss`:'vom Boss am Stück';k.classList.add('da')});
api.auf('hypeArt',o=>{ruhig=o.ruhig;ton=o.ton});window.hypeText=t=>window.Ue?window.Ue(t):t;
