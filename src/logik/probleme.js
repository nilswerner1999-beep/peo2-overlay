// „Was stoert dich beim Kaempfen?“ Angekreuzte Probleme heben die passenden Werte an. Danach richten sich Karte, Suche und Baum.
const T=require('../daten/texte.json');const {W,SLOTNAME,RES,VORLAGEN,refIch}=require('./werte');const P=require('./pool');const BA=require('./basis');
const MAX=3;
// g: Mindestgewicht, solange angekreuzt. baum: [Muster, Punkte je 1 Einheit]. waffe/ruest: Rune [Kennung, Wirkung]
const LISTE={
 mana:{n:'Mana geht zu schnell leer',ik:'tropfen',f:'mana',g:{manaraub:4,manaregen:3,mana:2.5,manaKill:1.5},waffe:['greater-mind-rune','7 % des physischen Schadens als Mana'],ruest:['greater-inspiration-rune','+18 % Manaregeneration'],
  baum:[[/^(\d+)% increased Mana Regeneration Rate/i,.5],[/^(\d+)% increased maximum Mana/i,1.4],[/^\+(\d+) to maximum Mana/i,.12],[/(\d+)% increased Mana Cost Efficiency/i,1.5],[/(\d+)% reduced .*Mana Cost/i,1.5],[/(\d+)% of .*Leeched as Mana/i,3],[/Recover (\d+)% of (?:your )?maximum Mana/i,4]]},
 lauf:{n:'Ich laufe zu langsam',ik:'tempo',f:'gruen',g:{tempo:10},baum:[[/^(\d+)% increased Movement Speed/i,4]]},
 angriff:{n:'Meine Angriffe sind zu langsam',ik:'schwert',f:'orange',g:{angrifftempo:6},baum:[[/^(\d+)% increased (?:Attack|Skill) Speed/i,2.5]]},
 schaden:{n:'Gegner sterben zu langsam',ik:'ziel',f:'rot',g:{dps:15,flachPhys:5,nahkampfStufe:6,angrifftempo:4,flachEle:2.5,krit:1.5,kritSchaden:1.5},baum:[[/^(\d+)% increased .*(?:Physical|Melee|Attack)(?: \w+)* Damage/i,.8],[/^(\d+)% increased (?:Attack|Skill) Speed/i,1.2]]},
 treffer:{n:'Wenige Treffer hauen mich um',ik:'schild',f:'grau',g:{leben:7,lebenProz:5,ruestung:4},baum:[[/^(\d+)% increased maximum Life/i,3],[/^\+(\d+) to maximum Life/i,.18],[/^(\d+)% increased Armour(?! Break)/i,.4],[/(\d+)% of Armour also applies/i,.5]]},
 heilung:{n:'Mein Leben füllt sich zu langsam',ik:'herz',f:'leben',g:{raub:5,regen:3,lebenTreffer:1.5},waffe:['greater-body-rune','7 % des physischen Schadens als Leben'],baum:[[/Regenerate ([\d.]+)% of maximum Life per second/i,9],[/(\d+)% increased Life Regeneration rate/i,.5],[/(\d+)% of .*Leeched as Life/i,3],[/(\d+)% increased amount of Life Leeched/i,.5]]},
 element:{n:'Feuer, Kälte oder Blitz tut weh',ik:'flamme',f:'feuer',g:{feuer:6,kaelte:6,blitz:6},baum:[[/^\+(\d+)% to all Elemental Resistances/i,3],[/^\+(\d+)% to (?:Fire|Cold|Lightning) Resistance/i,1.2],[/(\d+)% of Armour also applies to (?:Elemental|Fire|Cold|Lightning)/i,.8]]},
 chaos:{n:'Chaos oder Gift tut weh',ik:'chaos',f:'chaos',g:{chaos:5},baum:[[/^\+(\d+)% to Chaos Resistance/i,1.8]]},
 betaeubt:{n:'Ich werde ständig betäubt',ik:'blitz',f:'blitz',g:{betaeubung:3},ruest:['greater-stone-rune','+110 Betäubungsschwelle'],baum:[[/(\d+)% increased Stun Threshold/i,.7]]},
 verfehlt:{n:'Ich verfehle oft',ik:'ziel',f:'indigo',g:{genauigkeit:3.5},waffe:['greater-vision-rune','+120 Treffgenauigkeit'],baum:[[/(\d+)% increased (?:Melee )?Accuracy/i,.9]]},
};
// Mit dem Bogen zaehlen andere Werte. Raub gibt es nur vom physischen Schaden, davon hat ein Elementar-Bogen kaum etwas
const fern=char=>char?.vorlage==='Bogen';
const G=(p,char)=>{const g=LISTE[p].g;if(!fern(char))return g;const {nahkampfStufe,raub,manaraub,...r}=g;return nahkampfStufe?{...r,flachPhys:3,flachEle:5,projektilStufe:6,krit:.1,kritSchaden:.1}:r};
const an=char=>(char?.probleme||[]).filter(k=>LISTE[k]).slice(0,MAX);
function gewichte(char,g){const l=an(char);if(!l.length)return g;const o={...g};for(const p of l)for(const [k,v] of Object.entries(G(p,char)))o[k]=Math.max(v,(o[k]||0)*1.5);return o}
// Welche angekreuzten Probleme betrifft dieser Wert?
const zu=(k,char)=>an(char).filter(p=>G(p,char)[k]&&!(p==='schaden'&&(['krit','kritSchaden'].includes(k)||k==='flachEle'&&!fern(char))));
// Zusatzpunkte fuer eine Zeile im Passivbaum
// Bedingte Wirkungen zaehlen wie im uebrigen Baum nur zum Teil
const bedingt=z=>/channelling|allies|spells|curses|totems|minions/i.test(z)?0:/low life|surrounded|fully broken|stunned|immobili/i.test(z)?.2:/\b(if|while|when|against|per|recently|during)\b/i.test(z)?.45:1;
const baum=(z,l)=>bedingt(z)*(l||[]).reduce((a,p)=>{for(const [m,x] of LISTE[p]?.baum||[]){const t=z.match(m);if(t)return a+x*parseFloat(t[1])}return a},0);
const zahl=x=>(Math.round(x*10)/10).toLocaleString('de-DE');const eh=k=>W[k][3]?' %':'';
const hat=(it,k)=>(it?.werte?.[k]||0)+(it?.runenWerte?.[k]||0);
const teile=char=>Object.entries(char.ausruestung||{}).filter(([,i])=>i?.slot);
// Was gibt deine Ausruestung schon her, und von welchem Teil kommt es?
function stand(p,char){return Object.keys(G(p,char)).filter(k=>!['dps','ruestung','lebenProz','krit','kritSchaden','flachEle'].includes(k)&&!RES.includes(k)).map(k=>{const l=teile(char).filter(([,i])=>hat(i,k)>0);return{k,n:W[k][0],w:zahl(l.reduce((a,[,i])=>a+hat(i,k),0))+eh(k),von:l.map(([s])=>SLOTNAME[s]).join(', '),summe:l.length}})}
// Welche Plaetze koennen das Problem loesen? Verglichen mit dem, was auf deiner Stufe moeglich ist
function plaetze(p,char,g){const aus=[];
 if(p==='schaden'&&char.ausruestung.waffe)aus.push({slot:'waffe',k:'dps',gewinn:99});
 for(const [slot,it] of teile(char)){if(it.slot==='waffe')continue;const l=[];for(const k of Object.keys(G(p,char))){if(['dps','ruestung'].includes(k))continue;let max=P.besterWert({...it,ilvl:char.stufe},k);if(!max)continue;const jetzt=it.werte?.[k]||0;let luecke=1;if(RES.includes(k)){const rest=teile(char).filter(([s])=>s!==slot).reduce((a,[,i])=>a+hat(i,k),0)+(char.extra?.[k]||0);const f=75+(k==='chaos'?0:char.zielAbzug)-rest;if(f<=5)continue;max=Math.min(max,f)}
   if(jetzt>=max*.6)continue;l.push({slot,k,jetzt,max,gewinn:g[k]*(max-jetzt)/refIch(k,slot)*luecke})}
  l.sort((a,b)=>b.gewinn-a.gewinn);if(l[0])aus.push({...l[0],weitere:l.slice(1,3)})}
 aus.sort((a,b)=>b.gewinn-a.gewinn);const ring=aus.find(x=>/^ring/.test(x.slot));return aus.filter(x=>!/^ring/.test(x.slot)||x===ring).slice(0,3)}
// Ab welchem Wert ist ein Fund eine echte Hilfe? Tempo gibt es nur in 5er-Schritten
const muss=x=>x.k==='tempo'?Math.max(10,Math.floor(Math.max(x.max*.75,x.jetzt+5)/5)*5):Math.max(1,Math.floor(Math.max(x.max*.5,x.jetzt*1.2)));
const name=id=>T.waehrung[id]||id;
function runen(p,char,ex,habe=()=>false){const L=LISTE[p],aus=[];if(char.stufe<30)return aus;const kosten=l=>{l=l.filter(i=>!habe(i));if(!l.length)return', hast du schon';const s=l.map(ex);return s.some(x=>x===null)?'':`, ca. ${zahl(s.reduce((a,b)=>a+b,0))} Erhabene`};
 const w=char.ausruestung.waffe;if(L.waffe&&!(fern(char)&&p!=='verfehlt')&&w?.waffe&&!w.verderbt&&!w.gespiegelt&&w.fassungen){const [id,t]=L.waffe;const schon=w.runen.some(r=>L.g[r.key]||/Mana|Leben|Treffgen/.test(r.text)&&new RegExp({mana:'Mana',heilung:'Leben',verfehlt:'Treffgen'}[p]||'^$').test(r.text));
  if(!schon){const frei=w.fassungen>BA.belegt(w);const m=t=>{const v=[...t.matchAll(/\d+(?:[.,]\d+)?/g)].map(x=>+x[0].replace(',','.'));return v.reduce((a,b)=>a+b,0)/Math.max(1,v.length)};const alt=frei?null:[...w.runen].sort((a,b)=>m(a.text)-m(b.text))[0];
   aus.push({id,t:`${name(id)} in die Waffe: ${t}`,z:`${frei?'Freie Fassung':`Ersetzt „${alt.text}“, die alte Rune ist dann weg`}${kosten([id])}`})}}
 if(L.ruest){const [id,t]=L.ruest;const l=teile(char).filter(([,i])=>['helm','koerper','handschuhe','stiefel'].includes(i.slot)&&!i.verderbt&&!i.gespiegelt).map(([s,i])=>({s,i,frei:i.fassungen-BA.belegt(i),neu:BA.fassMax(i)-i.fassungen})).filter(x=>x.frei>0||x.neu>0).sort((a,b)=>b.frei-a.frei)[0];const eng=RES.some(k=>k!=='chaos'&&teile(char).reduce((a,[,i])=>a+hat(i,k),0)+(char.extra?.[k]||0)<50+(char.zielAbzug||0));
  if(l)aus.push({id,t:`${name(id)} in ${{helm:'den Helm',koerper:'die Körperrüstung',handschuhe:'die Handschuhe',stiefel:'die Stiefel'}[l.i.slot]}: ${t}`,z:`${l.frei>0?'Freie Fassung':`Vorher Fassung einbauen mit ${name('artificers')}`}${kosten(l.frei>0?[id]:[id,'artificers'])}${eng?'. Den Platz brauchst du aber auch für Widerstände':''}`})}
 return aus}
// Was sofort hilft, moeglichst mit deinen eigenen Zahlen
function sofort(p,char){const a=char.ausruestung||{},l=[],z=(t,x='')=>l.push({t,z:x});const h=k=>teile(char).filter(([,i])=>hat(i,k)>0).sort((x,y)=>hat(y[1],k)-hat(x[1],k));
 if(p==='mana'){const r=h('manaregen');if(r[0])z(`${a[r[0][0]].name} (${SLOTNAME[r[0][0]]}) nicht ersatzlos ablegen`,`Von dort kommen ${zahl(hat(r[0][1],'manaregen'))} % Manaregeneration`);z('Eine Unterstützungsgemme testweise herausnehmen','Viele erhöhen die Manakosten. Fang bei der Fertigkeit an, die du am häufigsten drückst');z('Das höchste Manafläschchen nehmen, das du tragen kannst','Höhere Basis füllt mehr Mana auf')}
 if(p==='lauf'){const s=a.stiefel;if(s){const m=P.besterWert({...s,ilvl:char.stufe},'tempo'),j=hat(s,'tempo');if(m&&j<m)z(j?`Deine Stiefel geben nur ${j} % Lauftempo`:'Deine Stiefel geben gar kein Lauftempo',`Auf deiner Stufe sind bis ${m} % möglich. Das ist fast immer der größte Hebel`)}z('Zwischen Kämpfen sprinten','Ausweichrolle gedrückt halten')}
 if(p==='angriff'&&a.waffe){z('Die Waffe bestimmt das Grundtempo',`Schau beim nächsten ${fern(char)?'Bogen':'Schwert'} auf „Angriffe pro Sekunde“, nicht nur auf den Schaden`);if(!hat(a.handschuhe,'angrifftempo'))z('Deine Handschuhe geben kein Angriffstempo','Neben der Waffe ist das der beste Platz dafür')}
 if(p==='schaden'&&a.waffe)z(`Deine Waffe hat ${Math.round(a.waffe.kopf.dps||0)} Schaden pro Sekunde`,`${fern(char)?'Beim Bogen':'Beim Nahkampf'} hängt fast der ganze Schaden daran. Zuerst die Waffe, dann der Rest`);
 if(p==='treffer'){const o=teile(char).filter(([,i])=>i.slot!=='waffe'&&!hat(i,'leben')).map(([s])=>SLOTNAME[s]);if(o.length)z(`Kein Leben auf: ${o.join(', ')}`,'Diese Teile zuerst ersetzen')}
 if(p==='heilung'){if(!fern(char)&&!h('raub').length)z('Du hast keinen Lebensraub auf der Ausrüstung','Den gibt es auf Ringen, Handschuhen und Waffen');z('Das höchste Lebensfläschchen nehmen, das du tragen kannst','')}
 if(p==='element'||p==='chaos'){const U=require('./urteil');const b=U.bedarf(char).filter(x=>x.fehlt>0&&(p==='chaos')===(x.k==='chaos')).sort((x,y)=>y.fehlt-x.fehlt);if(b[0])z(`${b[0].name}: ${Math.round(b[0].jetzt)} %, dir fehlen ${Math.round(b[0].fehlt)} %`,p==='chaos'?'In der Kampagne reicht oft weniger, in Maps wird es wichtig':'Damit anfangen. Runen dafür stehen unter „Plan“, „Alle Teile und dein Vorrat“');else z('Hier fehlt dir nichts','Dann sind eher Leben oder Rüstung das Problem')}
 if(p==='betaeubt')z('Mehr Leben hilft mit','Die Betäubungsschwelle richtet sich nach deinem maximalen Leben');
 if(p==='verfehlt'){const T2=require('./treffer'),q=Math.round(T2.chance(char)*100);z(`Errechnete Trefferchance: ${q} %`,q>=98?'Daran liegt es kaum. Verfehlst du trotzdem, steht der Gegner meist zu weit weg: Mit Abstand sinkt die Trefferchance':`Nötig sind bei deiner Stufe etwa ${Math.round(1.2*1.2*T2.AUSW[Math.min(99,char.stufe-1)]/.871)} Treffgenauigkeit, du hast ${Math.round(T2.wert(char))}. Geschick erhöht sie auch`)}
 return l}
module.exports={LISTE,MAX,an,gewichte,zu,baum,stand,plaetze,muss,runen,sofort};
