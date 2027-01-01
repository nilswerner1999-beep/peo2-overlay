// Suchtexte fuer die Truhe. Umlaute werden als "." geschrieben, das trifft jedes Zeichen.
const u=s=>s.toLowerCase().replace(/[äöüß]/g,'.');
// Regex "Zahl >= n" (bis 3 Stellen)
function ab(n){n=Math.max(0,Math.floor(n));if(n<=1)return '\\d+';const s=String(n),L=s.length,t=[];
 for(let i=L-1;i>=0;i--){const z=+s[i];const von=i===L-1?z:z+1;if(von>9)continue;t.push(s.slice(0,i)+(von===9?'9':von===0?'\\d':`[${von}-9]`)+'\\d'.repeat(L-1-i))}
 if(L<3)t.push('\\d'.repeat(L+1));return t.length>1?`(${t.join('|')})`:t[0]}
const MOD={
 leben:['Leben','zu maximalem leben',70],mana:['Mana','zu maximalem mana',70],
 feuer:['Feuerwiderstand','% zu feuerw',30],kaelte:['Kältewiderstand','% zu k.ltew',30],blitz:['Blitzwiderstand','% zu blitzw',30],chaos:['Chaoswiderstand','% zu chaosw',15],alleres:['Alle Elementarwiderstände','% zu allen el',8],
 tempo:['Lauftempo','% erh.hte bewegungsg',20],wille:['Wille','zu wille',30],
 staerke:['Stärke','zu st.rke',20],geschick:['Geschick','zu geschick',20],intelligenz:['Intelligenz','zu intelligenz',20],
 phys:['Phys. Schaden % (Waffe)','% erh.hter physischer',80],angrifftempo:['Angriffstempo','% erh.hte angriffsg',12],seltenheit:['Item-Seltenheit','% erh.hte seltenheit',12],
 projektil:['Stufe Projektil-Fertigkeiten','zur stufe aller projektil',1],bogen:['Schaden mit Bogen-Fertigkeiten %','% erh.hter schaden mit bogen',15],
 nahkampf:['Stufe Nahkampf-Fertigkeiten','zur stufe aller nahk',1],schild:['Energieschild','zu maximalem energies',40],
};
const teil=(k,n)=>ab(n)+(MOD[k][1].startsWith('%')?'':' ')+MOD[k][1];
function bau(liste,und){const t=liste.map(([k,n])=>teil(k,n));return und?t.map(x=>`"${x}"`).join(' '):`"${t.join('|')}"`}
const GEFAHR='durchdringt|schadens als extra|haben -\\d+% zu allen|weniger wiederh|sind verflucht|stehlen bei tr';
// char: Vorlage und offene Widerstaende bestimmen die Buttons
const KURZ={feuer:['Feuer','feuer'],kaelte:['Kälte','k.lte'],blitz:['Blitz','blitz']};
function gruppen(char){const bo=char?.vorlage==='Bogen',kr=char?.vorlage==='Kreaturen';const l=char?require('./urteil').bedarf(char).filter(x=>KURZ[x.k]&&x.fehlt>0).sort((a,b)=>b.fehlt-a.fehlt).slice(0,2).map(x=>x.k):['blitz','kaelte'];const st=char?.stufe||80,res=st<40?15:25;
 const luecke=l.length?[[`Meine Lücken: ${l.map(k=>KURZ[k][0]).join(' + ')} ab ${res} %`,`"${ab(res)}% zu (${l.map(k=>KURZ[k][1]).join('|')})w"`]]:[];
 return[
 // Ein Suchtext fuer die ganze Truhe statt jedes Teil einzeln zu pruefen. Es leuchtet nur, was einen Blick wert ist
 {name:'Ganze Truhe auf einen Blick',b:[['Kann Geld bringen',`"(${ab(30)}% erh.hte bewegungsg|${ab(120)} zu maximalem leben|${ab(40)}% zu (feuer|k.lte|blitz)w|\\+[3-9] zur stufe|${ab(150)}% erh.hter (physischer|zaubers)|${ab(45)} zu wille)"`],['Noch nicht identifiziert','"unidentifiziert|nicht identifiziert"']]},
 {name:'Ausrüstung',b:[
  ['Leben ab 70',bau([['leben',70]])],['Widerstand ab 30 %',`"${ab(30)}% zu (feuer|k.lte|blitz)w"`],
  ...luecke,
  ['Stiefel mit Tempo ab 20 %',bau([['tempo',20]])],['Leben UND Widerstand',`"${ab(50)} zu maximalem leben" "${ab(20)}% zu (feuer|k.lte|blitz)w"`],
  ['Energieschild ab 40',bau([['schild',40]])],['Wille',bau([['wille',20]])],['Starke Waffe',`"${ab(80)}% erh.hter physischer"`],bo?['+ Projektil-Stufe',bau([['projektil',1]])]:['+ Nahkampf-Stufe',bau([['nahkampf',1]])]]},
 ...(bo?[{name:'Für deinen Bogen-Build, beim Händler und in der Truhe',b:[['Alles Brauchbare',`"${ab(10)}% erh.hte bewegungsg|f.gt angriffen|schaden mit bogen|aller projektil|${ab(60)}% erh.hter physischer|${ab(st<40?35:60)} zu maximalem leben|${ab(res)}% zu (feuer|k.lte|blitz)w"`],['Stiefel mit Lauftempo',`"${ab(10)}% erh.hte bewegungsg"`],['Bögen: viel Physisch',`"klasse: b.gen" "${ab(60)}% erh.hter physischer"`],['Köcher und Ringe: Schaden zu Angriffen','"f.gt angriffen"'],['Fläschchen: sofort heilen','"sofort angewendet"']]}]:[]),
 ...(kr?[{name:'Für deine Kreaturen, beim Händler und in der Truhe',b:[['Alles Brauchbare',`"stufe aller kreaturen|kreaturen verursachen|eurer pr.senz verursachen|zu wille|${ab(60)} zu maximalem energies"`],['Stufe der Kreaturen','"stufe aller kreaturen"'],['Zepter','"klasse: zepter"'],['Wille ab 40',bau([['wille',40]])],['Energieschild ab 60',bau([['schild',60]])]]}]:[]),
 {name:'Einzigartige und Währung',b:[['Einzigartige','"seltenheit: einz"'],['Währung','"seltenheit: w.hr"'],['Gemmen','"seltenheit: gem"'],['Seltene Items','"seltenheit: selten"']]},
 {name:'Wegsteine und Tafeln',b:[
  ['Seltenheit ab 30 %',`"gegenstandsseltenheit: \\+?${ab(30)}"`],['Gruppengröße ab 15 %',`"monstergruppengr..e: \\+?${ab(15)}"`],['Seltene Monster ab 20 %',`"seltene monster: \\+?${ab(20)}"`],
  ['Gefährliche',`"${GEFAHR}"`],['Ohne Gefährliche',`"!${GEFAHR}"`],['Tafeln','"tafel|tablet"']]},
 {name:'Relikte für die Prüfung der Sekhemas',b:[['Ehre: die besten','"maximale ehre|ehre-widerstand|maximalem ehre"'],['Ehre zurückholen','"wiederhergestellte ehre|ehre wieder her"'],['Heiliges Wasser','"heiliges wasser"'],['Bosse und Seltene schwächer','"(bosse|seltene monster|^monster) erleiden"'],['Schlüssel','"schl.ssel"'],['Karte aufdecken, weniger Bürden','"r.ume aufgedeckt|einer b.rde"']]},
 {name:'Basen zum Craften',b:[['Normal, Stufe 80+',`"seltenheit: normal" "gegenstandsstufe: 8\\d"`],['Normal, Stufe 65+',`"seltenheit: normal" "gegenstandsstufe: ${ab(65)}"`],['Normal, Stufe 82+',`"seltenheit: normal" "gegenstandsstufe: 8[2-9]"`],['Außergewöhnlich','"au.ergew.hnlich"'],bo?['Bögen','"klasse: b.gen"']:['Zweihandschwerter','"zweihandschw"']]},
]}
const GRUPPEN=gruppen(null);
// Dieselben Suchtexte fuer den englischen Client. Reihenfolge zaehlt: laengere Stuecke zuerst
const EN=[['zu maximalem leben','to maximum life'],['zu maximalem mana','to maximum mana'],['zu maximalem energies','to maximum energy s'],['% zu feuerw','% to fire res'],['% zu k.ltew','% to cold res'],['% zu blitzw','% to lightning res'],['% zu chaosw','% to chaos res'],['% zu allen el','% to all el'],[/% zu \(([^)]*)\)w/g,(_,a)=>`% to (${a.replace('feuer','fire').replace('k.lte','cold').replace('blitz','lightning')}) res`],['% erh.hte bewegungsg','% increased movement s'],['% erh.hter (physischer|zaubers)','% increased (physical|spell) d'],['% erh.hter physischer','% increased physical d'],['% erh.hte angriffsg','% increased attack s'],['% erh.hte seltenheit','% increased rarity'],['zur stufe aller projektil','to level of all projectile'],['zur stufe aller nahk','to level of all melee'],['zur stufe aller kreaturen','to level of all minion'],['zur stufe','to level'],['% erh.hter schaden mit bogen','% increased damage with bow'],['schaden mit bogen','damage with bow'],['aller projektil','all projectile'],['zu wille','to spirit'],['zu st.rke','to strength'],['zu geschick','to dexterity'],['zu intelligenz','to intelligence'],['stufe aller kreaturen','level of all minion'],['kreaturen verursachen','minions deal'],['eurer pr.senz verursachen','your presence deal'],['klasse: zepter','class: sceptres'],['unidentifiziert|nicht identifiziert','unidentified'],['f.gt angriffen','damage to attacks'],['klasse: b.gen','class: bows'],['sofort angewendet','instantly|instant recovery'],['gegenstandsseltenheit','item rarity'],['seltenheit: einz','rarity: unique'],['seltenheit: w.hr','rarity: curr'],['seltenheit: gem','rarity: gem'],['seltenheit: selten','rarity: rare'],['seltenheit: normal','rarity: normal'],['monstergruppengr..e','pack size'],['seltene monster: ','rare monsters: '],[GEFAHR,'penetrates|damage as extra|-\\d+% to all max|less recovery|are cursed|steal power'],['tafel|tablet','tablet'],['maximale ehre|ehre-widerstand|maximalem ehre','maximum honour|honour resist'],['wiederhergestellte ehre|ehre wieder her','honour restored|restore .* honour'],['heiliges wasser','sacred water'],['(bosse|seltene monster|^monster) erleiden','(bosses|rare monsters|^monsters) take'],['schl.ssel','key'],['r.ume aufgedeckt|einer b.rde','rooms revealed|an affliction'],['gegenstandsstufe','item level'],['au.ergew.hnlich','exceptional'],['zweihandschw','two hand sw']];
const englisch=t=>EN.reduce((a,[d,e])=>typeof d==='string'?a.split(d).join(e):a.replace(d,e),t);
module.exports={englisch,gruppen,GRUPPEN,MOD,bau,ab,u,LIMIT:250};
