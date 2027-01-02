// Passivbaum: Wege, Punktzahl und Empfehlungen. Bewertung ist eine Faustregel nach Stichworten, keine Schadensrechnung.
const B=require('../daten/baum.json');const K=B.knoten;for(const k of Object.values(K))if(k.t==='J'&&!k.d.length){k.n='Juwelenfassung';k.d=['Juwelenfassung']}
// In den Spieldaten stehen einzelne Woerter noch auf Englisch
for(const k of Object.values(K))k.d=k.d.map(z=>z.replace(/\bRage\b/g,'Rausch'));
const SK=require('./skills');
const klasse=n=>B.klassen.find(c=>c.n===n);
function knoten(id,kl){const e=klasse(kl)?.ersatz[id];const k=K[id];return e&&(B.ersatz[e]||K[e])?{...k,...(B.ersatz[e]||{n:K[e].n,s:K[e].s,d:K[e].d})}:k}
// Regeln: [Muster, Punkte je 1 Einheit]. Erste passende gewinnt.
const OFF=/shield(?!.*armour)|\bblock\b|one.?hand|dual wield|spell|minion|companion|projectile|\bbows?\b|arrow|crossbow|grenade|energy shield|totem|curse|\bcast\b|wand|staff|staves|quarterstaff|spear|dagger|claw|flail|\bmace|\baxe|unarmed|shapeshift|offering|\bmark|parr(y|ied)|infusion|ballista|trap|power charge|evasion rating if|staff|sceptre|talisman|herald|banner|presence|allies|invocation|companions|command/i;
const REGELN={
 'Zweihand-Nahkampf':{aus:OFF,r:[
  [/Break (\d+)% increased Armour/i,.3],[/(\d+)% reduced Attack Speed/i,-2.6],[/(\d+)% reduced Accuracy/i,-.35],[/(\d+)% increased Life Recovery rate/i,.5],
  [/^(\d+)% increased maximum Life$/i,3],[/^\+(\d+) to maximum Life$/i,.18],[/Regenerate ([\d.]+)% of maximum Life per second/i,9],[/(\d+)% increased Life Regeneration rate/i,.3],
  [/\+(\d+)% to all Elemental Resistances/i,2.6],[/\+(\d+)% to (?:Fire|Cold|Lightning) Resistance/i,1],[/\+(\d+)% to Maximum/i,6],[/\+(\d+)% to Chaos Resistance/i,.6],
  [/(\d+)% increased (?:Attack Speed)/i,2.6],[/(\d+)% increased Attack Speed/i,1.6],[/(\d+)% increased Skill Speed/i,2.4],
  [/(\d+)% increased (?:Melee |Attack |Physical )?Damage with (?:Two Handed|Swords)/i,1.05],[/(\d+)% increased (?:Melee|Attack|Physical|Global Physical|Melee Physical) Damage/i,1],[/Penetrates? (\d+)% (?:Fire|Cold|Lightning) Resist/i,1.6],[/(\d+)% increased Damage/i,.9],[/(\d+)% more Stun/i,.25],[/(\d+)% more (?:\w+ )*(?:Damage|Attack Speed)/i,2],
  [/(\d+)% increased (?:Attack )?Area/i,.6],[/(\d+)% increased Area of Effect/i,.8],[/(\d+)% increased (?:Fire|Cold|Lightning|Elemental) Damage/i,.4],
  [/(\d+)% increased Critical Hit Chance/i,.5],[/(\d+)% increased Critical Damage/i,.45],[/(\d+)% of (?:Physical )?(?:Attack )?Damage Leeched/i,2.5],[/(\d+)% increased amount of Life Leeched/i,.25],
  [/(\d+)% increased Movement Speed/i,3],[/(\d+)% of Armour also applies/i,.7],[/(\d+)% increased Armour from/i,.18],[/(\d+)% increased Armour(?! Break)/i,.45],[/(\d+)% increased (?:Armour and )?Evasion/i,.25],
  [/(\d+)% increased Stun Buildup/i,.25],[/Break (\d+)% increased Armour/i,.3],[/(\d+)% increased (?:Melee )?Accuracy/i,.35],[/(\d+)% increased Accuracy/i,.35],[/(\d+)% reduced .*(?:Penalt|Critical Damage)/i,.4],
  [/\+(\d+) to Strength and Dexterity/i,.9],[/\+(\d+) to Strength/i,.5],[/\+(\d+) to Dexterity/i,.35],[/\+(\d+) to any Attribute/i,.35],[/(\d+)% increased Strength/i,2.5],[/(\d+)% increased (?:Flask|Life) (?:Life )?Recovery/i,.3],
 ]},
};
// Bogen mit Elementarschaden: Projektile, Blitz, Tempo. Krit und Lebensraub bringen hier fast nichts
const OFFB=/shield(?!.*(?:armour|evasion))|\bblock\b|one.?hand|two.?hand|dual wield|spell|minion|companion|melee|crossbow|grenade|totem|\bcurse|\bcast\b|wand|staff|staves|spear|dagger|claw|flail|\bmace|\baxe|sword|unarmed|shapeshift|offering|parr(y|ied)|ballista|trap|sceptre|talisman|banner|allies|invocation|command|warcr|\bslam|poison|bleeding|leech/i;
REGELN.Bogen={aus:OFFB,r:[[/Penetrates? (\d+)% (?:Lightning|Elemental)/i,1.6],[/(\d+)% increased (?:Projectile|Attack|Elemental|Lightning) Damage/i,1],[/(\d+)% increased Damage with Bow/i,1.05],[/(\d+)% increased (?:chance to Shock|Magnitude of Shock)/i,.5],[/(\d+)% increased (?:Magnitude|Effect) of (?:Ailments|your Mark)/i,.4],[/(\d+)% increased Effect of your Mark/i,.4],[/(\d+)% increased Damage with Herald|Herald Skills deal (\d+)%/i,.5],[/(\d+)% increased Projectile Speed/i,.15],[/(\d+)% increased Critical/i,.1],[/(\d+)% increased (?:Energy Shield|Evasion(?: Rating)? and Energy Shield|Armour and Evasion|Evasion)/i,.45],[/(\d+)% increased Armour/i,.05],[/\+(\d+) to Dexterity/i,.4],[/\+(\d+) to (?:Strength|Intelligence)/i,.35],...REGELN['Zweihand-Nahkampf'].r]};
// Kreaturen: Eigener Schaden zaehlt nicht, nur was Kreaturen, Wille und Energieschild hilft
const OFFK=/one.?hand|two.?hand|dual wield|projectile|\bbows?\b|arrow|crossbow|grenade|totem|companion|staff|staves|spear|dagger|claw|flail|\bmace|\baxe|sword|unarmed|shapeshift|parr(y|ied)|ballista|trap|talisman|banner|warcr|\bslam|poison|bleeding|melee|accuracy/i;
REGELN.Kreaturen={aus:OFFK,r:[[/Minions deal (\d+)% increased/i,1],[/Allies in your Presence deal (\d+)% increased/i,1],[/Minions have (\d+)% increased Attack and Cast Speed/i,2.6],[/Allies in your Presence have (\d+)% increased (?:Attack|Cast) Speed/i,2.6],[/Minions have (\d+)% increased Critical/i,.5],[/Minions have \+?(\d+)% (?:increased|to|additional)/i,.6],[/\+(\d+) to Spirit/i,1.5],[/(\d+)% increased (?:Spirit|.*Reservation Efficiency)/i,3],[/(\d+)% increased (?:Duration|Effect) of (?:your )?Offerings?|Offering Skills have (\d+)%/i,.5],[/(\d+)% increased (?:maximum )?Energy Shield(?! Recharge)/i,.7],[/Energy Shield Recharge/i,.3],[/^(\d+)% increased maximum Life$/i,2],[/\+(\d+) to Intelligence/i,.5],[/\+(\d+)% to all Elemental Resistances/i,2.6],[/\+(\d+)% to (?:Fire|Cold|Lightning|Chaos) Resistance/i,1],[/\+(\d+)% to Maximum/i,6],[/(\d+)% increased Movement Speed/i,3],[/(\d+)% increased Cast Speed/i,.8],[/(\d+)% increased (?:Magnitude|Effect) of Curses|Curse.*?(\d+)% increased/i,.6],[/(\d+)% increased Presence/i,.2],[/(\d+)% increased Mana Regeneration/i,.2]]};
const GENERISCH={aus:/$^/,r:REGELN['Zweihand-Nahkampf'].r.concat([[/(\d+)% increased (?:Spell|Projectile|Minion|Energy Shield|maximum Energy Shield)/i,1]])};
function wert(id,kl,profil){return knoten(id,kl).s.reduce((a,z)=>a+textWert(z,profil),0)}
// profil: Name der Vorlage oder {v:Vorlage,p:Schadensprofil aus den Fertigkeiten}
function textWert(z,profil){const p2=profil?.p||null;const R=REGELN[profil?.v||profil]||GENERISCH;let s=0;
 for(const _ of [1]){s+=require('./probleme').baum(z,profil?.pr);if(R.aus.test(z))continue;const so=SK.sonder(z,p2);if(so!==null){s+=so;continue}let f=SK.faktor(z,p2);if(/low life|surrounded|fully broken|stunned/i.test(z))f*=.3;else if(/\b(if|while|when|against|per|recently|during)\b/i.test(z))f*=.45;for(const [m,p] of R.r){const t=z.match(m);if(t){s+=f*p*(parseFloat(t[1]??t[2])||0);break}}}
 return s}
function weg(von,ziel){ // Breitensuche ab der belegten Menge
 const v=new Map();const q=[];for(const a of von){v.set(a,null);q.push(a)}
 for(let i=0;i<q.length;i++){const a=q[i];if(a===ziel){const p=[];let c=ziel;while(c&&!von.has(c)){p.push(c);c=v.get(c)}return p.reverse()}
  for(const o of K[a]?.a||[])if(!v.has(o)&&K[o].t!=='S'&&!K[o].g){v.set(o,a);q.push(o)}}
 return null}
function empfehlungen(belegt,kl,profil,maxPunkte=8,anzahl=6){
 const von=new Set([...belegt,klasse(kl).start]);const dist=new Map([...von].map(a=>[a,0])),q=[...von],vor=new Map();
 for(let i=0;i<q.length;i++){const a=q[i];if(dist.get(a)>=maxPunkte)continue;for(const o of K[a].a)if(!dist.has(o)&&K[o].t!=='S'&&!K[o].g){dist.set(o,dist.get(a)+1);vor.set(o,a);q.push(o)}}
 const l=[];for(const [id,d] of dist)if(d&&K[id].t==='N'){const p=weg(von,id);const w=p.reduce((s,x)=>s+wert(x,kl,profil),0);const kern=wert(id,kl,profil);if(kern>0)l.push({id,weg:p,punkte:p.length,wert:w,proPunkt:w/p.length,n:knoten(id,kl)})}
 l.sort((a,b)=>b.proPunkt-a.proPunkt);
 const aus=[],benutzt=new Set();for(const x of l){if(x.weg.filter(y=>benutzt.has(y)).length>x.weg.length*.6)continue;x.weg.forEach(y=>benutzt.add(y));aus.push(x);if(aus.length>=anzahl)break}
 return aus}
// Aeste, die wenig bringen: Endknoten einzeln abschaelen
function schwach(belegt,kl,profil,anzahl=4){const S=new Set(belegt),start=klasse(kl).start;const l=[];
 for(const id of S){const rest=new Set(S);rest.delete(id);const v=new Set([start]),q=[start];while(q.length)for(const o of K[q.pop()].a)if(rest.has(o)&&!v.has(o)){v.add(o);q.push(o)}
  if(v.size-1===rest.size)l.push({id,wert:wert(id,kl,profil),n:knoten(id,kl)})}
 return l.sort((a,b)=>a.wert-b.wert).slice(0,anzahl)}
function buildDatei(name,belegt,geplant,aszendenz,satz={}){return JSON.stringify({name,author:'PoE2-Overlay',description:'Aus dem PoE2-Overlay exportiert',ascendancy:aszendenz||undefined,passives:[...belegt.map(id=>K[id]?.i),...geplant.map((id,i)=>K[id]&&({id:K[id].i,additional_text:`Schritt ${i+1}${satz[id]?`, Waffensatz ${satz[id]}`:''}`}))].filter(Boolean)},null,1)}
module.exports={REGELN,textWert,K,knoten,klasse,wert,weg,empfehlungen,schwach,buildDatei,klassen:B.klassen};
