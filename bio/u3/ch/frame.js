/* Biology (on-level) Cellular Homeostasis: page frame, sequential unlock, teacher bypass, word bank.
   Needs /assets/bvl.js, /u3/ch/gfx.js and /bio/u3/ch/core.js first. */
(function(){
const CH=window.CH=window.CH||{};
CH.HOME="/bio/u3/ch.html";CH.GID="bio/u3/ch";CH.REL="2026-11-30";CH.EY="Biology · Unit 3";
CH.PARTS=[
 {id:"p1",u:"/bio/u3/ch/p1.html",t:"Part 1: The Cell Membrane",sub:"Learn what homeostasis means and how the membrane works like a gatekeeper.",c:"#3a56a8"},
 {id:"p2",u:"/bio/u3/ch/p2.html",t:"Part 2: Passive Transport",sub:"Watch molecules move from more to less. No energy needed.",c:"#2f8f83"},
 {id:"p3",u:"/bio/u3/ch/p3.html",t:"Part 3: Active Transport",sub:"See a pump use energy to move molecules the hard way.",c:"#c0762b"},
 {id:"p4",u:"/bio/u3/ch/p4.html",t:"Summary",sub:"Show what you learned and download your PDF.",c:"#7a5bb5"}];
CH.TITLE="Cellular Homeostasis";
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
 const hdr=`<header class="ph"><a href="${CH.HOME}">← Back to lesson home</a><div class="ey">${CH.EY}</div><h1>${P.t}</h1>${cfg.q?`<p class="sq">${cfg.q}</p>`:""}</header>`;
 const foot=`<div class="foot"><input id="tc" type="password" placeholder="code" aria-label="Teacher code" hidden><span id="tg" role="button" tabindex="0" aria-label="Teacher options">⚙</span></div><div class="toast" id="toast" hidden></div>`;
 const notin=`<div id="notin" class="info" hidden><b>Not signed in.</b> You can try the activity, but your answers will not be saved and you cannot make a PDF. <a href="/home.html?d=bio">Sign in on the home page</a>.</div>`;
 document.getElementById("shell").innerHTML=`<div class="wrap">`+hdr+notin+`<div id="wbtop"></div><main id="pg"></main>`+foot+`</div>`;
 if(window.BVL&&!BVL.user())document.getElementById("notin").hidden=false;
 CH.teacherKeys();
 if(cfg.words)CH.wordBox(document.getElementById("wbtop"),cfg.words);
 CH.wordBtn();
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
const heads=(y,c)=>[6,15,24,33,42].map(x=>`<circle cx="${x}" cy="${y}" r="4" fill="${c}"/>`).join("");
const PIC={
 homeo:svg('<path d="M24 8v30M10 38h28" stroke="#5a4a7a" stroke-width="3" stroke-linecap="round"/><path d="M8 14h32" stroke="#5a4a7a" stroke-width="3" stroke-linecap="round"/><path d="M8 14l-5 11h10zM40 14l-5 11h10z" fill="#f2c94c" stroke="#b8860b" stroke-width="1.5"/><circle cx="24" cy="8" r="3" fill="#5a4a7a"/>'),
 mem:svg('<rect width="48" height="48" rx="8" fill="#fff1d6"/><rect y="24" width="48" height="24" fill="#f9d9e0"/>'+heads(16,"#3a56a8")+heads(32,"#3a56a8")+[6,15,24,33,42].map(x=>`<path d="M${x-1} 19v9M${x+1} 19v9" stroke="#e0a000" stroke-width="1.4"/>`).join("")),
 out:svg('<rect width="48" height="48" rx="8" fill="#fff1d6"/><path d="M0 34h48" stroke="#3a56a8" stroke-width="5"/><path d="M24 26V8M17 15l7-7 7 7" stroke="#241a38" stroke-width="3" fill="none" stroke-linecap="round"/>'),
 ins:svg('<rect width="48" height="48" rx="8" fill="#f9d9e0"/><path d="M0 14h48" stroke="#3a56a8" stroke-width="5"/><path d="M24 22v18M17 33l7 7 7-7" stroke="#241a38" stroke-width="3" fill="none" stroke-linecap="round"/>'),
 conc:svg('<rect x="2" y="8" width="20" height="32" rx="4" fill="#eef2fc" stroke="#3a56a8" stroke-width="2"/><rect x="26" y="8" width="20" height="32" rx="4" fill="#eef2fc" stroke="#3a56a8" stroke-width="2"/>'+[[7,14],[15,16],[10,22],[17,26],[7,30],[13,35],[18,33],[8,19]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="#e53935"/>`).join("")+'<circle cx="36" cy="24" r="2.6" fill="#e53935"/>'),
 diff:svg([[6,14],[10,22],[6,30],[12,34],[12,12]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#e53935"/>`).join("")+'<path d="M18 24h12M25 18l6 6-6 6" stroke="#241a38" stroke-width="3" fill="none" stroke-linecap="round"/>'+[[38,10],[44,24],[36,38]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#e53935"/>`).join("")),
 osm:svg('<path d="M14 6C8 16 4 21 4 26a10 10 0 0 0 20 0c0-5-4-10-10-20z" fill="#4aa3df"/><path d="M26 26h10M32 20l6 6-6 6" stroke="#241a38" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="43" cy="18" r="3.5" fill="#8e6bd1"/><circle cx="43" cy="32" r="3.5" fill="#8e6bd1"/>'),
 door:svg('<rect width="48" height="48" rx="8" fill="#fff1d6"/><rect y="28" width="48" height="20" fill="#f9d9e0"/>'+heads(18,"#3a56a8").replace(/<circle cx="(15|24|33)"[^>]*\/>/g,"")+heads(30,"#3a56a8").replace(/<circle cx="(15|24|33)"[^>]*\/>/g,"")+'<rect x="12" y="10" width="10" height="28" rx="4" fill="#6f8fd8" stroke="#38539a" stroke-width="2"/><rect x="26" y="10" width="10" height="28" rx="4" fill="#6f8fd8" stroke="#38539a" stroke-width="2"/><rect x="22" y="11" width="4" height="26" fill="#b4e1ff"/>'),
 pas:svg('<path d="M4 12L44 40" stroke="#6a647a" stroke-width="3"/><circle cx="14" cy="13" r="6" fill="#2f8f83"/><path d="M24 30l10 5" stroke="#2f8f83" stroke-width="3" stroke-linecap="round"/>'),
 act:svg('<path d="M4 40L44 12" stroke="#6a647a" stroke-width="3"/><circle cx="16" cy="25" r="6" fill="#c0762b"/><path d="M33 34l-4 7h5l-3 6" stroke="#e0a000" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 30l5-3" stroke="#c0762b" stroke-width="3" stroke-linecap="round"/>'),
 pump:svg('<rect width="48" height="48" rx="8" fill="#f9d9e0"/><rect y="28" width="48" height="20" fill="#f6b8c0"/><rect x="12" y="10" width="24" height="30" rx="7" fill="#e5a24a" stroke="#9a5f0e" stroke-width="2"/><path d="M24 15v20M19 30l5 5 5-5" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>')
};
CH.pic=k=>PIC[k]||(window.G&&G.NAMES[k]?`<img alt="" width="44" height="44" src="${G.icon(k,48)}">`:"");
/* t = word, d = simple meaning, p = picture key */
CH.WORDS={
 homeo:{t:"Homeostasis",d:"Keeping conditions inside a cell (or body) steady, even when things outside change.",p:"homeo"},
 mem:{t:"Cell membrane",d:"The thin layer around every cell. It controls what goes in and what comes out.",p:"mem"},
 bilayer:{t:"Phospholipid bilayer",d:"The two layers of molecules that make up most of the cell membrane.",p:"mem"},
 out:{t:"Outside the cell",d:"The watery space around the cell.",p:"out"},
 ins:{t:"Inside the cell",d:"The watery space inside the cell (the cytoplasm).",p:"ins"},
 selp:{t:"Selectively permeable",d:"Choosy. The membrane lets some things in and keeps other things out.",p:"door"},
 door:{t:"Protein channel",d:"A protein in the membrane that works like a door. It helps big molecules get through.",p:"door"},
 conc:{t:"Concentration",d:"How much of something is in one place. More molecules packed in = higher concentration.",p:"conc"},
 diff:{t:"Diffusion",d:"Molecules spread out. They move from where there are MORE to where there are FEWER.",p:"diff"},
 osm:{t:"Osmosis",d:"Diffusion of water across a membrane. Water moves toward the side with more solute.",p:"osm"},
 sol:{t:"Solute",d:"Stuff dissolved in water, like salt or sugar.",p:"sol"},
 pas:{t:"Passive transport",d:"Moving molecules from more to less. Like rolling downhill: NO energy needed.",p:"pas"},
 act:{t:"Active transport",d:"Moving molecules from less to more. Like pushing uphill: it NEEDS energy.",p:"act"},
 atp:{t:"ATP",d:"The energy molecule the cell uses to do work.",p:"atp"},
 pump:{t:"Pump",d:"A protein in the membrane that uses ATP to push molecules the hard way.",p:"pump"},
 o2:{t:"Oxygen (O₂)",d:"A small molecule cells need. It can slip right through the membrane.",p:"o2"},
 glu:{t:"Glucose",d:"A sugar the cell uses for energy. It is too big to slip through, so it needs a protein channel.",p:"glu"},
 h2o:{t:"Water (H₂O)",d:"Water moves into and out of cells by osmosis.",p:"h2o"},
 na:{t:"Sodium (Na⁺)",d:"An ion. The pump pushes it OUT of the cell.",p:"na"},
 k:{t:"Potassium (K⁺)",d:"An ion. The pump pulls it INTO the cell.",p:"k"}};
CH.WORD_ORDER=["homeo","mem","bilayer","out","ins","selp","door","conc","diff","osm","sol","pas","act","atp","pump","o2","glu","h2o","na","k"];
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
