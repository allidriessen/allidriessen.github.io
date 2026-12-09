/* Part 4: Getting rid of waste. Contractile vacuole (extra water) and pushing out leftovers. */
(function(){
const L=LAB,D=L.D,B=CH.BTN;
const REQ=["p4.cv","p4.left","p4.mem","p4.why","p4.sel","p4.home"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d);
let reveal=()=>{};const chk=()=>{if(done()){if(!D.done.p4)CH.finishPart("p4");reveal()}};
const SC={waste:CH.scene({title:"Cleaning up",note:"Blue drops are extra water. Brown specks are leftover waste. Tiny gray circles are carbon dioxide gas, another waste.",pond:{food:3,energy:40,co2:true,cvPer:6},btns:[B.food,B.labels],counts:[["water","Water squirts"],["waste","Waste pushed out"]]})};
const api=CH.bench({id:"p4",q:"How does a cell get rid of things it does not need?",scenes:SC,tabs:[
 {label:"4",sub:"Waste",title:"Getting rid of waste",scene:"waste",words:["waste","cv","mem"],build:(h,a)=>{
  a.fold(h,"Read first",`<p>When a cell digests food, some leftovers cannot be used. These leftovers are <b>waste</b>.</p><p>Pond water also keeps leaking into the amoeba. Too much water could make it burst!</p><p>A healthy cell must get rid of <b>waste</b> and <b>extra water</b>.</p>`,true);
  const b=document.createElement("div");h.appendChild(b);
  CH.watch(b,"p4",[{k:"water",t:"The contractile vacuole squirts water out"},{k:"waste",t:"Leftover waste is pushed out of the cell"}]);
  b.appendChild(L.addSpk(Object.assign(document.createElement("div"),{className:"info",innerHTML:"<b>Do this:</b> Press <b>🏷 Show labels</b>. Find the <b>contractile vacuole</b> (the clear blue bubble). Watch it slowly fill up, then squirt."})));
  L.choice(b,"p4.cv","1. What does the contractile vacuole do?",["It pumps extra water out of the cell","It brings new food into the cell","It makes energy for the whole cell"],0,{hint:"Watch where the blue drops go.",onRight:chk});
  b.appendChild(L.addSpk(Object.assign(document.createElement("div"),{className:"info",innerHTML:"<b>Do this:</b> Watch the amoeba eat. After the food is digested, follow the <b>brown leftovers</b>. Press <b>🟢 Add food</b> if you need to."})));
  L.choice(b,"p4.left","2. After the food is digested, what happens to the leftover waste?",["It is pushed out of the cell","It stays in the cell for ever","It turns into food for the cell"],0,{hint:"Follow the brown specks. It can take about 15 seconds.",onRight:()=>{a.shotAuto("waste","Getting rid of waste and extra water");chk()}});
  L.choice(b,"p4.mem","3. What part of the cell does the waste cross to get out?",["The cell membrane","The nucleus","The food vacuole"],0,{hint:"What is the thin edge around the cell called?",onRight:chk});
  L.cloze(b,"p4.why","<p>4. The cell gets rid of {{*waste|food|energy}} and extra {{*water|light|sugar}} to keep its inside {{*clean and balanced|full and crowded|hot and dry}}.</p>",{q:"Why does a cell get rid of waste and extra water?",hint:"A healthy cell keeps its inside clean and balanced.",onRight:chk});
  L.choice(b,"p4.sel","5. Waste leaves the cell, but the food stays inside. What does this show about the cell membrane?",["It lets some things cross but not others","It lets everything cross all of the time","It stops everything from leaving the cell"],0,{hint:"Waste goes out. Food stays in. The membrane is choosy.",onRight:chk});
  L.choice(b,"p4.home","6. What would happen if the contractile vacuole stopped working?",["Water would build up and the cell could burst","The cell would run out of food right away","The cell would become a different kind of cell"],0,{hint:"Pond water keeps leaking in. Where would the extra water go?",onRight:chk});
  a.shotBtn(b,"waste","Getting rid of waste and extra water");
  const e=document.createElement("div");e.className="box";e.hidden=true;b.appendChild(e);
  CH.nav(b,"p4",{hint:"Answer every question to unlock Part 5."});
  reveal=()=>{e.hidden=false;e.innerHTML=`<h3 class="sh" style="margin-top:0">✓ Part 4 complete</h3><p>The cell gets rid of <b>waste</b> and <b>extra water</b>. One more part to go!</p>`;CH.sync&&CH.sync()};
  if(done())reveal()}}]});
CH.tapHook(api);api.show(0);
})();
