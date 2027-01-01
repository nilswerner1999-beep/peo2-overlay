// Phiolen loesen von selbst aus. Der Ratgeber sucht die, die deine groessten Luecken gerade abdecken. Aendern sich deine Werte, aendert sich der Rat.
const T=require('../daten/texte.json');const {bedarf}=require('./urteil');
// id, englische Basis, ab Stufe, Dauer, braucht, max, wann, was, Farbe/Symbol, wofuer tauschen
const L=[
 ['feuer','Ruby Charm',5,4,20,40,'du Feuerschaden abbekommst','+25 % Feuerwiderstand','flamme','feuer','Boss oder Karte mit viel Feuer'],
 ['kaelte','Sapphire Charm',5,4,20,40,'du Kälteschaden abbekommst','+25 % Kältewiderstand','flocke','kaelte','Boss oder Karte mit viel Kälte'],
 ['blitz','Topaz Charm',5,4,20,40,'du Blitzschaden abbekommst','+25 % Blitzwiderstand','blitz','blitz','Boss oder Karte mit viel Blitz'],
 ['chaos','Amethyst Charm',40,4,30,40,'du Chaosschaden abbekommst','+18 % Chaoswiderstand','chaos','chaos','Gegner mit Chaosschaden'],
 ['stein','Stone Charm',8,3,20,40,'du betäubt wirst','3 Sekunden nicht betäubbar','schild','grau','Du bleibst ständig stehen und kannst nichts drücken'],
 ['silber','Silver Charm',10,3,20,40,'du verlangsamt wirst','3 Sekunden volle Geschwindigkeit','tempo','gruen','Du klebst am Boden fest oder läufst wie durch Matsch'],
 ['auftauen','Thawing Charm',12,3,40,40,'du eingefroren wirst','taut dich auf, 3 Sekunden kein Einfrieren','flocke','blau','Du stirbst eingefroren'],
 ['blutung','Staunching Charm',18,3,30,40,'du blutest','stoppt die Blutung, 3 Sekunden Ruhe','tropfen','rot','Dein Leben läuft beim Wegrennen weiter aus'],
 ['gift','Antidote Charm',24,3,20,40,'du vergiftet wirst','stoppt das Gift, 3 Sekunden Ruhe','tropfen','gruen','Grüne Gegner und Giftpfützen'],
 ['brand','Dousing Charm',32,3,30,40,'du brennst','löscht dich, 3 Sekunden kein Brennen','flamme','orange','Du brennst nach jedem Treffer weiter'],
 ['schock','Grounding Charm',32,3,30,40,'du geschockt wirst','3 Sekunden kein Schock','blitz','gold','Blitzgegner hauen dich plötzlich mit einem Treffer um'],
 ['gold','Golden Charm',50,1,80,80,'ein seltener Gegner oder Boss stirbt','15 % mehr Seltenheit bei der Beute','stern','gold','Nur zum Farmen, wenn du sowieso nicht stirbst']
].map(([id,en,ab,dauer,braucht,max,wann,was,ik,farbe,tausch])=>({id,en,n:Object.entries(T.basen).find(([,e])=>e===en)[0],ab,dauer,braucht,max,wann,was,ik,farbe,tausch}));
// Was einzigartige Phiolen zusaetzlich koennen (Spieldaten 1.0), kurz gesagt
const EINZIG={"Arakaali's Gift":'füllt beim Auslösen zusätzlich Leben und Mana auf',"Beira's Anguish":'setzt beim Auslösen den Boden in Brand',"The Black Cat":'Blitztreffer gegen dich würfeln zweimal, der kleinere Schaden zählt',"Breath of the Mountains":'gibt beim Auslösen eine Energie-Ladung',"The Fall of the Axe":'gibt Ansturm, solange sie wirkt',"For Utopia":'verdoppelt deine Rüstung, solange sie wirkt',"Forsaken Bangle":'verhinderter Chaosschaden kommt als Leben und Mana zurück',"Nascent Hope":'dein Energieschild lädt beim Auslösen sofort nach',"Ngamahu's Chosen":'gibt beim Auslösen volle Wut',"Rite of Passage":'ein Tiergeist stärkt dich nach dem Auslösen',"Sanguis Heroum":'weiht beim Auslösen den Boden',"Valako's Roar":'gibt beim Auslösen eine Raserei-Ladung'};
const VON=Object.fromEntries(L.map(x=>[x.id,x]));
const zahl=(t,r)=>{const m=t.match(r);return m?parseFloat(m[1].replace(',','.')):0};
// Ein Item aus der Zwischenablage. Der Grundname steckt auch bei magischen im Namen
function lies(it){if(it.art!=='Charm'&&!/Phiole/.test(it.klasse||''))return null;const b=L.find(x=>`${it.name} ${it.basis||''}`.includes(x.n));if(!b)return null;const t=it.roh.replace(/ \(augmented\)/g,'');
 const f={id:b.id,n:b.n,dauer:zahl(t,/([\d.,]+) Sekunden?/)||b.dauer,braucht:zahl(t,/Verbraucht ([\d.,]+) von/)||b.braucht,max:zahl(t,/Verbraucht [\d.,]+ von ([\d.,]+)/)||b.max,hat:zahl(t,/Hat derzeit ([\d.,]+) Füllung/)};f.mal=Math.max(1,Math.floor(f.max/f.braucht));f.wert=f.dauer*(f.max/f.braucht);if(/Einzigartig|Unique/.test(it.seltenheit||'')){f.einzig=it.name;const e=EINZIG[Object.entries(T.uniques).find(([d])=>d===it.name)?.[1]]||EINZIG[it.name];f.extra=e||null}return f}
// Plaetze: vom Guertel, dazu von Hand eingestellte (Akt 2, Baum, Rune)
const plaetze=c=>{const g=zahl(c.ausruestung?.guertel?.roh||'',/Hat (\d)\S* Phiolen-Pl/);return Math.min(6,c.phiolenPlaetze||Math.max(1,g,(c.phiolen||[]).length))};
function rat(c){const wid=Object.fromEntries(bedarf(c).map(x=>[x.k,Math.round(x.jetzt)])),pr=new Set(c.probleme||[]),st=c.stufe,maps=st>=60;const w={},g={};const setz=(id,p,t)=>{w[id]=p;g[id]=t};
 for(const [k,n] of [['feuer','Feuer'],['kaelte','Kälte'],['blitz','Blitz']]){const f=Math.max(0,75-wid[k]),bringt=Math.min(25,f);setz(k,bringt+f*.35+(pr.has('element')&&f?8:0),f?`Du hast ${wid[k]} % ${n}, mit der Phiole ${wid[k]+bringt} %.${f>25?' Das ist die größte Lücke, bis bessere Teile da sind.':''}`:`${n} ist schon auf 75 %, mehr bringt nichts.`)}
 {const f=Math.max(0,75-wid.chaos),b=Math.min(18,f);setz('chaos',(maps?b*.7:b*.3)+(pr.has('chaos')?14:0),f?`Du hast ${wid.chaos} % Chaos, mit der Phiole ${wid.chaos+b} %.`:'Chaos ist schon voll.')}
 setz('auftauen',22+(wid.kaelte<60?5:0),'Eingefroren kannst du weder laufen noch trinken. Das ist die häufigste Falle, die man nicht selbst lösen kann.');
 setz('stein',16+(pr.has('betaeubt')?20:0)+(pr.has('treffer')?4:0),pr.has('betaeubt')?'Du hast „Ich werde ständig betäubt“ angekreuzt.':'Verhindert, dass du nach einem Treffer gleich den nächsten kassierst.');
 setz('silber',11+(pr.has('lauf')?8:0),'Bodenflächen und Flüche bremsen dich nicht mehr aus.');setz('schock',10+(wid.blitz<60?6:0)+(pr.has('element')?2:0),'Geschockt nimmst du mehr Schaden von allem.');
 setz('blutung',9+(pr.has('heilung')?3:0),'Blutung zieht Leben ab, vor allem während du läufst.');setz('gift',8+(pr.has('chaos')?9:0),'Gift zieht Leben ab und stapelt sich.');setz('brand',7+(wid.feuer<50?6:0),wid.feuer<50?'Mit wenig Feuerwiderstand tut Brennen besonders weh.':'Brennen zieht Leben ab.');setz('gold',0,'Schützt nicht.');
 const l=L.map(x=>({...x,punkte:w[x.id],grund:g[x.id],zuHoch:x.ab>st})).sort((a,b)=>a.zuHoch-b.zuHoch||b.punkte-a.punkte),n=plaetze(c),an=(c.phiolen||[]).map(t=>lies(require('./item').lies(t))).filter(Boolean),ids=new Set(an.map(x=>x.id));
 // Hoechstens zwei reine Widerstands-Phiolen, sonst fehlt der Schutz vor dem Festsitzen
 const top=[];let res=0;for(const x of l){if(top.length>=n||x.zuHoch||x.punkte<=0)break;const r=['feuer','kaelte','blitz','chaos'].includes(x.id);if(r&&res>=Math.max(1,Math.floor(n/2)))continue;if(r)res++;top.push(x.id)}
 // Welche getragene bringt am wenigsten? Die wird zuerst getauscht
 // Einzigartige koennen mehr als ihre Grundart, sie gehen zuletzt
 const raus=an.filter(x=>!top.includes(x.id)).sort((a,b)=>!!a.einzig-!!b.einzig||w[a.id]-w[b.id]).map(x=>x.id),rein=top.filter(x=>!ids.has(x));
 return{plaetze:n,wid,liste:l.map(x=>({...x,an:ids.has(x.id),top:top.includes(x.id)})),top,an,tausch:rein.map((r,i)=>({rein:r,raus:an.length+i>=n?raus.shift()||null:null})).filter(x=>x.raus||an.length<n)}}
module.exports={L,VON,lies,rat,plaetze};
