// Lebenslauf des Charakters aus dem Spielprotokoll: Zeit, Karten, Tode und Aufstiege, dazu Kills aus der Antwort auf „/kills“.
// Die Kills einzelner Gebiete verraet das Spiel nicht. Zwischen zwei Abfragen werden sie nach Kampfzeit auf die Abschnitte verteilt.
const O=require('../daten/orte.json'),KA=require('./kartenart');
const RUHE=id=>{const x=O[id];return x?x[1]===2:/Hideout|[Tt]own|login|Character/.test(id||'')};
const LANG=12*60e3,PAUSE=75*60e3; // Nach 12 Minuten ohne Gebietswechsel zaehlt nichts mehr, da ist niemand am Spielen
const leer=()=>({seit:null,bis:null,abschnitt:{},karten:0,tier:{},stufen:{},tage:{},tode:0,todOrt:{},orte:{},kills:[],offen:{},spiel:0,uhr:Array(24).fill(0),serie:0,serieBest:0,sitz:{von:0,bis:0,ms:0,karten:0},sitzBest:null,bei:{},tierMs:{},todL:[]});
const tag=t=>{const d=new Date(t);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const ABS=e=>e.karte||/^(Map|Expedition|G_Endgame|Endgame|Breach|Delirium|Ritual|Abyss)/.test(e.id||'')?'K':e.akt?String(e.akt):null;
module.exports=({eigen=()=>[],start}={})=>{const S={pos:0,pfad:null,wer:{},zuletzt:null,namen:{},...(start||{})};let ort=null,puffer=[],letzte=0,key=null;
 const D=n=>S.wer[n]??=leer();
 const T=(d,t)=>d.tage[tag(t)]??={ms:0,karten:0,tode:0,stufen:0,kills:0},A=(d,a)=>d.abschnitt[a]??={ms:0,tode:0,kills:0,gebiete:0,genau:true};
 // Die Zeile „Gebiet geladen“ nennt keinen Namen. Bis ein eigener Name faellt, warten die Gebiete
 function buche(n,l){const d=D(n);for(const f of l)f(d)}
 const tun=f=>{if(S.zuletzt)buche(S.zuletzt,[f]);else{puffer.push(f);if(puffer.length>5000)puffer.shift()}};
 function zu(t){if(!ort)return;const ms=Math.max(0,Math.min(LANG,t-ort.zeit)),o=ort;ort=null;if(ms<1000)return;
  tun(d=>{d.seit??=o.zeit;d.spiel+=ms;
   // Eine Sitzung endet nach einer langen Pause. Die laengste bleibt stehen
   if(o.zeit-d.sitz.bis>PAUSE)d.sitz={von:o.zeit,bis:0,ms:0,karten:0};d.bis=d.sitz.bis=o.zeit+ms;d.sitz.ms+=ms;if(o.neu&&o.karte)d.sitz.karten++;if(d.sitz.ms>(d.sitzBest?.ms||0))d.sitzBest={...d.sitz};
   if(o.ruhe)return;T(d,o.zeit).ms+=ms;d.uhr[new Date(o.zeit).getHours()]+=ms;if(o.tier)d.tierMs[o.tier]=(d.tierMs[o.tier]||0)+ms;if(!o.abs)return;A(d,o.abs).ms+=ms;d.offen[o.abs]=(d.offen[o.abs]||0)+ms;const n=O[o.id]?.[0];if(n){const x=d.orte[n]??={ms:0,n:0,tode:0};x.ms+=ms;if(o.neu)x.n++;if(o.karte)x.k=1}})}
 function ereignis(e){const t=e.zeit;if(!Number.isFinite(t))return null;if(letzte&&t-letzte>PAUSE)zu(letzte+60e3);letzte=t;
  if(e.art==='gebiet'){zu(t);const k=e.id+'|'+(e.saat||''),neu=k!==key,abs=ABS(e),ruhe=RUHE(e.id);if(!ruhe)key=k;ort={zeit:t,id:e.id,abs,ruhe,neu:neu&&!ruhe,karte:!!e.karte,tier:e.karte&&!ruhe?KA.tier(e.id,e.stufe)||0:0};
   if(neu&&!ruhe)tun(d=>{if(abs)A(d,abs).gebiete++;if(e.karte){d.karten++;d.serie++;if(d.serie>d.serieBest)d.serieBest=d.serie;T(d,t).karten++;const s=KA.tier(e.id,e.stufe);if(s)d.tier[s]=(d.tier[s]||0)+1}});return null}
  if(e.art==='stufe'){const x=S.namen[e.name]??={n:0,s:0,t:0};if(e.stufe>x.s)x.n++;x.s=e.stufe;x.t=t}
  if(e.art==='stufe'||e.art==='tod'){if(!eigen().includes(e.name))return null;if(S.zuletzt!==e.name){S.zuletzt=e.name;const p=puffer;puffer=[];buche(e.name,p)}
   const d=D(e.name);d.seit??=t;if(e.art==='stufe'){if(!d.stufen[e.stufe]){d.stufen[e.stufe]=t;d.bei[e.stufe]=[d.spiel+(ort?Math.max(0,Math.min(LANG,t-ort.zeit)):0),d.karten];T(d,t).stufen++}}else{d.tode++;d.serie=0;T(d,t).tode++;if(ort?.abs)A(d,ort.abs).tode++;const n=O[ort?.id]?.[0];if(n){d.todOrt[n]=(d.todOrt[n]||0)+1}(d.todL??=[]).push({t,ort:n||null,tier:ort?.tier||null,ms:ort?t-ort.zeit:null});if(d.todL.length>80)d.todL.shift()}return null}
  if(e.art==='kills'){const o=ort;if(o){zu(t);ort={...o,zeit:t,neu:false}}const n=S.zuletzt||eigen()[0];if(!n)return null;if(!S.zuletzt){S.zuletzt=n;const p=puffer;puffer=[];buche(n,p)}return kills(D(n),e.n,t)}
  return null}
 function kills(d,n,t){const v=d.kills.at(-1);if(v&&n<v.n)return{n,neu:null}; // kleiner als zuvor: anderer Charakter
  const neu=n-(v?.n||0),l=Object.entries(d.offen).filter(([,ms])=>ms>0),sum=l.reduce((a,[,ms])=>a+ms,0);
  // Beim ersten Mal steckt alles von frueher darin. Kennt das Protokoll den Anfang, laesst es sich nach Zeit verteilen
  const ganz=!v&&Object.keys(d.stufen).some(x=>+x<=5);
  if(v||ganz){let rest=neu;l.forEach(([a,ms],i)=>{const x=i===l.length-1?rest:Math.round(neu*ms/sum);rest-=x;const q=A(d,a);q.kills+=x;if(l.length>1)q.genau=false});if(!l.length&&ort?.abs)A(d,ort.abs).kills+=neu}
  if(v)T(d,t).kills+=neu;d.offen={};d.kills.push({t,n,s:d.spiel,...(d.karten?{k:d.karten}:{})});if(d.kills.length>400)d.kills.splice(1,1);return{n,neu:v?neu:null,stunden:sum/36e5,karten:v&&v.k!==undefined?d.karten-v.k:null}}
 function seite(name,jetzt=Date.now()){const d=S.wer[name];if(!d)return null;const k=d.kills.at(-1),h=tag(jetzt);const ab=Object.entries(d.abschnitt).sort((a,b)=>(a[0]==='K')-(b[0]==='K')||a[0]-b[0]).map(([a,x])=>({a,n:a==='K'?'Karten':`Akt ${a}`,...x}));
  const st=Object.entries(d.stufen).map(([s,t])=>({s:+s,t})).sort((a,b)=>a.s-b.s);const tage=[];for(let i=13;i>=0;i--){const t=new Date(jetzt);t.setDate(t.getDate()-i);tage.push({d:tag(t),...(d.tage[tag(t)]||{ms:0,karten:0,tode:0,stufen:0,kills:0})})}
  const erst=d.kills[0],kk=k&&erst&&k.k!==undefined&&erst.k!==undefined&&k.k>erst.k?Math.round((k.n-erst.n)/(k.k-erst.k)):null;const top=(o,f)=>Object.entries(o).sort((a,b)=>f(b[1])-f(a[1]))[0];
  const M=[1e3,5e3,1e4,25e3,5e4,1e5,25e4,5e5,1e6,25e5,5e6,1e7],ziel=k?M.find(x=>x>k.n)||null:null,vor=ziel?M[M.indexOf(ziel)-1]||0:0;
  const K=d.abschnitt.K,kst=K?.ms/36e5||0,kampf=ab.reduce((a,x)=>a+x.ms,0),hoch=Object.entries(d.bei).map(([s,[ms,ka]])=>({s:+s,ms,ka})).sort((a,b)=>a.s-b.s),je=hoch.slice(1).map((x,i)=>x.s===hoch[i].s+1?{s:x.s,ms:x.ms-hoch[i].ms,karten:x.ka-hoch[i].ka}:null).filter(x=>x&&x.ms>0);
  const tl=Object.keys(d.tage).sort();let hintereinander=0,bestT=0,vorT=null;for(const x of tl){if(!d.tage[x].ms)continue;hintereinander=vorT&&Math.round((new Date(x+'T12:00')-new Date(vorT+'T12:00'))/864e5)===1?hintereinander+1:1;vorT=x;bestT=Math.max(bestT,hintereinander)}
  const bt=tl.map(x=>({d:x,...d.tage[x]})).sort((a,b)=>b.ms-a.ms)[0],bk=tl.map(x=>({d:x,...d.tage[x]})).sort((a,b)=>b.karten-a.karten)[0];
  const mehr={rate:{karten:kst>=.5?d.karten/kst:null,schnitt:d.karten&&K?K.ms/d.karten:null,kills:k&&erst&&k.s>erst.s+18e5?(k.n-erst.n)/((k.s-erst.s)/36e5):null,tode100:d.karten>=10?K.tode/d.karten*100:null,todStd:kampf>=36e5?d.tode/(kampf/36e5):null,stadt:d.spiel?1-kampf/d.spiel:null},uhr:d.uhr,serie:d.serie,serieBest:d.serieBest,sitzBest:d.sitzBest,jeStufe:je.slice(-12),tiers:Object.entries(d.tier).map(([t,n])=>({t:+t,n,ms:d.tierMs[t]||0})).sort((a,b)=>a.t-b.t),orteTop:Object.entries(d.orte).map(([n,x])=>({n,z:x.n,ms:x.ms,k:x.k,tode:d.todOrt[n]||0})).filter(x=>x.z&&x.k).sort((a,b)=>b.z-a.z||b.ms-a.ms).slice(0,6),tageGespielt:tl.filter(x=>d.tage[x].ms).length,folge:bestT,besterTag:bt||null,kartenTag:bk?.karten?bk:null};
  return{...mehr,todL:d.todL||[],kills:k?.n??null,killsZeit:k?.t??null,heute:d.tage[h]?.kills||0,letzte:d.kills.length>1?k.n-d.kills.at(-2).n:null,jeKarte:kk,ziel,zielAnteil:ziel?(k.n-vor)/(ziel-vor):null,offen:Object.values(d.offen).reduce((a,b)=>a+b,0),tode:d.tode,spiel:d.spiel,kampf:ab.reduce((a,x)=>a+x.ms,0),karten:d.karten,seit:d.seit,abschnitte:ab,verteilt:ab.some(x=>x.kills>0),stufen:st,tage,meistGebiet:(x=>x?{n:x[0],ms:x[1].ms,z:x[1].n}:null)(top(d.orte,x=>x.ms)),todGebiet:(x=>x?{n:x[0],z:x[1]}:null)(top(d.todOrt,x=>x)),tier:Math.max(0,...Object.keys(d.tier).map(Number))||null}}
 // Stand vor und nach einem Ereignis, daraus werden Meilensteine
 const kurz=(t=Date.now())=>{const d=S.wer[S.zuletzt];if(!d)return null;const h=tag(t),x=d.tage[h]||{ms:0,karten:0,tode:0};return{tag:h,karten:d.karten,tier:Math.max(0,...Object.keys(d.tier).map(Number)),heute:x.karten,heuteMs:x.ms,heuteTode:x.tode,sonst:Math.max(0,...Object.entries(d.tage).filter(([k])=>k!==h).map(([,y])=>y.karten)),serie:d.serie,serieBest:d.serieBest,sitz:d.sitz,bei:d.bei,spiel:d.spiel,akte:Object.fromEntries(Object.entries(d.abschnitt).filter(([a])=>/^\d$/.test(a)).map(([a,x])=>[a,{ms:x.ms,tode:x.tode}]))}};
 // Wer im Protokoll aufgestiegen ist, die mit den meisten Aufstiegen zuerst. Mitspieler stehen auch darin
 const namen=()=>Object.entries(S.namen).filter(([,x])=>x.n>1||x.s<=3).sort((a,b)=>b[1].n-a[1].n||b[1].t-a[1].t).slice(0,6).map(([n,x])=>({n,stufe:x.s}));
 return{S,ereignis,seite,namen,kurz,schluss:()=>letzte&&zu(letzte)}};
module.exports.tag=tag;
