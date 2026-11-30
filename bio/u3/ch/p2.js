/* Biology Part 2: passive transport (lab bench). Diffusion, protein channels, osmosis. */
(function(){
const L=LAB,D=L.D;
const OUT="#fff1d6",CEL="#f9d9e0";
const base=()=>({regions:[{name:"Outside the cell",col:OUT},{name:"Inside the cell",col:CEL}],mem:[{y:290,prot:[]}],rule:{}});
const REQ=["p2.a.dir","p2.a.more","p2.b.none","p2.b.door","p2.c.big","p2.c.out","p2.c.sum","p2.d.sum"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d);
let reveal=()=>{};const chk=()=>{if(done()){if(!D.done.p2)CH.finishPart("p2");reveal()}};
const osm=(h,s)=>()=>{const c=base();c.rule={h2o:"slow"};c.mols=[{k:"h2o",n:h},{k:"sol",n:s}];
 /* the membrane moves up when the cell swells and down when it shrinks */
 c.update=(sim,dt)=>{const cn=sim.counts(),n=(cn.h2o?cn.h2o[1]:0)+(cn.sol?cn.sol[1]:0);if(sim.v0==null)sim.v0=n;const tg=Math.max(180,Math.min(405,290-(n/sim.v0-1)*240)),m=sim.mems[0];sim.moveMem(0,m.y+(tg-m.y)*Math.min(1,dt*1.2))};return c};
const SC={
 diff:{title:"Oxygen (O₂) at a cell membrane",kinds:["o2"],cols:["Outside","Inside"],note:"The table shows how many O₂ molecules are outside and inside the cell.",
  cfg:()=>{const c=base();c.rule={o2:"free"};c.mols=[{k:"o2",n:[28,2]}];return c},
  btns:[{label:"+10 O₂ outside",fn:s=>{for(let i=0;i<10;i++)s.add("o2",0)}}]},
 fac:{title:"Glucose at a cell membrane",kinds:["glu"],cols:["Outside","Inside"],note:"Press the button to add a protein channel to the membrane.",
  cfg:()=>{const c=base();c.mols=[{k:"glu",n:[24,0]}];return c},
  btns:[{label:"+ Add a protein channel",fn:s=>{const m=s.mems[0],n=m.prot.length;if(n<2)s.addProt(0,{t:"channel",x:n?470:170,f:["glu"],cap:36})}},
   {label:"Remove proteins",fn:s=>{s.mems[0].prot=[]}}]},
 osm:{title:"Water and solute",kinds:["h2o","sol"],cols:["Outside","Inside"],note:"The purple particles are solute (dissolved stuff). They are too big to cross. Watch the membrane line move as the cell swells or shrinks.",
  cfg:osm([30,30],[8,8]),
  btns:[{label:"Equal solute",fn:s=>{s.load(osm([30,30],[8,8])());s.v0=null}},{label:"More solute inside",fn:s=>{s.load(osm([36,24],[0,16])());s.v0=null}},{label:"More solute outside",fn:s=>{s.load(osm([24,36],[16,0])());s.v0=null}}],
  extra:s=>{const cn=s.counts(),n=(cn.h2o?cn.h2o[1]:0)+(cn.sol?cn.sol[1]:0);if(s.v0==null)s.v0=n;const r=n/s.v0,w=r>1.06?"<b>The cell is getting BIGGER (swelling).</b>":r<.94?"<b>The cell is getting SMALLER (shrinking).</b>":"The cell is staying about the same size.";
   return`<div class="vol"><svg width="52" height="52" viewBox="-26 -26 52 52" aria-hidden="true"><circle r="${(22*Math.sqrt(r)).toFixed(1)}" fill="#f4c6d1" stroke="#bf5a78" stroke-width="3"/><circle r="6" fill="#bba3e6"/></svg><span>${w}</span></div>`}}
};
const api=CH.bench({id:"p2",q:"How do molecules cross the membrane without using energy?",scenes:SC,tabs:[
 {label:"2A",sub:"Diffusion",title:"Molecules spread out",scene:"diff",words:["diff","conc","o2","pas"],build:(h,a)=>{
  a.fold(h,"Read first",`<p>Molecules are always moving and bumping around. Over time they <b>spread out</b>.</p><p>They move from where there are <b>MORE</b> of them to where there are <b>FEWER</b>. This is called <b>diffusion</b>.</p><p>Small molecules like <b>oxygen (O₂)</b> can slip right through the membrane. The cell does <b>not</b> use energy for this. Moving from more to less with no energy is called <b>passive transport</b>.</p>`,true);
  const b=document.createElement("div");h.appendChild(b);
  L.choice(b,"p2.a.pred","Prediction: O₂ starts mostly <b>outside</b> the cell. Where do you think it will go?",["Into the cell","It will stay outside"],0,{pred:true,fixed:true});
  b.appendChild(L.addSpk(Object.assign(document.createElement("div"),{className:"info",innerHTML:"<b>Do this:</b> Watch the picture for about 20 seconds. Look at the numbers in the table under the picture."})));
  L.choice(b,"p2.a.dir","1. Where did most of the O₂ move?",["Into the cell","Out of the cell"],0,{hint:"Look at the table. Did the Inside number go up?",onRight:chk});
  L.cloze(b,"p2.a.more","<p>2. O₂ moved from where there was {{*more|less}} O₂ to where there was {{*less|more}} O₂. The cell {{*did not use|used}} energy.</p>",{q:"Describe how O₂ moved.",hint:"Diffusion goes from more to less, with no energy.",onRight:()=>{a.shotAuto("diff","Diffusion");chk()}});
  a.shotBtn(b,"diff","Diffusion")}},
 {label:"2B",sub:"Protein doors",title:"Big molecules need a protein channel",scene:"fac",words:["glu","door"],build:(h,a)=>{
  a.fold(h,"Read first",`<p>Some molecules are too <b>big</b> to slip through the membrane. <b>Glucose</b> (a sugar) is too big.</p><p>Glucose needs help from a <b>protein channel</b> in the membrane. The protein works like a <b>door</b>.</p><p>Glucose still moves from more to less, so this is still passive. No energy is used.</p>`,true);
  const b=document.createElement("div");h.appendChild(b);
  b.appendChild(L.addSpk(Object.assign(document.createElement("div"),{className:"info",innerHTML:"<b>Do this:</b> First watch for 10 seconds with <b>no proteins</b>. Then press <b>+ Add a protein channel</b> under the picture and watch again."})));
  L.choice(b,"p2.b.none","1. With <b>no proteins</b>, what did the glucose do?",["It bounced off and stayed outside","It went right through the membrane"],0,{hint:"Did the Inside number in the table change?",onRight:chk});
  L.choice(b,"p2.b.door","2. After you added the protein, how did glucose get into the cell?",["Through the protein channel","By slipping through the bilayer","It never got in"],0,{hint:"Watch the blue protein channel in the membrane.",onRight:()=>{a.shotAuto("fac","Protein channel");chk()}});
  a.shotBtn(b,"fac","Protein channel")}},
 {label:"2C",sub:"Osmosis",title:"Water follows solute",scene:"osm",words:["osm","h2o","sol"],build:(h,a)=>{
  a.fold(h,"Read first",`<p><b>Osmosis</b> is the diffusion of <b>water</b> across a membrane.</p><p><b>Solute</b> is stuff dissolved in water, like salt or sugar. In the picture, the purple solute is too big to cross.</p><p>Water moves toward the side with <b>MORE solute</b>. Remember: <b>water follows solute</b>.</p>`,true);
  const b=document.createElement("div");h.appendChild(b);
  L.choice(b,"p2.c.pred","Prediction: there is MORE solute <b>inside</b> the cell. Where will the water go?",["Into the cell","Out of the cell"],0,{pred:true,fixed:true});
  b.appendChild(L.addSpk(Object.assign(document.createElement("div"),{className:"info",innerHTML:"<b>Do this:</b> Press <b>More solute inside</b> under the picture. Watch for 30 seconds. Watch the cell size."})));
  L.choice(b,"p2.c.big","1. Water moved <b>into</b> the cell. What happened to the cell?",["It got bigger (swelled)","It got smaller (shrank)"],0,{hint:"Read the sentence next to the circle under the table.",onRight:chk});
  b.appendChild(L.addSpk(Object.assign(document.createElement("div"),{className:"info",innerHTML:"<b>Do this:</b> Now press <b>More solute outside</b>. Watch for 30 seconds."})));
  L.choice(b,"p2.c.out","2. Now there is more solute <b>outside</b>. What happened to the cell?",["Water left, and the cell shrank","Water came in, and the cell swelled"],0,{hint:"Water follows solute. Where is the solute now?",onRight:()=>{a.shotAuto("osm","Osmosis");chk()}});
  L.cloze(b,"p2.c.sum","<p>3. Osmosis is when {{*water|solute}} moves across the membrane. Water moves toward the side with {{*more|less}} solute.</p>",{q:"Complete the sentences about osmosis.",hint:"Water follows solute.",onRight:chk});
  a.shotBtn(b,"osm","Osmosis")}},
 {label:"2D",sub:"Wrap-up",title:"Passive transport",scene:null,words:["pas"],build:(h,a)=>{
  const b=document.createElement("div");h.appendChild(b);
  b.appendChild(L.addSpk(Object.assign(document.createElement("div"),{className:"info",innerHTML:"Diffusion, protein channels and osmosis are all <b>passive transport</b>. They are like a ball rolling downhill."})));
  L.cloze(b,"p2.d.sum","<p>Passive transport moves molecules from {{*more|less}} to {{*less|more}}. It {{*does not use|uses}} energy.</p>",{q:"Complete the passive transport sentences.",hint:"Think of a ball rolling downhill. Does it need a push?",onRight:chk});
  const e=document.createElement("div");e.className="box";e.hidden=true;b.appendChild(e);
  CH.nav(b,"p2",{hint:"Answer every question in 2A to 2D to unlock Part 3."});
  reveal=()=>{e.hidden=false;e.innerHTML=`<h3 class="sh" style="margin-top:0">✓ Part 2 complete</h3><p>Great work! Your pictures are saved. Press <b>Next</b> to go to Part 3.</p>`;CH.sync&&CH.sync()};
  if(done())reveal()}}
]});
api.show(0);
})();
