// Buendelt Filter-Raenge, Rezepte, Kampagne und Builds fuer den Zweig "daten". Das Overlay holt sie sich ohne neue Version.
// Nach einer Aenderung src/daten/regelstand.json auf die aktuelle Zeit setzen, sonst uebernimmt sie niemand.
const fs=require('fs'),l=n=>JSON.parse(fs.readFileSync(`src/daten/${n}.json`,'utf8'));const builds=Object.fromEntries(['build-blitzpfeil','build-blitzklinge','build-ausweiden'].map(n=>{const b=l(n);return[b.id,b]}));
const r={schema:1,stand:l('regelstand').stand,raenge:l('raenge'),rezepte:l('rezepte'),kampagne:l('kampagne'),builds};const f=require('../src/logik/regeln').pruefe(r);if(f){console.error('Regeln fehlerhaft:',f);process.exit(1)}
fs.mkdirSync('aus',{recursive:true});fs.writeFileSync('aus/regeln.json',JSON.stringify(r));console.log('Regeln vom',r.stand);
