// Spielt nach, was der Filter mit einem Item am Boden macht. Fuer die Vorschau im Panel und fuer die Tests vor jeder Version.
const bloecke=t=>{const o=[];let c=null;for(const z of t.split(/\r?\n/)){if(/^(Show|Hide)\b/.test(z)){c={art:z.slice(0,4),t:z.replace(/^\w+ #? ?/,''),b:[],s:[]};o.push(c)}else if(c&&/^\s+[^\s#]/.test(z)){const m=z.trim();(/^(Set|Play|Minimap|Disable|Continue|Custom)/.test(m)?c.s:c.b).push(m)}else if(/^\S/.test(z))c=null}return o};
const R=['Normal','Magic','Rare','Unique'];
function passt(b,i){return b.every(z=>{const [,k,op,v]=z.match(/^(\w+)\s*(>=|<=|==|=|<|>)?\d*\s*(.*)$/)&&/^HasExplicitMod/.test(z)?[0,'HasExplicitMod','','']:z.match(/^(\w+)\s*(>=|<=|==|=|<|>)?\s*(.*)$/);if(k==='HasExplicitMod')return[...z.matchAll(/"(.*?)"/g)].some(m=>(i.mods||[]).includes(m[1]));
 const l=[...v.matchAll(/"(.*?)"/g)].map(m=>m[1]),w=l.length?l:v.split(/\s+/);const vergl=(a,x)=>op==='>='?a>=x:op==='<='?a<=x:op==='<'?a<x:op==='>'?a>x:a===x;
 if(k==='Rarity')return op&&!/^==?$/.test(op)?vergl(R.indexOf(i.Rarity),R.indexOf(w[0])):w.includes(i.Rarity);if(k==='BaseType'||k==='Class')return w.some(x=>op==='=='?i[k]===x:(i[k]||'').includes(x));
 if(/^(True|False)$/i.test(v.trim()))return!!i[k]===/^true$/i.test(v.trim());const a=i[k]??0;return typeof a==='string'?w.includes(a):vergl(a,+w[0])})}
// Erster Treffer gewinnt. „Continue“ macht beim naechsten Block weiter
function urteil(B,i){let l=null;for(const b of B)if(passt(b.b,i)){l=b;if(!b.s.includes('Continue'))return b}return l}
const G=[['Two Hand Swords','Tyrant Blade',{}],['Two Hand Swords','Ancestral Sword',{}],['Body Armours','Vile Robe',{BaseEnergyShield:200}],['Body Armours','Conqueror Plate',{BaseArmour:500}],['Bows','Warmonger Bow',{}],['Boots','Tasalian Greaves',{BaseArmour:300}],['Rings','Prismatic Ring',{}],['Belts','Heavy Belt',{}],['Amulets','Solar Amulet',{}]];
const probe=(r,[c,b,x],t)=>({Rarity:r,Class:c,BaseType:b,UnidentifiedItemTier:t===1?0:t,ItemLevel:80,AreaLevel:80,DropLevel:70,Quality:0,Sockets:0,WaystoneTier:0,StackSize:1,...x});
// 90 nachgestellte Funde: 9 Basen, magisch und selten, Fundstufe 1 bis 5
const proben=()=>['Magic','Rare'].flatMap(r=>G.flatMap(g=>[1,2,3,4,5].map(t=>({r,b:g[1],t,i:probe(r,g,t)}))));
const signal=b=>!b||b.art==='Hide'?'weg':null;
module.exports={bloecke,passt,urteil,proben,signal,G,probe};
