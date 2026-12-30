// Rechnet in einem eigenen Faden, damit Overlay und Karte beim Baumlesen nicht haengen
const {parentPort}=require('worker_threads');const L=require('./logik/baumlesen');
parentPort.on('message',({nr,px,w,h,alt,start})=>{let r;try{r=L.lies(px,w,h,alt,start)}catch(e){r={fehlt:'fehler: '+e.message}}parentPort.postMessage({nr,r})});
