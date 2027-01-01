// Unsichtbares Fenster: bekommt den Bildschirm als Video mit wenigen Bildern je Sekunde und sieht nur auf drei kleine Ausschnitte. Nichts davon wird gespeichert
const v=document.getElementById('v'),K=Kampf.neu(),C=()=>{const c=document.createElement('canvas');return[c,c.getContext('2d',{willReadFrequently:true})]},[a,ax]=C(),[b,bx]=C(),[z,zx]=C(),[e0,ex]=C(),[n0,nx]=C(),[f0,fx]=C();let strom=null,uhr=null,zahlT=0,wartet=false,xpT=0,xpAlt=null,name0=0,foto=null,takt=170,vitT=-27e4,weltT=0,weltAn=0;const streif=(W,s,x,y,w,h,m)=>{const r=bild(n0,nx,w*m,h*m,x<0?W/2+(x+1e4)*s:x*s,y*s,w*s,h*s);return[new Uint8Array(r.px.buffer.slice(0)),r.w,r.h]};
const halt=()=>{clearInterval(uhr);uhr=null;strom?.getTracks().forEach(t=>t.stop());strom=null;v.srcObject=null};
const bild=(c,x,w,h,sx,sy,sw,sh)=>{if(c.width!==w||c.height!==h){c.width=w;c.height=h}x.drawImage(v,sx,sy,sw,sh,0,0,w,h);return{px:x.getImageData(0,0,w,h).data,w,h}};
function blick(){const W=v.videoWidth,H=v.videoHeight;if(!W||v.readyState<2)return;const s=H/1440,t=performance.now(),e=[];
 e.push(...K.oben(bild(a,ax,Math.round(W/s/2),150,0,0,W,300*s),t));e.push(...K.leben(bild(b,bx,54,54,60*s,1187*s,216*s,216*s),t));
 // Erfahrung: alle 9 Sekunden ein Blick auf den Balken ganz unten. Erst zwei gleiche Werte zaehlen
 if(t-xpT>9000){xpT=t;const p=Kampf.erfahrung(bild(e0,ex,1040,16,W/2-520*s,H-16*s,1040*s,16*s));if(p!==null){if(xpAlt!==null&&Math.abs(p-xpAlt)<.006)e.push({art:'xp',p});xpAlt=p}}
 // Alle paar Minuten dein echtes Leben, es steht als Text ueber der Kugel
 if(t-vitT>3e5&&!K.boss){vitT=t;api.ruf('vital',[streif(W,s,150,1056,128,30,3),streif(W,s,150,1085,128,30,3)])}
 // Weltkarte offen? Dann steht oben ein goldenes Schild. Unten ueber dem Kartennamen steht, ob die Karte geschafft ist
 if(t-weltT>900){weltT=t;const q=bild(e0,ex,34,4,W/2-170*s,24*s,340*s,30*s).px;let r=0,g=0,b=0;for(let i=0;i<q.length;i+=4){r+=q[i];g+=q[i+1];b+=q[i+2]}const n=q.length/4,gold=r/n>105&&g/r>.8&&b/r<.82&&b/r>.5;if(!gold)weltAn=0;else if(++weltAn===2||weltAn>2&&weltAn%5===0)api.ruf('welt',[streif(W,s,-1e4-186,1104,372,42,2),streif(W,s,-1e4-280,1172,560,62,2)])}
 if(e.length)api.ruf('kampf',e);
 // Neuer Boss: ein kleines Bild vom Kampf und sein Name, der mittig an der Leiste steht
 if(e.some(x=>x.art==='boss'))name0=t;if(K.ort&&name0&&t-name0>700){const g=K.ort,f=2*s,hh=(g.y1-g.y0+1)*f,m=W/2,b=Math.min(W*.5,(g.xr-g.xl)*f*.8);name0=0;foto=null;try{f0.width=320;f0.height=200;const q=H*.62;fx.drawImage(v,W/2-q*.8,H*.17,q*1.6,q,0,0,320,200);foto=f0.toDataURL('image/jpeg',.72)}catch{}
  const l=[[g.y0*f-hh*.15,hh*1.3],[g.y1*f+hh*.1,hh*1.5],[g.y0*f-hh*1.45,hh*1.35]].map(([y,h2])=>{const r=bild(n0,nx,Math.round(b/h2*72),72,m-b/2,Math.max(0,y),b,h2);return[new Uint8Array(r.px.buffer.slice(0)),r.w,r.h]});api.ruf('bossBild',foto,l)}
 // Die Zahl steht rechts direkt ueber der Leiste. Gelesen wird nur waehrend einer Salve, hoechstens alle 1,2 Sekunden
 const g=K.ort;if(g&&!wartet&&K.salve>.02&&t-zahlT>1200){zahlT=t;const f=2*s,h=(g.y1-g.y0+1)*f,x1=(g.xr+1)*f+h*.1,y0=g.y0*f-h*1.05,w=h*5.4,hh=h*.86;if(h<8)return;const m=Math.max(1,Math.round(96/hh*10)/10),q=bild(z,zx,Math.round(w*m),Math.round(hh*m),x1-w,y0,w,hh),salve=K.salve;wartet=true;api.ruf('kampfZahl',new Uint8Array(q.px.buffer),q.w,q.h).then(n=>{if(n)K.zahl(n,salve)}).catch(()=>{}).finally(()=>{wartet=false})}}
api.auf('los',async o=>{halt();takt=o.takt||170;try{strom=await navigator.mediaDevices.getUserMedia({audio:false,video:{mandatory:{chromeMediaSource:'desktop',chromeMediaSourceId:o.id,minWidth:o.w,maxWidth:o.w,minHeight:o.h,maxHeight:o.h,maxFrameRate:6}}});v.srcObject=strom;await v.play();uhr=setInterval(()=>{try{blick()}catch{}},takt);api.ruf('kampfAuge',true)}catch(e){halt();api.ruf('kampfAuge',false,String(e.message||e))}});
api.auf('halt',halt);api.auf('gestorben',()=>K.tot());
