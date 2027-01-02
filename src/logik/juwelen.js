// Juwelenfassungen im Passivbaum: was gehoert hinein, was hilft bis dahin, wo findet man es
const B=require('./baum'),SK=require('./skills'),L=require('../daten/juwelen.json'),T=require('../daten/texte.json');
const FARBE={R:'Rubin',S:'Smaragd',B:'Saphir'};
const fassungen=c=>(c.belegt||[]).filter(i=>B.K[i]?.t==='J');
const offen=c=>fassungen(c).filter(i=>!c.juwelen?.[i]);
// Die besten Werte fuer diesen Charakter. Jeder Wert mit seinem hoechsten Wurf gerechnet, je Gruppe einmal
function werte(c){const s=SK.sicht(c),g=new Map();for(const x of L){const v=B.textWert(x.e.replace(/\((-?[\d.]+)-(-?[\d.]+)\)/g,(_,a,b)=>Math.max(+a,+b)),s);if(v<4)continue;const a=g.get(x.g);if(!a||v>a.v)g.set(x.g,{...x,v})}return[...g.values()].sort((a,b)=>b.v-a.v)}
// Zwei Praefixe und zwei Suffixe passen auf ein seltenes Juwel. Die Farbe mit der besten Summe gewinnt
function farbe(l){let b=null;for(const f of 'RSB'){const q=l.filter(x=>x.f.includes(f)),w=['P','S'].flatMap(s=>q.filter(x=>x.s===s).slice(0,2)),n=w.reduce((a,x)=>a+x.v,0);if(!b||n>b.n)b={f,n,l:q}}return b}
const netz=(liga,q)=>'https://www.pathofexile.com/trade2/search/poe2/'+encodeURIComponent(liga)+'?q='+encodeURIComponent(JSON.stringify(q));
function prismaLink(liga,skill){const k='# zur stufe aller '+skill.toLowerCase()+' fertigkeiten',id=T.ids[k],opt=T.mods[k]?.[2];return id?netz(liga,{query:{status:{option:'securable'},name:'Prism of Belief',type:'Diamond',stats:[{type:'and',filters:[{id:opt?`${id}|${opt}`:id,value:{min:1}}]}]},sort:{price:'asc'}}):null}
function suche(liga,l,hoechst){const ids=[...new Set(l.map(x=>x.i))].slice(0,6);return netz(liga,{query:{status:{option:'securable'},stats:[{type:'count',value:{min:2},filters:ids.map(id=>({id}))}],filters:{type_filters:{filters:{category:{option:'jewel'},rarity:{option:'nonunique'}}},misc_filters:{filters:{corrupted:{option:'false'}}},...(hoechst?{trade_filters:{filters:{price:{option:'exalted',max:hoechst}}}}:{})}},sort:{price:'asc'}})}
// prisma: {skill,fassung} aus dem Build, sonst null
function seite(c,{liga,hoechst,prisma}){const l=werte(c),f=farbe(l);if(!f?.l.length)return null;const top=f.l.slice(0,5),geplant=(c.geplant||[]).map((id,i)=>({id,in:i+1})).filter(x=>B.K[x.id]?.t==='J');
 const pr=prisma&&!c.haken?.prisma?prisma:null,selten=()=>({art:'selten',t:`Seltener ${FARBE[f.f]}`,z:'Mindestens zwei dieser Werte sollten drauf sein. Je mehr, desto besser.'});
 const was=id=>pr&&id===pr.fassung?{art:'prisma',t:'Prisma des Glaubens',z:`Einzigartiger Diamant. Auf dem Juwel muss „Stufe aller ${pr.skill} Fertigkeiten“ stehen, sonst bringt er dir nichts.`,link:prismaLink(liga,pr.skill),bis:`Bis du eins hast: irgendein ${FARBE[f.f]} mit einem der Werte unten. Leer bringt die Fassung gar nichts.`}:selten();
 return{farbe:FARBE[f.f],werte:top.map(x=>({t:x.t,farben:[...x.f].map(y=>FARBE[y])})),link:suche(liga,f.l,hoechst),hoechst,offen:offen(c).map(id=>({id,...was(id)})),voll:fassungen(c).filter(i=>c.juwelen?.[i]).map(id=>({id})),naechste:geplant.length?{...geplant[0],...was(geplant[0].id)}:null}}
// Hebt dieses Juwel eine Fertigkeit, die du wirklich benutzt? „+2 zur Stufe aller Geladener Schlag Fertigkeiten“
function teil(it,c){if(it?.art!=='Jewel')return null;const o={offen:offen(c).length,fassungen:fassungen(c).length};for(const m of it.mods||[]){const t=(m.text||'').match(/^\+(\d+)(?:\(.*?\))? (?:zur Stufe aller (.+?)[- ]Fertigkeiten|to Level of all (.+?) Skills)$/);if(!t)continue;const n=(t[2]||t[3]).toLowerCase(),x=SK.liste(c).find(y=>!y.std&&(y.n.toLowerCase()===n||String(T.gemmen[y.n]||'').toLowerCase()===n));if(x)Object.assign(o,{skill:x.n,stufe:+t[1],text:m.text})}return o}
module.exports={teil,FARBE,fassungen,offen,werte,farbe,seite,prismaLink,suche};
