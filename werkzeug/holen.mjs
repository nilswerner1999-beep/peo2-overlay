// Laeuft stuendlich auf GitHub: holt Kurse und Unique-Preise und schreibt eine kleine Datei.
import fs from 'node:fs';
const UA='peo2-overlay/1.0 (contact: github.com/nilswerner1999-beep/peo2-overlay)';
const hol=async u=>{for(let i=0;i<3;i++){const r=await fetch(u,{headers:{'User-Agent':UA}});if(r.ok)return r.json();if(r.status!==429&&r.status<500)throw new Error(r.status+' '+u);await new Promise(f=>setTimeout(f,(+r.headers.get('retry-after')||10)*1000))}throw new Error('aufgegeben '+u)};
const pause=()=>new Promise(f=>setTimeout(f,1200));
const N='https://poe.ninja/poe2/api/economy/';
const liga=(await hol(N+'leagues'))[0].id;const L=encodeURIComponent(liga);
const aus={stand:new Date().toISOString(),liga,raten:null,kurse:[],uniques:[],fehler:[]};
for(const t of ['Currency','Fragments','Abyss','UncutGems','LineageSupportGems','Essences','SoulCores','Idols','Runes','Ritual','Expedition','Delirium','Breach','Verisium','Forgemarks']){
 try{const d=await hol(`${N}exchange/current/overview?league=${L}&type=${t}`);
  // Preise einheitlich in Divine
  const p=d.core.primary,r=d.core.rates||{};const inDiv=p==='divine'?1:1/(r.divine||NaN);
  if(t==='Currency')aus.raten={exalted:p==='divine'?r.exalted:(r.exalted*inDiv**-1),chaos:p==='divine'?r.chaos:(r.chaos*inDiv**-1)};
  const namen=Object.fromEntries((d.items||[]).concat(d.core.items||[]).map(i=>[i.id,i.name]));
  for(const l of d.lines||[]){const div=l.primaryValue*inDiv;if(!(div>0))continue;aus.kurse.push({id:l.id,n:namen[l.id]||l.id,k:t,div:+div.toPrecision(5),vol:Math.round((l.volumePrimaryValue||0)*inDiv*10)/10,m:l.maxVolumeCurrency,w:(l.sparkline?.data||[]).map(x=>x??null)})}
 }catch(e){aus.fehler.push(`${t}: ${e.message}`)}await pause()}
for(const t of ['UniqueWeapons','UniqueArmours','UniqueAccessories','UniqueFlasks','UniqueCharms','UniqueJewels','UniqueSanctumRelics','UniqueTablets']){
 try{const d=await hol(`${N}stash/current/item/overview?league=${L}&type=${t}`);const p=d.core.primary,r=d.core.rates||{};const inDiv=p==='divine'?1:1/(r.divine||NaN);
  for(const l of d.lines||[]){const div=l.primaryValue*inDiv;if(div>0)aus.uniques.push({n:l.name,b:l.baseType,v:l.variant||undefined,c:l.corrupted||undefined,div:+div.toPrecision(4),z:l.listingCount})}
 }catch(e){aus.fehler.push(`${t}: ${e.message}`)}await pause()}
// Gegenprobe mit GGGs offizieller Waehrungsboerse (letzte abgeschlossene Stunde)
try{const h=Math.floor(Date.now()/3.6e6)*3600-3600;const g=await hol('https://web.poecdn.com/api/currency-exchange/poe2/'+h);
 const D='Metadata/Items/Currency/CurrencyModValues',q=x=>{const m=g.markets.find(m=>m.league===liga&&m.market_pair.includes(D)&&m.market_pair.includes(x));return m&&m.volume_traded[D]?m.volume_traded[x]/m.volume_traded[D]:null};
 aus.ggg={stunde:h,exalted:q('Metadata/Items/Currency/CurrencyAddModToRare'),chaos:q('Metadata/Items/Currency/CurrencyRerollRare')}}catch(e){aus.fehler.push('GGG: '+e.message)}
if(!aus.raten||aus.kurse.length<20){console.error(aus.fehler);process.exit(1)}
fs.mkdirSync('aus',{recursive:true});fs.writeFileSync('aus/daten.json',JSON.stringify(aus));
console.log(aus.liga,'Kurse',aus.kurse.length,'Uniques',aus.uniques.length,'Raten',aus.raten,'GGG',aus.ggg,'Fehler',aus.fehler);
