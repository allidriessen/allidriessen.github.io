/* Part 1: Meet the cell. Observe an amoeba in pond water; labels; living or not; unicellular. */
(function(){
const L=LAB,D=L.D,B=CH.BTN;
const REQ=["p1.notice","p1.alive","p1.mem","p1.nuc","p1.uni","p1.gate"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d);
let reveal=()=>{};const chk=()=>{if(done()){if(!D.done.p1)CH.finishPart("p1");reveal()}};
const SC={meet:CH.scene({title:"A drop of pond water under the microscope",note:"This is a live view. Press Pause to freeze it. Press Show labels to name the parts.",pond:{food:0,energy:80,drain:.25},btns:[B.labels]})};
const api=CH.bench({id:"p1",q:"What does a living cell do all day?",scenes:SC,tabs:[
 {label:"1",sub:"Meet the cell",title:"Observe a living cell",scene:"meet",words:["obs","amoeba","uni","mem","nuc","cyto"],build:(h,a)=>{
  a.fold(h,"Read first",`<p>A scientist put a drop of <b>pond water</b> under a microscope. Look what she found!</p><p>This living thing is an <b>amoeba</b> (uh-MEE-buh). The whole amoeba is just <b>one cell</b>.</p><p>Your job is to be a scientist. Scientists make <b>observations</b>. An observation is something you notice by watching closely.</p>`,true);
  const b=document.createElement("div");h.appendChild(b);
  b.appendChild(L.addSpk(Object.assign(document.createElement("div"),{className:"info",innerHTML:"<b>Do this:</b> Watch the amoeba for 30 seconds. Just watch. Then answer below."})));
  CH.notice(b,"p1.notice","What do you notice? Tap everything you see. Then press Save. (Pick at least 2.)",["It changes shape","It moves on its own","It has a round dark part inside","It has little dots inside","It has a thin edge around it","It squirts out tiny blue drops"],2,{onSave:chk});
  b.appendChild(L.addSpk(Object.assign(document.createElement("div"),{className:"info",innerHTML:"<b>Do this:</b> Press <b>🏷 Show labels</b> under the picture."})));
  L.choice(b,"p1.alive","1. Is the amoeba alive? How can you tell?",["Yes. It moves and changes shape on its own","No. It stays still like a drop of water","No. It is too small to be a living thing"],0,{hint:"Living things can move and change on their own.",onRight:chk});
  L.choice(b,"p1.mem","2. What is the thin edge around the outside of the cell called?",["Cell membrane","Nucleus","Cytoplasm"],0,{hint:"Read the labels on the picture.",onRight:()=>{a.shotAuto("meet","An amoeba: a living thing made of one cell");chk()}});
  L.choice(b,"p1.nuc","3. What is the round dark part inside the cell called?",["Nucleus","Cytoplasm","Cell membrane"],0,{hint:"Read the labels on the picture. It is the control center.",onRight:chk});
  L.cloze(b,"p1.uni","<p>4. The amoeba is made of {{*one|two|many}} cell. So it is {{*unicellular|multicellular|nonliving}}.</p>",{q:"Is the amoeba unicellular or multicellular?",hint:"Uni means one.",onRight:chk});
  L.choice(b,"p1.gate","5. The cell membrane is like a gate around the cell. What is its job?",["It controls what goes in and out of the cell","It stores the cell's DNA and gives orders","It makes food that the cell uses for energy"],0,{hint:"Open the Word bank and read about the cell membrane.",onRight:chk});
  a.shotBtn(b,"meet","An amoeba: a living thing made of one cell");
  const e=document.createElement("div");e.className="box";e.hidden=true;b.appendChild(e);
  CH.nav(b,"p1",{hint:"Answer every question to unlock Part 2."});
  reveal=()=>{e.hidden=false;e.innerHTML=`<h3 class="sh" style="margin-top:0">✓ Part 1 complete</h3><p>Nice observing! A cell is alive, so it has jobs to do. Next, find out how it gets <b>energy</b>.</p>`;CH.sync&&CH.sync()};
  if(done())reveal()}}]});
CH.tapHook(api);api.show(0);
})();
