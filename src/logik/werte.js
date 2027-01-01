// Zentrale Tabelle: welche Werte das Tool kennt, wie sie heissen und was ein richtig guter Wert ist.
// ref = Referenzwert (guter Endgame-Wert eines einzelnen Mods). Das sind Schaetzungen, keine Spieldaten.
const W={
 leben:['Leben',130,['# to maximum Life']],
 lebenProz:['Leben %',8,['#% increased maximum Life']],
 mana:['Mana',130,['# to maximum Mana']],
 wille:['Wille',50,['# to Spirit','#% increased Spirit']],
 feuer:['Feuerwiderstand',42,['#% to Fire Resistance'],'%'],
 kaelte:['Kältewiderstand',42,['#% to Cold Resistance'],'%'],
 blitz:['Blitzwiderstand',42,['#% to Lightning Resistance'],'%'],
 chaos:['Chaoswiderstand',25,['#% to Chaos Resistance'],'%'],
 tempo:['Lauftempo',32,['#% increased Movement Speed'],'%'],
 staerke:['Stärke',32,['# to Strength']],
 geschick:['Geschick',32,['# to Dexterity']],
 intelligenz:['Intelligenz',32,['# to Intelligence']],
 seltenheit:['Item-Seltenheit',18,['#% increased Rarity of Items found'],'%'],
 regen:['Lebensregeneration/s',25,['# Life Regeneration per second','Regenerate # Life per second']],
 manaregen:['Manaregeneration',50,['#% increased Mana Regeneration Rate'],'%'],
 angrifftempo:['Angriffstempo',15,['#% increased Attack Speed'],'%'],
 flachPhys:['Phys. Schaden zu Angriffen',22,['Adds # to # Physical Damage to Attacks']],
 flachEle:['Elementarschaden zu Angriffen',35,['Adds # to # Fire Damage to Attacks','Adds # to # Cold Damage to Attacks','Adds # to # Lightning Damage to Attacks','Adds # to # Fire damage to Attacks','Adds # to # Cold damage to Attacks','Adds # to # Lightning damage to Attacks']],
 eleAngriff:['Elementarschaden mit Angriffen',100,['#% increased Elemental Damage with Attack Skills','#% increased Elemental Damage with Attacks'],'%'],
 krit:['Kritische Trefferchance',30,['#% increased Critical Hit Chance','#% to Critical Hit Chance'],'%'],
 kritSchaden:['Krit-Schadensbonus',35,['#% increased Critical Damage Bonus','#% to Critical Damage Bonus'],'%'],
 nahkampfStufe:['Stufe Nahkampf-Fertigkeiten',3,['# to Level of all Melee Skills']],
 projektilStufe:['Stufe Projektil-Fertigkeiten',3,['# to Level of all Projectile Skills']],
 bogenSchaden:['Schaden mit Bogen-Fertigkeiten',45,['#% increased Damage with Bow Skills'],'%'],
 zauberStufe:['Stufe Zauber-Fertigkeiten',3,['# to Level of all Spell Skills']],
 zauberSchaden:['Zauberschaden',30,['#% increased Spell Damage'],'%'],
 zauberTempo:['Zaubertempo',24,['#% increased Cast Speed'],'%'],
 genauigkeit:['Treffgenauigkeit',450,['# to Accuracy Rating']],
 betaeubung:['Betäubungsschwelle',250,['# to Stun Threshold']],
 lebenTreffer:['Leben pro Treffer',5,['Grants # Life per Enemy Hit','Gain # Life per Enemy Hit','Gain # Life per Enemy Hit with Attacks']],
 manaraub:['Manaraub',7,['Leech #% of Physical Attack Damage as Mana'],'%'],
 manaKill:['Mana pro getötetem Gegner',20,['Gain # Mana per enemy killed']],
 raub:['Lebensraub',8,['Leech #% of Physical Attack Damage as Life'],'%'],
 kreaturStufe:['Stufe Kreaturen-Fertigkeiten',3,['# to Level of all Minion Skills']],
 kreaturSchaden:['Schaden deiner Kreaturen',30,['Minions deal #% increased Damage',"Minions deal #% increased Damage if you've Hit Recently"],'%'],
 kreaturTempo:['Tempo deiner Kreaturen',8,['Minions have #% increased Attack and Cast Speed','Allies in your Presence have #% increased Attack Speed','Allies in your Presence have #% increased Cast Speed'],'%'],
 praesenz:['Schaden von Verbündeten in der Nähe',70,['Allies in your Presence deal #% increased Damage'],'%'],
 reservierung:['Reservierungseffizienz',12,['#% increased Reservation Efficiency of Minion Skills','#% increased Reservation Efficiency of Skills which create Undead Minions','#% increased Spirit Reservation Efficiency of Skills'],'%'],
 // aus dem Item-Kopf, nicht aus Mods:
 dps:['Waffenschaden pro Sekunde',650,[]],
 ruestung:['Rüstung',900,[]],
 ausweichen:['Ausweichwert',900,[]],
 schild:['Energieschild',300,[]],
};
const SLOTS=['waffe','helm','koerper','handschuhe','stiefel','guertel','amulett','ring1','ring2','nebenhand'];
const SLOTNAME={waffe:'Waffe',helm:'Helm',koerper:'Körperrüstung',handschuhe:'Handschuhe',stiefel:'Stiefel',guertel:'Gürtel',amulett:'Amulett',ring1:'Ring links',ring2:'Ring rechts',ring:'Ring',nebenhand:'Nebenhand'};
// Referenz fuer Verteidigungswerte haengt stark vom Slot ab
const DEFREF={koerper:1,helm:.4,handschuhe:.32,stiefel:.32,nebenhand:.75};
// Vorlagen fuer "Fuer mich"
const VORLAGEN={
 'Zweihand-Nahkampf':{dps:12,leben:4,lebenProz:3,feuer:3,kaelte:3,blitz:3,chaos:1.5,tempo:4,ruestung:2.5,ausweichen:.5,staerke:1,geschick:.6,regen:1.2,angrifftempo:2.5,flachPhys:2.5,flachEle:1.5,eleAngriff:1,nahkampfStufe:4,krit:.7,kritSchaden:.7,mana:.7,genauigkeit:1,wille:1.5,seltenheit:.7,betaeubung:.5,lebenTreffer:.6,raub:2.5,manaregen:.5,manaraub:1,manaKill:.3},
 'Bogen':{dps:12,flachEle:4,flachPhys:2.5,projektilStufe:4,bogenSchaden:2,angrifftempo:3.5,eleAngriff:1,tempo:10,leben:5,lebenProz:3,feuer:3,kaelte:3,blitz:3,chaos:1,ausweichen:2,schild:1,ruestung:.3,wille:2.5,staerke:1,geschick:1,intelligenz:1,regen:.8,mana:.7,manaregen:.7,genauigkeit:1,seltenheit:.7,betaeubung:.5,lebenTreffer:.4,manaKill:.3,krit:.1,kritSchaden:.1},
 'Leben + Resistenz':{dps:8,leben:5,lebenProz:4,feuer:4,kaelte:4,blitz:4,chaos:2.5,tempo:4,ruestung:2,ausweichen:2,regen:1.5,staerke:.7,geschick:.7,intelligenz:.7,mana:1,wille:1.5,betaeubung:.7,raub:1.5,manaregen:.5,manaraub:1,manaKill:.3},
 'Energieschild':{schild:5,intelligenz:1.5,feuer:3,kaelte:3,blitz:3,chaos:3,tempo:4,mana:2,wille:2.5,zauberStufe:4,zauberSchaden:2.5,zauberTempo:2.5,manaregen:1},
 'Kreaturen':{kreaturStufe:12,wille:7,reservierung:7,praesenz:7,kreaturSchaden:7,kreaturTempo:6,schild:5,leben:3.5,lebenProz:2,intelligenz:1,staerke:.6,geschick:.5,feuer:3,kaelte:3,blitz:3,chaos:2.5,tempo:4,mana:1.5,manaregen:1,seltenheit:.5},
 'Zauber':{zauberStufe:5,zauberSchaden:4,zauberTempo:3,leben:3,schild:3,mana:2,manaregen:1.5,feuer:3,kaelte:3,blitz:3,chaos:1.5,tempo:4,wille:2.5,krit:1.5,kritSchaden:1.5,intelligenz:1},
 'Angriff':{dps:12,flachPhys:3,flachEle:3,angrifftempo:3,krit:2.5,kritSchaden:2.5,leben:3.5,feuer:3,kaelte:3,blitz:3,chaos:1.5,tempo:4,ausweichen:2,ruestung:1,geschick:1,genauigkeit:1,wille:1.5,raub:2,manaregen:.5,manaraub:1,manaKill:.3},
};
// Markt-Gewichte je Slot. Startschaetzung, wird ueber die Preis-Rueckmeldung nachjustiert.
const G={leben:4,feuer:2.5,kaelte:2.5,blitz:2.5,chaos:2.5};
const MARKT={
 waffe:{dps:18,nahkampfStufe:3,projektilStufe:3,zauberStufe:6,zauberSchaden:4,zauberTempo:3,wille:2,kritSchaden:1.5},
 helm:{...G,seltenheit:3,schild:3,ruestung:1.5,ausweichen:1.5,mana:1,krit:1.5,nahkampfStufe:3,projektilStufe:3,zauberStufe:3,kreaturStufe:4},
 koerper:{...G,lebenProz:3,wille:4.5,schild:4,ruestung:2.5,ausweichen:2.5},
 handschuhe:{...G,seltenheit:2.5,angrifftempo:3,flachPhys:2.5,flachEle:2,kritSchaden:2,nahkampfStufe:3,projektilStufe:3,schild:2.5,ruestung:1,ausweichen:1},
 stiefel:{...G,tempo:7,seltenheit:2.5,schild:2.5,ruestung:1,ausweichen:1},
 guertel:{...G,staerke:1,ruestung:.5},
 amulett:{...G,wille:4,kreaturStufe:5,nahkampfStufe:5,projektilStufe:5,zauberStufe:5,lebenProz:2.5,kritSchaden:2.5,krit:1.5,seltenheit:3,zauberSchaden:1.5,zauberTempo:2,mana:1},
 ring:{...G,flachPhys:3,flachEle:2.5,seltenheit:3.5,mana:1.5,zauberTempo:2,manaregen:1,staerke:.7,geschick:.7,intelligenz:.7},
 nebenhand:{...G,schild:2.5,ruestung:2.5,ausweichen:2.5},
 fokus:{...G,schild:3,zauberStufe:5,zauberSchaden:3.5,zauberTempo:3,krit:1.5,mana:1.5},
 koecher:{leben:3,angrifftempo:4,flachPhys:4,flachEle:3,krit:2.5,kritSchaden:3.5,projektilStufe:5,bogenSchaden:2.5,feuer:1.5,kaelte:1.5,blitz:1.5,seltenheit:1.5},
 zauberwaffe:{kreaturStufe:7,praesenz:5,zauberStufe:7,zauberSchaden:6,zauberTempo:4,krit:2,kritSchaden:2,mana:1.5,wille:2},
};
// Kommen nur auf einem Teil der Items vor und duerfen den Spitzenwert der anderen nicht verschieben
const NEBENBEI=new Set(['projektilStufe','bogenSchaden','kreaturStufe','praesenz']);
const ZAUBER=new Set(['Wand','Staff','Sceptre']);
const marktSlot=it=>it.art==='Quiver'?'koecher':it.art==='Focus'?'fokus':ZAUBER.has(it.art)?'zauberwaffe':it.slot;
const dpsRef=it=>it.zweihand?(['Bow','Crossbow'].includes(it.art)?550:650):420;
const RES=['feuer','kaelte','blitz','chaos'];
const refVon=(k,slot)=>{const r=W[k][1];return ['ruestung','ausweichen','schild'].includes(k)?r*(DEFREF[slot.replace(/\d/,'')]||.1):r};
// Fuer den eigenen Charakter: Ein Punkt Ruestung auf Schmuck ist nicht mehr wert als einer auf dem Helm
const refIch=(k,slot)=>['ruestung','ausweichen','schild'].includes(k)?W[k][1]*Math.max(.4,DEFREF[slot.replace(/\d/,'')]||0):refVon(k,slot);
module.exports={NEBENBEI,refIch,ZAUBER,marktSlot,dpsRef,W,SLOTS,SLOTNAME,VORLAGEN,MARKT,RES,refVon};
