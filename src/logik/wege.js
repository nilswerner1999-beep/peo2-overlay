// Ziel, Simulator und Wegvergleich fuers Craften. Eine Rechnung fuer alles: dieselben Werte und Haeufigkeiten wie in der Werkstatt.
// GGG veroeffentlicht keine Haeufigkeiten, alle Chancen sind also Schaetzungen. Beim Entweihen zaehlen nur die normalen Werte
const WS=require('./werkstatt'),C=require('./craft'),SM=require('./schmieden');
const ID={trans:['transmute','greater-orb-of-transmutation','perfect-orb-of-transmutation'],aug:['aug','greater-orb-of-augmentation','perfect-orb-of-augmentation'],regal:['regal','greater-regal-orb','perfect-regal-orb'],exalt:['exalted','greater-exalted-orb','perfect-exalted-orb'],chaos:['chaos','greater-chaos-orb','perfect-chaos-orb']};
// Mindestlevel der Werte je Sorte. Unter diesem Level des Teils geht die Sorte gar nicht
const MINL={trans:[0,44,70],aug:[0,44,70],regal:[0,35,50],exalt:[0,35,50],chaos:[0,35,50]};
const FAMILIE=Object.fromEntries(Object.entries(ID).flatMap(([k,l])=>l.map((id,i)=>[id,[k,i]])));
const OMEN={P:{exalt:'omen-of-sinistral-exaltation',annul:'omen-of-sinistral-annulment'},S:{exalt:'omen-of-dextral-exaltation',annul:'omen-of-dextral-annulment'}};
const key=x=>x.s+'|'+WS.norm(x.t);
const wuerfel=(s=7)=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const knochen=it=>(it.ilvl<=64?'gnawed-':'preserved-')+(it.slot==='waffe'||it.art==='Quiver'?'jawbone':['ring','amulett','guertel'].includes(it.slot)?'collarbone':'rib');
const leer=it=>({...it,mods:[],runen:[],prae:0,suf:0,seltenheit:'Normal',roh:'',verderbt:false,gespiegelt:false});
// ---- Alle Werte einer Basis, fertig zum Wuerfeln
function feld(it,g,ich=true){const tab=WS.tabelle(leer(it),g,ich);if(!tab)return null;const G=[...tab.P,...tab.S].map((x,i)=>{const st=x.st.filter(y=>y.geht),max=Math.max(0,...st.map(y=>y.l)),l=st.map(y=>({r:y.r,l:y.l,w:y.w,ok:y.l>=max*.5,t:y.t}));return{i,k:key(x),s:x.s,t:x.t,v:x.v,gut:x.gut,l}}).filter(x=>x.l.length);G.forEach((x,i)=>x.i=i);
 // Je Mindestlevel vorgerechnet. Die hoechste Stufe einer Art bleibt immer im Topf
 const je=new Map();const topf=min=>{let t=je.get(min);if(!t){t=G.map(x=>{let l=x.l.filter(y=>y.l>=min);if(!l.length)l=[x.l[0]];return{l,w:l.reduce((a,y)=>a+y.w,0),ok:l.reduce((a,y)=>a+(y.ok?y.w:0),0)}});je.set(min,t)}return t};return{G,topf,ilvl:it.ilvl}}
// Was waere ein gutes Ziel fuer dieses Teil? Die wertvollsten Werte, hoechstens drei je Seite
function vorschlag(F,stufe=90){const gut=s=>F.G.filter(x=>x.s===s&&x.gut&&x.v>0).sort((a,b)=>b.v-a.v).slice(0,3);let l=[...gut('P').slice(0,2),...gut('S')];if(l.length<2)l=F.G.filter(x=>x.v>0).sort((a,b)=>b.v-a.v).slice(0,3);return{keys:l.map(x=>x.k),muss:[],n:Math.max(1,Math.min(stufe>=65?3:2,l.length))}}
function zielRein(z,F,stufe){const da=new Set(F.G.map(x=>x.k)),keys=(z?.keys||[]).filter(k=>da.has(k));if(!keys.length)return vorschlag(F,stufe);const muss=(z.muss||[]).filter(k=>keys.includes(k));return{keys,muss,n:Math.max(1,muss.length,Math.min(6,keys.length,z.n||3))}}
// ---- Zustand des Teils
function zustand(it,F){const r={normal:0,magic:1,rare:2}[C.art(it)]??2,mods=(it.mods||[]).filter(m=>['P','S'].includes(m.art)),m=[];const zeilen=it.roh?.split(/\r?\n/)||[];
 // Doppelwerte stehen in zwei Zeilen, zaehlen aber als einer: nach Kopfzeile zusammenfassen
 const g=[];for(const x of mods){const a=g.at(-1),k=x.art+'|'+(x.gruppe||x.ref||x.text)+'|'+(x.level||0);if(a&&x.gruppe&&a.k===k)a.l.push(x);else g.push({k,s:x.art,l:[x]})}
 for(const x of g){const t=x.l.flatMap(y=>WS.norm(y.text).split(' und ')).sort().join('|'),f=F.G.find(y=>y.s===x.s&&y.k.slice(2).split(' und ').sort().join('|')===t),rang=x.l[0].level,ti=f&&(f.l.find(y=>y.r===rang)||f.l.at(-1)),kopf=x.l[0].teil?.find?.(z=>/^\{/.test(z)&&z.includes(`"${x.l[0].name||'\u0000'}"`))||'';m.push({i:f?f.i:-1,s:x.s,ok:f?(rang?rang<=Math.max(...f.l.filter(y=>y.ok).map(y=>y.r),0):true):false,fx:!!x.l[0].bruechig,cr:/Angefertigt|Crafted/.test(kopf),en:/[Ee]ntweiht|Desecrated/.test(kopf),t:x.l.map(y=>y.text).join(' und '),st:rang||null,von:f?Math.max(...f.l.map(y=>y.r)):null})}
 for(const s of ['P','S'])for(let n=m.filter(x=>x.s===s).length;n<(s==='P'?it.prae:it.suf)||0;n++)m.push({i:-1,s,ok:false,t:'Unbekannter Wert',st:null});
 return{r,m,ent:/[Ee]ntweiht|Desecrated/.test(it.roh||''),cr:WS.angefertigt(it),um:m.some(x=>x.fx),zu:!!(it.verderbt||it.gespiegelt)}}
const kopie=S=>({...S,m:S.m.slice()});
const platz=(S,s,r=S.r)=>(r===2?3:r)-S.m.reduce((a,x)=>a+(x.s===s),0);
// ---- Ziel gegen Zustand
const macheZiel=(F,z)=>{const w=new Uint8Array(F.G.length),mu=[];for(const x of F.G){if(z.keys.includes(x.k))w[x.i]=1;if(z.muss.includes(x.k))mu.push(x.i)}return{w,mu,n:z.n,seite:F.G.reduce((a,x)=>(a[x.s]+=w[x.i],a),{P:0,S:0})}};
const treffer=(S,Z)=>S.m.reduce((a,x)=>a+(x.i>=0&&x.ok&&Z.w[x.i]),0);
const geschafft=(S,Z)=>treffer(S,Z)>=Z.n&&Z.mu.every(i=>S.m.some(x=>x.i===i&&x.ok));
// Wie viele gute Werte koennten noch kommen?
function drin(S,Z,F){let n=0;for(const s of ['P','S']){const f=platz(S,s,2),da=new Set(S.m.map(x=>x.i));n+=Math.min(f,F.G.filter(x=>x.s===s&&Z.w[x.i]&&!da.has(x.i)).length)}return n}
function roll(S,F,min,rnd,seite,r=S.r){const T=F.topf(min),P=(!seite||seite==='P')&&platz(S,'P',r)>0,Su=(!seite||seite==='S')&&platz(S,'S',r)>0;let t=0;const da=S.m;const geht=x=>(x.s==='P'?P:Su)&&!da.some(y=>y.i===x.i);for(const x of F.G)if(geht(x))t+=T[x.i].w;if(!t)return null;let z=rnd()*t;for(const x of F.G){if(!geht(x))continue;if((z-=T[x.i].w)<=0){let q=rnd()*T[x.i].w;const l=T[x.i].l;let y=l.at(-1);for(const c of l)if((q-=c.w)<=0){y=c;break}return{i:x.i,s:x.s,ok:y.ok,st:y.r}}}return null}
const rein=(S,m)=>{if(m)S.m.push(m);return S};
const raus=(S,rnd,seite)=>{const l=S.m.map((x,i)=>i).filter(i=>!S.m[i].fx&&(!seite||S.m[i].s===seite));if(!l.length)return false;const i=l[Math.floor(rnd()*l.length)];if(S.m[i].cr)S.cr=false;S.m.splice(i,1);return true};
// ---- Essenzen, die einen Wunschwert sicher geben
function essenzen(it,g,F,o,Z){const l=[];for(const e of WS.essenzen({...leer(it),seltenheit:'Magisch'},g,o,true)){const perf=e.art==='perfekt';if(!['klein','normal','gross','perfekt'].includes(e.art))continue;const n=WS.norm(e.t),f=F.G.find(x=>x.k.slice(2)===n);if(!f||!Z.w[f.i])continue;const st=f.l.find(y=>y.t===e.t),unten=parseFloat((e.t.match(/\((-?[\d.]+)/)||[])[1]||e.t.match(/[\d.]+/)?.[0]||0),ok=st?st.ok:f.l.filter(y=>y.ok).some(y=>unten>=parseFloat((y.t.match(/\((-?[\d.]+)/)||[])[1]||y.t.match(/[\d.]+/)?.[0]||1e9));if(!ok||e.ex===null)continue;l.push({id:e.id,n:e.n,t:e.t,i:f.i,s:f.s,ex:e.ex,perf,st:st?.r||null})}return l.sort((a,b)=>a.ex-b.ex)}
// ---- Die einzelnen Handgriffe. Jeder veraendert S und nennt sein Material
function griffe(it,F,Z,E,o){const kn=knochen(it),sm=SM.MAT[SM.gruppe(it)]?.[it.ilvl<=64?'n':'g'],smMin=it.ilvl<=64?0:35,A={};
 const geht=(k,i)=>F.ilvl>=MINL[k][i]&&(i===0||o.ex(ID[k][i])!==null);
 for(const i of [0,1,2]){if(geht('trans',i))A['trans'+i]={k:'trans',ids:[ID.trans[i]],min:MINL.trans[i],r:1,ok:S=>S.r===0,tu:(S,r)=>{S.r=1;rein(S,roll(S,F,MINL.trans[i],r))}};if(geht('aug',i))A['aug'+i]={k:'aug',ids:[ID.aug[i]],min:MINL.aug[i],ok:S=>S.r===1&&S.m.length<2,tu:(S,r)=>{rein(S,roll(S,F,MINL.aug[i],r))}};
  if(geht('regal',i))A['regal'+i]={k:'selten',ids:[ID.regal[i]],min:MINL.regal[i],r:2,ok:S=>S.r===1,tu:(S,r)=>{S.r=2;rein(S,roll(S,F,MINL.regal[i],r))}};if(geht('exalt',i)){A['exalt'+i]={k:'exalt',ids:[ID.exalt[i]],min:MINL.exalt[i],ok:S=>S.r===2&&S.m.length<6,tu:(S,r)=>{rein(S,roll(S,F,MINL.exalt[i],r))}};
   if(i<2)for(const s of ['P','S'])if(o.ex(OMEN[s].exalt)!==null)A['omex'+s+i]={k:'exalt',ids:[OMEN[s].exalt,ID.exalt[i]],min:MINL.exalt[i],seite:s,ok:S=>S.r===2&&platz(S,s)>0,tu:(S,r)=>{rein(S,roll(S,F,MINL.exalt[i],r,s))}}}}
 if(o.ex('alch')!==null)A.alch={k:'selten',ids:['alch'],min:0,ok:S=>S.r===1&&!S.cr,tu:(S,r)=>{S.r=2;S.m=[];for(let i=0;i<4;i++)rein(S,roll(S,F,0,r))}};
 if(E.some(e=>!e.perf)){const w=S=>E.find(e=>!e.perf&&platz(S,e.s,2)>0&&!S.m.some(x=>x.i===e.i));A.ess={k:'selten',wahl:w,ok:S=>S.r===1&&!S.cr&&!!w(S),tu:S=>{const e=w(S);S.r=2;S.cr=true;S.m.push({i:e.i,s:e.s,ok:true,cr:true,st:e.st});return[e.id]}}}
 if(E.some(e=>e.perf)){const w=S=>E.find(e=>e.perf&&!S.m.some(x=>x.i===e.i));A.perf={k:'tausch',wahl:w,ok:S=>S.r===2&&!S.cr&&S.m.length>=5&&!!w(S),tu:(S,r)=>{const e=w(S);if(platz(S,e.s)>0)raus(S,r);else raus(S,r,e.s);S.cr=true;S.m.push({i:e.i,s:e.s,ok:true,cr:true,st:e.st});return[e.id]}}}
 if(o.ex(kn)!==null)A.knochen={k:'knochen',ids:[kn],min:0,ok:S=>S.r===2&&!S.ent,tu:(S,r)=>{if(S.m.length>=6)raus(S,r);S.ent=true;let b=null;for(let i=0;i<3;i++){const m=roll(S,F,0,r);if(!m)continue;const v=x=>x.ok&&Z.w[x.i]?2+Z.mu.includes(x.i):0;if(!b||v(m)>v(b))b=m}if(b)S.m.push({...b,en:true})}};
 const muell=S=>S.m.filter(x=>!x.fx&&!x.en&&!(x.i>=0&&x.ok&&Z.w[x.i]));
 if(sm&&o.ex(sm)!==null)A.um={k:'tausch',muell,ok:S=>S.r===2&&!S.um&&muell(S).length>0,tu:(S,r)=>{const l=muell(S);S.um=true;S.m=S.m.filter(x=>!l.includes(x));if(l.some(x=>x.cr))S.cr=false;for(const x of l){const m=roll(S,F,smMin,r,x.s);if(m)S.m.push({...m,fx:true})}return l.map(()=>sm)}};
 if(o.ex('annul')!==null){A.annul={k:'tausch',ids:['annul'],ok:S=>S.r===2&&S.m.length>=5&&S.m.some(x=>!x.fx),tu:(S,r)=>{raus(S,r)}};for(const s of ['P','S'])if(o.ex(OMEN[s].annul)!==null)A['oman'+s]={k:'tausch',ids:[OMEN[s].annul,'annul'],seite:s,ok:S=>S.r===2&&S.m.length>=5&&S.m.some(x=>!x.fx&&x.s===s),tu:(S,r)=>{raus(S,r,s)}}}
 for(const i of [0,1])if(geht('chaos',i))A['chaos'+i]={k:'tausch',ids:[ID.chaos[i]],min:MINL.chaos[i],ok:S=>S.r===2&&S.m.length>=5&&S.m.some(x=>!x.fx),tu:(S,r)=>{raus(S,r);rein(S,roll(S,F,MINL.chaos[i],r))}};
 return A}
// ---- Von hier bis zum Ende nach einer festen Regel. W sagt, welche Sorten benutzt werden. hilf: erst bei zwei guten weitermachen
const nimm=(A,l)=>l.find(k=>A[k]);
function zuEnde(S,A,W,F,Z,rnd,kost,zahl){const tu=k=>{const a=A[k],ids=a.tu(S,rnd)||a.ids;for(const id of ids){kost.c+=kost.p(id);if(zahl)zahl[id]=(zahl[id]||0)+1}};
 for(let w=0;w<14;w++){if(S.r===0){tu(W.t);continue}if(S.r===1&&S.m.length<2){tu(W.a);continue}const h=treffer(S,Z);if(S.r===1){if(!h&&Z.n>1)return false;if(W.e&&A.ess?.ok(S))tu('ess');else tu(W.r);continue}
  if(geschafft(S,Z))return true;const fehlt=Z.n-h,frei=6-S.m.length,umg=W.u&&A.um?.ok(S);if(S.m.length>=3&&h<Math.min(2,Z.n)&&!(umg&&h>=1))return false;const d=drin(S,Z,F);if(d<fehlt||Z.mu.some(i=>!S.m.some(x=>x.i===i&&x.ok)&&platz(S,F.G[i].s)<1)){if(umg&&frei===0){tu('um');continue}if(!umg)return false}
  if(frei===0){if(umg){tu('um');continue}return false}
  if(frei===1&&A.knochen?.ok(S)){tu('knochen');continue}if(W.o){const s=['P','S'].filter(s=>platz(S,s)>0&&F.G.some(x=>x.s===s&&Z.w[x.i]&&!S.m.some(y=>y.i===x.i)));if(s.length===1&&platz(S,s[0]==='P'?'S':'P')>0&&A['omex'+s[0]+W.x.slice(-1)]){tu('omex'+s[0]+W.x.slice(-1));continue}}tu(W.x)}return geschafft(S,Z)}
// ---- Die Wege von der weissen Basis an
const WEGE=[['billig','Günstig mit Zufall','Kleine Sphären, selten machen mit der Hoheitlichen Sphäre',{t:['trans0'],a:['aug0'],r:['regal0'],x:['exalt0']}],['essenz','Mit Essenz','Kleine Sphären, ein Wunschwert kommt sicher per Essenz',{t:['trans0'],a:['aug0'],r:['regal0'],x:['exalt0'],e:1}],['gross','Große Sphären und Essenz','Überall die größere Sorte, schwache Stufen fallen weg',{t:['trans1'],a:['aug1'],r:['regal1'],x:['exalt1'],e:1}],['omen','Mit Omen gezielt','Essenz, dazu Omen, wenn nur noch eine Seite zählt',{t:['trans1','trans0'],a:['aug1','aug0'],r:['regal0'],x:['exalt0'],e:1,o:1}],['schmied','Mit Umschmieden','Essenz und Sphären, am Ende alle schlechten Werte einmal tauschen',{t:['trans1','trans0'],a:['aug1','aug0'],r:['regal0'],x:['exalt0'],e:1,u:1}],['perfekt','Perfekter Start','Perfekte Umwandlung und Aufwertung, dann Essenz',{t:['trans2'],a:['aug2'],r:['regal1'],x:['exalt1'],e:1}]];
const waehle=(A,W)=>{const o={...W};for(const k of 'tarx'){o[k]=nimm(A,W[k]);if(!o[k])return null}return o};
// Note: das Schlechtere aus „sprengt deinen Höchstpreis“ und „klappt selten“
const NOTEN=[['sicher','Sicher'],['machbar','Machbar'],['riskant','Riskant'],['gluck','Glücksspiel']],NOTE=(pech,p)=>NOTEN[Math.max(pech<.15?0:pech<.4?1:pech<.7?2:3,p>=.12?0:p>=.05?1:p>=.015?2:3)];
function simuliere(A,W,F,Z,ex,hoechst,V=4000,samen=11){const rnd=wuerfel(samen),kost={c:0,p:id=>ex(id)||0},l=[],zahl={};let s=0,a=0,ges=0,i=0;for(;i<V&&s<500;i++){kost.c=0;if(zuEnde({r:0,m:[],ent:false,cr:false,um:false},A,W,F,Z,rnd,kost,zahl)){s++;l.push(a+kost.c);a=0}else a+=kost.c;ges+=kost.c}
 V=i;if(s<12)return{p:s/V,selten:true,note:['gluck','Glücksspiel']};l.sort((x,y)=>x-y);const q=p=>l[Math.min(s-1,Math.floor(s*p))],pech=l.filter(x=>x>hoechst).length/s;return{p:s/V,med:q(.5),p90:q(.9),mittel:ges/s,pech,note:NOTE(pech,s/V),mat:Object.entries(zahl).map(([id,n])=>({id,n:n/s})).sort((x,y)=>y.n*(ex(y.id)||0)-x.n*(ex(x.id)||0))}}
function vorbereiten(it,g,ziel,o){const F=feld(it,g,o.ich!==false);if(!F)return null;const z=zielRein(ziel,F,o.stufe),Z=macheZiel(F,z),E=essenzen(it,g,F,o,Z),A=griffe(it,F,Z,E,o);return{F,z,Z,E,A}}
// o: {ex, da, hoechst, stufe}. Gibt alle sinnvollen Wege, den guenstigsten zuerst
const merk=new Map();
function wege(it,g,ziel,o){const B=vorbereiten(it,g,ziel,o);if(!B)return null;const {F,z,Z,E,A}=B,mk=[it.basisEn||it.basisRein||it.basis,it.ilvl,z.keys,z.muss,z.n,o.hoechst,o.V||0,['transmute','regal','exalted','greater-exalted-orb','omen-of-dextral-exaltation','preserved-rib'].map(o.ex),E.map(e=>e.ex)].join('~');if(merk.has(mk))return merk.get(mk);const l=[],schon=new Set();
 for(const [k,n,t,W0] of WEGE){const W=waehle(A,W0);if(!W)continue;if(W.e&&!A.ess){if(k==='essenz')continue;W.e=0}if(W.u&&!A.um)continue;if(W.o&&!A.omexS0&&!A.omexP0)continue;const sig=JSON.stringify(W);if(schon.has(sig))continue;schon.add(sig);const r=simuliere(A,W,F,Z,o.ex,o.hoechst,o.V||6000);
  const mat=(r.mat||[]).map(m=>({...m,name:WS.name(m.id),ex:o.ex(m.id),hast:o.da?.[m.id]||0})),brauch=mat.reduce((a,m)=>a+Math.max(0,Math.ceil(m.n)-m.hast)*(m.ex||0),0);l.push({k,n,t,W,...r,mat,zukauf:r.selten?null:brauch})}
 const gut=l.filter(x=>!x.selten).sort((a,b)=>a.mittel-b.mittel),erg={l:[...gut,...l.filter(x=>x.selten)],ziel:z,best:gut[0]?.k||null,sicher:gut.slice().sort((a,b)=>b.p-a.p)[0]?.k||null,ess:E.filter(e=>!e.perf).slice(0,3)};if(merk.size>60)merk.delete(merk.keys().next().value);merk.set(mk,erg);return erg}
// ---- Was kann der naechste Griff bringen? Jeder Wert mit seiner Chance
function kommt(S,F,Z,a){if(a.min===undefined||a.k==='knochen'&&S.m.length>=6)return null;const r=a.r||S.r,T=F.topf(a.min),l=F.G.filter(x=>(!a.seite||x.s===a.seite)&&platz(S,x.s,r)>0&&!S.m.some(y=>y.i===x.i)),t=l.reduce((s,x)=>s+T[x.i].w,0);if(!t)return null;return l.map(x=>({t:x.t,s:x.s,p:T[x.i].w/t,ziel:!!Z.w[x.i],ok:Z.w[x.i]?T[x.i].ok/t:0})).sort((x,y)=>y.ziel-x.ziel||y.p-x.p)}
const trifftGut=(S,F,Z,a,A)=>{if(a.wahl)return 1;const l=kommt(S,F,Z,a);if(!l)return null;const p=l.reduce((s,x)=>s+x.ok,0);return a.k==='knochen'?1-(1-p)**3:p};
// ---- Live: welcher Griff ist an diesem Teil jetzt der beste?
const NAME={trans:'Umwandlungssphäre',aug:'Aufwertungssphäre',selten:'Selten machen',exalt:'Erhabene Sphäre',knochen:'Entweihen',tausch:'Tauschen'};
function rat(it,g,ziel,o){const B=vorbereiten(it,g,ziel,o);if(!B)return null;const {F,z,Z,E,A}=B,S=zustand(it,F),h=treffer(S,Z),n=S.m.length,frei=S.r===2?6-n:null;const ausG=F.G.filter(x=>Z.w[x.i]),hab=new Set(S.m.filter(x=>x.ok).map(x=>x.i));
 const grund={ziel:{...z,l:ausG.map(x=>({k:x.k,t:x.t,s:x.s,da:hab.has(x.i),muss:Z.mu.includes(x.i)}))},plaetze:['P','S'].map(s=>{const l=S.m.filter(x=>x.s===s),mx=S.r===2?3:S.r;return[0,1,2].map(i=>l[i]?{t:l[i].t,st:l[i].st,von:l[i].von,gut:!!(l[i].i>=0&&l[i].ok&&Z.w[l[i].i]),schwach:!!(l[i].i>=0&&!l[i].ok&&Z.w[l[i].i]),fest:l[i].fx,ang:l[i].cr,ent:l[i].en}:{leer:true,zu:i>=mx})}),hit:h,fertig:geschafft(S,Z)};
 if(S.zu)return{...grund,wege:[],stop:'zu'};const neu=wege(it,g,z,{...o,V:2500}),bw=neu?.l.find(x=>x.k===neu.best),VN=bw?bw.mittel:Infinity;grund.neu=bw?{n:bw.n,med:bw.med}:null;
 // Ziel erreicht, aber noch Platz: billige Sphaeren koennen nur dazugeben
 const zugabe=grund.fertig&&S.r===2&&frei>0&&drin(S,Z,F)>0;if(grund.fertig&&!zugabe)return{...grund,wege:[],stop:'fertig',S};if(zugabe)Z.n=h+1;
 const teuer=Math.max(o.hoechst||50,10),W={...(bw?.W||waehle(A,WEGE[0][3])||{t:'trans0',a:'aug0',r:'regal0',x:'exalt0'})};W.e=A.ess?1:0;W.u=A.um&&(o.ex(SM.MAT[SM.gruppe(it)][it.ilvl<=64?'n':'g'])||0)<=Math.min(teuer/2,Math.max(4,(Number.isFinite(VN)?VN:teuer)*.4))?1:0;
 const l=[];for(const [k,a] of Object.entries(A)){if(!a.ok(S)||S.r===1&&n<2&&a.k==='selten'||zugabe&&!['exalt','knochen'].includes(a.k)||k==='knochen'&&frei>1)continue;const e=a.wahl?.(S),ids=e?[e.id]:k==='um'?a.muell(S).map(()=>SM.MAT[SM.gruppe(it)][it.ilvl<=64?'n':'g']):a.ids,sofort=ids.reduce((x,i)=>x+(o.ex(i)||0),0);if(ids.some(i=>o.ex(i)===null&&!(o.da?.[i]>0)))continue;if(zugabe&&sofort>Math.max(3,(o.hoechst||50)*.02))continue;if(sofort>teuer&&!ids.every(i=>o.da?.[i]>0))continue;
  const rnd=wuerfel(5),kost={c:0,p:id=>o.ex(id)||0};let s=0,c=0;const V=900;for(let i=0;i<V;i++){const T=kopie(S);kost.c=sofort;a.tu(T,rnd);if(zuEnde(T,A,W,F,Z,rnd,kost))s++;c+=kost.c}
  const p=s/V,mit=c/V,tr=trifftGut(S,F,Z,a,A);l.push({k,art:a.k,ids,n:ids.filter((x,i)=>ids.indexOf(x)===i).map(id=>({id,n:WS.name(id),zahl:ids.filter(x=>x===id).length,ex:o.ex(id),hast:o.da?.[id]||0})),sofort,p,mit,wert:zugabe?sofort/Math.max(.01,tr||0):mit+(1-p)*(Number.isFinite(VN)?VN:teuer*4),trifft:tr,sicherT:e?e.t:null,marken:k==='um'?a.muell(S).map(x=>x.t):null,seite:a.seite||null})}
 l.sort((a,b)=>a.wert-b.wert||b.p-a.p);const be=l[0],si=l.slice().sort((a,b)=>b.p-a.p)[0];if(be)be.kommt=kommt(S,F,Z,A[be.k])?.map(({ok,...x})=>x)||null;
 // Aufhoeren, wenn ein Erfolg von hier aus weit teurer wird als ein neues Teil, oder nach drei Werten weniger als zwei gute drauf sind
 let stop=null;if(zugabe){if(!be)stop='fertig'}else if(!be||be.p===0)stop='aus';else if(S.r===1&&n>=2&&!h&&z.n>1)stop='neu';else if(S.r===2&&n>=3&&h<Math.min(2,z.n))stop='zwei';else if(S.r===2&&Number.isFinite(VN)&&be.mit/be.p>(VN+3)*2.5)stop='teuer';
 return{...grund,zugabe,wege:[be,!zugabe&&si&&si!==be&&si.p>be.p+.04?si:null].filter(Boolean),stop,S}}
// Chance auf einen guten Wert mit genau diesem Material: fuer „Glueck oder Pech“
function erwartet(it,g,ziel,o,id){const B=vorbereiten(it,g,ziel,o);if(!B)return null;const S=zustand(it,B.F),a=Object.values(B.A).find(a=>a.ids?.length===1&&a.ids[0]===id&&a.ok(S));return a?trifftGut(S,B.F,B.Z,a,B.A):null}
// ---- Brunnen der Seelen: drei gelesene Zeilen den moeglichen Werten zuordnen und den besten nennen
const glatt=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[^a-z]/g,'');
const naehe=(a,b)=>{if(!a||!b)return 0;const d=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let v=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const x=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,v+(a[i-1]===b[j-1]?0:1));v=x}}return 1-d[b.length]/Math.max(a.length,b.length)};
function brunnen(zeilen,it,g,ziel,o){const B=vorbereiten(it,g,ziel,o);if(!B)return null;const{F,Z}=B,S=zustand(it,F),kand=[...F.G.filter(x=>!S.m.some(m=>m.i===x.i)).map(x=>({t:x.t,z:glatt(x.t),v:x.v,ziel:!!Z.w[x.i],muss:Z.mu.includes(x.i)})),...WS.entweihen(leer(it)).map(x=>({t:x.t,z:glatt(x.t),v:0,ziel:false,nur:true}))],en=o.en?kand.map(k=>({...k,z:glatt(o.en(k.t))})):[];
 const l=[];for(const t of zeilen){const q=glatt(t);if(q.length<7)continue;let b=null;for(const k of [...kand,...en]){if(Math.abs(k.z.length-q.length)>Math.max(4,k.z.length*.25))continue;const n=naehe(k.z,q);if(n>.78&&(!b||n>b.n))b={...k,n}}if(b&&!l.some(x=>x.t===b.t))l.push({t:t.trim(),wert:b.t,v:b.v,ziel:b.ziel,muss:!!b.muss,nur:!!b.nur})}
 if(l.length<2||l.length>4)return null;const top=Math.max(...F.G.map(x=>x.v),.01),p=x=>(x.muss?4:0)+(x.ziel?2:0)+x.v/top,best=l.slice().sort((a,b)=>p(b)-p(a))[0];return{l:l.map(x=>({t:x.t,gut:x.ziel,best:x===best})),best:best.t,gut:best.ziel,egal:p(best)<.15}}
// Ein Widerstand, der dir nichts bringt, in den, der fehlt: nur bei Elementen, die Stufe bleibt
const FLUSS={feuer:['blazing-flux','Feuer'],kaelte:['chilling-flux','Kälte'],blitz:['crackling-flux','Blitz']};
function fluss(it,fehlt,ex,da={},behalten=[]){if(C.art(it)!=='rare'||it.verderbt||it.gespiegelt)return null;const r=(it.mods||[]).filter(m=>['P','S'].includes(m.art)&&FLUSS[m.key]&&!m.bruechig);if(!r.length)return null;const hat=new Set(r.map(m=>m.key)),weg=r.filter(m=>!(fehlt[m.key]>0)&&!behalten.some(t=>t.includes(m.text))),will=Object.keys(FLUSS).filter(k=>!hat.has(k)&&fehlt[k]>=8).sort((a,b)=>fehlt[b]-fehlt[a])[0];if(!weg.length||!will)return null;const id=FLUSS[will][0];return{id,n:WS.name(id),ex:ex(id),hast:da[id]||0,von:weg[0].text,zu:FLUSS[will][1],chance:weg.length/r.length}}
module.exports={ID,MINL,FAMILIE,OMEN,key,knochen,feld,vorschlag,zielRein,zustand,vorbereiten,wege,rat,erwartet,brunnen,fluss,NAME,simuliere};
