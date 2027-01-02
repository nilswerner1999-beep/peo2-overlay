// Der Craft-Begleiter: Aus dem Zustand des Teils folgt, welche Sphaere jetzt dran ist, ob es sich noch lohnt und wann Schluss ist.
// Reihenfolge und Regeln nach dem Einsteiger-Guide von Livibee (youtube.com/watch?v=Tjq_v4Ce02k). Er liest nur, was F4 kopiert. Klicken muss man selbst
const C=require('./craft'),BA=require('./basis'),WS=require('./werkstatt');
const QM=it=>it.slot==='waffe'?(['Wand','Staff','Sceptre'].includes(WS.typVon(it))?'etcher':'whetstone'):'scrap';
const knochen=it=>(it.ilvl<=64?'gnawed-':'preserved-')+(it.slot==='waffe'||it.art==='Quiver'?'jawbone':['ring','amulett','guertel'].includes(it.slot)?'collarbone':'rib');
const zahlT=x=>x>=.1?`${Math.round(x*100)} %`:`${(x*100).toLocaleString('de-DE',{maximumFractionDigits:1})} %`;
// o: {g,ex,da,hoechst,stufe,ausgegeben,ich}
function stand(it,o){const {g,ex,da={},hoechst=50,stufe=90,ausgegeben=0,ich=true}=o;if(!it?.slot||/Einzigartig|Quest/.test(it.seltenheit||'')||it.unidentifiziert)return null;const r=C.art(it),n=(it.prae||0)+(it.suf||0),tab=WS.tabelle(it,g,ich);if(!tab)return null;
 const alle=[...tab.P,...tab.S],gut=alle.filter(x=>x.hat&&x.gut),chance=k=>Math.min(1,alle.filter(x=>x.gut&&!x.hat).reduce((a,x)=>a+(x.ch[k]||0),0)),frei=r==='rare'?Math.max(0,6-n):0,end=stufe>=65,entw=/[Ee]ntweiht/.test(it.roh||''),sockel=WS.sockelTeil(it),mx=sockel?BA.fassMax(it):0,fehltF=sockel?Math.max(0,mx-(it.fassungen||0)):0,leerF=sockel?Math.max(0,(it.fassungen||0)-BA.belegt(it)):0,q=it.qualitaet||0;
 // Essenz statt Hoheitlicher Sphaere: gibt sicher einen Wert, den das Teil noch nicht hat
 const es=WS.essenzen({...it,seltenheit:'Magisch',roh:''},g,{ex,da},ich).filter(e=>!e.hat&&e.v>0&&['klein','normal','gross'].includes(e.art)&&(e.hast||e.ex!==null&&e.ex<=Math.max(8,hoechst/2))).sort((a,b)=>b.v*(b.hast?1.2:1)-a.v*(a.hast?1.2:1))[0]||null;
 const mat=id=>id?{id,n:WS.name(id),ex:ex(id),hast:da[id]||0}:null,S=(k,t,z,id,x={})=>({k,t,z,mat:mat(id),...x}),knId=knochen(it);
 const schritte=[S('trans','Umwandlungssphäre','Weiß wird magisch, ein Wert','transmute'),S('aug','Aufwertungssphäre','Zweiter Wert auf ein magisches Teil','aug'),r==='rare'?S('selten','Selten gemacht','Mit Essenz oder Hoheitlicher Sphäre','regal'):es?S('selten',es.n,`Wird selten und gibt sicher: ${es.t}`,es.id):S('selten','Hoheitliche Sphäre','Magisch wird selten, ein Wert dazu','regal'),S('exalt','Erhabene Sphäre','Noch ein Wert, solange Platz ist','exalted'),S('knochen','Entweihen','Letzter Platz: aus drei Werten wählen',knId),sockel?S('quali','Qualität auf 20 %','Wirkt immer, ändert keine Werte',QM(it)):null,sockel?S('runen','Fassungen und Runen','Füllt, was dir noch fehlt',fehltF?'artificers':null):null].filter(Boolean);
 let jetzt=null,stop=null;const guteT=gut.map(x=>(it.mods||[]).find(m=>WS.norm(m.text)===WS.norm(x.t))?.text||x.t),vorher={trans:0,aug:1,selten:2,exalt:3,knochen:4,quali:5,runen:6},ab=!end&&n>=4;
 if(it.verderbt||it.gespiegelt)stop={art:'fertig',t:'Hier geht nichts mehr',z:'Das Teil ist verderbt oder gespiegelt.'};
 else if(r==='normal')jetzt='trans';
 else if(r==='magic'){if(n<2)jetzt='aug';else if(!gut.length)stop={art:'neu',t:'Neu anfangen',z:'Zwei Werte, und keiner hilft dir. Nimm die nächste weiße Basis, das kostet fast nichts.'};else jetzt='selten'}
 else if(gut.length<2&&n>=3)stop={art:'neu',t:'Hier aufhören',z:`${gut.length===1?'Nur ein Wert hilft':'Kein Wert hilft'} dir. Jede weitere Sphäre wäre Glücksspiel.`};
 else if(ausgegeben>=hoechst&&frei)stop={art:'kaufen',t:'Lieber kaufen',z:`Du hast schon etwa ${Math.round(ausgegeben)} Erhabene hineingesteckt. Dafür bekommst du ein fertiges Teil.`};
 else if(frei>1&&!ab)jetzt='exalt';else if(frei===1&&!ab)jetzt=entw?'exalt':'knochen';
 if(!jetzt&&!stop&&r==='rare'){if(sockel&&q<20)jetzt='quali';else if(fehltF||leerF)jetzt='runen';else stop={art:'fertig',t:'Fertig',z:gut.length>=4?'Starkes Teil. Anziehen oder verkaufen.':'Mehr lohnt sich an diesem Teil nicht.'}}
 const pos=jetzt?vorher[jetzt]:stop?.art==='fertig'?9:r==='magic'?2:3;for(const x of schritte){const p=vorher[x.k];x.stand=x.k===jetzt?'jetzt':p<pos&&(p<4||x.k==='knochen'&&(entw||frei===0||ab)||p>=5)?'fertig':'spaeter'}
 const akt=schritte.find(x=>x.k===jetzt)||null,ch=jetzt==='trans'||jetzt==='aug'||jetzt==='exalt'?chance('normal'):jetzt==='selten'?(es?1:chance('normal')):null;
 if(akt){akt.chance=ch;akt.tun=akt.mat?akt.mat.hast>0?`Du hast ${akt.mat.hast}`:akt.mat.ex===null?'Nicht in deiner Truhe':`Fehlt dir, ${akt.mat.ex<1?'unter 1 Erhabene':`ca. ${Math.round(akt.mat.ex)} Erhabene`}`:''}
 // Vor der ersten Sphaere: die Checkliste, so weit sie sich von selbst beantwortet
 const oben=alle.filter(x=>x.gut).slice(0,4),zu=oben.filter(x=>!x.st[0].geht),braucht=(it.erfordert?.stufe||0);
 const check=[{t:'Basis kannst du tragen',ok:braucht<=stufe,z:braucht<=stufe?'':`Erst ab Stufe ${braucht}`},{t:'Itemstufe reicht',ok:!end||it.ilvl>=65,z:zu.length?`Für die höchste Stufe von „${zu[0].t}“ bräuchte es ${zu[0].st[0].l}`:`Itemstufe ${it.ilvl}, alle guten Werte sind möglich`},{t:'Gesucht wird',ok:true,z:oben.map(x=>x.t.replace(/\((\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)\)/g,'$2')).slice(0,3).join(', ')},{t:'Material für den nächsten Schritt',ok:!akt?.mat||akt.mat.hast>0,z:akt?.mat?`${akt.mat.n}: ${akt.tun}`:''}];
 return{name:it.name,basis:it.basis,slot:it.slot,ilvl:it.ilvl,selt:it.seltenheit,n,gut:guteT,schritte,jetzt:akt,stop,chance:ch===null?null:zahlT(ch),ausgegeben:Math.round(ausgegeben*10)/10,hoechst,check}}
// Zustand fuer den Vergleich zwischen zwei F4
const bild=it=>({r:C.art(it),n:(it.prae||0)+(it.suf||0),q:it.qualitaet||0,f:it.fassungen||0,e:/[Ee]ntweiht/.test(it.roh||''),a:WS.angefertigt(it),w:(it.mods||[]).filter(m=>['P','S'].includes(m.art)).map(m=>(m.ref||m.text)+'|'+(m.level||0))});
const schluessel=it=>[it.slot,it.basisRein||it.basis,it.ilvl].join('|');
// Was wurde zwischen zwei Blicken benutzt? null, wenn es ein anderes Teil sein muss. Kennt nur Schritte nach vorn
// Welche Essenz war es? Der angefertigte Wert verraet sie
function essenzVon(it,o){const z=(it.roh||'').split(/\r?\n/),i=z.findIndex(x=>/^\{ [^}]*Angefertigt/.test(x)),t=i>=0?z[i+1]:null;if(!t)return null;const n=x=>WS.norm(x.replace(/\(([\d.]+)-([\d.]+)\)/g,'')),wert=parseFloat((t.match(/[\d.]+/)||[])[0]),l=WS.essenzen({...it,seltenheit:'Magisch',roh:''},o.g,o).filter(e=>['klein','normal','gross'].includes(e.art)&&WS.norm(e.t)===n(t));return(l.find(e=>{const m=e.t.match(/\(([\d.]+)-([\d.]+)\)/);return m&&wert>=+m[1]&&wert<=+m[2]})||l[0])?.id||null}
function benutzt(a,b,es,it){const R={normal:0,magic:1,rare:2},bleibt=a.w.filter(x=>b.w.includes(x)).length;if(R[b.r]<R[a.r])return null;if(bleibt<a.w.length-(a.r==='rare'&&b.r==='rare'?1:0))return null;if(a.r===b.r&&a.n===b.n&&a.q===b.q&&a.f===b.f&&bleibt===a.w.length)return[];const o=[];let n=a.n,r=a.r;
 if(r==='normal'&&b.r==='rare'&&b.n>=4&&!b.a){o.push('alch');n=4;r='rare'}if(r==='normal'&&b.r!=='normal'){o.push('transmute');n=1;r='magic'}if(r==='magic'&&b.r==='magic'&&b.n>n){o.push('aug');n++}if(r==='magic'&&b.r==='rare'){if(n<2&&b.n>n+1){o.push('aug');n++}o.push(b.a&&!a.a&&es?es:'regal');n++;r='rare'}
 if(r==='rare'&&b.r==='rare'){if(b.e&&!a.e){o.push(knochen(it));n++}if(b.n===a.n&&a.r==='rare'&&bleibt===a.w.length-1&&!(b.e&&!a.e))o.push('chaos');while(n<b.n&&o.length<9){o.push('exalted');n++}}
 if(b.q>a.q)for(let i=0;i<Math.ceil((b.q-a.q)/5);i++)o.push(QM(it));for(let i=a.f;i<b.f;i++)o.push('artificers');return o}
// Ein Punkt im Verlauf: wie gut das Teil jetzt ist und was hoechstens noch drin waere, beides in Prozent vom besten denkbaren Teil
function punkt(it,g,ich=true){const tab=WS.tabelle(it,g,ich);if(!tab)return null;const mods=(it.mods||[]).filter(m=>['P','S'].includes(m.art)),zu=x=>mods.find(m=>WS.norm(m.text)===WS.norm(x.t)),top=(l,n)=>l.slice(0,Math.max(0,n)).reduce((a,x)=>a+x.v,0),ideal=top(tab.P,3)+top(tab.S,3);if(!(ideal>0))return null;
 const hab=[...tab.P,...tab.S].filter(x=>x.hat).reduce((a,x)=>{const s=zu(x)?.level;return a+x.v*(s?Math.max(.3,1-(s-1)/Math.max(1,x.st.length)*.8):.7)},0),fest=!!(it.verderbt||it.gespiegelt),frei=s=>fest?0:3-(s==='P'?it.prae||0:it.suf||0),mehr=['P','S'].reduce((a,s)=>a+top(tab[s].filter(x=>!x.hat),frei(s)),0),p=v=>Math.round(Math.min(1,v/ideal)*100);
 const gut=new Set([...tab.P,...tab.S].filter(x=>x.hat&&x.gut).map(x=>WS.norm(x.t)));return{jetzt:p(hab),max:Math.max(p(hab),p(hab+mehr)),werte:mods.map(m=>({k:(m.ref||m.text)+'|'+(m.level||0),t:m.text,gut:gut.has(WS.norm(m.text))}))}}
// Was kam dazu, was fiel weg?
function schritt(a,b,ids,ex){const neu=b.werte.filter(x=>!a?.werte.some(y=>y.k===x.k)),weg=(a?.werte||[]).filter(x=>!b.werte.some(y=>y.k===x.k));return{...b,ids,ex,neu:neu.map(({t,gut})=>({t,gut})),weg:weg.map(x=>x.t)}}
module.exports={punkt,schritt,essenzVon,stand,bild,schluessel,benutzt};
