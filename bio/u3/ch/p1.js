/* Biology Part 1: homeostasis and the cell membrane as a gatekeeper. */
(function(){
const L=LAB,D=L.D,G=window.G,M=G.MEM;
const main=CH.init({id:"p1",q:"What is homeostasis, and how does the cell membrane help?",words:["homeo","mem","bilayer","door","out","ins","selp"]});
const sec=(h,html)=>{const b=document.createElement("div");b.className="box";b.innerHTML=`<h2>${h}</h2>${html||""}`;main.appendChild(b);return b};
const REQ=["p1.homeo","p1.label","p1.job","p1.selp"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d);
const chk=()=>{if(done())CH.unlock()};

/* ---- A. homeostasis ---- */
{const b=sec("A. What is homeostasis?",`<div class="say">${L.spkB()}<span class="bigpic" aria-hidden="true">⚖️</span><p>Your body works best when things stay <b>steady</b>. Your body temperature stays about the same, even on a hot day or a cold day.</p><p>Your cells do this too. <b>Homeostasis</b> means keeping conditions inside steady, even when things outside change.</p></div>`);
 L.choice(b,"p1.homeo","1. What does <b>homeostasis</b> mean?",["Keeping conditions inside steady","Letting everything change all the time","Making the cell grow bigger"],0,{hint:"Think of the word steady, like a balanced scale.",onRight:chk})}

/* ---- B. the membrane ---- */
const b2=sec("B. The cell membrane is a gatekeeper",`<div class="say">${L.spkB()}<p>Every cell has a <b>cell membrane</b> around it. The membrane is made of two layers of molecules called the <b>phospholipid bilayer</b>.</p><p>The membrane controls what goes <b>in</b> and what comes <b>out</b> of the cell. Some proteins in the membrane work like <b>doors</b>.</p></div><p class="note">Look at the picture. The top is <b>outside the cell</b>. The bottom is <b>inside the cell</b>.</p><div class="picw"><canvas id="mpic" aria-label="Picture of a cell membrane with 4 numbered circles"></canvas></div>`);
const PTS=[{m:[90,70]},{m:[372,420],p:[372,292]},{m:[250,96],p:[250,214]},{m:[90,468]}];
const cv=b2.querySelector("#mpic");cv.width=M.W;cv.height=M.H;
{const x=cv.getContext("2d");G.memScene(x,0.6,{still:1});
 [["o2",620,120],["o2",160,170],["glu",560,62],["h2o",820,140],["o2",650,430],["h2o",300,460],["co2",800,440]].forEach(a=>G.mol(x,a[0],a[1],a[2],.95));
 PTS.forEach((k,i)=>{if(k.p){x.strokeStyle="#241a38";x.lineWidth=3;x.beginPath();x.moveTo(k.m[0],k.m[1]);x.lineTo(k.p[0],k.p[1]);x.stroke();x.beginPath();x.arc(k.p[0],k.p[1],5,0,7);x.fillStyle="#241a38";x.fill()}
  x.beginPath();x.arc(k.m[0],k.m[1],24,0,7);x.fillStyle="#3a56a8";x.fill();x.lineWidth=4;x.strokeStyle="#fff";x.stroke();x.fillStyle="#fff";x.font="800 26px 'Open Sans',sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText(String(i+1),k.m[0],k.m[1]+1)})}
L.cloze(b2,"p1.label",`<p><b>2. Label the picture.</b></p><p>Number 1 is {{*outside the cell|inside the cell}}.</p><p>Number 2 is the {{*phospholipid bilayer|protein channel}}.</p><p>Number 3 is a {{*protein channel|phospholipid bilayer}}.</p><p>Number 4 is {{*inside the cell|outside the cell}}.</p>`,{q:"Label the parts of the cell membrane picture.",hint:"The top of the picture is outside. The protein channel has a tunnel through it.",onRight:()=>{L.shot("mem",cv,"The cell membrane");chk()}});
L.choice(b2,"p1.job","3. What is the main job of the cell membrane?",["It controls what goes in and out of the cell","It makes food for the cell","It stores the cell's DNA"],0,{hint:"Think of a gatekeeper at a door.",onRight:chk});

/* ---- C. choosy ---- */
const b3=sec("C. The membrane is choosy",`<div class="say">${L.spkB()}<p>Small molecules, like <b>oxygen (O₂)</b>, can slip right through the membrane.</p><p>Big molecules, like <b>glucose</b> (a sugar), cannot slip through. They need a protein channel.</p><p>The membrane lets some things in and keeps other things out. We say it is <b>selectively permeable</b>. That is a science word for <b>choosy</b>.</p></div>`);
L.cloze(b3,"p1.selp","<p>4. The membrane lets some things in and keeps other things out. So the membrane is {{*selectively permeable|always open|always closed}}.</p>",{q:"Complete the sentence about the membrane.",hint:"Look for the science word that means choosy.",onRight:chk});

const fin=document.createElement("div");main.appendChild(fin);
CH.nav(fin,"p1",{hint:"Answer all 4 questions to unlock Part 2."});
chk();
})();
