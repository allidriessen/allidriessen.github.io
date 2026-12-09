/* Part 5: Growing and dividing, then the summary, signature and PDF. */
(function(){
const L=LAB,D=L.D,B=CH.BTN;
const REQ=["p5.div","p5.sort","p5.big","p5.water","p5.memall","p5.mjob"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d);
let sync=()=>{};const upd=()=>{if(done()&&!D.done.p5)LAB.finish("p5");sync()};
const SC={grow:CH.scene({title:"Growing and dividing",note:"Feed the amoeba, then press Fast-forward. In real life this takes about a day!",pond:{food:4,energy:70,R:70,maxR:90},btns:[B.grow,B.food,B.labels],counts:[["eat","Pieces eaten"],["divide","Divisions"]]})};
const api=CH.bench({id:"p5",q:"What jobs does a cell do to stay alive?",scenes:SC,tabs:[
 {label:"5",sub:"Grow + summary",title:"Growing and summary",scene:"grow",words:["divide","homeo","mem"],build:(h,a)=>{
  a.fold(h,"Read first",`<p>When an amoeba eats enough food, it <b>grows</b>. When it gets big enough, it <b>divides</b>.</p><p>We sped up time so you can see it happen.</p>`,true);
  const b=document.createElement("div");h.appendChild(b);
  CH.watch(b,"p5",[{k:"divide",t:"The amoeba divides"}]);
  b.appendChild(L.addSpk(Object.assign(document.createElement("div"),{className:"info",innerHTML:"<b>Do this:</b> Press <b>⏩ Fast-forward: grow and divide</b>. Watch the nucleus closely. To watch again, press <b>↺ Reset</b>."})));
  L.choice(b,"p5.div","1. What happened when the amoeba got big?",["It split into two cells","It popped and disappeared","It shrank into a tiny dot"],0,{hint:"Press Fast-forward and watch closely.",onRight:()=>{a.shotAuto("grow","Growing and dividing: one cell becomes two");upd()}});
  const box=document.createElement("div");box.className="box";box.innerHTML="<h2>Summary: a cell's life</h2>";b.appendChild(box);
  L.dnd(box,"p5.sort","2. Match each job to what you saw. Drag each card into a box, or tap a card and then tap a box.",["Eating for energy","Responding","Getting rid of waste","Making more cells"],['<div class="stp">It wraps around food</div>','<div class="stp">It moves away from salt</div>','<div class="stp">It squirts out extra water</div>','<div class="stp">It splits into two</div>'],{names:["It wraps around food","It moves away from salt","It squirts out extra water","It splits into two"]});
  box.insertAdjacentHTML("beforeend",`<div class="info say">${L.spkB()}<b>Big idea:</b> A cell works all day to keep its inside <b>steady</b>: enough energy, the right amount of water, and no build-up of waste. Keeping the inside steady is called <b>homeostasis</b>.</div>`);
  L.choice(box,"p5.big","3. What do all of these jobs do for the cell?",["They help the cell stay alive and steady","They make the cell grow without stopping","They turn the cell into a different cell"],0,{hint:"Why does a cell eat, react and clean up?",onRight:upd});
  L.choice(box,"p5.water","4. Which job helps the cell keep the right amount of water inside?",["Squirting extra water out","Eating a piece of food","Dividing into two cells"],0,{hint:"Remember the contractile vacuole in Part 4.",onRight:upd});
  L.choice(box,"p5.memall","5. Which part of the cell helps with ALL of these jobs by controlling what goes in and out?",["The cell membrane","The nucleus","The food vacuole"],0,{hint:"Food goes in. Waste goes out. Salt is felt at the edge.",onRight:upd});
  L.dnd(box,"p5.mjob","6. Match each job to how the cell membrane helps. Drag each card into a box, or tap a card and then tap a box.",["Eating for energy","Responding","Getting rid of waste","Making more cells"],['<div class="stp">It wraps around food and lets it in</div>','<div class="stp">It is the edge that touches the salt</div>','<div class="stp">It lets waste and extra water out</div>','<div class="stp">It pinches in the middle to make two</div>'],{names:["It wraps around food and lets it in","It is the edge that touches the salt","It lets waste and extra water out","It pinches in the middle to make two"]});
  box.insertAdjacentHTML("beforeend",`<div class="bridge say">${L.spkB()}<b>Coming up next: Cellular Homeostasis.</b> You saw that every job a cell does helps it keep its inside steady, and that the <b>cell membrane</b> is part of every one of them. Next, you will learn how the membrane controls what goes in and out.</div>`);
  /* sign + PDF */
  if(window.BVL&&BVL.selfCheck)BVL.selfCheck(b,"biolife",["Parts of the cell (Part 1)","Getting food and energy (Part 2)","Reacting to the environment (Part 3)","Getting rid of waste and extra water (Part 4)","Growing and dividing (Part 5)","How the cell membrane controls what goes in and out"]);
  const fin=document.createElement("section");fin.className="box";b.appendChild(fin);
  const bv=window.BVL;
  if(!bv||!bv.user()){fin.innerHTML='<h2>Download your worksheet as a PDF</h2><p>Sign in on the <a href="/rhs/?d=bio">home page</a> to make your PDF. (Your work is not saved until you sign in.)</p>'}
  else{const p=bv.profile(),need=[];if(!p.teacher||!p.period)need.push("Choose your teacher and period in Profile settings on the home page.");
   fin.innerHTML=`<h2>Download your worksheet as a PDF</h2><div class="say">${L.spkB()}<p>Your PDF has your name, your observations, your answers, your pictures, the word bank and your score. You can upload it to Schoology.</p><p><b>Honor statement:</b> I did this work myself.</p></div><p class="note">Sign your name with your finger or Apple Pencil:</p><div id="sigw"></div><p class="fb bad" id="exm" aria-live="polite"></p><button class="wsblue pbtn" id="exb" disabled>⬇ Download my PDF</button>`;
   const m=fin.querySelector("#exm"),btn=fin.querySelector("#exb");
   const sig=bv.sigPad(fin.querySelector("#sigw"),D.sig,()=>{D.sig=sig.data();L.save();sync()});
   sync=()=>{const ok=!sig.empty()&&!need.length&&done();btn.disabled=!ok;m.className="fb bad";m.textContent=need[0]||(!done()?"Answer every question above to turn on the download button.":sig.empty()?"Sign your name above to turn on the download button.":"")};sync();
   window.BVL.addReportBtn(btn,"Download my Grade Report",()=>CH.gradeReport(),m);
   btn.onclick=()=>{btn.disabled=true;D.sig=sig.data();L.saveNow();CH.pdf(m,{});setTimeout(()=>{btn.disabled=false},500)}}
  if(bv&&bv.mountSavePanel){const sv=document.createElement("div");b.appendChild(sv);bv.mountSavePanel(sv)}
  const nav=document.createElement("div");nav.className="navrow";nav.innerHTML='<a class="pbtn ghost" href="/iv/bio/life-exp.html" style="text-decoration:none">← Back to lesson home</a><a class="pbtn" href="/iv/bio/ch-exp.html" style="text-decoration:none">Next activity: Cellular Homeostasis →</a>';b.appendChild(nav);
  setInterval(()=>{if(done()&&!D.done.p5)upd();else sync()},700)}}]});
CH.tapHook(api);api.show(0);
})();
