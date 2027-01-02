// Platz fuer den Einlese-Hinweis: oben in der Luecke zwischen Truhe samt Fachliste (links) und Inventar (rechts).
// Masse im Spiel bei 1440 Punkten Hoehe, das Spiel skaliert seine Fenster mit der Hoehe
const LINKS=1040,RECHTS=890;
module.exports=(d,b)=>{const s=d.height/1440,mitte=(LINKS*s+d.width-RECHTS*s)/2;return{x:d.x+Math.round(Math.max(0,Math.min(d.width-b,mitte-b/2))),y:d.y+14,seite:'mitte'}};
module.exports.LINKS=LINKS;module.exports.RECHTS=RECHTS;
