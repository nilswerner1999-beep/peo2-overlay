// Wie oft kommt welcher Wert? GGG veroeffentlicht nichts. Grundlage sind Messungen der Community (Krakenbul, Prohibited Library, ueber PoE2DB und ConquestCapped):
// Leben, Widerstaende, Attribute und Tempo sind in jeder Stufe gleich haeufig. Bei Waffenschaden, kritischen Werten und Fertigkeitsstufen werden die hohen Stufen immer seltener.
// Kampfwaffen: Summe aller Stufen je Wert, abgelesen auf PoE2DB (Armbrust), mit der Zahl der Stufen dort
const WAFFE={LocalPhysicalDamage:[6300,9],LocalFireDamage:[7350,10],LocalColdDamage:[5880,10],LocalLightningDamage:[7350,10],LocalPhysicalDamagePercent:[3775,8],LocalIncreasedPhysicalDamagePercentAndAccuracyRating:[5300,8],LocalAccuracyRating:[5800,10],LocalIncreasedAttackSpeed:[3900,5],LocalCriticalStrikeChance:[3875,6],LocalCriticalStrikeMultiplier:[3875,6],GlobalIncreaseProjectileSkillGemLevelWeapon:[1600,4],GlobalIncreaseMeleeSkillGemLevelWeapon:[1600,4],AdditionalAmmo:[375,2]};
const FEST={Strength:500,Dexterity:500,Intelligence:500,IncreasedWeaponElementalDamagePercent:500,LocalAttributeRequirements:1000,LifeLeechLocalPermyriad:1000,ManaLeechLocalPermyriad:1000,LifeGainedFromEnemyDeath:750,ManaGainedFromEnemyDeath:750,LifeGainPerTargetLocal:1000,LocalLightRadiusAndAccuracy:1000};
// Kurve: beste Stufe q*1000, jede schlechtere doppelt so haeufig, hoechstens 1000
const kurve=(q,rang)=>1000*Math.min(1,q*2**(rang-1)),Q={};
const q=(k,[summe,n])=>{if(Q[k])return Q[k];let a=.0001,b=1;for(let i=0;i<40;i++){const m=(a+b)/2;let s=0;for(let r=1;r<=n;r++)s+=kurve(m,r);if(s<summe)a=m;else b=m}return Q[k]=(a+b)/2};
// gruppe: Name der Modifikatorgruppe, rang: 1 ist die beste Stufe
// n: Zahl der Stufen. Angriffstempo hat auf Nahkampfwaffen acht Stufen mit zusammen 5300 (Craft of Exile, Stand 02.01.2027), auf Armbruesten fuenf mit 3900
function gewicht(gruppe,rang,{waffe=false,slot='',text='',n=0}={}){if(waffe&&gruppe==='LocalIncreasedAttackSpeed'&&n>=8)return kurve(q('tempo8',[5300,8]),rang);if(gruppe==='LocalPhysicalDamagePercent')return[25,50,100,200,400][rang-1]||1000;
 if(waffe){if(WAFFE[gruppe])return kurve(q(gruppe,WAFFE[gruppe]),rang);if(FEST[gruppe])return FEST[gruppe];return 500}
 const t=text;if(/to level of all/i.test(t))return kurve(.125,rang)*.5+50;if(/critical/i.test(t))return kurve(.125,rang);if(/cast speed/i.test(t))return kurve(.25,rang);if(/to spirit/i.test(t))return kurve(.125,rang);if(/chaos resistance/i.test(t))return 250;if(/to all elemental resistances/i.test(t))return 800;
 if(/to all attributes/i.test(t))return slot==='amulett'?800:350;if(/% increased maximum (life|mana)/i.test(t))return 350;if(/stun threshold|accuracy/i.test(t))return 800;if(/attribute requirements|per enemy killed/i.test(t))return 750;if(/duration .*on you|increased (fire|cold|lightning|chaos) damage/i.test(t))return 500;return 1000}
module.exports={gewicht};
