// Wegsteine: Was tut dieser Stein deinem Charakter, bist du bereit dafuer, was bringt er, und was ist der guenstigste naechste Schritt?
// Die Werte und ihre Beute stammen aus den Spieldaten (src/daten/wegsteine.json), die Gefahr haengt am Charakter
const M=require('../daten/wegsteine.json');
const norm=s=>String(s||'').replace(/[+-]?(?:\([^)]*\)|\d+(?:[.,]\d+)?)/g,'#').replace(/\s+/g,' ').trim().toLowerCase();
const ALLE=new Map();for(const [g,m] of Object.entries(M))for(const k of m.k)ALLE.set(k,g);
const finde=m=>ALLE.get(norm(m.text))||ALLE.get(norm(m.ref))||null;
const LOHN={selten:['Seltenheit der Beute',1],monster:['Magische und seltene Monster',.9],gruppe:['Größere Gruppen',1.6],kraft:['Schlagkraft der Monster',.9],fund:['Mehr Wegsteine',.2]};
const KOPF=[['selten',/^(?:Gegenstandsseltenheit|Seltenheit von Gegenständen|Item Rarity)[^:]*: \+?(\d+)%/im],['monster',/^(?:Monster-?[Ss]eltenheit|Seltene Monster|Monster Rarity)[^:]*: \+?(\d+)%/im],['gruppe',/^(?:Monster-?)?(?:Gruppengröße|Pack Size|Monster Pack Size)[^:]*: \+?(\d+)%/im],['kraft',/^(?:Monster-?)?(?:Schlagkraft|Effectiveness|Monster Effectiveness)[^:]*: \+?(\d+)%/im],['fund',/^(?:Wegstein-?[Ff]undchance|Wegstein-Dropchance|Waystone Drop Chance)[^:]*: \+?(\d+)%/im]];
const LEBT=[5,5,4,3,2,1,0];
const stufeVon=it=>+(((it.name||'')+' '+(it.basis||'')+' '+(it.roh||'')).match(/(?:Wegstein|Waystone)[^\n(]*\((?:Stufe|Level|Tier) (\d+)\)/)||[])[1]||(it.ilvl>=65?Math.min(16,it.ilvl-64):0)||null;
// x: {fehlt:{feuer,kaelte,blitz,chaos}, leben, schild, ruestung, ausweichen, angriff, element, krit, fluch, stufe}. Ergebnis: [Gefahr 0 bis 3, Satz]
const EL={Fire:['feuer','Feuer'],Cold:['kaelte','Kälte'],Lightning:['blitz','Blitz']};
function gefahr(g,x){const lueck=x.fehlt.feuer>0||x.fehlt.kaelte>0||x.fehlt.blitz>0,weich=x.haut<2200;let m;
 if((m=g.match(/^MapMonsterDamageAs(Fire|Cold|Lightning)$/))){const [k,n]=EL[m[1]];return x.fehlt[k]>0?[2,`Dir fehlen ${Math.round(x.fehlt[k])} % ${n}widerstand`]:[0,`Dein ${n}widerstand ist voll`]}
 switch(g){
  case'MapMonsterDamageAsChaos':return x.fehlt.chaos>60?[3,'Du hast fast keinen Chaoswiderstand']:x.fehlt.chaos>20?[2,`Dir fehlen ${Math.round(x.fehlt.chaos)} % Chaoswiderstand`]:[0,'Dein Chaoswiderstand reicht'];
  case'MapMonstersElementalPenetration':return[lueck?3:2,lueck?'Deine Widerstände haben Lücken, und der Rest zählt auch noch weniger':'Deine Widerstände zählen weniger, Treffer tun spürbar mehr weh'];
  case'MapPlayerMaximumResists':return[3,'Jeder Elementartreffer tut rund ein Drittel mehr weh'];
  case'MapPlayerElementalWeakness':return[2,'Der Fluch drückt deine Widerstände immer wieder'];
  case'MapMonsterSpeedIncrease':return[weich?2:1,'Monster sind schneller bei dir und schlagen öfter zu'];
  case'MapMonsterCritIncrease':return[weich?2:1,weich?'Mit deinem Leben kann ein kritischer Treffer reichen':'Kritische Treffer kommen öfter'];
  case'MapMonsterDamageIncrease':return[weich?1:0,weich?'Alles trifft etwas härter':'Das hältst du aus'];
  case'MapPlayerRecoveryRate':return[2,'Leben, Mana und Schild kommen viel langsamer zurück'];
  case'MapSpreadShockedGround':return[2,'Auf blauem Boden nimmst du deutlich mehr Schaden'];
  case'MapSpreadBurningGround':return[x.fehlt.feuer>0?2:1,'Nicht in brennendem Boden stehen bleiben'];
  case'MapSpreadChilledGround':return[1,'Auf Eisboden bist du langsamer'];
  case'MapMonsterPoisoning':return[x.fehlt.chaos>40?2:1,'Gift geht am Energieschild und an Elementarwiderständen vorbei'];
  case'MapMonsterBleeding':return[1,'Bei Blutung stehen bleiben oder Fläschchen nutzen'];
  case'MapMonsterElementAilmentChance':return[1,'Du brennst, frierst und stehst öfter unter Schock'];
  case'MapMonsterArmourBreak':return x.schutz==='ruestung'?[2,'Du lebst von Rüstung, und die zerbricht']:[0,'Du lebst nicht von Rüstung'];
  case'MapMonsterAccuracy':return x.schutz==='ausweichen'?[2,'Du lebst vom Ausweichen, und sie treffen öfter']:[0,'Du lebst nicht vom Ausweichen'];
  case'MapMonsterStunBuildup':return[x.angriff?1:0,'Du wirst öfter betäubt'];
  case'MapPlayerEnfeeble':return[1,'Der Fluch senkt deinen Schaden'];
  case'MapPlayerTemporalChains':return[x.angriff?2:1,'Der Fluch macht dich langsamer'];
  case'MapPlayerFlaskChargeGain':return[1,'Deine Fläschchen laden langsamer'];
  case'MapPlayerCooldownRecovery':return[1,'Fertigkeiten mit Abklingzeit kommen seltener'];
  case'MapMonsterElementalResistances':return x.element&&x.element!=='phys'&&x.element!=='chaos'?[1,'Dein Schaden ist elementar, Kämpfe dauern länger']:[0,'Dein Schaden ist nicht elementar'];
  case'MapMonsterArmoured':return x.element==='phys'?[1,'Dein physischer Schaden kommt schlechter durch']:[0,'Dein Schaden geht an Rüstung vorbei'];
  case'MapMonsterEvasive':return x.angriff?[1,'Du triffst etwas seltener']:[0,'Zauber und Kreaturen stört das kaum'];
  case'MapMonstersBaseSelfCriticalMultiplier':return x.krit?[1,'Deine kritischen Treffer bringen weniger']:[0,'Du lebst nicht von kritischen Treffern'];
  case'MapMonstersCurseEffectOnSelf':return x.fluch?[1,'Deine Flüche wirken schwächer']:[0,'Du benutzt keine Flüche'];
  case'MapMonsterLifeIncrease':return[0,'Kämpfe dauern etwas länger'];case'MapMonsterEnergyShield':return[0,'Monster halten etwas mehr aus'];case'MapMonsterStunAilmentThreshold':return[0,'Monster lassen sich schwerer betäuben'];
  case'MapAbyssMarkedForDeath':return[3,'In den zehn Sekunden kann dich jeder Treffer töten'];case'MapAbyssDamageRotation':return[2,'Drei von zehn Sekunden machst du keinen Schaden'];case'MapAbyssActionSpeed':return[2,'Je mehr du benutzt, desto langsamer wirst du'];case'MapAbyssRareMonstersSoulEater':return[2,'Seltene Monster werden mit jedem Toten stärker'];case'MapAbyssModManaSiphonGround':return[1,'Auf dem Boden verlierst du Mana'];case'MapAbyssVines':return[1,'Ranken halten dich fest'];
 }
 return/^MapAbyss/.test(g)?[0,'Mehr Abgrund, mehr Beute']:[1,'Macht die Karte schwerer']}
// Mit Werten, die das Spiel neu eingefuehrt hat: lieber vorsichtig
const WARN=[[/reflekt|reflect/i,3,'Dein eigener Schaden kommt zurück'],[/keine.{0,20}regener|nicht regener|cannot regenerate/i,2,'Leben und Mana füllen sich nicht von selbst']];
// Durchschnittliche Beute eines zufaelligen Wertes, fuer „was bringt noch eine Sphaere“
const SCHNITT=(()=>{const l=Object.values(M).filter(m=>!m.e),o={};for(const k of Object.keys(LOHN))o[k]=l.reduce((a,m)=>a+(m.lohn[k]||0),0)/l.length;return o})();
// Ab wann sich eine Kartenstufe gut anfuehlt. Faustwerte, kein Spielwert
const HAUT=[[15,2600],[11,2100],[6,1600],[1,1100]];
// o: {x:Charakter, ex:id=>Preis, da:{id:Anzahl}, name:id=>Name, tode:Tode in dieser Sitzung, erf:{von,bis}}
function pruefe(it,o){const {x}=o,t=stufeVon(it),r=/Magisch|Magic/.test(it.seltenheit)?'magisch':/Selten|Rare/.test(it.seltenheit)?'selten':/Einzig|Unique/.test(it.seltenheit)?'einzig':'normal',mods=[],da=new Set();
 for(const m of it.mods||[]){const g=finde(m);if(g){if(da.has(g))continue;da.add(g);const [s,w]=gefahr(g,x);mods.push({g,t:m.text,s,warum:w,a:M[g].a,lohn:M[g].lohn})}else if(!/Wegsteine im Gebiet|Seltenheit gefundener|Gruppengröße|Schlagkraft|magische und seltene Monster|Monster-Modifikator|Waystones found|Rarity of Items|Pack size|Effectiveness|Monster Modifiers/i.test(m.text)){const w=WARN.find(([q])=>q.test(m.text));if(w)mods.push({g:null,t:m.text,s:w[1],warum:w[2],a:m.art,lohn:{}});else if(['P','S'].includes(m.art))mods.push({g:null,t:m.text,s:/durchdringt|verflucht|weniger|verringerte/i.test(m.text)?1:0,warum:'Kenne ich noch nicht',a:m.art,lohn:{}})}}
 const n=Math.max(mods.filter(m=>m.a).length,(it.prae||0)+(it.suf||0)>6?6:0),lohn={};for(const k of Object.keys(LOHN)){const h=(it.roh||'').match(KOPF.find(q=>q[0]===k)[1]),s=mods.reduce((a,m)=>a+(m.lohn[k]||0),0);lohn[k]=h?+h[1]:s}
 const rv=+((it.roh||'').match(/^(?:Verfügbare Wiederbelebungen|Wiederbelebungen verfügbar|Revives Available)[^:]*: (\d+)/im)||[])[1],lebt=Number.isFinite(rv)?rv:LEBT[Math.min(6,n)],schlecht=mods.filter(m=>m.s>0).sort((a,b)=>b.s-a.s),egal=mods.filter(m=>!m.s),sum=schlecht.reduce((a,m)=>a+(m.s===3?4:m.s),0);
 const soll=(HAUT.find(([a])=>(t||1)>=a)||HAUT.at(-1))[1],fl=['feuer','kaelte','blitz'].filter(k=>x.fehlt[k]>0),NA={feuer:'Feuer',kaelte:'Kälte',blitz:'Blitz'},gebiet=t?64+t+(t===16?0:0):null;
 const vor=[{t:'Feuer, Kälte und Blitz auf 75 %',ok:!fl.length,z:fl.length?fl.map(k=>`${NA[k]} fehlen ${Math.round(x.fehlt[k])} %`).join(', '):'',hart:true},{t:`Leben und Schild ab etwa ${soll.toLocaleString('de-DE')}`,ok:x.haut>=soll,z:x.haut?`Du hast etwa ${Math.round(x.haut/10)*10}`.replace(/(\d)(\d{3})$/,'$1.$2'):'Deine Ausrüstung ist noch nicht gespeichert',unklar:!x.haut},
  ...(t>=11?[{t:'Chaoswiderstand nicht im Minus',ok:x.chaos>=0,z:x.chaos<0?`Du hast ${Math.round(x.chaos)} %`:''}]:[]),...(gebiet&&o.erf?[{t:o.erf.spitze?'Gibt die meiste Erfahrung':'Gibt volle Erfahrung',ok:gebiet>=o.erf.von,z:gebiet>=o.erf.von?'':`Die gibt es ab Kartenstufe ${Math.max(1,o.erf.von-64)}`,weich:true}]:[])];
 const offen=vor.filter(v=>!v.ok&&!v.weich&&!v.unklar).length,rot=sum+offen*2+(lebt===0&&(o.tode||0)>0?2:0);
 const farbe=rot>=7||schlecht.some(m=>m.s===3)&&offen?'rot':rot>=4||offen?'gelb':'gruen',u=it.unidentifiziert;
 const kopf=u?['gelb','Erst identifizieren','Dann siehst du, ob sie zu dir passt']:farbe==='rot'?['rot','Lieber nicht',schlecht[0]?schlecht[0].warum:'Dir fehlt dafür noch etwas']:farbe==='gelb'?['gelb','Geht, aber pass auf',schlecht[0]?schlecht[0].warum:offen?vor.find(v=>!v.ok).z:'']:['gruen','Passt zu dir',schlecht.length?`Nur ${schlecht.length===1?'eine Kleinigkeit':'Kleinigkeiten'} zu beachten`:n?'Kein Wert tut dir weh':'Noch ohne Werte, also leicht'];
 // Spielbarkeit in Prozent: eine Faustzahl aus Gefahr, fehlenden Voraussetzungen und Wiederbelebungen, kein Spielwert
 const spiel=u?null:Math.max(5,Math.min(100,100-schlecht.reduce((a,m)=>a+[0,5,13,24][m.s],0)-vor.filter(v=>!v.ok&&!v.unklar).reduce((a,v)=>a+(v.weich?4:v.hart?16:12),0)-(lebt===0?8:0)));
 return{spiel,farbe:kopf[0],t:kopf[1],z:kopf[2],tier:t,n,r,lebt,l:schlecht,egal,lohn:Object.entries(LOHN).filter(([k])=>lohn[k]>0).map(([k,[nm]])=>({k,n:nm,p:lohn[k]})),vor,plan:plan(it,{...o,t,r,n,schlecht,offen,lebt}),tafeln:n>=6?3:r==='selten'?2:r==='magisch'?1:0}}
// Der guenstigste Weg zu mehr Beute. Genau ein Schritt ist „jetzt“
function plan(it,{ex,da={},name,t,r,n,schlecht,offen=0,tode=0,x}){const P=[],mat=id=>({id,n:name(id),ex:ex(id),hast:da[id]||0}),add=(k,ti,z,ids=[],jetzt=false)=>P.push({k,t:ti,z,mats:ids.map(mat),jetzt}),pr=id=>{const v=ex(id);return v===null||v===undefined?0:v};
 if(it.verderbt)return[{k:'spiel',t:'Einfach spielen',z:'Der Stein ist verderbt, daran lässt sich nichts mehr ändern.',mats:[],jetzt:true},tafel(t,r,n)].filter(Boolean);
 if(it.unidentifiziert){add('ident','Identifizieren','Unidentifiziert kennst du die Gefahr nicht.',['wisdom'],true);return P}
 const reich=(da.exalted||0)>=100,ab=reich?8:14,sicher=tode<=1&&!offen,G=`Jeder Wert bringt im Schnitt +${Math.round(SCHNITT.fund)} % Wegsteine und etwa +${Math.round(SCHNITT.selten+SCHNITT.monster+SCHNITT.gruppe+SCHNITT.kraft)} % auf Seltenheit, Gruppen oder Monster.`,schlimm=schlecht.find(m=>m.s===3);
 if(r==='normal'){if(!t||t<6)add('spiel','So spielen',`Stufe ${t||'?'} gibt auch mit Werten wenig. Drei gleiche ergeben an der Schmiedemeister-Werkbank einen der nächsten Stufe.`,[],true);
  else add('alch','Selten machen',`Vier Werte auf einen Schlag, das beste Verhältnis aus Preis und Beute. ${G}`,['alch'],true)}
 if(r==='magisch')t>=6?add('regal','Selten machen','Behält beide Werte und gibt einen dritten. Lohnt sich nur, wenn dir die zwei gefallen. Sonst einen weißen Stein mit Alchemie nehmen.',['regal'],true):add('spiel','So spielen','In niedrigen Karten lohnt sich kein weiteres Material.',[],true);
 if(r==='selten'&&schlimm&&t>=6&&pr('chaos')>Math.max(3,pr('alch')*3))add('neu','Lieber einen anderen Stein ausbauen',`„${schlimm.t}“ passt nicht zu dir. Eine Chaossphäre kostet ca. ${Math.round(pr('chaos'))} Erhabene und trifft ihn nur mit 1 zu ${Math.max(1,n)}. Ein neuer weißer Stein mit einer Sphäre der Alchemie ist viel billiger.`,['alch'],true);
 else if(r==='selten'&&schlimm&&t>=6)add('chaos','Gefährlichen Wert loswerden',`„${schlimm.t}“ passt nicht zu dir. Die Chaossphäre tauscht einen zufälligen Wert, sie trifft ihn mit 1 zu ${Math.max(1,n)}. Bei schlechtem Glück den Stein lieber auf einer leichteren Karte verwenden.`,['chaos'],true);
 const ziel=t>=15&&sicher?6:t>=ab?5:4,hat=r==='normal'?4:r==='magisch'?3:n,mehr=Math.max(0,ziel-hat);
 if(t>=ab&&mehr)add('exalt',`${mehr}× Erhabene Sphäre, bis ${ziel} Werte`,`${ziel===6?'Sechs Werte heißen keine Wiederbelebung, dafür drei Tafelplätze. ':'Bei fünf aufhören, so bleibt dir eine Wiederbelebung. '}Zusammen ca. ${Math.max(1,Math.round(mehr*Math.max(1,pr('exalted')||1)))} Erhabene.`,['exalted'],!P.length);
 else if(t>=6&&t<ab&&r==='selten'&&!P.length)add('spiel','Jetzt spielen',reich?'In dieser Stufe reichen vier Werte.':'Erhabene Sphären lohnen sich erst ab Stufe 14. Heb sie dir auf.',[],true);
 else if(r==='selten'&&!P.length)add('spiel','Jetzt spielen',hat>=6?'Mehr Werte gehen nicht.':'Für deinen Charakter ist das genau richtig gefüllt.',[],true);
 const ta=tafel(t,r,n);if(ta)P.push(ta);
 if(t===15)add('vaal','Ganz zum Schluss: verderben',sicher?'Nur so wird aus Stufe 15 eine 16. Kann die Werte auch neu würfeln oder den Stein eine Stufe senken. Danach geht nichts mehr.':'Erst, wenn du Stufe 15 ohne Tode schaffst. Kann den Stein auch verschlechtern.',['vaal']);
 return P}
const tafel=(t,r,n)=>t&&t<6?null:{k:'tafel',t:'Tafeln in die Kartenvorrichtung',z:`Ein magischer Stein hat einen Platz, ein seltener zwei, mit sechs Werten drei. Nimm Tafeln für das, was du gern spielst.`,mats:[],jetzt:false};
module.exports={pruefe,stufeVon,finde,norm,M,SCHNITT};
