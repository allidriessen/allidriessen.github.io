/* Concepts Cancer Cell Exploration: page frame, sequential unlock, teacher bypass, word bank.
   Needs /assets/bvl.js, art.js and core.js (this folder) first. */
(function(){
const CH=window.CH=window.CH||{};
CH.HOME="/iv/bio/cce-exp.html";CH.GID="iv/bio/cce-exp";CH.REL="2099-01-01";
CH.PARTS=[
 {id:"p1",u:"/iv/bio/cce-exp/p1.html",t:"Part 1: Introduction",sub:"Healthy cells follow rules. Cancer cells break them.",c:"#b5338a"},
 {id:"p2",u:"/iv/bio/cce-exp/p2.html",t:"Part 2: The Cell Cycle Race Track",sub:"Drive a cell around the track. Green lights say GO, red lights say STOP.",c:"#3a56a8"},
 {id:"p3",u:"/iv/bio/cce-exp/p3.html",t:"Part 3: Normal Cells vs. Cancer Cells",sub:"Compare them under the microscope and race them for 3 days.",c:"#2f8f83"},
 {id:"p4",u:"/iv/bio/cce-exp/p4.html",t:"Part 4: Tumors: Benign or Malignant?",sub:"Follow a polyp as it grows, breaks through and spreads.",c:"#c0762b"},
 {id:"p5",u:"/iv/bio/cce-exp/p5.html",t:"Part 5: Be the Pathologist",sub:"Use the clues to decide: normal or cancer?",c:"#8d2f4f"},
 {id:"p6",u:"/iv/bio/cce-exp/p6.html",t:"Part 6: Summary",sub:"Show what you learned and download your PDF.",c:"#7a5bb5"}];
CH.TITLE="Cancer Cell Exploration";
const TCODE=()=>(window.BVL_CFG&&BVL_CFG.teacherCode)||"teacher";
CH.teach=()=>!!(window.BVL&&BVL.preview);
CH.open=i=>i===0||CH.teach()||!!(LAB.D.done[CH.PARTS[i-1].id]);
CH.idx=id=>CH.PARTS.findIndex(p=>p.id===id);
CH.gate=i=>{document.body.innerHTML='<div class="gate"><h1>Finish the part before this one</h1><p>Do the parts in order. Finish <b>'+CH.PARTS[i-1].t+'</b> first.</p><p><a href="'+CH.HOME+'">← Back to lesson home</a></p></div>';throw new Error("locked")};
CH.teacherKeys=()=>{const $=id=>document.getElementById(id);
 $("tg").onclick=()=>{if(CH.teach())return;const e=$("tc");e.hidden=!e.hidden;if(!e.hidden)e.focus()};
 $("tc").onkeydown=e=>{if(e.key==="Enter"){if(e.target.value===TCODE()){try{sessionStorage.setItem("bvl:preview","1")}catch(x){}BVL.preview=true;e.target.hidden=true;LAB.flash("Teacher mode: next buttons unlocked");CH.sync&&CH.sync()}else{e.target.value="";LAB.flash("Incorrect code")}}}};
/* build the page header and navigation. cfg:{id, q, words:[keys]} ; returns the <main> element */
CH.init=cfg=>{const i=CH.idx(cfg.id),P=CH.PARTS[i];
 if(window.BVL)BVL.guard(CH.GID,CH.REL);
 LAB.load();LAB.part=cfg.id;
 document.title=P.t+" · "+CH.TITLE;
 if(!CH.open(i))CH.gate(i);
 const hdr=`<header class="ph"><a href="${CH.HOME}">← Back to lesson home</a><div class="ey" data-pgx="ctx">${(window.BVL&&BVL.ctxLine&&BVL.ctxLine())||""}</div><h1>${P.t}</h1>${cfg.q?`<p class="sq">${cfg.q}</p>`:""}</header>`;
 const foot=`<div class="foot"><input id="tc" type="password" placeholder="code" aria-label="Teacher code" hidden><span id="tg" role="button" tabindex="0" aria-label="Teacher options">⚙</span></div><div class="toast" id="toast" hidden></div>`;
 const notin=`<div id="notin" class="info" hidden><b>Not signed in.</b> You can try the activity, but your answers will not be saved and you cannot make a PDF. <a href="/rhs/?d=bio">Sign in on the home page</a>.</div>`;
 document.getElementById("shell").innerHTML=`<div class="wrap">`+hdr+notin+`<div id="wbtop"></div><main id="pg"></main>`+foot+`</div>`;
 if(window.BVL&&!BVL.user())document.getElementById("notin").hidden=false;
 CH.teacherKeys();
 if(cfg.words)CH.wordBox(document.getElementById("wbtop"),cfg.words);
 CH.wordBtn();
 if(window.VOC)VOC.mount({act:CH.GID,part:cfg.id,root:document.getElementById("pg"),level:"bio"});
 return document.getElementById("pg")};
CH.finishPart=id=>{LAB.finish(id);LAB.flash("Part complete! Your work is saved.");CH.sync&&CH.sync()};
/* bottom navigation: Back + Next. Next is locked until the part is done (or teacher mode) */
CH.nav=(host,id,o)=>{o=o||{};const i=CH.idx(id),next=CH.PARTS[i+1];
 const w=document.createElement("div");w.className="navrow";
 w.innerHTML=`<a class="pbtn ghost" href="${CH.HOME}" style="text-decoration:none;display:inline-flex;align-items:center">← Back to lesson home</a><span class="fb" id="navfb" style="align-self:center"></span>${next?`<button type="button" class="pbtn" id="nxb" disabled>${o.label||"Next: "+next.t+" →"}</button>`:""}`;
 host.appendChild(w);const b=w.querySelector("#nxb");if(!b)return w;
 CH.sync=()=>{const ok=!!LAB.D.done[id]||CH.teach();b.disabled=!ok;w.querySelector("#navfb").textContent=ok?"":(o.hint||"Answer every question to unlock the next part.")};
 CH.unlock=()=>{if(!LAB.D.done[id]){LAB.finish(id);LAB.flash("Part complete! Your work is saved.")}CH.sync()};
 b.onclick=()=>{location.href=next.u};CH.sync();return w};

/* ---------- word bank ---------- */
const svg=b=>`<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">${b}</svg>`;
const W1=(k,c)=>{const P={G1:[0,150],S:[150,255],G2:[255,315],M:[315,360]};let s="";
 [["G1","#4f7fd9"],["S","#2f8f83"],["G2","#d9962b"],["M","#c0503a"]].forEach(([q,col])=>{const[a0,a1]=P[q];s+=`<path d="${ART.arc(24,24,a0,a1,9,22)}" fill="${col}" opacity="${!k||k.includes(q)?1:.22}" stroke="#fff" stroke-width="1.5"/>`});return svg(s+(c||""))};
const PIC={
 cell:svg('<circle cx="24" cy="24" r="20" fill="#fde6d8" stroke="#c0603a" stroke-width="3"/><circle cx="24" cy="24" r="8" fill="#ece4ff" stroke="#6d4fb0" stroke-width="2"/>'),
 nuc:svg('<circle cx="24" cy="24" r="20" fill="#fde6d8" stroke="#c0603a" stroke-width="2"/><circle cx="24" cy="24" r="10" fill="#8a6cc8" stroke="#4b2e83" stroke-width="3"/>'),
 cycle:W1(null),
 track:svg('<rect x="4" y="12" width="40" height="24" rx="12" fill="none" stroke="#555" stroke-width="6"/><rect x="4" y="12" width="40" height="24" rx="12" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 3"/><rect x="16" y="6" width="12" height="8" rx="2" fill="#3a56a8"/>'),
 check:svg('<rect x="16" y="4" width="16" height="40" rx="5" fill="#2b2b2b"/><circle cx="24" cy="14" r="5" fill="#e04040"/><circle cx="24" cy="34" r="5" fill="#2fbf5b"/>'),
 green:svg('<rect x="16" y="4" width="16" height="40" rx="5" fill="#2b2b2b"/><circle cx="24" cy="14" r="5" fill="#555"/><circle cx="24" cy="34" r="6" fill="#2fbf5b"/>'),
 red:svg('<rect x="16" y="4" width="16" height="40" rx="5" fill="#2b2b2b"/><circle cx="24" cy="14" r="6" fill="#e04040"/><circle cx="24" cy="34" r="5" fill="#555"/>'),
 prot:svg('<path d="M8,30 C4,18 16,8 24,14 C30,4 44,12 38,24 C46,32 34,44 26,38 C18,46 6,40 8,30Z" fill="#b7e3c7" stroke="#2f8f63" stroke-width="2.5"/>'),
 apop:svg('<circle cx="24" cy="24" r="12" fill="#d9c8d0" stroke="#8d7c86" stroke-width="2" stroke-dasharray="4 3"/><circle cx="8" cy="12" r="4" fill="#c7b5bf"/><circle cx="40" cy="10" r="4" fill="#c7b5bf"/><circle cx="42" cy="38" r="4" fill="#c7b5bf"/><circle cx="8" cy="38" r="4" fill="#c7b5bf"/>'),
 cancer:svg('<circle cx="24" cy="24" r="20" fill="#fbe3e6" stroke="#8d2f4f" stroke-width="2"/>'+[[16,18],[26,14],[32,24],[22,26],[14,30],[28,33],[20,36]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#d77a9a" stroke="#8d2f4f" stroke-width="1.5"/>`).join("")),
 tumor:svg('<rect width="48" height="48" rx="8" fill="#fff4cc"/><path d="M0,34 H10 Q12,12 24,12 Q36,12 38,34 H48 V48 H0Z" fill="#f7d6c6" stroke="#c0603a" stroke-width="2"/>'+[[18,24],[26,20],[30,28],[22,30],[16,32],[32,33]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#7a3a9a"/>`).join("")),
 benign:svg('<rect width="48" height="48" rx="8" fill="#fff4cc"/><path d="M0,32 H12 Q14,16 24,16 Q34,16 36,32 H48 V48 H0Z" fill="#f7d6c6" stroke="#c0603a" stroke-width="2"/><path d="M0,38 H48" stroke="#1c2140" stroke-width="2.5"/>'),
 malig:svg('<rect width="48" height="48" rx="8" fill="#fff4cc"/><path d="M0,30 H12 Q14,14 24,14 Q34,14 36,30 H48 V48 H0Z" fill="#f7d6c6" stroke="#c0603a" stroke-width="2"/><path d="M0,36 H18 M30,36 H48" stroke="#1c2140" stroke-width="2.5"/><circle cx="24" cy="38" r="3" fill="#7a3a9a"/><circle cx="21" cy="43" r="3" fill="#7a3a9a"/>'),
 meta:svg('<path d="M6,24 H42" stroke="#c0392b" stroke-width="8" stroke-linecap="round"/><circle cx="16" cy="24" r="4" fill="#7a3a9a"/><circle cx="30" cy="24" r="4" fill="#7a3a9a"/><path d="M36,16 l8,8 l-8,8" fill="none" stroke="#1c2140" stroke-width="2.5"/>'),
 polyp:svg('<rect width="48" height="48" rx="8" fill="#fff4cc"/><path d="M0,34 H14 Q16,16 24,16 Q32,16 34,34 H48 V48 H0Z" fill="#f7d6c6" stroke="#c0603a" stroke-width="2"/>'),
 path:svg('<rect x="20" y="4" width="8" height="22" rx="3" fill="#3a56a8"/><rect x="14" y="26" width="20" height="6" rx="2" fill="#555"/><rect x="8" y="38" width="32" height="6" rx="2" fill="#555"/><path d="M24,32 v6" stroke="#555" stroke-width="4"/>')};
CH.pic=k=>PIC[k]||"";
/* t = word, d = simple meaning, p = picture key */
CH.WORDS={
 cell:{t:"Cell",d:"The smallest living part of a living thing.",p:"cell"},
 cycle:{t:"Cell cycle",d:"The circle of steps a cell goes through: grow (G1), copy DNA (S), grow more (G2), divide (M).",p:"cycle"},
 check:{t:"Checkpoint",d:"A stop on the cell cycle where the cell is checked before it can go on. Like a traffic light.",p:"check"},
 green:{t:"Green light (go signal)",d:"A signal that tells the cell: GO, keep going around the cycle and divide.",p:"green"},
 red:{t:"Red light (stop signal)",d:"A signal that tells the cell: STOP, do not divide right now.",p:"red"},
 prot:{t:"Protein",d:"A molecule that does a job in the cell. Some proteins work like the green and red lights.",p:"prot"},
 apop:{t:"Apoptosis",d:"Planned cell death. Old or damaged cells die on purpose. Memory clue: a cell POPS.",p:"apop"},
 cancer:{t:"Cancer",d:"A disease of cells that keep dividing when they should stop, and do not die when they should.",p:"cancer"},
 nuc:{t:"Nucleus",d:"The part of the cell that holds the DNA. In cancer cells it is often big and dark.",p:"nuc"},
 polyp:{t:"Polyp",d:"A small bump of extra cells on the inside wall of the colon.",p:"polyp"},
 tumor:{t:"Tumor",d:"A lump of extra cells that should not be there.",p:"tumor"},
 benign:{t:"Benign",d:"A tumor that stays in one place. It does not break through the floor of the tissue or spread.",p:"benign"},
 malig:{t:"Malignant",d:"A tumor that breaks through the floor of the tissue and can spread. Malignant tumors are cancer.",p:"malig"},
 meta:{t:"Metastasis",d:"When cancer cells travel through the blood or lymph to start new tumors in other places.",p:"meta"},
 path:{t:"Pathologist",d:"A doctor who studies cells and tissue under a microscope to find disease.",p:"path"}};
CH.WORD_ORDER=["cell","cycle","check","green","red","prot","apop","cancer","nuc","polyp","tumor","benign","malig","meta","path"];
const card=k=>{const w=CH.WORDS[k];return`<div class="wbc" data-say>${L().spkB()}<div class="wbp">${CH.pic(w.p)}</div><div><b>${w.t}</b><span>${w.d}</span></div></div>`};
const L=()=>window.LAB;
/* "Words for this part": open by default, at the top of the page */
CH.wordBox=(host,keys,title)=>{const d=document.createElement("details");d.className="wbox";d.open=true;d.innerHTML=`<summary>📖 ${title||"Words for this part"}</summary><div class="wbg">${keys.map(card).join("")}</div>`;host.appendChild(d);return d};
/* floating "Word bank" button with every word */
CH.wordBtn=()=>{if(document.getElementById("wbb"))return;const b=document.createElement("button");b.type="button";b.id="wbb";b.className="wbb";b.innerHTML="📖 Word bank";document.body.appendChild(b);
 const p=document.createElement("div");p.id="wbpanel";p.className="wbpanel";p.hidden=true;p.setAttribute("role","dialog");p.setAttribute("aria-label","Word bank");
 p.innerHTML=`<div class="wbin"><div class="wbhd"><h2>📖 Word bank</h2><button type="button" class="pbtn sm" id="wbx">Close ✕</button></div><div class="wbg">${CH.WORD_ORDER.map(card).join("")}</div></div>`;document.body.appendChild(p);
 const close=()=>{p.hidden=true;b.focus()};b.onclick=()=>{p.hidden=false;p.querySelector("#wbx").focus()};p.querySelector("#wbx").onclick=close;p.onclick=e=>{if(e.target===p)close()};addEventListener("keydown",e=>{if(e.key==="Escape"&&!p.hidden)close()})};
})();
