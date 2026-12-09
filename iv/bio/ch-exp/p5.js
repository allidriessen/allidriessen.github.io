/* Biology Summary: recap questions, signature and the PDF. */
(function(){
const L=LAB,D=L.D;
const main=CH.init({id:"p5",q:"What did you learn about how cells stay in balance?",words:["homeo","diff","osm","pas","act"]});
const REQ=["p5.sort","p5.table","p5.mem","p5.noatp"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d);
const box=document.createElement("div");box.className="box";box.innerHTML='<h2>Show what you learned</h2><p class="note">Answer every question. If you miss one, read the hint and try again.</p>';main.appendChild(box);
let sync=()=>{};
const upd=()=>{if(done()&&!D.done.p5)LAB.finish("p5");sync()};
L.dnd(box,"p5.sort","1. Match each example to the process. Drag each card into a box, or tap a card and then tap a box.",["Diffusion","Osmosis","Active transport","Endocytosis"],['<div class="stp">O₂ moves into the cell</div>','<div class="stp">Water moves toward more solute</div>','<div class="stp">A pump uses ATP to push Na⁺ out</div>','<div class="stp">The membrane folds around a big particle</div>'],{names:["O2 moves into the cell","Water moves toward more solute","A pump uses ATP to push Na+ out","The membrane folds around a big particle"]});
L.cloze(box,"p5.table",`<p>2. Complete the table.</p><table class="vt">${[["Diffusion","more → fewer","No"],["Osmosis (water)","more → fewer","No"],["Active transport (pump)","fewer → more","Yes"]].map(r=>`<tr><td><b>${r[0]}</b></td><td>Moves from {{${["more → fewer","fewer → more"].map(o=>(o===r[1]?"*":"")+o).join("|")}}}</td><td>Uses energy? {{${["Yes","No"].map(o=>(o===r[2]?"*":"")+o).join("|")}}}</td></tr>`).join("")}</table>`,{q:"Complete the table of transport types.",hint:"Passive = downhill, no energy. Active = uphill, uses ATP.",onRight:upd});
L.choice(box,"p5.mem","3. How does the cell membrane help the cell keep homeostasis?",["It controls what goes in and out of the cell","It lets everything into the cell"],0,{hint:"Remember the gatekeeper from Part 2.",onRight:upd});
L.choice(box,"p5.noatp","4. What would happen if a cell's pumps ran out of ATP?",["The pumps would stop, and Na⁺ and K⁺ would even out","The pumps would work even faster"],0,{hint:"Think back to Part 4, when you turned the pumps OFF.",onRight:upd});
/* sign + PDF */
if(window.BVL&&BVL.selfCheck)BVL.selfCheck(main,"bioch",["The cell membrane and homeostasis (Part 2)","Passive transport (Part 3)","Active transport: pumps, endocytosis and exocytosis (Part 4)","How the membrane helps a cell stay stable"]);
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
const nav=document.createElement("div");nav.className="navrow";nav.innerHTML='<a class="pbtn ghost" href="/iv/bio/ch-exp/p4.html" style="text-decoration:none">← Back to Part 4</a><a class="pbtn" href="/iv/bio/ch-exp.html" style="text-decoration:none">Back to lesson home</a>';main.appendChild(nav);
setInterval(()=>{if(done()&&!D.done.p5)upd();else sync()},700);
})();
