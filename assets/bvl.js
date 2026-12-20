/* Biology Virtual Labs shared code: sign-in, local saving, reveal tiles, backup tools.
   All data stays in this browser's localStorage. Nothing is uploaded anywhere. */
(function(){
const ROOT="/",P="bvl:"; /* the site lives at the root of allidriessen.github.io, so links start with "/" */
const B=window.BVL={root:ROOT,cfg:window.BVL_CFG||{teacherCode:"teacher"}};
const get=k=>{try{return JSON.parse(localStorage.getItem(P+k))}catch(e){return null}};
const set=(k,v)=>{try{localStorage.setItem(P+k,JSON.stringify(v));return true}catch(e){return false}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const $=(r,s)=>r.querySelector(s);
/* Optional: one published tab per teacher, e.g. {"Ms. Driessen":"https://…&gid=0&single=true&output=csv","Ms. Bennett":"https://…&gid=123&single=true&output=csv"}. Students of a teacher without an entry use sheetUrl. */
const PUB="https://docs.google.com/spreadsheets/d/e/2PACX-1vRGoDKJrgFC0DdbtCc21l52gNYcXwonDIJwHQYxC_IvpXx9j5Y9Kzo1zUhP8CPOOwwqX5mFFDosfTKh/pub";
B.cfg.sheetUrls=B.cfg.sheetUrls||{"Ms. Driessen":PUB+"?gid=0&single=true&output=csv","Ms. Bennett":PUB+"?gid=1680221824&single=true&output=csv"};
/* sheetUrl = the "Public Schedule" tab: used by visitors who are not signed in, and by anyone without a listed teacher */
B.cfg.sheetUrl=B.cfg.sheetUrl||PUB+"?gid=479998738&single=true&output=csv";
/* NEW single-sheet format: ONE published tab (File > Share > Publish to web > that tab > CSV) with a Public block, an Honors block (shared by both teachers) and a Biology block. Paste its link here and it replaces the per-teacher tabs above. Leave "" to keep using the old tabs. */
B.cfg.scheduleUrl=B.cfg.scheduleUrl||"";
B.cfg.teachers=B.cfg.teachers||["Ms. Driessen","Ms. Bennett"];
/* classes students can sign in to, and the teachers listed for each (an empty list = students type their teacher's last name) */
B.cfg.courses=B.cfg.courses||[{id:"hon",title:"Honors Biology"},{id:"bio",title:"Biology"},{id:"con",title:"Biology Concepts"},{id:"open",title:"Not an RHS student (open access)"}];
B.cfg.teachersByCourse=B.cfg.teachersByCourse||{hon:B.cfg.teachers,bio:[],con:[B.cfg.teachers[0]]};B.cfg.periods=B.cfg.periods||7;
B.preview=(new URLSearchParams(location.search).get("preview")||"\0")===B.cfg.teacherCode;
try{if(B.preview)sessionStorage.setItem("bvl:preview","1");else if(sessionStorage.getItem("bvl:preview"))B.preview=true}catch(e){}
/* ---- accounts ---- */
const norm=(f,l)=>(f.trim()+" "+l.trim()).toLowerCase().replace(/\s+/g," ");
async function hash(s){try{const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("bvl|"+s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}catch(e){let h=5381;for(const c of s)h=((h<<5)+h+c.charCodeAt(0))|0;return"x"+h}}
B.user=()=>get("current");
B.users=()=>get("users")||{};
B.signIn=async(f,l,pin,ex)=>{
 if(!f.trim()||!l.trim())return{err:"Please enter your first and last name."};
 if(!/^\d{4}$/.test(pin))return{err:"Your PIN must be exactly 4 numbers."};
 const id=norm(f,l),us=B.users(),h=await hash(id+"|"+pin);
 if(us[id]){if(us[id].h!==h)return{err:"That PIN does not match this name.",forgot:1}}
 else{if(!ex||!ex.course||!ex.teacher||!ex.period)return{err:"New here? Please choose your class, your teacher, and your class period."};us[id]={name:f.trim()+" "+l.trim(),h,c:Date.now(),course:ex.course,teacher:ex.teacher,period:ex.period};if(!set("users",us))return{err:"This browser is blocking saving (private browsing?)."}}
 if(ex&&ex.teacher&&ex.period&&!us[id].teacher){us[id].teacher=ex.teacher;us[id].period=ex.period;set("users",us)}
 if(ex&&ex.course&&!us[id].course){us[id].course=ex.course;set("users",us)}
 set("current",{id,name:us[id].name});return{ok:1}};
B.resetPin=async(f,l,pin,code)=>{
 if(code!==B.cfg.teacherCode)return{err:"Teacher code is incorrect."};
 if(!/^\d{4}$/.test(pin))return{err:"The new PIN must be exactly 4 numbers."};
 const id=norm(f,l),us=B.users();if(!us[id])return{err:"No saved profile with that name on this device."};
 us[id].h=await hash(id+"|"+pin);set("users",us);set("current",{id,name:us[id].name});return{ok:1}};
B.profile=()=>{const u=B.user();if(!u)return null;const x=B.users()[u.id]||{};return{name:u.name,id:u.id,teacher:x.teacher||"",period:x.period||"",course:x.course||""}};
B.setProfile=(t,p,c)=>{const u=B.user();if(!u)return;const us=B.users();if(us[u.id]){us[u.id].teacher=t;us[u.id].period=p;if(c)us[u.id].course=c;set("users",us)}};
B.setCourse=c=>{const u=B.user();if(!u)return;const us=B.users();if(us[u.id]){us[u.id].course=c;set("users",us)}};
B.course=()=>{const p=B.profile();return p&&p.course||""};
B.courseUrl=c=>c==="open"?"/openaccess/":"/rhs/"+c+"/";
B.courseTitle=c=>((B.cfg.courses.find(x=>x.id===c)||{}).title)||c;
B.seed=salt=>{const u=B.user(),s=(u?u.id:"guest")+"|"+salt;let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0)%100000};
B.pasteCount=()=>{const u=B.user();return u?(get("pb:"+u.id)||0):0};
/* block pasting, dropping, and large one-shot insertions (e.g. AI writing tools) in answer boxes */
B.noPaste=(el,onBlock)=>{let last=el.value;const hit=()=>{const u=B.user();if(u)set("pb:"+u.id,(get("pb:"+u.id)||0)+1);onBlock&&onBlock()};
 ["paste","drop"].forEach(ev=>el.addEventListener(ev,e=>{e.preventDefault();hit()}));
 el.addEventListener("beforeinput",e=>{const t=e.inputType||"",d=(e.data||"")+((e.dataTransfer&&e.dataTransfer.getData("text/plain"))||"");if(/FromPaste|FromDrop|FromYank/.test(t)||d.length>60){e.preventDefault();hit()}});
 el.addEventListener("input",()=>{if(el.value.length-last.length>60){el.value=last;hit()}else last=el.value});
 el.setAttribute("autocomplete","off");el.setAttribute("data-gramm","false")};
/* signature box: finger or Apple Pencil. Returns {empty(),data()} where data() is a JPEG data URL */
B.sigPad=(el,init,onCh)=>{el.innerHTML='<canvas style="width:100%;max-width:520px;height:150px;border:2px dashed #888;border-radius:10px;background:#fff;touch-action:none;display:block" aria-label="Signature box"></canvas><button type="button" class="g" style="margin-top:6px">Clear signature</button>';
 const c=$(el,"canvas"),x=c.getContext("2d");c.width=1040;c.height=300;x.lineWidth=5;x.lineCap="round";x.lineJoin="round";x.strokeStyle="#111";let d=false,ink=!!init,last=null,pen=false;
 if(init){const im=new Image();im.onload=()=>x.drawImage(im,0,0,c.width,c.height);im.src=init}
 const pos=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};
 c.addEventListener("pointerdown",e=>{if(e.pointerType==="touch"&&pen)return;if(e.pointerType==="pen")pen=true;try{c.setPointerCapture(e.pointerId)}catch(x2){}d=true;last=pos(e);x.beginPath();x.moveTo(last[0],last[1]);x.lineTo(last[0]+.1,last[1]);x.stroke();ink=true;e.preventDefault()});
 c.addEventListener("pointermove",e=>{if(!d)return;const p=pos(e);x.beginPath();x.moveTo(last[0],last[1]);x.lineTo(p[0],p[1]);x.stroke();last=p;e.preventDefault()});
 const end=()=>{if(d){d=false;onCh&&onCh()}};c.addEventListener("pointerup",end);c.addEventListener("pointercancel",end);
 $(el,"button").onclick=()=>{x.clearRect(0,0,c.width,c.height);ink=false;onCh&&onCh()};
 return{empty:()=>!ink,data:()=>{if(!ink)return"";const t=document.createElement("canvas");t.width=c.width;t.height=c.height;const q=t.getContext("2d");q.fillStyle="#fff";q.fillRect(0,0,t.width,t.height);q.drawImage(c,0,0);return t.toDataURL("image/jpeg",.8)}}};
B.signOut=()=>{try{localStorage.removeItem(P+"current")}catch(e){}};
B.load=k=>{const u=B.user();if(!u)return null;const d=get("data:"+u.id);return d&&d[k]||null};
B.save=(k,v)=>{const u=B.user();if(!u||B.noSave)return false;const d=get("data:"+u.id)||{};d[k]={...v,t:Date.now()};return set("data:"+u.id,d)};
/* ---- backup ---- */
B.pack=strip=>{const u=B.user();if(!u)return null;const us=B.users()[u.id]||{},d=get("data:"+u.id)||{};if(strip)Object.keys(d).forEach(k=>{if(k.startsWith("img:"))delete d[k]});return{v:1,id:u.id,name:u.name,h:us.h,teacher:us.teacher,period:us.period,data:d}};
B.unpack=o=>{if(!o||o.v!==1||!o.id||!o.h)return false;const us=B.users();if(!us[o.id])us[o.id]={name:o.name,h:o.h,c:Date.now(),teacher:o.teacher,period:o.period};set("users",us);
 const cur=get("data:"+o.id)||{};Object.keys(o.data||{}).forEach(k=>{if(!cur[k]||(o.data[k].t||0)>(cur[k].t||0))cur[k]=o.data[k]});
 set("data:"+o.id,cur);set("current",{id:o.id,name:us[o.id].name});set("lastbackup",{t:Date.now()});return true};
B.code=()=>"LB1."+btoa(unescape(encodeURIComponent(JSON.stringify(B.pack(1))))).replace(/\+/g,"-").replace(/\//g,"_");
B.decode=c=>{try{return JSON.parse(decodeURIComponent(escape(atob(c.trim().replace(/^LB1\./,"").replace(/-/g,"+").replace(/_/g,"/")))))}catch(e){return null}};
B.report=()=>{const p=B.pack();if(!p)return"";return`Biology Virtual Labs: progress summary\nStudent: ${p.name}\nDate: ${new Date().toLocaleString()}\n\n`+Object.keys(p.data).filter(k=>!k.startsWith('img:')).map(k=>`• ${p.data[k].title||k}: ${p.data[k].summary||""}`).join("\n")};
/* ---- styles ---- */
const css=document.createElement("style");css.textContent=`
.bvl-top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;background:#241a38;padding:6px 10px;position:relative;z-index:46;font:600 14px 'Open Sans',system-ui,sans-serif}
.bvl-top .bvl-l{display:flex;align-items:center;gap:12px}.bvl-top .bvl-logo{display:flex}.bvl-top .bvl-logo img{border-radius:6px;display:block}
.bvl-top a.bvl-ret{color:#fff;text-decoration:none;background:rgba(255,255,255,.14);border-radius:999px;padding:7px 14px;min-height:20px}
.bvl-top .bvl-bar{position:static;background:none;padding:0;box-shadow:none}
.emb .bvl-top{display:none!important}
.bvl-bar{position:fixed;top:8px;right:8px;z-index:45;background:rgba(36,26,56,.92);color:#fff;border-radius:999px;padding:5px 12px;font:600 13px 'Open Sans',system-ui,sans-serif;display:flex;gap:8px;align-items:center}
.bvl-bar a,.bvl-bar button{color:#f6c1cf;background:none;border:0;font:inherit;cursor:pointer;text-decoration:underline;padding:4px}
.bvl-box{background:#fff;color:#241a38;border:2px solid #ddd0ee;border-radius:14px;padding:14px 16px;margin:14px 0;font-family:'Open Sans',system-ui,sans-serif;line-height:1.5}
.bvl-box h3{margin:0 0 6px}.bvl-help{margin-top:12px;border:2px solid #ddd0ee;border-radius:12px;background:#faf7fd;padding:4px 12px}.bvl-help summary{cursor:pointer;font-weight:700;color:#4b2e83;padding:8px 0;min-height:36px}.bvl-help p,.bvl-help ol{margin:6px 0}.bvl-help ol{padding-left:22px}.bvl-help li{margin:4px 0}.bvl-s{font-size:14px;color:#6b5a85}
.bvl-row{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}
.bvl-box button,.bvl-btn{font:700 15px 'Open Sans',sans-serif;background:#4b2e83;color:#fff;border:0;border-radius:10px;padding:10px 14px;min-height:44px;cursor:pointer;display:inline-flex;align-items:center}
.bvl-box button.g{background:#fff;color:#4b2e83;border:2px solid #4b2e83}
.bvl-box input[type=text],.bvl-box input[type=password],.bvl-box textarea{font:inherit;padding:10px;border:2px solid #ddd0ee;border-radius:10px;min-height:44px;width:100%;max-width:240px}
.bvl-box textarea{max-width:100%;display:block;margin:6px 0}
.bvl-box select{font:inherit;padding:10px;border:2px solid #ddd0ee;border-radius:10px;min-height:44px;background:#fff;color:#241a38}
.bvl-msg{min-height:22px;font-weight:600;margin-top:6px}.bvl-msg.e{color:#c0392b}.bvl-msg.k{color:#14803f}
[hidden]{display:none!important}
.bvl-fields{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px}
.tile{position:relative;display:flex;gap:14px;align-items:center;min-height:130px;padding:16px;border-radius:18px;background:var(--card,#fff);border:1px solid var(--line,#e6e0d4);box-shadow:var(--shadow,0 6px 20px rgba(0,0,0,.08));color:inherit;text-decoration:none;transition:transform .18s,border-color .18s}
a.tile:hover,a.tile:focus-visible{transform:translateY(-3px);border-color:var(--c);outline:none}
.tile .tt{display:flex;flex-direction:column;gap:2px;min-width:0}.tile .tt small{font-weight:700;color:var(--c);font-size:13px}.tile .tt b{font-size:18px;line-height:1.25}.tile .tt span{font-size:13px;color:var(--muted,#6a647a)}
.tile.locked{opacity:.8}.tile.locked .tt b{color:var(--muted,#6a647a);font-weight:600;font-size:15px}
.lw{position:relative;width:84px;height:84px;flex:none}.lw svg{position:absolute;inset:0;width:100%;height:100%}
.lw .lin{filter:blur(0);transition:filter 1.8s ease-out}
.tile.locked .lin,.tile.fresh .lin{filter:blur(7px)}
@media(prefers-reduced-motion:reduce){.lw .lin,.tile{transition:none}}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.uhero,.uc{position:relative;display:block;overflow:hidden;color:#111;text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.18)}
.uhero img,.uc img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.uhero{border-radius:16px;aspect-ratio:4/1;margin:0 0 14px}.uc{border-radius:14px;aspect-ratio:4/1;transition:transform .15s}
a.uc:hover,a.uhero:hover{transform:translateY(-2px)}
.utx{position:absolute;top:50%;transform:translateY(-50%);background:rgba(255,255,255,.8);backdrop-filter:blur(2px);box-shadow:0 2px 10px rgba(0,0,0,.18);color:#111}
.uhero .utx{left:22px;max-width:48%;padding:12px 18px;border-radius:14px}.uc .utx{left:12px;max-width:50%;padding:7px 12px;border-radius:10px}
.utx .un2{display:block;font-size:11px;letter-spacing:.08em;text-transform:uppercase;opacity:.7;font-weight:600}
.utx .ut2{display:block;font-weight:700;line-height:1.2;font-size:15px}.uhero .utx .ut2{font-size:clamp(17px,3vw,24px);line-height:1.15}
.utx .cu{display:inline-block;background:#1f7a8c;color:#fff;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:2px 9px;border-radius:99px;margin-bottom:5px}
.uc.lk img,.uhero.lk img{filter:blur(9px);transform:scale(1.12)}.uc .ch{position:absolute;right:10px;bottom:8px;background:rgba(255,255,255,.92);color:#12303a;border-radius:99px;font-size:11px;padding:2px 9px;font-weight:600}
.ucards{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.uh2{margin:34px 0 10px;font-size:clamp(20px,3vw,26px);font-weight:800}
.uacts{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.ac{display:flex;gap:14px;align-items:center;background:var(--card,#fff);border:1px solid var(--line,#e6e0d4);border-radius:16px;padding:14px 14px 14px 10px;color:inherit;text-decoration:none;transition:box-shadow .15s,transform .15s}
a.ac:hover,a.ac:focus-visible{box-shadow:0 6px 16px rgba(0,0,0,.14);transform:translateY(-2px);outline:none}
.ac .mg{flex:none;width:84px;height:84px;object-fit:contain;filter:drop-shadow(0 2px 3px rgba(0,0,0,.25));transition:filter 1.8s ease-out}
.ac .at{display:flex;flex-direction:column;gap:3px;min-width:0}.ac .at b{font-size:17px;line-height:1.2}.ac .ad{font-size:13px;color:var(--muted,#6a647a)}
.ac .pl{align-self:flex-start;font-style:normal;margin-top:4px;font-size:11px;font-weight:700;padding:2px 9px;border-radius:99px;background:#dff3e6;color:#1d6b3a}
.ac .mgw{position:relative;flex:none;width:84px;height:84px}.ac .mgw .mg{width:84px;height:84px}.ac .bd{position:absolute;right:-1px;top:-1px;width:28px;height:28px;border-radius:50%;background:#fff;border:2px solid currentColor;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 3px rgba(0,0,0,.25)}.ac .bd svg{width:16px;height:16px}
.ac .kd{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;margin-top:2px}.ac .kd svg{width:14px;height:14px}
.ac .k-lab,.ugrp .k-lab{color:#1f7a8c}.ac .k-sim,.ugrp .k-sim{color:#6a3fd6}.ac .k-data,.ugrp .k-data{color:#b5651d}.ac .k-review,.ugrp .k-review{color:#1f7a4d}
.ugrp{margin:18px 0 4px}.ugrp h3{margin:0;font-size:19px;font-weight:800;display:flex;align-items:center;gap:8px}.ugrp h3 svg{width:20px;height:20px}.ugrp p{margin:2px 0 10px;color:var(--muted,#6a647a);font-weight:600;font-size:14px}
@media(prefers-color-scheme:dark){.ac .k-lab,.ugrp .k-lab{color:#5fc3d6}.ac .k-sim,.ugrp .k-sim{color:#a48bff}.ac .k-data,.ugrp .k-data{color:#f0a860}.ac .k-review,.ugrp .k-review{color:#7be0ad}.ac .bd{background:#1d2140}}
.ac.lk .mg,.ac.fresh .mg{filter:blur(5px) grayscale(.4) opacity(.7)}.ac .pl.new{background:#ffe3b0;color:#7a4300}.ac.lk .pl{background:#e8edf0;color:#5b7480}.ac.lk .at b{color:var(--muted,#6a647a);font-weight:600;font-size:15px}
@media(prefers-color-scheme:dark){.ac .pl{background:#1f4a33;color:#b8f0cc}.ac .pl.new{background:#6b4300;color:#ffe3b0}.ac.lk .pl{background:#26373f;color:#9ab3bd}}
@media(max-width:640px){.ucards,.uacts{grid-template-columns:1fr}.uhero{aspect-ratio:2/1}.uc{aspect-ratio:3.4/1}.uhero .utx{left:12px;max-width:66%;padding:8px 12px}.uc .utx{max-width:56%}}
@media(prefers-reduced-motion:reduce){.ac .mg,.uc,.ac{transition:none}}`;
document.head.appendChild(css);
/* ---- top bar ---- */
/* ---- bottom of every activity page: save box (with per-activity erase) and the Standards dropdown ---- */
B.mountActFooter=()=>{const id=B.pageId(),a=B.ACT[id];if(!a||document.getElementById("bvlfoot"))return;
 document.querySelectorAll("#rs,#sv").forEach(e=>{if(e.tagName!=="svg"&&!e.closest("svg"))e.remove()});
 if(!document.getElementById("bvlfcss")){const st=document.createElement("style");st.id="bvlfcss";st.textContent="#bvlfoot{max-width:980px;margin:26px auto 0;padding:0 14px 8px;text-align:left;font-family:'Open Sans',system-ui,sans-serif;color:#241a38}#bvlfoot details.fb{background:#fff;border:2px solid #d6dcee;border-radius:14px;margin:0 0 10px;padding:0}#bvlfoot details.fb>summary{cursor:pointer;font-weight:700;padding:14px 16px;min-height:22px}#bvlfoot .fbi{padding:0 16px 14px}.emb #bvlfoot{display:none}";document.head.appendChild(st)}
 const f=document.createElement("section");f.id="bvlfoot";
 f.innerHTML=(a.own?"":`<details class="fb" id="bvlfsave"><summary>Save my progress / get a resume code</summary><div class="fbi" id="bvlfsv"></div></details>`)+`<details class="fb"><summary>Minnesota State Standards</summary><div class="fbi" id="bvlfstd"><p>Standards for this activity are being added.</p></div></details>`;
 const anchor=document.getElementById("site-footer");if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(f,anchor);else document.body.appendChild(f);
 if(!a.own)B.mountSavePanel(document.getElementById("bvlfsv"));
 B.loadStd(m=>{const T=BVL_STD.forPage(m,id);if(!T.length)return;const g={};T.forEach(x=>{(g[x.std]=g[x.std]||{n:x.stdName,t:[]}).t.push(x)});
  document.getElementById("bvlfstd").innerHTML=Object.keys(g).map(k=>`<p style="margin:10px 0 4px"><b>${esc(k)}</b> ${esc(g[k].n)}</p><ul style="margin:0 0 6px;padding-left:22px">${g[k].t.map(x=>`<li>${esc(x.text)} <span style="opacity:.6;font-size:12px">(${esc(x.dim)} ${esc(x.dcode)})</span></li>`).join("")}</ul>`).join("")+`<p style="font-size:12px;opacity:.7;margin:8px 0 0">Targets are drafted by district teachers from the 2019 Minnesota K-12 Academic Standards in Science.</p>`})};
/* loads assets/standards.js once, then hands the standards model (live sheet tab, or the built-in copy) to cb */
B.loadStd=cb=>{const go=()=>BVL_STD.load(cb);if(window.BVL_STD)return go();const x=document.createElement("script");x.src=ROOT+"assets/standards.js";x.onload=go;x.onerror=()=>{};document.head.appendChild(x)};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>B.mountActFooter());else setTimeout(()=>B.mountActFooter(),0);
/* ---- hand-in buttons look the same everywhere: Full PDF = blue, Grade Report = green; pale until they can be used, bright when they can ---- */
(()=>{const st=document.createElement("style");st.id="bvlhcss";st.textContent="#exb,#bfull,#hand #bfull{background:#1a73e8!important;color:#fff!important;border:2px solid #1a73e8!important;opacity:1!important}#exb:disabled,#bfull:disabled,#hand #bfull:disabled{background:#cfe0fa!important;color:#4a5f86!important;border-color:#cfe0fa!important;cursor:not-allowed}#brep,#hand #brep{background:#1e9e4a!important;color:#fff!important;border:2px solid #1e9e4a!important;opacity:1!important}#brep:disabled,#hand #brep:disabled{background:#cdeedb!important;color:#3f6b50!important;border-color:#cdeedb!important;cursor:not-allowed}";document.head.appendChild(st)})();
/* ---- shared teacher unlock: one gear, one code, works on every page ----
   Typing the teacher code turns on teacher mode for this browser tab (B.preview, remembered in sessionStorage), so every page
   that checks BVL.preview lets the teacher move forward without finishing prompts. Pages can also listen for the "bvl:teacher" event. */
B.unlockTeacher=code=>{if(String(code)!==String(B.cfg.teacherCode))return false;try{sessionStorage.setItem("bvl:preview","1")}catch(e){}B.preview=true;try{window.dispatchEvent(new Event("bvl:teacher"))}catch(e){}return true};
B.lockTeacher=()=>{try{sessionStorage.removeItem("bvl:preview")}catch(e){}B.preview=false;location.reload()};
B.mountGear=()=>{if(window.BVL_NOGEAR||document.getElementById("bvlgear"))return;
 if(!document.getElementById("bvlgcss")){const st=document.createElement("style");st.id="bvlgcss";st.textContent=".bvl-gear{position:fixed;right:8px;bottom:8px;z-index:60;display:flex;gap:6px;align-items:center;font:600 13px 'Open Sans',system-ui,sans-serif}.bvl-gear button{width:44px;height:44px;border-radius:50%;border:0;background:rgba(36,26,56,.12);color:#241a38;font-size:22px;cursor:pointer;opacity:.5}.bvl-gear button:hover,.bvl-gear button:focus-visible{opacity:1}.bvl-gear.on button{background:#241a38;color:#fff;opacity:1}.bvl-gear input{width:120px;padding:9px 10px;border:2px solid #241a38;border-radius:10px;font:inherit}.bvl-gear .gm{background:#241a38;color:#fff;border-radius:8px;padding:6px 10px}.emb .bvl-gear{display:none!important}";document.head.appendChild(st)}
 const g=document.createElement("div");g.id="bvlgear";g.className="bvl-gear"+(B.preview?" on":"");g.innerHTML='<span class="gm" id="bvlgm" hidden></span><input type="password" id="bvlgc" placeholder="Teacher code" aria-label="Teacher code" autocomplete="off" hidden><button type="button" id="bvlgb" aria-label="Teacher options" title="Teacher options">⚙</button>';document.body.appendChild(g);
 const m=g.querySelector("#bvlgm"),i=g.querySelector("#bvlgc"),b=g.querySelector("#bvlgb"),say=t=>{m.textContent=t;m.hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>{m.hidden=true},4000)};
 const on=()=>{g.classList.add("on");say("Teacher mode on: every page is unlocked")};
 b.onclick=()=>{if(B.preview){if(confirm("Turn teacher mode off for this tab?"))B.lockTeacher();return}i.hidden=!i.hidden;if(!i.hidden)i.focus()};
 i.onkeydown=e=>{if(e.key!=="Enter")return;if(B.unlockTeacher(i.value)){i.hidden=true;i.value="";on()}else{i.value="";say("Incorrect code")}};
 window.addEventListener("bvl:teacher",()=>g.classList.add("on"))};
/* Where "back" and "Home" should go depends on where the visitor came from (see B.fixBack): the class pages (RHS) or the Open Access pages. */
B.fromOpen=()=>{try{const f=sessionStorage.getItem("bvl:from"),u=B.user&&B.user();if(f==="open")return true;if(f==="rhs")return false;return !u&&!B.preview}catch(e){return !(B.user&&B.user())}};
B.homeUrl=()=>{if(/^\/openaccess\//.test(location.pathname))return ROOT+"openaccess/";if(B.fromOpen())return ROOT+"openaccess/";const c=B.course&&B.course();return c?B.courseUrl(c):ROOT+"rhs/"};
B.isActivity=()=>/^\/(iv|me|eco|evo|bs)\/(hon|bio)\//.test(location.pathname)&&!/\/cce-exp\/p/.test(location.pathname);
/* the unit an activity belongs to, found from units.js */
/* Which unit an activity belongs to FOR EACH COURSE. units.js gives the default (BVL_UNITS for Honors, BVL_UNITS_BIO for Biology, BVL_UNITS_CON for Concepts);
   the sheet's hon_unit / bio_unit / con_unit column (a unit number) overrides it for that course only. */
B.unitLists=()=>({hon:window.BVL_UNITS||[],bio:window.BVL_UNITS_BIO||[],con:window.BVL_UNITS_CON||window.BVL_UNITS_BIO||[]});
B.unitOf=(id,c)=>{id=String(id||"").toLowerCase();const L=B.unitLists()[c]||[];let su=NaN;
 try{const r=B.row&&B.row(id,c);if(r&&r.unit!=="")su=parseInt(r.unit,10)}catch(e){}
 if(!isNaN(su)&&L.some(u=>u.n===su))return su;
 for(const u of L)for(const a of(u.activities||[]))if(a.id&&a.id.toLowerCase()===id)return u.n;return null};
B.unitFor=(id,c)=>{c=c||B.course&&B.course();if(!/^(hon|bio|con)$/.test(c||""))c="hon";const n=B.unitOf(id,c),U=n==null?null:(B.unitLists()[c]||[]).find(u=>u.n===n);return U?{n:U.n,title:U.title,lv:c}:null};
/* the activities to show on a unit page: the course's own list for that unit, minus any the sheet moved elsewhere, plus any the sheet moved here */
B.unitActs=(c,N,U)=>{const Ls=B.unitLists(),order=[c].concat(["hon","bio","con"].filter(x=>x!==c)),seen={},out=[];
 order.forEach(k=>(Ls[k]||[]).forEach(hu=>(hu.activities||[]).forEach(a=>{const key=(a.id||(k+":"+a.key)).toLowerCase();if(seen[key])return;seen[key]=1;
  if(a.id?B.unitOf(a.id,c)!==N:!(k===c&&hu.n===N))return;
  const o={};for(var x in a)o[x]=a[x];o.theme=a.theme||U.theme;o.id=a.id||("rhs/"+c+"/u"+N+"/"+(a.key||"").replace(/^bio-/,""));out.push(o)})));return out};
B.bar=()=>{if(window.BVL_NOBAR)return;const act=B.isActivity();let d=document.querySelector(".bvl-bar");if(!d){d=document.createElement("div");d.className="bvl-bar";if(act){const t=document.createElement("div");t.className="bvl-top";t.innerHTML='<span class="bvl-l"><a class="bvl-logo" id="bvllogo" href="'+ROOT+'" aria-label="Exploratory Biology home"><img src="'+ROOT+'assets/favicon-96x96.png" alt="" width="28" height="28"></a><a class="bvl-ret" id="bvlret" href="'+ROOT+'"></a></span><span class="bvl-r"></span>';document.body.insertBefore(t,document.body.firstChild);t.querySelector(".bvl-r").appendChild(d)}else document.body.appendChild(d)}
 const u=B.user(),H=B.homeUrl();d.innerHTML=u?`<a href="${H}">Home</a> Signed in: ${esc(u.name)} <a href="${ROOT}my-work.html">My work</a> <button id="bvlso">Sign out</button>`:`<a href="${H}">Home</a> Not signed in <a href="${ROOT}rhs/">Sign in to save</a>`;
 const so=$(d,"#bvlso");if(so)so.onclick=()=>{B.signOut();location.reload()};
 if(act){const ret=document.getElementById("bvlret"),lg=document.getElementById("bvllogo"),id=location.pathname.replace(/^\//,"").replace(/\.html$/,"");
  const fill=()=>{if(B.fromOpen()){ret.href=ROOT+"openaccess/";ret.textContent="← All activities";lg.href=ROOT+"openaccess/";return}
   const c0=B.course&&B.course(),c=/^(hon|bio|con)$/.test(c0||"")?c0:"hon",un=B.unitFor(id,c);lg.href=B.courseUrl?B.courseUrl(c):ROOT+"rhs/";
   if(un){ret.href=ROOT+"rhs/"+c+"/u"+un.n+".html";ret.textContent="← Back to Unit "+un.n}else{ret.href=lg.href;ret.textContent="← Back to class home"}};
  fill();if(B.loadSchedule)B.loadSchedule(fill);if(!window.BVL_UNITS){const x=document.createElement("script");x.src=ROOT+"assets/units.js";x.onload=()=>{if(window.BVL_CFG)B.cfg=window.BVL_CFG;fill()};document.head.appendChild(x)}}};
/* ---- sign-in form ---- */
/* teacher dropdowns are listed alphabetically by last name */
const lastName=t=>String(t).trim().split(/\s+/).pop().toLowerCase();
const tlist=c=>((c&&B.cfg.teachersByCourse[c])||(c?[]:B.cfg.teachers)).slice().sort((x,y)=>lastName(x).localeCompare(lastName(y)));
const topts=c=>'<option value="">Teacher…</option>'+tlist(c).map(t=>`<option>${esc(t)}</option>`).join("");
/* teacher control: a dropdown when the class has a teacher list, otherwise a box to type the teacher's last name */
const tctl=(id,c)=>c&&!tlist(c).length?`<input type="text" id="${id}" placeholder="Teacher's last name" aria-label="Teacher's last name" autocomplete="off" autocapitalize="words">`:`<select id="${id}" aria-label="Teacher">${topts(c)}</select>`;
const copts=()=>'<option value="">Choose your class…</option>'+B.cfg.courses.filter(c=>c.id!=="open"||/^\/openaccess/.test(location.pathname)).map(c=>`<option value="${c.id}">${esc(c.title)}</option>`).join("");
const popts=()=>'<option value="">Period…</option>'+Array.from({length:B.cfg.periods},(_,i)=>`<option>${i+1}</option>`).join("");
B.mountSignIn=(el,done)=>{const u=B.user();
 if(u){const p=B.profile();el.innerHTML=`<div class="bvl-box"><h3>Welcome back, ${esc(u.name.split(" ")[0])}!</h3><p class="bvl-s">Your progress is saving on this device. <a href="${ROOT}my-work.html">My work</a> · <button class="g" id="so">Sign out</button></p>
 <details ${p.teacher&&p.period&&p.course?"":"open"}><summary><b>Profile settings:</b> <span id="ps0">${esc(p.course?B.courseTitle(p.course)+", ":"")}${esc(p.teacher||"no teacher chosen")}, period ${esc(p.period||"?")}</span></summary><div class="bvl-fields"><select id="pc" aria-label="Class">${copts()}</select><span id="ptw">${tctl("pt",p.course)}</span><select id="pp" aria-label="Class period">${popts()}</select><button id="ps">Save</button></div><div class="bvl-msg" id="pm" aria-live="polite"></div></details></div>`;
  $(el,"#pc").value=p.course;$(el,"#pt").value=p.teacher;$(el,"#pp").value=p.period;
  $(el,"#pc").onchange=()=>{$(el,"#ptw").innerHTML=tctl("pt",$(el,"#pc").value)};
  $(el,"#ps").onclick=()=>{const c=$(el,"#pc").value,t=$(el,"#pt").value.trim(),pe=$(el,"#pp").value,m=$(el,"#pm");if(!c||!t||!pe){m.textContent="Please choose your class, your teacher, and a period.";m.className="bvl-msg e";return}const ch=c!==p.course;B.setProfile(t,pe,c);m.textContent=ch?"Saved! Loading your class page…":"Saved!";m.className="bvl-msg k";$(el,"#ps0").textContent=B.courseTitle(c)+", "+t+", period "+pe;if(ch)setTimeout(()=>{location.href=B.courseUrl(c)},600)};
  $(el,"#so").onclick=()=>{B.signOut();B.bar();B.mountSignIn(el,done)};return}
 el.innerHTML=`<div class="bvl-box"><h3>Sign in to save your progress</h3>
 <p class="bvl-s"><b>How saving works:</b> your name and PIN create a private save file inside this iPad's web browser. Nothing is uploaded to the internet or a cloud, and your teacher cannot see it. Your progress comes back when you reopen this site on the same iPad and browser. If you clear Safari's website data, use private browsing, or switch devices, it will not come with you, so use "Save progress file" at the end of an activity as a backup. Your teacher and class period are printed on your PDF; you can change them later in Profile settings. First time here? Type your name, choose your class, teacher and period, and make up a 4-number PIN you will remember.</p>
 <div class="bvl-fields"><input type="text" id="bf" placeholder="First name" autocomplete="off" autocapitalize="words"><input type="text" id="bl" placeholder="Last name" autocomplete="off" autocapitalize="words"><input type="password" id="bp" placeholder="4-number PIN" inputmode="numeric" maxlength="4" autocomplete="off"></div>
 <div class="bvl-fields"><select id="bco" aria-label="Class">${copts()}</select><span id="btw">${tctl("bte","")}</span><select id="bpe" aria-label="Class period">${popts()}</select></div>
 <button id="bgo">Sign in / Create</button> <button class="g" id="bfg" hidden>Forgot PIN?</button>
 <div class="bvl-fields" id="bfx" hidden><input type="password" id="bt" placeholder="Teacher code"><input type="password" id="bn" placeholder="New 4-number PIN" inputmode="numeric" maxlength="4"><button id="brs">Reset PIN</button></div>
 <div class="bvl-msg" id="bm" aria-live="polite"></div></div>`;
 const m=(t,c)=>{const e=$(el,"#bm");e.textContent=t;e.className="bvl-msg "+(c||"")},v=i=>$(el,i).value;
 const fin=r=>{if(r.ok){B.bar();done&&done();B.mountSignIn(el,done)}else{m(r.err,"e");if(r.forgot)$(el,"#bfg").hidden=false}};
 $(el,"#bco").onchange=()=>{$(el,"#btw").innerHTML=tctl("bte",$(el,"#bco").value)};
 $(el,"#bgo").onclick=async()=>fin(await B.signIn(v("#bf"),v("#bl"),v("#bp"),{course:v("#bco"),teacher:v("#bte").trim(),period:v("#bpe")}));
 $(el,"#bfg").onclick=()=>{$(el,"#bfx").hidden=false};
 $(el,"#brs").onclick=async()=>fin(await B.resetPin(v("#bf"),v("#bl"),v("#bn"),v("#bt")))};
/* ---- save and hand in panel ---- */
/* clear ONE activity (key k, e.g. "ch") for the signed-in student; other activities are untouched */
B.resetActivity=k=>{const u=B.user();if(!u)return false;B.noSave=true;const d=get("data:"+u.id)||{};
 const m=typeof k==="function"?k:x=>[].concat(k).some(e=>e.endsWith("*")?x.startsWith(e.slice(0,-1)):(x===e||x==="sc:"+e||x.startsWith("img:"+e+":")));
 Object.keys(d).forEach(x=>{if(m(x)){delete d[x];try{localStorage.removeItem(P+"bak:"+u.id+":"+x)}catch(e){}}});return set("data:"+u.id,d)};
/* ---- the activities that save work: the page id, a name, and which saved items belong to it ---- */
const keyMatch=k=>x=>x===k||x==="sc:"+k||x.indexOf("img:"+k+":")===0||x.indexOf("img:"+k+"-")===0;
B.ACT={
 "iv/hon/ch-exp":{name:"Cellular Homeostasis & Membrane Transport",m:keyMatch("ch")},
 "iv/hon/rcc-exp":{name:"Regulation of the Cell Cycle",m:keyMatch("rcc"),own:1},
 "iv/hon/gte-lab":{name:"Griffith’s Transformation Experiment",m:keyMatch("gte"),own:1},
 "iv/bio/egg-lab":{name:"Egg Osmosis Lab",m:keyMatch("egg"),own:1},
 "iv/hon/amm-lab":{name:"Avery, MacLeod and McCarty, 1944",m:keyMatch("amm"),own:1},
 "iv/hon/cce-exp":{name:"Cancer Cell Exploration",m:x=>x.indexOf("cancer-cell-exploration-")===0||x==="cce-ws"||x==="sc:cce"||x.indexOf("img:sk:")===0},
 "iv/hon/cce2-exp":{name:"Cancer Cell Exploration (single-page test copy)",m:x=>x.indexOf("cancer-cell-exploration-")===0||x==="cce-ws"||x==="sc:cce"||x.indexOf("img:sk:")===0},
 "me/hon/enz-lab":{name:"Enzymatic Reactions Virtual Lab",m:keyMatch("ervl")},
 "iv/bio/life-exp":{name:"A Day in the Life of a Cell",m:keyMatch("biolife")},
 "iv/bio/ch-exp":{name:"Cellular Homeostasis (Biology)",m:keyMatch("bioch")},
 "iv/bio/cc-exp":{name:"The Cell Cycle (Biology)",m:keyMatch("biocc")},
 "iv/bio/cce-exp":{name:"Cancer Cell Exploration (Concepts)",m:keyMatch("bioce")},
 "iv/hon/cd-review":{name:"Cellular Dynamics Review practice scores",m:x=>x==="rv:hon3"}};
/* ---- review scores (practice tests): one saved record per unit review; shown on My work as a box per unit with a graph over time ---- */
B.REVIEWS=[{key:"rv:hon3",id:"iv/hon/cd-review",url:"/iv/hon/cd-review.html",name:"Cellular Dynamics Review",release:"2099-01-01"}];
B.scoreGraph=at=>{if(!at||!at.length)return"";const W=640,H=240,L=40,R=14,T=26,Bm=34,n=at.length,px=i=>n===1?L+(W-L-R)/2:L+(W-L-R)*i/(n-1),py=v=>T+(H-T-Bm)*(1-v/100);
 const dt=t=>{try{return new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})}catch(e){return""}};
 let g='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Line graph of review scores over attempts" style="width:100%;max-width:640px;height:auto;display:block;color:#1f1b2e"><rect x="0" y="0" width="'+W+'" height="'+H+'" fill="#fff" rx="10"/>';
 [0,25,50,75,100].forEach(v=>{g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+py(v)+'" y2="'+py(v)+'" stroke="#e1dcec"/><text x="'+(L-6)+'" y="'+(py(v)+4)+'" font-size="11" text-anchor="end" fill="#6a647a">'+v+'%</text>'});
 g+='<polyline fill="none" stroke="#4b2e83" stroke-width="3" stroke-linejoin="round" points="'+at.map((a,i)=>px(i)+","+py(a.p)).join(" ")+'"/>';
 at.forEach((a,i)=>{g+='<circle cx="'+px(i)+'" cy="'+py(a.p)+'" r="5" fill="#4b2e83"/><text x="'+px(i)+'" y="'+(py(a.p)-10)+'" font-size="11" font-weight="700" text-anchor="middle" fill="#1f1b2e">'+a.p+'</text>';
  if(n<=12||i%Math.ceil(n/10)===0||i===n-1)g+='<text x="'+px(i)+'" y="'+(H-14)+'" font-size="10" text-anchor="middle" fill="#6a647a">'+(i+1)+'</text>'});
 g+='<text x="'+((L+W-R)/2)+'" y="'+(H-2)+'" font-size="11" text-anchor="middle" fill="#6a647a">Attempt number ('+dt(at[0].d)+(n>1?" to "+dt(at[n-1].d):"")+')</text></svg>';
 const agg={};at.forEach(a=>Object.keys(a.tp||{}).forEach(t=>{const x=agg[t]=agg[t]||[0,0];x[0]+=a.tp[t][0];x[1]+=a.tp[t][1]}));
 const rows=Object.keys(agg).filter(t=>agg[t][1]).sort((a,b)=>agg[a][0]/agg[a][1]-agg[b][0]/agg[b][1]).map(t=>{const p=Math.round(100*agg[t][0]/agg[t][1]);return'<tr><td style="padding:3px 8px">'+esc(t)+'</td><td style="padding:3px 8px;text-align:right;font-weight:700">'+p+'%</td></tr>'}).join("");
 return g+'<p class="bvl-s" style="margin:10px 0 4px"><b>Best:</b> '+Math.max.apply(null,at.map(a=>a.p))+'%  ·  <b>Latest:</b> '+at[n-1].p+'%  ·  <b>Attempts:</b> '+n+'</p>'+(rows?'<p class="bvl-s" style="margin:8px 0 2px"><b>Average by topic (all attempts), lowest first</b></p><table style="border-collapse:collapse;font-size:14px">'+rows+'</table>':"")};
B.mountScores=el=>{if(!el)return;const u=B.user();if(!u){el.innerHTML="";return}
 const d=get("data:"+u.id)||{};let h="";
 B.REVIEWS.forEach(r=>{const at=(d[r.key]&&d[r.key].attempts)||[];if(!at.length&&!B.released({id:r.id,release:r.release}))return;
  h+='<details class="bvl-vc" style="margin-top:14px"><summary style="cursor:pointer;font-weight:800;font-size:18px">'+esc(r.name)+' ('+at.length+' attempt'+(at.length===1?"":"s")+')</summary><div style="margin-top:10px">'+(at.length?B.scoreGraph(at):'<p class="bvl-s">No attempts yet.</p>')+'<p style="margin:10px 0 0"><a href="'+r.url+'">Open the review</a></p></div></details>'});
 el.innerHTML=h};
B.pageId=()=>location.pathname.replace(/^\//,"").replace(/\.html$/,"");
B.mountResetActivity=(el,k,name)=>{if(!el)return;const u=B.user();
 if(!u){el.innerHTML="";return}
 el.innerHTML=`<details class="bvl-rs" style="margin-top:14px;text-align:left"><summary style="cursor:pointer">Start this activity over</summary><p style="margin:8px 0">This clears your saved answers and progress for <b>${name}</b> only. Your work in other activities is not changed.</p><button type="button" class="bvl-rsb">Reset this activity</button></details>`;
 el.querySelector(".bvl-rsb").onclick=()=>{if(confirm("Clear ALL of your saved answers and progress for "+name+"? Your other activities will not be changed. This cannot be undone.")){B.resetActivity(k);location.reload()}}};
/* ---- understanding self-check: 0-5 sliders, start UNSET, optional. Saved as its own record "sc:<key>" ---- */
B.selfCheck=(host,key,rows)=>{if(!host)return;const rec=B.load("sc:"+key)||{},v=(rec.v||[]).slice(),TS={ids:[],rows:[],v:[]};
 const tOld=rec.tg||{ids:[],v:[]};
 const sv=()=>{const nt=TS.v.filter(x=>x!=null).length;B.save("sc:"+key,{title:"Understanding self-check",summary:v.filter(x=>x!=null).length+" of "+rows.length+" rated"+(TS.ids.length?"; "+nt+" of "+TS.ids.length+" learning targets rated":""),rows:rows,v:rows.map((_,i)=>v[i]==null?null:v[i]),tg:TS.ids.length?{ids:TS.ids,rows:TS.rows,v:TS.v.slice()}:(rec.tg||undefined)})};
 const w=document.createElement("section");w.className="box bvl-sc";
 w.innerHTML=`<style>.bvl-sc table{width:100%;border-collapse:collapse}.bvl-sc td{padding:8px 6px;border-top:1px solid #d6dcee;vertical-align:middle}.bvl-sc .scl{font-weight:700}.bvl-sc input[type=range]{width:100%;min-width:150px;height:34px}.bvl-sc .scv{width:84px;text-align:center;font-weight:800}.bvl-sc .un{opacity:.55}.bvl-sc .ends{display:flex;justify-content:space-between;font-size:12px;opacity:.8}.bvl-sc .clr{background:none;border:0;color:inherit;text-decoration:underline;cursor:pointer;font-size:12px}</style>
 <h2>How well do you understand each part?</h2><p class="note">Move each slider from <b>0</b> (I do not understand yet) to <b>5</b> (I get it!). This is for you. It is optional, and it will be printed on your PDF.</p>
 <table>${rows.map((r,i)=>`<tr data-i="${i}"><td class="scl">${r}</td><td><input type="range" min="0" max="5" step="1" value="0" class="${v[i]==null?"un":""}" aria-label="${r.replace(/"/g,"")}: understanding from 0 to 5"><div class="ends"><span>0</span><span>5</span></div></td><td class="scv"></td></tr>`).join("")}</table>`;
 host.appendChild(w);
 w.querySelectorAll("tr").forEach(tr=>{const i=+tr.dataset.i,r=tr.querySelector("input"),o=tr.querySelector(".scv");
  const show=()=>{if(v[i]==null){r.value=0;r.classList.add("un");o.innerHTML='<span class="un">not rated</span>'}else{r.value=v[i];r.classList.remove("un");o.innerHTML=v[i]+" / 5 <br><button type=\"button\" class=\"clr\">clear</button>";o.querySelector(".clr").onclick=()=>{v[i]=null;sv();show()}}};
  const set=()=>{v[i]=+r.value;sv();show()};
  r.addEventListener("input",set);r.addEventListener("pointerup",set);r.addEventListener("keyup",set);show()})
 B.loadStd(m=>{const T=BVL_STD.forPage(m,({"iv/hon/cce2-exp":"iv/hon/cce-exp"})[B.pageId()]||B.pageId())||[];if(!T.length)return;
  const old={};(tOld.ids||[]).forEach((id,k)=>old[id]=(tOld.v||[])[k]);
  T.forEach(x=>{TS.ids.push(x.id);TS.rows.push(x.text);TS.v.push(old[x.id]==null?null:old[x.id])});
  const w2=document.createElement("section");w2.className="box bvl-sc";
  w2.innerHTML=`<h2>Learning targets</h2><p class="note">How sure are you about each one? Move the slider from <b>0</b> (not yet) to <b>5</b> (I can do this!). It is optional, and it will be printed on your PDF.</p><table>${T.map((x,i)=>`<tr data-i="${i}"><td class="scl">${esc(x.text)}</td><td><input type="range" min="0" max="5" step="1" value="0" class="${TS.v[i]==null?"un":""}" aria-label="${esc(x.text).replace(/"/g,"")}: from 0 to 5"><div class="ends"><span>0</span><span>5</span></div></td><td class="scv"></td></tr>`).join("")}</table>`;
  host.appendChild(w2);
  w2.querySelectorAll("tr").forEach(tr=>{const i=+tr.dataset.i,r=tr.querySelector("input"),o=tr.querySelector(".scv");
   const show=()=>{if(TS.v[i]==null){r.value=0;r.classList.add("un");o.innerHTML='<span class="un">not rated</span>'}else{r.value=TS.v[i];r.classList.remove("un");o.innerHTML=TS.v[i]+" / 5 <br><button type=\"button\" class=\"clr\">clear</button>";o.querySelector(".clr").onclick=()=>{TS.v[i]=null;sv();show()}}};
   const set=()=>{TS.v[i]=+r.value;sv();show()};
   r.addEventListener("input",set);r.addEventListener("pointerup",set);r.addEventListener("keyup",set);show()})})};
B.pdfSelfCheck=(d,key,W_)=>{const rec=B.load("sc:"+key);
 if(rec&&rec.tg&&(rec.tg.v||[]).some(x=>x!=null)){const n=rec.tg.rows.length;d.room(34+n*30);d.text("Learning targets (0 = not yet, 5 = I can do this!)",{size:11,bold:true,color:[58,86,168],gap:3});
  rec.tg.rows.forEach((r,i)=>{const val=rec.tg.v[i];d.text(r+":   "+(val==null?"not rated":val+" / 5"),{size:10,x:62,gap:3})});d.gap(6)}
 if(!rec||!rec.rows||!(rec.v||[]).some(x=>x!=null))return;
 const n=rec.rows.length;d.room(30+n*17);d.text("Understanding self-check (0 = I do not understand yet, 5 = I get it!)",{size:11,bold:true,color:[58,86,168],gap:3});
 rec.rows.forEach((r,i)=>{const val=rec.v[i];d.text(r+":   "+(val==null?"not rated":val+" / 5"),{size:10,x:62,gap:3})});d.gap(6)};
/* one-line text of the self-check ratings for grade reports, e.g. "4, 3, not rated, 5" (empty if none rated) */
B.scLine=key=>{const r=B.load("sc:"+key);if(!r)return"";const tl=r.tg&&(r.tg.v||[]).some(x=>x!=null)?"   |   I can: "+r.tg.v.map(x=>x==null?"-":x).join("  ·  "):"";if(!r.rows||!(r.v||[]).some(x=>x!=null))return tl?tl.replace(/^\s*\|\s*/,""):"";return r.rows.map((_,i)=>r.v[i]==null?"-":r.v[i]).join("  ·  ")+tl};
/* One-page Grade Report for Schoology, built from a lab-style data object D ({mc,ans,pr,sig,order}).
   cfg: {D, title, sub, file, sc (self-check key), items?:()=>[{id,kind:"mc"|"w",part}], parts:[[label,partId]], prompt?:id=>text, honor?, simple?}
   Items default to D.order (mc excluding predictions/observations, and written answers). */
B.gradeReport=cfg=>{cfg=Object.assign({},cfg,{title:B.pageTitle?B.pageTitle(cfg.title):cfg.title,sub:(B.ctxLine&&B.ctxLine())||cfg.sub});const D=cfg.D,p=B.profile(),d=new PDFDoc(),now=new Date(),W_=504,BL=[58,86,168],GR=[90,90,110],K=[20,20,30];
 const strip=t=>String(t||"").replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim();
 const sid=(Date.now().toString(36)+Math.random().toString(36).slice(2,5)).toUpperCase();
 const all=(cfg.items?cfg.items():(D.order||[]).map(i=>({id:i.id||i.key,kind:i.t==="mc"?"mc":i.t==="w"?"w":"",part:i.part}))).filter(i=>i.kind);
 const mcs=all.filter(i=>i.kind==="mc").filter(i=>{const q=D.mc[i.id];return q&&!q.pred&&!q.obs}),ws=all.filter(i=>i.kind==="w");
 const ans=q=>q&&q.d,ok=q=>q&&q.d&&!q.w;
 const nAns=mcs.filter(i=>ans(D.mc[i.id])).length,nOk=mcs.filter(i=>ok(D.mc[i.id])).length,wDone=ws.filter(i=>(D.ans[i.id]||"").trim()).length;
 const complete=nAns===mcs.length&&wDone===ws.length&&!!D.sig;const sec=(t,fn)=>fn();
 const chk="V-"+(()=>{let h=2166136261;const t=[p.id,nOk,mcs.length,nAns,sid,now.toISOString().slice(0,10)].join("|");for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(16).toUpperCase().padStart(8,"0")})();
 const line=(t,o)=>d.text(t,Object.assign({size:9,gap:1,w:W_},o||{}));
 d.text(cfg.title+": Grade Report",{size:16,bold:true,color:BL,gap:0});
 if(cfg.sub)d.text(cfg.sub,{size:8.5,color:GR,gap:2});d.rule([190,198,225]);
 d.text("Name: "+p.name+"     Student ID: "+p.id,{size:10,bold:true,color:K,gap:0});
 d.text("Teacher: "+p.teacher+"     Period: "+p.period+"     Submission ID: "+sid,{size:9.5,color:K,gap:0});
 d.text("Date: "+now.toLocaleString()+"     Verification code: "+chk,{size:9,color:GR,gap:5});
 const y0=d.y;d.room(34);d.box(54,d.y,W_,24,complete?[226,244,236]:[253,236,232],complete?[47,143,131]:[192,57,43]);d.y+=7;
 d.text("Status: "+(complete?"COMPLETE":"INCOMPLETE")+"   ·   "+nAns+" of "+mcs.length+" questions answered   ·   "+wDone+" of "+ws.length+" written answers",{size:8.5,bold:true,color:K,x:62,gap:0});d.y=y0+32;
 d.text("Score: "+nOk+" of "+mcs.length+" correct on the first try",{size:12,bold:true,color:BL,gap:5});
 if(cfg.parts&&cfg.parts.length){const cw=[250,100,154];const row=(c,b,f)=>{d.room(14);const yy=d.y;let x=54;c.forEach((t,i)=>{d.box(x,yy,cw[i],13,f||null,[190,198,225]);x+=cw[i]});x=54;c.forEach((t,i)=>{const sv=d.y;d.y=yy+2;d.text(t,{size:8.5,bold:b,color:K,x:x+4,w:cw[i]-8,gap:0});x+=cw[i];d.y=sv});d.y=yy+13};
  row(["Part","Questions answered","First-try correct"],true,[238,242,255]);
  cfg.parts.forEach(([lab,pid])=>{const m=mcs.filter(i=>i.part===pid);if(!m.length)return;row([lab,m.filter(i=>ans(D.mc[i.id])).length+" of "+m.length,m.filter(i=>ok(D.mc[i.id])).length+" of "+m.length])});d.gap(6)}
 if(ws.length)d.text("Written answers: first line of each (graded by hand)",{size:10,bold:true,color:BL,gap:3});
 ws.forEach((i,n)=>{const pr=strip(cfg.prompt?cfg.prompt(i.id):D.pr[i.id]||i.id),a=String(D.ans[i.id]||"").split(/\n/).map(x=>x.trim()).find(Boolean)||"";
  const lab=(pr.match(/^\s*(\d+[a-z]?)[.)]/)||[])[1]||String(n+1),ln=d.wrap("Q"+lab+"  "+(a||"(not answered)"),8,false,W_)[0];
  d.text(ln,{size:8,color:a?K:[170,60,60],gap:1.5,w:W_})});
 const sl=B.scLine&&cfg.sc?B.scLine(cfg.sc):"";d.gap(3);d.room(70);
 d.text("Self-reflection (0 to 5, 5 = I get it!):  "+(sl||"not rated"),{size:8.5,bold:true,color:BL,gap:5});
 d.text(cfg.honor||"Honor statement: I completed this work myself, in my own words.",{size:8.5,bold:true,color:K,gap:2});
 if(D.sig)d.image(D.sig,1040,300,130,37);else d.text("(No signature)",{size:9,color:[170,60,60],gap:2});
 d.text("Signed by "+p.name+" on "+now.toLocaleString(),{size:8.5,color:GR,gap:0});
 d.save(cfg.file+"-Grade-Report-"+p.name.replace(/[^A-Za-z0-9]+/g,"-")+".pdf",(i,n)=>p.name+"  ·  "+cfg.title+"  ·  Grade report  ·  page "+i+" of "+n);return d};
/* put a green Grade Report button next to the blue full-PDF button; it enables and disables together with it */
B.addReportBtn=(exb,label,make,msgEl)=>{if(!exb||document.getElementById("brep"))return;const g=document.createElement("button");g.type="button";g.id="brep";g.textContent=label;g.style.margin="4px 0 4px 8px";g.disabled=exb.disabled;
 exb.insertAdjacentElement("afterend",g);new MutationObserver(()=>{g.disabled=exb.disabled}).observe(exb,{attributes:true,attributeFilter:["disabled"]});
 g.onclick=()=>{try{make();if(msgEl){msgEl.className=(msgEl.className||"").replace(/\b(bad|e)\b/,"")+" good";msgEl.textContent="Your Grade Report was saved. Check your Downloads or Files app."}}catch(e){if(msgEl){msgEl.textContent="Sorry, the report could not be made ("+e.message+")."}}}};
/* "Erase my work for this activity": on an activity page it erases that activity; on My work you pick which one */
B.eraseOne=()=>{const here=B.ACT[B.pageId()];if(here)return`<p class="bvl-s" style="margin:10px 0 4px">Or restart only this activity:</p><button class="g" data-a="one">Erase my work for this activity</button>`;
 const u=B.user(),d=u&&get("data:"+u.id)||{},opts=Object.keys(B.ACT).filter(id=>Object.keys(d).some(B.ACT[id].m)).map(id=>`<option value="${id}">${esc(B.ACT[id].name)}</option>`).join("");
 return opts?`<p class="bvl-s" style="margin:10px 0 4px">Or erase the work for just one activity:</p><div class="bvl-row"><select id="bvleo" aria-label="Activity to erase">${opts}</select><button class="g" data-a="one">Erase my work for this activity</button></div>`:""};
B.mountSavePanel=el=>{if(!el)return;const u=B.user();
 if(!u){el.innerHTML=`<div class="bvl-box"><h3>Save your work</h3><p>Sign in on the <a href="${ROOT}rhs/">home page</a> so your progress is saved on this iPad.</p></div>`;return}
 const d=get("data:"+u.id)||{},ks=Object.keys(d).filter(k=>!k.startsWith('img:'));
 el.innerHTML=`<div class="bvl-box"><h3>Save and hand in your work</h3><p class="bvl-s"><b>Erase ALL my work</b> clears everything you have saved in every activity. To restart just one activity, use <b>Erase my work for this activity</b> underneath it.</p><p class="bvl-s">Your progress saves automatically in this browser on this device. It has not been sent to your teacher; your answers go on your worksheet.</p>
 <ul>${ks.map(k=>`<li><b>${esc(d[k].title||k)}</b>: ${esc(d[k].summary||"")}</li>`).join("")||"<li>No saved progress yet.</li>"}</ul>
 <div class="bvl-row"><button data-a="copy">Copy progress summary</button><button data-a="print">Save Progress Summary PDF</button><button data-a="file">Save progress file</button><label class="bvl-btn">Load progress file<input type="file" accept=".json,application/json" hidden></label><button data-a="code">Get resume code</button><button class="g" data-a="reset">Erase ALL my work</button></div>${B.eraseOne()}
 <textarea rows="3" placeholder="Resume code (starts with LB1.): copy it, or paste one here"></textarea><button class="g" data-a="load">Load resume code</button><div class="bvl-msg" aria-live="polite"></div>
 <details class="bvl-help"><summary>What do "Save" and "Load" progress file mean? How do I move my work to another device?</summary>
 <p><b>Your work lives on this device.</b> Everything you type, draw, and answer is saved inside this browser on this iPad or computer. If you use a different device, or clear your browser data, it will not be there.</p>
 <p><b>Save progress file</b> makes a small backup file of your work (your answers, sketches, sample pictures, and signature) and puts it in your Downloads or Files app. <b>Load progress file</b> reads that file and puts your work back.</p>
 <p><b>To move your work to another device:</b></p>
 <ol><li>On the first device, tap <b>Save progress file</b>.</li>
 <li>Send the file to yourself. Either <b>email it to yourself</b> (attach it), or <b>upload it to Google Drive</b> (or another cloud folder you use, such as OneDrive).</li>
 <li>On the second device, open this website and <b>sign in with the same first name, last name, and PIN</b>. If it is a new device, choose your teacher and period.</li>
 <li>Download the file from your email or Drive. On an iPad it goes to the Files app.</li>
 <li>Come back to this page, tap <b>Load progress file</b>, and choose the file.</li></ol>
 <p class="bvl-s"><b>Tips:</b> Save a new file whenever you finish a part, and keep it somewhere you can find it. Loading a file replaces the work on that device with the work in the file, so load the newest one. <b>Get resume code</b> is a shorter text version of your work. It leaves out sketches, sample pictures, and your signature, so use the file when you want everything.</p></details></div>`;
 const m=(t,c)=>{const e=$(el,".bvl-msg");e.textContent=t;e.className="bvl-msg "+(c||"")},ta=$(el,"textarea");
 const A={
  copy(){const t=B.report();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>m("Copied!","k"),()=>{ta.value=t;ta.select();m("Select and copy the text in the box.","k")})},
  print(){const w=window.open("","_blank");if(!w)return m("Allow pop-ups to print.","e");w.document.write(`<pre style="font:16px system-ui;white-space:pre-wrap">${esc(B.report())}</pre>`);w.document.close();w.print()},
  file(){B.markBackup();const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(B.pack())],{type:"application/json"}));a.download="bio-lab-progress-"+u.id.replace(/\s+/g,"-")+".json";document.body.appendChild(a);a.click();a.remove();m("Progress file saved to your downloads.","k")},
  code(){B.markBackup();ta.value=B.code();ta.select();m("Resume code ready. Copy it and keep it somewhere safe.","k")},
  load(){if(B.unpack(B.decode(ta.value)))location.reload();else m("That code could not be read.","e")},
  one(){const sel=el.querySelector("#bvleo"),id=sel?sel.value:B.pageId(),a=B.ACT[id];if(!a)return m("Choose an activity first.","e");if(confirm("Erase ALL of your saved answers and progress for "+a.name+"? Your other activities will not be changed. This cannot be undone.")){B.resetActivity(a.m);location.reload()}},
  reset(){if(confirm("Erase ALL saved work for "+u.name+" on this device, in EVERY activity? This cannot be undone.")){try{localStorage.removeItem(P+"data:"+u.id);Object.keys(localStorage).forEach(x=>{if(x.indexOf(P+"bak:"+u.id+":")===0)localStorage.removeItem(x)})}catch(e){}location.reload()}}};
 B.saveInfo(el);
 el.querySelectorAll("[data-a]").forEach(b=>b.onclick=A[b.dataset.a]);
 $(el,"input[type=file]").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{let o=null;try{o=JSON.parse(r.result)}catch(x){}if(B.unpack(o))location.reload();else m("That file could not be read.","e")};r.readAsText(f)}};
/* ---- reveal tiles ---- */
const COLORS=["#1f7a8c","#d99a1e","#b5338a","#6a46ad","#2f8f6b","#c4572b","#3f78b5","#8a4fa8","#b5335a"];
/* ---- release schedule: published Google Sheet (CSV). Falls back to the last saved copy, then to dates in units.js ---- */
const sUrl=()=>{if(B.cfg.scheduleUrl)return B.cfg.scheduleUrl;const p=B.profile&&B.profile();return(p&&p.teacher&&(B.cfg.sheetUrls||{})[p.teacher])||B.cfg.sheetUrl},sKey=()=>{if(B.cfg.scheduleUrl)return"sched2";const p=B.profile&&B.profile();return p&&p.teacher&&(B.cfg.sheetUrls||{})[p.teacher]?"sched:"+p.teacher:"sched"};
B.sched=(get(sKey())||{}).o||{};B.schedLoaded=false;
function parseCSV(t){const rows=[];let r=[],c="",q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}else if(ch==='"')q=true;else if(ch===","){r.push(c);c=""}else if(ch==="\n"||ch==="\r"){if(ch==="\r"&&t[i+1]==="\n")i++;r.push(c);rows.push(r);r=[];c=""}else c+=ch}if(c||r.length){r.push(c);rows.push(r)}return rows}
function pdate(s){s=(s||"").trim();let m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);if(m)return new Date(+m[1],m[2]-1,+m[3]);m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);if(m)return new Date(+m[3],m[1]-1,+m[2]);m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2})$/);if(m)return new Date(2000+ +m[3],m[1]-1,+m[2]);if(/[A-Za-z]{3}/.test(s)&&/\d{4}/.test(s)){const t=new Date(s);if(!isNaN(t))return new Date(t.getFullYear(),t.getMonth(),t.getDate())}return null}
const nh=x=>String(x||"").trim().toLowerCase().replace(/[^a-z]/g,"");
/* new layout: row 1 has block labels (Public / Honors... / Biology...), row 2 has column names, then one row per ID */
function ingest2(rows){const lab=rows[0],hd=rows[1].map(nh),bl=[];lab.forEach((x,i)=>{if(i>=2&&String(x).trim())bl.push({i,k:/public/i.test(x)?"pub":/bio/i.test(x)&&!/honor/i.test(x)?"bio":"hon"})});
 if(!bl.length||hd.indexOf("id")<0)return null;bl.forEach((b,j)=>{const end=j+1<bl.length?bl[j+1].i:hd.length;b.c={};for(let c=b.i;c<end;c++)if(hd[c]&&b.c[hd[c]]==null)b.c[hd[c]]=c});
 const col=n=>hd.indexOf(n),o={};
 rows.slice(2).forEach(r=>{const id=String(r[col("id")]||"").trim().toLowerCase().replace(/^https?:\/\/[^\/]+/,"").replace(/\.html$/,"").replace(/^\/+|\/+$/g,"");if(!id)return;const g=n=>col(n)<0?"":String(r[col(n)]||"").trim(),e={v2:1,title:g("title"),desc:g("description"),type:g("type").toLowerCase(),blk:{}};
  bl.forEach(b=>{const q=n=>b.c[n]==null?"":String(r[b.c[n]]||"").trim();e.blk[b.k]={ord:q("order"),rel:q("releasedate"),close:q("closedate"),ov:q("override").toLowerCase()}});o[id]=e});return o}
/* NEW sheet layout (the "Publish" tab): one header row, then one row per ID.
   Columns: id, title, description, type, level, topic, also, then pub_/hon_/bio_/con_ release, close, override, order. */
function ingest3(rows){const h=rows[0].map(nh),col=n=>h.indexOf(n),o={};
 rows.slice(1).forEach(r=>{const id=String(r[col("id")]||"").trim().toLowerCase().replace(/^https?:\/\/[^\/]+/,"").replace(/\.html$/,"").replace(/^\/+|\/+$/g,"");if(!id)return;const g=n=>col(n)<0?"":String(r[col(n)]||"").trim(),blk={};
  ["pub","hon","bio","con"].forEach(k=>{blk[k]={rel:g(k+"release"),close:g(k+"close"),ov:g(k+"override").toLowerCase(),ord:g(k+"order"),unit:g(k+"unit"),type:g(k+"type").toLowerCase()}});
  o[id]={v3:1,title:g("title"),desc:g("description"),type:g("type").toLowerCase(),level:g("level"),topic:g("topic"),also:g("also"),sub:g("subtopic"),sub2:g("subtopic2"),blk}});return o}
function ingest(t){const rows=parseCSV(t).filter(r=>r.some(x=>x.trim()));if(rows.length<2)return null;
 {const h0=rows[0].map(nh);if(h0.indexOf("id")>=0&&h0.indexOf("honrelease")>=0&&h0.indexOf("pubrelease")>=0)return ingest3(rows)}
 if(rows.length>2&&nh(rows[1].join(" ")).indexOf("id")>=0&&rows[0].some((x,i)=>i>=3&&/public|honors|biology/i.test(x)))return ingest2(rows);const h=rows[0].map(x=>x.trim().toLowerCase().replace(/[^a-z]/g,"")),ix=n=>h.indexOf(n),o={};
 if(ix("id")<0)return null;
 rows.slice(1).forEach(r=>{const id=(r[ix("id")]||"").trim().toLowerCase().replace(/^https?:\/\/[^\/]+/,"").replace(/\.html$/,"").replace(/^\/+|\/+$/g,"");if(!id)return;const g=n=>(ix(n)<0?"":(r[ix(n)]||"")).trim();o[id]={title:g("title"),desc:g("description"),rel:g("releasedate"),close:g("closedate"),ov:g("override").toLowerCase(),ord:g("order")}});return o}
let SQ=[],SL=false;
/* Most activity pages do not load units.js themselves, so load the site settings first (sheet link, teacher lists) */
const ensureCfg=f=>{if(B.cfg.scheduleUrl||window.BVL_CFG&&window.BVL_CFG.scheduleUrl){if(window.BVL_CFG)B.cfg=window.BVL_CFG;return f()}const x=document.createElement("script");x.src=ROOT+"assets/units.js";x.onload=()=>{if(window.BVL_CFG)B.cfg=window.BVL_CFG;f()};x.onerror=()=>f();document.head.appendChild(x)};
B.loadSchedule=cb=>{if(B.schedLoaded){cb&&cb();return}if(cb)SQ.push(cb);if(SL)return;SL=true;ensureCfg(()=>{B.sched=(get(sKey())||{}).o||B.sched||{};
 const done=()=>{B.schedLoaded=true;SQ.splice(0).forEach(f=>f())},list=[];
 /* try the new Publish-tab link first; if it cannot be reached or read, fall back to the older published tabs */
 if(B.cfg.scheduleUrl)list.push(B.cfg.scheduleUrl);{const p=B.profile&&B.profile(),lg=(p&&p.teacher&&(B.cfg.sheetUrls||{})[p.teacher])||B.cfg.sheetUrl;if(lg&&list.indexOf(lg)<0)list.push(lg)}
 if(!list.length||!window.fetch)return done();
 const go=i=>{if(i>=list.length)return done();const u=list[i],ctl=window.AbortController?new AbortController():null,tm=setTimeout(()=>ctl&&ctl.abort(),4000);
  fetch(u+(u.includes("?")?"&":"?")+"cb="+Math.floor(Date.now()/60000),{cache:"no-store",signal:ctl&&ctl.signal}).then(r=>r.ok?r.text():Promise.reject()).then(t=>{const o=ingest(t);if(!o)return Promise.reject();B.sched=o;set(sKey(),{t:Date.now(),o});clearTimeout(tm);done()}).catch(()=>{clearTimeout(tm);go(i+1)})};
 go(0)})};
/* which block applies: visitors who are not signed in use Public; signed-in students use Honors, or Biology for ids that start with bio/ */
B.row=(id,fk)=>{if(!id)return null;id=String(id).toLowerCase();const e=B.sched[id]||(window.BVL_ALIAS&&B.sched[String(BVL_ALIAS[id]||"").toLowerCase()]);if(e&&e.v3){const sg=id.split("/"),lv=/^(hon|bio|con)$/.test(sg[1])?sg[1]:"hon",pr=B.user&&B.user()&&B.profile&&B.profile(),k0=!(B.user&&B.user())?"pub":((pr&&pr.course)||lv),k=fk||(k0==="open"?"pub":k0),b=e.blk[k]||{};
  return{title:e.title,desc:e.desc,type:b.type||e.type,topic:e.topic,also:e.also,v3:1,aud:k,pub:k==="pub",listed:!!(b.rel||b.ov||b.ord||b.unit),unit:b.unit||"",ord:b.ord||"",rel:b.rel||"",close:b.close||"",ov:b.ov||""}}
 if(!e||!e.v2)return e||null;
 const k=!(B.user&&B.user())?"pub":id.indexOf("bio/")===0?"bio":"hon",b=e.blk[k]||e.blk.hon||{};
 return{title:e.title,desc:e.desc,type:e.type,v2:1,pub:k==="pub",ord:b.ord||"",rel:b.rel||"",close:b.close||"",ov:b.ov||""}};
/* an item is open if the sheet says so (override, then release/close dates); items missing from the sheet use it.release from units.js */
/* the date built into units.js for an activity (the page's own hard-coded fallback can be older, e.g. 2099) */
const unitRel=id=>{let ur="";const L=(window.BVL_UNITS||[]).concat(window.BVL_UNITS_BIO||[],window.BVL_UNITS_CON||[]);L.forEach(u=>(u.activities||[]).forEach(x=>{if(x.id&&x.id.toLowerCase()===String(id).toLowerCase())ur=x.release||u.release||ur}));return ur};
B.released=(it,fk)=>{if(B.preview)return true;if(B.cfg.forceOpenHon&&B.cfg.forceOpenHon.indexOf(String(it.id||"").toLowerCase())>=0){const pr=B.user&&B.user()&&B.profile&&B.profile();if(fk==="hon"||(pr&&pr.course==="hon"))return true}const r=B.row(it.id,fk);
 if(r){if(/^(hid|lock|clos|no\b|off)/.test(r.ov))return false;if(/^(open|show|yes|on\b)/.test(r.ov))return true;
  if(r.v3){if(!r.listed){/* not listed in the sheet for this course: keep it closed for the public, but for signed-in courses use the date built into units.js (so a blank cell cannot lock activities that were already open) */
   if(r.pub)return false;{const sg=String(it.id).toLowerCase().split("/"),lv=sg[1];if(/^(hon|bio)$/.test(lv)&&!(lv===r.aud||(lv==="bio"&&r.aud==="con")))return false}const ur=unitRel(it.id)||it.release;
   return !!ur&&new Date(ur+"T00:00:00")<=new Date()}
  const a=pdate(r.rel);if(!a)return false;const b=pdate(r.close),now=new Date();return now>=a&&(!b||now<new Date(b.getFullYear(),b.getMonth(),b.getDate()+1))}
  if(r.pub)return false;const a=pdate(r.rel);
  if(a){const b=pdate(r.close),now=new Date();return now>=a&&(!b||now<new Date(b.getFullYear(),b.getMonth(),b.getDate()+1))}
  if(!r.v2)return false}
 {const ur=unitRel(it.id)||it.release;return !ur||new Date(ur+"T00:00:00")<=new Date()}};
/* put at the top of a page that should be locked until released */
B._ingest=ingest;B.guard=(id,fallback)=>{const chk=()=>{if(B.released({id,release:fallback}))return;document.body.innerHTML='<div style="font-family:\'Open Sans\',system-ui,sans-serif;max-width:560px;margin:90px auto;padding:0 20px"><h1>Not yet discovered</h1><p>This opens later. <a href="/rhs/">Back to home</a></p>'+(/[?&]why\b/.test(location.search)?'<pre style="white-space:pre-wrap;font-size:12px;background:#f3f3f3;padding:8px">'+JSON.stringify({id:id,signedIn:!!(B.user&&B.user()),course:(B.profile&&B.profile()||{}).course,row:B.row(id),inSheet:!!B.sched[String(id).toLowerCase()],aliasTo:(window.BVL_ALIAS||{})[id]},null,1)+'</pre>':'')+'</div>'};const rt=document.documentElement;if(!B.schedLoaded)rt.style.visibility="hidden";const show=()=>{rt.style.visibility=""};setTimeout(show,6000);try{B.loadSchedule(()=>{show();chk()})}catch(e){show();chk()}};
const BG='<rect width="100" height="100" fill="#fbe6ee"/>';
const TH={
 earth:()=>'<rect width="100" height="100" fill="#cfe9f7"/><circle cx="42" cy="42" r="27" fill="#3b82c4"/><path d="M28 34q8-8 15-1t3 9q-9 5-16 0z" fill="#4caf6a"/><path d="M46 48q9-3 13 4t-6 11q-9-3-7-15z" fill="#4caf6a"/>',
 atoms:()=>BG+[["C",30,30,"#555"],["H",54,28,"#ddd"],["N",63,46,"#3050f8"],["O",50,62,"#e53935"],["P",30,58,"#ff9800"],["S",21,44,"#f2c200"]].map(a=>`<circle cx="${a[1]}" cy="${a[2]}" r="11" fill="${a[3]}"/><text x="${a[1]}" y="${a[2]+4}" text-anchor="middle" font-size="11" font-weight="800" fill="${"HS".includes(a[0])?"#222":"#fff"}">${a[0]}</text>`).join(""),
 cells:(c,s)=>{let o=BG;for(let i=0;i<7;i++){const x=22+((s*37+i*29)%56),y=22+((s*53+i*41)%56),r=8+((s+i*5)%6);o+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#f6c1cf" stroke="#d98aa3"/><circle cx="${x}" cy="${y}" r="${r/2.4}" fill="${c}"/>`}return o},
 dna:()=>BG+'<path d="M32 14C62 26 22 38 52 50S32 70 40 72" fill="none" stroke="#1f7a8c" stroke-width="5"/><path d="M52 14C22 26 62 38 32 50S52 70 44 72" fill="none" stroke="#b5338a" stroke-width="5"/><path d="M36 20h12M30 32h24M36 44h12M31 56h22M38 66h8" stroke="#d99a1e" stroke-width="3"/>',
 protein:()=>BG+[[20,50],[25,38],[35,31],[46,34],[53,44],[49,56],[39,62],[29,58],[31,47],[41,45]].map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="${["#b5338a","#1f7a8c","#d99a1e","#6a46ad","#2f8f6b"][i%5]}" stroke="#fff" stroke-width="1.5"/>`).join(""),
 chromo:()=>BG+'<path d="M24 18L50 64M50 18L24 64" stroke="#b5338a" stroke-width="9" stroke-linecap="round"/><path d="M42 24L60 56M60 24L42 56" stroke="#6a46ad" stroke-width="7" stroke-linecap="round" opacity=".85"/>',
 punnett:()=>BG+[["BB",16,16,"#cfe9f7"],["Bb",42,16,"#f6d8a8"],["Bb",16,42,"#f6d8a8"],["bb",42,42,"#f6c1cf"]].map(a=>`<rect x="${a[1]}" y="${a[2]}" width="25" height="25" fill="${a[3]}" stroke="#6a46ad" stroke-width="2"/><text x="${a[1]+12.5}" y="${a[2]+17}" text-anchor="middle" font-size="12" font-weight="800" fill="#241a38">${a[0]}</text>`).join(""),
 tree:()=>BG+'<path d="M42 70V50M42 50L26 34M42 50L58 34M26 34L18 18M26 34L34 18M58 34L50 18M58 34L66 18" stroke="#2f8f6b" stroke-width="4" fill="none" stroke-linecap="round"/>'+[[18,18],[34,18],[50,18],[66,18]].map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${["#b5338a","#d99a1e","#1f7a8c","#6a46ad"][i]}"/>`).join(""),
 body:()=>BG+'<path d="M42 64C18 48 20 26 33 26c6 0 9 4 9 7 0-3 3-7 9-7 13 0 15 22-9 38z" fill="#d6303f"/><path d="M14 44h14l5-9 7 18 5-9h16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
};
B.lens=(c,s,t)=>`<div class="lw" aria-hidden="true"><svg class="lin" viewBox="0 0 100 100"><defs><clipPath id="lc${s}"><circle cx="42" cy="42" r="32"/></clipPath></defs><g clip-path="url(#lc${s})">${(TH[t]||TH.cells)(c,s)}</g></svg><svg viewBox="0 0 100 100"><circle cx="42" cy="42" r="32" fill="none" stroke="${c}" stroke-width="6"/><path d="M66 66L92 92" stroke="${c}" stroke-width="10" stroke-linecap="round"/></svg></div>`;
/* optional "order" column in the sheet: items sort by it (an item with no number keeps its place in the list; on a tie, numbered items go first) */
B.tiles=(el,items00)=>{const seen=get("seen")||{},fresh=[];
 /* new sheet: an ID that is not listed for this audience is not shown at all (teacher preview still shows everything) */
 const items0=items00.filter(it=>{if(B.preview)return true;const r=B.row(it.id);return !(r&&r.v3&&!r.listed)});
 const items=items0.map((it,i)=>{const r=B.row(it.id),n=r&&r.ord!==""?parseFloat(r.ord):NaN;return{it,i,n,k:isNaN(n)?i+1:n}}).sort((a,b)=>a.k-b.k||(isNaN(a.n)-isNaN(b.n))||a.i-b.i);
 el.innerHTML=items.map(({it,i})=>{const rw=B.row(it.id),ti=(rw&&rw.title)||it.title,ds=(rw&&rw.desc)||it.desc,c=it.color||COLORS[i%COLORS.length],open=B.released(it),k=it.key||("t"+i),isNew=open&&!seen[k];if(isNew)fresh.push(k);
  if(!open)return`<div class="tile locked" style="--c:${c}" aria-label="Not yet discovered">${B.lens(c,i+1,it.theme)}<div class="tt"><b>Not yet discovered</b></div></div>`;
  return`<a class="tile${isNew?" fresh":""}" style="--c:${c}" href="${it.url}">${B.lens(c,i+1,it.theme)}<div class="tt">${it.sub?`<small>${esc(it.sub)}</small>`:""}<b>${esc(ti)}</b>${ds?`<span>${esc(ds)}</span>`:""}</div></a>`}).join("");
 if(fresh.length)setTimeout(()=>{el.querySelectorAll(".fresh").forEach(t=>t.classList.remove("fresh"));fresh.forEach(k=>seen[k]=1);set("seen",seen)},700)};

/* ===== Unit cards (the class home page and the unit pages) =====
   The images live in /assets/units/: card-N.jpg (1200x300 banner) and mag-N.png (the unit's magnifying glass).
   Each unit in units.js can have  short:"..."  (the title used on a small card; \n makes a line break). The full title is used on the big banner. */
const ushort=(x,full)=>esc(x.short||full).replace(/\n/g,"<br>");
const udate=s=>{const d=s&&new Date(s+"T00:00:00");return d&&!isNaN(d)?d.toLocaleDateString("en-US",{month:"short",day:"numeric"}):""};
/* the small tag on an open activity card: "New" for the first 3 days after release, then "Released Dec 8". With no known date it just says "Open". */
const relTag=(it,rw)=>{const a=rw&&rw.rel?pdate(rw.rel):(it.release?new Date(it.release+"T00:00:00"):null),now=new Date();
 if(!a||isNaN(a)||a>now)return{t:"Open"};
 if(now<new Date(a.getFullYear(),a.getMonth(),a.getDate()+3))return{t:"New",n:1};
 return{t:"Released "+a.toLocaleDateString("en-US",a.getFullYear()===now.getFullYear()?{month:"short",day:"numeric"}:{month:"short",day:"numeric",year:"numeric"})}};
/* the activity cards: each carries the unit's magnifying glass */
B.kindIcons={lab:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/></svg>',sim:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="2.2" fill="currentColor"/><circle cx="15" cy="12" r="2.2" fill="currentColor"/><circle cx="8" cy="17" r="2.2" fill="currentColor"/></svg>',data:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 20V11M12 20V5M19 20v-7"/></svg>',review:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/></svg>'};
B.kindNames={lab:"Lab or exploration",sim:"Simulation",data:"Data and reference",review:"Review and practice"};
B.unitCards=(el,items00,N,def)=>{const seen=get("seen")||{},fresh=[];
 const items0=items00.filter(it=>{if(B.preview)return true;const r=B.row(it.id);return !(r&&r.v3&&!r.listed)});
 const items=items0.map((it,i)=>{const r=B.row(it.id),n=r&&r.ord!==""?parseFloat(r.ord):NaN;return{it,i,n,k:isNaN(n)?i+1:n}}).sort((a,b)=>a.k-b.k||(isNaN(a.n)-isNaN(b.n))||a.i-b.i);
 const mg='<img class="mg" src="/assets/units/mag-'+N+'.png" alt="" width="84" height="84">';
 el.classList.remove("tiles");el.classList.add("uacts");
 el.innerHTML=items.map(({it,i})=>{const rw=B.row(it.id),ti=(rw&&rw.title)||it.title,ds=(rw&&rw.desc)||it.desc,open=B.released(it),k=it.key||("t"+i),isNew=open&&!seen[k];if(isNew)fresh.push(k);const tg=relTag(it,rw);
  if(!open)return'<div class="ac lk" aria-label="Not yet discovered">'+mg+'<span class="at"><b>Not yet discovered</b></span></div>';
  const kd=def||B.kindOf(it,/-sim$/.test(String(it.id||""))?"sim":"lab");
  return'<a class="ac'+(isNew?" fresh":"")+'" href="'+it.url+'"><span class="mgw k-'+kd+'">'+mg+'<span class="bd">'+B.kindIcons[kd]+'</span></span><span class="at"><b>'+esc(ti)+'</b><span class="kd k-'+kd+'">'+B.kindIcons[kd]+B.kindNames[kd]+'</span>'+(ds?'<span class="ad">'+esc(ds)+'</span>':"")+'<i class="pl'+(tg.n?" new":"")+'">'+tg.t+'</i></span></a>'}).join("");
 if(fresh.length)setTimeout(()=>{el.querySelectorAll(".fresh").forEach(t=>t.classList.remove("fresh"));fresh.forEach(k=>seen[k]=1);set("seen",seen)},700)};
/* the big banner at the top of a unit page */
B.unitHero=(el,N,title,lock)=>{if(!el)return;el.innerHTML='<div class="uhero'+(lock?" lk":"")+'"><img src="/assets/units/card-'+N+'.jpg" alt=""><span class="utx" aria-hidden="true"><span class="un2">Unit '+N+'</span><span class="ut2">'+esc(title)+'</span></span></div>'};
/* the class home page: the current unit as a big banner with its activities, then the other units as small cards */
B.unitHome=(el,list,C)=>{
 const vis=x=>{if(B.preview)return true;const r=B.row("rhs/"+C+"/u"+x.n);return !(r&&r.v3&&!r.listed)};
 const L=list.filter(vis),idOf=x=>"rhs/"+C+"/u"+x.n,urlOf=x=>"/rhs/"+C+"/u"+x.n+".html";
 /* "current" is decided by the real dates, even in teacher preview */
 const realRel=x=>{const pv=B.preview;B.preview=false;try{return B.released({id:idOf(x),release:x.release})}finally{B.preview=pv}};let cur=null;L.forEach(x=>{if(realRel(x))cur=x});
 const title=x=>{const rw=B.row(idOf(x));return(rw&&rw.title)||x.title};
 let h="";
 if(cur)h+='<a class="uhero" href="'+urlOf(cur)+'"><img src="/assets/units/card-'+cur.n+'.jpg" alt=""><span class="utx"><span class="cu">Current unit</span><span class="un2">Unit '+cur.n+'</span><span class="ut2">'+esc(title(cur))+'</span></span></a><div id="uacts" class="uacts" aria-label="Activities in the current unit"></div>';
 const rest=L.filter(x=>x!==cur);
 if(rest.length){h+='<h2 class="uh2">'+(cur?"Previous and Upcoming Units":"Upcoming Units")+'</h2><div class="ucards">'+rest.map(x=>{
   const open=B.released({id:idOf(x),release:x.release}),real=realRel(x),rw=B.row(idOf(x)),a=rw&&rw.rel?pdate(rw.rel):null;
   const st=real?(cur&&x.n<cur.n?"Completed":"Open"):(a?"Opens "+a.toLocaleDateString("en-US",{month:"short",day:"numeric"}):(udate(x.release)?"Opens "+udate(x.release):"Coming soon"));
   const hide=!real&&!B.preview;/* a unit that has not opened: blurred art and "Coming soon" instead of its title (teacher preview still sees the real thing) */
   const inner='<img src="/assets/units/card-'+x.n+'.jpg" alt=""><span class="utx"><span class="un2">Unit '+x.n+'</span><span class="ut2">'+(hide?"Coming soon":ushort(x,title(x)))+'</span></span><span class="ch">'+st+'</span>';
   return open?'<a class="uc'+(hide?" lk":"")+'" href="'+urlOf(x)+'" aria-label="Unit '+x.n+': '+esc(title(x))+'">'+inner+'</a>':'<div class="uc'+(hide?" lk":"")+'" aria-label="Unit '+x.n+': '+(hide?"Coming soon":esc(title(x)))+', '+st+'">'+inner+'</div>'}).join("")+'</div>'}
 el.classList.remove("tiles");el.innerHTML=h;
 if(cur){const ac=BVL.unitActs(C,cur.n,cur);if(ac.length){const host=document.getElementById("uacts"),dk=C==="hon"?"sim":"lab",ks=["lab","sim","data","review"],by={};ks.forEach(k=>by[k]=ac.filter(a=>B.kindOf(a,dk)===k));
   if(ks.filter(k=>by[k].length).length>1){const T={lab:["Virtual labs & explorations","Guided activities with questions to answer along the way."],sim:["Independent simulators","Open-ended tools to explore on your own, as many times as you like."],data:["Data and reference tools","Real data and background information to explore and refer to as you answer your questions."],review:["Review and practice","Build practice tests from everything in the unit and track your progress."]};
    host.className="";host.innerHTML=ks.filter(k=>by[k].length).map(k=>'<section class="ugrp"><h3 class="k-'+k+'">'+B.kindIcons[k]+T[k][0]+'</h3><p>'+T[k][1]+'</p><div class="uacts" id="ug-'+k+'"></div></section>').join("");
    ks.forEach(k=>{if(by[k].length)B.unitCards(document.getElementById("ug-"+k),by[k],cur.n,k)})}
   else B.unitCards(host,ac,cur.n,ks.find(k=>by[k].length))}else document.getElementById("uacts").outerHTML='<p class="gd" style="color:var(--muted,#6a647a);font-weight:600">Activities for this unit are on the way.</p>'}};
document.addEventListener("DOMContentLoaded",B.bar);
const gearPage=()=>B.isActivity()||/^\/iv\/hon\/cce-exp\.html$/.test(location.pathname);
const mg=()=>{if(gearPage())B.mountGear()};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mg);else mg();
/* Where did the visitor come from? Open Access pages and class (rhs) pages leave a note for this browser tab.
   An activity page then points its "back to Unit N" link to the right place: the class unit page, or the Open Access page. */
B.fixBack=()=>{try{const path=location.pathname,SS=window.sessionStorage;
 if(/^\/(explore|openaccess)\/|^\/catalog\//.test(path)){SS.setItem("bvl:from","open");return}
 if(/^\/rhs\//.test(path)){SS.setItem("bvl:from","rhs");return}
 }catch(e){}};
B.fixBack();
/* ---- save safety (Dec 2026): in-app browser notice, backup reminder, persistent-storage request.
   Student work only lives in this browser, so these help students keep it. Display and reminders only; saved data is never changed. ---- */
B.browserKind=()=>{const ua=navigator.userAgent||"",ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
 if(/Schoology|FBAN|FBAV|Instagram|MicroMessenger|; wv\)/i.test(ua))return"app";
 if(ios&&/AppleWebKit/.test(ua)&&!/Safari\//.test(ua)&&!/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua))return"app";
 return"browser"};
/* Which section / icon an activity gets: the Publish tab's "type" column wins (Lab, Exploration, Simulation, Data); otherwise the activity's group in units.js; otherwise def. */
B.kindOf=(a,def)=>{const id=String(a.id||"").toLowerCase(),e=B.sched&&(B.sched[id]||(window.BVL_ALIAS&&B.sched[String(BVL_ALIAS[id]||"").toLowerCase()])),m=/\/rhs\/(hon|bio|con)\//.exec(location.pathname),ab=e&&e.v3&&e.blk&&e.blk[m?m[1]:/^(hon|bio|con)$/.test(B.course&&B.course()||"")?B.course():"pub"],s=String((ab&&ab.type)||(e&&e.type)||"").toLowerCase();
 if(/^rev/.test(s))return"review";if(/^(data|ref)/.test(s))return"data";if(/^sim/.test(s))return"sim";if(/^(lab|expl)/.test(s))return"lab";
 const g=a.group;if(g==="data"||g==="sim"||g==="lab"||g==="review")return g;return def||"lab"};
B.markBackup=()=>{set("lastbackup",{t:Date.now()})};
B.lastSave=()=>{const u=B.user();if(!u)return 0;const d=get("data:"+u.id)||{};let t=0;Object.keys(d).forEach(k=>{if(d[k]&&d[k].t>t)t=d[k].t});return t};
B.ago=t=>{if(!t)return"never";const m=Math.round((Date.now()-t)/60000);if(m<2)return"just now";if(m<60)return m+" minutes ago";const h=Math.round(m/60);if(h<48)return h+" hour"+(h>1?"s":"")+" ago";const d=Math.round(h/24);return d+" days ago"};
B.saveInfo=el=>{const lb=get("lastbackup"),d=document.createElement("p");d.className="bvl-s";d.innerHTML="<b>Last backup:</b> "+(lb?B.ago(lb.t):"never. Tap <b>Save progress file</b> below to download your current progress.")+' <a href="'+ROOT+'storagecheck.html">Check that saving works on this device</a>';if(location.pathname.indexOf("/iv/bio/")===0)d.innerHTML+='<br><b>Read-aloud voice:</b> <a href="'+ROOT+'my-work.html#voice">choose a voice and speed</a>';el.querySelector(".bvl-box")&&el.querySelector(".bvl-box").appendChild(d)};
/* Read-aloud voice (device setting): a student picks a voice and speed once on My work; every read-aloud button then uses it. Saved as bvl:voice on this device only. */
B.voicePrefs=()=>Object.assign({n:"",r:.9},get("voice")||{});
B.voices=()=>{try{return (window.speechSynthesis&&speechSynthesis.getVoices()||[]).filter(v=>/^en/i.test(v.lang))}catch(e){return[]}};
B.applyVoice=u=>{try{const p=B.voicePrefs();if(p.n){const v=B.voices().find(x=>x.name===p.n);if(v){u.voice=v;u.lang=v.lang}}u.rate=+p.r||.9}catch(e){}return u};
B.mountVoice=el=>{if(!window.speechSynthesis){el.innerHTML='<p class="bvl-s">Read-aloud is not available in this browser.</p>';return}
 const SP=[["Slower",.7],["Normal",.9],["Faster",1.1]];
 const draw=()=>{const p=B.voicePrefs(),vs=B.voices();
  el.innerHTML='<div class="bvl-vc"><h2>Read-aloud voice</h2><p class="bvl-s">Pick the voice and speed used by the <b>🔊</b> buttons in the Biology activities. This is saved on <b>this device</b> only.</p>'
   +'<label>Voice <select id="bvlvn"><option value="">Automatic (this device\'s default)</option>'+vs.map(v=>'<option value="'+v.name.replace(/"/g,"&quot;")+'"'+(v.name===p.n?" selected":"")+'>'+v.name.replace(/</g,"&lt;")+" ("+v.lang+")</option>").join("")+'</select></label>'
   +'<label>Speed <select id="bvlvr">'+SP.map(x=>'<option value="'+x[1]+'"'+(Math.abs(x[1]-p.r)<.05?" selected":"")+">"+x[0]+"</option>").join("")+'</select></label>'
   +'<button type="button" id="bvlvt" class="bvl-b">🔊 Hear a sample</button>'+(vs.length?"":'<p class="bvl-s">No English voices were found on this device.</p>')+'</div>';
  const save=()=>{set("voice",{n:el.querySelector("#bvlvn").value,r:+el.querySelector("#bvlvr").value})};
  el.querySelector("#bvlvn").onchange=el.querySelector("#bvlvr").onchange=save;
  el.querySelector("#bvlvt").onclick=()=>{save();const S=speechSynthesis;S.cancel();S.speak(B.applyVoice(new SpeechSynthesisUtterance("Hello! This is how read aloud will sound in your activities. Cells are the basic units of life.")))}};
 draw();if(speechSynthesis.onvoiceschanged!==undefined)speechSynthesis.onvoiceschanged=draw};
B.persist=()=>{try{if(B.user()&&navigator.storage&&navigator.storage.persist){const p=get("persisted");if(p&&p.r)return;navigator.storage.persist().then(r=>set("persisted",{r:!!r,t:Date.now()})).catch(()=>{})}}catch(e){}};
B.safetyUI=()=>{try{if(window.top!==window||B.preview||document.documentElement.classList.contains("emb"))return;
 const SS=sessionStorage;
 if(B.browserKind()==="app"&&!SS.getItem("bvl:appnote")&&/^\/(rhs|iv|me|eco|evo|bs)\//.test(location.pathname)){const d=document.createElement("div");d.id="bvlapp";d.setAttribute("role","note");
  d.style.cssText="position:relative;z-index:60;background:#fff3cd;color:#3a2e00;border-bottom:3px solid #e0a526;padding:10px 14px;font:14px/1.4 'Open Sans',system-ui,sans-serif";
  d.innerHTML="<b>⚠️ This page looks like it is open inside another app (like Schoology).</b> Work saved here may not be there when you open the site in Safari. For the best results, open this page in <b>Safari</b> (or Chrome) and always use the same one. <span style='display:block;margin-top:4px'>Tap the <b>Safari / compass</b> or <b>share</b> icon, or the <b>⋯</b> menu, then choose <b>Open in Safari</b>.</span> <button type='button' id='bvlcp' style='margin-top:6px;font:700 14px inherit;font-family:inherit;border-radius:8px;border:2px solid #b8860b;background:#fff;padding:6px 12px;cursor:pointer'>Copy page link</button> <button type='button' id='bvlx' style='margin:6px 0 0 6px;font:700 14px inherit;font-family:inherit;border-radius:8px;border:2px solid #b8860b;background:#fff;padding:6px 12px;cursor:pointer'>Got it</button>";
  document.body.insertBefore(d,document.body.firstChild);
  d.querySelector("#bvlx").onclick=()=>{SS.setItem("bvl:appnote","1");d.remove()};
  d.querySelector("#bvlcp").onclick=e=>{const b=e.target,u=location.origin+location.pathname;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>{b.textContent="Copied!"},()=>{b.textContent=u})}}
 if(B.isActivity()&&B.user()){const lb=get("lastbackup"),sn=get("remsnooze"),ls=B.lastSave(),now=Date.now();
  if(ls&&(!lb||now-lb.t>3*864e5)&&(!sn||now>sn.t)){setTimeout(()=>{if(document.getElementById("bvlrem"))return;const t=document.createElement("div");t.id="bvlrem";t.setAttribute("role","note");
   t.style.cssText="position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:70;max-width:min(520px,94vw);background:#241a38;color:#fff;border-radius:14px;padding:12px 14px;font:14px/1.4 'Open Sans',system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35)";
   t.innerHTML="💾 <b>Back up your work.</b> Your answers live on this device only. Open the <b>Save my progress</b> box at the bottom of the page and <b>download your current progress</b>. <div style='margin-top:8px;display:flex;gap:8px;flex-wrap:wrap'><button type='button' id='bvlro' style='font:700 14px inherit;font-family:inherit;border-radius:8px;border:0;background:#8fe0b0;color:#10301c;padding:7px 12px;cursor:pointer'>Take me there</button><button type='button' id='bvlrx' style='font:700 14px inherit;font-family:inherit;border-radius:8px;border:2px solid #8f86a8;background:none;color:#fff;padding:5px 12px;cursor:pointer'>Remind me tomorrow</button></div>";
   document.body.appendChild(t);
   t.querySelector("#bvlrx").onclick=()=>{set("remsnooze",{t:Date.now()+864e5});t.remove()};
   t.querySelector("#bvlro").onclick=()=>{const f=document.getElementById("bvlfsave");if(f){f.open=true;f.scrollIntoView({behavior:"smooth",block:"start"})}t.remove()}},4000)}}
 B.persist()}catch(e){}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>B.safetyUI());else setTimeout(()=>B.safetyUI(),0);
/* activity page wording shared by page headers, PDFs and Grade Reports (Catalog title, context line) */
(function(){var TOPIC={eco:"Ecosystem Interactions & Dynamics",me:"Matter & Energy",iv:"Inheritance & Variation",evo:"Evolution",bs:"Body Systems"},
 RHS={hon:"RHS Honors Biology",bio:"RHS Biology",con:"RHS Concepts of Biology"},
 PUB={hon:"Honors Biology",bio:"Biology",con:"Biology"},
 KIND={lab:"Lab",exp:"Exploration",expl:"Exploration",exploration:"Exploration",sim:"Simulation",simulation:"Simulation",data:"Data & reference",ref:"Data & reference",review:"Review"};
function pid(){return decodeURIComponent(location.pathname).replace(/^\/+/,"").replace(/\.html$/,"").replace(/\/+$/,"").toLowerCase()}
function entry(id){var S=B.sched||{},e=S[id]||(window.BVL_ALIAS&&S[String(BVL_ALIAS[id]||"").toLowerCase()]);
 if(!e){var p=id.split("/");while(p.length>2&&!e){p.pop();e=S[p.join("/")]}}return e&&e.v3?e:null}
function baseId(id){var S=B.sched||{},p=id.split("/");while(p.length>2&&!S[p.join("/")]&&!(window.BVL_ALIAS&&BVL_ALIAS[p.join("/")]))p.pop();return p.join("/")}
function course(){var p=B.user&&B.user()&&B.profile&&B.profile(),c=p&&p.course;return/^(hon|bio|con)$/.test(c||"")?c:""}
function kindName(id,e,r){var t=String((r&&r.type)||(e&&e.type)||"").toLowerCase().replace(/[^a-z]/g,"");
 if(!t){var m=id.match(/-(lab|exp|sim)$/);t=m?m[1]:""}
 for(var k in KIND)if(t===k||(t&&t.indexOf(k)===0&&k.length>2))return KIND[k];return""}
function unitPart(id,c){try{var n=B.unitOf(id,c);if(n==null||isNaN(n))return"";var L=B.unitLists()[c]||[],u=null;
 L.forEach(function(x){if(x.n===n)u=x});var nm=u?String(u.short||u.title||"").replace(/\s*\n\s*/g," "):"";return"Unit "+n+(nm?": "+nm:"")}catch(x){return""}}
/* the context line as text (null if it cannot be worked out) */
B.ctxLine=function(forceCourse){var id=baseId(pid()),e=entry(id),c=forceCourse||course(),parts=[],lv=(e&&e.level)||(id.split("/")[1]||"hon");
 if(!/^(hon|bio|con)$/.test(lv))lv="hon";
 var r=null;try{r=B.row(id,c||"pub")}catch(x){}
 if(c){parts.push(RHS[c]);var u=unitPart(id,c);if(u)parts.push(u)}
 else{var cls=PUB[lv];var tp=e&&e.topic||id.split("/")[0];var top=TOPIC[tp]||"";var sub=e&&e.sub||"";
  parts.push(cls);if(top)parts.push(top+(sub?" \u203a "+sub:""))}
 var k=kindName(id,e,r);if(k)parts.push(k);
 return parts.join(" \u00b7 ")};
B.pageTitle=function(fallback){var e=entry(pid());return(e&&e.title)||fallback||document.title};
B.pageDesc=function(fallback){var e=entry(pid());return(e&&e.desc)||fallback||""};
/* context lines inside part pages (data-pgx="ctx") fill in once the sheet and the unit list have loaded */
B.refreshCtx=function(){var l=B.ctxLine();document.querySelectorAll('[data-pgx="ctx"]').forEach(function(x){if(l&&x.textContent!==l)x.textContent=l})};
var need=function(){return document.querySelector('[data-pgx="ctx"]')};
var run=function(){if(!need())return;B.refreshCtx();if(B.loadSchedule)B.loadSchedule(B.refreshCtx);
 if(!window.BVL_UNITS){var u=document.createElement("script");u.src=B.root+"assets/units.js";u.onload=function(){if(window.BVL_CFG)B.cfg=window.BVL_CFG;B.refreshCtx()};document.head.appendChild(u)}};
[300,1200,3000].forEach(function(t){setTimeout(run,t)});
})();
/* activity page header (context line, Catalog title and description): loaded only on pages that mark a title with data-ph */
{const ph=()=>{if(document.querySelector("[data-pg]")&&!window.BVL_PG){const x=document.createElement("script");x.src=ROOT+"assets/pagehead.js";document.head.appendChild(x)}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ph);else setTimeout(ph,0)}
})();
;(function(){try{if(window.top!==window||/^\/(catalog|teacheraccess)\//.test(location.pathname))return;var s=document.createElement("script");s.src="/assets/report.js";s.defer=true;(document.head||document.documentElement).appendChild(s)}catch(e){}})();
