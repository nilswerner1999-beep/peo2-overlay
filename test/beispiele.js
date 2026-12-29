const fs=require('fs');const roh=fs.readFileSync(__dirname+'/items.txt','utf8');
module.exports=[...new Set(roh.split(/\n(?=Gegenstandsklasse: )/).map(s=>s.trim()).filter(s=>s.startsWith('Gegenstandsklasse')))];
