/* Vocabulary help: glossary data, highlighted words in an activity, tap-to-define bubble, read-aloud.
   Data comes from the master Google Sheet when /assets/vocab-data.js has its published CSV links, otherwise from the built-in copy there.
   Which activity highlights which words is set in the sheet (columns "Highlight in" / "Tap only in"), and the on/off switch per activity or part is the Settings tab.
   Nothing here touches students' saved answers: it only wraps words in the displayed text, and it is OFF for students until the Settings tab says "Visible to students: Yes". */
(function(){
if(window.VOC)return;
const V=window.VOC={},B=()=>window.BVL;
const D0=window.VOC_DATA||{csv:{},urls:{}};
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const norm=s=>String(s||"").trim().toLowerCase();
const KEY="bvl:vocab";
function csv(t){const rows=[];let r=[],c="",q=false;t=String(t||"").replace(/^﻿/,"");for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}else if(ch==='"')q=true;else if(ch===","){r.push(c);c=""}else if(ch==="\n"||ch==="\r"){if(ch==="\r"&&t[i+1]==="\n")i++;r.push(c);rows.push(r);r=[];c=""}else c+=ch}if(c||r.length){r.push(c);rows.push(r)}return rows.filter(r=>r.some(x=>x.trim()))}
const table=t=>{const rows=csv(t);if(rows.length<2)return[];const h=rows[0].map(norm);return rows.slice(1).map(r=>{const o={};h.forEach((k,i)=>o[k]=(r[i]||"").trim());return o})};
const list=s=>String(s||"").split(/[,;\n]/).map(norm).filter(Boolean);
/* ---------- data ---------- */
const PEND=[],HOOKS=[];
V.terms=[];V.settings=[];
/* One master table, one row per word. Style: Highlight, Tap only or Off (blank = Highlight for science words, Tap only for academic words). Honors definition blank = same as Definition.
   Only rows marked Approved are shown to students; a teacher in preview sees every row. */
/* Topic column: blank = every activity. eco, me, iv, evo or bs (body systems) (comma-separated for more than one) = only activities on those topics. Same in every course and on the public pages. */
const TOP={eco:/^eco/,me:/^(me$|matter)/,iv:/^(iv$|inherit)/,evo:/^evo/,bs:/^(bs$|body|human)/};
const topicList=v=>{const out=[];String(v||"").split(/[,;\n]/).forEach(x=>{x=x.trim().toLowerCase();if(!x)return;for(const k in TOP)if(TOP[k].test(x)&&out.indexOf(k)<0)out.push(k)});return out};
const buildTerms=t=>table(t).filter(o=>o.term).map((o,i)=>{const tier=String(o.tier).indexOf("3")>=0?3:2,base=o.term.replace(/\s*\([^)]*\)\s*/g," ").trim(),sy=norm(o.style);
 return{i,t:o.term,base,tier,style:/tap/.test(sy)?"tap":(/off|none/.test(sy)?"off":(/high/.test(sy)?"hl":(tier===3?"hl":"tap"))),d:o.definition,dh:o["honors definition"]||"",r:o.respelling,s:o["say it like"],unit:"",ok:/^(y|true|1|approved)/i.test(o.approved||""),
  forms:[base].concat(String(o["also matches"]||"").split(/[,;\n]/).map(x=>x.trim()).filter(Boolean)),skip:list(o["skip in"]),
  tops:topicList(o.topic||o.unit),cs:/[0-9]/.test(base)||(base===base.toUpperCase()&&/[A-Z]/.test(base))}});
const buildSettings=t=>table(t).filter(o=>o.activity).map(o=>({act:norm(o.activity),part:norm(o.part),mode:/tap only/i.test(o.mode)?"tap":(/off/i.test(o.mode)||!o.mode?"off":"on"),students:/^(y|true|1)/i.test(o["visible to students"]||""),later:/none|off|no/i.test(o["later uses"]||"")?"none":"underline"}));
const cached=k=>{try{return localStorage.getItem("bvl:voc:"+k)}catch(e){return null}};
V.load=()=>{const c=D0.csv||{};V.terms=buildTerms(cached("glossary")||c.glossary);V.settings=buildSettings(cached("settings")||c.settings)};
V.load();
V.fetchSheets=cb=>{const u=D0.urls||{};let n=0,ch=false;["glossary","settings"].forEach(k=>{if(!u[k])return;n++;fetch(u[k],{cache:"no-store"}).then(r=>r.ok?r.text():Promise.reject()).then(t=>{if(csv(t).length<2)return;try{if(localStorage.getItem("bvl:voc:"+k)!==t){localStorage.setItem("bvl:voc:"+k,t);ch=true}}catch(e){}}).catch(()=>{}).then(()=>{if(--n===0&&ch){V.load();cb&&cb()}})})};
/* ---------- helpers ---------- */
const prev=()=>!!(B()&&B().preview);
const actName=a=>{const A=B()&&B().ACT;return norm(A&&A[a]&&A[a].name)};
const isAct=(item,act)=>item===norm(act)||(!!actName(act)&&item===actName(act));
V.setting=(act,part)=>{const pick=a=>a.find(s=>part&&s.part===norm(part))||a.find(s=>!s.part);
 return pick(V.settings.filter(s=>isAct(s.act,act)))||pick(V.settings.filter(s=>s.act==="all activities"))||{mode:"off",students:false,later:"underline"}};
V.onRefresh=f=>HOOKS.push(f);
V.glossaryPublic=lv=>V.settings.some(s=>s.act===(lv==="hon"?"glossary page: honors":"glossary page: concepts and biology")&&s.students);
V.glossaryOpen=lv=>prev()||V.glossaryPublic(lv);
V.level=c=>c==="hon"?"hon":"bio";
V.usable=t=>t.style!=="off"&&(prev()||t.ok);
V.def=(t,lv)=>(lv==="hon"&&t.dh)?t.dh:t.d;
const pref=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}};
const setPref=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}};
/* Students can switch science words (tier 3) and academic words (tier 2) on and off separately. An older all-off choice (off:true) counts as both off. */
V.tierOn=t=>{const p=pref();return !p.off&&!p["no"+t]};
V.on=()=>V.tierOn(2)||V.tierOn(3);
V.setTier=(t,on)=>{const p=pref();if(p.off){p.no2=true;p.no3=true;delete p.off}if(on)delete p["no"+t];else p["no"+t]=true;setPref(p)};
const TIER={2:"Academic word",3:"Science word"};V.tierName=t=>TIER[t];
/* ---------- speaking ---------- */
V.speak=(t,withDef,lv)=>{try{const sy=window.speechSynthesis;if(!sy)return;sy.cancel();const d=V.def(t,lv);const u=new SpeechSynthesisUtterance((t.s||t.base)+(withDef&&d?". "+d:""));u.lang="en-US";u.rate=.9;if(B()&&B().applyVoice)B().applyVoice(u);sy.speak(u)}catch(e){}};
/* ---------- style ---------- */
const CSS=`.vw{cursor:pointer;border-bottom:1.5px dotted rgba(70,80,130,.5);border-radius:3px;-webkit-tap-highlight-color:rgba(60,80,160,.15)}
.vw:focus-visible{outline:3px solid #3a56a8;outline-offset:1px}
.vw.hl.f{font-weight:700;padding:0 3px;margin:0 -1px}
.vw.hl.f.v2{padding:0 1px;margin:0}
.vw.hl.f.v2{background:rgba(255,200,40,.3);color:inherit;font-weight:inherit;border-bottom:1.5px solid #d9b44a}
.vw.hl.f.v3{background:#cde5ff;color:#1c2140;border-bottom:3px double #2a65bd}
.vlater-none .vw.hl:not(.f){border-bottom-color:transparent}
.vbub{position:absolute;z-index:99999;width:min(340px,calc(100vw - 16px));background:#fff;color:#1c2140;border:2px solid #3a56a8;border-radius:14px;box-shadow:0 10px 30px rgba(10,15,50,.35);padding:12px 14px;font:16px/1.45 'Open Sans',system-ui,sans-serif;text-align:left;font-weight:400}
.vbub .vt{font-weight:800;font-size:19px;line-height:1.2}.vbub .vr{font-style:italic;color:#4a527a;margin-left:6px;font-size:16px}
.vbub .vk{display:inline-block;margin:6px 0 4px;font-size:12px;font-weight:700;border-radius:999px;padding:2px 9px;border:2px solid}
.vbub .vk.v2{background:#fff0a3;border-color:#c99700}.vbub .vk.v3{background:#cde5ff;border-color:#2a65bd}
.vbub p{margin:4px 0 8px}.vbub .vb{display:flex;gap:8px;flex-wrap:wrap}
.vbub button,.vbub a.vgl{font:700 14px 'Open Sans',system-ui,sans-serif;min-height:40px;padding:6px 12px;border-radius:10px;border:2px solid #3a56a8;background:#fff;color:#3a56a8;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
.vbub .vx{position:absolute;right:6px;top:4px;border:0;min-height:36px;min-width:36px;font-size:18px;background:transparent;padding:0}
.vtools{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0 2px;font:600 14px 'Open Sans',system-ui,sans-serif;color:#1c2140}
.vtools a,.vtools button{font:700 14px 'Open Sans',system-ui,sans-serif;min-height:38px;padding:5px 12px;border-radius:999px;border:2px solid #3a56a8;background:#fff;color:#3a56a8;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
.vtools .vlg{display:inline-flex;gap:6px;align-items:center;font-weight:600;font-size:13px}
.vtools .vlg i{color:#1c2140;font-style:normal;padding:0 5px;border-radius:3px;font-weight:700}
.vtools .vlg i.v2{color:inherit;background:rgba(255,200,40,.3);font-weight:600;border-bottom:1.5px solid #d9b44a}.vtools .vlg i.v3{background:#cde5ff;border-bottom:3px double #2a65bd}
.ph .vtools{color:#fff}.vtools .vpv{font-size:12px;background:#ece4ff;color:#4b2e83;border-radius:999px;padding:2px 9px}@media (prefers-color-scheme:dark){
.vw{border-bottom-color:rgba(200,210,245,.65)}
.vw.hl.f.v2{background:rgba(255,210,63,.22);color:inherit;border-bottom:1.5px solid #c9a227}
.vw.hl.f.v3{background:#1b4478;color:#e8f2ff;border-bottom:3px double #8bbcff}
.vtools .vlg i.v2{background:rgba(255,210,63,.14);color:inherit;font-weight:600;border-bottom:1.5px solid #c9a227}
.vtools .vlg i.v3{background:#1b4478;color:#e8f2ff;border-bottom:3px double #8bbcff}
}
`;
const addCss=()=>{if(document.getElementById("vocss"))return;const s=document.createElement("style");s.id="vocss";s.textContent=CSS;document.head.appendChild(s)}
V.css=addCss;
/* ---------- marking words in an activity page ---------- */
const SKIP="button,select,option,textarea,input,script,style,svg,a,summary,label,h1,.spk,.vw,.opt,.dcard,.dz,.dtray,.tag,.wbox,.wbpanel,.wbb,.pbtn,.vtools,.vbub,.toast,.foot,[data-novoc]";
const X=[];
function ctxFor(o){const lv=o.level||"bio",st=V.setting(o.act,o.part),act=[];
 let tp=String(o.act||"").split("/")[0].toLowerCase();try{const r=B()&&B().row&&B().row(o.act,o.level||"bio");if(r&&r.topic)tp=String(r.topic).toLowerCase()}catch(e){}tp=topicList(tp)[0]||null;
 V.terms.forEach(t=>{if(!V.usable(t)||t.skip.some(x=>isAct(x,o.act)))return;if(t.tops.length&&tp&&t.tops.indexOf(tp)<0)return;act.push({t,kind:(st.mode==="on"&&t.style==="hl")?"hl":"tap"})});
 const map={},src=[];
 act.forEach(a=>a.t.forms.forEach(f=>{const k=a.t.cs?f:norm(f);map[k]=a;src.push(f)}));
 src.sort((x,y)=>y.length-x.length);
 const re=src.length?new RegExp("(^|[^A-Za-z0-9_])("+src.map(f=>f.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/\s+/g,"\\s+")).join("|")+")(?:es|s)?(?![A-Za-z0-9_])","gi"):null;
 return{o,st,act,map,re,lv}}
function lookup(c,w){w=w.replace(/\s+/g," ");const tries=[w,w.replace(/es$/i,""),w.replace(/s$/i,"")];for(const x of tries){const a=c.map[x]||c.map[norm(x)];if(a&&(!a.t.cs||c.map[x]))return V.tierOn(a.t.tier)?a:null}return null}
function markText(c,tn){const s=tn.nodeValue;if(!c.re||!/[A-Za-z]/.test(s))return;c.re.lastIndex=0;let m,last=0,frag=null;
 while((m=c.re.exec(s))){const pre=m[1]||"",start=m.index+pre.length;let w=m[0].slice(pre.length);const a=lookup(c,w);if(!a)continue;
  if(!frag)frag=document.createDocumentFragment();
  if(start>last)frag.appendChild(document.createTextNode(s.slice(last,start)));
  const sp=document.createElement("span");sp.className="vw "+a.kind+" v"+a.t.tier;sp.dataset.k=a.t.i;sp.dataset.l=c.lv;sp.tabIndex=0;sp.setAttribute("role","button");sp.setAttribute("aria-label","Word help: "+a.t.t);sp.textContent=w;frag.appendChild(sp);last=start+w.length}
 if(frag){if(last<s.length)frag.appendChild(document.createTextNode(s.slice(last)));tn.parentNode.replaceChild(frag,tn)}}
function markIn(c,node){if(!node)return;if(node.nodeType===3){const p=node.parentElement;if(p&&!p.closest(SKIP))markText(c,node);return}
 if(node.nodeType!==1||node.closest(SKIP))return;const tw=document.createTreeWalker(node,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement&&!n.parentElement.closest(SKIP)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}),a=[];while(tw.nextNode())a.push(tw.currentNode);a.forEach(n=>markText(c,n))}
/* A word gets the full highlight only in the FIRST part (page) of an activity where it appears. We remember, per activity and per signed-in student, which part showed each word first, so later parts show only the subtle underline. */
const memKey=a=>{let u="";try{const cu=B()&&B().user&&B().user();u=cu?String(cu.id||cu.name||cu):""}catch(e){}if(B()&&B().preview)u+=":preview";return"bvl:vseen:"+a+":"+u};
const memGet=a=>{try{return JSON.parse(localStorage.getItem(memKey(a)))||{}}catch(e){return{}}};
function classify(c){const seen={},act=c.o.act||"",part=String(c.o.part||""),mem=memGet(act);let dirty=false;
 c.o.root.querySelectorAll(".vw").forEach(e=>{const hl=e.classList.contains("hl"),k0=e.dataset.k,k=(V.terms[+k0]&&V.terms[+k0].t.toLowerCase())||k0;let f=false;
  if(hl&&!seen[k]){if(mem[k]===undefined){mem[k]=part;dirty=true}f=(mem[k]===part)}
  e.classList.toggle("f",f);if(hl)seen[k]=1});
 if(dirty){try{localStorage.setItem(memKey(act),JSON.stringify(mem))}catch(e){}}}
function unmark(root){root.querySelectorAll(".vw").forEach(e=>{const p=e.parentNode;p.replaceChild(document.createTextNode(e.textContent),e);p.normalize()})}
function start(c){const root=c.o.root;if(!root)return;root.classList.toggle("vlater-none",c.st.later==="none");
 const run=()=>{markIn(c,root);classify(c)},rec=[];let tm;
 c.obs=new MutationObserver(r=>{rec.push.apply(rec,r);clearTimeout(tm);tm=setTimeout(flush,80)});
 const watch=()=>c.obs.observe(root,{childList:true,subtree:true,characterData:true});
 function flush(){c.obs.disconnect();const rs=rec.splice(0);const nodes=new Set();rs.forEach(r=>{if(r.type==="characterData"){if(r.target.parentNode)nodes.add(r.target)}else r.addedNodes.forEach(n=>nodes.add(n))});nodes.forEach(n=>{if(n.isConnected&&root.contains(n))markIn(c,n)});classify(c);watch()}
 c.stop=()=>{c.obs.disconnect();clearTimeout(tm);unmark(root)};
 c.run=()=>{c.obs.disconnect();run();watch()};c.run()}
/* ---------- the bubble ---------- */
let bub=null,bubFor=null;
V.closeBubble=()=>{if(bub){bub.remove();bub=null;try{speechSynthesis.cancel()}catch(e){}}bubFor=null};
V.openBubble=(el,t,lv)=>{if(bubFor===el){V.closeBubble();return}V.closeBubble();addCss();bubFor=el;
 const b=bub=document.createElement("div");b.className="vbub";b.setAttribute("role","dialog");b.setAttribute("aria-label","Word help: "+t.t);
 b.innerHTML=`<button type="button" class="vx" aria-label="Close">✕</button><div><span class="vt">${esc(t.t)}</span>${t.r?`<span class="vr">${esc(t.r)}</span>`:""}</div><span class="vk v${t.tier}">${TIER[t.tier]}</span>${t.ok?"":'<span class="vk" style="margin-left:6px;border-color:#8a4fa8;background:#ece4ff">Draft</span>'}<p>${esc(V.def(t,lv))}</p><div class="vb"><button type="button" class="vh">🔊 Hear it</button><a class="vgl" href="/glossary.html?c=${lv}&w=${encodeURIComponent(t.t)}" target="_blank" rel="noopener"><img src="/assets/gl/icon.png" alt="" width="22" height="22" style="display:inline-block;vertical-align:middle;margin-right:6px">Glossary</a></div>`;
 document.body.appendChild(b);
 const r=el.getBoundingClientRect(),sx=scrollX,sy=scrollY,w=b.offsetWidth,h=b.offsetHeight;
 let left=Math.max(8,Math.min(r.left+sx,sx+innerWidth-w-8)),top=r.bottom+sy+8;if(r.bottom+h+12>innerHeight&&r.top>h+12)top=r.top+sy-h-8;
 b.style.left=left+"px";b.style.top=top+"px";
 b.querySelector(".vx").onclick=V.closeBubble;b.querySelector(".vh").onclick=()=>V.speak(t,true)};
document.addEventListener("click",e=>{const w=e.target.closest&&e.target.closest(".vw");if(w){const t=V.terms[+w.dataset.k];if(t){e.preventDefault();V.openBubble(w,t,w.dataset.l)}return}if(bub&&!e.target.closest(".vbub"))V.closeBubble()},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape")V.closeBubble();else if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("vw")){e.preventDefault();e.target.click()}});
/* ---------- mount on an activity page: V.mount({act:"iv/bio/cc-exp", part:"p1", root:<element>, level:"bio"}) ---------- */
V.mount=o=>{const st=V.setting(o.act,o.part);const vis=!!(B()&&B().preview)||st.students;if(!vis||st.mode==="off"){if(!o.again)PEND.push(o);return}
 addCss();const c=ctxFor(o);X.push(c);if(V.on())start(c);
 /* tools row: glossary link, on/off switch and a small key */
 const host=o.host||document.querySelector("header.ph")||o.root;const bar=document.createElement("div");bar.className="vtools";
 bar.innerHTML=`<a href="/glossary.html?c=${c.lv}" target="_blank" rel="noopener"><img src="/assets/gl/icon.png" alt="" width="22" height="22" style="display:inline-block;vertical-align:middle;margin-right:6px">Glossary</a><button type="button" class="vsw" data-t="3"></button><button type="button" class="vsw" data-t="2"></button>${st.mode==="on"?'<span class="vlg">First time in this part: <i class="v2">academic word</i> <i class="v3">science word</i></span>':""}${B()&&B().preview&&!st.students?'<span class="vpv">Teacher preview: students do not see this yet</span>':""}`;
 host.appendChild(bar);
 const NM={3:"Science words",2:"Academic words"};
 const label=()=>bar.querySelectorAll(".vsw").forEach(b=>{const t=+b.dataset.t,on=V.tierOn(t);b.textContent=NM[t]+": "+(on?"On":"Off");b.setAttribute("aria-pressed",on)});label();
 bar.querySelectorAll(".vsw").forEach(b=>b.onclick=()=>{const t=+b.dataset.t;V.setTier(t,!V.tierOn(t));label();V.closeBubble();X.forEach(x=>{x.stop&&x.stop();if(V.on())start(x)})});
 return c};
V.refresh=()=>{X.forEach(c=>{c.stop&&c.stop();const n=ctxFor(c.o);Object.assign(c,n);if(V.on())start(c)});PEND.splice(0).forEach(o=>{o.again=1;V.mount(o)});HOOKS.forEach(f=>f())};
/* link or card on a class page / activity page */
V.mountLink=(host,level)=>{if(!host)return;if(!host.__h){host.__h=1;HOOKS.push(()=>V.mountLink(host,level))}host.innerHTML="";if(!V.glossaryOpen(level))return;addCss();host.innerHTML=`<a href="/glossary.html?c=${level}" style="font:700 17px 'Open Sans',system-ui,sans-serif;color:inherit"><img src="/assets/gl/icon.png" alt="" width="22" height="22" style="display:inline-block;vertical-align:middle;margin-right:6px">Glossary: science words and academic words</a>${B()&&B().preview&&!V.glossaryPublic(level)?'<span style="font-size:13px;opacity:.7"> (teacher preview)</span>':""}`};
V.mountBanner=(host,level)=>{if(!host)return;if(!host.__h){host.__h=1;HOOKS.push(()=>V.mountBanner(host,level))}host.innerHTML="";if(!V.glossaryOpen(level))return;
 if(!document.getElementById("glban-css")){const st=document.createElement("style");st.id="glban-css";st.textContent=".glban{position:relative;display:block;max-width:600px;margin:24px auto 0;border-radius:16px;overflow:hidden;text-decoration:none;color:#fff;background:#0d3a4a;box-shadow:0 2px 10px rgba(0,0,0,.25)}.glban img{display:block;width:100%;height:auto;min-height:90px;object-fit:cover}.glban .gt{position:absolute;left:clamp(14px,3.5vw,32px);top:50%;transform:translateY(-50%);max-width:52%}.glban b{display:block;font:800 clamp(18px,3.6vw,30px)/1.05 'Open Sans',system-ui,sans-serif;letter-spacing:.02em;text-shadow:0 1px 10px rgba(0,0,0,.45)}.glban span{display:block;margin-top:6px;font:600 clamp(11px,1.9vw,14px)/1.3 'Open Sans',system-ui,sans-serif;text-shadow:0 1px 8px rgba(0,0,0,.5)}.glban small{display:block;margin-top:4px;font-size:12px;opacity:.8}.glban:hover{box-shadow:0 4px 16px rgba(0,0,0,.35)}.glban:focus-visible{outline:4px solid #ffd23f;outline-offset:3px}";document.head.appendChild(st)}
 host.innerHTML=`<a class="glban" href="/glossary.html?c=${level}" aria-label="Open the glossary: science words and academic words"><img src="/assets/gl/banner.jpg" alt="" width="1200" height="300"><span class="gt"><b>Glossary</b><span>Science words and academic words</span>${B()&&B().preview&&!V.glossaryPublic(level)?"<small>(teacher preview)</small>":""}</span></a>`};
V.mountCard=(host,act,level)=>{if(!host)return;if(!host.__h){host.__h=1;HOOKS.push(()=>V.mountCard(host,act,level))}const st=V.setting(act,"");if(!((B()&&B().preview)||st.students)||st.mode==="off"){host.innerHTML="";return}
 const n=V.terms.filter(V.usable).length;
 host.innerHTML=`<div class="card" style="--c:#3a56a8"><div class="row"><div class="num" aria-hidden="true" style="background:none;box-shadow:none"><img src="/assets/gl/icon.png" alt="" width="44" height="44" style="display:block"></div><div><h2>Glossary</h2></div></div><p>${n} science and academic words, with how to say them and what they mean. Tap a highlighted word in any part for a quick meaning.</p><a class="go" href="/glossary.html?c=${level}">Open the glossary →</a>${B()&&B().preview&&!st.students?'<p style="font-size:13px;flex:none">Teacher preview: students do not see this yet.</p>':""}</div>`};
if(D0.urls&&(D0.urls.bio||D0.urls.hon||D0.urls.settings))setTimeout(()=>V.fetchSheets(V.refresh),0);
})();
