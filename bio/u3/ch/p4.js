/* Biology Part 4: active transport (lab bench). One simple pump scene: pumps ON / OFF. */
(function(){
const L=LAB,D=L.D;
const CEL="#f9d9e0",BLD="#f6b8c0";
const REQ=["p4.off","p4.on","p4.atp","p4.sum","p4.why"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d);
let reveal=()=>{};const chk=()=>{if(done()){if(!D.done.p4)CH.finishPart("p4");reveal()}};
const PUMPBTN={label:s=>"Pumps: "+(s.pumpOn?"ON":"OFF"),fn:s=>{s.pumpOn=!s.pumpOn},off:s=>!s.pumpOn};
const cfg=()=>({regions:[{name:"Inside the cell",col:CEL},{name:"Outside the cell",col:BLD}],
 mem:[{y:290,prot:[{t:"channel",x:40,f:["na"],cap:90},{t:"channel",x:105,f:["k"],cap:90},{t:"pump",x:190,inside:-1},{t:"channel",x:275,f:["na"],cap:90},{t:"channel",x:340,f:["k"],cap:90},{t:"pump",x:425,inside:-1},{t:"channel",x:510,f:["na"],cap:90},{t:"channel",x:575,f:["k"],cap:90}]}],
 rule:{},mols:[{k:"na",n:[4,22]},{k:"k",n:[22,5]},{k:"atp",n:[12,0]}],
 /* the cell keeps making ATP, so the ATP count stays topped up */
 refill:[{k:"atp",r:0,min:10}],
 /* used-up ATP (ADP and phosphate) fades away so the picture stays simple */
 update:(s,dt)=>{s.ps.forEach(p=>{if((p.k==="adp"||p.k==="pi")&&!p.tr){p.age=(p.age||0)+dt;if(p.age>2.2)p.dead=true}})}});
const SC={nak:{title:"A cell with sodium-potassium pumps",kinds:["na","k","atp"],cols:["Inside","Outside"],cross:false,
 note:"The orange proteins are pumps. The blue proteins are channels where Na⁺ and K⁺ can leak through. Use the Pumps button to turn the pumps off and on.",
 cfg,btns:[PUMPBTN],reset:s=>{s.load(cfg())},
 extra:s=>{const c=s.counts(),na=c.na||[0,0],k=c.k||[0,0];return`<div class="info" style="margin:6px 0">Na⁺: <b>${na[0]}</b> inside, <b>${na[1]}</b> outside. K⁺: <b>${k[0]}</b> inside, <b>${k[1]}</b> outside. Pumps are <b>${s.pumpOn?"ON":"OFF"}</b>.</div>`}}};
const api=CH.bench({id:"p4",q:"How does a cell move molecules the hard way?",scenes:SC,tabs:[
 {label:"4A",sub:"Pumps",title:"Pumps use energy",scene:"nak",words:["act","atp","pump","na","k"],build:(h,a)=>{
  a.fold(h,"Read first",`<p>Sometimes a cell needs to move molecules the <b>hard way</b>: from where there are <b>FEWER</b> to where there are <b>MORE</b>. That is like pushing a ball <b>uphill</b>. It takes <b>energy</b>.</p><p>The cell's energy molecule is <b>ATP</b>. A <b>pump</b> is a protein that uses ATP to move molecules. This is called <b>active transport</b>.</p><p>The <b>sodium-potassium pump</b> pushes sodium (Na⁺) <b>out</b> of the cell and pulls potassium (K⁺) <b>in</b>. This keeps lots of Na⁺ outside and lots of K⁺ inside.</p>`,true);
  const b=document.createElement("div");h.appendChild(b);
  L.choice(b,"p4.pred","Prediction: what will happen if the pumps are turned <b>OFF</b>?",["Na⁺ and K⁺ will even out on both sides","Nothing will change"],0,{pred:true,fixed:true});
  b.appendChild(L.addSpk(Object.assign(document.createElement("div"),{className:"info",innerHTML:"<b>Do this:</b><br>1. Press <b>Pumps: ON</b> to turn the pumps OFF.<br>2. Slide the <b>Speed</b> to 3×.<br>3. Watch the numbers for 30 seconds."})));
  L.choice(b,"p4.off","1. With the pumps <b>OFF</b>, what happened to Na⁺ and K⁺?",["They evened out on both sides","They stayed the same"],0,{hint:"Look at the inside and outside numbers. Are they getting closer?",onRight:chk});
  b.appendChild(L.addSpk(Object.assign(document.createElement("div"),{className:"info",innerHTML:"<b>Do this:</b> Press <b>↺ Reset</b>. Now the pumps are ON again. Watch for 30 seconds."})));
  L.choice(b,"p4.on","2. With the pumps <b>ON</b>, where did most of the Na⁺ stay?",["Outside the cell","Inside the cell"],0,{hint:"The pump pushes Na⁺ out. Check the table.",onRight:()=>{a.shotAuto("pump","Sodium-potassium pump");chk()}});
  L.choice(b,"p4.atp","3. What does the pump use for energy?",["ATP","Water","Oxygen"],0,{hint:"Look at the word bank: what is the cell's energy molecule?",onRight:chk});
  L.cloze(b,"p4.sum","<p>4. Active transport moves molecules from {{*fewer|more}} to {{*more|fewer}}. It {{*uses|does not use}} energy (ATP).</p>",{q:"Complete the active transport sentences.",hint:"Active transport is like pushing a ball uphill.",onRight:chk});
  L.choice(b,"p4.why","5. Why does the cell need its pumps?",["To keep conditions inside the cell steady (homeostasis)","To make the cell bigger"],0,{hint:"What is the big idea of this whole activity?",onRight:chk});
  a.shotBtn(b,"pump","Sodium-potassium pump");
  const e=document.createElement("div");e.className="box";e.hidden=true;b.appendChild(e);
  CH.nav(b,"p4",{hint:"Answer every question to unlock Part 5: Summary."});
  reveal=()=>{e.hidden=false;e.innerHTML=`<h3 class="sh" style="margin-top:0">✓ Part 4 complete</h3><p>Great work! Press <b>Next</b> to go to Part 5: Summary.</p>`;CH.sync&&CH.sync()};
  if(done())reveal()}}
]});
api.show(0);
})();
