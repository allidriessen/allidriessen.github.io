/* Honors Unit 3 review: test builder. Questions come from bank.js (window.U3BANK). Scores are saved with BVL.save under "rv:hon3". */
(function(){
const B=window.BVL,K="rv:hon3",BANK=window.U3BANK,$=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const GROUPS=[["Membrane and transport",["Homeostasis and feedback","Membrane structure","Passive transport","Active transport","Vesicles and bulk transport","Mixed membrane and transport"]],
 ["Cell size",["Cell size and surface area to volume"]],
 ["Cell communication",["Cell communication","Cell communication and the cell cycle"]],
 ["Cell cycle",["Cell cycle: phases and checkpoints","Cell cycle regulation","Cell cycle and cancer"]],
 ["Cancer",["Cancer cells and tumors","Cancer risk factors and screening"]]];
/* which learning targets (Standards tab of the Release Dates sheet) each topic group practices; the results page rolls the group scores up by target */
const GTARGETS={"Membrane and transport":["9L.1.2.1.1-CCC-1","9L.1.2.1.1-CCC-2","9L.3.1.1.1-CCC-1"],"Cell size":["9L.3.1.1.1-CCC-1"],"Cell communication":["9L.1.2.1.1-DCI-1"],"Cell cycle":["9L.3.1.1.2-SEP-1","9L.3.1.1.2-CCC-1","9L.3.1.1.2-DCI-1"],"Cancer":["9L.3.1.1.2-CCC-1","9L.4.1.1.2-DCI-1"]};
const NICE={"Homeostasis and feedback":"Homeostasis","Mixed membrane and transport":"Membrane and transport mixed","Cell size and surface area to volume":"Cell size and surface area to volume","Cell communication and the cell cycle":"Cell communication and the cell cycle"};
const nice=t=>NICE[t]||t;
const byTopic={};BANK.items.forEach(q=>{(byTopic[q.t]=byTopic[q.t]||[]).push(q)});
let TEST=[],LAST=null,CHECKED=false;
/* ---------- history ---------- */
const hist=()=>{const r=B&&B.load&&B.load(K);return(r&&r.attempts)||[]};
const signed=()=>!!(B&&B.user&&B.user());
function weakTopics(){const at=hist().slice(-6),agg={};at.forEach(a=>Object.keys(a.tp||{}).forEach(t=>{const x=agg[t]=agg[t]||[0,0];x[0]+=a.tp[t][0];x[1]+=a.tp[t][1]}));
 return Object.keys(agg).filter(t=>t!=="Vocabulary"&&byTopic[t]&&agg[t][1]>=2).sort((a,b)=>agg[a][0]/agg[a][1]-agg[b][0]/agg[b][1]).slice(0,3)}
/* ---------- setup ---------- */
function buildTopics(){let h="";GROUPS.forEach(([g,ts])=>{h+='<div class="grp">'+esc(g)+'</div>';ts.forEach(t=>{if(!byTopic[t])return;h+='<label class="tp"><input type="checkbox" data-t="'+esc(t)+'" checked><span>'+esc(nice(t))+'</span><span class="n">'+byTopic[t].length+' questions</span></label>'})});$("topics").innerHTML=h;
 $("topics").onchange=upd;$("all").onclick=()=>{document.querySelectorAll("#topics input").forEach(i=>i.checked=true);upd()};$("none").onclick=()=>{document.querySelectorAll("#topics input").forEach(i=>i.checked=false);upd()}}
const chosen=()=>[...document.querySelectorAll("#topics input:checked")].map(i=>i.dataset.t);
function upd(){const n=chosen().reduce((s,t)=>s+byTopic[t].length,0);$("avail").textContent=n?n+" questions are available in the topics you picked.":"Pick at least one topic.";$("start").disabled=!n}
function pick(topics,n,pool){/* spread the questions across the chosen topics */
 const q={};topics.forEach(t=>q[t]=shuf(pool?pool.filter(x=>x.t===t):byTopic[t]));const out=[];let go=true;
 while(out.length<n&&go){go=false;shuf(topics).forEach(t=>{if(out.length<n&&q[t].length){out.push(q[t].pop());go=true}})}return shuf(out)}
function vocabSets(count){const used=[],sets=[],V=shuf(BANK.vocab);
 for(let s=0;s<count;s++){const set=[];for(const v of V){if(used.includes(v)||set.length>=6)continue;const lo=v[0].toLowerCase();if(set.some(x=>{const m=x[0].toLowerCase();return m.includes(lo)||lo.includes(m)}))continue;set.push(v);used.push(v)}
  if(set.length>=4)sets.push({id:"V"+s,t:"Vocabulary",k:"match",q:"Match each term to its meaning.",p:set.map(v=>[v[0],v[1]]),e:""})}return sets}
function start(items){TEST=items;CHECKED=false;LAST=null;$("setup").hidden=true;$("result").hidden=true;$("test").hidden=false;$("check").hidden=false;$("ans").textContent="";render();window.scrollTo(0,0)}
function startNew(){const ts=chosen();if(!ts.length)return;const want=+$("len").value,avail=ts.reduce((s,t)=>s+byTopic[t].length,0),n=Math.min(want,avail);
 let items=pick(ts,n);const c=n>=30?3:n>=20?2:1;if($("voc").checked)items=items.concat(vocabSets(c));if($("img").checked)items=items.concat(labelItems(ts,c));start(shuf(items))}
function labelItems(ts,c){const L=shuf((BANK.labels||[]).filter(l=>ts.includes(l.t))).slice(0,c);return L.map(l=>{const k=l.id==="L-mem"?6:l.id==="L-trans"?5:6;return{id:l.id,t:l.t,k:"label",q:l.q,img:l.img,w:l.w,h:l.h,pins:shuf(l.pins).slice(0,k),e:""}})}
/* ---------- rendering one question ---------- */
function frame(q,i,body){return'<div class="qc" id="q'+i+'"><div class="qh"><span class="qn">'+(i+1)+'.</span><span class="qt">'+esc(nice(q.t))+'</span></div>'+body+'<div class="fb" hidden></div></div>'}
function render(){$("qs").innerHTML=TEST.map((q,i)=>frame(q,i,body(q,i))).join("");wire();prog()}
function body(q,i){
 if(q.k==="mc"||q.k==="ma"){const multi=q.k==="ma",opts=q.o=q.o||shuf([].concat(q.a,q.w));return'<p class="q">'+q.q+(multi?' <span class="note">(Choose '+q.a.length+'.)</span>':'')+'</p>'+opts.map((o,j)=>'<label class="opt"><input type="'+(multi?"checkbox":"radio")+'" name="r'+i+'" value="'+j+'"><span>'+o+'</span></label>').join("")}
 if(q.k==="cz"){let n=0;const h=q.h.replace(/\{\{([^}]*)\}\}/g,(m,g)=>{const ops=g.split("|"),cor=ops.find(o=>o[0]==="*").slice(1),all=shuf(ops.map(o=>o.replace(/^\*/,"")));return'<select data-a="'+esc(cor)+'" data-b="'+(n++)+'" aria-label="Choose an answer"><option value="">Choose…</option>'+all.map(o=>'<option>'+esc(o)+'</option>').join("")+'</select>'});q.nb=n;return'<div class="cz">'+h+'</div>'}
 if(q.k==="seq"){q.ord=q.ord||(()=>{let o,t=0;do{o=shuf(q.s.map((_,j)=>j));t++}while(t<50&&o.every((x,j)=>x===j));return o})();return'<p class="q">'+q.q+' <span class="note">Use ▲ ▼ to move steps.</span></p><div class="seq" data-i="'+i+'"></div>'}
 if(q.k==="match"){const R=q.R=q.R||shuf(q.p.map((p,j)=>j)),L="ABCDEFGHIJ";return'<p class="q">'+q.q+'</p><div class="defs">'+R.map((j,x)=>'<div><b>'+L[x]+'</b>'+esc(q.p[j][1])+'</div>').join("")+'</div>'+q.p.map((p,j)=>'<div class="mrow"><span class="l">'+esc(p[0])+'</span><select data-j="'+j+'" aria-label="Meaning for '+esc(p[0])+'"><option value="">Letter…</option>'+R.map((_,x)=>'<option value="'+x+'">'+L[x]+'</option>').join("")+'</select></div>').join("")}
 if(q.k==="label"){const terms=q.terms=q.terms||shuf(q.pins.map(x=>x.n));return'<p class="q">'+q.q+' <span class="note">Choose the name for each number.</span></p><div class="limg"><img src="'+q.img+'" width="'+q.w+'" height="'+q.h+'" alt="Diagram to label, with numbered pins">'+q.pins.map((x,j)=>'<span class="pin" data-p="'+j+'" style="left:'+x.x+'%;top:'+x.y+'%">'+(j+1)+'</span>').join("")+'</div><div class="defs">Word bank: '+terms.map(esc).join(" · ")+'</div>'+q.pins.map((x,j)=>'<div class="mrow"><span class="l">Pin '+(j+1)+'</span><select data-j="'+j+'" aria-label="Name for pin '+(j+1)+'"><option value="">Choose…</option>'+terms.map(t=>'<option>'+esc(t)+'</option>').join("")+'</select></div>').join("")}
 if(q.k==="sort"){return'<p class="q">'+q.q+'</p>'+q.i.map((it,j)=>'<div class="mrow"><span class="l">'+esc(it[0])+'</span><select data-j="'+j+'" aria-label="Category for '+esc(it[0])+'"><option value="">Choose…</option>'+q.c.map((c,x)=>'<option value="'+x+'">'+esc(c)+'</option>').join("")+'</select></div>').join("")}
 return""}
function seqDraw(host){const q=TEST[+host.dataset.i];host.innerHTML=q.ord.map((j,x)=>'<div class="seqi"><b>'+(x+1)+'</b><span>'+esc(q.s[j])+'</span><button class="sm" type="button" data-m="'+x+'" data-d="-1" aria-label="Move up" '+(CHECKED||x===0?"disabled":"")+'>▲</button><button class="sm" type="button" data-m="'+x+'" data-d="1" aria-label="Move down" '+(CHECKED||x===q.ord.length-1?"disabled":"")+'>▼</button></div>').join("")}
function wire(){document.querySelectorAll(".seq").forEach(h=>{seqDraw(h);h.onclick=e=>{const b=e.target.closest("button");if(!b||CHECKED)return;const q=TEST[+h.dataset.i],x=+b.dataset.m,y=x+ +b.dataset.d;[q.ord[x],q.ord[y]]=[q.ord[y],q.ord[x]];seqDraw(h);prog()}});
 $("qs").onchange=e=>{const o=e.target.closest(".opt");if(o){const g=o.parentNode;g.querySelectorAll(".opt").forEach(x=>x.classList.toggle("sel",x.querySelector("input").checked))}prog()}}
/* ---------- answered? / grading ---------- */
function node(i){return $("q"+i)}
function answered(q,i){const n=node(i);if(q.k==="mc"||q.k==="ma")return!!n.querySelector("input:checked");if(q.k==="cz")return[...n.querySelectorAll("select")].every(s=>s.value);if(q.k==="seq")return true;return[...n.querySelectorAll("select")].every(s=>s.value)}
function prog(){const d=TEST.filter((q,i)=>answered(q,i)).length;$("prog").textContent=(CHECKED?"Checked: ":"Answered ")+d+" of "+TEST.length}
function grade(q,i){const n=node(i);let got=0,fb="",right="";
 if(q.k==="mc"||q.k==="ma"){const opts=q.o,pick=[...n.querySelectorAll("input")].map((x,j)=>x.checked?j:-1).filter(j=>j>=0),cor=[].concat(q.a);
  const good=pick.filter(j=>cor.includes(opts[j])).length,badc=pick.length-good;got=q.k==="mc"?(good===1&&!badc?1:0):Math.max(0,(good-badc)/cor.length);
  n.querySelectorAll(".opt").forEach((l,j)=>{const c=cor.includes(opts[j]),p=pick.includes(j);l.classList.remove("sel");if(c)l.classList.add("right");else if(p)l.classList.add("wrong");l.querySelector("input").disabled=true});right=cor.join(" and ")}
 else if(q.k==="cz"){const ss=[...n.querySelectorAll("select")];ss.forEach(s=>{const ok=s.value===s.dataset.a;if(ok)got++;s.classList.add(ok?"right":"wrong");s.disabled=true});got/=ss.length;right=ss.map(s=>s.dataset.a).join(", ")}
 else if(q.k==="seq"){const ok=q.ord.every((j,x)=>j===x);got=ok?1:0;right=q.s.map((s,x)=>(x+1)+". "+s).join("; ")}
 else if(q.k==="match"){const ss=[...n.querySelectorAll("select")];ss.forEach(s=>{const ok=q.R[+s.value]===+s.dataset.j;if(ok)got++;s.classList.add(ok?"right":"wrong");s.disabled=true});got/=ss.length;right=q.p.map(p=>p[0]+" = "+p[1]).join("; ")}
 else if(q.k==="label"){const ss=[...n.querySelectorAll("select")],miss=[];ss.forEach(x=>{const pn=q.pins[+x.dataset.j],ok=x.value===pn.n;if(ok)got++;else miss.push(pn);x.classList.add(ok?"right":"wrong");x.disabled=true;const pin=n.querySelector('.pin[data-p="'+x.dataset.j+'"]');if(pin)pin.style.borderColor=ok?"#1f7a4d":"#b3261e"});got/=ss.length;right=q.pins.map((x,j)=>(j+1)+" = "+x.n).join("; ");q.e=miss.map(m=>m.n+": "+m.d).join(" ")}
 else if(q.k==="sort"){const ss=[...n.querySelectorAll("select")];ss.forEach(s=>{const ok=+s.value===q.i[+s.dataset.j][1];if(ok)got++;s.classList.add(ok?"right":"wrong");s.disabled=true});got/=ss.length;right=q.i.map(p=>p[0]+": "+q.c[p[1]]).join("; ")}
 return{got,right}}
function check(){const un=TEST.filter((q,i)=>!answered(q,i)).length;if(un&&!confirm(un+" question"+(un>1?"s are":" is")+" not answered. Check anyway?"))return;
 CHECKED=true;const res=TEST.map((q,i)=>{const g=grade(q,i);const n=node(i),fb=n.querySelector(".fb"),full=g.got>=0.999;n.classList.add(full?"ok":"bad");
  fb.hidden=false;fb.className="fb "+(full?"ok":"bad");
  const ans=q.k==="cz"||q.k==="mc"||q.k==="ma"?'<b>Correct answer:</b> '+esc(g.right):'<b>Correct:</b> '+esc(g.right);
  fb.innerHTML=full?'<b>Correct.</b>'+(q.e?' '+esc(q.e):''):(g.got>0?'<b>Partly correct.</b> ':'<b>Not quite.</b> ')+ans+(q.e?'<br>'+esc(q.e):'');
  return{q,got:g.got,i}});
 document.querySelectorAll(".seq").forEach(seqDraw);
 const tot=res.reduce((s,r)=>s+r.got,0),tp={};res.forEach(r=>{const x=tp[r.q.t]=tp[r.q.t]||[0,0];x[0]+=r.got;x[1]+=1});
 LAST={res,tot,n:TEST.length,tp};showResult();prog();$("check").hidden=true}
function bar(l,got,n){const p=Math.round(100*got/n),c=p>=80?"":p>=60?" mid":" lo";return'<div class="bar"><span class="lb">'+esc(nice(l))+'</span><span class="tr"><span class="fi'+c+'" style="display:block;width:'+p+'%"></span></span><span class="v">'+Math.round(got*10)/10+' / '+n+'</span></div>'}
function showResult(){const p=Math.round(100*LAST.tot/LAST.n);$("rsc").textContent=p+"%  ("+(Math.round(LAST.tot*10)/10)+" of "+LAST.n+")";
 const miss=LAST.res.filter(r=>r.got<.999).length;$("rmsg").textContent=p>=90?"Excellent. You are ready for the unit test.":p>=75?"Good work. Look at the topics below to see what to review.":"Keep going. Review the topics in red, then try another test.";
 const gp={};Object.keys(LAST.tp).forEach(t=>{const g=(GROUPS.find(x=>x[1].includes(t))||[t])[0],x=gp[g]=gp[g]||[0,0];x[0]+=LAST.tp[t][0];x[1]+=LAST.tp[t][1]});
 $("rtop").innerHTML=Object.keys(gp).sort((a,b)=>gp[a][0]/gp[a][1]-gp[b][0]/gp[b][1]).map(t=>bar(t,gp[t][0],gp[t][1])).join("");
 const tg={};Object.keys(gp).forEach(g=>(GTARGETS[g]||[]).forEach(id=>{const x=tg[id]=tg[id]||[0,0];x[0]+=gp[g][0];x[1]+=gp[g][1]}));
 if(window.BVL&&BVL.loadStd)BVL.loadStd(m=>{const ids=Object.keys(tg).filter(id=>m.byId[id]);$("rtar").innerHTML=ids.length?ids.sort((a,b)=>tg[a][0]/tg[a][1]-tg[b][0]/tg[b][1]).map(id=>bar(m.byId[id].text,tg[id][0],tg[id][1]).replace('<span class="lb">'+esc(nice(m.byId[id].text)),'<span class="lb">'+esc(m.byId[id].text))).join(""):""});
 $("miss").hidden=!miss;$("miss").textContent="Retry only what I missed ("+miss+")";
 let msg="";
 if(LAST.n<5)msg="Tests shorter than 5 questions are not saved.";
 else if(!signed())msg="This score was not saved. Sign in on the home page to save your scores and see your progress.";
 else{const ok=saveAttempt(p);msg=ok?"Score saved. See your progress on the My work page.":"Could not save this score in this browser."}
 $("rsave").textContent=msg;$("result").hidden=false;drawHist();$("result").scrollIntoView({behavior:"smooth",block:"start"})}
function saveAttempt(p){if(!signed()||LAST.n<5)return false;const a=hist();const tp={};Object.keys(LAST.tp).forEach(t=>tp[t]=[Math.round(LAST.tp[t][0]*100)/100,LAST.tp[t][1]]);
 a.push({d:Date.now(),p:p,g:Math.round(LAST.tot*100)/100,n:LAST.n,tp:tp});while(a.length>60)a.shift();
 return B.save(K,{title:"Unit 3 review: practice scores",summary:a.length+" attempt"+(a.length>1?"s":"")+", latest "+p+"%",attempts:a})}
/* ---------- small history graph on this page ---------- */
function drawHist(){const a=hist(),h=$("hist");if(!a.length||!B.scoreGraph){h.innerHTML="";return}h.innerHTML='<details class="card" '+(LAST?"open":"")+'><summary style="cursor:pointer;font-weight:800">My progress on this review ('+a.length+' attempt'+(a.length>1?"s":"")+')</summary>'+B.scoreGraph(a)+'</details>'}
/* ---------- wiring ---------- */
function init(){buildTopics();upd();
 const w=signed()?weakTopics():[];if(w.length){$("weak").hidden=false;$("weak").onclick=()=>{document.querySelectorAll("#topics input").forEach(i=>i.checked=w.includes(i.dataset.t));upd()}}
 $("savenote").textContent=signed()?"You are signed in, so your scores will be saved on this device.":"You are not signed in. You can practice, but scores are saved only when you sign in on the home page.";
 $("start").onclick=startNew;$("check").onclick=check;
 $("back").onclick=()=>{if(!CHECKED&&TEST.some((q,i)=>answered(q,i))&&!confirm("Leave this test? Your answers will not be saved."))return;$("test").hidden=true;$("setup").hidden=false};
 $("again").onclick=()=>{$("result").hidden=true;startNew()};$("change").onclick=()=>{$("test").hidden=true;$("result").hidden=true;$("setup").hidden=false;window.scrollTo(0,0)};
 $("miss").onclick=()=>{const m=LAST.res.filter(r=>r.got<.999).map(r=>{const q=Object.assign({},r.q);delete q.o;delete q.ord;delete q.R;delete q.terms;return q});$("result").hidden=true;start(shuf(m))};
 drawHist();window.__u3={bank:BANK,start:start,get test(){return TEST},get last(){return LAST}}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
