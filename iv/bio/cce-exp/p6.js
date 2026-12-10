/* Concepts Cancer Cell Exploration, Part 6: big ideas, review questions, self-check, signature, PDF and Grade Report. */
(function(){
const L=LAB,D=L.D;
const main=CH.init({id:"p6",q:"What are the big ideas about cancer cells?",words:["check","green","red","cancer","tumor","benign","malig","meta"]});
const REQ=["p6.lights","p6.broken","p6.look","p6.malig","p6.meta"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d);
const big=document.createElement("div");big.className="box";big.innerHTML=`<h2>The big ideas</h2><div class="say">${L.spkB()}<ol style="margin:4px 0 4px 20px;line-height:1.6">
<li><b>Healthy cells follow rules.</b> They divide only when the body needs them, stop when there are enough, and die (apoptosis) when they are damaged.</li>
<li><b>Checkpoints are like traffic lights.</b> Green lights say GO. Red lights say STOP. Proteins control the lights.</li>
<li><b>Broken lights cause cancer.</b> A green light stuck on, or a broken red light, lets cells divide out of control.</li>
<li><b>Cancer cells look different.</b> Different sizes and shapes, big dark nuclei, messy piles, and they grow fast.</li>
<li><b>Tumors can spread.</b> Benign tumors stay put. Malignant tumors break through the floor and can spread (metastasis).</li></ol></div>`;main.appendChild(big);
const box=document.createElement("div");box.className="box";box.innerHTML='<h2>Show what you learned</h2><p class="note">Answer every question. If you miss one, read the hint and try again.</p>';main.appendChild(box);
let sync=()=>{};
const upd=()=>{if(done()&&!D.done.p6)LAB.finish("p6");sync()};
L.choice(box,"p6.lights","1. In the race track model, what does a red light tell the cell?",["STOP: do not divide now","GO: keep dividing","Speed up to divide faster"],0,{hint:"Red means…",onRight:upd});
L.choice(box,"p6.broken","2. What happens when a cell's green light is stuck on?",["The cell keeps dividing, even when the body does not need new cells","The cell stops dividing forever","The cell dies on purpose"],0,{hint:"Think about Trip 3 in Part 2.",onRight:upd});
L.choice(box,"p6.look","3. Which set of clues describes cancer cells?",["Different shapes, big dark nuclei, messy piles","Same shapes, small light nuclei, neat rows","No nucleus and no cell membrane"],0,{hint:"Use the clue table from Parts 3 and 5.",onRight:upd});
L.choice(box,"p6.malig","4. What makes a tumor malignant?",["It breaks through the floor and can spread","It stays in one place on top of the floor","It is very small"],0,{hint:"Think about Step 3 in Part 4.",onRight:upd});
L.choice(box,"p6.meta","5. Cancer cells ride the blood to the liver and start a new tumor. What is this called?",["Metastasis","Apoptosis","Homeostasis"],0,{row:1,hint:"Think about Step 4 in Part 4.",onRight:upd});
const pr=document.createElement("div");pr.className="box";main.appendChild(pr);pr.innerHTML=`<h2>Make a prediction (not graded)</h2>`;
L.write(pr,"p6.pred",L.spkB()+"6. Proteins control the traffic lights. What do you think could damage a protein and break a light? Finish the sentence: <i>I think a light could break because…</i>",3);
if(window.BVL&&BVL.selfCheck)BVL.selfCheck(main,"bioce",["Rules healthy cells follow (Part 1)","The race track: green and red lights (Part 2)","How cancer cells look and grow (Part 3)","Benign, malignant and metastasis (Part 4)","Diagnosing samples (Part 5)"]);
const fin=document.createElement("section");fin.className="box";main.appendChild(fin);
const b=window.BVL;
if(!b||!b.user()){fin.innerHTML='<h2>Download your worksheet as a PDF</h2><p>Sign in on the <a href="/rhs/?d=bio">home page</a> to make your PDF. (Your work is not saved until you sign in.)</p>'}
else{const p=b.profile(),need=[];if(!p.teacher||!p.period)need.push("Choose your teacher and period in Profile settings on the home page.");
 fin.innerHTML=`<h2>Download your worksheet as a PDF</h2><div class="say">${L.spkB()}<p>Your PDF has your name, your answers, your pictures, the word bank and your score. You can upload it to Schoology.</p><p><b>Honor statement:</b> I did this work myself.</p></div><p class="note">Sign your name with your finger or Apple Pencil:</p><div id="sigw"></div><p class="fb bad" id="exm" aria-live="polite"></p><button class="wsblue pbtn" id="exb" disabled>⬇ Download my PDF</button>`;
 const m=fin.querySelector("#exm"),btn=fin.querySelector("#exb");
 const sig=b.sigPad(fin.querySelector("#sigw"),D.sig,()=>{D.sig=sig.data();L.save();sync()});
 sync=()=>{const ok=!sig.empty()&&!need.length&&done();btn.disabled=!ok;m.className="fb bad";m.textContent=need[0]||(!done()?"Answer every question above to turn on the download button.":sig.empty()?"Sign your name above to turn on the download button.":"")};sync();
 b.addReportBtn(btn,"Download my Grade Report",()=>CH.gradeReport(),m);
 btn.onclick=()=>{btn.disabled=true;D.sig=sig.data();L.saveNow();CH.pdf(m,{});setTimeout(()=>{btn.disabled=false},500)}}
if(window.BVL&&BVL.mountSavePanel){const sv=document.createElement("div");main.appendChild(sv);BVL.mountSavePanel(sv)}
const nav=document.createElement("div");nav.className="navrow";nav.innerHTML='<a class="pbtn ghost" href="/iv/bio/cce-exp/p5.html" style="text-decoration:none">← Back to Part 5</a><a class="pbtn" href="/iv/bio/cce-exp.html" style="text-decoration:none">Back to lesson home</a>';main.appendChild(nav);
setInterval(()=>{if(done()&&!D.done.p6)upd();else sync()},700);
})();
