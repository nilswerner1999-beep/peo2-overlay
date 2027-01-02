// Erfahrungsbalken ganz unten in der Mitte: 20 Felder, gefuellt ist er hell orange. Bild: 1040 x 16 bei 1440 Pixel Bildhoehe, mittig. null, wenn er nicht zu sehen ist
function erfahrung({px,w,h}){const warm=(x,y)=>{const i=(y*w+x)*4;return px[i]>95&&px[i]>px[i+1]*1.06&&px[i+1]>px[i+2]*1.08&&px[i]-px[i+2]>28},L=Math.round(w*(.5-515.8/1040)),R=Math.round(w*(.5+515.8/1040));let best=null;
 for(let y=1;y<h-2;y++){let bis=-1,leer=0,n=0;for(let x=L+3;x<=R;x++){if(warm(x,y)||warm(x,y+1)){bis=x;n++;leer=0}else if(++leer>14*w/1040)break}if(bis>L+6&&n/(bis-L)>.55&&(!best||n>best.n))best={n,bis,y}}
 // Rechts vom gefuellten Teil ist der Balken grau. Sonst ist es kein Balken
 if(!best)return null;{let g=0,m=0;for(let x=best.bis+6;x<R-4;x++){const i=(best.y*w+x)*4;m++;if(Math.abs(px[i]-px[i+2])<22&&px[i]<130)g++}if(m>20&&g/m<.85)return null}const p=(best.bis-L)/(R-L);return p>1.01?null:Math.max(0,Math.min(1,p))}
module.exports={erfahrung};
