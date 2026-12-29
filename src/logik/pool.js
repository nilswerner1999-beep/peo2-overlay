// Welche Mods kann diese Basis auf dieser Itemstufe bekommen?
const M=require('../daten/moeglich.json');const T=require('../daten/texte.json');const {W}=require('./werte');
const norm=t=>t.replace(/[+-]?\(?-?\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?\))?/g,'#').toLowerCase();
const refZuKey={'#% increased rarity of items found':'seltenheit'};for(const [k,v] of Object.entries(W))for(const r of v[2])refZuKey[r.toLowerCase()]=k;
const mitte=(t,oben)=>{const v=[...t.matchAll(/\((-?\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)\)|(\d+(?:\.\d+)?)/g)].map(m=>m[1]!==undefined?(oben?+m[2]:(+m[1]+ +m[2])/2):+m[3]);return v.length?v.reduce((a,b)=>a+b,0)/v.length:0};
const WAFFE=/^(Adds # to # (Physical|Fire|Cold|Lightning) Damage|#% increased (Physical Damage|Attack Speed|Elemental Damage with Attacks))$/i;
const LOKAL={'# to armour':'ruestung','#% increased armour':'ruestung','# to evasion rating':'ausweichen','#% increased evasion rating':'ausweichen','# to maximum energy shield':'schild','#% increased energy shield':'schild','#% increased armour and evasion':'ruestung','#% increased armour and energy shield':'ruestung','#% increased evasion and energy shield':'ausweichen'};
// ein Mod -> [{key, wert (Maximum), anteil}]
function wirkung(m,typ){const waffe=/Sword|Axe|Mace|Bow|Spear|Flail|Quarterstaff|Dagger|Claw|Talisman/.test(typ);
 return m.t.map(t=>{const n=norm(t);let key=refZuKey[n],w=mitte(t,true);
  if(waffe&&WAFFE.test(n))return{key:'dps',lokal:/physical damage/.test(n)?1:/attack speed/.test(n)?.7:.55,t,n};
  if(n==='#% to all elemental resistances')return{key:'alleres',wert:w,t,n};if(n==='# to all attributes')return{key:'alleattr',wert:w,t,n};
  if(!key&&LOKAL[n])return{key:LOKAL[n],lokal:.5,t,n};return{key,wert:w,t,n}})}
const cache={};
function basis(it){const en=T.basen[it.basisRein||it.basis];return M.basen[en]?{en,...M.basen[en]}:null}
function pool(it){const b=basis(it);if(!b)return null;const c=b.en+'|'+it.ilvl;if(cache[c])return cache[c];const g=new Set(b.g);const gr={};
 for(const m of M.mods){const h=m.w.find(([k])=>g.has(k));if(!h||!h[1]||m.l>it.ilvl)continue;const k=m.s+m.g;const x=gr[k]??={s:m.s,g:m.g,stufen:[]};x.stufen.push(m)}
 const l=Object.values(gr);for(const x of l){x.stufen.sort((a,b)=>a.l-b.l);x.best=x.stufen.at(-1);x.w=wirkung(x.best,b.t)}
 return cache[c]={typ:b.t,en:b.en,gruppen:l}}
// bester Wert, den ein einzelner Mod dieses Schluessels hier haben kann
function besterWert(it,key){const p=pool(it);if(!p)return null;let b=0;for(const x of p.gruppen)for(const w of x.w){if(w.key===key&&w.wert>b)b=w.wert}return b||null}
const de=t=>{const v=[];const n=t.replace(/[+-]?\(?-?\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?\))?/g,x=>{v.push(x.replace(/^\+/,''));return '#'}).toLowerCase();if(!de.t){de.t={};for(const [k,[r,s,f]] of Object.entries(T.mods))if(s===1&&f===null)de.t[r.toLowerCase()]??=k;de.t['#% increased rarity of items found']='#% erhöhte seltenheit gefundener gegenstände'}
 const d=de.t[n];if(!d||(d.match(/#/g)||[]).length!==v.length)return t;let i=0;const s=d.replace(/#/g,()=>v[i++]);return s.replace(/\b(leben|mana|wille|rüstung|feuer\w*|kälte\w*|blitz\w*|chaos\w*|\w*widerst[aä]nde?n?|stärke|geschick|intelligenz|\w*schaden\w*|\w*geschwindigkeit|\w*trefferchance|bonus|treffer|\w*seltenheit|gegenstände|angriff\w*|zauber\w*|ausweich\w*|energieschild\w*|treffgenauigkeit|sekunde|stufe|\w*fertigkeiten|attribute\w*|gegner\w*|\w*rate|betäubungs\w*|kreaturen|angriffsfertigkeiten)\b/g,x=>x[0].toUpperCase()+x.slice(1))};
module.exports={pool,basis,besterWert,wirkung,de,norm,M};
