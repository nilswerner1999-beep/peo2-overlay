// Woran stirbst du? Jeder Tod mit Ort, Uhrzeit, Kartenstufe und den Widerstaenden von da. Daraus ein Satz, der hilft
const N={feuer:'Feuer',kaelte:'Kälte',blitz:'Blitz',chaos:'Chaos'};
const haeufig=(l,f)=>{const m=new Map();for(const x of l){const k=f(x);if(k===null||k===undefined)continue;m.set(k,(m.get(k)||0)+1)}return[...m].sort((a,b)=>b[1]-a[1])};
const zeitraum=h=>h<6?'nachts zwischen 0 und 6 Uhr':h<12?'vormittags':h<18?'nachmittags':'abends zwischen 18 und 24 Uhr';
// wid: [{k, fehlt}] von jetzt
function auswerten(tode,wid=[]){const l=(tode||[]).slice(-60),n=l.length,o=[];if(!n)return{n:0,l:[],tipp:null};
 const ort=haeufig(l,x=>x.ort)[0],zeit=haeufig(l,x=>zeitraum(new Date(x.t).getHours()))[0],stufe=haeufig(l,x=>x.tier||null)[0],mitWid=l.filter(x=>x.fehlt),frueh=l.filter(x=>x.ms>0&&x.ms<6e4).length,boss=l.filter(x=>x.boss).length;
 const res=Object.keys(N).map(k=>[k,mitWid.filter(x=>x.fehlt[k]>=10).length]).sort((a,b)=>b[1]-a[1])[0];
 if(ort&&ort[1]>=2)o.push({ik:'karte',t:ort[0],z:`${ort[1]} von ${n} Toden`});if(stufe&&stufe[1]>=2)o.push({ik:'ziel',t:`Karten der Stufe ${stufe[0]}`,z:`${stufe[1]} von ${n} Toden`});if(zeit&&zeit[1]>=3&&zeit[1]/n>=.4)o.push({ik:'uhr',t:zeit[0][0].toUpperCase()+zeit[0].slice(1),z:`${zeit[1]} von ${n} Toden`});if(res&&res[1]>=2)o.push({ik:'schild',t:`Zu wenig ${N[res[0]]}widerstand`,z:`bei ${res[1]} von ${mitWid.length} Toden`});if(boss>=2)o.push({ik:'schwert',t:'Im Bosskampf',z:`${boss} von ${n} Toden`});if(frueh>=2)o.push({ik:'tempo',t:'In der ersten Minute einer Karte',z:`${frueh} von ${n} Toden`});
 const jetzt=wid.filter(w=>w.fehlt>=10).sort((a,b)=>b.fehlt-a.fehlt)[0];
 const tipp=res&&res[1]>=2&&jetzt?.k===res[0]?{t:`Erst ${N[res[0]]}widerstand hochziehen`,z:`Dir fehlen noch ${Math.round(jetzt.fehlt)} %. Das war bei den meisten Toden so.`,ziel:'wid'}:jetzt?{t:`${N[jetzt.k]}widerstand fehlt`,z:`Noch ${Math.round(jetzt.fehlt)} % bis zum Ziel.`,ziel:'wid'}:boss/n>=.5?{t:'Bosse sind dein Problem, nicht die Karten',z:'Heb dir vor dem Boss ein volles Fläschchen auf und lauf erst einmal im Kreis.',ziel:'probleme'}:stufe&&stufe[1]/n>=.5&&stufe[0]>1?{t:`Spiel kurz Karten der Stufe ${stufe[0]-1}`,z:`Die meisten Tode waren auf Stufe ${stufe[0]}.`,ziel:'auf'}:{t:'Mehr Leben und Rüstung suchen',z:'Deine Widerstände passen, es trifft dich also einfach zu hart.',ziel:'probleme'};
 return{n,l:o.slice(0,5),tipp,letzte:l.slice(-5).reverse()}}
module.exports={auswerten,zeitraum,N};
