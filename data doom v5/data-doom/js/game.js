// Game screen, hero images, keyboard navigation, checking
const EXT=[".png",".jpg",".jpeg"];
// tries .png, then .jpg, then .jpeg, then the placeholder
function imgFallback(img){const n=+img.dataset.n||0;
 if(n<EXT.length){img.dataset.n=n+1;img.src=img.dataset.base+EXT[n]}
 else{img.onerror=null;img.src=img.dataset.fb}}
const pic=(base,fb,alt)=>`<img src="${base}.png" data-base="${base}" data-n="1" data-fb="${fb}" alt="${alt}" onerror="imgFallback(this)">`;
const ph=h=>pic("assets/heroes/"+SLUG[h[0]],"assets/heroes/_placeholder.png",h[0]);
let cur=0,freed=0,rows=[],player="";
function drawHeroes(){$("heroes").innerHTML=LV.map((l,i)=>i<freed?
 `<div class="slot on"><b>${ph(l.hero)}</b>${l.hero[0]}<small>✨ Alive</small></div>`:
 `<div class="slot dead${i===cur?" cur":""}"><b class="glass">${ph(l.hero)}</b>${l.hero[0]}<small>⚰️ Fallen</small></div>`).join("")}
function fallen(alive){const h=LV[cur].hero;$("fallen").className="fallen"+(alive?" alive":"");
 $("fallen").innerHTML=`<b${alive?"":' class="glass"'}>${ph(h)}</b><div><strong>${h[0]}</strong><br>${alive?"💓 Heartbeat restored. They open their eyes.":"💔 Flatline. Clean this table to bring them back."}</div>`}
function render(){
 freed=cur;$("ltitle").textContent=LV[cur].t;
 $("rules").innerHTML="<strong>Target format</strong><ul>"+LV[cur].rules.map(r=>`<li>${r}</li>`).join("")+"</ul><p class=\"tip\">Tip: use the arrow keys or Enter to move between cells.</p>";
 $("head").innerHTML=COLS.map(c=>`<th>${c}</th>`).join("")+"<th></th>";
 rows=LV[cur].messy.map(R);draw();$("msg").textContent="";$("msg").className="msg";
 $("rescue").classList.add("hide");$("check").disabled=false;fallen(false);drawHeroes();drawSides()}
function draw(bad){
 $("body").innerHTML=rows.map((r,i)=>"<tr>"+r.map((v,j)=>
 `<td><input value="${v.replace(/"/g,"&quot;")}" data-r="${i}" data-c="${j}" aria-label="${COLS[j]}, row ${i+1}" class="${bad&&bad[i]&&bad[i][j]?"bad":""}"></td>`).join("")+
 `<td class="x"><button class="del" data-d="${i}" aria-label="Delete row ${i+1}">✕</button></td></tr>`).join("")}
$("body").addEventListener("input",e=>{const t=e.target;if(t.dataset.r!==undefined)rows[t.dataset.r][t.dataset.c]=t.value});
$("body").addEventListener("click",e=>{const d=e.target.dataset.d;if(d!==undefined){rows.splice(+d,1);draw()}});
$("body").addEventListener("keydown",e=>{const t=e.target;if(t.dataset.r===undefined)return;
 let r=+t.dataset.r,c=+t.dataset.c,k=e.key,h=0;
 if(k==="ArrowUp")r--;else if(k==="ArrowDown"||k==="Enter")r++;
 else if(k==="ArrowLeft"&&t.selectionStart===0&&t.selectionEnd===0){c--;h=-1}
 else if(k==="ArrowRight"&&t.selectionStart===t.value.length&&t.selectionEnd===t.value.length){c++;h=1}
 else return;
 const n=document.querySelector(`input[data-r="${r}"][data-c="${c}"]`);if(!n)return;
 e.preventDefault();n.focus();
 if(h<0)n.setSelectionRange(n.value.length,n.value.length);else if(h>0)n.setSelectionRange(0,0);else n.select()});
// ---- left = the trapped hero (behind glass), right = Doom; both change every level ----
function drawSides(){const h=LV[cur].hero,s=SLUG[h[0]];
 const fig=(cls,base,fb,alt,cap)=>`<figure class="shot ${cls}">${pic(base,fb,alt)}<figcaption>${cap}</figcaption></figure>`;
 $("left").innerHTML=fig("glass tall",`assets/trapped/${s}`,"assets/trapped/_placeholder.png",`${h[0]} trapped`,`${h[0]}: trapped`);
 $("right").innerHTML=fig("doom tall",`assets/doom/level${cur+1}`,"assets/doom/_placeholder.png",`Doom, level ${cur+1}`,"Doom")}

// ---- glass breaking: shards fly off an element ----
function shatter(el){if(!el)return;const n=5,L=document.createElement("div");L.className="shards";el.appendChild(L);
 const calm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let t=0;t<2;t++){
  const s=document.createElement("i"),z=100/n;
  s.style.cssText=`left:${j*z}%;top:${i*z}%;width:${z}%;height:${z}%;clip-path:polygon(${t?"100% 0,100% 100%,0 100%":"0 0,100% 0,0 100%"})`;
  L.appendChild(s);
  const dx=(j-2)*(15+rnd(30))+rnd(20)-10,dy=(i-2)*(10+rnd(20))+60+rnd(120),rot=rnd(360)-180;
  if(s.animate)s.animate(calm?[{opacity:1},{opacity:0}]:[{transform:"none",opacity:1},{transform:`translate(${dx}px,${dy}px) rotate(${rot}deg)`,opacity:0}],
   {duration:calm?500:900+rnd(600),delay:calm?0:rnd(120),easing:"cubic-bezier(.3,0,.8,.6)",fill:"forwards"})}
 setTimeout(()=>L.remove(),1800)}

// ---- glass sound: your own assets/sounds/glass-break.mp3 if present, otherwise a synthesized crash ----
let soundOn=true,ac,sfxOK=false;
// background music: your own assets/sounds/background.mp3 (loops; starts when the player clicks Start game)
const BGM=new Audio("assets/sounds/background.mp3");BGM.loop=true;BGM.volume=.35;let started=false;
const SFX=new Audio("assets/sounds/glass-break.mp3");SFX.addEventListener("canplaythrough",()=>sfxOK=true);
function synthGlass(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const t=ac.currentTime;
 const len=ac.sampleRate,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3);
 const nz=ac.createBufferSource(),hp=ac.createBiquadFilter(),g=ac.createGain();
 nz.buffer=buf;hp.type="highpass";hp.frequency.value=2500;g.gain.setValueAtTime(.9,t);g.gain.exponentialRampToValueAtTime(.001,t+1);
 nz.connect(hp);hp.connect(g);g.connect(ac.destination);nz.start(t);
 for(let i=0;i<16;i++){const o=ac.createOscillator(),og=ac.createGain(),st=t+.04+Math.random()*.8;
  o.frequency.value=2500+Math.random()*4500;og.gain.setValueAtTime(0,st);og.gain.linearRampToValueAtTime(.12,st+.005);
  og.gain.exponentialRampToValueAtTime(.001,st+.2);o.connect(og);og.connect(ac.destination);o.start(st);o.stop(st+.22)}
 }catch(e){}}
function glassSound(){if(!soundOn)return;
 if(sfxOK){SFX.currentTime=0;SFX.play().catch(synthGlass)}else synthGlass()}
$("snd").onclick=()=>{soundOn=!soundOn;if(soundOn&&started)BGM.play().catch(()=>{});else BGM.pause();$("snd").textContent="Sound: "+(soundOn?"on":"off");$("snd").setAttribute("aria-pressed",soundOn)};

// the hero escapes: glass shatters on the trapped photos, the banner photo and the top square; Doom reels
function breakGlass(){glassSound();
 document.querySelectorAll("#left .shot").forEach(f=>{f.classList.remove("glass");shatter(f)});
 shatter($("fallen").querySelector("b"));
 const sl=document.querySelectorAll("#heroes .slot")[cur];if(sl)shatter(sl.querySelector("b"));
 document.querySelectorAll("#right .shot").forEach(f=>{f.classList.add("hit");setTimeout(()=>f.classList.remove("hit"),700)})}

$("reset").onclick=render;
$("check").onclick=()=>{
 const tg=LV[cur].target.map(R),m=$("msg");
 if(rows.length!==tg.length){m.className="msg bad";m.textContent=`You have ${rows.length} rows but the final table needs ${tg.length}.`;return}
 let wrong=0;const bad=rows.map((r,i)=>r.map((v,j)=>{const w=v.trim()!==tg[i][j];if(w)wrong++;return w}));
 if(wrong){draw(bad);m.className="msg bad";m.textContent=`${wrong} cell${wrong>1?"s":""} still wrong (marked in red).`;return}
 draw();$("check").disabled=true;m.className="msg good";m.textContent="Table is clean!";
 const h=LV[cur].hero,last=cur===LV.length-1;
 $("rtitle").textContent=`${h[0]} is back from the dead!`;
 $("rtext").textContent=last?"All six heroes are alive again. Time to face Doom.":"Doom is losing his grip. Ready for a messier table?";
 $("next").textContent=last?"Face Doom":"Next level";
 $("rescue").classList.remove("hide");fallen(true);freed=cur+1;drawHeroes();breakGlass()};
$("next").onclick=()=>{
 if(cur<LV.length-1){cur++;render();window.scrollTo(0,0);return}
 $("game").classList.add("hide");$("left").classList.add("hide");$("right").classList.add("hide");$("final").classList.remove("hide");freed=LV.length;drawHeroes();
 const mk=$("mask");mk.style.opacity=1;setTimeout(()=>mk.style.opacity=0,400);
 $("wname").textContent=player;
 $("wintext").textContent="Doom’s mask falls away. You cleaned every table and revived all six heroes. Well done, "+player+"! You are the winner!"};
$("again").onclick=()=>{cur=0;freed=0;$("final").classList.add("hide");$("game").classList.add("hide");$("heroes").classList.add("hide");$("left").classList.add("hide");$("right").classList.add("hide");$("pname").value="";$("login").classList.remove("hide");$("pname").focus();build();render()};
function begin(){
 const n=$("pname").value.trim().replace(/\s+/g," ");
 if(!n){$("lmsg").textContent="Please enter your name to start.";return}
 started=true;if(soundOn)BGM.play().catch(()=>{});
 player=n;$("lmsg").textContent="";$("login").classList.add("hide");$("game").classList.remove("hide");$("heroes").classList.remove("hide");$("left").classList.remove("hide");$("right").classList.remove("hide");render()}
$("start").onclick=begin;
$("pname").addEventListener("keydown",e=>{if(e.key==="Enter")begin()});
build();render();