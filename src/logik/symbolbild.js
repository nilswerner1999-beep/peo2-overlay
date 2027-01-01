// Macht aus dem offiziellen Bild eines Gegenstands (Handelsseite) die Muster, mit denen die Truhe gelesen wird: einmal wie im Spiel, einmal wie auf harten Bildern (HDR)
const L=require('./truhelesen');const F=L.F;
const PUNKTE=[1,3,5,10,13,20,30,42,55,69,86,103,120,140,160,181,203,240];const HART=Uint8Array.from({length:256},(_,v)=>{const i=Math.min(16,Math.floor(v/15)),a=v/15-i;return Math.round(PUNKTE[i]*(1-a)+PUNKTE[i+1]*Math.min(1,a))});
const GRUND=[3,3,54],punkt=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s};
// px: BGRA in g x g. lage: g Groesse, dx und dy Versatz im Feld, vor = Farben sind schon mit der Deckkraft verrechnet
function feld(px,{g,dx=0,dy=0,vor=true}){const o=new Float32Array(F*F*3);for(let i=0;i<F*F;i++){o[i*3]=GRUND[0];o[i*3+1]=GRUND[1];o[i*3+2]=GRUND[2]}const r=Math.round((F-g)/2);for(let y=0;y<g;y++)for(let x=0;x<g;x++){const X=x+r+dx,Y=y+r+dy;if(X<0||Y<0||X>=F||Y>=F)continue;const p=(y*g+x)*4,a=px[p+3]/255,q=(Y*F+X)*3,m=vor?1:a;for(let c=0;c<3;c++)o[q+c]=Math.min(255,o[q+c]*(1-a)+px[p+2-c]*m)}return o}
const hart=c=>c.map(v=>HART[Math.max(0,Math.min(255,Math.round(v)))]);
const muster=(px,lage)=>{const c=feld(px,lage);return[L.muster(c),L.muster(hart(c))]};
// So liegt ein Bild im Feld eines normalen Fachs. An echten Feldern ausgemessen, auf den Pixel
const LAGE={g:68,dx:-2,dy:-1,vor:true};
// Selbstpruefung mit echten Truhenfeldern, deren Inhalt bekannt ist: Jedes muss sein eigenes Bild vor allen anderen finden
// bild(id, g) liefert die Bildpunkte oder null
function* pruefen(bild,ids,proben){const alle=[];for(const id of ids){const px=bild(id,LAGE.g);if(px)alle.push([id,...muster(px,LAGE)]);if(alle.length%25===0)yield}const da=new Set(alle.map(x=>x[0]));
 const erg=proben.filter(p=>da.has(p.id)).map(p=>{const m=L.muster(Float32Array.from(Buffer.from(p.rgb,'base64'))),l=alle.map(([id,n,h])=>[id,punkt(m,p.q==='hart'?h:n)]).sort((a,b)=>b[1]-a[1]),i=l.findIndex(x=>x[0]===p.id);return{id:p.id,platz:i+1,wert:+l[i][1].toFixed(3),zweiter:l[i?0:1]?.[0],abstand:+(l[i][1]-(l[i?0:1]?.[1]||0)).toFixed(3)}});
 return{aktiv:erg.length>=8&&erg.filter(e=>e.platz===1&&e.wert>=.84).length>=erg.length*.9,erg,alle}}
module.exports={LAGE,feld,hart,muster,pruefen,HART};
