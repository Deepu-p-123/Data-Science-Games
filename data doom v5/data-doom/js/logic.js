// Game data and rules: one profile table per hero (Detail | Value), plus the random "mess" generator
const COLS=["Detail","Value"];
const R=s=>s.split("|"),$=id=>document.getElementById(id);
const rnd=n=>Math.random()*n|0,pick=a=>a[rnd(a.length)];
const shuf=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
const cs=s=>pick([s.toLowerCase(),s.toUpperCase(),s.toLowerCase(),s]);          // random capitals
const sp=s=>{const k=Math.random();return k<.2?" "+s:k<.4?s+" ":k<.55?s.replace(" ","  "):s}; // random extra spaces
const messy=s=>sp(cs(s));

// ---- Hero data. h/w are the clean metric values; hi/wi are the same values in feet-inches / pounds.
// Conversions: 1 in = 2.54 cm, 1 lb = 0.4536 kg, rounded to whole numbers.
const D={
"Iron Man":{real:"Tony Stark",h:185,hi:"6 ft 1 in",w:102,wi:"225 lbs",villain:"Thanos",powers:["Powered armor","Flight","Repulsor blasts"],love:"Pepper Potts",str:"Genius intellect",weak:"Depends on the arc reactor"},
"Captain America":{real:"Steve Rogers",h:188,hi:"6 ft 2 in",w:109,wi:"240 lbs",villain:"Red Skull",powers:["Super-soldier serum","Vibranium shield","Peak human agility"],love:"Peggy Carter",str:"Leadership and endurance",weak:"No powers beyond peak human"},
"Thor":{real:"Thor Odinson",h:198,hi:"6 ft 6 in",w:290,wi:"639 lbs",villain:"Hela",powers:["Lightning","Flight","God-like strength"],love:"Jane Foster",str:"Enchanted hammer",weak:"Pride and rage"},
"Black Widow":{real:"Natasha Romanoff",h:170,hi:"5 ft 7 in",w:59,wi:"130 lbs",villain:"Dreykov",powers:["Espionage","Martial arts","Marksmanship"],love:"Bruce Banner",str:"Spy and combat skills",weak:"No superpowers"},
"Spider-Man":{real:"Peter Parker",h:178,hi:"5 ft 10 in",w:76,wi:"168 lbs",villain:"Green Goblin",powers:["Wall-crawling","Spider-sense","Web-shooting"],love:"Mary Jane Watson",str:"Agility and spider-sense",weak:"Heavy sense of guilt"},
"Loki":{real:"Loki Laufeyson",h:193,hi:"6 ft 4 in",w:238,wi:"525 lbs",villain:"He Who Remains",powers:["Illusions","Shapeshifting","Sorcery"],love:"Sylvie",str:"Cunning",weak:"Arrogance"}
};
// [Detail label, key in D]
const KEYS=[["Hero","hero"],["Real name","real"],["Height","h"],["Weight","w"],["Main villain","villain"],["Powers","powers"],["Love interest","love"],["Strength","str"],["Weakness","weak"]];
const JUNK=["N/A|?","n/a|-","???|","TBD|N/A"];

const BASE=["Detail names: first letter capital, the rest lowercase (Real name, Main villain).",
 "Hero, Real name, Main villain and Love interest in Title Case (Spider-Man, Mary Jane Watson).",
 "Strength and Weakness: first letter capital, the rest lowercase.",
 "Powers: each power starts with a capital, the rest lowercase, separated by a comma and a space.",
 "No extra spaces anywhere."];
const UNITS="Height in cm and Weight in kg, written like “185 cm” and “102 kg”. Convert from feet/inches and pounds (1 in = 2.54 cm, 1 lb = 0.4536 kg) and round to a whole number.";

const LV=[
{t:"Level 1: Iron Man’s file (spaces and capitals)",hero:["Iron Man","🤖"],rules:BASE,units:"clean",sep:[", "]},
{t:"Level 2: Captain America’s file (units)",hero:["Captain America","🛡️"],rules:[...BASE,UNITS],units:"imp",sep:[", "]},
{t:"Level 3: Thor’s file (separators and a duplicate)",hero:["Thor","⚡"],rules:[...BASE,UNITS,"Powers are split with “;” (fix them to commas). Delete the duplicate row with ✕. 9 rows should remain."],units:"imp",sep:[" ; ",";"," ;"],dup:1},
{t:"Level 4: Black Widow’s file (mixed formats)",hero:["Black Widow","🖤"],rules:[...BASE,"Height and Weight are a mix: some in feet/inches or pounds, some already metric but written like “170cm”. Write all as “170 cm” and “59 kg” (1 in = 2.54 cm, 1 lb = 0.4536 kg, round).","Powers are split with “/” or “;”. Fix them to commas."],units:"mix",sep:["/"," / ",";"]},
{t:"Level 5: Spider-Man’s file (colons, duplicate, junk)",hero:["Spider-Man","🕸️"],rules:[...BASE,UNITS,"Powers are split with “/” or “;”. Remove the colons after Detail names.","Delete the duplicate and the junk row. Keep the order. 9 rows should remain."],units:"imp",sep:["/",";"," / "],colon:1,dup:1,junk:1},
{t:"Level 6: Loki’s trickery (everything)",hero:["Loki","🐍"],rules:[...BASE,UNITS+" Some values may already be metric, written like “193cm”.","Powers are split with “/” or “;”. Fix them to commas. Remove colons from Detail names.","Delete all duplicate and junk rows. Keep the order. 9 rows should remain."],units:"mix",sep:["/",";"," ; "],colon:1,dup:2,junk:2}
];

function clean(H,k){const v=H[k];return k==="h"?v+" cm":k==="w"?v+" kg":k==="powers"?v.join(", "):v}
function dirty(L,H,k){
 if(k==="h"||k==="w"){const n=H[k],i=H[k+"i"],u=k==="h"?"cm":"kg";
  const o=L.units==="imp"?[i]:L.units==="mix"?[i,n+u,n+" "+u]:[n+" "+u];return sp(pick(o))}
 if(k==="powers")return sp(H.powers.map(cs).join(pick(L.sep)));
 return messy(H[k]);
}
// New random mess every call: row order, capitals, spaces, separators, units, duplicates and junk all change.
function build(){LV.forEach(L=>{
 const H=D[L.hero[0]];H.hero=L.hero[0];
 const ks=shuf(KEYS);
 L.target=ks.map(([d,k])=>d+"|"+clean(H,k));
 const dups=new Set(shuf(ks.map((_,i)=>i)).slice(0,L.dup||0));
 const m=[];
 ks.forEach(([d,k],i)=>{const row=()=>sp(cs(d)+(L.colon?pick([":"," :"]):""))+"|"+dirty(L,H,k);
  m.push(row());if(dups.has(i))m.push(row())});
 shuf(JUNK).slice(0,L.junk||0).forEach(j=>m.splice(rnd(m.length+1),0,j));
 L.messy=m})}

// Image file names in assets/heroes/ (put your pictures there, .png/.jpg/.jpeg)
const SLUG={"Iron Man":"iron_man","Captain America":"captain_america","Thor":"thor","Black Widow":"black_widow","Spider-Man":"spider_man","Loki":"loki"};
