// Regeln, die sich ohne neue Version aktualisieren lassen: Basis-Raenge fuer den Filter, Craft-Rezepte, Kampagne und Builds.
// Es sind nur Daten. Alles wird geprueft, Unbekanntes faellt weg, und bei einem Fehler bleibt der eingebaute Stand.
const EIN={stand:require('../daten/regelstand.json').stand,raenge:require('../daten/raenge.json'),rezepte:require('../daten/rezepte.json'),kampagne:require('../daten/kampagne.json')};
const BU=require('./build'),W=require('../daten/texte.json').waehrung;let jetzt=EIN;
const text=(x,n=600)=>typeof x==='string'&&x.length<=n,liste=(l,f,n=400)=>Array.isArray(l)&&l.length<=n&&l.every(f);
function pruefe(r){if(!r||r.schema!==1||!Number.isFinite(Date.parse(r.stand)))return'Format unbekannt';const a=r.raenge;if(!a||!['a','b','c','ja','jb','jc'].every(k=>liste(a[k],x=>/^[\w' -]{3,40}$/.test(x))))return'Basis-Ränge';if(!liste(a.mods,m=>liste(m,l=>liste(l,x=>/^[\w' ]{2,40}$/.test(x),40),2),40))return'Gesuchte Werte';
 if(!liste(r.rezepte?.rezepte,z=>/^\w{2,20}$/.test(z.id)&&text(z.n,80)&&text(z.roh)&&text(z.stopp)&&liste(z.schritte,s=>text(s[0],120)&&liste(s[1],([m,n])=>!!W[m]&&n>0&&n<100,10)&&text(s[2]),20),40)||!liste(r.rezepte.fehler,f=>text(f[0],60)&&text(f[1]),40))return'Rezepte';
 if(!liste(r.kampagne,k=>/^k\d+$/.test(k.id)&&k.akt>0&&text(k.ort,80)&&text(k.tun)&&text(k.bonus,120)&&(k.bild===null||/^[\w-]+\.jpg$/.test(k.bild)),120))return'Kampagne';return null}
// r: {schema, stand, raenge, rezepte, kampagne, builds:{id:build}}
function setze(r){const f=pruefe(r);if(f)return{fehler:f};if(Date.parse(r.stand)<=Date.parse(jetzt.stand))return{alt:true};
 // Builds nur ersetzen, wenn es sie schon gibt und Klasse und Aufbau gleich bleiben
 for(const [id,b] of Object.entries(r.builds||{})){const v=BU.VON[id];if(!v||b?.id!==id||b.klasse!==v.klasse||!Array.isArray(b.stufen)||!b.stufen.length||!b.stufen.every(s=>b.baeume?.[s.baum]?.p?.length))continue;for(const k of Object.keys(v))delete v[k];Object.assign(v,b);BU.norm(v)}
 jetzt={stand:r.stand,raenge:r.raenge,rezepte:r.rezepte,kampagne:r.kampagne};return{ok:true}}
module.exports={setze,pruefe,EIN,get stand(){return jetzt.stand},get raenge(){return jetzt.raenge},get rezepte(){return jetzt.rezepte},get kampagne(){return jetzt.kampagne}};
