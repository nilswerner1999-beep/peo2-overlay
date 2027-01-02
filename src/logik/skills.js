// Erkennt die Fertigkeiten an ihren Symbolen in der Leiste und leitet daraus ab, wovon dein Schaden lebt.
const L=require('../daten/skills.json');const VON=Object.fromEntries(L.map(x=>[x.id,x]));
// Leiste bei 1440 Pixel Bildhoehe: linke obere Ecke jedes Felds, gemessen vom Ausschnitt unten rechts
const AUS={b:680,h:200},FELD=57,PLAETZE=[[177,41],[245,41],[314,41],[40,127],[108,127],[177,127],[245,127],[313,127]];
const K=12,LAENGE=K*K*3,GRENZE=.87;let M=null;
// Nur das Motiv zaehlt: Farbton je Kanal abziehen. Zu flache Stellen (leeres Feld, Hintergrund) ergeben nichts.
function norm(v,mind=0){const n=v.length/3;for(let c=0;c<3;c++){let s=0;for(let i=c;i<v.length;i+=3)s+=v[i];s/=n;for(let i=c;i<v.length;i+=3)v[i]-=s}let q=0;for(const x of v)q+=x*x;q=Math.sqrt(q);if(q<mind*Math.sqrt(v.length)||!q)return v.fill(0);for(let i=0;i<v.length;i++)v[i]/=q;return v}
const muster=()=>M??=L.map(x=>norm(Float32Array.from(Buffer.from(x.b,'base64'))));
// bild: BGRA-Puffer des Ausschnitts AUS.b x AUS.h
function erkenne(bild,start=null){const w=AUS.b+1,I=[0,1,2].map(()=>new Float64Array(w*(AUS.h+1)));
 for(let y=0;y<AUS.h;y++)for(let c=0;c<3;c++){let z=0;for(let x=0;x<AUS.b;x++){z+=bild[(y*AUS.b+x)*4+2-c];I[c][(y+1)*w+x+1]=I[c][y*w+x+1]+z}}
 const v=new Float32Array(LAENGE),r=FELD/64*32/K;
 const beste=(x,y)=>{const ox=x+FELD/4,oy=y+FELD/4;for(let j=0;j<K;j++)for(let i=0;i<K;i++){const a=Math.round(ox+i*r),b=Math.round(ox+(i+1)*r),o=Math.round(oy+j*r),u=Math.round(oy+(j+1)*r),n=(b-a)*(u-o);if(a<0||o<0||b>AUS.b||u>AUS.h)return[0,-1];for(let c=0;c<3;c++)v[(j*K+i)*3+c]=(I[c][u*w+b]-I[c][o*w+b]-I[c][u*w+a]+I[c][o*w+a])/n}
  norm(v,10);let m=0,k=-1;const T=muster();for(let t=0;t<T.length;t++){const q=T[t];let s=0;for(let i=0;i<LAENGE;i++)s+=q[i]*v[i];if(s>m){m=s;k=t}}return[m,k]};
 const lage=(dx,dy)=>{const f=PLAETZE.map(([x,y])=>beste(x+dx,y+dy));return{dx,dy,f,s:f.reduce((a,[m])=>a+Math.max(0,m-.6),0)}};
 const rund=(cx,cy,weit,schritt)=>{let b=null;for(let dx=-weit;dx<=weit;dx+=schritt)for(let dy=-weit;dy<=weit;dy+=schritt){const l=lage(cx+dx,cy+dy);if(!b||l.s>b.s)b=l}return b};
 const gut=b=>new Set(b.f.filter(([m])=>m>=GRENZE).map(([,k])=>k)).size;let b=start?rund(start.dx,start.dy,1,1):null;
 if(!b||gut(b)<2){b=rund(0,0,16,4);b=rund(b.dx,b.dy,3,1)}
 // Feinausrichtung je Feld, gegen Rundung in anderen Aufloesungen
 b.f=PLAETZE.map(([x,y],i)=>{let t=b.f[i];for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){const n=beste(x+b.dx+dx,y+b.dy+dy);if(n[0]>t[0])t=n}return t});
 // Mindestens zwei sichere Treffer, sonst war das keine Fertigkeitenleiste
 if(gut(b)<2)return null;return{lage:{dx:b.dx,dy:b.dy},werte:b.f.map(([m])=>Math.round(m*100)),ids:b.f.map(([m,k])=>m>=GRENZE?L[k].id:null),leer:b.f.map(([m])=>m<.05)}}
// Noch nie gelesen, aber ein Build ist gewaehlt: Dann gelten dessen Fertigkeiten
const ids=char=>{const l=(char.skills||[]).filter(Boolean);if(l.length||!char.build)return l;const BU=require('./build'),b=BU.von(char);return b?BU.stufe(b,BU.lv(char)).f.map(x=>x.id).filter(Boolean):[]};
const liste=char=>[...new Set(ids(char))].map(id=>VON[id]).filter(Boolean);
// Anteile deines Schadens, gemittelt ueber alle Angriffe ausser Standardangriff und Hilfsfertigkeiten
function profil(char){const alle=liste(char);const l=alle.filter(x=>!x.std&&!x.hilf&&!(char.skillsAus||[]).includes(x.id));if(!l.length)return null;const an=f=>l.reduce((a,x)=>a+(f(x)||0),0)/l.length;
 const o={n:l.length,feuer:an(x=>x.el.feuer),kaelte:an(x=>x.el.kaelte),blitz:an(x=>x.el.blitz),blut:an(x=>x.blut),klingen:an(x=>x.klingen),bereit:an(x=>x.bereit),flaeche:an(x=>x.fl),zauber:an(x=>x.zauber),diener:an(x=>x.diener),wucht:an(x=>x.wucht),schrei:alle.some(x=>x.schrei),...Object.fromEntries(['gift','totem','projektil','fluch','gestalt'].map(k=>[k,alle.some(x=>x[k])]))};o.ele=o.feuer+o.kaelte+o.blitz;o.kann=[...new Set(alle.flatMap(x=>TAGS[x.id]||[]))];o.phys=Math.max(0,1-o.ele);return o}
function gewichte(char){const g=char.gewichte,p=profil(char);if(!p||!g.eleAngriff)return g;return{...g,eleAngriff:Math.round(g.eleAngriff*(.3+2.2*p.ele)*100)/100}}
// Blick auf den Charakter fuer die Baumbewertung
const sicht=char=>({v:char.vorlage,p:profil(char),pr:require('./probleme').an(char)});
// Zusatzregeln, die nur mit bekannten Fertigkeiten gelten. Ergebnis: Punkte oder null (= normale Regel)
function sonder(z,p){/* Bei Kreaturen zaehlt der eigene Treffer nicht */if(!p||p.diener>=.5||/\bon you\b|\byou are\b|immune|unaffected|while (Bleeding|Shocked|Ignited)/i.test(z))return null;let t;
 if(t=z.match(/(\d+)% (?:increased|more) Magnitude of Bleeding/i))return .8*p.blut*t[1];if(t=z.match(/Bleeding you inflict deals? damage (\d+)% faster/i))return p.blut*t[1];if(t=z.match(/(\d+)% increased Bleeding Duration/i))return .3*p.blut*t[1];
 if(t=z.match(/(\d+)% increased (?:chance to Shock|Magnitude of Shock)/i))return .9*p.blitz*t[1];if(t=z.match(/(\d+)% increased (?:chance to Ignite|Ignite Magnitude|Magnitude of Ignite)/i))return .9*p.feuer*t[1];return null}
// Werte, die nur fuer eine bestimmte Art von Fertigkeit gelten. Hast du keine davon auf der Leiste, bringen sie nichts
const TAGS=require('../daten/skilltags.json'),NUR=[[/\bPlants?\b/i,'plant'],[/\bFragment Skills/i,'fragment'],[/\bAmbushing Skills/i,'ambush'],[/\bHazards?\b/i,'hazard'],[/\bSand Disk/i,'sand'],[/\bGrenades?\b/i,'grenade'],[/\bTraps?\b/i,'trap'],[/\bCorpse/i,'corpse'],[/\bShapeshift/i,'shapeshift'],[/\bTotems?\b/i,'totem'],[/\bWarcr(?:y|ies)\b/i,'warcry']];
function faktor(z,p){/* Leiste noch nie gelesen: nur vorsichtig mitzaehlen */if(!p)return NUR.slice(0,8).some(([r])=>r.test(z))?.25:1;if(p.kann)for(const [r,t] of NUR)if(r.test(z)&&!p.kann.includes(t)&&!p[t])return 0;let f=1;if(/Buried Blade/i.test(z)&&!p.klingen||/Ready Stance/i.test(z)&&!p.bereit||/against Bleeding/i.test(z)&&!p.blut||/Empowered Attack|Warcr(y|ies)/i.test(z)&&!p.schrei||/\bSlam/i.test(z)&&!p.wucht)return 0;
 if(/Ancestrally Boosted/i.test(z)&&!p.schrei&&!p.wucht)return .3;
 if(/increased (Melee |Attack |Global )?Physical Damage/i.test(z))f=p.phys;else if(/Penetrates? .*(Fire|Cold|Lightning) Resist/i.test(z))f=p[/Fire/i.test(z)?'feuer':/Cold/i.test(z)?'kaelte':'blitz'];else if(/increased Elemental Damage/i.test(z))f=2.5*p.ele;else{const e=/increased Lightning Damage/i.test(z)?'blitz':/increased Cold Damage/i.test(z)?'kaelte':/increased Fire Damage/i.test(z)?'feuer':null;if(e)f=2.5*p[e]}
 return f}
const art=x=>{const a=[];const e={feuer:'Feuer',kaelte:'Kälte',blitz:'Blitz'};const s=Object.entries(x.el).filter(([,v])=>v>0);if(x.hilf)return x.diener?'Diener':'Hilfsfertigkeit';for(const [k] of s)a.push(e[k]);if(s.reduce((q,[,v])=>q+v,0)<1&&!x.zauber)a.unshift('Physisch');if(x.blut)a.push('Blutung');return a.join(', ')};
const passendeVorlage=(char)=>{const p=profil(char);if(!p)return null;const w=char.ausruestung?.waffe;const v=p.diener>=.5?'Kreaturen':p.zauber>.5?'Zauber':/Two Hand (Sword|Axe|Mace)/.test(w?.art||'')?'Zweihand-Nahkampf':w?.art==='Bow'?'Bogen':/Crossbow|Spear|Warstaff/.test(w?.art||'')?'Angriff':null;return v&&v!==char.vorlage&&!(v==='Zauber'&&char.vorlage==='Energieschild')?v:null};
const fuerAnzeige=char=>({liste:liste(char).map(x=>({id:x.id,n:x.n,art:x.std?'zählt nicht':art(x),std:!!x.std,aus:(char.skillsAus||[]).includes(x.id)})),profil:profil(char),vorlage:passendeVorlage(char)});
// Erste Fertigkeit, die mit dieser Waffenart nicht geht, sonst null
const WART={Warstaff:'Quarterstaff'};
const brauchen=(char,art)=>liste(char).find(x=>!x.std&&!(char.skillsAus||[]).includes(x.id)&&x.w?.length&&!x.w.includes(WART[art]||art))||null;
module.exports={brauchen,AUS,erkenne,liste,profil,gewichte,sicht,sonder,faktor,fuerAnzeige,VON};
