// Welcher Ring fliegt fuer „Fluestern der Bruderschaft“ raus, und was muss der zweite Ring koennen? Gerechnet mit deiner echten Ausruestung
const U=require('./urteil');const NAME='Flüstern der Bruderschaft',KALT=25;const E={feuer:['Feuer','Rubinring'],kaelte:['Kälte','Saphirring'],blitz:['Blitz','Topasring']};
function rat(c){const a=c.ausruestung||{},an=['ring1','ring2'].find(k=>a[k]?.name===NAME)||null;const w=(i,k)=>(i?.werte?.[k]||0)+(i?.runenWerte?.[k]||0);
 // Fluestern bringt Kaelte selbst mit. Es ersetzt den Ring, der davon am meisten hat, der andere macht Platz fuer die Widerstaende
 const wert=k=>w(a[k],'kaelte')*2-w(a[k],'feuer')-w(a[k],'blitz')-w(a[k],'leben')/8;const weg=an||(!a.ring1?'ring1':!a.ring2?'ring2':wert('ring1')>wert('ring2')?'ring1':'ring2'),zweit=weg==='ring1'?'ring2':'ring1';
 const ohne={...c,ausruestung:{...a,[zweit]:undefined,...(an?{}:{[weg]:undefined})}};for(const k in ohne.ausruestung)if(!ohne.ausruestung[k])delete ohne.ausruestung[k];
 const roh=Object.fromEntries(U.bedarf(ohne).map(b=>[b.k,b.roh]));if(!an)roh.kaelte+=KALT;const fehlt=Object.keys(E).map(k=>({k,n:E[k][0],v:Math.max(0,Math.ceil(75-roh[k]))})).sort((x,y)=>y.v-x.v);
 // Mehr als etwa 65 % vom Grundelement und 40 % von den anderen gibt kein bezahlbarer Ring her
 const min=Object.fromEntries(fehlt.filter(x=>x.v>=4).map((x,i)=>[x.k,Math.min(x.v,i?40:65)]));
 return{an,platz:weg,weg:an?null:a[weg]?.name||null,zweit:a[zweit]?.name||null,fehlt:fehlt.filter(x=>x.v>0),min,basis:E[fehlt[0].k][1],reicht:fehlt.every(x=>!x.v||x.v<=(x===fehlt[0]?65:40))}}
module.exports={rat,NAME,platz:c=>rat(c).platz};
