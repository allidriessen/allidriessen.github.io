/* Biology The Cell Cycle, Part 5: Jamie's Story, Part 2. Count dividing and dying cells in a healthy lining and in Jamie's polyp. The story stays open (no diagnosis). */
(function(){
const L=LAB,D=L.D,A=ART;
const main=CH.init({id:"p5",q:"Where did the extra cells in Jamie's polyp come from?",words:["polyp","mit","apop","check","cancer"]});
const sec=(h,html)=>{const b=document.createElement("div");b.className="box";b.innerHTML=`<h2>${h}</h2>${html||""}`;main.appendChild(b);return b};
const REQ=["p5.count","p5.div","p5.die","p5.pile","p5.which","p5.why"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d);
const chk=()=>{if(done())CH.unlock()};

sec("A. Jamie's Story, Part 2",`<div class="story">${L.spkB()}<p class="jd">Riley's journal · Thursday, October 2</p><p>Today we met <b>Dr. Brooks</b>. She is a <b>pathologist</b>, a doctor who studies cells under a microscope. She had the tiny pieces of Jamie's polyps.</p><p>She put two slides under her microscope. \"This one is a <b>healthy colon lining</b> from another person, so we can compare,\" she said. \"This one is from one of <b>Jamie's polyps</b>.\"</p><p>\"Here is my question,\" she said. \"Where did all of these extra cells come from? Count two things: cells that are <b>dividing</b> and cells that are <b>dying</b>.\"</p></div>`);

/* hex positions inside the field of view */
const hex=(s,n)=>{const P=[];for(let r=-6;r<=6;r++)for(let c=-6;c<=6;c++){const x=200+c*s+(r%2?s/2:0),y=200+r*s*.87;const d=Math.hypot(x-200,y-200);if(d<=156)P.push({x,y,d})}
 return P.sort((a,b)=>a.d-b.d||a.x-b.x).slice(0,n).sort((a,b)=>a.y-b.y||a.x-b.x)};
/* the cell nearest each target point becomes a dividing (d) or dying (x) cell */
const mkSlide=(sp,n,r,div,die)=>{const P=hex(sp,n).map(p=>({x:+p.x.toFixed(1),y:+p.y.toFixed(1),r,k:"n"}));
 const near=(t,k)=>{let bi=-1,bd=1e9;P.forEach((p,i)=>{if(p.k!=="n")return;const d=Math.hypot(p.x-t[0],p.y-t[1]);if(d<bd){bd=d;bi=i}});P[bi].k=k};
 div.forEach(t=>near(t,"d"));die.forEach(t=>near(t,"x"));return P};
const SL=[{id:"h",t:"Slide 1: Healthy colon lining",cells:mkSlide(64,19,21,[[230,200]],[[140,90],[300,150],[110,250],[240,320]]),bg:"#fbeef4"},
 {id:"j",t:"Slide 2: Jamie's polyp",cells:mkSlide(52,28,18,[[120,140],[280,120],[200,210],[110,280],[290,290]],[[200,90]]),bg:"#f8e2ec",big:1}];
const need=sl=>({d:sl.cells.filter(c=>c.k==="d").length,x:sl.cells.filter(c=>c.k==="x").length});
const F=D.data.found=D.data.found||{h:{d:[],x:[]},j:{d:[],x:[]}};

const b2=sec("B. Look through the microscope",`<div class="say">${L.spkB()}<p>Choose what to look for. Then tap every cell like that on <b>both</b> slides.</p><ul style="margin:4px 0"><li>A <b>dividing</b> cell is pinched in the middle, with dark DNA on each side.</li><li>A <b>dying</b> cell is gray and breaking into small pieces (apoptosis: it pops).</li></ul></div>
<div class="mode"><button type="button" class="pbtn" data-m="d">🔵 Find dividing cells</button><button type="button" class="pbtn" data-m="x">⚪ Find dying cells</button></div>
<p class="fb" id="mfb" aria-live="polite" style="text-align:center"></p>
<div class="scopes">${SL.map(s=>`<div class="scw" data-s="${s.id}"><h3>${s.t}</h3><svg viewBox="0 0 400 400" role="img" aria-label="${s.t}">${A.scope(s.cells,{id:s.id,bg:s.bg,big:s.big})}</svg><div class="tally"></div></div>`).join("")}</div>`);
let mode=null;const mfb=b2.querySelector("#mfb");
const allFound=()=>SL.every(s=>{const n=need(s);return F[s.id].d.length>=n.d&&F[s.id].x.length>=n.x});
const paint=()=>{b2.querySelectorAll(".mode .pbtn").forEach(b=>b.classList.toggle("on",b.dataset.m===mode));
 SL.forEach(s=>{const w=b2.querySelector(`.scw[data-s="${s.id}"]`),n=need(s);
  w.querySelectorAll(".sc").forEach(g=>{const i=+g.dataset.i;g.classList.toggle("fd",F[s.id].d.includes(i));g.classList.toggle("fx",F[s.id].x.includes(i))});
  w.querySelector(".tally").innerHTML=`Dividing cells found: <b>${F[s.id].d.length} of ${n.d}</b>${F[s.id].d.length>=n.d?" ✓":""}<br>Dying cells found: <b>${F[s.id].x.length} of ${n.x}</b>${F[s.id].x.length>=n.x?" ✓":""}`})};
b2.querySelectorAll(".mode .pbtn").forEach(b=>b.onclick=()=>{mode=b.dataset.m;mfb.className="fb";mfb.textContent=mode==="d"?"Tap each DIVIDING cell (pinched in the middle).":"Tap each DYING cell (gray, breaking apart).";paint()});
const tap=g=>{const s=g.closest(".scw").dataset.s,i=+g.dataset.i,k=g.dataset.k;
 if(!mode){mfb.className="fb bad";mfb.textContent="First choose what to look for: dividing cells or dying cells.";return}
 if(k===mode){if(!F[s][mode].includes(i)){F[s][mode].push(i);L.save()}mfb.className="fb good";mfb.textContent=mode==="d"?"Yes! That cell is dividing.":"Yes! That cell is dying by apoptosis."}
 else{g.classList.add("oops");setTimeout(()=>g.classList.remove("oops"),800);mfb.className="fb bad";mfb.textContent=k==="n"?"That cell is a normal cell. Look for a different shape.":mode==="d"?"That cell is dying, not dividing. Look for a pinched cell.":"That cell is dividing, not dying. Look for a gray cell breaking apart."}
 paint();if(allFound())openQs()};
b2.querySelectorAll(".sc").forEach(g=>{g.onclick=()=>tap(g);g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();tap(g)}}});
paint();
const qh=document.createElement("div");main.appendChild(qh);
qh.innerHTML=`<div class="info">${L.spkB()}Find every dividing cell and every dying cell on both slides. Then the questions will appear here.</div>`;
let opened=false;
function openQs(){if(opened)return;opened=true;qh.innerHTML="";
 /* picture for the PDF: both slides with the found cells circled */
 const pic=document.createElementNS(A.NS,"svg");pic.setAttribute("viewBox","0 0 820 450");
 pic.innerHTML=`<rect width="820" height="450" fill="#fff"/>`+SL.map((s,j)=>`<text x="${210+j*410}" y="26" text-anchor="middle" font-size="22" font-weight="800" font-family="Open Sans,sans-serif" fill="#1c2140">${s.t}</text><g transform="translate(${10+j*410} 40)">${A.scope(s.cells,{id:"p"+s.id,bg:s.bg,big:s.big})}</g>`).join("")+
  `<style>.sc .ring{stroke:transparent}${SL.map(s=>[...F[s.id].d.map(i=>`[data-s="${s.id}"] [data-i="${i}"] .ring{stroke:#2c64d8}`),...F[s.id].x.map(i=>`[data-s="${s.id}"] [data-i="${i}"] .ring{stroke:#6b7078}`)].join("")).join("")}</style>`;
 [...pic.children].filter(g=>g.tagName==="g").forEach((g,j)=>g.setAttribute("data-s",SL[j].id));
 L.svgShot("scope",pic,"Healthy lining vs. Jamie's polyp",1);
 const b3=sec("C. What did you find?");qh.appendChild(b3);
 L.cloze(b3,"p5.count",`<p>1. Fill in the table with your counts.</p><table class="vt"><tr><td></td><td><b>Dividing cells</b></td><td><b>Dying cells</b></td></tr><tr><td><b>Healthy lining</b></td><td>{{0|*1|5}}</td><td>{{1|*4|5}}</td></tr><tr><td><b>Jamie's polyp</b></td><td>{{1|4|*5}}</td><td>{{*1|4|5}}</td></tr></table>`,{q:"Fill in the table of dividing and dying cells.",hint:"Look at the \"found\" numbers under each slide.",onRight:chk});
 L.choice(b3,"p5.div","2. Compared with the healthy lining, the cells in Jamie's polyp <b>divide</b>…",["more often","less often","the same amount"],0,{row:1,hint:"Compare the dividing cells: healthy vs. polyp.",onRight:chk});
 L.choice(b3,"p5.die","3. Compared with the healthy lining, the cells in Jamie's polyp <b>die by apoptosis</b>…",["less often","more often","the same amount"],0,{row:1,hint:"Compare the dying cells: healthy vs. polyp.",onRight:chk});
 L.choice(b3,"p5.pile","4. Cells that divide <b>more</b> and die <b>less</b>. What happens?",["Extra cells pile up and make a clump","The colon lining gets thinner","Nothing changes in the colon"],0,{hint:"Think about the crypt in Part 1. What if more cells are made than die?",onRight:chk});
 L.choice(b3,"p5.which","5. Which part of the cell cycle is probably <b>not</b> working right in the polyp cells?",["The checkpoints that say STOP","The membrane's protein channels","The cell's mitochondria"],0,{hint:"Think about Part 3. Which gatekeepers stop a cell from dividing?",onRight:chk});
 L.cloze(b3,"p5.why","<p>6. Jamie's polyp grew because its cells {{*divided too much|divided too little}} and {{*did not die when they should|died too quickly}}.</p>",{q:"Finish the sentence about Jamie's polyp.",hint:"Use your answers to questions 2 and 3.",onRight:chk});
 const b4=sec("D. Riley's journal, continued",`<div class="story">${L.spkB()}<p>Dr. Brooks explained that the cell cycle has <b>checkpoints</b> to stop damaged cells, and <b>apoptosis</b> to remove old ones. In Jamie's polyps, the cells are dividing too much and not dying when they should.</p><p>\"That is why doctors remove polyps,\" she said. \"If cells keep dividing and never die, a polyp can turn into <b>cancer</b>. Cancer is a disease of cells that keep dividing and do not die by apoptosis when they should.\"</p><p>Then she said she has more tests to run on the bigger samples. <i>Why are Jamie's cells not listening to the STOP signals? And why does she have so many polyps?</i> We have to wait to find out.</p></div>`);qh.appendChild(b4);
 const fin=document.createElement("div");main.appendChild(fin);CH.nav(fin,"p5",{hint:"Answer all 6 questions to unlock Part 6."});chk()}
if(allFound())openQs();
})();
