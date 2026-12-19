/* Biology (on-level) The Cell Cycle: page frame, sequential unlock, teacher bypass, word bank.
   Needs /assets/bvl.js, art.js and core.js (this folder) first. */
(function(){
const CH=window.CH=window.CH||{};
CH.HOME="/iv/bio/cc-exp.html";CH.GID="iv/bio/cc-exp";CH.REL="2026-12-08";
CH.PARTS=[
 {id:"p1",u:"/iv/bio/cc-exp/p1.html",t:"Part 1: Inside Jamie's Colon",sub:"Zoom into the colon lining. Watch new cells replace old ones that die.",c:"#b5338a"},
 {id:"p2",u:"/iv/bio/cc-exp/p2.html",t:"Part 2: Around the Cell Cycle",sub:"Follow one cell through G1, S, G2 and M until it becomes two cells.",c:"#3a56a8"},
 {id:"p3",u:"/iv/bio/cc-exp/p3.html",t:"Part 3: Checkpoints",sub:"Be the gatekeeper. Decide GO or STOP for each cell.",c:"#2f8f83"},
 {id:"p4",u:"/iv/bio/cc-exp/p4.html",t:"Part 4: Not All Cells Divide Equally",sub:"Compare how long different cells live, and meet G0.",c:"#c0762b"},
 {id:"p5",u:"/iv/bio/cc-exp/p5.html",t:"Part 5: Jamie's Story, Under the Microscope",sub:"Count dividing and dying cells in Jamie's polyp.",c:"#8d2f4f"},
 {id:"p6",u:"/iv/bio/cc-exp/p6.html",t:"Part 6: Summary",sub:"Show what you learned and download your PDF.",c:"#7a5bb5"}];
CH.TITLE="The Cell Cycle";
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
 colon:svg('<path d="M12,40 V14 Q12,8 18,8 H32 Q38,8 38,14 V36 Q38,40 32,41" fill="none" stroke="#b44a5c" stroke-width="7" stroke-linecap="round"/><path d="M12,40 V14 Q12,8 18,8 H32 Q38,8 38,14 V36 Q38,40 32,41" fill="none" stroke="#e98fa0" stroke-width="3.5" stroke-linecap="round"/>'),
 crypt:svg('<rect width="48" height="48" rx="8" fill="#f7d6c6"/><path d="M16,0 V34 A8,8 0 0 0 32,34 V0Z" fill="#fffaf5" stroke="#c0603a" stroke-width="2"/><circle cx="20" cy="36" r="3" fill="#8a5bc8"/><circle cx="28" cy="36" r="3" fill="#8a5bc8"/><circle cx="19" cy="24" r="3" fill="#f2a28a"/><circle cx="29" cy="14" r="3" fill="#f2a28a"/>'),
 div:svg('<path d="M24,10 C18,4 4,6 4,24 C4,42 18,44 24,38 C30,44 44,42 44,24 C44,6 30,4 24,10Z" fill="#fde6d8" stroke="#c0603a" stroke-width="3"/><circle cx="14" cy="24" r="5" fill="#ece4ff" stroke="#6d4fb0" stroke-width="2"/><circle cx="34" cy="24" r="5" fill="#ece4ff" stroke="#6d4fb0" stroke-width="2"/>'),
 apop:svg('<circle cx="24" cy="24" r="12" fill="#d9c8d0" stroke="#8d7c86" stroke-width="2" stroke-dasharray="4 3"/><circle cx="8" cy="12" r="4" fill="#c7b5bf"/><circle cx="40" cy="10" r="4" fill="#c7b5bf"/><circle cx="42" cy="38" r="4" fill="#c7b5bf"/><circle cx="8" cy="38" r="4" fill="#c7b5bf"/><path d="M14,18 l-5,-5 M34,18 l5,-5 M34,30 l5,5 M14,30 l-5,5" stroke="#8d7c86" stroke-width="2"/>'),
 homeo:svg('<path d="M24 8v30M10 38h28" stroke="#5a4a7a" stroke-width="3" stroke-linecap="round"/><path d="M8 14h32" stroke="#5a4a7a" stroke-width="3" stroke-linecap="round"/><path d="M8 14l-5 11h10zM40 14l-5 11h10z" fill="#f2c94c" stroke="#b8860b" stroke-width="1.5"/><circle cx="24" cy="8" r="3" fill="#5a4a7a"/>'),
 dna:svg('<path d="M14,4 C34,14 14,34 34,44 M34,4 C14,14 34,34 14,44" fill="none" stroke="#3a63c8" stroke-width="3"/><path d="M18,10 h12 M16,18 h16 M17,30 h14 M18,38 h12" stroke="#d0453a" stroke-width="2.5"/>'),
 org:svg('<g transform="translate(24 24)"><ellipse rx="18" ry="10" fill="#f6c46a" stroke="#a8711c" stroke-width="2.5"/><path d="M-12,0 q3,-6 6,0 t6,0 t6,0 t6,0" fill="none" stroke="#a8711c" stroke-width="2"/></g>'),
 check:svg('<rect x="6" y="6" width="36" height="36" rx="8" fill="#fff" stroke="#2f8f83" stroke-width="3"/><path d="M14 25l7 7 13-15" stroke="#14803f" stroke-width="4" fill="none" stroke-linecap="round"/>'),
 g0:svg('<circle cx="24" cy="24" r="18" fill="#fff" stroke="#1c2140" stroke-width="3" stroke-dasharray="6 4"/><text x="24" y="31" text-anchor="middle" font-size="18" font-weight="800" fill="#1c2140" font-family="Open Sans,sans-serif">G0</text>'),
 polyp:svg('<rect width="48" height="48" rx="8" fill="#fff4cc"/><path d="M0,34 H14 Q16,16 24,16 Q32,16 34,34 H48 V48 H0Z" fill="#f7d6c6" stroke="#c0603a" stroke-width="2"/><circle cx="20" cy="26" r="2.5" fill="#8a5bc8"/><circle cx="27" cy="24" r="2.5" fill="#8a5bc8"/><circle cx="24" cy="31" r="2.5" fill="#8a5bc8"/>'),
 cancer:svg('<circle cx="24" cy="24" r="20" fill="#fbe3e6" stroke="#8d2f4f" stroke-width="2"/>'+[[16,18],[26,14],[32,24],[22,26],[14,30],[28,33],[20,36]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#d77a9a" stroke="#8d2f4f" stroke-width="1.5"/>`).join("")),
 cycle:W1(null),g1:W1(["G1"]),s:W1(["S"]),g2:W1(["G2"]),m:W1(["M"]),mit:W1(["M"]),cyto:svg('<path d="M24,12 C18,4 4,6 4,24 C4,42 18,44 24,36 C30,44 44,42 44,24 C44,6 30,4 24,12Z" fill="#fde6d8" stroke="#c0603a" stroke-width="3"/><path d="M24,4 v8 M24,44 v-8" stroke="#1c2140" stroke-width="2.5"/>'),inter:W1(["G1","S","G2"])};
CH.pic=k=>PIC[k]||"";
/* t = word, d = simple meaning, p = picture key */
CH.WORDS={
 cell:{t:"Cell",d:"The smallest living part of a living thing. Your body is made of trillions of cells.",p:"cell"},
 colon:{t:"Colon (large intestine)",d:"The tube after your small intestine. Its lining cells take in water.",p:"colon"},
 crypt:{t:"Crypt",d:"A tiny pocket in the colon lining. New cells are made at the bottom of each crypt.",p:"crypt"},
 polyp:{t:"Polyp",d:"A small bump of extra cells growing on the inside wall of the colon.",p:"polyp"},
 homeo:{t:"Homeostasis",d:"Keeping conditions inside steady. In the colon, the number of cells stays steady.",p:"homeo"},
 div:{t:"Cell division",d:"One cell splits to make two new cells.",p:"div"},
 apop:{t:"Apoptosis",d:"Planned cell death. Old, damaged or worn-out cells die on purpose. Memory clue: a cell POPS.",p:"apop"},
 cycle:{t:"Cell cycle",d:"The circle of steps a cell goes through: grow, copy its DNA, grow more, then divide.",p:"cycle"},
 g1:{t:"G1 (Gap 1)",d:"The cell does its normal job, grows, and makes more organelles. Cells spend the most time here.",p:"g1"},
 s:{t:"S (Synthesis)",d:"The cell copies its DNA. Synthesis means to make.",p:"s"},
 g2:{t:"G2 (Gap 2)",d:"More growth. The cell makes sure it has enough organelles to share.",p:"g2"},
 m:{t:"M (Mitosis)",d:"Cell division. Mitosis splits the nucleus and DNA, then cytokinesis splits the rest. 1 cell → 2 cells.",p:"m"},
 mit:{t:"Mitosis",d:"Dividing the nucleus and the DNA into two.",p:"mit"},
 cyto:{t:"Cytokinesis",d:"Dividing the cytoplasm and the membrane. The cell pinches into two cells.",p:"cyto"},
 inter:{t:"Interphase",d:"G1, S and G2 together. The cell is getting ready to divide.",p:"inter"},
 dna:{t:"DNA",d:"The instructions for the cell. It is kept in the nucleus.",p:"dna"},
 org:{t:"Organelle",d:"A tiny part inside a cell with its own job, like a mitochondrion.",p:"org"},
 check:{t:"Checkpoint",d:"A gatekeeper in the cell cycle. The cell is checked before it can GO to the next phase.",p:"check"},
 g0:{t:"G0 (resting)",d:"The cell does its job but is NOT getting ready to divide. Some cells come back out; some never do.",p:"g0"},
 cancer:{t:"Cancer",d:"A disease of cells that keep dividing and do not die by apoptosis when they should.",p:"cancer"}};
CH.WORD_ORDER=["cell","colon","crypt","polyp","homeo","div","apop","cycle","g1","s","g2","m","mit","cyto","inter","dna","org","check","g0","cancer"];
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
