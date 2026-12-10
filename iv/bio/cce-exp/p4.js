/* Concepts Cancer Cell Exploration, Part 4: from a polyp to metastasis. Benign vs. malignant. */
(function(){
const L=LAB,D=L.D,A=ART;
const main=CH.init({id:"p4",q:"How does a tumor grow and spread?",words:["polyp","tumor","benign","malig","meta"]});
const sec=(h,html)=>{const b=document.createElement("div");b.className="box";b.innerHTML=`<h2>${h}</h2>${html||""}`;main.appendChild(b);return b};
const REQ=["p4.c1","p4.c2","p4.c3","p4.c4","p4.floor","p4.meta","p4.why","p4.sum"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d);
const chk=()=>{if(done())CH.unlock()};
const STEPS=[
 {lab:"1. Healthy",t:"<b>Healthy colon lining.</b> One neat layer of lining cells sits on top of a thin <b>floor</b> called the <b>basement membrane</b>. Under the floor are a <b>blood vessel</b> and a <b>lymph vessel</b>. Think of them as highways."},
 {lab:"2. Benign tumor",t:"<b>A polyp.</b> Some cells divide too much and make a bump of extra cells. This lump is a <b>tumor</b>. It is <b>benign</b>: the cells look fairly normal and they stay <b>on top of the floor</b>. Benign tumors are not cancer, but doctors usually remove polyps to be safe."},
 {lab:"3. Malignant tumor",t:"<b>Breaking through.</b> Over many years, the cells change. They look like cancer cells (different shapes, big dark nuclei) and they <b>break through the floor</b>. Now the tumor is <b>malignant</b>. Malignant tumors are <b>cancer</b>."},
 {lab:"4. Metastasis",t:"<b>Spreading.</b> Cancer cells get into the <b>blood</b> and <b>lymph</b> highways and ride to other places, like the <b>liver</b>. There they start new tumors. Spreading to new places is called <b>metastasis</b>."}];
const seen=D.data.p4seen=D.data.p4seen||[];let cur=0;
const b1=sec("A. From a polyp to cancer",`<div class="say">${L.spkB()}<p>This is a slice through the wall of the colon. Press <b>Next step ▶</b> to watch a tumor grow. Most polyps take <b>10 years or more</b> to become cancer.</p></div>
<div class="steps" id="stb">${STEPS.map((s,i)=>`<button type="button" class="stp2" data-i="${i}">${s.lab}</button>`).join("")}</div>
<div class="panel"><svg id="ssv" viewBox="0 0 640 330" role="img" aria-label="Colon wall"></svg></div><div class="cap" id="scap"></div>
<div class="ctl"><button type="button" class="pbtn ghost" id="sb">◀ Back</button><button type="button" class="pbtn big" id="sn">Next step ▶</button></div>`);
const go=i=>{cur=i;if(!seen.includes(i)){seen.push(i);L.save()}b1.querySelector("#ssv").innerHTML=A.stage(i+1);b1.querySelector("#scap").innerHTML=L.spkB()+STEPS[i].t;
 b1.querySelectorAll(".stp2").forEach((b,j)=>{b.classList.toggle("on",j===i);b.classList.toggle("dn",seen.includes(j))});b1.querySelector("#sb").disabled=i===0;b1.querySelector("#sn").textContent=i===3?"Start over ↺":"Next step ▶";if(seen.length>=4)openQs()};
b1.querySelectorAll(".stp2").forEach(b=>b.onclick=()=>go(+b.dataset.i));b1.querySelector("#sn").onclick=()=>go((cur+1)%4);b1.querySelector("#sb").onclick=()=>go(Math.max(0,cur-1));
const qh=document.createElement("div");main.appendChild(qh);qh.innerHTML=`<div class="info">${L.spkB()}Look at all 4 steps. Then the questions will appear here.</div>`;
let opened=false;
function openQs(){if(opened)return;opened=true;qh.innerHTML="";
 const b2=sec("B. Benign or malignant?");qh.appendChild(b2);
 b2.insertAdjacentHTML("beforeend",`<p>${L.spkB()}<b>1. Benign or malignant?</b> Choose for each description.</p>`);
 [["p4.c1","a. Stays on top of the floor",0],["p4.c2","b. Breaks through the floor",1],["p4.c3","c. Can spread through the blood",1],["p4.c4","d. Is not cancer",0]].forEach(([id,t,a])=>L.choice(b2,id,t,["Benign","Malignant"],a,{row:1,fixed:1,hint:"Benign stays put. Malignant breaks through and spreads.",onRight:chk}));
 L.choice(b2,"p4.floor","2. What does a tumor have to do to become malignant?",["Break through the floor (basement membrane)","Stay small and on top of the floor","Stop dividing and rest"],0,{hint:"Look at Step 3.",onRight:chk});
 L.choice(b2,"p4.meta","3. What is metastasis?",["Cancer cells travel to other places and start new tumors","A tumor that stays in one place","Cells that die on purpose"],0,{hint:"Look at Step 4.",onRight:chk});
 L.choice(b2,"p4.why","4. Why do doctors remove polyps, even benign ones?",["So they cannot turn into cancer later","Because polyps are always cancer","Because polyps make you grow taller"],0,{hint:"What can happen to a polyp over many years?",onRight:chk});
 L.cloze(b2,"p4.sum","<p>5. A lump of extra cells is a {{*tumor|nucleus}}. A tumor that stays in one place is {{*benign|malignant}}. A tumor that breaks through and can spread is {{*malignant|benign}}. Spreading to new places is {{*metastasis|apoptosis}}.</p>",{q:"Complete the sentences about tumors.",hint:"Use the word bank if you need help.",onRight:chk});
 const wd=setInterval(()=>{if(done()){clearInterval(wd);chk()}},600);
 const fin=document.createElement("div");main.appendChild(fin);CH.nav(fin,"p4",{hint:"Answer all the questions to unlock Part 5."});chk()}
go(seen.length?Math.min(Math.max(...seen),3):0);if(seen.length>=4)openQs();
})();
