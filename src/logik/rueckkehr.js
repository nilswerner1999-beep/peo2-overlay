// Laengere Pause gemacht? Dann sagt die Startseite der Reihe nach, was neu gelesen werden soll. Abgehakt wird von selbst, sobald etwas gelesen ist
const STD=36e5,AB=6*STD,DANACH=6*STD;
const FN={waehrung:'Währung',runen:'Runen',gemmen:'Gemmen',essenzen:'Essenzen',riss:'Riss',delirium:'Delirium',ritual:'Ritual',expedition:'Expedition',abgrund:'Abgrund',kerne:'Seelenkerne',idole:'Idole',wegsteine:'Wegsteine'},MUSS=['waehrung','runen','gemmen'];
// Ohne Aufzeichnung zaehlt das juengste, was je gelesen wurde
const anfang=(s,c)=>Math.max(0,...Object.values(s.faecher||{}),...Object.values(c.slotZeit||{}),c.gelesen?.zeit||0,c.baumZeit||0);
// s.gespielt: zuletzt etwas vom Spiel gehoert. s.wieder: {seit: letzte Runde, ab: ab wann Gelesenes zaehlt, los: wirklich wieder im Spiel}
function spiel(s,c,t){if(!Number.isFinite(t))return false;s.gespielt??=anfang(s,c)||t;if(t<=s.gespielt)return false;const neu=t-s.gespielt>=AB;
 if(neu){if(s.wieder?.seit!==s.gespielt)s.wieder={seit:s.gespielt,ab:t};s.wieder.los=t}s.gespielt=t;return neu}
function pause(s,c,jetzt){s.gespielt??=anfang(s,c)||jetzt;if(jetzt-s.gespielt>=AB&&s.wieder?.seit!==s.gespielt)s.wieder={seit:s.gespielt,ab:jetzt};const w=s.wieder;return w&&!w.weg&&!(w.los&&jetzt-w.los>DANACH)?w:null}
const dauer=ms=>{const h=Math.round(ms/STD);if(h<48)return`${h} Stunden`;return`${Math.round(h/24)} Tage`};
function stand(s,c,jetzt,o){const w=pause(s,c,jetzt),ab=w?w.ab:jetzt-24*STD,ok=t=>!!t&&t>=ab,f={...(s.faecher||{}),...(c.steine?.zeit||s.steine?.zeit?{wegsteine:c.steine?.zeit||s.steine?.zeit}:{})};
 const anders=o.plaetze.filter(x=>x.neu).map(x=>x.n),fehlt=o.plaetze.filter(x=>!x.da).map(x=>x.n),unklar=o.plaetze.some(x=>x.unklar),muss=MUSS.filter(k=>f[k]);if(!muss.length)muss.push('waehrung');const mehr=Object.keys(FN).filter(k=>!muss.includes(k)&&f[k]);
 const l=[
  {k:'werte',n:'Werte',ik:'person',t:'Charakterfenster öffnen',taste:'C',z:'Liest deine Stufe und deine Widerstände.',zeit:c.geschaetzt?0:c.gelesen?.zeit||0},
  {k:'teile',n:'Ausrüstung',ik:'schild',t:'Inventar öffnen',taste:'I',z:'Merkt, ob du etwas anderes trägst als beim letzten Mal.',zeit:c.bilderZeit||0,anders,fehlt,nochmal:unklar&&!!c.bilderZeit&&!anders.length&&!fehlt.length,sperrt:anders.length>0||fehlt.length>0||unklar},
  {k:'baum',n:'Passivbaum',ik:'baum',t:'Passivbaum öffnen',taste:'P',z:'Einmal ganz herauszoomen, dann findet es alle Punkte.',zeit:c.baumZeit||0},
  {k:'truhe',n:'Truhe',ik:'truhe',t:'Truhe öffnen, jedes Fach einzeln',z:'Fach anklicken, Maus von den Symbolen nehmen, Taste drücken. Dann das nächste. Im Gemmenfach auch blättern, bis alles einmal zu sehen war.',zeit:Math.min(...muss.map(k=>f[k]||0)),fach:[...muss.map(k=>({n:FN[k],da:ok(f[k])})),...mehr.map(k=>({n:FN[k],da:ok(f[k]),frei:true}))]}];
 for(const x of l){x.da=ok(x.zeit)&&!x.sperrt;x.alt=x.zeit?Math.floor((jetzt-x.zeit)/864e5):null}
 const offen=l.filter(x=>!x.da).length;return{aktiv:!!w&&offen>0,fertig:!!w&&!offen,pause:w?dauer((w.los||jetzt)-w.seit):null,schritte:l,offen}}
module.exports={spiel,pause,stand,dauer,AB};
