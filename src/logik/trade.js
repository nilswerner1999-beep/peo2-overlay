// Fertige Suche fuer die offizielle Trade-Seite. Es wird nur der Browser geoeffnet, das Tool fragt dort nichts ab.
const T=require('../daten/texte.json');const {W,MARKT,refVon,marktSlot}=require('./werte');const P=require('./pool');
const KAT={Helmet:'armour.helmet','Body Armour':'armour.chest',Gloves:'armour.gloves',Boots:'armour.boots',Belt:'accessory.belt',Amulet:'accessory.amulet',Ring:'accessory.ring',Shield:'armour.towershield',CrestShield:'armour.crestshield',Targe:'armour.targe',Buckler:'armour.buckler',Focus:'armour.focus',Quiver:'armour.quiver','Two Hand Sword':'weapon.twosword','Two Hand Axe':'weapon.twoaxe','Two Hand Mace':'weapon.twomace',Warstaff:'weapon.warstaff',Bow:'weapon.bow',Crossbow:'weapon.crossbow',Staff:'weapon.staff',Talisman:'weapon.talisman','One Hand Sword':'weapon.onesword','One Hand Axe':'weapon.oneaxe','One Hand Mace':'weapon.onemace',Spear:'weapon.spear',Flail:'weapon.flail',Dagger:'weapon.dagger',Claw:'weapon.claw',Wand:'weapon.wand',Sceptre:'weapon.sceptre',TrapTool:'weapon.trap',Jewel:'jewel',Charm:'flask.charm',Flask:'flask',Map:'map.waystone',TowerAugment:'map.tablet'};
const LOKAL=/^(#% increased (Armour|Evasion Rating|Energy Shield|Physical Damage|Attack Speed|Armour.*|Evasion.*)|# to (Armour|Evasion Rating|maximum Energy Shield)|Adds # to # (Physical|Fire|Cold|Lightning) Damage)$/i;
function link(it,liga){const L=encodeURIComponent(liga);const auf=q=>'https://www.pathofexile.com/trade2/search/poe2/'+L+'?q='+encodeURIComponent(JSON.stringify(q));
 const id=it.boerse||Object.entries(T.waehrung).find(([,n])=>n===it.name)?.[0];
 if(id&&!it.slot&&T.waehrung[id])return'https://www.pathofexile.com/trade2/exchange/poe2/'+L+'?q='+encodeURIComponent(JSON.stringify({exchange:{status:{option:'online'},have:[id==='exalted'?'divine':'exalted'],want:[id]}}));
 const q={query:{status:{option:'securable'},stats:[{type:'and',filters:[]}],filters:{}},sort:{price:'asc'}};const en=T.basen[it.basisRein||it.basis]||T.gemmen[it.name];
 if(/Einzigartig/.test(it.seltenheit)){q.query.name=T.uniques[it.name]||it.name;if(en)q.query.type=en;return auf(q)}
 const tf=q.query.filters.type_filters={filters:{rarity:{option:'nonunique'}}};if(KAT[it.art])tf.filters.category={option:KAT[it.art]};else if(en)q.query.type=en;
 if(it.art==='Map'||/Normal/.test(it.seltenheit)){if(en)q.query.type=en;if(/Normal/.test(it.seltenheit)&&it.ilvl)tf.filters.ilvl={min:it.ilvl}}
 const g=MARKT[marktSlot(it)]||{};const eq={};if(it.waffe&&marktSlot(it)==='waffe')eq.dps={min:Math.floor(it.kopf.dps*.9)};
 const f=[];for(const m of it.mods){if((m.art!=='P'&&m.art!=='S'&&m.art!=='I')||(it.waffe&&LOKAL.test(m.ref||''))||(it.slot&&!it.waffe&&LOKAL.test(m.ref||'')&&(it.kopf.ruestung||it.kopf.ausweichen||it.kopf.schild)))continue;const i=T.ids[m.norm.replace(/[+-]#/g,'#')];if(!i)continue;
  const w=it.slot?(g[m.key]||(/all elemental/i.test(m.ref||'')?3:0))*(m.key?m.wert/refVon(m.key,it.slot):.5):1;f.push({id:m.art==='I'?i.replace('explicit.','implicit.'):i,w,min:Math.floor(m.wert*.9*10)/10})}
 f.sort((a,b)=>b.w-a.w);q.query.stats[0].filters=f.map((x,i)=>({id:x.id,value:x.min>0?{min:x.min}:{},disabled:!(x.w>0&&i<3)}));
 const def=[['ruestung','ar'],['ausweichen','ev'],['schild','es']].map(([k,t])=>[t,it.kopf[k]]).filter(x=>x[1]);if(it.slot==='koerper'&&def.length){const [t,v]=def.sort((a,b)=>b[1]-a[1])[0];eq[t]={min:Math.floor(v*.85)}}
 if(Object.keys(eq).length)q.query.filters.equipment_filters={filters:eq};return auf(q)}
// Dieselbe unberuehrte Basis: Itemstufe, Fassungen, Qualitaet
function basisLink(it,liga){const en=T.basen[it.basisRein||it.basis];const f={type_filters:{filters:{rarity:{option:/Normal/.test(it.seltenheit)?'normal':'nonunique'},ilvl:{min:Math.min(82,it.ilvl)}}},misc_filters:{filters:{corrupted:{option:'false'}}}};if(it.qualitaet>20)f.type_filters.filters.quality={min:it.qualitaet};if(it.fassungen)f.equipment_filters={filters:{rune_sockets:{min:it.fassungen}}};
 const b=it.mods.filter(m=>m.bruechig).map(m=>T.ids[m.norm.replace(/[+-]#/g,'#')]).filter(Boolean).map(i=>({id:i.replace('explicit.','fractured.'),disabled:false}));
 return'https://www.pathofexile.com/trade2/search/poe2/'+encodeURIComponent(liga)+'?q='+encodeURIComponent(JSON.stringify({query:{status:{option:'securable'},type:en,stats:[{type:'and',filters:b}],filters:f},sort:{price:'asc'}}))}
module.exports={KAT,link,basisLink};
