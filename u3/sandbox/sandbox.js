/* Membrane Sandbox (Honors Unit 3).
   Starts with only a phospholipid bilayer. Students drag proteins onto it (Na+ channel, K+ channel, water channel,
   glucose carrier, Na+/K+ pump), add molecules to the outside, inside or both, add ATP, ADP + P and mitochondria,
   and watch live bar graphs of outside vs inside for every molecule. Uses the particle engine /u3/ch/sim.js. */
(function(){
const G=window.G,C=G.C,W=Sim.W,H=Sim.H,TH=Sim.TH,MY=280,OUT=0,IN=1,MAXP=650;
const $=id=>document.getElementById(id);
const R=(a,b)=>a+Math.random()*(b-a);
const NAME=G.NAMES,ICON={};const icon=k=>ICON[k]||(ICON[k]=G.icon(k,40));
const SOL=["o2","co2","h2o","glu","na","k"],ENERGY=["atp","adp","pi"],ALL=[...SOL,...ENERGY];
const COL={out:"#c98a1e",in:"#c2477a"};

/* ---------- the simulation: only a bilayer to start ---------- */
const cfg=()=>({regions:[{name:"Outside the cell",col:"#fff1d6"},{name:"Inside the cell (cytoplasm)",col:"#f9d9e0"}],
 mem:[{y:MY,prot:[]}],rule:{o2:"free",co2:"free",h2o:"slow"},mols:[],mitoR:IN});
const sim=new Sim($("sim"));sim.load(cfg());sim.mitoOn=true;
const fit=()=>sim.fit($("cvw").clientWidth-4);addEventListener("resize",fit);fit();
const seen=new Set();

/* ---------- mitochondria: optionally run on glucose + O2 (cellular respiration) and give off CO2 ---------- */
const resp=()=>$("resp").checked;
sim.stepMito=function(dt){const rr=IN;
 this.mt.forEach(m=>{m.cd-=dt;if(m.glow>0)m.glow-=dt;
  for(let i=m.pend.length-1;i>=0;i--){const q=m.pend[i];q.t-=dt;if(q.t>0)continue;m.pend.splice(i,1);
   const a={k:q.k,x:m.x,y:m.y,vx:R(-1,1),vy:R(-1,1),tr:null,ph:R(0,6)},ang=R(0,6.283),d=R(46,70);
   a.tr={kind:"mo",t:0,d:.9,x0:m.x,y0:m.y,x1:m.x+Math.cos(ang)*d*1.4,y1:Math.max(MY+TH+12,Math.min(H-14,m.y+Math.sin(ang)*d*.8)),r0:rr};this.ps.push(a);if(q.k==="atp")m.glow=.8}
  if(m.cd>0)return;
  const adp=this.near("adp",rr,m.x,m.y,1)[0],pi=this.near("pi",rr,m.x,m.y,1)[0];
  if(!adp||!pi){m.need="Needs ADP + P";return}
  const take=q=>{q.tr={kind:"mi",t:0,d:1.1,x0:q.x,y0:q.y,x1:m.x,y1:m.y,r0:rr}};
  if(resp()){
   if((m.fuel||0)<=0){const g=this.near("glu",rr,m.x,m.y,1)[0];if(!g){m.need="Needs glucose";return}take(g);m.fuel=6}
   const o=this.near("o2",rr,m.x,m.y,1)[0];if(!o){m.need="Needs O₂";return}take(o);m.fuel--;m.pend.push({t:1.5,k:"co2"})}
  m.need="Making ATP";m.cd=1.4;take(adp);take(pi);m.pend.push({t:1.3,k:"atp"});m.glow=.7})};
function addMito(){if(sim.mt.length>=4){flash("You can add up to 4 mitochondria.");return}
 let best=null;for(let k=0;k<40;k++){const x=R(70,W-70),y=R(MY+TH+70,H-50);if(sim.mt.every(m=>Math.hypot(m.x-x,m.y-y)>110)){best=[x,y];break}}
 if(!best)best=[R(70,W-70),R(MY+TH+70,H-50)];sim.mt.push({x:best[0],y:best[1],r:R(-.4,.4),cd:.5,pend:[],glow:0,fuel:0,lab:30,need:""});draw()}

/* ---------- adding and removing molecules ---------- */
let mol="o2",side="out";
const regs=()=>side==="both"?[OUT,IN]:side==="in"?[IN]:[OUT];
function addMol(k,n,rs){let added=0;for(const r of rs)for(let i=0;i<n;i++){if(sim.ps.length>=MAXP)break;sim.add(k,r);added++;seen.add(k)}
 if(added<n*rs.length)flash("That's a lot of molecules! The sandbox holds up to "+MAXP+".");charts(true);return added}
function rmMol(k,n,rs){let gone=0;rs.forEach(r=>{const free=sim.ps.filter(p=>p.k===k&&!p.tr&&sim.region(p.y)===r);free.slice(0,n).forEach(p=>{p.dead=true;gone++})});sim.ps=sim.ps.filter(p=>!p.dead);charts(true);return gone}
const where=()=>side==="both"?"both sides":side==="in"?"the inside":"the outside";
$("mols").innerHTML=SOL.map(k=>`<button type="button" class="mchip" data-k="${k}" aria-pressed="${k===mol}"><img alt="" src="${icon(k)}">${NAME[k]}</button>`).join("");
$("mols").onclick=e=>{const b=e.target.closest(".mchip");if(!b)return;mol=b.dataset.k;$("mols").querySelectorAll(".mchip").forEach(c=>c.setAttribute("aria-pressed",c===b))};
const paintSide=()=>$("side").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.s===side));paintSide();
$("side").onclick=e=>{const b=e.target.closest("button");if(!b)return;side=b.dataset.s;paintSide()};
$("amt").onclick=e=>{const b=e.target.closest("button");if(!b)return;const n=+b.dataset.n;
 if(n>0){const a=addMol(mol,n,regs());say(`Added ${a} ${NAME[mol]} to ${where()}.`)}
 else{const g=rmMol(mol,n<-100?1e9:-n,regs());say(g?`Removed ${g} ${NAME[mol]} from ${where()}.`:`There is no free ${NAME[mol]} on ${where()} to remove.`)}};
$("addatp").onclick=()=>{addMol("atp",5,[IN]);say("Added 5 ATP inside the cell.")};
$("addadp").onclick=()=>{addMol("adp",5,[IN]);addMol("pi",5,[IN]);say("Added 5 ADP and 5 phosphate (P) inside the cell.")};
$("addmito").onclick=addMito;$("rmmito").onclick=()=>{sim.mt.length=0};
function say(t){$("addmsg").textContent=t}
let ft=null;function flash(t){const m=$("dropmsg");m.textContent=t;m.hidden=false;clearTimeout(ft);ft=setTimeout(()=>{m.hidden=true},2200)}

/* ---------- controls ---------- */
const paintPlay=()=>{$("play").textContent=sim.paused?"▶ Play":"❚❚ Pause"};
$("play").onclick=()=>{sim.paused=!sim.paused;paintPlay()};
$("spd").oninput=()=>{sim.speed=+$("spd").value;$("spdv").textContent=sim.speed+"×"};
$("clrm").onclick=()=>{sim.ps=[];sim.mems[0].prot.forEach(p=>{p.busy=0;p.cy=null;p.pi=null});charts(true);say("All molecules removed.")};
$("clr").onclick=()=>{sim.load(cfg());sim.mitoOn=true;seen.clear();charts(true);say("")};

/* ---------- membrane proteins: drag and drop ---------- */
const PROT={
 nach:{lab:"Na⁺ channel",tag:"Na⁺",mk:()=>({t:"channel",f:["na"],cap:28})},
 kch:{lab:"K⁺ channel",tag:"K⁺",mk:()=>({t:"channel",f:["k"],cap:28})},
 aqp:{lab:"Water channel (aquaporin)",tag:"H₂O",mk:()=>({t:"channel",f:["h2o"],cap:28})},
 glut:{lab:"Glucose carrier protein",tag:"glucose",mk:()=>({t:"carrier",f:["glu"],cap:44})},
 pump:{lab:"Na⁺/K⁺ pump",tag:"",mk:()=>({t:"pump",inside:1})}};
const HW=pr=>pr.t==="pump"?40:34;
function chipPic(id){const c=document.createElement("canvas");c.width=92;c.height=68;const x=c.getContext("2d");x.scale(2,2);x.lineWidth=2;
 if(PROT[id].mk().t==="channel"){x.fillStyle=C.prot;x.strokeStyle=C.protd;[[6,18],[28,40]].forEach(r=>{x.beginPath();x.roundRect(r[0],3,r[1]-r[0],28,5);x.fill();x.stroke()});x.fillStyle="rgba(180,225,255,.9)";x.fillRect(19,5,8,24)}
 else{const pump=id==="pump",col=pump?["#e5a24a","#9a5f0e"]:["#4aa58f","#1e6b59"];x.fillStyle=col[0];x.strokeStyle=col[1];x.beginPath();x.roundRect(7,3,32,28,7);x.fill();x.stroke();x.fillStyle="#fbf1d8";x.beginPath();x.moveTo(16,3);x.quadraticCurveTo(23,16,30,3);x.closePath();x.fill();x.stroke()}
 return c}
$("pal").innerHTML="";Object.keys(PROT).forEach(id=>{const d=document.createElement("div");d.className="pchip";d.dataset.p=id;d.setAttribute("role","button");d.tabIndex=0;d.setAttribute("aria-label","Drag the "+PROT[id].lab+" onto the membrane");d.appendChild(chipPic(id));d.insertAdjacentHTML("beforeend","<span>"+PROT[id].lab+"</span>");$("pal").appendChild(d)});
const cv=$("sim");
const toSim=(cx,cy)=>{const r=cv.getBoundingClientRect();return{x:(cx-r.left)/r.width*W,y:(cy-r.top)/r.height*H,over:cx>=r.left&&cx<=r.right&&cy>=r.top&&cy<=r.bottom}};
const free=(x,hw,skip)=>x>=hw+6&&x<=W-hw-6&&sim.mems[0].prot.every(p=>p===skip||Math.abs(p.x-x)>=hw+HW(p)+4);
let drag=null;/* {id, pr(existing protein being moved), x, y, over, near, ok, el} */
function startDrag(e,id,pr){e.preventDefault();drag={id,pr,el:null,x:0,y:0};
 if(!pr){const g=e.currentTarget.cloneNode(true);g.classList.add("pghost");const c0=e.currentTarget.querySelector("canvas"),c1=g.querySelector("canvas");c1.getContext("2d").drawImage(c0,0,0);document.body.appendChild(g);drag.el=g}
 move(e);addEventListener("pointermove",move);addEventListener("pointerup",end);addEventListener("pointercancel",end)}
function move(e){if(!drag)return;if(drag.el){drag.el.style.left=e.clientX+"px";drag.el.style.top=e.clientY+"px"}
 const p=toSim(e.clientX,e.clientY);drag.x=Math.max(10,Math.min(W-10,p.x));drag.y=p.y;drag.over=p.over;drag.near=p.over&&Math.abs(p.y-MY)<75;
 const hw=drag.pr?HW(drag.pr):(drag.id==="pump"?40:34);drag.ok=drag.near&&free(drag.x,hw,drag.pr);
 if(drag.pr&&drag.ok)drag.pr.x=drag.x;
 $("cvw").classList.toggle("drop",!!drag.near)}
function end(e){removeEventListener("pointermove",move);removeEventListener("pointerup",end);removeEventListener("pointercancel",end);
 const d=drag;drag=null;if(d.el)d.el.remove();$("cvw").classList.remove("drop");if(!d)return;
 if(d.pr){if(!d.near){const m=sim.mems[0];m.prot.splice(m.prot.indexOf(d.pr),1);flash("Protein removed")}else if(!d.ok)flash("No room there. Try a different spot.");return}
 if(!d.over)return;if(!d.near){flash("Drop proteins right on the membrane.");return}
 if(!d.ok){flash("No room there. Try a different spot.");return}
 sim.addProt(0,{...PROT[d.id].mk(),x:d.x,sid:d.id});flash(PROT[d.id].lab+" added")}
$("pal").addEventListener("pointerdown",e=>{const c=e.target.closest(".pchip");if(c)startDrag({preventDefault:()=>e.preventDefault(),currentTarget:c,clientX:e.clientX,clientY:e.clientY},c.dataset.p,null)});
/* keyboard: Enter or Space puts the protein in the first open spot */
$("pal").addEventListener("keydown",e=>{const c=e.target.closest(".pchip");if(!c||(e.key!=="Enter"&&e.key!==" "))return;e.preventDefault();const id=c.dataset.p,hw=id==="pump"?40:34;
 for(let x=60;x<W-40;x+=20)if(free(x,hw)){sim.addProt(0,{...PROT[id].mk(),x,sid:id});flash(PROT[id].lab+" added");return}flash("The membrane is full.")});
/* pick up a protein that is already in the membrane */
cv.addEventListener("pointerdown",e=>{const p=toSim(e.clientX,e.clientY);if(Math.abs(p.y-MY)>TH+16)return;
 const pr=sim.mems[0].prot.find(q=>Math.abs(q.x-p.x)<HW(q));if(!pr)return;
 if(pr.busy>0||pr.cy!=null||sim.ps.some(q=>q.tr&&q.tr.pr===pr)){flash("This protein is busy. Try again in a moment.");return}
 startDrag(e,pr.sid,pr)});
cv.addEventListener("pointermove",e=>{if(drag)return;const p=toSim(e.clientX,e.clientY);cv.style.cursor=Math.abs(p.y-MY)<TH+16&&sim.mems[0].prot.some(q=>Math.abs(q.x-p.x)<HW(q))?"grab":"default"});

/* ---------- drawing on top of the simulation: protein tags, drop preview, mitochondria status, empty hint ---------- */
const d0=sim.draw.bind(sim);
const pill=(x,t,cx,cy,bg,fg)=>{x.font="800 12px 'Open Sans',sans-serif";const w=x.measureText(t).width+12;x.fillStyle=bg;x.beginPath();x.roundRect(cx-w/2,cy-9,w,18,9);x.fill();x.fillStyle=fg;x.textAlign="center";x.textBaseline="middle";x.fillText(t,cx,cy+1)};
function draw(){d0();const x=sim.x;
 sim.mems[0].prot.forEach(pr=>{const t=PROT[pr.sid]&&PROT[pr.sid].tag;if(t&&pr.t==="channel")pill(x,t,pr.x,MY-TH-14,"rgba(255,255,255,.9)","#1c2140")});
 (sim.mt||[]).forEach(m=>{if(m.need)pill(x,m.need,m.x,m.y+46,m.need==="Making ATP"?"rgba(20,128,63,.9)":"rgba(36,26,56,.78)","#fff")});
 if(drag&&drag.near&&!drag.pr){const hw=drag.id==="pump"?40:34;x.save();x.globalAlpha=.55;x.fillStyle=drag.ok?"#14803f":"#c0392b";x.beginPath();x.roundRect(drag.x-hw,MY-TH-2,hw*2,TH*2+4,10);x.fill();x.restore();
  pill(x,drag.ok?"Drop here":"No room",drag.x,MY-TH-16,drag.ok?"#14803f":"#c0392b","#fff")}
 if(drag&&drag.pr&&!drag.near){pill(x,"Let go to remove the protein",W/2,MY-TH-16,"#c0392b","#fff")}
 if(!sim.ps.length&&!sim.mems[0].prot.length&&!(sim.mt||[]).length){x.font="700 16px 'Open Sans',sans-serif";x.textAlign="center";x.fillStyle="rgba(36,26,56,.6)";
  x.fillText("This is a phospholipid bilayer.",W/2,MY-90);x.fillText("Drag proteins onto it, then add molecules.",W/2,MY+92)}}
sim.draw=draw;

/* ---------- live bar graphs: outside vs inside for each molecule ---------- */
let lastSig="";
function charts(force){const c=sim.counts(),rows=ALL.filter(k=>seen.has(k)||(c[k]&&(c[k][0]+c[k][1])>0));rows.forEach(k=>seen.add(k));
 const val=k=>c[k]||[0,0],max=Math.max(20,...rows.map(k=>Math.max(...val(k))));
 const sig=rows.map(k=>k+val(k).join(",")).join("|")+max;if(!force&&sig===lastSig)return;lastSig=sig;
 $("nochart").hidden=rows.length>0;
 const host=$("charts");[...host.querySelectorAll(".cc")].forEach(e=>{if(!rows.includes(e.dataset.k))e.remove()});
 rows.forEach(k=>{let e=host.querySelector(`.cc[data-k="${k}"]`);
  if(!e){e=document.createElement("div");e.className="cc";e.dataset.k=k;e.innerHTML=`<div class="ch"><img alt="" src="${icon(k)}">${NAME[k]}</div><div class="plot"><div class="bw" data-r="0"><b></b><i style="background:${COL.out};height:0"></i></div><div class="bw" data-r="1"><b></b><i style="background:${COL.in};height:0"></i></div></div><div class="bx"><span>Out</span><span>In</span></div><div class="cmp"></div>`;
   const after=[...host.querySelectorAll(".cc")].find(o=>ALL.indexOf(o.dataset.k)>ALL.indexOf(k));host.insertBefore(e,after||null)}
  const v=val(k);e.querySelectorAll(".bw").forEach(b=>{const r=+b.dataset.r,n=v[r];b.querySelector("b").textContent=n;b.querySelector("i").style.height=(n/max*86)+"%";b.title=`${NAME[k]} ${r?"inside":"outside"} the cell: ${n} particles`});
  const o=v[0],i=v[1],t=o+i;e.querySelector(".cmp").textContent=!t?"None":Math.abs(o-i)<=Math.max(2,t*.15)?"About equal":o>i?"More outside":"More inside"})}
sim.onTick=()=>charts(false);charts(true);
})();
