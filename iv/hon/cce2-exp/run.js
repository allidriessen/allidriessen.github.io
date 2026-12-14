/* Single-page Cancer Cell Exploration (test copy).
   Every part lives in this one page and shares ONE copy of the saved data (WS). Each part's CSS is scoped to its own
   section, and each part's code runs inside a function that sees a "document" limited to its own section, so the
   parts cannot clash over ids, styles or variable names. */
(function(){
/* ---- scope a stylesheet to one section: html/body/:root become the section, everything else is prefixed ---- */
function scopeCss(css,P){
 css=css.replace(/\/\*[\s\S]*?\*\//g,"");let i=0,out="";const n=css.length;
 function block(from){let d=1,j=from;while(j<n&&d>0){const c=css[j];if(c==="{")d++;else if(c==="}")d--;else if(c==='"'||c==="'"){const q=c;j++;while(j<n&&css[j]!==q){if(css[j]==="\\")j++;j++}}j++}return j}
 function sels(p){const r=[];let d=0,cur="";for(const c of p){if(c==="("||c==="[")d++;if(c===")"||c==="]")d--;if(c===","&&!d){r.push(cur);cur=""}else cur+=c}r.push(cur);return r.map(s=>s.trim()).filter(Boolean)}
 function one(s){if(/\.emb\b/.test(s))return null;if(s==="*")return P+","+P+" *";if(/^(html|body|:root)(?![\w-])/.test(s))return s.replace(/^(html|body|:root)(?![\w-])/,P);return P+" "+s}
 while(i<n){const o=css.indexOf("{",i);if(o<0)break;const pre=css.slice(i,o).trim();const e=block(o+1);const inner=css.slice(o+1,e-1);
  if(/^@(media|supports|container|layer)/.test(pre))out+=pre+"{"+scopeCss(inner,P)+"}";
  else if(/^@/.test(pre))out+=pre+"{"+inner+"}";
  else{const m=sels(pre).map(one).filter(Boolean);if(m.length)out+=m.join(",")+"{"+inner+"}"}
  i=e}
 return out}
window.scopeCss=scopeCss;
document.querySelectorAll("style[data-scope]").forEach(s=>{s.textContent=scopeCss(s.textContent,"#"+s.dataset.scope)});

/* ---- a "document" that only sees one section ---- */
function scopedDoc(root,P){
 const head={appendChild(el){if(el&&el.tagName==="STYLE")el.textContent=scopeCss(el.textContent,P);return document.head.appendChild(el)},insertAdjacentHTML(){} ,querySelector(){return null}};
 return new Proxy(document,{
  get(t,k){switch(k){
   case"getElementById":return id=>root.querySelector('[id="'+String(id).replace(/"/g,'\\"')+'"]');
   case"querySelector":return s=>root.querySelector(s);
   case"querySelectorAll":return s=>root.querySelectorAll(s);
   case"getElementsByClassName":return c=>root.getElementsByClassName(c);
   case"body":return root;case"head":return head;case"title":return"";}
   const v=t[k];return typeof v==="function"?v.bind(t):v},
  set(t,k,v){if(k==="title")return true;t[k]=v;return true}})}

const FILES={1:["p1"],2:["p2"],3:["p3a","p3b"],4:["p4"],5:["p5"],6:["p6"]};
const PARTS=[
 ["Comparison of Cell Structures and Features","Compare healthy and cancer tissue under a virtual microscope.","#a0507a"],
 ["Tumor Growth Stages and Types","Follow a tumor from a small polyp to metastasis.","#7a5bb5"],
 ["The Relationship Between Structure and Function","See how a growing tumor affects an organ's job.","#2f8f83"],
 ["Histopathology","Examine tissue samples and diagnose them like a pathologist.","#c0762b"],
 ["Summary and Key Points","Pull together the big ideas from the activity.","#3f78b5"],
 ["Predictions: The Root Cause of Cancer","Use what you learned to infer what starts cancer.","#8a4fa8"]];
const FILEPART={"p1.html":1,"p2.html":2,"p3a.html":3,"p3b.html":3,"p4.html":4,"p5.html":5,"p6.html":6};
const started={};let cur=0,curSec="";
const $=id=>document.getElementById(id);
/* section scroll: parts ask for "top" after moving to a new step */
function toTop(){const st=$("cstage").getBoundingClientRect().top;if(st<0)scrollTo({top:Math.max(0,scrollY+st-10),behavior:"auto"})}
function startPart(sec){if(started[sec])return;started[sec]=1;
 const root=$("cp-"+sec),P="#cp-"+sec,doc=scopedDoc(root,P),code=$("code-"+sec).textContent;
 const PGi=/^p(2|4|5|6)$/.test(sec)?makePG(doc):null,VPi=/^p3[ab]$/.test(sec)?makeVP(doc):null;
 const sc=(a,b)=>{const y=typeof a==="object"&&a?(a.top||0):(b||0);if(y<=0){toTop();return}scrollTo(a,b)};
 try{new Function("document","PG","VP","scrollTo",code)(doc,PGi,VPi,sc)}catch(e){console.error("part "+sec+" failed to start",e);root.insertAdjacentHTML("afterbegin",'<p style="padding:14px;font-weight:700;color:#8d2f4f">This part could not start. Please reload the page. ('+String(e.message||e).replace(/</g,"&lt;")+")</p>")}
 if(sec==="p3a"||sec==="p3b")fit3()}
function fit3(){["p3a","p3b"].forEach(s=>{const r=$("cp-"+s);if(r)r.style.height=Math.max(560,innerHeight-150)+"px"})}
const rel=n=>!window.BVL||BVL.released({id:"iv/hon/cce-exp/p"+n});
function drawTabs(){$("tabs").innerHTML=PARTS.map((p,i)=>{const n=i+1,ok=rel(n);return `<button class="tab${n===cur?" on":""}" style="--c:${p[2]}" role="tab" aria-selected="${n===cur}" data-n="${n}" ${ok?"":"disabled"}><b>${n}</b><span>${ok?"Part "+n+"<br>"+p[0]:"Part "+n+"<br>Coming soon"}</span></button>`}).join("");
 document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>show(+b.dataset.n))}
function show(n,file,keep){if(!rel(n))return;cur=n;const sec=file?file.replace(".html",""):FILES[n][0];curSec=sec;
 document.querySelectorAll(".cpart").forEach(s=>s.hidden=s.id!=="cp-"+sec);
 startPart(sec);fit3();drawTabs();
 $("lead").innerHTML="<b>Part "+n+": "+PARTS[n-1][0]+"</b> · "+PARTS[n-1][1];
 try{history.replaceState(null,"","#p"+n)}catch(e){}
 if(!keep)scrollTo({top:Math.max(0,$("tabs").offsetTop-10),behavior:"auto"});
 /* make sure the part sees the newest saved data when it comes back on screen */
 try{if(window.WS&&WS.sync)WS.sync()}catch(e){}}
window.EMB={nav(u){const f=String(u||"").split("#")[0].split("?")[0].split("/").pop();const n=FILEPART[f];if(n)show(n,f);else scrollTo({top:0,behavior:"smooth"});return true}};
addEventListener("resize",fit3);
/* decorative floating cells */
const blob=(x,y,r,j,k)=>{const n=11,p=[];for(let i=0;i<n;i++){const a=i/n*6.2832,q=r*(1+j*Math.sin(k*5.7+i*2.3)*Math.cos(i*1.7+k));p.push([x+Math.cos(a)*q,y+Math.sin(a)*q])}
 const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let s=m(p[n-1],p[0]),d=`M${s[0]},${s[1]}`;for(let i=0;i<n;i++){const e=m(p[i],p[(i+1)%n]);d+=`Q${p[i][0]},${p[i][1]} ${e[0]},${e[1]}`}return d+"Z"};
const cell=(x,y,r,k,cancer)=>cancer?`<path d="${blob(x,y,r,.3,k)}" fill="#dba7d2" stroke="#8a3f86" stroke-width="2"/><path d="${blob(x+r*.1,y,r*.64,.25,k+3)}" fill="#2d1458"/><circle cx="${x-r*.2}" cy="${y}" r="${r*.1}" fill="#7a5bb5"/>`:`<path d="${blob(x,y,r,.07,k)}" fill="#f6c1cf" stroke="#d98aa3" stroke-width="2"/><path d="${blob(x,y,r*.34,.1,k+3)}" fill="#a78bd1"/><circle cx="${x}" cy="${y}" r="${r*.07}" fill="#5a3d8c"/>`;
(function(){let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;let h="";for(let i=0;i<22;i++){const x=R()*1000,y=R()*700,r=22+R()*52,c=i%5==0;h+=`<g class="fl" style="--d:${9+R()*10}s;--x:${(R()-.5)*50}px;--y:${(R()-.5)*50}px;--r:${(R()-.5)*30}deg" opacity="${.07+R()*.14}">${cell(x,y,r,i+1,c)}</g>`}
 const b=$("bg");b.setAttribute("viewBox","0 0 1000 700");b.setAttribute("preserveAspectRatio","xMidYMid slice");b.innerHTML=h})();
const m=/^#p([1-6])$/.exec(location.hash);
drawTabs();show(m?+m[1]:1,null,true);
if(window.BVL){BVL.mountResetActivity($("rs"),x=>x.startsWith("cancer-cell-exploration-")||x==="cce-ws"||x==="sc:cce"||x.startsWith("img:sk:")||(x.startsWith("img:")&&!/^img:(ch|ervl|bioch|biolife):/.test(x)),"Cancer Cell Exploration");BVL.mountSavePanel($("sv"));BVL.guard("iv/hon/cce2-exp","2099-01-01");BVL.loadSchedule(()=>{drawTabs()})}
})();
