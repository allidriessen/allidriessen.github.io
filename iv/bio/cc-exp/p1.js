/* Biology The Cell Cycle, Part 1: Jamie recap, body -> colon -> crypt zoom, renewal animation, why cells divide, apoptosis. */
(function(){
const L=LAB,D=L.D,A=ART;
const main=CH.init({id:"p1",q:"Why do cells divide?",words:["colon","crypt","polyp","div","apop","homeo"]});
const sec=(h,html)=>{const b=document.createElement("div");b.className="box";b.innerHTML=`<h2>${h}</h2>${html||""}`;main.appendChild(b);return b};
const REQ=["p1.bottom","p1.top","p1.steady","p1.why","p1.apop"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d);
const chk=()=>{if(done())CH.unlock()};

/* ---- A. Jamie recap ---- */
sec("A. Remember Jamie?",`<div class="story">${L.spkB()}<p>Jamie is 32. She was pale, tired and dizzy. Her iron was low, and she was losing blood. The doctor looked inside her <b>colon</b> (large intestine) with a tiny camera.</p><p>The doctor found many <b>polyps</b>. A polyp is a small bump of <b>extra cells</b> on the inside wall of the colon.</p><p>Where do extra cells come from? First, let's see how a <b>healthy</b> colon lining works.</p></div>`);

/* ---- B. zoom ---- */
const b2=sec("B. Zoom into the colon",`<div class="say">${L.spkB()}<p>Press <b>🔍 Zoom in</b> to go from the whole body, to the colon lining, to one tiny pocket called a <b>crypt</b>.</p></div>
<div class="zs3">${[["1. Body","Find the colon"],["2. Colon lining","Tiny pockets"],["3. One crypt","Watch the cells"]].map((z,i)=>`<div class="zs" data-z="${i}"><b>${z[0]}</b>${z[1]}</div>`).join("")}</div>
<div class="panel zv"><svg id="zsv" viewBox="0 0 420 460" role="img" aria-label="Zoom picture"></svg></div>
<div class="cap" id="zcap"></div>
<div class="ctl"><button type="button" class="pbtn big" id="zin">🔍 Zoom in</button><button type="button" class="pbtn ghost" id="zout" hidden>↺ Start the zoom over</button></div>
<div id="cnt" class="cnt" hidden><div>New cells made<b id="cm">0</b></div><div>Old cells died<b id="cd">0</b></div><div>Cells in the crypt now<b id="ca">24</b></div></div>
<div id="cq"></div>`);
const sv=b2.querySelector("#zsv"),cap=b2.querySelector("#zcap"),zin=b2.querySelector("#zin"),zout=b2.querySelector("#zout"),cq=b2.querySelector("#cq");
const CAPS=["<b>The whole body.</b> Food goes from your stomach to your small intestine, then to your <b>colon</b> (the dark pink tube). The yellow circle shows where we will zoom.",
 "<b>The colon lining.</b> The inside wall of the colon is covered with millions of tiny pockets called <b>crypts</b>. The cells at the top take in water from the food and waste passing by.",
 "<b>One crypt, up close.</b> Each circle is one <b>cell</b>. Watch the bottom: new cells are made there. Watch the top: old cells turn gray and pop. Look at the numbers under the picture."];
let lvl=0,anim=null;
const show=n=>{lvl=n;if(anim){anim.stop();anim=null}
 b2.querySelectorAll(".zs").forEach((z,i)=>z.classList.toggle("on",i===n));
 cap.innerHTML=L.spkB()+CAPS[n];
 if(n===0){sv.setAttribute("viewBox","0 0 420 460");sv.innerHTML=A.body()}
 else if(n===1){sv.setAttribute("viewBox","0 0 420 460");sv.innerHTML=A.lining()}
 else{sv.setAttribute("viewBox","0 0 360 460");sv.innerHTML=A.defs()+A.cryptBg()+'<g id="cg"></g><g id="cfx"></g>';
  anim=A.crypt(sv.querySelector("#cg"),sv.querySelector("#cfx"),st=>{b2.querySelector("#cm").textContent=st.made;b2.querySelector("#cd").textContent=st.died;b2.querySelector("#ca").textContent=st.alive()});
  b2.querySelector("#cnt").hidden=false;D.data.zoomed=1;L.save();askQs()}
 zin.hidden=n>=2;zout.hidden=n<2};
zin.onclick=()=>show(lvl+1);zout.onclick=()=>{b2.querySelector("#cnt").hidden=true;show(0)};
show(D.data.zoomed?2:0);
let asked=false;
function askQs(){if(asked)return;asked=true;
 cq.insertAdjacentHTML("beforeend",'<p class="note">Watch the crypt for about 20 seconds before you answer.</p>');
 L.choice(cq,"p1.bottom","1. Where in the crypt are <b>new</b> cells made?",["At the bottom of the crypt","At the very top of the crypt","Outside the colon"],0,{hint:"Watch where the tiny new cells grow in.",onRight:chk});
 L.choice(cq,"p1.top","2. What happens to the <b>old, worn-out</b> cells at the top?",["They die and fall off","They keep dividing forever","They move back down to the bottom"],0,{hint:"Watch the gray cells at the top of the crypt.",onRight:chk});
 L.choice(cq,"p1.steady","3. Look at the numbers. Cells are made, and cells die. What happens to the number of cells in the crypt?",["It stays about the same","It keeps getting bigger","It drops to zero"],0,{hint:"Look at \"Cells in the crypt now.\" Does it change much?",onRight:chk});
 cq.insertAdjacentHTML("beforeend",`<div class="info">${L.spkB()}The number of cells stays <b>steady</b>. That is <b>homeostasis</b>, just like the cell membrane keeping the inside of a cell steady.</div>`);}

/* ---- C. why divide ---- */
const b3=sec("C. Why do cells divide?",`<div class="say">${L.spkB()}<p>Cells divide for three reasons: to <b>repair</b> (fix) damage, to <b>replace</b> worn-out cells, and so a living thing can <b>grow</b>.</p></div>`);
const pic=(e,t)=>`<div class="stp"><div style="font-size:34px;line-height:1.1">${e}</div>${t}</div>`;
L.dnd(b3,"p1.why","4. Match each example to its reason. Drag each card into a box, or tap a card and then tap a box.",["Repair","Replace","Grow"],[pic("🩹","A scraped knee heals"),pic("🔄","Old colon cells are swapped for new ones"),pic("👶➡️🧑","A baby grows into an adult")],{noar:1,names:["A scraped knee heals","Old colon cells are swapped for new ones","A baby grows into an adult"]});
/* the dnd widget scores itself; watch for it */
const wdnd=setInterval(()=>{if(D.mc["p1.why"]&&D.mc["p1.why"].d){clearInterval(wdnd);chk()}},500);

/* ---- D. apoptosis ---- */
const b4=sec("D. A planned cell death",`<div class="say">${L.spkB()}<p>The old cells at the top of the crypt did not die by accident. Their death was <b>planned</b>. Planned cell death is called <b>apoptosis</b> (a-pop-TOE-sis). Memory clue: <b>a cell POPS</b>.</p><p>Apoptosis removes cells that are old, worn out or damaged. Then <b>cell division</b> makes new cells to take their place.</p></div>`);
L.cloze(b4,"p1.apop","<p>5. When a colon cell wears out, it dies by {{*apoptosis|homeostasis}}. A new cell is made by cell {{*division|membrane}}.</p>",{q:"Complete the sentences about apoptosis and cell division.",hint:"Memory clue: a cell POPS. New cells come from one cell splitting in two.",onRight:chk});

const fin=document.createElement("div");main.appendChild(fin);
CH.nav(fin,"p1",{hint:"Zoom all the way in and answer all 5 questions to unlock Part 2."});
chk();
})();
