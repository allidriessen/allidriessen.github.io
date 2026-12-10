/* Concepts Cancer Cell Exploration, Part 5: be the pathologist. Six samples: normal or cancer? (Jamie's diagnosis stays open.) */
(function(){
const L=LAB,D=L.D,A=ART;
const main=CH.init({id:"p5",q:"Can you tell normal tissue from cancer tissue?",words:["path","nuc","cancer"]});
const sec=(h,html)=>{const b=document.createElement("div");b.className="box";b.innerHTML=`<h2>${h}</h2>${html||""}`;main.appendChild(b);return b};
const SM=[0,1,1,0,1,0];/* 1 = cancer */
const REQ=SM.map((_,i)=>"p5.s"+(i+1)).concat(["p5.best"]);
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d);
const chk=()=>{if(done())CH.unlock()};
sec("A. Dr. Brooks needs your help",`<div class="story">${L.spkB()}<p class="jd">Riley's journal</p><p>Dr. Brooks showed us how a <b>pathologist</b> works. "I look at tissue under a microscope and use clues to decide if it is normal or cancer," she said.</p><p>Then she gave us six practice samples. They are <b>not</b> Jamie's. "Let's see if you can spot the cancer," she said.</p></div>
<div class="clues">${L.spkB()}<b>Clues</b><table><tr><th></th><th>Normal</th><th>Cancer</th></tr><tr><td><b>Size and shape</b></td><td>All alike</td><td>Different sizes and shapes</td></tr><tr><td><b>Nucleus</b></td><td>Small and light</td><td>Big and dark</td></tr><tr><td><b>Arrangement</b></td><td>Neat rows</td><td>Messy piles</td></tr></table></div>`);
const b2=sec("B. Diagnose the samples",`<div class="say">${L.spkB()}<p>Look at each sample. Use all three clues. Choose <b>Normal</b> or <b>Cancer</b>.</p></div><div class="samples" id="sms"></div>`);
const host=b2.querySelector("#sms");
SM.forEach((c,i)=>{const w=document.createElement("div");w.className="sm";w.innerHTML=`<b>Sample ${"ABCDEF"[i]}</b><svg viewBox="0 0 220 220" role="img" aria-label="Sample ${"ABCDEF"[i]}">${A.sample(!!c,200+i*13)}</svg>`;host.appendChild(w);
 L.choice(w,"p5.s"+(i+1),`Sample ${"ABCDEF"[i]} is…`,["Normal","Cancer"],c,{row:1,fixed:1,hint:"Check the nucleus: small and light, or big and dark? Are the cells neat or piled up?",explain:c?"Different shapes, big dark nuclei and messy piles: cancer.":"Cells that look alike, small light nuclei and neat rows: normal.",onRight:chk})});
const b3=sec("C. Think like a pathologist");
L.choice(b3,"p5.best","7. What is the <b>best</b> way to decide if tissue is cancer?",["Look at several clues together","Look only at the color of the tissue","Count only the number of cells"],0,{hint:"Dr. Brooks uses a table with three clues.",onRight:chk});
b3.insertAdjacentHTML("beforeend",`<div class="story">${L.spkB()}<p>"Nice work," said Dr. Brooks. "You used the same clues I use every day. I am looking at Jamie's samples the same way. I will have her results soon."</p><p><i>We have to wait a little longer to find out.</i></p></div>`);
const fin=document.createElement("div");main.appendChild(fin);
CH.nav(fin,"p5",{hint:"Diagnose all six samples and answer question 7 to unlock Part 6."});
chk();
})();
