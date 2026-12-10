/* Concepts Cancer Cell Exploration, Part 2: the cell cycle as a race track. The cell is a car; checkpoints are traffic lights.
   Four runs: a normal trip, a damaged car (red light, apoptosis), green lights stuck on, a broken red light. */
(function(){
const L=LAB,D=L.D,A=ART;
const main=CH.init({id:"p2",q:"How does a cell know when to divide and when to stop?",words:["cycle","check","green","red","prot","apop","tumor"]});
const sec=(h,html)=>{const b=document.createElement("div");b.className="box";b.innerHTML=`<h2>${h}</h2>${html||""}`;main.appendChild(b);return b};
const REQ=["p2.s1","p2.s2a","p2.s2b","p2.s3","p2.s4","p2.prot","p2.sum"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d);
const chk=()=>{if(done())CH.unlock()};

sec("A. The cell cycle is like a race track",`<div class="say">${L.spkB()}<p>Picture the <b>cell cycle</b> as a race track. A <b>cell</b> is a car driving around it.</p>
<ul style="margin:4px 0 4px 18px"><li>The car drives through <b>G1</b> (grow), <b>S</b> (copy DNA), <b>G2</b> (grow more) and <b>M</b> (divide).</li>
<li>At the <b>finish line</b>, the cell divides: <b>1 car becomes 2 cars</b>.</li>
<li>Along the way there are <b>traffic lights</b>. These are the <b>checkpoints</b>.</li>
<li>A <b>green light</b> means <b>GO</b>: everything is OK, keep going. A <b>red light</b> means <b>STOP</b>: something is wrong, or the body does not need new cells.</li></ul></div>`);

/* ---------- B. the track ---------- */
const SC=[
 {t:"1. A normal trip",s:"The body needs a new cell.",st:"The body needs a new cell. Press <b>Drive ▶</b> and watch the lights."},
 {t:"2. A damaged car",s:"This cell's DNA is damaged.",st:"This cell's DNA is <b>damaged</b> (see the smoke). Press <b>Drive ▶</b>. What will light 1 do?"},
 {t:"3. Green lights stuck on",s:"The body does NOT need new cells.",st:"The body does <b>not</b> need new cells, so every light should turn red. But the green lights are <b>stuck on</b>. Press <b>Drive ▶</b>."},
 {t:"4. A broken red light",s:"A damaged cell and a broken red light.",st:"This cell's DNA is <b>damaged</b>, but light 1's <b>red bulb is broken</b>. Press <b>Drive ▶</b>."}];
const ran=D.data.p2ran=D.data.p2ran||[];
const b2=sec("B. Drive the track",`<div class="say">${L.spkB()}<p>Try all 4 trips in order. After each trip, answer its questions below the track.</p></div>
<div class="scn" id="scn">${SC.map((c,i)=>`<button type="button" data-i="${i}">${c.t}<small>${c.s}</small></button>`).join("")}</div>
<div class="panel"><svg id="tsv" viewBox="0 0 720 430" role="img" aria-label="Cell cycle race track">${A.trackSvg()}</svg></div>
<div class="status" id="st"></div>
<div class="ctl"><button type="button" class="pbtn big" id="go">Drive ▶</button></div>
<div id="qa"></div>`);
const sv=b2.querySelector("#tsv"),st=b2.querySelector("#st"),goB=b2.querySelector("#go"),qa=b2.querySelector("#qa");
const TL=A.drawSecs(sv),P=sv.querySelector("#trk");
const LP=[0,1,2].map(i=>A.lightPos(sv,TL,i));
let lights=["off","off","off"];
const drawLights=()=>{sv.querySelector("#lights").innerHTML=LP.map((p,i)=>A.light(p[0],p[1],i+1,lights[i])).join("")};
let cur=-1,cars=[],raf=0,last=0,state="idle",count=1,hold=0,after=null;
const setCnt=()=>{sv.querySelector("#cnt").textContent="Cells: "+count};
const say=h=>{st.innerHTML=L.spkB()+h};
const place=c=>{const s=((c.s%TL)+TL)%TL,p=P.getPointAtLength(s),q=P.getPointAtLength((s+2)%TL),a=Math.atan2(q.y-p.y,q.x-p.x)*57.3;
 c.e.setAttribute("transform",`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${c.sc==null?1:c.sc})`);c.e.style.opacity=c.op==null?1:c.op};
const addCar=(s,dmg)=>{const e=document.createElementNS(A.NS||"http://www.w3.org/2000/svg","g");e.innerHTML=A.car(dmg,dmg?"#6b4fb0":"#3a56a8");sv.querySelector("#cars").appendChild(e);const c={s,dmg,e,passed:{},stop:false};cars.push(c);place(c);return c};
function reset(i){cancelAnimationFrame(raf);cur=i;cars=[];count=1;state="idle";hold=0;after=null;sv.querySelector("#cars").innerHTML="";sv.querySelector("#fx").innerHTML="";
 lights=i===2?["stuck","stuck","stuck"]:i===3?["broken","off","off"]:["off","off","off"];drawLights();setCnt();
 addCar(14,i===1||i===3);say(SC[i].st);goB.disabled=false;goB.textContent="Drive ▶";
 b2.querySelectorAll("#scn button").forEach((b,k)=>{b.classList.toggle("on",k===i);b.classList.toggle("dn",ran.includes(k));b.disabled=k>0&&!ran.includes(k-1)&&!CH.teach()})}
const SPD=[300,300,430,380];
/* what light i shows when car c reaches it */
const decide=(c,i)=>{if(cur===0)return"g";if(cur===1)return"r";if(cur===2)return"stuck";if(cur===3)return i===0?"broken":"g";return"g"};
function finish(msg){state="end";cancelAnimationFrame(raf);say(msg);goB.textContent="↺ Drive it again";goB.disabled=false;if(!ran.includes(cur)){ran.push(cur);L.save()}
 b2.querySelectorAll("#scn button").forEach((b,k)=>{b.classList.toggle("dn",ran.includes(k));b.disabled=k>0&&!ran.includes(k-1)&&!CH.teach()});showQs()}
function loop(t){const dt=Math.min(.05,(t-last)/1000);last=t;
 if(state==="run"){const v=SPD[cur];
  for(const c of cars.slice()){if(c.stop)continue;const s0=c.s;c.s+=v*dt;
   A.LIGHTS.forEach((f,i)=>{const at=f*TL-34;const ps=((s0%TL)+TL)%TL,ns=((c.s%TL)+TL)%TL;if(!c.passed[i]&&ps<at&&ns>=at&&ns-ps<200){c.passed[i]=1;const d=decide(c,i);
     if(d==="r"){lights[i]="r";drawLights();c.s=s0+(at-ps);c.stop=true;state="red";hold=0}
     else{if(cur===0){lights[i]="g";drawLights();setTimeout(()=>{if(cur===0&&state!=="end"){lights[i]="off";drawLights()}},900)}
      if(cur===3&&i===0)say("Light 1 should turn <b>red</b> for this damaged cell, but the red bulb is <b>broken</b>. The cell keeps going!")}}});
   if(c.s>=TL+0.0001&&s0<TL){c.s-=TL;c.passed={};count++;setCnt();const n=addCar(c.s-46,c.dmg);
    if(cur===0){cars.forEach(x=>x.stop=true);place(n);finish("<b>Finish line!</b> The cell divided: <b>1 car became 2 cars</b>. The body only needed one new cell, so now the lights turn red and both cells rest.");lights=["r","r","r"];drawLights();return}
    if(cur===2){say(`<b>${count} cells!</b> The lights are stuck on green, so every cell keeps dividing, even though the body does not need new cells.`);if(count>=16){cars.forEach(x=>x.stop=true);finish("<b>Traffic jam!</b> The cells divided again and again and piled up. A pile of extra cells is a <b>tumor</b>.");return}}
    if(cur===3){say(`<b>${count} damaged cells!</b> The damaged cell divided, and so did its copies. Every new cell has the same damage.`);if(count>=8){cars.forEach(x=>x.stop=true);finish("The broken red light let a <b>damaged</b> cell keep dividing. Now there are many damaged cells. They can pile up and make a <b>tumor</b>.");return}}}
   place(c)}}
 else if(state==="red"){hold+=dt;const c=cars[0];
  if(hold<.05)say("<b>Red light!</b> Checkpoint 1 found <b>damaged DNA</b>. The cell must <b>STOP</b> and try to fix it… 🔧");
  if(hold>2.2&&hold<2.3)say("The damage is too big to fix. The cell <b>dies on purpose</b>: <b>apoptosis</b>. 💥");
  if(hold>2.3){const k=Math.min(1,(hold-2.3)/1.2);c.sc=1+k*.5;c.op=1-k;place(c);
   if(!c.fx){c.fx=1;const p=P.getPointAtLength(c.s);let s="";for(let j=0;j<7;j++){const a=j/7*6.28;s+=`<circle class="frag" cx="${p.x}" cy="${p.y}" r="5" fill="#9aa0b4" data-a="${a}"/>`}sv.querySelector("#fx").innerHTML=s}
   sv.querySelectorAll(".frag").forEach(f=>{const a=+f.dataset.a,p=P.getPointAtLength(c.s);f.setAttribute("cx",p.x+Math.cos(a)*40*k);f.setAttribute("cy",p.y+Math.sin(a)*40*k);f.style.opacity=1-k})
   if(k>=1){count=0;setCnt();finish("The damaged cell was removed by <b>apoptosis</b>. The red light did its job: a damaged cell did <b>not</b> divide.");return}}}
 raf=requestAnimationFrame(loop)}
goB.onclick=()=>{if(state==="end"){reset(cur)}state="run";goB.disabled=true;goB.textContent="Driving…";last=performance.now();raf=requestAnimationFrame(loop)};
b2.querySelectorAll("#scn button").forEach(b=>b.onclick=()=>{if(!b.disabled)reset(+b.dataset.i)});

/* questions for each trip appear after it has been driven once */
const QS=[
 h=>L.choice(h,"p2.s1","1. Trip 1: What happened at the finish line?",["The cell divided: 1 car became 2 cars","The car ran out of gas and stopped","The car turned around and drove back"],0,{hint:"Watch the finish line. Count the cars.",onRight:chk}),
 h=>{L.choice(h,"p2.s2a","2. Trip 2: Why did light 1 turn red?",["The cell's DNA was damaged","The cell was driving too slowly","The cell had already divided"],0,{hint:"Look at the smoke on the car.",onRight:chk});
  L.choice(h,"p2.s2b","3. Trip 2: The damage could not be fixed. What happened to the cell?",["It died on purpose (apoptosis)","It divided into 2 damaged cells","It kept driving around the track"],0,{hint:"Memory clue: a cell POPS.",onRight:chk})},
 h=>L.choice(h,"p2.s3","4. Trip 3: The green lights were stuck on. What happened?",["The cells kept dividing and piled up","The cells stopped dividing","The cells died on purpose"],0,{hint:"Count the cars at the end of Trip 3.",onRight:chk}),
 h=>L.choice(h,"p2.s4","5. Trip 4: The red light was broken. What happened to the damaged cell?",["It kept going and made more damaged cells","It stopped and was fixed","It died on purpose (apoptosis)"],0,{hint:"Did the damaged car stop at light 1?",onRight:chk})];
const shown=[];
function showQs(){ran.forEach(i=>{if(shown.includes(i))return;shown.push(i);const h=document.createElement("div");h.dataset.i=i;
 const before=[...qa.children].find(x=>+x.dataset.i>i);qa.insertBefore(h,before||null);QS[i](h)});
 if(ran.length>=4)openC()}

/* ---------- C. who controls the lights? ---------- */
let cOpen=false;const cHold=document.createElement("div");main.appendChild(cHold);
cHold.innerHTML=`<div class="info">${L.spkB()}Drive all 4 trips. Then the last section will open here.</div>`;
function openC(){if(cOpen)return;cOpen=true;cHold.innerHTML="";
 const b3=sec("C. Who controls the lights?",`<div class="say">${L.spkB()}<p>In a real cell, the traffic lights are <b>proteins</b>. Some proteins work like <b>green lights</b>: they tell the cell to GO and divide. Other proteins work like <b>red lights</b>: they tell the cell to STOP.</p>
 <p>A protein's <b>shape</b> lets it do its job. If a protein gets damaged and its shape changes, the light can break:</p>
 <ul style="margin:4px 0 4px 18px"><li>a <b>green light stuck on</b>: the cell divides even when the body does not need new cells.</li><li>a <b>broken red light</b>: a damaged cell is not stopped, so it keeps dividing.</li></ul>
 <p>Either way, cells divide <b>out of control</b>. They can pile up and make a <b>tumor</b>. That is how cancer starts.</p></div>`);cHold.appendChild(b3);
 L.choice(b3,"p2.prot","6. In a real cell, what works like the green and red lights?",["Proteins","Water","Sugar"],0,{row:1,hint:"Read the first sentence of section C.",onRight:chk});
 L.cloze(b3,"p2.sum","<p>7. A green light tells the cell to {{*GO|STOP}}. A red light tells the cell to {{*STOP|GO}}. If a green light is stuck on, or a red light is broken, cells divide {{*out of control|more slowly}} and can make a {{*tumor|membrane}}.</p>",{q:"Complete the sentences about the traffic lights.",hint:"Think about Trips 3 and 4.",onRight:chk});
 const fin=document.createElement("div");main.appendChild(fin);CH.nav(fin,"p2",{hint:"Drive all 4 trips and answer all 7 questions to unlock Part 3."});chk()}

reset(Math.min(ran.length,3));showQs();
})();
