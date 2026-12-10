/* Concepts Cancer Cell Exploration, Part 3: normal vs. cancer cells (look, find, and a 3-day growth race). */
(function(){
const L=LAB,D=L.D,A=ART;
const main=CH.init({id:"p3",q:"What do cancer cells look like, and how fast do they grow?",words:["cell","nuc","cancer","tumor","apop"]});
const sec=(h,html)=>{const b=document.createElement("div");b.className="box";b.innerHTML=`<h2>${h}</h2>${html||""}`;main.appendChild(b);return b};
const REQ=["p3.shape","p3.nuc","p3.rows","p3.more","p3.why"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d)&&D.data.found&&D.data.found.length>=5&&(D.data.day||0)>=3;
const chk=()=>{if(done())CH.unlock()};

/* ---------- A. look ---------- */
const b1=sec("A. Look closely",`<div class="say">${L.spkB()}<p>These two samples are seen under a microscope. Compare the cells. Look at their <b>size and shape</b>, their <b>nucleus</b> (the dark purple center), and how they are <b>arranged</b>.</p></div>
<div class="two"><div class="panel"><h3>Normal tissue</h3><svg viewBox="0 0 360 280" role="img" aria-label="Normal cells">${A.tissue(false,3)}</svg></div><div class="panel"><h3>Cancer tissue</h3><svg viewBox="0 0 360 280" role="img" aria-label="Cancer cells">${A.tissue(true,8)}</svg></div></div>`);
L.choice(b1,"p3.shape","1. <b>Size and shape:</b> How do the cancer cells compare with the normal cells?",["Cancer cells are many different sizes and shapes","Cancer cells are all the same size and shape","Cancer cells are smaller and perfectly round"],0,{hint:"Normal cells look alike. Do the cancer cells look alike?",onRight:chk});
L.choice(b1,"p3.nuc","2. <b>Nucleus:</b> What do the nuclei of cancer cells look like?",["Big and dark","Small and light","They have no nucleus"],0,{row:1,hint:"Look at the purple centers of the cancer cells.",onRight:chk});
L.choice(b1,"p3.rows","3. <b>Arrangement:</b> How are the cells arranged?",["Normal cells are in neat rows; cancer cells are piled up","Normal cells are piled up; cancer cells are in neat rows","Both are piled up in the same way"],0,{hint:"Which sample looks neat and organized?",onRight:chk});
const clue=document.createElement("div");clue.className="clues";clue.innerHTML=`${L.spkB()}<b>Clues for spotting cancer cells</b><table><tr><th></th><th>Normal cells</th><th>Cancer cells</th></tr><tr><td><b>Size and shape</b></td><td>All alike</td><td>Different sizes and shapes</td></tr><tr><td><b>Nucleus</b></td><td>Small and light</td><td>Big and dark</td></tr><tr><td><b>Arrangement</b></td><td>Neat rows</td><td>Messy piles</td></tr></table>`;b1.appendChild(clue);

/* ---------- B. find them ---------- */
const F=D.data.found=D.data.found||[];
const b2=sec("B. Find the cancer cells",`<div class="say">${L.spkB()}<p>This sample has <b>5 cancer cells</b> hiding among normal cells. Use the clues. Tap each cancer cell.</p></div>
<div class="panel mxw"><svg viewBox="0 0 400 300" role="img" aria-label="Mixed sample">${A.mixSvg()}</svg></div><p class="fb" id="mfb" aria-live="polite" style="text-align:center"></p>`);
const mfb=b2.querySelector("#mfb");
const paintF=()=>{b2.querySelectorAll(".mx").forEach(g=>g.classList.toggle("fd",F.includes(+g.dataset.i)));if(F.length>=5){mfb.className="fb good";mfb.textContent="✓ You found all 5 cancer cells!"}else if(!mfb.textContent||mfb.dataset.k!=="x"){mfb.className="fb";mfb.textContent="Found: "+F.length+" of 5"}};
b2.querySelectorAll(".mx").forEach(g=>{const tap=()=>{const i=+g.dataset.i;if(g.dataset.k==="c"){if(!F.includes(i)){F.push(i);L.save()}mfb.dataset.k="";mfb.textContent="";paintF();chk()}
 else{g.classList.add("oops");setTimeout(()=>g.classList.remove("oops"),800);mfb.dataset.k="x";mfb.className="fb bad";mfb.textContent="That one is a normal cell: small light nucleus, regular shape. Found: "+F.length+" of 5"}};
 g.onclick=tap;g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();tap()}}});
paintF();

/* ---------- C. growth race ---------- */
const NOR=[4,5,4,5],CAN=[4,8,16,32];
const b3=sec("C. The 3-day growth race",`<div class="say">${L.spkB()}<p>Each dish starts with <b>4 cells</b>. Press <b>Next day ▶</b> to watch for 3 days.</p><p>Normal cells divide only to replace cells that die. Cancer cells divide again and again and do not die.</p></div>
<div class="dishes"><div><b>Normal cells</b><svg id="dn" viewBox="0 0 200 200"></svg><div class="cnt"><div>Cells<b id="cn">4</b></div></div></div><div><b>Cancer cells</b><svg id="dc" viewBox="0 0 200 200"></svg><div class="cnt"><div>Cells<b id="cc">4</b></div></div></div></div>
<p style="text-align:center;font-weight:800;font-size:18px" id="dy">Day 0</p>
<div class="ctl"><button type="button" class="pbtn big" id="nd">Next day ▶</button><button type="button" class="pbtn ghost" id="rd">↺ Start over</button></div><div id="rq"></div>`);
const drawDay=()=>{const d=D.data.day||0;b3.querySelector("#dn").innerHTML=A.dish(NOR[d],false,11);b3.querySelector("#dc").innerHTML=A.dish(CAN[d],true,12);
 b3.querySelector("#cn").textContent=NOR[d];b3.querySelector("#cc").textContent=CAN[d];b3.querySelector("#dy").textContent="Day "+d;b3.querySelector("#nd").disabled=d>=3;if(d>=3)raceQs()};
b3.querySelector("#nd").onclick=()=>{D.data.day=Math.min(3,(D.data.day||0)+1);L.save();drawDay();chk()};
b3.querySelector("#rd").onclick=()=>{if((D.data.day||0)>=3){D.data.day=0;drawDay()}else{D.data.day=0;drawDay()}};
let rqd=false;
function raceQs(){if(rqd)return;rqd=true;const h=b3.querySelector("#rq");
 /* picture of day 3 for the PDF */
 const pic=document.createElementNS(A.NS||"http://www.w3.org/2000/svg","svg");pic.setAttribute("viewBox","0 0 440 250");
 pic.innerHTML=`<rect width="440" height="250" fill="#fff"/><text x="110" y="22" text-anchor="middle" font-size="16" font-weight="800">Normal: ${NOR[3]} cells</text><text x="330" y="22" text-anchor="middle" font-size="16" font-weight="800">Cancer: ${CAN[3]} cells</text><g transform="translate(10 40)">${A.dish(NOR[3],false,11)}</g><g transform="translate(230 40)">${A.dish(CAN[3],true,12)}</g>`;
 L.svgShot("race",pic,"Day 3: normal vs. cancer cells",1.2);
 L.choice(h,"p3.more","4. After 3 days, which dish has more cells?",["The cancer cells: 32 cells","The normal cells: 5 cells","They have the same number"],0,{hint:"Look at the two numbers on Day 3.",onRight:chk});
 L.choice(h,"p3.why","5. Why did the cancer cells grow so fast?",["They keep dividing and do not stop or die","They only divide when the body needs cells","They are bigger, so they need more room"],0,{hint:"Think about the broken traffic lights in Part 2.",onRight:chk})}
drawDay();

const fin=document.createElement("div");main.appendChild(fin);
CH.nav(fin,"p3",{hint:"Answer the questions, find all 5 cancer cells, and finish the 3-day race to unlock Part 4."});
chk();
})();
