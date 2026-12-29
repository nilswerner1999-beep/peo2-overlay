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
 nahkampf:['Stufe Nahkampf-Fertigkeiten','zur stufe aller nahk',1],schild:['Energieschild','zu maximalem energies',40],
};
const teil=(k,n)=>ab(n)+(MOD[k][1].startsWith('%')?'':' ')+MOD[k][1];
function bau(liste,und){const t=liste.map(([k,n])=>teil(k,n));return und?t.map(x=>`"${x}"`).join(' '):`"${t.join('|')}"`}
const GEFAHR='durchdringt|schadens als extra|haben -\\d+% zu allen|weniger wiederh|sind verflucht|stehlen bei tr';
const GRUPPEN=[
 {name:'Ausrüstung',b:[
  ['Leben ab 70',bau([['leben',70]])],['Widerstand ab 30 %',`"${ab(30)}% zu (feuer|k.lte|blitz)w"`],
  ['Meine Lücken: Blitz + Kälte ab 25 %',`"${ab(25)}% zu (k.lte|blitz)w"`],
  ['Stiefel mit Tempo ab 20 %',bau([['tempo',20]])],['Leben UND Widerstand',`"${ab(50)} zu maximalem leben" "${ab(20)}% zu (feuer|k.lte|blitz)w"`],
  ['Energieschild ab 40',bau([['schild',40]])],['Wille',bau([['wille',20]])],['Starke Waffe',`"${ab(80)}% erh.hter physischer"`],['+ Nahkampf-Stufe',bau([['nahkampf',1]])]]},
 {name:'Einzigartige und Währung',b:[['Einzigartige','"seltenheit: einz"'],['Währung','"seltenheit: w.hr"'],['Gemmen','"seltenheit: gem"'],['Seltene Items','"seltenheit: selten"']]},
 {name:'Wegsteine und Tafeln',b:[
  ['Seltenheit ab 30 %',`"gegenstandsseltenheit: \\+?${ab(30)}"`],['Gruppengröße ab 15 %',`"monstergruppengr..e: \\+?${ab(15)}"`],['Seltene Monster ab 20 %',`"seltene monster: \\+?${ab(20)}"`],
  ['Gefährliche',`"${GEFAHR}"`],['Ohne Gefährliche',`"!${GEFAHR}"`],['Tafeln','"tafel|tablet"']]},
 {name:'Basen zum Craften',b:[['Normal, Stufe 80+',`"seltenheit: normal" "gegenstandsstufe: 8\\d"`],['Normal, Stufe 65+',`"seltenheit: normal" "gegenstandsstufe: ${ab(65)}"`],['Normal, Stufe 82+',`"seltenheit: normal" "gegenstandsstufe: 8[2-9]"`],['Außergewöhnlich','"au.ergew.hnlich"'],['Zweihandschwerter','"zweihandschw"']]},
];
module.exports={GRUPPEN,MOD,bau,ab,u,LIMIT:250};
