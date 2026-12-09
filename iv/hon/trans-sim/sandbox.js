/* Membrane Transport Simulator: the "Sandbox" tab (first tab).
   Starts with only a phospholipid bilayer. Students drag proteins onto it (Na+ channel, K+ channel, water channel,
   glucose carrier, Na+/K+ pump), add molecules to the outside, inside or both, add ATP, ADP + P and mitochondria,
   and watch live bar graphs of outside vs inside for every molecule.
   The bench's own Pause, Speed and Reset buttons run it. The controls and graphs sit in the right-hand panel.
   TR_SANDBOX.scene is a bench scene; it switches itself on in start() and trans.js calls TR_SANDBOX.stop() when
   another tab is picked, so the shared simulation goes back to normal. */
(function(){
const G=window.G,C=G.C,W=Sim.W,H=Sim.H,TH=Sim.TH,MY=280,OUT=0,IN=1,MAXP=650;
const R=(a,b)=>a+Math.random()*(b-a);
const NAME=G.NAMES,ICON={};const icon=k=>ICON[k]||(ICON[k]=G.icon(k,40));
const SOL=["o2","co2","h2o","glu","na","k"],ENERGY=["atp","adp","pi"],ALL=[...SOL,...ENERGY];
const COL={out:"#c98a1e",in:"#c2477a"};
const cfg=()=>({regions:[{name:"Outside the cell",col:"#fff1d6"},{name:"Inside the cell (cytoplasm)",col:"#f9d9e0"}],
 mem:[{y:MY,prot:[]}],rule:{o2:"free",co2:"free",h2o:"slow"},mols:[],mitoR:IN});
const PROT={
 nach:{lab:"Na⁺ channel",tag:"Na⁺",mk:()=>({t:"channel",f:["na"],cap:28})},
 kch:{lab:"K⁺ channel",tag:"K⁺",mk:()=>({t:"channel",f:["k"],cap:28})},
 aqp:{lab:"Water channel (aquaporin)",tag:"H₂O",mk:()=>({t:"channel",f:["h2o"],cap:28})},
 glut:{lab:"Glucose carrier protein",tag:"glucose",mk:()=>({t:"carrier",f:["glu"],cap:44})},
 pump:{lab:"Na⁺/K⁺ pump",tag:"",mk:()=>({t:"pump",inside:1})}};
const HW=pr=>pr.t==="pump"?40:34;
let sim=null,on=false,panel=null,timer=null,mol="o2",side="out",drag=null,ft=null,d0=null;
const seen=new Set();
const q=s=>panel.querySelector(s);

/* ---------- the panel (built once, shown only on this tab) ---------- */
function build(){panel=document.createElement("div");panel.id="sbx";panel.hidden=true;
 panel.innerHTML=`
 <section class="sbxc"><h3>Concentration: outside vs inside</h3>
  <div class="leg"><span><i class="sw out"></i>Outside</span><span><i class="sw in"></i>Inside</span></div>
  <div class="charts" id="sbch"><p class="empty">No molecules yet. A graph appears for each molecule you add.</p></div>
  <p class="hint">Both sides are the same size, so more particles means a higher concentration.</p></section>
 <section class="sbxc"><h3>1. Membrane proteins</h3><p class="hint">Drag a protein onto the membrane. Drag it along the membrane to move it, or off the membrane to remove it.</p><div class="pal" id="sbpal"></div></section>
 <section class="sbxc"><h3>2. Add molecules</h3>
  <div class="mols" id="sbmols"></div>
  <div class="row"><div class="seg" id="sbside"><button type="button" data-s="out">Outside</button><button type="button" data-s="in">Inside</button><button type="button" data-s="both">Both</button></div></div>
  <div class="amt" id="sbamt"><button type="button" class="pbtn sm" data-n="5">+5</button><button type="button" class="pbtn sm" data-n="10">+10</button><button type="button" class="pbtn sm" data-n="20">+20</button><button type="button" class="pbtn sm ghost" data-n="-10">−10</button><button type="button" class="pbtn sm ghost" data-n="-999">Remove all</button></div>
  <p class="hint" id="sbmsg" aria-live="polite"></p></section>
 <section class="sbxc"><h3>3. Energy <span class="sub">(added inside the cell)</span></h3>
  <div class="amt"><button type="button" class="pbtn sm" id="sbatp">+5 ATP</button><button type="button" class="pbtn sm" id="sbadp">+5 ADP + P</button><button type="button" class="pbtn sm" id="sbmito">+ Mitochondrion</button><button type="button" class="pbtn sm ghost" id="sbrmm">Remove mitochondria</button></div>
  <label class="chk"><input type="checkbox" id="sbresp" checked> Mitochondria need glucose and O₂ to make ATP (cellular respiration). They give off CO₂.</label>
  <div class="amt" style="margin-top:8px"><button type="button" class="pbtn sm ghost" id="sbclr">Remove all molecules</button></div></section>`;
 q("#sbmols").innerHTML=SOL.map(k=>`<button type="button" class="mchip" data-k="${k}" aria-pressed="${k===mol}"><img alt="" src="${icon(k)}">${NAME[k]}</button>`).join("");
 q("#sbmols").onclick=e=>{const b=e.target.closest(".mchip");if(!b)return;mol=b.dataset.k;q("#sbmols").querySelectorAll(".mchip").forEach(c=>c.setAttribute("aria-pressed",c===b))};
 const paintSide=()=>q("#sbside").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.s===side));paintSide();
 q("#sbside").onclick=e=>{const b=e.target.closest("button");if(!b)return;side=b.dataset.s;paintSide()};
 q("#sbamt").onclick=e=>{const b=e.target.closest("button");if(!b)return;const n=+b.dataset.n;
  if(n>0){const a=addMol(mol,n,regs());say(`Added ${a} ${NAME[mol]} to ${where()}.`)}
  else{const g=rmMol(mol,n<-100?1e9:-n,regs());say(g?`Removed ${g} ${NAME[mol]} from ${where()}.`:`There is no free ${NAME[mol]} on ${where()} to remove.`)}};
 q("#sbatp").onclick=()=>{addMol("atp",5,[IN]);say("Added 5 ATP inside the cell.")};
 q("#sbadp").onclick=()=>{addMol("adp",5,[IN]);addMol("pi",5,[IN]);say("Added 5 ADP and 5 phosphate (P) inside the cell.")};
 q("#sbmito").onclick=addMito;q("#sbrmm").onclick=()=>{sim.mt.length=0};
 q("#sbclr").onclick=()=>{sim.ps=[];sim.mems[0].prot.forEach(p=>{p.busy=0;p.cy=null;p.pi=null});charts(true);say("All molecules removed.")};
 Object.keys(PROT).forEach(id=>{const d=document.createElement("div");d.className="pchip";d.dataset.p=id;d.setAttribute("role","button");d.tabIndex=0;d.setAttribute("aria-label","Drag the "+PROT[id].lab+" onto the membrane");d.appendChild(chipPic(id));d.insertAdjacentHTML("beforeend","<span>"+PROT[id].lab+"</span>");q("#sbpal").appendChild(d)});
 q("#sbpal").addEventListener("pointerdown",e=>{const c=e.target.closest(".pchip");if(!c||!on)return;startDrag(e,c,c.dataset.p,null)});
 q("#sbpal").addEventListener("keydown",e=>{const c=e.target.closest(".pchip");if(!c||!on||(e.key!=="Enter"&&e.key!==" "))return;e.preventDefault();const id=c.dataset.p,hw=id==="pump"?40:34;
  for(let x=60;x<W-40;x+=20)if(free(x,hw)){sim.addProt(0,{...PROT[id].mk(),x,sid:id});flash(PROT[id].lab+" added");return}flash("The membrane is full.")})}
function chipPic(id){const c=document.createElement("canvas");c.width=92;c.height=68;const x=c.getContext("2d");x.scale(2,2);x.lineWidth=2;
 if(PROT[id].mk().t==="channel"){x.fillStyle=C.prot;x.strokeStyle=C.protd;[[6,18],[28,40]].forEach(r=>{x.beginPath();x.roundRect(r[0],3,r[1]-r[0],28,5);x.fill();x.stroke()});x.fillStyle="rgba(180,225,255,.9)";x.fillRect(19,5,8,24)}
 else{const col=id==="pump"?["#e5a24a","#9a5f0e"]:["#4aa58f","#1e6b59"];x.fillStyle=col[0];x.strokeStyle=col[1];x.beginPath();x.roundRect(7,3,32,28,7);x.fill();x.stroke();x.fillStyle="#fbf1d8";x.beginPath();x.moveTo(16,3);x.quadraticCurveTo(23,16,30,3);x.closePath();x.fill();x.stroke()}
 return c}
const say=t=>{q("#sbmsg").textContent=t};
function flash(t){if(window.LAB&&LAB.flash){LAB.flash(t);return}}

/* ---------- molecules ---------- */
const regs=()=>side==="both"?[OUT,IN]:side==="in"?[IN]:[OUT];
const where=()=>side==="both"?"both sides":side==="in"?"the inside":"the outside";
function addMol(k,n,rs){let added=0;for(const r of rs)for(let i=0;i<n;i++){if(sim.ps.length>=MAXP)break;sim.add(k,r);added++;seen.add(k)}
 if(added<n*rs.length)flash("That's a lot of molecules! The sandbox holds up to "+MAXP+".");charts(true);return added}
function rmMol(k,n,rs){let gone=0;rs.forEach(r=>{sim.ps.filter(p=>p.k===k&&!p.tr&&sim.region(p.y)===r).slice(0,n).forEach(p=>{p.dead=true;gone++})});sim.ps=sim.ps.filter(p=>!p.dead);charts(true);return gone}

/* ---------- mitochondria: optionally run on glucose + O2 (cellular respiration) and give off CO2 ---------- */
function stepMito(dt){const S=this,rr=IN,resp=q("#sbresp").checked;
 S.mt.forEach(m=>{m.cd-=dt;if(m.glow>0)m.glow-=dt;
  for(let i=m.pend.length-1;i>=0;i--){const p=m.pend[i];p.t-=dt;if(p.t>0)continue;m.pend.splice(i,1);
   const a={k:p.k,x:m.x,y:m.y,vx:R(-1,1),vy:R(-1,1),tr:null,ph:R(0,6)},ang=R(0,6.283),d=R(46,70);
   a.tr={kind:"mo",t:0,d:.9,x0:m.x,y0:m.y,x1:m.x+Math.cos(ang)*d*1.4,y1:Math.max(MY+TH+12,Math.min(H-14,m.y+Math.sin(ang)*d*.8)),r0:rr};S.ps.push(a);if(p.k==="atp")m.glow=.8}
  if(m.cd>0)return;
  const adp=S.near("adp",rr,m.x,m.y,1)[0],pi=S.near("pi",rr,m.x,m.y,1)[0];
  if(!adp||!pi){m.need="Needs ADP + P";return}
  const take=p=>{p.tr={kind:"mi",t:0,d:1.1,x0:p.x,y0:p.y,x1:m.x,y1:m.y,r0:rr}};
  if(resp){if((m.fuel||0)<=0){const g=S.near("glu",rr,m.x,m.y,1)[0];if(!g){m.need="Needs glucose";return}take(g);m.fuel=6}
   const o=S.near("o2",rr,m.x,m.y,1)[0];if(!o){m.need="Needs O₂";return}take(o);m.fuel--;m.pend.push({t:1.5,k:"co2"})}
  m.need="Making ATP";m.cd=1.4;take(adp);take(pi);m.pend.push({t:1.3,k:"atp"});m.glow=.7})}
function addMito(){if(sim.mt.length>=4){flash("You can add up to 4 mitochondria.");return}
 let best=null;for(let k=0;k<40;k++){const x=R(70,W-70),y=R(MY+TH+70,H-50);if(sim.mt.every(m=>Math.hypot(m.x-x,m.y-y)>110)){best=[x,y];break}}
 if(!best)best=[R(70,W-70),R(MY+TH+70,H-50)];sim.mt.push({x:best[0],y:best[1],r:R(-.4,.4),cd:.5,pend:[],glow:0,fuel:0,lab:30,need:""})}

/* ---------- membrane proteins: drag and drop ---------- */
const toSim=(cx,cy)=>{const r=sim.cv.getBoundingClientRect();return{x:(cx-r.left)/r.width*W,y:(cy-r.top)/r.height*H,over:cx>=r.left&&cx<=r.right&&cy>=r.top&&cy<=r.bottom}};
const free=(x,hw,skip)=>x>=hw+6&&x<=W-hw-6&&sim.mems[0].prot.every(p=>p===skip||Math.abs(p.x-x)>=hw+HW(p)+4);
function startDrag(e,chip,id,pr){e.preventDefault();drag={id,pr,el:null,x:0,y:0};
 if(chip){const g=chip.cloneNode(true);g.classList.add("pghost");g.querySelector("canvas").getContext("2d").drawImage(chip.querySelector("canvas"),0,0);document.body.appendChild(g);drag.el=g}
 move(e);addEventListener("pointermove",move);addEventListener("pointerup",end);addEventListener("pointercancel",end)}
function move(e){if(!drag)return;if(drag.el){drag.el.style.left=e.clientX+"px";drag.el.style.top=e.clientY+"px"}
 const p=toSim(e.clientX,e.clientY);drag.x=Math.max(10,Math.min(W-10,p.x));drag.over=p.over;drag.near=p.over&&Math.abs(p.y-MY)<75;
 const hw=drag.pr?HW(drag.pr):(drag.id==="pump"?40:34);drag.ok=drag.near&&free(drag.x,hw,drag.pr);if(drag.pr&&drag.ok)drag.pr.x=drag.x;
 document.getElementById("cvw").classList.toggle("sbdrop",!!drag.near)}
function end(){removeEventListener("pointermove",move);removeEventListener("pointerup",end);removeEventListener("pointercancel",end);
 const d=drag;drag=null;if(!d)return;if(d.el)d.el.remove();document.getElementById("cvw").classList.remove("sbdrop");if(!on)return;
 if(d.pr){if(!d.near){const m=sim.mems[0];m.prot.splice(m.prot.indexOf(d.pr),1);flash("Protein removed")}else if(!d.ok)flash("No room there. Try a different spot.");return}
 if(!d.over)return;if(!d.near){flash("Drop proteins right on the membrane.");return}if(!d.ok){flash("No room there. Try a different spot.");return}
 sim.addProt(0,{...PROT[d.id].mk(),x:d.x,sid:d.id});flash(PROT[d.id].lab+" added")}
function cvDown(e){if(!on)return;const p=toSim(e.clientX,e.clientY);if(Math.abs(p.y-MY)>TH+16)return;
 const pr=sim.mems[0].prot.find(o=>Math.abs(o.x-p.x)<HW(o));if(!pr)return;e.stopPropagation();
 if(pr.busy>0||pr.cy!=null||sim.ps.some(o=>o.tr&&o.tr.pr===pr)){flash("This protein is busy. Try again in a moment.");return}
 startDrag(e,null,pr.sid,pr)}
function cvHover(e){if(!on||drag)return;const p=toSim(e.clientX,e.clientY);sim.cv.style.cursor=Math.abs(p.y-MY)<TH+16&&sim.mems[0].prot.some(o=>Math.abs(o.x-p.x)<HW(o))?"grab":"default"}

/* ---------- drawing on top: protein tags, drop preview, mitochondria status, empty hint ---------- */
const pill=(x,t,cx,cy,bg,fg)=>{x.font="800 12px 'Open Sans',sans-serif";const w=x.measureText(t).width+12;x.fillStyle=bg;x.beginPath();x.roundRect(cx-w/2,cy-9,w,18,9);x.fill();x.fillStyle=fg;x.textAlign="center";x.textBaseline="middle";x.fillText(t,cx,cy+1)};
function draw(){d0();const x=sim.x;
 sim.mems[0].prot.forEach(pr=>{const t=PROT[pr.sid]&&PROT[pr.sid].tag;if(t&&pr.t==="channel")pill(x,t,pr.x,MY-TH-14,"rgba(255,255,255,.9)","#1c2140")});
 (sim.mt||[]).forEach(m=>{if(m.need)pill(x,m.need,m.x,m.y+46,m.need==="Making ATP"?"rgba(20,128,63,.9)":"rgba(36,26,56,.78)","#fff")});
 if(drag&&drag.near&&!drag.pr){const hw=drag.id==="pump"?40:34;x.save();x.globalAlpha=.55;x.fillStyle=drag.ok?"#14803f":"#c0392b";x.beginPath();x.roundRect(drag.x-hw,MY-TH-2,hw*2,TH*2+4,10);x.fill();x.restore();
  pill(x,drag.ok?"Drop here":"No room",drag.x,MY-TH-16,drag.ok?"#14803f":"#c0392b","#fff")}
 if(drag&&drag.pr&&!drag.near)pill(x,"Let go to remove the protein",W/2,MY-TH-16,"#c0392b","#fff");
 if(!sim.ps.length&&!sim.mems[0].prot.length&&!(sim.mt||[]).length){x.font="700 16px 'Open Sans',sans-serif";x.textAlign="center";x.fillStyle="rgba(36,26,56,.6)";
  x.fillText("This is a phospholipid bilayer.",W/2,MY-90);x.fillText("Drag proteins onto it, then add molecules.",W/2,MY+92)}}

/* ---------- live bar graphs: outside vs inside for each molecule (one shared scale) ---------- */
let lastSig="";
function charts(force){if(!on)return;const c=sim.counts(),rows=ALL.filter(k=>seen.has(k)||(c[k]&&(c[k][0]+(c[k][1]||0))>0));rows.forEach(k=>seen.add(k));
 const val=k=>c[k]||[0,0],max=Math.max(20,...rows.map(k=>Math.max(...val(k))));
 const sig=rows.map(k=>k+val(k).join(",")).join("|")+max;if(!force&&sig===lastSig)return;lastSig=sig;
 const host=q("#sbch");host.querySelector(".empty").hidden=rows.length>0;
 [...host.querySelectorAll(".cc")].forEach(e=>{if(!rows.includes(e.dataset.k))e.remove()});
 rows.forEach(k=>{let e=host.querySelector(`.cc[data-k="${k}"]`);
  if(!e){e=document.createElement("div");e.className="cc";e.dataset.k=k;e.innerHTML=`<div class="ch"><img alt="" src="${icon(k)}">${NAME[k]}</div><div class="plot"><div class="bw" data-r="0"><b></b><i style="background:${COL.out};height:0"></i></div><div class="bw" data-r="1"><b></b><i style="background:${COL.in};height:0"></i></div></div><div class="bx"><span>Out</span><span>In</span></div><div class="cmp"></div>`;
   const after=[...host.querySelectorAll(".cc")].find(o=>ALL.indexOf(o.dataset.k)>ALL.indexOf(k));host.insertBefore(e,after||null)}
  const v=val(k);e.querySelectorAll(".bw").forEach(b=>{const r=+b.dataset.r,n=v[r]||0;b.querySelector("b").textContent=n;b.querySelector("i").style.height=(n/max*86)+"%";b.title=`${NAME[k]} ${r?"inside":"outside"} the cell: ${n} particles`});
  const o=v[0],i=v[1]||0,t=o+i;e.querySelector(".cmp").textContent=!t?"None":Math.abs(o-i)<=Math.max(2,t*.15)?"About equal":o>i?"More outside":"More inside"})}

/* ---------- switching the sandbox on and off ---------- */
function startSB(s){if(on)stop();sim=s;if(!panel){build();const sor=document.querySelector(".sor")||document.getElementById("spin");const scb=document.getElementById("scb");scb.parentNode.insertBefore(panel,scb.nextSibling)}
 on=true;sim.mitoOn=true;d0=Sim.prototype.draw.bind(sim);sim.draw=draw;sim.stepMito=stepMito;
 sim.cv.addEventListener("pointerdown",cvDown,true);sim.cv.addEventListener("pointermove",cvHover);sim.cv.dataset.ta=sim.cv.style.touchAction;sim.cv.style.touchAction="none";
 document.getElementById("srd").style.display="none";panel.hidden=false;document.body.classList.add("sbon");seen.clear();lastSig="";charts(true);say("");
 timer=setInterval(()=>charts(false),250)}
function stop(){if(!on)return;on=false;clearInterval(timer);delete sim.draw;delete sim.stepMito;
 sim.cv.removeEventListener("pointerdown",cvDown,true);sim.cv.removeEventListener("pointermove",cvHover);sim.cv.style.touchAction=sim.cv.dataset.ta||"";sim.cv.style.cursor="";
 document.getElementById("srd").style.display="";panel.hidden=true;document.body.classList.remove("sbon")}
function reset(s){s.load(cfg());s.mitoOn=true;seen.clear();lastSig="";charts(true);say("Started over: just the bilayer.")}
window.TR_SANDBOX={stop,scene:{title:"Sandbox: build your own membrane",cross:false,kinds:[],
 note:"Drag proteins onto the membrane and add molecules with the panel. Use Pause and Speed to control it. Reset starts over with just the bilayer.",
 cfg,start:s=>startSB(s),reset}};
})();
