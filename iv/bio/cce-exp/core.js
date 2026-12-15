/* Concepts Cancer Cell Exploration: worksheet widgets (choices, dropdown blanks, drag cards, pictures, read-aloud).
   Copied from /iv/bio/cc-exp/core.js. Saves under its own key ("bioce", or window.LAB_KEY if a page sets it) so activities never mix.
   Everything is saved in this browser (BVL.save) and printed to the PDF. Needs /assets/bvl.js first. */
(function(){
const K=window.LAB_KEY||"bioce",B=()=>window.BVL;
const D=window.LAB_D={mc:{},ans:{},data:{},cap:{},pr:{},sig:"",done:{},order:[]};
const L=window.LAB={D,K,items:[],part:""};
/* Two open tabs (or a stale page) must not erase each other's answers: before saving, pull in the stored value of every item this page has not changed itself, and write only our own changes. */
const SEC=["mc","ans","data","cap","pr","done"];let BASE={};
const snap=()=>{BASE={};SEC.forEach(k=>{BASE[k]={};Object.keys(D[k]).forEach(i=>BASE[k][i]=JSON.stringify(D[k][i]))});BASE.order=JSON.stringify(D.order);BASE.sig=JSON.stringify(D.sig)};snap();
const merge=()=>{const d=B()&&B().load(K);if(!d)return;
 SEC.forEach(k=>{const st=d[k]||{};Object.keys(st).forEach(i=>{const sj=JSON.stringify(st[i]);if(!(i in D[k])||(JSON.stringify(D[k][i])===BASE[k][i]&&sj!==BASE[k][i])){D[k][i]=st[i];BASE[k][i]=sj}})});
 if(JSON.stringify(D.order)===BASE.order&&d.order&&JSON.stringify(d.order)!==BASE.order){D.order=d.order;BASE.order=JSON.stringify(D.order)}
 if(JSON.stringify(D.sig)===BASE.sig&&d.sig!=null&&JSON.stringify(d.sig)!==BASE.sig){D.sig=d.sig||"";BASE.sig=JSON.stringify(D.sig)}};
L.load=()=>{const d=B()&&B().load(K);if(d){["mc","ans","data","cap","pr","done"].forEach(k=>D[k]=d[k]||{});D.order=d.order||[];D.sig=d.sig||""};snap()};
let tm;L.save=()=>{if(!B())return;clearTimeout(tm);tm=setTimeout(L.saveNow,250)};
L.saveNow=()=>{if(!B())return;merge();const sc=Object.values(D.mc).filter(q=>!q.pred),n=sc.filter(q=>q.d).length,w=Object.values(D.ans).filter(v=>v&&v.trim()).length;
 B().save(K,{title:window.LAB_TITLE||"Cancer Cell Exploration (Concepts)",summary:n+" of "+sc.length+" questions answered, "+w+" written answers",mc:D.mc,ans:D.ans,data:D.data,cap:D.cap,pr:D.pr,done:D.done,order:D.order,sig:D.sig});snap()};
addEventListener("pagehide",()=>L.saveNow());document.addEventListener("visibilitychange",()=>{if(document.hidden)L.saveNow()});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
L.esc=esc;
const strip=t=>String(t||"").replace(/<[^>]+>/g,"");
L.strip=strip;
/* text that is safe for the PDF's plain fonts */
L.pt=t=>strip(t).replace(/[₀-₉]/g,c=>String.fromCharCode(c.charCodeAt(0)-8272)).replace(/→/g,"->").replace(/≤/g,"<=").replace(/≥/g,">=").replace(/✓/g,"").replace(/[★☆]/g,"*").replace(/⁺/g,"+").replace(/⁻/g,"-").replace(/ᵢ/g,"i").replace(/[–—]/g,"-").replace(/[‘’]/g,"'").replace(/[“”]/g,"\"").replace(/[^\x00-\xFF]/g,"?");
L.flash=t=>{let e=document.getElementById("toast");if(!e){e=document.createElement("div");e.id="toast";e.className="toast";document.body.appendChild(e)}e.textContent=t;e.hidden=false;clearTimeout(L.flash.t);L.flash.t=setTimeout(()=>e.hidden=true,3200)};
/* ---- read-aloud. Any element with a .spk button inside reads its own text (dropdowns are read as "blank"). */
L.spkB=()=>'<button type="button" class="spk" aria-label="Read this aloud" title="Read aloud">🔊</button>';
const SAY=[[/CO₂/g,"carbon dioxide"],[/O₂/g,"oxygen"],[/H₂O/g,"water"],[/Na⁺\/K⁺/g,"sodium potassium"],[/Na⁺/g,"sodium"],[/K⁺/g,"potassium"],[/\bATP\b/g,"A T P"],[/→/g," to "],[/×/g," times"],[/\be\.g\./g,"for example"],[/\bG0\b/g,"G zero"],[/\bG1\b/g,"G one"],[/\bG2\b/g,"G two"]];
L.sayClean=t=>{t=String(t||"");SAY.forEach(r=>t=t.replace(r[0],r[1]));return t.replace(/[🔊✓⬇←→▶❚↺🔍👣📷📖]/gu," ").replace(/\s+/g," ").trim()};
L.readText=el=>{const c=el.cloneNode(true);c.querySelectorAll(".spk,.fb,.czr button,.note.nr,.tag,.capw").forEach(e=>e.remove());c.querySelectorAll("select").forEach(e=>e.replaceWith(" blank, "));
 const op=[...c.querySelectorAll(".opt")];op.forEach((e,i)=>{e.textContent=" Choice "+(i+1)+": "+e.textContent+". "});
 c.querySelectorAll("p,li,tr,div,h2,h3,td").forEach(e=>e.append(". "));return L.sayClean(c.textContent).replace(/(\.\s*){2,}/g,". ")};
L.say=(t,btn)=>{const S=window.speechSynthesis;if(!S){L.flash("Read-aloud is not available in this browser.");return}
 const was=btn&&btn.classList.contains("on");S.cancel();document.querySelectorAll(".spk.on").forEach(b=>b.classList.remove("on"));if(was)return;
 const u=new SpeechSynthesisUtterance(t);u.lang="en-US";u.rate=.9;if(window.BVL&&BVL.applyVoice)BVL.applyVoice(u);if(btn){btn.classList.add("on");u.onend=u.onerror=()=>btn.classList.remove("on")}S.speak(u)};
document.addEventListener("click",e=>{const b=e.target.closest(".spk");if(!b)return;e.preventDefault();e.stopPropagation();const host=b.closest("[data-say],.q,.info,.bgb,.say,.box,.wbc")||b.parentElement;L.say(b.dataset.t?L.sayClean(b.dataset.t):L.readText(host),b)},true);
/* add a 🔊 button to the start of an element (for background text and directions) */
L.addSpk=el=>{if(el&&!el.querySelector(":scope > .spk"))el.insertAdjacentHTML("afterbegin",L.spkB());return el};
const ord=(t,id)=>{if(!D.order.some(o=>o.id===id))D.order.push({t,id,part:L.part})};
L.reg=(id,q,a,pred)=>{ord("mc",id);if(!L.items.some(x=>x.id===id&&x.t==="mc"))L.items.push({part:L.part,t:"mc",id});if(!D.mc[id])D.mc[id]={q:strip(q),a:strip(a),w:0,d:0,pred:pred?1:0,pick:""};else{D.mc[id].q=strip(q);D.mc[id].a=strip(a);D.mc[id].pred=pred?1:0}};
const mark=(h,ok)=>{h.classList.remove("ok","no");if(ok!=null)h.classList.add(ok?"ok":"no")};

/* ---- multiple choice. opts are HTML. correct = index, array of indexes, or a function returning an index (or null when it cannot be decided yet) */
L.shuf=(n,seed)=>{let h=2166136261;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619);const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){h=Math.imul(h^(h>>>15),2246822519)+i|0;const j=Math.abs(h)%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
L.choice=(host,id,prompt,opts,correct,o)=>{o=o||{};const pred=!!o.pred;const ord=o.fixed?opts.map((_,i)=>i):L.shuf(opts.length,id);
 const ansText=()=>{if(pred)return"(prediction)";const c=typeof correct==="function"?correct():correct;return c==null?"(depends on your data)":[].concat(c).map(i=>strip(opts[i])).join(" or ")};
 L.reg(id,prompt,ansText(),pred);
 const w=document.createElement("div");w.className="q"+(o.cls?" "+o.cls:"");
 w.innerHTML=`<p>${L.spkB()}${prompt}${pred?' <span class="tag">Prediction: no wrong answer</span>':""}</p><div class="opts ${o.row?"row":""}">${ord.map(i=>`<button type="button" class="opt" data-i="${i}">${opts[i]}</button>`).join("")}</div><div class="fb" aria-live="polite"></div>`;
 host.appendChild(w);const bs=[...w.querySelectorAll(".opt")],fb=w.querySelector(".fb");
 const st=D.mc[id];
 const paint=()=>{if(pred){bs.forEach(b=>b.classList.toggle("sel",st.pick===b.dataset.i));if(st.d)fb.textContent="Prediction saved. You will check it against real data later.";return}
  if(st.d){const c=typeof correct==="function"?correct():correct,ok=[].concat(c);bs.forEach(b=>{const i=+b.dataset.i;b.classList.toggle("right",ok.includes(i)&&st.pick===String(i))});fb.className="fb good";fb.innerHTML="✓ Correct"+(st.w?" (after "+(st.w+1)+" tries)":" on the first try")+(o.explain?". "+o.explain:"")}};
 paint();
 bs.forEach(b=>b.onclick=()=>{const i=+b.dataset.i;
  if(pred){st.pick=String(i);st.pt=strip(opts[i]);st.d=1;paint();L.save();if(o.onPick)o.onPick(i);return}
  if(st.d)return;const c=typeof correct==="function"?correct():correct;
  if(c==null){fb.className="fb bad";fb.textContent=o.wait||"Fill in your data table first, then answer.";return}
  const ok=[].concat(c).includes(i);
  if(ok){st.d=1;st.pick=String(i);st.pt=strip(opts[i]);paint();L.save();if(o.onRight)o.onRight()}
  else{st.w++;b.classList.add("wrong");b.classList.add("gone");b.disabled=true;fb.className="fb bad";fb.innerHTML="Not quite. "+(o.hint?"<b>Hint:</b> "+o.hint+" ":"")+"Try again.";L.save();setTimeout(()=>b.classList.remove("wrong"),900)}});
 return w};

/* ---- dropdown blanks inside any HTML.  {{a|*b|c}} makes a dropdown; the option starting with * is correct.  A "Check" button scores the whole group at once. */
L.cloze=(host,id,html,o)=>{o=o||{};let n=0;const keys=[];
 const body=html.replace(/\{\{([^}]+)\}\}/g,(m,s)=>{const parts=s.split("|"),i=n++;let ci=0;const opts=parts.map((p,j)=>{if(p[0]==="*"){ci=j;return p.slice(1)}return p});keys.push({c:opts[ci]});
  return`<select class="bl" data-i="${i}" aria-label="Choose an answer"><option value="">choose…</option>${L.shuf(opts.length,id+"."+i).map(j=>`<option>${esc(opts[j])}</option>`).join("")}</select>`});
 const filled=strip(html.replace(/<\/p>/g," ").replace(/<\/t[dh]>/g," | ").replace(/<\/tr>/g,"; ").replace(/\{\{([^}]+)\}\}/g,(m,q)=>{const a=q.split("|").find(x=>x[0]==="*");return"["+(a?a.slice(1):q.split("|")[0])+"]"})).replace(/\s+/g," ").trim();
 L.reg(id,o.q||"Complete the statement.",filled,false);
 const w=document.createElement("div");w.className="q cz";w.innerHTML=`${o.pre||""}<div class="czb">${L.spkB()}${body}</div><div class="czr"><button type="button" class="pbtn sm">Check</button><span class="fb" aria-live="polite"></span></div>`;
 host.appendChild(w);const ss=[...w.querySelectorAll("select.bl")],btn=w.querySelector(".czr button"),fb=w.querySelector(".fb"),st=D.mc[id];
 const vals=()=>D.data["cz:"+id]||(D.data["cz:"+id]=[]);
 vals().forEach((v,i)=>{if(ss[i]&&v)ss[i].value=v});
 const lock=()=>{ss.forEach((s,i)=>{s.disabled=true;s.classList.add("ok")});btn.hidden=true;fb.className="fb good";fb.textContent="✓ Correct"+(st.w?" (after "+(st.w+1)+" tries)":" on the first try")};
 if(st.d)lock();
 ss.forEach((s,i)=>s.onchange=()=>{vals()[i]=s.value;s.classList.remove("no");L.save()});
 btn.onclick=()=>{if(ss.some(s=>!s.value)){fb.className="fb bad";fb.textContent="Choose an answer in every box first.";return}
  let all=1;ss.forEach((s,i)=>{const ok=s.value===keys[i].c;if(!ok)all=0;s.classList.toggle("no",!ok)});
  if(all){st.d=1;lock();L.save();if(o.onRight)o.onRight()}else{st.w++;fb.className="fb bad";fb.innerHTML="At least one box is not right. Look at the red ones. "+(o.hint?"<b>Hint:</b> "+o.hint:"");L.save()}};
 return w};

/* ---- written answer (typed or Apple Pencil Scribble; pasting is blocked) */
L.write=(host,key,prompt,rows)=>{const w=document.createElement("div");w.className="q wq";
 w.innerHTML=`<p>${prompt}</p><textarea rows="${rows||4}" aria-label="Your written answer"></textarea><div class="note">Type, or write with your Apple Pencil. Pasting is turned off. Your answer saves automatically.</div>`;
 ord("w",key);host.appendChild(w);D.pr[key]=strip(prompt);const t=w.querySelector("textarea");t.value=D.ans[key]||"";
 if(B()&&B().noPaste)B().noPaste(t,()=>{w.querySelector(".note").textContent="Pasting is turned off. Please type or handwrite your own words."});
 t.addEventListener("input",()=>{D.ans[key]=t.value;L.save()});t.addEventListener("blur",L.saveNow);return t};

/* save a canvas as a white-background JPEG for the PDF */
L.shot=(key,cv,cap)=>{try{const t=document.createElement("canvas");t.width=cv.width;t.height=cv.height;const x=t.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,t.width,t.height);x.drawImage(cv,0,0);
 const sc=Math.min(1,900/t.width),o=document.createElement("canvas");o.width=Math.round(t.width*sc);o.height=Math.round(t.height*sc);o.getContext("2d").drawImage(t,0,0,o.width,o.height);
 if(B())B().save("img:"+K+":"+key,{d:o.toDataURL("image/jpeg",.85),w:o.width,h:o.height,cap:cap||""});D.cap[key]=1;L.save();return true}catch(e){return false}};
/* save an <svg> element as a picture for the PDF (drawn onto a canvas first) */
L.svgShot=(key,svg,cap,scale)=>new Promise(res=>{try{const vb=svg.viewBox.baseVal,sc=scale||1.5,w=Math.round(vb.width*sc),h=Math.round(vb.height*sc);
 const c=svg.cloneNode(true);c.setAttribute("width",w);c.setAttribute("height",h);c.setAttribute("xmlns","http://www.w3.org/2000/svg");c.setAttribute("font-family","Open Sans, Arial, sans-serif");
 c.querySelectorAll("[data-noshot]").forEach(e=>e.remove());
 const src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(c)),im=new Image();
 im.onload=()=>{const cv=document.createElement("canvas");cv.width=w;cv.height=h;cv.getContext("2d").drawImage(im,0,0);res(L.shot(key,cv,cap))};im.onerror=()=>res(false);im.src=src}catch(e){res(false)}});
L.img=k=>{const d=B()&&B().load("img:"+K+":"+k);return d?d:null};
/* mark a part finished (sequential unlock on the main page) */
L.finish=p=>{D.done[p]=1;L.saveNow()};
/* ---- drag-and-drop ordering: cards[i] belongs in zones[i]. Drag, or tap a card then tap a box. */
L.dnd=(host,id,prompt,zones,cards,o)=>{o=o||{};const names=o.names||cards.map((c,i)=>"card "+(i+1));
 L.reg(id,prompt,zones.map((z,i)=>z+": "+names[i]).join("; "),false);const st=D.mc[id],key="dnd:"+id;
 let S=D.data[key];if(!S){const ord=cards.map((c,i)=>i);for(let i=ord.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]]}if(ord.every((v,i)=>v===i))ord.push(ord.shift());S=D.data[key]={z:zones.map(()=>-1),ord}}
 const w=document.createElement("div");w.className="q dnd";
 w.innerHTML=`<p>${L.spkB()}${prompt}</p><div class="dz">${zones.map((z,i)=>`${i&&!o.noar?'<div class="dar" aria-hidden="true">\u2192</div>':""}<div class="zbox" data-z="${i}"><div class="zlab">${z}</div><div class="zcard"></div></div>`).join("")}</div><div class="dtray" aria-label="Diagrams to place"></div><div class="czr"><button type="button" class="pbtn sm dchk">Check</button><button type="button" class="pbtn ghost sm drst">Start over</button><span class="fb" aria-live="polite"></span></div>`;
 host.appendChild(w);const fb=w.querySelector(".fb"),tray=w.querySelector(".dtray"),chk=w.querySelector(".dchk"),rst=w.querySelector(".drst");let sel=-1;
 const card=c=>`<button type="button" class="dcard" data-c="${c}" aria-label="Diagram ${c+1}">${cards[c]}</button>`;
 const draw=()=>{const placed=S.z.filter(v=>v>=0);tray.innerHTML=S.ord.filter(c=>!placed.includes(c)).map(card).join("");
  w.querySelectorAll(".zbox").forEach((b,i)=>{b.querySelector(".zcard").innerHTML=S.z[i]>=0?card(S.z[i]):"";b.classList.toggle("tgt",sel>=0);b.classList.toggle("okz",!!st.d)});
  w.querySelectorAll(".dcard").forEach(b=>b.classList.toggle("sel",+b.dataset.c===sel));
  if(st.d){tray.hidden=true;chk.hidden=true;rst.hidden=true;fb.className="fb good";fb.textContent="\u2713 Correct"+(st.w?" (after "+(st.w+1)+" tries)":" on the first try")}};
 const put=(z,c)=>{if(st.d)return;const from=S.z.indexOf(c),old=S.z[z];if(from>=0)S.z[from]=old>=0?old:-1;S.z[z]=c;sel=-1;fb.textContent="";draw();L.save()};
 let g=null,sx,sy,mv=0,cc=-1;
 w.addEventListener("pointerdown",e=>{const b=e.target.closest(".dcard");if(!b||st.d)return;cc=+b.dataset.c;sx=e.clientX;sy=e.clientY;mv=0;g=document.createElement("div");g.className="dragg";g.style.width="150px";g.innerHTML=cards[cc];g.style.display="none";document.body.appendChild(g)});
 addEventListener("pointermove",e=>{if(!g)return;if(Math.hypot(e.clientX-sx,e.clientY-sy)>8)mv=1;if(mv){g.style.display="block";g.style.left=e.clientX-75+"px";g.style.top=e.clientY-30+"px"}});
 const end=e=>{if(!g)return;g.remove();g=null;const c=cc;cc=-1;
  if(!mv){const inZone=S.z.indexOf(c);if(inZone>=0){S.z[inZone]=-1;sel=-1;draw();L.save()}else{sel=sel===c?-1:c;draw()}return}
  const t=document.elementFromPoint(e.clientX,e.clientY),z=t&&t.closest&&t.closest(".zbox");if(z&&w.contains(z))put(+z.dataset.z,c);else if(S.z.includes(c)){S.z[S.z.indexOf(c)]=-1;draw();L.save()}};
 addEventListener("pointerup",end);addEventListener("pointercancel",()=>{if(g){g.remove();g=null}});
 w.addEventListener("click",e=>{const z=e.target.closest(".zbox");if(z&&sel>=0&&!e.target.closest(".dcard"))put(+z.dataset.z,sel)});
 rst.onclick=()=>{if(st.d)return;S.z=zones.map(()=>-1);sel=-1;fb.textContent="";draw();L.save()};
 chk.onclick=()=>{if(st.d)return;if(S.z.some(v=>v<0)){fb.className="fb bad";fb.textContent="Put a diagram in every box first.";return}
  const bad=S.z.map((v,i)=>v!==i);if(!bad.some(Boolean)){st.d=1;st.pick="ok";draw();L.save();return}
  st.w++;L.save();fb.className="fb bad";fb.textContent="Not quite. The wrong ones went back to the tray. Look again.";
  bad.forEach((b,i)=>{if(b)S.z[i]=-1});draw()};
 draw();return w};
})();
