/* Biology The Cell Cycle, Part 6: review questions (from the 3.3 notes review slide), self-check, signature and the PDF. */
(function(){
const L=LAB,D=L.D;
const main=CH.init({id:"p6",q:"What did you learn about how cells grow, divide and die?",words:["cycle","inter","apop","g0","check"]});
const REQ=["p6.order","p6.most","p6.often","p6.apop","p6.homeo"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d);
const box=document.createElement("div");box.className="box";box.innerHTML='<h2>Show what you learned</h2><p class="note">Answer every question. If you miss one, read the hint and try again.</p>';main.appendChild(box);
let sync=()=>{};
const upd=()=>{if(done()&&!D.done.p6)LAB.finish("p6");sync()};
L.choice(box,"p6.order","1. What are the four phases of the cell cycle, in order?",["G1 → S → G2 → M","S → G1 → M → G2","M → G2 → S → G1"],0,{hint:"A new cell starts in Gap 1. It copies its DNA before it divides.",onRight:upd});
L.choice(box,"p6.most","2. Cells spend the most time in which phase?",["G1","S","M"],0,{row:1,hint:"It was the biggest slice of the wheel.",onRight:upd});
L.choice(box,"p6.often","3. Which cells are replaced very often?",["Skin cells and gut lining cells","Neurons in the brain","Liver cells only"],0,{hint:"Which cells get the most wear and tear?",onRight:upd});
L.choice(box,"p6.apop","4. What is apoptosis?",["Planned cell death","Copying the cell's DNA","Dividing the cytoplasm"],0,{hint:"Memory clue: a cell POPS.",onRight:upd});
L.choice(box,"p6.homeo","5. How does the cell cycle help the colon lining keep homeostasis?",["New cells replace the old cells that die","Old cells never die or get replaced","The colon stops making new cells"],0,{hint:"Think about the crypt in Part 1. What stayed about the same?",onRight:upd});
/* sign + PDF */
if(window.BVL&&BVL.selfCheck)BVL.selfCheck(main,"biocc",["Why cells divide, and apoptosis (Part 1)","The phases of the cell cycle (Part 2)","Checkpoints (Part 3)","G0 and how long different cells live (Part 4)","What went wrong in Jamie's polyp (Part 5)"]);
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
const nav=document.createElement("div");nav.className="navrow";nav.innerHTML='<a class="pbtn ghost" href="/iv/bio/cc-exp/p5.html" style="text-decoration:none">← Back to Part 5</a><a class="pbtn" href="/iv/bio/cc-exp.html" style="text-decoration:none">Back to lesson home</a>';main.appendChild(nav);
setInterval(()=>{if(done()&&!D.done.p6)upd();else sync()},700);
})();
