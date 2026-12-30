// Gemeinsam fuer Karte und Panel: Lootart und Element einer Zeile
const loot=o=>{const s=o.seltenheit||'',k=o.klasse||'';return/Quest/.test(s+k)?'quest':/Einzig/.test(s)?'einzig':/Wegstein|Tafel/.test(k)?'karte':/Selten/.test(s)?'selten':/Magisch/.test(s)?'magisch':/Gemme/.test(s+k)?'gemme':/Währung/.test(s+k)?'waehrung':'normal'};
const elem=t=>/Feuer/.test(t)?'e-feuer':/Kälte/.test(t)?'e-kaelte':/Blitz/.test(t)?'e-blitz':/Chaos/.test(t)?'e-chaos':/^(max\w*\.? )?Leben/i.test(t)?'e-leben':'';
