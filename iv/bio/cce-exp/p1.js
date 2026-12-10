/* Concepts Cancer Cell Exploration, Part 1: Introduction. Jamie recap, the rules healthy cells follow, what cancer is. */
(function(){
const L=LAB,D=L.D;
const main=CH.init({id:"p1",q:"How are cancer cells different from normal cells?",words:["cell","polyp","apop","cancer","tumor"]});
const sec=(h,html)=>{const b=document.createElement("div");b.className="box";b.innerHTML=`<h2>${h}</h2>${html||""}`;main.appendChild(b);return b};
const REQ=["p1.rule1","p1.rule2","p1.rule3","p1.cancer"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d);
const chk=()=>{if(done())CH.unlock()};

sec("A. Remember Jamie?",`<div class="story">${L.spkB()}<p>Jamie is 32. The doctor found <b>polyps</b> in her colon: small bumps of <b>extra cells</b>.</p><p>Dr. Brooks, the pathologist, said the cells in the polyps were <b>dividing too much</b> and <b>not dying</b> when they should. She said, "If cells keep dividing and never die, a polyp can turn into <b>cancer</b>."</p><p>Dr. Brooks is still running tests on Jamie's samples. While we wait, let's learn what makes a cancer cell different from a normal cell.</p></div>`);

const b2=sec("B. Healthy cells follow 3 rules",`<div class="say">${L.spkB()}<p>The cells in your body follow rules. These rules keep the number of cells steady (homeostasis).</p></div>
<div class="gal">
<div class="gc"><div style="font-size:40px">🔁</div><b>Rule 1</b><span>Divide <strong>only when the body needs</strong> new cells, like to grow or to replace old cells.</span></div>
<div class="gc"><div style="font-size:40px">🛑</div><b>Rule 2</b><span><strong>Stop</strong> dividing when there are enough cells.</span></div>
<div class="gc"><div style="font-size:40px">💥</div><b>Rule 3</b><span>If the cell is old or <strong>damaged</strong> and can't be fixed, it <strong>dies on purpose</strong> (apoptosis).</span></div></div>`);
L.choice(b2,"p1.rule1","1. When should a healthy cell divide?",["Only when the body needs new cells","All the time, as fast as it can","Never, after a person is born"],0,{hint:"Read Rule 1.",onRight:chk});
L.choice(b2,"p1.rule2","2. A cut on your skin has healed. There are enough new skin cells now. What should the skin cells do?",["Stop dividing","Keep dividing faster","Turn into new organs"],0,{hint:"Read Rule 2.",onRight:chk});
L.choice(b2,"p1.rule3","3. A cell is badly damaged and can't be fixed. What should happen?",["It dies on purpose (apoptosis)","It divides to make 2 damaged cells","It moves to a new organ"],0,{hint:"Read Rule 3. Memory clue: a cell POPS.",onRight:chk});

const b3=sec("C. Cancer cells break the rules",`<div class="say">${L.spkB()}<p><b>Cancer</b> is a disease of cells that <b>break the rules</b>. Cancer cells keep dividing when they should stop, and they do not die when they should.</p><p>The extra cells pile up and make a lump called a <b>tumor</b>.</p></div>
<div class="two"><div class="panel"><h3>Healthy tissue</h3><svg viewBox="0 0 360 280" role="img" aria-label="Healthy cells in neat rows">${ART.tissue(false,3)}</svg></div><div class="panel"><h3>Cancer tissue</h3><svg viewBox="0 0 360 280" role="img" aria-label="Cancer cells piled up">${ART.tissue(true,8)}</svg></div></div>`);
L.choice(b3,"p1.cancer","4. Which sentence describes cancer cells?",["They keep dividing and do not die when they should","They divide only when the body needs new cells","They always die on purpose when they are damaged"],0,{hint:"Cancer cells break Rules 2 and 3.",onRight:chk});
b3.insertAdjacentHTML("beforeend",`<div class="info">${L.spkB()}<b>Coming up:</b> In Part 2 you will see <b>how</b> a cell knows when to divide and when to stop.</div>`);

const fin=document.createElement("div");main.appendChild(fin);
CH.nav(fin,"p1",{hint:"Answer all 4 questions to unlock Part 2."});
chk();
})();
