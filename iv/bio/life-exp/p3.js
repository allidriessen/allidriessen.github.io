/* Part 3: Reacting to the environment. Tools: salt, food, poke. */
(function(){
const L=LAB,D=L.D,B=CH.BTN;
const REQ=["p3.salt","p3.food","p3.poke","p3.why","p3.mem","p3.home"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d);
let reveal=()=>{};const chk=()=>{if(done()){if(!D.done.p3)CH.finishPart("p3");reveal()}};
const SC={react:CH.scene({title:"Change the environment",note:"Pick a tool, then tap the picture. Salt dissolves after a while. You can use each tool as many times as you want.",pond:{food:0,energy:85,drain:.4},btns:[B.tool("salt","🧂 Salt"),B.tool("food","🟢 Food"),B.tool("poke","👉 Poke"),B.labels],counts:[["salt","Salt reactions"],["poke","Pokes"]]})};
const api=CH.bench({id:"p3",q:"How does a cell react to changes around it?",scenes:SC,tabs:[
 {label:"3",sub:"Reacting",title:"Reacting to the environment",scene:"react",words:["env","resp","mem"],build:(h,a)=>{
  a.fold(h,"Read first",`<p>The <b>environment</b> is everything around the cell. When the environment changes, living things <b>respond</b> (react).</p><p>Salt is harmful to an amoeba. Food is good for it. You get to change its environment!</p>`,true);
  const b=document.createElement("div");h.appendChild(b);
  L.choice(b,"p3.pred","Prediction: what will the amoeba do if you put salt right next to it?",["Move away from the salt","Move toward the salt","Stay still and not react"],0,{pred:true,fixed:true});
  CH.watch(b,"p3",[{k:"salt",t:"The amoeba reacts to salt"},{k:"toward",t:"The amoeba heads toward food you dropped"},{k:"poke",t:"The amoeba reacts to a poke"}]);
  b.appendChild(L.addSpk(Object.assign(document.createElement("div"),{className:"info",innerHTML:"<b>Do this:</b> Press <b>🧂 Salt</b>. Then tap the water <b>right next to</b> the amoeba. Watch for 10 seconds."})));
  L.choice(b,"p3.salt","1. What did the amoeba do when salt was near it?",["It moved away from the salt","It moved toward the salt","It did not move at all"],0,{hint:"Try the salt again and watch which way the cell goes.",onRight:()=>{a.shotAuto("react","Responding: the amoeba moves away from salt");chk()}});
  b.appendChild(L.addSpk(Object.assign(document.createElement("div"),{className:"info",innerHTML:"<b>Do this:</b> Press <b>🟢 Food</b>. Tap the water a little way from the amoeba. Watch for 15 seconds."})));
  L.choice(b,"p3.food","2. What did the amoeba do when food was near it?",["It moved toward the food","It moved away from the food","It did not react to the food"],0,{hint:"Read \"What the cell is doing\" under the picture.",onRight:chk});
  b.appendChild(L.addSpk(Object.assign(document.createElement("div"),{className:"info",innerHTML:"<b>Do this:</b> Press <b>👉 Poke</b>. Tap right on the amoeba."})));
  L.choice(b,"p3.poke","3. What did the amoeba do when you poked it?",["It pulled in and got round","It stretched out toward the poke","It did not react to the poke"],0,{hint:"Poke it again and watch its shape.",onRight:chk});
  L.choice(b,"p3.why","4. Why is it helpful for a cell to react to its environment?",["It helps the cell stay safe and find food","It makes the pond water warmer or colder","It lets the cell grow as big as it wants"],0,{hint:"Think about why it moved away from salt and toward food.",onRight:chk});
  L.choice(b,"p3.mem","5. Which part of the cell touches the pond water, so the salt reaches it first?",["The cell membrane at the edge","The nucleus in the middle","The food vacuole inside"],0,{hint:"Think about the thin edge around the whole cell.",onRight:chk});
  L.choice(b,"p3.home","6. How does moving away from salt help the cell keep its inside steady?",["It keeps harmful salt away from the inside","It lets more salt flow into the cell quickly","It makes the cell grow much bigger than before"],0,{hint:"A cell must keep harmful things out so that its inside stays the same.",onRight:chk});
  a.shotBtn(b,"react","Responding: the amoeba moves away from salt");
  const e=document.createElement("div");e.className="box";e.hidden=true;b.appendChild(e);
  CH.nav(b,"p3",{hint:"Answer every question to unlock Part 4."});
  reveal=()=>{e.hidden=false;e.innerHTML=`<h3 class="sh" style="margin-top:0">✓ Part 3 complete</h3><p>The cell <b>responds</b> to its environment. Next, find out how it gets rid of things it does not need.</p>`;CH.sync&&CH.sync()};
  if(done())reveal()}}]});
CH.tapHook(api);api.show(0);
})();
