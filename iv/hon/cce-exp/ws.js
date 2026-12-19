/* Cancer Cell Exploration worksheet layer: written answers, first-try scores, sample images, signature, PDF export.
   Everything stays in this browser. Load after /assets/bvl.js and /assets/pdf.js. */
(function(){
const K="cce-ws",HOME_PATH="/iv/hon/cce-exp.html";
const FINAL_PART="p6"; /* the last page of the lesson: the signature and PDF download appear ONLY here. */
let D={ans:{},mc:{},ch:{},sec:{},sig:"",pr:{},vp:{},sk:{}};
const B=()=>window.BVL;
function load(){const d=B()&&B().load(K);if(d)D={ans:d.ans||{},mc:d.mc||{},ch:d.ch||{},sec:d.sec||{},sig:d.sig||"",pr:d.pr||{},vp:d.vp||{},sk:d.sk||{}};snap()}
/* Every part of the lesson is its own frame with its own copy of the saved data, and all frames stay open at once.
   A frame used to write its whole copy back on every save, so a frame opened earlier could erase answers that
   another part had saved since (the bug: "some parts save, others do not"; also missing work on the PDF).
   Now each frame remembers what it last read or wrote (BASE), and before every save it pulls in the stored value
   of every item it has NOT changed itself. Only the items this frame changed are written. */
const SEC=["ans","mc","ch","sec","pr","vp","sk"];let BASE={};
function snap(){BASE={};SEC.forEach(k=>{BASE[k]={};Object.keys(D[k]).forEach(i=>BASE[k][i]=JSON.stringify(D[k][i]))});BASE.sig=JSON.stringify(D.sig)}
function merge(){const d=B()&&B().load(K);if(!d)return;
 SEC.forEach(k=>{const st=d[k]||{};Object.keys(st).forEach(i=>{const sj=JSON.stringify(st[i]);if(!(i in D[k])||(JSON.stringify(D[k][i])===BASE[k][i]&&sj!==BASE[k][i])){D[k][i]=st[i];BASE[k][i]=sj}})});
 if(JSON.stringify(D.sig)===BASE.sig&&d.sig!=null&&JSON.stringify(d.sig)!==BASE.sig){D.sig=d.sig||"";BASE.sig=JSON.stringify(D.sig)}}
/* Safety copy. A second copy of this worksheet's saved record is kept in a separate browser item (never in the save file or PDF).
   It only ever grows: it is refreshed when the current record has at least as much work, and on load anything the backup has that the
   current record has lost is put back. "Erase my work" removes it too (BVL.resetActivity). */
const BKEY=()=>{const u=B()&&B().user&&B().user();return u?"bvl:bak:"+u.id+":"+K:null};
const amt=d=>!d?0:Object.values(d.ans||{}).filter(v=>v&&String(v).trim()).length+Object.values(d.mc||{}).filter(q=>q&&q.d).length+Object.keys(d.vp||{}).length+Object.keys(d.sec||{}).length+Object.keys(d.ch||{}).length;
function backup(){try{const k=BKEY();if(!k)return;let old=null;try{old=JSON.parse(localStorage.getItem(k))}catch(e){}
 if(old&&old.d){let back=0;SEC.forEach(g=>{const o=old.d[g]||{};Object.keys(o).forEach(i=>{if(!(i in D[g])){D[g][i]=o[i];back++}})});if(!D.sig&&old.d.sig){D.sig=old.d.sig;back++}if(back)save()}
 const now=B().load(K);if(now&&amt(now)>0&&(!old||amt(now)>=amt(old.d)))localStorage.setItem(k,JSON.stringify({t:Date.now(),d:now}))}catch(e){}}
function save(){if(!B())return;merge();const n=Object.values(D.ans).filter(v=>v&&v.trim()).length,m=Object.values(D.mc).filter(q=>q.d).length;
 B().save(K,{title:"Cancer Cell Exploration · worksheet",summary:n+" written answers, "+m+" questions answered",ans:D.ans,mc:D.mc,ch:D.ch,sec:D.sec,sig:D.sig,pr:D.pr,vp:D.vp,sk:D.sk});snap()}
const WS=window.WS={
 load,save,backup,sync:()=>merge(),
 ans:k=>D.ans[k]||"",
 mcGet:id=>D.mc[id],
 mc(id,o){D.mc[id]={...(D.mc[id]||{}),...o};save()},
 /* register all questions of a section so unanswered ones show on the PDF */
 mcReg(prefix,qs,opt){merge();qs.forEach((q,i)=>{const id=prefix+":"+i;if(!D.mc[id])D.mc[id]={q:q.q,a:[].concat(q.a).map(k=>q.o[k]).join(" + "),w:0,d:0}});save()},
 ch:(r,o)=>{if(o){D.ch[r]={...(D.ch[r]||{}),...o};save()}return D.ch[r]||{}},
 sec:(k,o)=>{if(o){D.sec[k]={...(D.sec[k]||{}),...o};save()}return D.sec[k]||{}},
 /* written answer box (typed or Apple Pencil handwriting converted by Scribble; pasting is blocked) */
 box(host,key,prompt,rows){const w=document.createElement("div");w.className="wsq";
  w.innerHTML=`<p style="font-weight:700;margin:12px 0 6px">${prompt}</p><textarea rows="${rows||4}" style="width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:10px;border:2px solid #ddd0ee;border-radius:10px" aria-label="Your written answer"></textarea><div class="note" style="font-size:12px;color:#6b5a85">Type, or write with your Apple Pencil. Pasting is turned off. Your answer saves automatically.</div>`;
  host.appendChild(w);D.pr[key]=prompt;const t=w.querySelector("textarea");t.value=D.ans[key]||"";if(B())B().noPaste(t,()=>{w.querySelector(".note").textContent="Pasting is turned off. Please type or handwrite your own words."});
  let tm;const flush=()=>{clearTimeout(tm);D.ans[key]=t.value;save()};t.addEventListener("input",()=>{D.ans[key]=t.value;clearTimeout(tm);tm=setTimeout(save,500)});t.addEventListener("blur",flush);addEventListener("pagehide",flush);document.addEventListener("visibilitychange",()=>{if(document.hidden)flush()});return t},
 /* render an SVG string to a small JPEG and store it for the PDF */
 capture(key,svg,px,ph){return new Promise(res=>{try{const im=new Image(),s=px||360,hh=ph||s;im.onload=()=>{const c=document.createElement("canvas");c.width=s;c.height=hh;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,s,hh);x.drawImage(im,0,0,s,hh);
   if(B())B().save("img:"+key,{d:c.toDataURL("image/jpeg",.82)});res(1)};im.onerror=()=>res(0);
   im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg)}catch(e){res(0)}})},
 /* store a picture file (a normal image on this site) as a small square JPEG for the PDF */
 captureUrl(key,url,px){return new Promise(res=>{try{const im=new Image(),s=px||360;im.onload=()=>{const c=document.createElement("canvas");c.width=c.height=s;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,s,s);const r=Math.min(s/im.width,s/im.height),w=im.width*r,h=im.height*r;x.drawImage(im,(s-w)/2,(s-h)/2,w,h);if(B())B().save("img:"+key,{d:c.toDataURL("image/jpeg",.85)});res(1)};im.onerror=()=>res(0);im.src=url}catch(e){res(0)}})},
 vp(pid,o){D.vp[pid]=o;save()},
 hasSketch:k=>!!D.sk[k],
 FINAL:FINAL_PART,
 /* drawing box (Apple Pencil or finger) with colors, pen sizes, eraser, undo, clear; saved as a picture for the PDF */
 sketch(host,key,prompt){const w=document.createElement("div");w.className="wsq";const cols=["#111111","#d92d20","#1a73e8","#188038","#f29900","#8e24aa","#8d5524","#e91e8c"];
  w.innerHTML=`<p style="font-weight:700;margin:12px 0 6px">${prompt}</p><div class="skb">${cols.map((c,i)=>`<button type="button" class="skc${i?"":" on"}" data-c="${c}" style="background:${c}" aria-label="Color ${i+1}"></button>`).join("")}<select class="sks" aria-label="Pen size"><option value="3">Thin</option><option value="6" selected>Medium</option><option value="12">Thick</option></select><button type="button" class="skt" data-a="erase">Eraser</button><button type="button" class="skt" data-a="undo">Undo</button><button type="button" class="skt" data-a="clear">Clear</button></div><canvas style="width:100%;aspect-ratio:3/2;border:2px solid #ddd0ee;border-radius:10px;background:#fff;touch-action:none;display:block" aria-label="Sketch area"></canvas><div class="note" style="font-size:12px;color:#6b5a85">Draw with your Apple Pencil or finger. Choose colors above. Your sketch saves automatically.</div>`;
  host.appendChild(w);D.pr[key]=prompt;const cv=w.querySelector("canvas"),x=cv.getContext("2d");cv.width=1200;cv.height=800;x.fillStyle="#fff";x.fillRect(0,0,1200,800);x.lineCap="round";x.lineJoin="round";
  let col=cols[0],er=false,dn=false,last=null,pen=false,hist=[],ink=!!D.sk[key];
  const sv=B()&&B().load("img:sk:"+key);if(sv&&sv.d){const im=new Image();im.onload=()=>x.drawImage(im,0,0,1200,800);im.src=sv.d}
  const persist=()=>{if(B())B().save("img:sk:"+key,{d:ink?cv.toDataURL("image/jpeg",.85):""});D.sk[key]=ink?1:0;save()};
  const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*1200/r.width,(e.clientY-r.top)*800/r.height]};
  const size=()=>+w.querySelector(".sks").value*(er?3:1);
  cv.addEventListener("pointerdown",e=>{if(e.pointerType==="touch"&&pen)return;if(e.pointerType==="pen")pen=true;try{cv.setPointerCapture(e.pointerId)}catch(z){}hist.push(x.getImageData(0,0,1200,800));if(hist.length>15)hist.shift();dn=true;last=pos(e);x.strokeStyle=er?"#fff":col;x.lineWidth=size();x.beginPath();x.moveTo(last[0],last[1]);x.lineTo(last[0]+.1,last[1]);x.stroke();ink=true;e.preventDefault()});
  cv.addEventListener("pointermove",e=>{if(!dn)return;const p=pos(e);x.lineWidth=size()*(e.pointerType==="pen"&&e.pressure?.5+e.pressure:1);x.strokeStyle=er?"#fff":col;x.beginPath();x.moveTo(last[0],last[1]);x.lineTo(p[0],p[1]);x.stroke();last=p;e.preventDefault()});
  const end=()=>{if(dn){dn=false;persist()}};cv.addEventListener("pointerup",end);cv.addEventListener("pointercancel",end);
  w.querySelectorAll(".skc").forEach(b=>b.onclick=()=>{col=b.dataset.c;er=false;w.querySelectorAll(".skc").forEach(o=>o.classList.toggle("on",o===b));w.querySelector('[data-a="erase"]').classList.remove("on")});
  w.querySelector('[data-a="erase"]').onclick=function(){er=!er;this.classList.toggle("on",er)};
  w.querySelector('[data-a="undo"]').onclick=()=>{const h=hist.pop();if(h){x.putImageData(h,0,0);persist()}};
  w.querySelector('[data-a="clear"]').onclick=()=>{hist.push(x.getImageData(0,0,1200,800));x.fillStyle="#fff";x.fillRect(0,0,1200,800);ink=false;persist()};
  return cv},
 img:k=>{const d=B()&&B().load("img:"+k);return d?d.d:""}
};
/* ===== PDF content ===== */
const POINTS={
 p1:["Healthy cells in a tissue are similar in size and shape and fit together neatly. Cancer cells vary widely in size and shape, with irregular borders.","Cancer cell nuclei are often enlarged, irregular, off-center, and darker when stained (hyperchromasia) because of extra or densely packed DNA, so the nucleus-to-cytoplasm ratio is higher.","Healthy tissue has an organized structure (like glands) with orderly spacing. Cancer cells lose that organization and appear crowded, overlapping, or invading nearby tissue.","Cancer cells divide much faster than normal cells, so their numbers grow far more quickly."],
 p4:["Histology is the study of the microscopic structure of tissues. Pathology is the study of disease. Histopathology is the diagnosis and study of diseases of the tissues by examining tissues and cells under a microscope.","Pathologists look for the same clues you used in Part 1: cell size and shape, the nucleus, and how organized the tissue is. Cancer tissue is usually crowded and disorganized, with cells that vary in size and shape and have large, dark nuclei.","A malignant tumor invades the tissue around it. A benign tumor stays in one place with a smooth border."],
 p2:["Tumors grow slowly over many years (about 10-20 years per stage). Stage numbers describe tumor size, location, and how far it has spread.","A benign tumor stays in place and is not usually called cancer. A malignant tumor breaks through the basement membrane, invades nearby tissue, and can spread.","Metastasis is when cancer cells travel through blood or lymph vessels and form secondary tumors in other parts of the body. Different cancers favor different routes.","Cancers are named for where they start (the organ or cell type). A tumor that spreads keeps the original name."]
};
const P1=[
 {t:"Cell: overall shape and size",k:"0",img:["t0h","t0c"],ans:"p1t0",found:"t0"},
 {t:"Nucleus to cytoplasm ratio, and nucleus shape and size",k:"1",img:["t1h","t1c"],ans:"p1t1",found:"t1"},
 {t:"Cell-to-cell arrangement and tissue formation",k:"2",img:["t2h","t2c"],ans:"p1t2",found:"t2"},
 {t:"Cell division rate",k:"3",img:["t3h","t3c"],ans:"p1t3",sim:1}];
const P2=[{t:"Stage 1: small benign polyp",k:"1",ans:[]},{t:"Stage 2: large benign growth (early adenoma)",k:"2",ans:["p2q2"]},{t:"Stage 3: late adenoma turning malignant",k:"3",ans:["p2q3","p2q5"],chal:1},{t:"Stage 4: metastasis",k:"4",ans:["p2q4","p2q6","p2q7","p2q7a"]}];
const PROMPT={p1t0:"Describe the overall shape and size of the healthy cells and of the cancer cells. Include at least one similarity and one difference.",
 p1t1:"Compare the nucleus-to-cytoplasm ratio and the nucleus shape and size in healthy cells and cancer cells.",
 p1t2:"Compare how healthy cells and cancer cells are arranged, and how that affects the tissue.",
 p1t3:"Compare the division rates of your healthy and cancer cells using your own counts from the simulation.",
 p2q2:"What do you notice about the overall progression of cancer? What do the different stage numbers refer to?",
 p2q3:"What are the differences between a benign tumor and a malignant tumor? List at least two.",
 p2q4:"What does the term metastasis mean? Describe in words what happens during this process.",
 p2q5:"Benign tumors are (often) not considered to be \u201Ccancerous.\u201D Why?",
 p2q6:"How do cancers typically get their names?",
 p2q7:"Some tumors occur in parts of the body that are non-essential for survival, yet can still, indirectly, result in death. Examples include breast and testicular cancer. Based on what you learned from this model, explain why these cancers can still indirectly cause death.",
 p2q7a:"Challenge: Can you think of at least one more way that these non-fatal tumors can indirectly cause death?",
 p2c1:"Choose one malignant diagram and describe two features that told you it was malignant.",
 p2c2:"Choose one benign diagram and describe two features that told you it was benign.",
 p4a1:"Choose at least one <b>normal</b> sample (B\u2013H). Justify your answer by citing at least one defining characteristic or observation.",
 p4a2:"Choose at least one <b>cancer</b> sample (B\u2013H). Justify your answer by citing at least one defining characteristic or observation.",
 p4b1:"Choose one malignant sample from the real tissue slides and describe two features that told you it was malignant.",
 p4b2:"Choose one benign sample from the real tissue slides and describe two features that told you it was benign.",
 p5w:"In your own words, explain how cancer cells and tissues differ from healthy ones, and how a tumor can harm the body. Use at least three ideas from this activity.",
 p6q1:"Throughout our day-to-day lives, we\u2019ve frequently heard about things that cause cancer, such as the chemicals in cigarettes. List at least 4 other examples of things you\u2019ve heard can cause cancer.",
 p6q2:"Predict: When we say these things \u201Ccause cancer,\u201D we aren\u2019t exactly getting to the root cause. At the molecular and cellular scale, what specifically causes a cell to become cancerous? Use at least one piece of evidence from earlier parts of this activity to support your prediction.",
 p6q3:"What questions about cancer do you still wonder about? Write at least two."};
WS.PROMPT=PROMPT;
const ids=p=>Object.keys(D.mc).filter(k=>k.startsWith(p)).sort((a,b)=>+a.split(":").pop()-+b.split(":").pop());
function mcBlock(d,prefix){const L=ids(prefix);if(!L.length)return{n:0,s:0};let s=0;
 L.forEach(id=>{const q=D.mc[id],ok=q.d&&!q.w;if(ok)s++;
  d.text(q.q,{size:10,bold:true,gap:1});
  d.text("   "+(q.d?(ok?"Correct on the first try":"Correct after "+(q.w+1)+" tries"):"Not answered yet")+(q.d?"   (answer: "+q.a+")":""),{size:9.5,color:q.d?(ok?[20,120,60]:[160,90,20]):[150,60,50],gap:3})});
 return{n:L.length,s}}
const strip=t=>String(t||"").replace(/<[^>]+>/g,"");
function answerBox(d,prompt,v){const h=Math.max(40,d.wrap(v||" ",10.5,false,W_-16).length*14+12);d.room(h+d.wrap(prompt,10,true,W_).length*14+14);d.text(prompt,{size:10,bold:true,gap:1});d.room(h+6);d.box(54,d.y,W_,h,[250,249,253],[190,180,215]);
 const y0=d.y;d.y+=6;d.text(v||"(No answer yet)",{size:10.5,x:62,w:W_-16,color:v?[20,20,20]:[150,150,150],gap:0});d.y=y0+h+8}
function answers(d,keys){keys.forEach(k=>answerBox(d,strip(PROMPT[k]||D.pr[k]||k),(D.ans[k]||"").trim()))}
const W_=504;
const pickCap=(k,def)=>((D.sec["pick:"+k]||{}).cap)||def;
function chLine(key,label){const c=D.ch[key]||{};D._d.text(label+": "+(c.done?"solved on attempt "+c.att+" (first attempt: "+c.first+" of "+(c.n||6)+" correct)":c.att?"in progress ("+c.att+" attempts)":"not started"),{size:10,x:62,gap:2})}
function build(){const B_=B(),p=B_.profile(),d=new PDFDoc(),now=new Date();D._d=d;const banner=t=>{d.gap(8);d.room(70);d.box(54,d.y,W_,22,[75,46,131]);d.y+=4;d.text(t,{size:13,bold:true,color:[255,255,255],x:62,gap:0});d.y+=8};const pts=k=>{d.text("Key learning points",{size:11,bold:true,gap:2});POINTS[k].forEach(t=>d.text("\u2022 "+t,{size:9.5,x:62,w:W_-14,gap:2}));d.gap(6)},id=(Date.now().toString(36)+Math.random().toString(36).slice(2,5)).toUpperCase();
 const url=location.origin+HOME_PATH,a1=B_.load("cancer-cell-exploration-part1"),a2=B_.load("cancer-cell-exploration-part2");
 d.text((window.BVL&&BVL.pageTitle?BVL.pageTitle("Cancer Cell Exploration"):"Cancer Cell Exploration"),{size:20,bold:true,gap:2});d.text(BVL.ctxLine&&BVL.ctxLine()||"",{size:9.5,color:[90,90,110],gap:2});
 d.text("Click to return to the Cancer Cell Exploration home page: "+url,{size:9.5,color:[26,80,200],link:url,gap:6});
 d.rule();
 d.text("Name: "+p.name+"     Teacher: "+p.teacher+"     Period: "+p.period,{size:11,bold:true,gap:1});
 d.text("Date: "+now.toLocaleDateString()+"     Submission ID: "+id,{size:10,gap:6});
 let scored=0,first=0,answered=0;{const all=Object.keys(D.mc).filter(k=>/^(p[1245]|vp):/.test(k)&&!/^p1:q4:/.test(k));scored=all.length;first=all.filter(k=>D.mc[k].d&&!D.mc[k].w).length;answered=all.filter(k=>D.mc[k].d).length}
 {d.room(140);const y0=d.y;d.box(54,y0,W_,122,[243,246,253],[58,86,168]);d.y+=8;
  d.text(scored?"Score: "+first+" of "+scored+" correct on the first try  ("+answered+" of "+scored+" questions answered)":"Score: no scored questions yet",{size:13,bold:true,color:[36,26,56],x:62,gap:4});
  d.text("Honor statement: I completed this work myself, using my own samples and my own words.",{size:10.5,bold:true,x:62,gap:4});
  if(D.sig)d.image(D.sig,1040,300,170,62);else d.text("(No signature)",{size:10,x:62,gap:4});
  d.text("Signed by "+p.name+" on "+now.toLocaleString(),{size:9.5,x:62,gap:2});
  d.y=y0+122+10}
 scored=0;first=0;answered=0;
 if(window.BVL&&BVL.pdfSelfCheck)BVL.pdfSelfCheck(d,"cce",W_);
 const pc=B_.pasteCount();
 const parts=[["Part 1: Comparison of Cell Structures and Features","p1",!!a1],["Part 2: Tumor Growth Stages and Types","p2",!!a2]];
 parts.forEach(([title,key,has])=>{if(!has&&!Object.keys(D.mc).some(k=>k.startsWith(key+":")))return;
  d.gap(8);d.box(54,d.y,W_,22,[75,46,131]);d.y+=4;d.text(title,{size:13,bold:true,color:[255,255,255],x:62,gap:0});d.y+=8;
  d.text("Key learning points",{size:11,bold:true,gap:2});POINTS[key].forEach(t=>d.text("\u2022 "+t,{size:9.5,x:62,w:W_-14,gap:2}));d.gap(6);
  if(key==="p1"){
   P1.forEach(it=>{if(!Object.keys(D.mc).some(k=>k.startsWith("p1:q"+it.k+":"))&&!D.ans[it.ans])return;
    d.text(it.t,{size:11.5,bold:true,color:[75,46,131],gap:3});
    const f=D.sec[it.found||""]||{},sm=D.sec.t3||{};
    d.row([{src:WS.img(it.img[0]),pw:360,ph:360,cap:it.sim?"Healthy cells at 72 hours":"Healthy sample"},{src:WS.img(it.img[1]),pw:360,ph:360,cap:it.sim?"Cancer cells at 72 hours":"Cancer sample (identified cells outlined in green)"}],108);
    if(it.found&&f.total)d.text("Cancer cells identified: "+f.found+" of "+f.total,{size:10,gap:3});
    if(it.sim&&sm.tn)d.text("My simulation: healthy cells divided about every "+sm.tn+" h and cancer cells about every "+sm.tc+" h. At 72 hours I observed about "+sm.nn+" healthy cells and "+sm.nc+" cancer cells.",{size:10,gap:3});
    mcBlock(d,"p1:q"+it.k+":");answers(d,[it.ans]);d.gap(4)});
   const bonus=a1&&a1.lv?a1.lv:0;if(bonus)d.text("Bonus challenge: levels completed: "+bonus+" of 4",{size:10,gap:6});
  }else{
   P2.forEach(it=>{if(!Object.keys(D.mc).some(k=>k.startsWith("p2:"+it.k+":"))&&!it.ans.some(k=>D.ans[k]))return;
    d.text(it.t,{size:11.5,bold:true,color:[75,46,131],gap:3});mcBlock(d,"p2:"+it.k+":");
    if(it.chal){d.text("Benign or malignant? challenge (tissue diagrams)",{size:10.5,bold:true,gap:2});chLine(1,"Benign or malignant diagrams");
     d.row([{src:WS.img("p2pb"),pw:360,ph:312,cap:"Benign diagram you described: "+pickCap("p2pb","(not chosen yet)")},{src:WS.img("p2pm"),pw:360,ph:312,cap:"Malignant diagram you described: "+pickCap("p2pm","(not chosen yet)")}],150,130);
     answers(d,["p2c1","p2c2"])}
    answers(d,it.ans);d.gap(4)});
   if(key==="p2"){d.text("Summary: put the stages in order",{size:11.5,bold:true,color:[75,46,131],gap:3});
    const c=D.ch["2s"]||{},labs=["Healthy colon","Stage 1: small benign polyp","Stage 2: large benign growth","Stage 3: late adenoma turning malignant","Stage 4: metastasis"];
    d.text(c.done?"Matched all five stages in order ("+(c.w||0)+" incorrect placement"+((c.w||0)==1?"":"s")+" along the way).":"Not completed yet.",{size:10,x:62,gap:3});
    d.row([0,1,2].map(k=>({src:WS.img("p2s"+k),pw:480,ph:288,cap:labs[k]})),152,92);
    d.row([3,4].map(k=>({src:WS.img("p2s"+k),pw:480,ph:288,cap:labs[k]})),152,92);d.gap(4)}}
 });
 Object.keys(D.vp).sort((x,y)=>(D.vp[x].order||0)-(D.vp[y].order||0)).forEach(pid=>{const v=D.vp[pid];
  d.gap(8);d.room(70);d.box(54,d.y,W_,22,[75,46,131]);d.y+=4;d.text(v.part+": "+v.title,{size:13,bold:true,color:[255,255,255],x:62,gap:0});d.y+=8;
  if(v.url)d.text("Video: "+v.url,{size:9.5,color:[26,80,200],link:v.url,gap:4});
  if(v.url2)d.text((v.label2||"Additional video")+": "+v.url2,{size:9.5,color:[26,80,200],link:v.url2,gap:4});
  if(v.cons&&v.cons.length){d.text(v.ctitle||"Important considerations",{size:11,bold:true,gap:2});v.cons.forEach(t=>d.text("\u2022 "+t,{size:9.5,x:62,w:W_-14,gap:2}));d.gap(6)}
  if(v.points&&v.points.length){d.text("Key learning points",{size:11,bold:true,gap:2});v.points.forEach(t=>d.text("\u2022 "+t,{size:9.5,x:62,w:W_-14,gap:2}));d.gap(6)}
  v.qs.forEach(q=>{if(q.type==="written")answerBox(d,strip(q.prompt),(D.ans[q.id]||"").trim());
   else if(q.type==="sketch"){const im=WS.img("sk:"+q.id);d.room(270);d.text(strip(q.prompt),{size:10,bold:true,gap:2});if(im)d.image(im,1200,800,360);else d.text("(No sketch yet)",{size:10,color:[150,150,150]});d.gap(4)}
   else if(q.type==="mc"){const c=D.mc["vp:"+pid+":"+q.id]||{},ok=c.d&&!c.w;d.text(strip(q.prompt),{size:10,bold:true,gap:1});d.text("   "+(c.d?(ok?"Correct on the first try":"Correct after "+((c.w||0)+1)+" tries"):"Not answered yet"),{size:9.5,color:c.d?(ok?[20,120,60]:[160,90,20]):[150,60,50],gap:3})}});d.gap(4)});
 /* Part 4: histopathology */
 if(D.ch["4a"]||D.ch["4b1"]||D.ans.p4a1||D.ans.p4a2||D.ans.p4b1||D.ans.p4b2){
  banner("Part 4: Histopathology");pts("p4");
  d.text("4A: Diagnose healthy vs. cancer samples",{size:11.5,bold:true,color:[75,46,131],gap:3});chLine("4a","Samples C\u2013H classified");
  d.row([{src:WS.img("p4an"),pw:360,ph:360,cap:"Normal sample you described: "+pickCap("p4an","(not chosen yet)")},{src:WS.img("p4ac"),pw:360,ph:360,cap:"Cancer sample you described: "+pickCap("p4ac","(not chosen yet)")}],150,150);
  answers(d,["p4a1","p4a2"]);d.gap(4);
  d.text("4B: Benign or malignant? Real tissue slides",{size:11.5,bold:true,color:[75,46,131],gap:3});chLine("4b1","Round 1");chLine("4b2","Round 2");answers(d,["p4b1","p4b2"]);
  d.text("Slide images in 4B: Levenson RM, Krupinski EA, Navarro VM, Wasserman EA (2015). Pigeons (Columba livia) as Trainable Observers of Pathology and Radiology Breast Cancer Images. PLoS ONE 10(11): e0141357. doi:10.1371/journal.pone.0141357. CC BY 4.0. Images cropped.",{size:7.5,color:[100,100,100],gap:6})}
 /* Part 5: summary */
 if(Object.keys(D.mc).some(k=>k.startsWith("p5:"))||D.ans.p5w){banner("Part 5: Summary and Key Points");mcBlock(d,"p5:");answers(d,["p5w"]);d.gap(4)}
 /* Part 6: predictions */
 if(D.ans.p6q1||D.ans.p6q2||D.ans.p6q3){banner("Part 6: Predictions: The Root Cause of Cancer");answers(d,["p6q1","p6q2","p6q3"]);d.gap(4)}
 /* score summary */
 d.gap(6);d.rule();
 if(pc>0)d.text("Note: "+pc+" attempt(s) to paste text were blocked while completing this worksheet.",{size:8.5,color:[110,110,110]});
 return{d,id,p}}
const css=document.createElement("style");css.textContent=".wsblue{background:#1a73e8!important;color:#fff!important;border:0!important;font-size:16px!important}.wsblue[disabled]{background:#9db9e6!important;cursor:not-allowed}.wscheck li{margin:2px 0}.skb{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0}.skc{width:34px;height:34px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #bbb;cursor:pointer;padding:0}.skc.on{box-shadow:0 0 0 3px #4b2e83}.skt,.sks{font:600 14px 'Open Sans',sans-serif;min-height:38px;padding:4px 10px;border:2px solid #4b2e83;border-radius:10px;background:#fff;color:#4b2e83;cursor:pointer}.skt.on{background:#4b2e83;color:#fff}";document.head.appendChild(css);
WS.mountExport=(host,pid)=>{if(!host)return;const b=B();
 if(window.EMB&&pid&&pid!==FINAL_PART){host.innerHTML="";return}
 if(pid&&pid!==FINAL_PART){host.innerHTML='<div class="bvl-box"><h3>Your PDF</h3><p class="bvl-s">Your answers are saving automatically. You will sign and download your PDF once, on the last page of this lesson.</p></div>';return}
 if(!b||!b.user()){host.innerHTML='<div class="bvl-box"><h3>Download your worksheet</h3><p>Sign in on the <a href="/rhs/">home page</a> to create your PDF.</p></div>';return}
 const p=b.profile(),need=[];if(!p.teacher||!p.period)need.push("Choose your teacher and period in Profile settings on the home page.");
 const mcs=Object.values(D.mc).filter(q=>q.d).length;
 host.innerHTML=`<div class="bvl-box"><h3>Download your worksheet as a PDF</h3><p class="bvl-s">The PDF includes your name, teacher and period, a summary of the key learning points, your samples, your answers, your first-try score, and your signature. You can upload it to Schoology or open it in Notability. It includes everything you have finished so far.</p>
 <p class="bvl-s"><b>Your samples are unique to you.</b> Your classmates' samples and numbers are different, so your PDF reflects your own work.</p>
 <p><b>Honor statement:</b> I completed this work myself, using my own samples and my own words.</p><p class="bvl-s">Sign with your finger or Apple Pencil:</p><div id="sigw"></div>
 <p class="bvl-msg" id="exm" aria-live="polite"></p><button class="wsblue" id="exb" disabled>\u2B07 Download Full PDF (and Import to Notability)</button></div>`;
 const m=host.querySelector("#exm"),btn=host.querySelector("#exb");b.addReportBtn(btn,"Download Grade Report for Schoology",()=>{const PL={p1:"Part 1: Healthy vs. cancer cells",p2:"Part 2: Tumor growth",p4:"Part 4",p5:"Part 5",vp:"Virtual patient"};
  b.gradeReport({D,title:"Cancer Cell Exploration",sub:"Honors Biology",file:"Cancer-Cell-Exploration",sc:"cce",honor:"Honor statement: I completed this work myself, using my own samples and my own words.",
   parts:Object.keys(PL).map(k=>[PL[k],k]),prompt:id=>PROMPT[id]||D.pr[id]||id,
   items:()=>Object.keys(D.mc).filter(k=>/^(p[1245]|vp):/.test(k)&&!/^p1:q4:/.test(k)).map(k=>({id:k,kind:"mc",part:k.split(":")[0]})).concat(Object.keys(D.ans).map(k=>({id:k,kind:"w",part:""})))})},m);
 const sync=()=>{const ok=!sig.empty()&&!need.length;btn.disabled=!ok;m.className="bvl-msg e";m.textContent=need[0]||(sig.empty()?"Please sign above to enable the download.":"")};
 const sig=b.sigPad(host.querySelector("#sigw"),D.sig,()=>{D.sig=sig.data();save();sync()});sync();
 btn.onclick=async()=>{merge();btn.disabled=true;m.className="bvl-msg k";m.textContent="Making your PDF…";D.sig=sig.data();save();
  try{const r=build();const nm="Cancer-Cell-Exploration-"+r.p.name.replace(/\s+/g,"-")+".pdf";r.d.save(nm,(i,n)=>r.p.name+" · "+r.p.teacher+" · Period "+r.p.period+" · ID "+r.id+" · Page "+i+" of "+n);m.textContent="Your PDF was saved. Check your Downloads or Files app, then upload it to Schoology.";}
  catch(e){m.className="bvl-msg e";m.textContent="Sorry, the PDF could not be made ("+e.message+")."}btn.disabled=false}};
WS.build=build;
snap();load();backup();addEventListener("pagehide",backup);document.addEventListener("visibilitychange",()=>{if(document.hidden)backup()});
})();
