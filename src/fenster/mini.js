// Klick oeffnet die Leiste, Ziehen verschiebt das Symbol
const s=document.getElementById('s'),n=document.getElementById('n');let p=null,zog=false;
s.onpointerdown=e=>{if(e.button)return;p={x:e.screenX,y:e.screenY};zog=false;s.setPointerCapture(e.pointerId);api.ruf('ziehen','los')};
s.onpointermove=e=>{if(!p)return;if(Math.hypot(e.screenX-p.x,e.screenY-p.y)>5)zog=true;if(zog)api.ruf('ziehen','mit')};
s.onpointerup=()=>{if(!p)return;p=null;if(zog)api.ruf('ziehen','ende');else api.ruf('auf')};
api.auf('stand',d=>{n.hidden=!d.n;n.textContent=d.n;s.title=d.n?`${d.n} Hinweise, klicken zum Öffnen`:'Leiste öffnen'});
