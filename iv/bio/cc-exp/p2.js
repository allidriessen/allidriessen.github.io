/* Biology The Cell Cycle, Part 2: follow one colon cell around the wheel; order, match, interphase shading. */
(function(){
const L=LAB,D=L.D,A=ART;
const main=CH.init({id:"p2",q:"What happens in each phase of the cell cycle?",words:["cycle","g1","s","g2","m","mit","cyto","inter","dna","org"]});
const sec=(h,html)=>{const b=document.createElement("div");b.className="box";b.innerHTML=`<h2>${h}</h2>${html||""}`;main.appendChild(b);return b};
const REQ=["p2.order","p2.match","p2.long","p2.sphase","p2.mc","p2.inter","p2.same"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d);
const chk=()=>{if(done())CH.unlock()};
const COL={G1:"#4f7fd9",S:"#2f8f83",G2:"#d9962b",M:"#c0503a"};
const tag=k=>`<b class="ph" style="background:${COL[k]}">${k}</b>`;

/* ---- A. follow one cell ---- */
const STEPS=[
 {k:"G1",a:20,st:"g1a",lab:"G1: a new cell",t:`${tag("G1")}<b>Gap 1.</b> A brand-new cell is born at the bottom of the crypt. It is small. It does its normal job.`},
 {k:"G1",a:120,st:"g1b",lab:"G1: grow",t:`${tag("G1")}The cell <b>grows</b>. It makes more <b>organelles</b> (the yellow mitochondria). Cells spend <b>most of their time</b> in G1. Look: G1 is the biggest slice.`},
 {k:"S",a:205,st:"s",lab:"S: copy DNA",t:`${tag("S")}<b>Synthesis</b> means <b>to make</b>. The cell <b>copies its DNA</b>. Look at the red and blue pieces of DNA in the nucleus. Now there are <b>2 copies</b> of each.`},
 {k:"G2",a:285,st:"g2",lab:"G2: grow more",t:`${tag("G2")}<b>Gap 2.</b> More growth and more organelles. The cell needs <b>enough organelles to share</b> between two new cells.`},
 {k:"M",a:330,st:"mit",lab:"M: mitosis",t:`${tag("M")}<b>Mitosis:</b> the <b>nucleus and DNA</b> divide. The two copies of DNA are pulled to opposite sides.`},
 {k:"M",a:352,st:"cyto",lab:"M: cytokinesis",t:`${tag("M")}<b>Cytokinesis:</b> the <b>cytoplasm and membrane</b> divide. The cell pinches in the middle, just like the amoeba splitting in two.`},
 {k:"G1",a:8,st:"two",lab:"2 new cells",t:`<b>Result: 1 cell → 2 cells.</b> The two new cells have <b>identical DNA</b>. Each one starts over in G1.`}];
const b1=sec("A. Follow one cell around the cycle",`<div class="say">${L.spkB()}<p>A new cell at the bottom of Jamie's crypt has to get ready before it can divide. It goes around a circle of steps called the <b>cell cycle</b>. Press <b>Next step ▶</b> to follow it.</p></div>
<div class="steps" id="stb">${STEPS.map((s,i)=>`<button type="button" class="stp2" data-i="${i}">${s.lab}</button>`).join("")}</div>
<div class="stage"><div class="panel"><svg id="wsv" viewBox="0 0 400 400" role="img" aria-label="Cell cycle wheel"></svg></div><div class="panel" id="cpan"></div></div>
<div class="cap" id="scap"></div>
<div class="ctl"><button type="button" class="pbtn ghost" id="sb">◀ Back</button><button type="button" class="pbtn big" id="sn">Next step ▶</button></div>`);
const seen=D.data.p2seen=D.data.p2seen||[];
let cur=0;
const wsv=b1.querySelector("#wsv"),cpan=b1.querySelector("#cpan"),scap=b1.querySelector("#scap");
const go=i=>{cur=i;const s=STEPS[i];if(!seen.includes(i)){seen.push(i);L.save()}
 wsv.innerHTML=A.defs()+A.wheel({hl:s.k,tok:s.a,center:"Cell|cycle"});
 cpan.innerHTML=A.cell(s.st);scap.innerHTML=L.spkB()+s.t;
 b1.querySelectorAll(".stp2").forEach((b,j)=>{b.classList.toggle("on",j===i);b.classList.toggle("dn",seen.includes(j))});
 b1.querySelector("#sb").disabled=i===0;const n=b1.querySelector("#sn");n.textContent=i===STEPS.length-1?"Start over ↺":"Next step ▶";
 if(seen.length>=STEPS.length)openQs()};
b1.querySelectorAll(".stp2").forEach(b=>b.onclick=()=>go(+b.dataset.i));
b1.querySelector("#sn").onclick=()=>go((cur+1)%STEPS.length);b1.querySelector("#sb").onclick=()=>go(Math.max(0,cur-1));
const qhold=document.createElement("div");main.appendChild(qhold);
const lockNote=document.createElement("div");lockNote.className="info";lockNote.innerHTML=L.spkB()+"Go through <b>all 7 steps</b> above. Then the questions will appear here.";qhold.appendChild(lockNote);
let opened=false;
function openQs(){if(opened)return;opened=true;lockNote.remove();
 /* ---- B. order + match ---- */
 const b2=sec("B. Put the cycle together");qhold.appendChild(b2);
 const ph=k=>`<div class="stp"><b style="font-size:22px;color:${COL[k]}">${k}</b></div>`;
 L.dnd(b2,"p2.order","1. Put the four phases in order. Start with the phase a new cell begins in.",["1st","2nd","3rd","4th"],[ph("G1"),ph("S"),ph("G2"),ph("M")],{names:["G1","S","G2","M"]});
 L.dnd(b2,"p2.match","2. Match what happens to each phase.",["G1","S","G2","M"],['<div class="stp">The cell grows and makes organelles</div>','<div class="stp">The DNA is copied</div>','<div class="stp">More growth; enough organelles to share</div>','<div class="stp">1 cell divides into 2 cells</div>'],{names:["The cell grows and makes organelles","The DNA is copied","More growth; enough organelles to share","1 cell divides into 2 cells"]});
 L.choice(b2,"p2.long","3. Look at the wheel. Which phase does a cell spend the <b>most</b> time in?",["G1","S","M"],0,{row:1,hint:"The biggest slice of the wheel takes the most time.",onRight:chk});
 L.choice(b2,"p2.sphase","4. What happens during <b>S</b> phase?",["The DNA is copied","The cell splits in two","The cell stops growing"],0,{hint:"Synthesis means to make. What did the cell make a copy of?",onRight:chk});
 L.cloze(b2,"p2.mc","<p>5. In M phase, <b>mitosis</b> divides the {{*nucleus and DNA|cytoplasm and membrane}}. <b>Cytokinesis</b> divides the {{*cytoplasm and membrane|nucleus and DNA}}.</p>",{q:"Complete the sentences about mitosis and cytokinesis.",hint:"Mitosis came first: the DNA was pulled apart. Then the cell pinched in the middle.",onRight:chk});
 /* ---- C. interphase shading ---- */
 const b3=sec("C. Interphase",`<div class="say">${L.spkB()}<p>Three of the phases are all about getting ready to divide. Together they are called <b>interphase</b>: <b>G1, S and G2</b>.</p></div>`);qhold.appendChild(b3);
 interWheel(b3);
 L.choice(b3,"p2.same","7. After the cell divides, how does the DNA in the two new cells compare?",["The DNA is identical (the same)","The DNA is different in each cell","Only one new cell gets DNA"],0,{hint:"In S phase the DNA was copied, and each new cell got one copy.",onRight:chk});
 const wdnd=setInterval(()=>{if(done()){clearInterval(wdnd);chk()}},600);
 const fin=document.createElement("div");main.appendChild(fin);CH.nav(fin,"p2",{hint:"Answer all 7 questions to unlock Part 3."});chk()}

/* tap the slices that make up interphase, then Check */
function interWheel(host){const id="p2.inter";L.reg(id,"6. Tap the slices of the wheel that make up interphase.","G1, S and G2",false);const st=D.mc[id];
 const sel=D.data.inter=D.data.inter||[];
 const w=document.createElement("div");w.className="q";w.innerHTML=`<p>${L.spkB()}6. Tap the slices of the wheel that make up <b>interphase</b>. They turn light purple. Then press Check.</p>
 <div class="panel shd" style="max-width:380px;margin:6px auto"><svg viewBox="0 0 400 400" role="img" aria-label="Wheel to shade"></svg></div>
 <div class="czr"><button type="button" class="pbtn sm">Check</button><span class="fb" aria-live="polite"></span></div>`;host.appendChild(w);
 const sv=w.querySelector(".shd svg"),btn=w.querySelector(".czr button"),fb=w.querySelector(".czr .fb");
 const draw=()=>{const f={};sel.forEach(k=>f[k]="#d9ccf5");sv.innerHTML=A.defs()+A.wheel({ids:1,fill:f,ring:st.d?"Interphase":null,center:st.d?"Interphase|= G1 + S + G2":"Tap to|shade",cs:17});
  sv.querySelectorAll(".wsl").forEach(p=>p.onclick=()=>{if(st.d)return;const k=p.dataset.ph,i=sel.indexOf(k);if(i<0)sel.push(k);else sel.splice(i,1);fb.textContent="";L.save();draw()})};
 draw();
 const lock=()=>{btn.hidden=true;fb.className="fb good";fb.textContent="✓ Correct"+(st.w?" (after "+(st.w+1)+" tries)":" on the first try")};
 if(st.d)lock();
 btn.onclick=()=>{const ok=["G1","S","G2"].every(k=>sel.includes(k))&&!sel.includes("M");
  if(ok){st.d=1;st.pick="ok";draw();lock();L.save();L.svgShot("wheel",sv,"Interphase = G1, S and G2").then(chk)}
  else{st.w++;L.save();fb.className="fb bad";fb.innerHTML="Not quite. <b>Hint:</b> interphase is every phase except the one where the cell divides. Try again."}}}
go(seen.length?Math.min(seen[seen.length-1],STEPS.length-1):0);
if(seen.length>=STEPS.length)openQs();
})();
