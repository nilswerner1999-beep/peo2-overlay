// Macht aus dem offiziellen Bild eines Gegenstands (Handelsseite) die Muster, mit denen die Truhe gelesen wird: einmal wie im Spiel, einmal wie auf harten Bildern (HDR)
const L=require('./truhelesen');const F=L.F;
const PUNKTE=[1,3,5,10,13,20,30,42,55,69,86,103,120,140,160,181,203,240];const HART=Uint8Array.from({length:256},(_,v)=>{const i=Math.min(16,Math.floor(v/15)),a=v/15-i;return Math.round(PUNKTE[i]*(1-a)+PUNKTE[i+1]*Math.min(1,a))});
const GRUND=[3,3,54],punkt=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s};
// px: BGRA in g x g. lage: g Groesse, dx und dy Versatz im Feld, vor = Farben sind schon mit der Deckkraft verrechnet
function feld(px,{g,dx=0,dy=0,vor=true}){const o=new Float32Array(F*F*3);for(let i=0;i<F*F;i++){o[i*3]=GRUND[0];o[i*3+1]=GRUND[1];o[i*3+2]=GRUND[2]}const r=Math.round((F-g)/2);for(let y=0;y<g;y++)for(let x=0;x<g;x++){const X=x+r+dx,Y=y+r+dy;if(X<0||Y<0||X>=F||Y>=F)continue;const p=(y*g+x)*4,a=px[p+3]/255,q=(Y*F+X)*3,m=vor?1:a;for(let c=0;c<3;c++)o[q+c]=Math.min(255,o[q+c]*(1-a)+px[p+2-c]*m)}return o}
const hart=c=>c.map(v=>HART[Math.max(0,Math.min(255,Math.round(v)))]);
const muster=(px,lage)=>{const c=feld(px,lage);return[L.muster(c),L.muster(hart(c))]};
// Selbstpruefung mit echten Truhenfeldern, deren Inhalt bekannt ist: beste Lage suchen, dann muss jedes Feld sein eigenes Bild vor allen anderen finden
// bild(id, g) liefert die Bildpunkte oder null
function* pruefen(bild,ids,proben){const P=proben.map(p=>({...p,m:L.muster(Float32Array.from(Buffer.from(p.rgb,'base64')))})).filter(p=>bild(p.id,68));if(P.length<8)return{aktiv:false,grund:'zu wenig Proben',proben:P.length};let best=null;
 for(const vor of [true,false])for(const g of [58,61,64,67,70,73]){const px=P.map(p=>bild(p.id,g));for(const dx of [-3,0,3])for(const dy of [-3,0,3]){const w=P.map((p,i)=>punkt(p.m,muster(px[i],{g,dx,dy,vor})[p.q==='hart'?1:0])),q=w.reduce((a,b)=>a+b,0)/w.length;if(!best||q>best.q)best={q,g,dx,dy,vor}}yield}
 const {q,...lage}=best,alle=[];for(const id of ids){const px=bild(id,lage.g);if(px)alle.push([id,...muster(px,lage)]);if(alle.length%25===0)yield}
 const erg=P.map(p=>{const l=alle.map(([id,n,h])=>[id,punkt(p.m,p.q==='hart'?h:n)]).sort((a,b)=>b[1]-a[1]),i=l.findIndex(x=>x[0]===p.id);return{id:p.id,q:p.q,platz:i+1,wert:+l[i]?.[1].toFixed(3),zweiter:l[i?0:1][0],abstand:+(l[i]?.[1]-l[i?0:1][1]).toFixed(3)}});
 const gut=erg.filter(e=>e.platz===1),min=Math.min(...gut.map(e=>e.wert)),abst=Math.min(...gut.map(e=>e.abstand));const aktiv=gut.length>=Math.ceil(erg.length*.9)&&min>=.6;
 return{aktiv,lage,schnitt:+q.toFixed(3),schwelle:+Math.max(.62,min-.04).toFixed(3),abstand:+Math.max(.04,Math.min(.1,abst*.7)).toFixed(3),erg,alle}}
module.exports={feld,hart,muster,pruefen,HART};
