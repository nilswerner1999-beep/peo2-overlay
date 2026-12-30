// Baut src/daten/*.json aus GGGs Baum-Export und den EE2-Textdaten (MIT).
const fs=require('fs');const [,,TREE,EE2]=process.argv;const aus=__dirname+'/../src/daten/';
const zeilen=l=>fs.readFileSync(`${EE2}/renderer/public/data/${l}`,'utf8').split('\n').filter(Boolean).map(JSON.parse);
const norm=s=>s.replace(/[+-]?#/g,'#').replace(/\s+/g,' ').trim().toLowerCase();
const mods={},refDe={};
const stat=s=>{for(const m of s.matchers||[]){const k=norm(m.string);(mods[k]??=[s.ref,m.negate?-1:1,m.value??null]);if(!m.negate&&m.value==null)(refDe[norm(s.ref)]??=m.string);if(m.negate)refDe['-'+norm(s.ref)]??=m.string}};
for(const z of zeilen('de/stats.ndjson'))z.stats?z.stats.forEach(stat):stat(z);
const waehrung={},uniques={},basen={},art={},ids={},gemmen={};
const handel=st=>{for(const m of st.matchers||[]){const i=st.trade?.ids||{};const e=i.explicit?.[0]||i.implicit?.[0];if(e)ids[norm(m.string)]??=e}};for(const z of zeilen('de/stats.ndjson'))z.stats?z.stats.forEach(handel):handel(z);
for(const i of zeilen('de/items.ndjson')){if(i.tradeTag)waehrung[i.tradeTag]=i.name;if(i.namespace==='UNIQUE')uniques[i.name]??=i.refName;if(i.namespace==='GEM'&&!/DNT/.test(i.name))gemmen[i.name]??=i.refName;if(i.namespace==='ITEM'){basen[i.name]??=i.refName;art[i.name]??=i.craftable?.category||''}}
fs.writeFileSync(aus+'texte.json',JSON.stringify({mods,waehrung,uniques,basen,art,ids,gemmen}));
const d=JSON.parse(fs.readFileSync(TREE+'/data.json'));
const ohneTag=s=>s.replace(/\[([^\]|]*\|)?([^\]]*)\]/g,'$2').replace(/<[^>]*>/g,'').replace(/[{}]/g,'');
let ja=0,nein=0;const fehl={};
const HAND={'# to any attribute':'# zu einem beliebigen Attribut','#% increased armour and evasion rating':'#% erhöhte Rüstung und Ausweichen','#% increased attack area damage':'#% erhöhter Flächenschaden von Angriffen','#% increased damage with two handed weapons':'#% erhöhter Schaden mit Zweihandwaffen','#% increased damage with one handed weapons':'#% erhöhter Schaden mit Einhandwaffen','#% increased area damage':'#% erhöhter Flächenschaden'};Object.assign(refDe,HAND);
const deutsch=s=>{const v=[];const k=s.replace(/[+-]?\d+(\.\d+)?/g,x=>{v.push(x);return '#'});let t=refDe[norm(k)];if(!t&&/reduced|less/.test(k)){t=refDe['-'+norm(k.replace('reduced','increased').replace('less','more'))]}
 if(!t||(t.match(/#/g)||[]).length!==v.length){nein++;fehl[k]=(fehl[k]||0)+1;return s}ja++;let i=0;return t.replace(/\+?#/g,()=>v[i++])};
const kurz=n=>{const st=(n.stats||[]).flatMap(s=>ohneTag(s).split('\n')).map(s=>s.trim()).filter(Boolean);return{n:n.name,s:st,d:st.map(deutsch)}};
const knoten={};
for(const [k,n] of Object.entries(d.nodes)){if(n.x===undefined||n.isMastery||n.ascendancyId||n.isAscendancyStart)continue;
 knoten[k]={i:n.id,x:Math.round(n.x),y:Math.round(n.y),...kurz(n),a:n.out.concat(n.in),t:n.classStartIndex!==undefined?'S':n.isKeystone?'K':n.isNotable?'N':n.isJewelSocket?'J':n.isGenericAttribute?'A':'k'};if(n.unlockConstraint||n.isBlighted)knoten[k].g=1}
for(const n of Object.values(knoten))n.a=[...new Set(n.a)].filter(o=>knoten[o]);
const ersatz={};for(const [k,n] of Object.entries(d.skillOverrides))ersatz[k]=kurz(n);
const klassen=d.classes.map((c,i)=>{const start=Object.keys(d.nodes).find(k=>(d.nodes[k].classStartIndex||[]).includes(i));return{n:c.name,start,ersatz:c.overridePairs||{},asz:c.ascendancies.map(a=>[a.id,a.name])}});
fs.writeFileSync(aus+'baum.json',JSON.stringify({knoten,ersatz,klassen}));
console.log('Mods',Object.keys(mods).length,'Währungen',Object.keys(waehrung).length,'Uniques',Object.keys(uniques).length,'Knoten',Object.keys(knoten).length,'deutsch',ja,'englisch',nein);
console.log(klassen.map(c=>c.n+':'+c.start+':'+Object.keys(c.ersatz).length).join(' '));
console.log(Object.entries(fehl).sort((a,b)=>b[1]-a[1]).slice(0,25));
