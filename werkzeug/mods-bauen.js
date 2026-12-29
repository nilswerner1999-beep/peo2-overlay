// Baut src/daten/moeglich.json (welche Mods auf welche Basis koennen) aus Path of Building 2 (MIT).
const fs=require('fs');const P=process.argv[2]+'/src/Data/';const T=require('../src/daten/texte.json');
const lies=f=>fs.readFileSync(P+f,'utf8');const mods=[],idx={};
for(const z of lies('ModItem.lua').split('\n')){const m=z.match(/^\t\["([^"]+)"\] = \{ type = "(Prefix|Suffix)", affix = "[^"]*", (.*?), statOrder = .*? level = (\d+), group = "([^"]+)", weightKey = \{ ([^}]*)\}, weightVal = \{ ([^}]*)\}/);if(!m)continue;
 const texte=[...m[3].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map(x=>x[1]);const k=[...m[6].matchAll(/"([^"]+)"/g)].map(x=>x[1]),v=m[7].split(',').map(s=>s.trim()).filter(Boolean).map(Number);
 idx[m[1]]=mods.length;mods.push({s:m[2][0],t:texte,l:+m[4],g:m[5],w:k.map((x,i)=>[x,v[i]?1:0])})}
const basen={};for(const f of fs.readdirSync(P+'Bases'))for(const b of lies('Bases/'+f).split(/\nitemBases\[/).slice(1)){const n=b.match(/name = "([^"]+)"/),t=b.match(/type = "([^"]+)"/),g=b.match(/tags = \{([^}]*)\}/);if(n&&t&&g)basen[n[1]]={t:t[1],g:[...g[1].matchAll(/(\w+) = true/g)].map(x=>x[1]).filter(x=>!/_basetype$/.test(x))}}
const tag=Object.fromEntries(fs.readFileSync(process.argv[3]+'/renderer/public/data/en/items.ndjson','utf8').split('\n').filter(Boolean).map(JSON.parse).filter(i=>i.tradeTag).map(i=>[i.refName,i.tradeTag]));
const ess=[];for(const m of lies('Essence.lua').matchAll(/name = "([^"]+)", type = "[^"]*", tierLevel = (\d+), mods = \{([^}]*)\}/g)){const z={};for(const x of m[3].matchAll(/\["([^"]+)"\] = "([^"]+)"/g))if(idx[x[2]]!==undefined)z[x[1]]=idx[x[2]];if(Object.keys(z).length&&tag[m[1]])ess.push({n:m[1],id:tag[m[1]],z})}
fs.writeFileSync(__dirname+'/../src/daten/moeglich.json',JSON.stringify({mods,basen,ess}));
console.log('Mods',mods.length,'Basen',Object.keys(basen).length,'Essenzen',ess.length);
const bekannt=new Set(Object.values(T.mods).map(x=>x[0].toLowerCase()));const ohne={};for(const m of mods)for(const t of m.t){const n=t.replace(/[+-]?\(?-?\d+(\.\d+)?(-\d+(\.\d+)?\))?/g,'#').toLowerCase();if(!bekannt.has(n))ohne[n]=1}
console.log('Texte ohne Zuordnung',Object.keys(ohne).length,Object.keys(ohne).slice(0,12));
const fehl=Object.entries(T.basen).filter(([,e])=>!basen[e]).length;console.log('Basen ohne PoB-Daten',fehl);
