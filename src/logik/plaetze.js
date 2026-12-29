// Merkt sich, wie deine angelegten Teile aussehen, und meldet, wenn eins anders aussieht. Gelesen wird nur dein eigenes Bildschirmbild.
const K=12,N=K*K*3;
function muster(v){let s=0;const a=Float32Array.from(v);for(let c=0;c<3;c++){let m=0;for(let i=c;i<N;i+=3)m+=a[i];m/=N/3;for(let i=c;i<N;i+=3)a[i]-=m}for(const x of a)s+=x*x;s=Math.sqrt(s)||1;return a.map(x=>x/s)}
const gleich=(a,b)=>{const x=muster(a),y=muster(b);let s=0;for(let i=0;i<N;i++)s+=x[i]*y[i];return s};
const pack=v=>Buffer.from(v).toString('base64'),aus=t=>new Uint8Array(Buffer.from(t,'base64'));
// stand: {slot:{a:Grundbild,k:Kandidat,neu:bool}}, bilder: {slot:Uint8Array}. Erst zweimal dasselbe neue Bild zaehlt, damit Tooltips nicht stoeren.
function pruefe(stand,bilder){const o={...stand},neu=[];for(const [slot,v] of Object.entries(bilder)){const s=o[slot];if(!s?.a){o[slot]={a:pack(v)};continue}if(gleich(aus(s.a),v)>=.75){o[slot]={a:s.a};continue}
  const zweimal=s.k&&gleich(aus(s.k),v)>=.85;o[slot]={a:s.a,k:pack(v),neu:s.neu||!!zweimal};if(zweimal&&!s.neu)neu.push(slot)}return{stand:o,neu}}
module.exports={K,N,pruefe,gleich,muster};
