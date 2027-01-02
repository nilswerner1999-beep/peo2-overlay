// Rechnet in einem eigenen Faden, damit Overlay und Karte beim Lesen von Baum und Truhe nicht haengen
const {parentPort}=require('worker_threads');const L=require('./logik/baumlesen'),T=require('./logik/truhelesen');
parentPort.on('message',({nr,art,px,w,h,alt,start,mehr,gelernt,bilder,genau})=>{let r;try{r=art==='atlas'?require('./logik/atlaslesen').lies({px,w,h}):art==='tasche'?T.tasche(px,w,h,gelernt,bilder,genau):art==='truhe'?T.lies(px,w,h,false,gelernt,bilder,genau):L.lies(px,w,h,alt,start,false,mehr)}catch(e){r={fehlt:'fehler: '+e.message}}parentPort.postMessage({nr,r})});
