/* Biology The Cell Cycle, Part 3: checkpoints as gatekeepers. Five GO/STOP calls, then apoptosis. */
(function(){
const L=LAB,D=L.D,A=ART;
const main=CH.init({id:"p3",q:"How does a cell know it is ready to divide?",words:["check","dna","org","apop","g1","s","g2"]});
const sec=(h,html)=>{const b=document.createElement("div");b.className="box";b.innerHTML=`<h2>${h}</h2>${html||""}`;main.appendChild(b);return b};
const REQ=["p3.c1","p3.c2","p3.c3","p3.c4","p3.c5","p3.fix","p3.sum"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d);
const chk=()=>{if(done())CH.unlock()};

sec("A. Gatekeepers in the cell cycle",`<div class="say">${L.spkB()}<p>Remember how the cell membrane works like a <b>gatekeeper</b>? The cell cycle has gatekeepers too. They are called <b>checkpoints</b>.</p><p>At each checkpoint, the cell is <b>checked</b>. If everything is OK, the cell can <b>GO</b> to the next phase. If something is wrong, the cell must <b>STOP</b> and try to fix it.</p></div>
<div class="panel" style="max-width:360px;margin:8px auto"><svg viewBox="-30 -30 460 460" role="img" aria-label="Cell cycle wheel with three checkpoints">${A.defs()+A.wheel({center:"3|checkpoints",gates:[{a:A.GATE.G1,t:"1"},{a:A.GATE.S,t:"2"},{a:A.GATE.G2,t:"3"}]})}</svg></div>
<table class="ckt"><tr><th>Checkpoint</th><th>What is checked?</th></tr>
<tr><td><b>1. End of G1</b></td><td>Is the DNA OK (not damaged)? Are there enough resources, like food?</td></tr>
<tr><td><b>2. End of S</b></td><td>Was the DNA copied correctly, with no mistakes?</td></tr>
<tr><td><b>3. End of G2</b></td><td>Are there enough organelles to share between two cells?</td></tr></table>`);

/* ---- B. be the gatekeeper ---- */
const b2=sec("B. Be the gatekeeper",`<div class="say">${L.spkB()}<p>Five of Jamie's colon cells arrive at a checkpoint. Read each cell's report card. Should the cell <b>GO</b> or <b>STOP</b>?</p></div>`);
const Y='<span class="y">✓ yes</span>',N='<span class="n">✗ no</span>';
const SC=[
 {g:"G1",n:1,rows:[["DNA is OK (not damaged)",1],["Enough food and resources",1]],ok:0,why:"Everything checked out, so the cell can GO on to S phase."},
 {g:"G1",n:1,rows:[["DNA is OK (not damaged)",0],["Enough food and resources",1]],ok:1,why:"The DNA is damaged. The cell must STOP and try to fix it."},
 {g:"S",n:2,rows:[["DNA was copied correctly",0]],ok:1,why:"The DNA copy has a mistake. The cell must STOP and try to fix it."},
 {g:"G2",n:3,rows:[["Enough organelles to share",0]],ok:1,why:"There are only enough organelles for one cell. STOP and grow more first."},
 {g:"G2",n:3,rows:[["Enough organelles to share",1]],ok:0,why:"The cell is ready. GO on to M phase and divide!"}];
SC.forEach((c,i)=>{const card=document.createElement("div");card.className="gatecard";
 card.innerHTML=`<svg viewBox="-30 -30 460 460" aria-hidden="true">${A.defs()+A.wheel({hl:c.g,center:"Checkpoint|"+c.n,cs:22,dir:false,gates:[{a:A.GATE[c.g],col:"#f5b700"}],tok:A.GATE[c.g]-8})}</svg>
 <div><b>Cell ${i+1}: at checkpoint ${c.n} (end of ${c.g})</b><ul class="cl">${c.rows.map(r=>`<li>${r[0]}: ${r[1]?Y:N}</li>`).join("")}</ul></div>`;
 b2.appendChild(card);
 L.choice(b2,"p3.c"+(i+1),`${i+1}. Cell ${i+1}: should it GO or STOP?`,["GO ✅","STOP 🛑"],c.ok,{row:1,fixed:1,explain:c.why,hint:"Look for a ✗ on the report card. Any ✗ means something is wrong.",onRight:chk})});

/* ---- C. can't be fixed ---- */
const b3=sec("C. What if it can't be fixed?",`<div class="say">${L.spkB()}<p>Cell 2 stopped because its DNA was damaged. The cell tried to fix it, but the damage was too big.</p></div>
<div class="ctl"><button type="button" class="pbtn big" id="pop">Show what happens next ▶</button></div>
<div class="panel" style="max-width:300px;margin:6px auto"><svg id="psv" viewBox="0 0 200 200" role="img" aria-label="Damaged cell"></svg></div>`);
const psv=b3.querySelector("#psv");
const cellG=(r,op)=>`<g opacity="${op}"><circle cx="100" cy="100" r="${r}" fill="#fde6d8" stroke="#c0603a" stroke-width="4"/><circle cx="100" cy="100" r="${r*.4}" fill="#ece4ff" stroke="#6d4fb0" stroke-width="3"/><path d="M92,92 l16,16 M108,92 l-16,16" stroke="#c0392b" stroke-width="4"/></g>`;
psv.innerHTML=cellG(60,1);
const showQ=()=>{if(b3.querySelector(".q"))return;
 L.choice(b3,"p3.fix","6. The DNA damage can't be fixed. What happens to the cell?",["It dies by apoptosis (it pops)","It divides anyway and makes 2 cells","It goes back to the start of G1"],0,{hint:"Watch the picture. Memory clue: a cell POPS.",onRight:chk});
 L.cloze(b3,"p3.sum","<p>7. Checkpoints make sure only {{*healthy|damaged}} cells divide. A cell with damage that can't be fixed {{*dies by apoptosis|keeps on dividing}}.</p>",{q:"Complete the sentences about checkpoints.",hint:"A gatekeeper only lets the right things through.",onRight:chk});
 b3.insertAdjacentHTML("beforeend",`<div class="info">${L.spkB()}<b>Think about Jamie:</b> what if the checkpoints in some of her colon cells stopped saying STOP? You will look at her cells in Part 5.</div>`)};
b3.querySelector("#pop").onclick=()=>{const t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/1400);
 let s=cellG(60*(1-.45*k),1-k*.6);for(let i=0;i<7;i++){const a=i/7*6.28,r=30+50*k;s+=`<circle cx="${100+r*Math.cos(a)}" cy="${100+r*Math.sin(a)}" r="${7*(1-k*.5)}" fill="#c7b5bf" stroke="#8d7c86" opacity="${k}"/>`}
 psv.innerHTML=s+(k>=1?`<text x="100" y="192" text-anchor="middle" font-size="18" font-weight="800" fill="#1c2140">POP! Apoptosis</text>`:"");if(k<1)requestAnimationFrame(f);else{D.data.popped=1;L.save();showQ()}};requestAnimationFrame(f)};
if(D.data.popped)showQ();

const fin=document.createElement("div");main.appendChild(fin);
CH.nav(fin,"p3",{hint:"Answer all 7 questions to unlock Part 4."});
chk();
})();
