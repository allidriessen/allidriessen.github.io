/* Biology (on-level) A Day in the Life of a Cell: page frame, sequential unlock, teacher bypass, word bank,
   observation widgets (watch list, "I notice" picker) and the amoeba scene controls.
   Needs /assets/bvl.js, /iv/hon/ch-exp/gfx.js, /iv/bio/ch-exp/core.js (with window.LAB_KEY set) and /iv/bio/life-exp/cell.js first. */
(function(){
const CH=window.CH=window.CH||{};
CH.HOME="/iv/bio/life-exp.html";CH.GID="iv/bio/life-exp";CH.REL="2026-11-30";CH.EY="Biology · Unit 3";
CH.PARTS=[
 {id:"p1",u:"/iv/bio/life-exp/p1.html",t:"Part 1: Meet the Cell",sub:"Look at a drop of pond water under a microscope. What do you notice?",c:"#3a56a8"},
 {id:"p2",u:"/iv/bio/life-exp/p2.html",t:"Part 2: Eating for Energy",sub:"Watch the cell find food, eat it and digest it.",c:"#2f8f83"},
 {id:"p3",u:"/iv/bio/life-exp/p3.html",t:"Part 3: Reacting to the Environment",sub:"Add salt, food or a poke. How does the cell react?",c:"#c0762b"},
 {id:"p4",u:"/iv/bio/life-exp/p4.html",t:"Part 4: Getting Rid of Waste",sub:"See how the cell gets rid of leftovers and extra water.",c:"#b5338a"},
 {id:"p5",u:"/iv/bio/life-exp/p5.html",t:"Part 5: Growing and Summary",sub:"Watch the cell grow and divide. Then download your PDF.",c:"#7a5bb5"}];
CH.TITLE="A Day in the Life of a Cell";
const TCODE=()=>(window.BVL_CFG&&BVL_CFG.teacherCode)||"teacher";
CH.teach=()=>!!(window.BVL&&BVL.preview);
CH.open=i=>i===0||CH.teach()||!!(LAB.D.done[CH.PARTS[i-1].id]);
CH.idx=id=>CH.PARTS.findIndex(p=>p.id===id);
CH.gate=i=>{document.body.innerHTML='<div class="gate"><h1>Finish the part before this one</h1><p>Do the parts in order. Finish <b>'+CH.PARTS[i-1].t+'</b> first.</p><p><a href="'+CH.HOME+'">← Back to lesson home</a></p></div>';throw new Error("locked")};
CH.teacherKeys=()=>{const $=id=>document.getElementById(id);
 $("tg").onclick=()=>{if(CH.teach())return;const e=$("tc");e.hidden=!e.hidden;if(!e.hidden)e.focus()};
 $("tc").onkeydown=e=>{if(e.key==="Enter"){if(e.target.value===TCODE()){try{sessionStorage.setItem("bvl:preview","1")}catch(x){}BVL.preview=true;e.target.hidden=true;LAB.flash("Teacher mode: next buttons unlocked");CH.sync&&CH.sync()}else{e.target.value="";LAB.flash("Incorrect code")}}}};
CH.finishPart=id=>{LAB.finish(id);LAB.flash("Part complete! Your work is saved.");CH.sync&&CH.sync()};
CH.nav=(host,id,o)=>{o=o||{};const i=CH.idx(id),next=CH.PARTS[i+1];
 const w=document.createElement("div");w.className="navrow";
 w.innerHTML=`<a class="pbtn ghost" href="${CH.HOME}" style="text-decoration:none;display:inline-flex;align-items:center">← Back to lesson home</a><span class="fb" id="navfb" style="align-self:center"></span>${next?`<button type="button" class="pbtn" id="nxb" disabled>${o.label||"Next: "+next.t+" →"}</button>`:""}`;
 host.appendChild(w);const b=w.querySelector("#nxb");if(!b)return w;
 CH.sync=()=>{const ok=!!LAB.D.done[id]||CH.teach();b.disabled=!ok;w.querySelector("#navfb").textContent=ok?"":(o.hint||"Answer every question to unlock the next part.")};
 b.onclick=()=>{location.href=next.u};CH.sync();return w};

/* ---------- word bank ---------- */
const svg=b=>`<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">${b}</svg>`;
const AM='<path d="M24 6c6 0 7 6 12 6s8 5 6 10-1 8 2 11-3 9-9 7-8 4-13 2-11-1-12-7 2-9-1-13 0-10 6-11 3-5 9-5z" fill="#dbe6f3" stroke="#4f63a0" stroke-width="2.5"/>';
const NUC='<circle cx="22" cy="24" r="6" fill="#a9b3e0" stroke="#3f4d8f" stroke-width="2"/><circle cx="23" cy="23" r="2" fill="#3f4d8f"/>';
const PIC={
 amoeba:svg(AM+NUC),
 uni:svg('<circle cx="24" cy="24" r="17" fill="#dbe6f3" stroke="#4f63a0" stroke-width="2.5"/><text x="24" y="31" text-anchor="middle" font-size="20" font-weight="800" fill="#3f4d8f">1</text>'),
 org:svg('<circle cx="14" cy="16" r="8" fill="#9ad08a" stroke="#2f6b25" stroke-width="2"/><path d="M30 40c0-10 4-16 12-18-3 7-6 12-12 18z" fill="#62b04f"/><circle cx="18" cy="35" r="7" fill="#dbe6f3" stroke="#4f63a0" stroke-width="2"/><path d="M30 10l4 4 6-8" stroke="#c0762b" stroke-width="3" fill="none"/>'),
 obs:svg('<circle cx="20" cy="20" r="12" fill="#eef6ff" stroke="#3a56a8" stroke-width="3.5"/><path d="M29 29l12 12" stroke="#3a56a8" stroke-width="5" stroke-linecap="round"/><circle cx="17" cy="17" r="3" fill="#fff"/>'),
 mem:svg(AM.replace('stroke-width="2.5"','stroke-width="5"').replace("#4f63a0","#3a56a8")),
 nuc:svg('<circle cx="24" cy="24" r="16" fill="#dbe6f3"/>'+NUC.replace('r="6"','r="11"').replace('r="2"','r="4"')),
 cyto:svg('<circle cx="24" cy="24" r="18" fill="#dbe6f3" stroke="#4f63a0" stroke-width="2"/>'+[[14,18],[30,14],[20,30],[33,28],[25,22],[15,27],[28,36]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2" fill="#6b7fb0"/>`).join("")),
 pod:svg('<path d="M8 30c0-9 6-14 13-12 4-8 14-10 20-6 2 2 1 5-2 6-6 2-9 6-9 12 0 6-6 9-12 8S8 36 8 30z" fill="#dbe6f3" stroke="#4f63a0" stroke-width="2.5"/><path d="M33 8l6 2-2 6" stroke="#c0762b" stroke-width="2.5" fill="none"/>'),
 fvac:svg('<circle cx="24" cy="24" r="18" fill="#dbe6f3" stroke="#4f63a0" stroke-width="2"/><circle cx="24" cy="24" r="10" fill="#cde8ff" stroke="#6f93c2" stroke-width="2"/><ellipse cx="24" cy="24" rx="6" ry="4" fill="#62b04f" stroke="#2f6b25" stroke-width="1.5"/>'),
 digest:svg('<ellipse cx="12" cy="24" rx="8" ry="6" fill="#62b04f" stroke="#2f6b25" stroke-width="1.5"/><path d="M22 24h6M25 20l4 4-4 4" stroke="#241a38" stroke-width="2.5" fill="none"/><ellipse cx="37" cy="24" rx="3.5" ry="2.5" fill="#8d7a3e"/><path d="M38 10l2 4 4 1-4 2-1 4-2-4-4-1 4-2z" fill="#f5b700"/>'),
 energy:svg('<path d="M27 4L10 27h11l-3 17 18-24H25z" fill="#f5b700" stroke="#b57d0b" stroke-width="2" stroke-linejoin="round"/>'),
 env:svg('<circle cx="24" cy="24" r="20" fill="#e6f2e1"/><circle cx="24" cy="25" r="8" fill="#dbe6f3" stroke="#4f63a0" stroke-width="2"/><ellipse cx="9" cy="14" rx="4" ry="3" fill="#62b04f"/><rect x="34" y="10" width="6" height="6" fill="#fff" stroke="#8a93b3"/><path d="M10 38q4-3 8 0" stroke="#3d97d6" stroke-width="2" fill="none"/>'),
 resp:svg('<rect x="6" y="18" width="7" height="7" fill="#fff" stroke="#8a93b3" stroke-width="1.5"/><circle cx="30" cy="24" r="9" fill="#dbe6f3" stroke="#4f63a0" stroke-width="2"/><path d="M38 24h7M42 20l4 4-4 4" stroke="#c0392b" stroke-width="2.5" fill="none"/>'),
 waste:svg('<circle cx="18" cy="24" r="14" fill="#dbe6f3" stroke="#4f63a0" stroke-width="2"/>'+[[36,22],[40,26],[37,29]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="#6b5226"/>`).join("")+'<path d="M26 24h6" stroke="#241a38" stroke-width="2"/>'),
 cv:svg('<circle cx="24" cy="24" r="18" fill="#dbe6f3" stroke="#4f63a0" stroke-width="2"/><circle cx="26" cy="22" r="7" fill="#afe2ff" stroke="#3d97d6" stroke-width="2"/>'+[0,1,2,3,4,5].map(i=>{const a=i/6*6.283;return`<path d="M${26+Math.cos(a)*9} ${22+Math.sin(a)*9}L${26+Math.cos(a)*13} ${22+Math.sin(a)*13}" stroke="#3d97d6" stroke-width="1.5"/>`}).join("")+'<circle cx="43" cy="12" r="2" fill="#3d97d6"/><circle cx="45" cy="18" r="2" fill="#3d97d6"/>'),
 divide:svg('<circle cx="15" cy="24" r="11" fill="#dbe6f3" stroke="#4f63a0" stroke-width="2"/><circle cx="33" cy="24" r="11" fill="#dbe6f3" stroke="#4f63a0" stroke-width="2"/><circle cx="15" cy="24" r="3.5" fill="#a9b3e0" stroke="#3f4d8f"/><circle cx="33" cy="24" r="3.5" fill="#a9b3e0" stroke="#3f4d8f"/>'),
 homeo:svg('<path d="M24 8v30M10 38h28" stroke="#5a4a7a" stroke-width="3" stroke-linecap="round"/><path d="M8 14h32" stroke="#5a4a7a" stroke-width="3" stroke-linecap="round"/><path d="M8 14l-5 11h10zM40 14l-5 11h10z" fill="#f2c94c" stroke="#b8860b" stroke-width="1.5"/><circle cx="24" cy="8" r="3" fill="#5a4a7a"/>')
};
CH.pic=k=>PIC[k]||"";
CH.WORDS={
 obs:{t:"Observation",d:"Something you notice by watching closely, like \"it changed shape.\"",p:"obs"},
 org:{t:"Organism",d:"Any living thing.",p:"org"},
 amoeba:{t:"Amoeba (uh-MEE-buh)",d:"A tiny living thing made of just one cell. It lives in pond water.",p:"amoeba"},
 uni:{t:"Unicellular",d:"Made of only one cell. (uni = one)",p:"uni"},
 mem:{t:"Cell membrane",d:"The thin edge around the cell. It controls what goes in and out.",p:"mem"},
 nuc:{t:"Nucleus",d:"The control center of the cell. It holds the cell's DNA.",p:"nuc"},
 cyto:{t:"Cytoplasm",d:"The jelly-like inside of the cell.",p:"cyto"},
 pod:{t:"Pseudopod (SOO-doh-pod)",d:"\"Fake foot.\" A part of the cell that reaches out to move or to grab food.",p:"pod"},
 energy:{t:"Energy",d:"What a cell needs to move, grow and do its jobs.",p:"energy"},
 fvac:{t:"Food vacuole",d:"A bubble inside the cell that holds food while it is digested.",p:"fvac"},
 digest:{t:"Digest",d:"To break food down so the cell can use it for energy.",p:"digest"},
 env:{t:"Environment",d:"Everything around the cell.",p:"env"},
 resp:{t:"Respond",d:"To react to a change in the environment.",p:"resp"},
 waste:{t:"Waste",d:"Leftovers the cell cannot use. The cell pushes them out.",p:"waste"},
 cv:{t:"Contractile vacuole",d:"A bubble that slowly fills with extra water, then squirts it out of the cell.",p:"cv"},
 divide:{t:"Cell division",d:"One cell splits to make two new cells.",p:"divide"},
 homeo:{t:"Homeostasis",d:"Keeping the inside of a cell steady: enough energy, the right amount of water, and no build-up of waste.",p:"homeo"}};
CH.WORD_ORDER=["obs","org","amoeba","uni","mem","nuc","cyto","pod","energy","fvac","digest","env","resp","waste","cv","divide","homeo"];
const card=k=>{const w=CH.WORDS[k];return`<div class="wbc" data-say>${LAB.spkB()}<div class="wbp">${CH.pic(w.p)}</div><div><b>${w.t}</b><span>${w.d}</span></div></div>`};
CH.wordBox=(host,keys,title)=>{const d=document.createElement("details");d.className="wbox";d.open=true;d.innerHTML=`<summary>📖 ${title||"Words for this part"}</summary><div class="wbg">${keys.map(card).join("")}</div>`;host.appendChild(d);return d};
CH.wordBtn=()=>{if(document.getElementById("wbb"))return;const b=document.createElement("button");b.type="button";b.id="wbb";b.className="wbb";b.innerHTML="📖 Word bank";document.body.appendChild(b);
 const p=document.createElement("div");p.id="wbpanel";p.className="wbpanel";p.hidden=true;p.setAttribute("role","dialog");p.setAttribute("aria-label","Word bank");
 p.innerHTML=`<div class="wbin"><div class="wbhd"><h2>📖 Word bank</h2><button type="button" class="pbtn sm" id="wbx">Close ✕</button></div><div class="wbg">${CH.WORD_ORDER.map(card).join("")}</div></div>`;document.body.appendChild(p);
 const close=()=>{p.hidden=true;b.focus()};b.onclick=()=>{p.hidden=false;p.querySelector("#wbx").focus()};p.querySelector("#wbx").onclick=close;p.onclick=e=>{if(e.target===p)close()};addEventListener("keydown",e=>{if(e.key==="Escape"&&!p.hidden)close()})};

/* ---------- "Watch for these" list: ticks itself when the simulation shows each event ---------- */
const WL=[];
CH.watch=(host,id,items)=>{const L=LAB,D=L.D,S=D.data["watch:"+id]||(D.data["watch:"+id]={});
 const w=document.createElement("div");w.className="watch";host.appendChild(w);
 const draw=()=>{const n=items.filter(i=>S[i.k]).length;w.innerHTML=`<div class="say">${L.spkB()}<b>👀 Watch for these.</b> Each one gets a check mark when you see it happen. <span class="wcnt">${n} of ${items.length} seen</span></div><ul>${items.map(i=>`<li class="${S[i.k]?"seen":""}"><span class="wbx" aria-hidden="true">${S[i.k]?"✓":""}</span>${i.t}${S[i.k]?' <span class="sr">(seen)</span>':""}</li>`).join("")}</ul>`};
 WL.push({items,S,draw});draw();return w};
CH.saw=k=>{let hit=null;WL.forEach(l=>{l.items.forEach(i=>{if(i.k===k&&!l.S[i.k]){l.S[i.k]=1;hit=i}});l.draw()});if(hit){LAB.save();LAB.flash("👀 You observed: "+hit.t)}};

/* ---------- "I notice" picker: an observation with no wrong answer; pick at least min ---------- */
CH.notice=(host,id,prompt,opts,min,o)=>{o=o||{};const L=LAB,D=L.D;L.reg(id,prompt,"(observation)",true);const st=D.mc[id];st.obs=1;st.picks=st.picks||[];
 const w=document.createElement("div");w.className="q notice";host.appendChild(w);
 const draw=()=>{w.innerHTML=`<p>${L.spkB()}${prompt} <span class="tag">Observation: no wrong answer</span></p><div class="opts">${opts.map((t,i)=>`<button type="button" class="opt nopt${st.picks.includes(i)?" sel":""}" data-i="${i}" aria-pressed="${st.picks.includes(i)}"><span class="nbx" aria-hidden="true">${st.picks.includes(i)?"✓":""}</span>${t}</button>`).join("")}</div><div class="czr"><button type="button" class="pbtn sm nsv">Save my observations</button><span class="fb" aria-live="polite">${st.d?"✓ Observations saved. You can change them any time.":""}</span></div>`;
  w.querySelectorAll(".nopt").forEach(b=>b.onclick=()=>{const i=+b.dataset.i,j=st.picks.indexOf(i);if(j>=0)st.picks.splice(j,1);else st.picks.push(i);st.picks.sort((a,b)=>a-b);if(st.d){st.pt=st.picks.map(i=>opts[i]).join("; ");if(st.picks.length<min)st.d=0}L.save();draw()});
  w.querySelector(".nsv").onclick=()=>{const fb=w.querySelector(".fb");if(st.picks.length<min){fb.className="fb bad";fb.textContent="Pick at least "+min+" things you noticed.";return}st.d=1;st.pt=st.picks.map(i=>L.strip(opts[i])).join("; ");L.save();draw();if(o.onSave)o.onSave()}};
 draw();return w};

/* ---------- amoeba scenes for the lab bench ---------- */
CH.BTN={
 labels:{label:(s,a)=>a.pond&&a.pond.labels?"🏷 Hide labels":"🏷 Show labels",fn:(s,a)=>{a.pond.labels=!a.pond.labels},on:(s,a)=>!!(a.pond&&a.pond.labels)},
 food:{label:"🟢 Add food",fn:(s,a)=>{for(let i=0;i<3;i++)a.pond.addFood()}},
 tool:(k,t)=>({label:t,fn:(s,a)=>{a.tool=a.tool===k?null:k;s.cv.style.cursor=a.tool?"crosshair":"default"},on:(s,a)=>a.tool===k}),
 grow:{label:"⏩ Fast-forward: grow and divide",fn:(s,a)=>{a.pond.grow()},dis:(s,a)=>!a.pond||a.pond.cells.some(c=>c.div)||a.pond.cells.length>1}};
CH.scene=o=>{const go=(s,a)=>{a.tool=null;s.cv.style.cursor="default";a.pond=new Pond(Object.assign({},o.pond,{on:k=>CH.saw(k)}));s.custom=(x,T)=>a.pond.frame(x,T)};
 return{title:o.title,note:o.note,start:go,reset:go,btns:o.btns||[],
  extra:(s,a)=>{const p=a.pond;if(!p)return"";const e=p.energy(),col=e>60?"#2f9e57":e>25?"#e0a000":"#c0392b";
   return`<div class="cstat"><div class="cnow"><b>What the cell is doing:</b> ${p.status()}</div><div class="ebar"><span>⚡ Energy</span><div class="etrk"><i style="width:${e}%;background:${col}"></i></div><b>${e}</b></div>${o.counts?`<div class="ccnt">${o.counts.map(c=>`<span>${c[1]}: <b>${p.cnt[c[0]]}</b></span>`).join("")}</div>`:""}</div>`}}};
/* tap the picture to use the chosen tool */
CH.tapHook=api=>{const c=api.sim.cv;c.addEventListener("pointerdown",e=>{if(!api.pond||!api.tool)return;const r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*Pond.W,py=(e.clientY-r.top)/r.height*Pond.H;
 const res=api.pond.tap(px,py,api.tool);if(res==="miss")LAB.flash("Tap right on the cell to poke it.");else if(!res)LAB.flash("Tap inside the circle of the microscope view.")})};
})();
