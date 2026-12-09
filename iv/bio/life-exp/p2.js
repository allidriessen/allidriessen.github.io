/* Part 2: Eating for energy. Engulfing food, food vacuoles, digestion, the energy bar. */
(function(){
const L=LAB,D=L.D,B=CH.BTN;
const REQ=["p2.how","p2.vac","p2.dig","p2.energy","p2.mem","p2.low"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d);
let reveal=()=>{};const chk=()=>{if(done()){if(!D.done.p2)CH.finishPart("p2");reveal()}};
const SC={eat:CH.scene({title:"Feeding time",note:"Green and orange pieces are food (tiny algae and bacteria). Watch the energy bar.",pond:{food:5,energy:30},btns:[B.food,B.labels],counts:[["eat","Pieces eaten"],["digest","Pieces digested"]]})};
const api=CH.bench({id:"p2",q:"How does a cell get energy?",scenes:SC,tabs:[
 {label:"2",sub:"Eating",title:"Eating for energy",scene:"eat",words:["energy","pod","fvac","digest","mem"],build:(h,a)=>{
  a.fold(h,"Read first",`<p>You need food to get <b>energy</b>. A cell does too! Energy lets the cell move, grow and do its jobs.</p><p>The amoeba has no mouth. Watch closely to see how it eats.</p>`,true);
  const b=document.createElement("div");h.appendChild(b);
  L.choice(b,"p2.pred","Prediction: the amoeba has no mouth. How do you think it will eat?",["It will wrap its body around the food","It will bite the food with its teeth","It will not be able to eat at all"],0,{pred:true,fixed:true});
  CH.watch(b,"p2",[{k:"eat",t:"The amoeba eats a piece of food"},{k:"digest",t:"The food inside gets used up (digested)"}]);
  b.appendChild(L.addSpk(Object.assign(document.createElement("div"),{className:"info",innerHTML:"<b>Do this:</b> Watch the amoeba eat. If it runs out of food, press <b>🟢 Add food</b>. Press <b>🏷 Show labels</b> to find the food vacuole."})));
  L.choice(b,"p2.how","1. How did the amoeba eat the food?",["It wrapped its body around the food","It bit the food with its teeth","It sucked the food in through a mouth"],0,{hint:"Watch the edge of the cell when it gets close to food. The parts that reach out are pseudopods.",onRight:chk});
  L.choice(b,"p2.vac","2. After it was eaten, where was the food?",["In a bubble inside the cell (food vacuole)","Stuck on the outside edge of the whole cell","Inside the nucleus in the middle of the cell"],0,{hint:"Look inside the cell for a bubble with food in it.",onRight:()=>{a.shotAuto("eat","Eating: food inside a food vacuole");chk()}});
  L.choice(b,"p2.dig","3. What happened to the food inside the bubble?",["It got smaller and was used up (digested)","It stayed the same size inside the cell","It got bigger and bigger over time"],0,{hint:"Watch the food inside the cell for about 10 seconds.",onRight:chk});
  L.cloze(b,"p2.energy","<p>4. When the cell digests food, its energy goes {{*up|down|nowhere}}. When the cell moves around, it {{*uses|makes|hides}} energy.</p>",{q:"What happens to the cell's energy?",hint:"Watch the energy bar under the picture.",onRight:chk});
  L.choice(b,"p2.mem","5. Which part of the cell wrapped around the food and let it in?",["The cell membrane at the edge","The nucleus in the middle","The brown specks inside"],0,{hint:"The edge of the cell is what reaches out around the food. What is that edge called?",onRight:chk});
  L.choice(b,"p2.low","6. What would happen to a cell that could not find any food?",["It would run out of energy and stop working","It would make its own food from pond water","It would stay the same size and energy level"],0,{hint:"Watch the energy bar. What happens when the cell does not eat?",onRight:chk});
  a.shotBtn(b,"eat","Eating: food inside a food vacuole");
  const e=document.createElement("div");e.className="box";e.hidden=true;b.appendChild(e);
  CH.nav(b,"p2",{hint:"Answer every question to unlock Part 3."});
  reveal=()=>{e.hidden=false;e.innerHTML=`<h3 class="sh" style="margin-top:0">✓ Part 2 complete</h3><p>The cell <b>eats</b> and <b>digests</b> food to get energy. Next, see how it <b>reacts</b> to the world around it.</p>`;CH.sync&&CH.sync()};
  if(done())reveal()}}]});
CH.tapHook(api);api.show(0);
})();
