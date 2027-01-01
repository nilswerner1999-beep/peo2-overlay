// „Widerstaende hochziehen“: erst Runen, dann der Tausch, bei dem du sonst am wenigsten verlierst.
// Regel: Leben, Verteidigung, Lauftempo und Kernwerte duerfen hoechstens 10 % sinken, und die Karte muss den Fund mit „Anziehen“ bewerten.
const T=require('../daten/texte.json');const {W,SLOTNAME,RES,refIch}=require('./werte');const U=require('./urteil');const A=require('./aufwerten');const BA=require('./basis');const V=require('./verbessern');const H=require('./trade');const P=require('./pool');
const RUEST=['helm','koerper','handschuhe','stiefel'],ELE=['feuer','kaelte','blitz'];
// Diese Runen geben nichts, was dein Charakter dringend braucht. Leben, Attribute und Widerstaende bleiben immer drin
const WEG=new Set(['mana','manaregen','betaeubung','genauigkeit','seltenheit','lebenTreffer','manaKill']);
const KERN=['nahkampfStufe','projektilStufe','raub','angrifftempo','kreaturStufe','reservierung'];
const n=id=>T.waehrung[id]||id,sum=(i,k)=>(i?.werte?.[k]||0)+(i?.runenWerte?.[k]||0);
const stand=char=>Object.fromEntries(U.bedarf(char).map(b=>[b.k,{jetzt:Math.round(b.roh),fehlt:Math.round(b.fehlt),ziel:b.ziel}]));
function runen(char0,ex,da0,budget){let char=char0;const da={...da0},aus=[];
 const plaetze=[];for(const [slot,it] of Object.entries(char0.ausruestung)){if(!it||!RUEST.includes(it.slot)||it.verderbt||it.gespiegelt)continue;const leer=Math.max(0,it.fassungen-BA.belegt(it));for(let i=0;i<leer;i++)plaetze.push({slot,alt:null,rang:0});
  // Zusammengefasste Runen (eine Zeile, zwei Runen) nicht anfassen: Es waere unklar, welcher Teil verschwindet
  for(const r of it.runen||[])if(WEG.has(r.key)&&BA.belegt({...it,runen:[r]})===1)plaetze.push({slot,alt:r,rang:(char0.probleme||[]).includes('mana')&&/^mana/.test(r.key)?2:1})}
 plaetze.sort((a,b)=>a.rang-b.rang);
 for(const p of plaetze){const f=U.bedarf(char).filter(b=>ELE.includes(b.k)&&b.fehlt>=5).sort((a,b)=>b.fehlt-a.fehlt)[0];if(!f)break;const l=V.RUNEN[f.k].filter(r=>(ex(r[0])??0)<=budget||da[r[0]]>0);if(!l.length)continue;const r=V.wahl(l,char.stufe,da);if(!r)continue;const hast=da[r[0]]>0;if(hast)da[r[0]]--;
  const it=char.ausruestung[p.slot],rw={...it.runenWerte};if(p.alt)rw[p.alt.key]=(rw[p.alt.key]||0)-p.alt.wert;rw[f.k]=(rw[f.k]||0)+r[2];const vor=stand(char)[f.k].jetzt;char={...char,ausruestung:{...char.ausruestung,[p.slot]:{...it,runenWerte:rw}}};
  aus.push({slot:p.slot,name:SLOTNAME[p.slot],teil:it.name,k:f.k,rune:n(r[0]),id:r[0],plus:r[2],vor,nach:vor+r[2],alt:p.alt?p.alt.text:null,warnMana:p.rang===2,hast,kosten:hast?0:ex(r[0])??null})}
 return{aus,char}}
const explizit=(it,k)=>it.mods.filter(m=>(m.art==='P'||m.art==='S')&&m.key===k).reduce((a,m)=>a+m.wert,0);
// Ein Platz: Was muss bleiben, was muss dazukommen, was geht verloren? locker: weniger Gewinn verlangt, 20 % Verlust erlaubt
function tausch(char,slot,it,liga,budget,locker){const teil=locker?.8:.9;const belegt=RUEST.includes(it.slot)?BA.belegt(it):0;
 // Luecke ohne dieses Teil. Seine Runen kannst du im neuen wieder einsetzen, darum muss der Fund gleich viele Fassungen haben
 const luecke=Object.fromEntries(U.bedarf({...char,ausruestung:{...char.ausruestung,[slot]:{...it,werte:{}}}}).map(b=>[b.k,b.fehlt]));
 // Ein Modifikator bringt hoechstens etwa 35 %. Ist die Luecke kleiner, zaehlt jeder Punkt entsprechend weniger. So wird nie mehr versprochen, als ankommt
 const pro={};for(const k of RES)if(luecke[k]>=8&&char.gewichte[k])pro[k]=char.gewichte[k]/refIch(k,slot)*Math.min(1,luecke[k]/(k==='chaos'?25:35));
 const el=RES.filter(k=>pro[k]);if(!el.some(k=>ELE.includes(k)))return null;const top=Math.max(...el.map(k=>pro[k]));
 const halten={};const l=explizit(it,'leben');if(l>=15)halten.leben=Math.floor(l*teil);if(it.werte.tempo)halten.tempo=Math.max(5,Math.floor(it.werte.tempo*teil/5+.01)*5);for(const k of KERN){const v=explizit(it,k);if(v&&char.gewichte[k]>=1)halten[k]=k.endsWith('Stufe')?v:Math.floor(v*teil*10)/10}
 let ver=null;if(RUEST.includes(slot)){const d=A.verteidigung(char);if(it.kopf[d])ver=[d,Math.floor(it.kopf[d]*teil)]}
 // Punkte, die der Fund sicher mitbringt, und was er bis „Anziehen“ noch aus Widerstaenden holen muss
 const sicher=U.punkte({...halten,...(ver?{[ver[0]]:ver[1]}:{})},char.gewichte,slot,char).sum,R=RES.reduce((a,k)=>a+Math.min(it.werte[k]||0,luecke[k]),0),soll=U.punkte(it.werte,char.gewichte,slot,char).sum*(1+(char.schwelle+1)/100);
 const min=Math.ceil(Math.max(R+(locker?10:20),(soll-sicher)/top));const grenze=/^ring/.test(slot)?100:80;if(min>grenze)return{zuviel:true,min};
 const ohne=k=>Math.max(0,(char.attribute?.[k]||0)-sum(it,k)),und=[];for(const [k,v] of Object.entries(halten))und.push({id:A.statId(k),value:{min:v},disabled:false});
 const attr={};for(const k of ['staerke','geschick','intelligenz']){const brauch=Math.max(0,...Object.entries(char.ausruestung).filter(([s,i])=>i&&s!==slot&&(i.erfordert?.[k]||0)<=(char.attribute?.[k]||0)).map(([,i])=>i.erfordert?.[k]||0)),f=Math.ceil(brauch-ohne(k));if(f>0){attr[k]=f;und.push({id:A.statId(k),value:{min:f},disabled:false})}}
 const fl=[];const dazu=(id,w)=>{if(id){fl.push({id,value:{weight:w},disabled:false});if(['ring','amulett','guertel'].includes(it.slot))fl.push({id:id.replace('explicit.','implicit.'),value:{weight:w},disabled:false})}};const gw=k=>Math.floor(pro[k]/top*100)/100;for(const k of el)dazu(A.statId(k),gw(k));const alle=ELE.filter(k=>pro[k]).reduce((a,k)=>a+gw(k),0);dazu(A.statId('alleres'),Math.round(alle*100)/100);
 // Gesucht wird ab zwei Dritteln, sortiert ist nach der Summe. So bleibt die Liste nicht leer, und ab „min“ lohnt sich der Kauf sicher
 const such=Math.max(1,Math.ceil(Math.max(RES.reduce((a,k)=>a+(pro[k]?Math.min(it.werte[k]||0,luecke[k])*pro[k]/top:0),0)+5,min*.65)));
 const f={type_filters:{filters:{category:{option:H.KAT[it.art]},rarity:{option:'nonunique'}}},req_filters:{filters:A.tragbar(char,it.art,ohne)},trade_filters:{filters:{price:{max:budget}}}};
 const eq={};if(ver)eq[{ruestung:'ar',ausweichen:'ev',schild:'es'}[ver[0]]]={min:ver[1]};if(belegt)eq.rune_sockets={min:belegt};if(Object.keys(eq).length)f.equipment_filters={filters:eq};
 const link='https://www.pathofexile.com/trade2/search/poe2/'+encodeURIComponent(liga)+'?q='+encodeURIComponent(JSON.stringify({query:{status:{option:'securable'},stats:[{type:'weight',value:{min:such},filters:fl},{type:'and',filters:und}],filters:f},sort:{'statgroup.0':'desc'}}));
 const txt=(k,v)=>`${String(Math.round(v*10)/10).replace('.',',')}${W[k][3]?' %':''} ${W[k][0]}`;
 const verlust=[];for(const k of Object.keys(it.werte)){if(!W[k]||RES.includes(k)||k in halten||ver?.[0]===k||k in attr||['ruestung','ausweichen','schild'].includes(k)&&RUEST.includes(slot))continue;const v=it.werte[k];if(v>0&&(char.gewichte[k]||0)>0)verlust.push(txt(k,v))}
 const punkt=min+KERN.filter(k=>k in halten).length*12+(halten.leben||0)/(P.besterWert({...it,ilvl:char.stufe},'leben')||150)*30+(ver?8:0);return{schwer:punkt>90?2:punkt>70?1:0,punkt,belegt,hat:RES.filter(k=>it.werte[k]>0).map(k=>txt(k,it.werte[k])),link,min,R:Math.round(R),gewinn:Math.round(min-R),halten:[...(ver?[`${ver[1]} ${W[ver[0]][0]}`]:[]),...Object.entries(halten).map(([k,v])=>txt(k,v)),...Object.entries(attr).map(([k,v])=>txt(k,v))],verlust,el}}
function plan(char0,{ex=()=>null,da={},budget=5,liga='Conquerors of Wraeclast'}={}){const vor=stand(char0),r=runen(char0,ex,da,budget),c=r.char;const teile=[],nein=[];
 for(const [slot,it] of Object.entries(c.ausruestung)){if(!it?.slot||['waffe','nebenhand'].includes(it.slot)||/Einzigartig/.test(it.seltenheit)||!it.mods?.length)continue;const t=tausch(c,slot,it,liga,budget,false);if(!t)continue;const lo=tausch(c,slot,it,liga,budget,true),e={slot,name:SLOTNAME[slot],teil:it.name};if(t.zuviel){if(lo&&!lo.zuviel)teile.push({...e,...lo,knapp:true});else nein.push(e.name)}else teile.push({...e,...t,locker:lo&&!lo.zuviel?lo.link:null})}
 teile.sort((a,b)=>(a.knapp?1:0)-(b.knapp?1:0)||a.punkt-b.punkt);return{vor,nach:stand(c),runen:r.aus,teile:teile.slice(0,4),nein,leer:Object.values(char0.ausruestung).filter(i=>i?.slot).length<3,offen:Object.values(vor).some(x=>x.fehlt>0),res:RES}}
module.exports={plan,tausch,runen};
