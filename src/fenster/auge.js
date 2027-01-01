// Unsichtbares Fenster: bekommt den Bildschirm als Video mit wenigen Bildern je Sekunde und sieht nur auf drei kleine Ausschnitte. Nichts davon wird gespeichert
const v=document.getElementById('v'),K=Kampf.neu(),C=()=>{const c=document.createElement('canvas');return[c,c.getContext('2d',{willReadFrequently:true})]},[a,ax]=C(),[b,bx]=C(),[z,zx]=C();let strom=null,uhr=null,zahlT=0,wartet=false;
const halt=()=>{clearInterval(uhr);uhr=null;strom?.getTracks().forEach(t=>t.stop());strom=null;v.srcObject=null};
const bild=(c,x,w,h,sx,sy,sw,sh)=>{if(c.width!==w||c.height!==h){c.width=w;c.height=h}x.drawImage(v,sx,sy,sw,sh,0,0,w,h);return{px:x.getImageData(0,0,w,h).data,w,h}};
function blick(){const W=v.videoWidth,H=v.videoHeight;if(!W||v.readyState<2)return;const s=H/1440,t=performance.now(),e=[];
 e.push(...K.oben(bild(a,ax,Math.round(W/s/2),150,0,0,W,300*s),t));e.push(...K.leben(bild(b,bx,54,54,60*s,1187*s,216*s,216*s),t));
 if(e.length)api.ruf('kampf',e);
 // Die Zahl steht rechts direkt ueber der Leiste. Gelesen wird nur waehrend einer Salve, hoechstens zweimal je Sekunde
 const g=K.ort;if(g&&!wartet&&K.salve>.02&&t-zahlT>450){zahlT=t;const f=2*s,h=(g.y1-g.y0+1)*f,x1=(g.xr+1)*f+h*.1,y0=g.y0*f-h*1.05,w=h*5.4,hh=h*.86;if(h<8)return;const m=Math.max(1,Math.round(96/hh*10)/10),q=bild(z,zx,Math.round(w*m),Math.round(hh*m),x1-w,y0,w,hh),salve=K.salve;wartet=true;api.ruf('kampfZahl',new Uint8Array(q.px.buffer),q.w,q.h).then(n=>{if(n)K.zahl(n,salve)}).catch(()=>{}).finally(()=>{wartet=false})}}
api.auf('los',async o=>{halt();try{strom=await navigator.mediaDevices.getUserMedia({audio:false,video:{mandatory:{chromeMediaSource:'desktop',chromeMediaSourceId:o.id,minWidth:o.w,maxWidth:o.w,minHeight:o.h,maxHeight:o.h,maxFrameRate:10}}});v.srcObject=strom;await v.play();uhr=setInterval(()=>{try{blick()}catch{}},110);api.ruf('kampfAuge',true)}catch(e){halt();api.ruf('kampfAuge',false,String(e.message||e))}});
api.auf('halt',halt);api.auf('gestorben',()=>K.tot());
