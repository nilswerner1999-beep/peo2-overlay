// Welches Attribut fuer „+5 zu einem beliebigen Attribut“? Erst Anforderungen der naechsten 10 Stufen, dann Nutzen.
const R=require('../daten/bedarf.json');const {verteidigung}=require('./aufwerten');const SK=require('./skills');
const KEY=['staerke','geschick','intelligenz'],NAME={staerke:'Stärke',geschick:'Geschick',intelligenz:'Intelligenz'};
const TYP={Warstaff:'Quarterstaff',TrapTool:'Trap'};const RT={koerper:'Body Armour',helm:'Helmet',handschuhe:'Gloves',stiefel:'Boots'};
const bis=(k,st)=>{const l=(R[k]||[]).filter(x=>x[0]<=st);return l.length?[1,2,3].map(i=>Math.max(...l.slice(-3).map(x=>x[i]))):[0,0,0]};
function rat(char){const st=Math.min(80,char.stufe+10),need=[0,0,0],wofuer=['','',''];const nimm=(v,t)=>v.forEach((x,i)=>{if(x>need[i]){need[i]=x;wofuer[i]=t}});
 const bo=char.vorlage==='Bogen',BU=require('./build'),bu=BU.von(char);const w=char.ausruestung.waffe||(bo?{art:'Bow'}:null);if(w)nimm(bis(TYP[w.art]||w.art,st),'Waffen');const art={ruestung:'str',ausweichen:'dex',schild:'int'}[verteidigung(char)];for(const t of Object.values(RT))nimm(bis(t+'|'+art,st),'Rüstung');
 // Schwertfertigkeiten verlangen Staerke und Geschick etwa in Hoehe der Stufe (Stufe 64: je 62)
 if(/Sword/.test(w?.art||'')&&SK.liste(char).some(x=>(x.w||[]).some(y=>/Sword/.test(y))))nimm([Math.ceil(3.5+.917*st),Math.ceil(3.5+.917*st),0],'Fertigkeiten');
 if(bu)nimm(BU.stufe(bu,char.stufe+6).attr,'Unterstützungsgemmen');
 const vonTeilen=k=>Object.values(char.ausruestung).reduce((a,i)=>a+(i?.werte?.[k]||0)+(i?.runenWerte?.[k]||0),0);
 const l=KEY.map((k,i)=>({k,name:NAME[k],hat:char.attribute[k]||0,ohneTeile:(char.attribute[k]||0)-vonTeilen(k),brauch:need[i],wofuer:wofuer[i]}));for(const x of l){x.fehlt=Math.max(0,x.brauch-x.hat);x.knapp=!x.fehlt&&x.ohneTeile<x.brauch}
 const f=l.filter(x=>x.fehlt).sort((a,b)=>b.fehlt-a.fehlt)[0];const zauber=/Zauber|Energie|Kreatur/.test(char.vorlage);const nutz=zauber?'intelligenz':bo?'geschick':'staerke';
 return{bis:st,liste:l,nimm:f?f.k:nutz,name:NAME[f?f.k:nutz],knoten:f?Math.ceil(f.fehlt/5):null,grund:f?`Für ${f.wofuer} bis Stufe ${st} brauchst du ${f.brauch}, du hast ${f.hat}.`:nutz==='geschick'?`Deine Anforderungen bis Stufe ${st} sind gedeckt. Bessere Bögen brauchen als Nächstes wieder Geschick.`:nutz==='staerke'?`Deine Anforderungen bis Stufe ${st} sind gedeckt. Stärke gibt 10 Leben je Knoten.`:`Deine Anforderungen bis Stufe ${st} sind gedeckt. Intelligenz gibt 10 Mana je Knoten.`,achtung:l.filter(x=>x.knapp).map(x=>`${x.name}: ${x.hat-x.ohneTeile} davon kommen von deiner Ausrüstung. Ohne sie wären es ${x.ohneTeile}, nötig sind ${x.brauch}.`)}}
module.exports={rat};
