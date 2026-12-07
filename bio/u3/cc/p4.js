/* Biology The Cell Cycle, Part 4: different cells, different life spans; G0 (reversible / irreversible). */
(function(){
const L=LAB,D=L.D,A=ART;
const main=CH.init({id:"p4",q:"Do all cells divide and die at the same rate?",words:["g0","cycle","apop"]});
const sec=(h,html)=>{const b=document.createElement("div");b.className="box";b.innerHTML=`<h2>${h}</h2>${html||""}`;main.appendChild(b);return b};
const REQ=["p4.order","p4.neuron","p4.colon","p4.skin","p4.kids"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d);
const chk=()=>{if(done())CH.unlock()};
const CELLS=[
 {k:"colon",n:"Colon lining cell",d:"Takes in water. Rubbed by food and waste every day.",life:"4–5 days"},
 {k:"skin",n:"Skin cell",d:"Covers and protects your body. Rubs off all the time.",life:"2 weeks"},
 {k:"rbc",n:"Red blood cell",d:"Carries oxygen in your blood.",life:"4 months"},
 {k:"liver",n:"Liver cell",d:"Cleans your blood. Only replaced when hurt or worn out.",life:"300–500 days"},
 {k:"neuron",n:"Neuron (brain cell)",d:"Sends messages. Stays in G0 and almost never divides.",life:"Your whole life"}];

sec("A. Meet five cells",`<div class="say">${L.spkB()}<p>Different kinds of cells live for different amounts of time. Cells that get a lot of <b>wear and tear</b> die and are replaced quickly.</p></div>
<div class="gal">${CELLS.map(c=>`<div class="gc">${A.galSvg(c.k)}<b>${c.n}</b><span>${c.d}</span><span class="life">Lives: ${c.life}</span></div>`).join("")}</div>`);

const b2=sec("B. Shortest to longest");
const card=c=>`<div class="stp gcs">${A.galSvg(c.k)}<b>${c.n}</b><br>${c.life}</div>`;
L.dnd(b2,"p4.order","1. Put these four cells in order, from the <b>shortest</b> life to the <b>longest</b> life.",["1 (shortest)","2","3","4 (longest)"],CELLS.slice(0,4).map(card),{names:CELLS.slice(0,4).map(c=>c.n+" ("+c.life+")")});
L.choice(b2,"p4.colon","2. Why are colon lining cells replaced every 4–5 days?",["Food and waste wear them out fast","They are never used for anything","They are protected inside a bone"],0,{hint:"Read the colon cell's card. What rubs against it every day?",onRight:chk});

const b3=sec("C. G0: the resting phase",`<div class="say">${L.spkB()}<p>Some cells leave the cell cycle and go into <b>G0</b> (G zero). In G0, a cell does its job, but it is <b>not</b> getting ready to divide.</p><p>For some cells, G0 is <b>reversible</b>: they can come back into the cycle and divide, like skin cells healing a cut. For other cells, G0 is <b>irreversible</b>: they never leave, like <b>neurons</b> in your brain.</p></div>
<div class="panel" style="max-width:360px;margin:8px auto"><svg viewBox="-20 -30 460 460" role="img" aria-label="Cell cycle wheel with G0">${A.defs()+A.wheel({g0:1,center:"Cell|cycle"})}</svg></div>`);
L.choice(b3,"p4.neuron","3. Which cell stays in G0 and almost never divides again?",["Neuron (brain cell)","Skin cell","Colon lining cell"],0,{hint:"Look for the cell that lives your whole life.",onRight:chk});
L.choice(b3,"p4.skin","4. A skin cell leaves G0 and divides again to heal a cut. Its G0 is…",["reversible (it can come back)","irreversible (it never comes back)"],0,{hint:"Did the skin cell come back into the cycle?",onRight:chk});
L.choice(b3,"p4.kids","5. Cells divide faster in children than in adults. Why?",["Children are still growing","Children's cells never die","Adults have no cells that divide"],0,{hint:"Think back to Part 1: the three reasons cells divide.",onRight:chk});
const wdnd=setInterval(()=>{if(done()){clearInterval(wdnd);chk()}},600);

const fin=document.createElement("div");main.appendChild(fin);
CH.nav(fin,"p4",{hint:"Answer all 5 questions to unlock Part 5."});
chk();
})();
