/* Biology Part 4: active transport (lab bench).
   4A Pumps: opens on the small intestine (cells above a blood vessel). Two "Zoom in" presses lead to the membrane
      next to the blood, then the sodium-potassium pump scene (pumps ON / OFF) with blood cells flowing by.
   4B Endocytosis and 4C Exocytosis: a simple vesicle movie (adapted from the Honors Part 3 animation).
   4D Wrap-up. Every simulation starts paused: make the prediction first, then press Play. */
(function(){
const L=LAB,D=L.D,G=window.G,Wd=Sim.W,Ht=Sim.H;
const CEL="#f9d9e0",BLD="#f6b8c0",OUT="#fff1d6";
const REQ=["p4.off","p4.on","p4.atp","p4.b.fold","p4.b.ves","p4.b.amoeba","p4.c.out","p4.c.amoeba","p4.c.cmp","p4.sum","p4.why"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d);
let reveal=()=>{};const chk=()=>{if(done()){if(!D.done.p4)CH.finishPart("p4");reveal()}};
const PRED=id=>(s,a)=>D.mc[id]&&D.mc[id].d?null:"<b>Paused</b><br>First make your <b>prediction</b>.";
const ease=u=>u<0?0:u>1?1:u*u*(3-2*u);

/* ================= 4A context: where are we? (intestine lining, cells, blood vessel) ================= */
const W=900,H=550,NC=6,CW=140,CX0=30,cellCx=i=>CX0+CW*i+CW/2,TOP=172,BOT=352;
function cellPath(i){const x0=CX0+CW*i,p=new Path2D();p.moveTo(x0+3,TOP+3);for(let j=0;j<7;j++){const mx=x0+14+j*(CW-28)/6;p.lineTo(mx-5,TOP+2);p.lineTo(mx-5,TOP-16);p.quadraticCurveTo(mx,TOP-24,mx+5,TOP-16);p.lineTo(mx+5,TOP+2)}
 p.lineTo(x0+CW-3,TOP+3);p.lineTo(x0+CW-3,BOT-14);p.quadraticCurveTo(x0+CW-3,BOT,x0+CW-17,BOT);p.lineTo(x0+20,BOT);p.quadraticCurveTo(x0+3,BOT,x0+3,BOT-14);p.closePath();return p}
const CP=[...Array(NC)].map((_,i)=>cellPath(i));
const pill=(x,txt,px,py,big)=>{x.font=`800 ${big||19}px 'Open Sans',sans-serif`;const w=x.measureText(txt).width+18,h=(big||19)+12;x.fillStyle="rgba(255,255,255,.92)";x.beginPath();x.roundRect(px,py-h/2,w,h,h/2);x.fill();x.fillStyle="#1c2140";x.textAlign="left";x.textBaseline="middle";x.fillText(txt,px+9,py+1)};
function drawTissue(x,t,glow){const g=x.createLinearGradient(0,0,0,TOP);g.addColorStop(0,"#fff3d8");g.addColorStop(1,"#fbe0b0");x.fillStyle=g;x.fillRect(-400,-400,W+800,TOP+400);
 x.fillStyle="#efdcc0";x.fillRect(-400,TOP,W+800,H-TOP+400);x.fillStyle="#d96672";x.fillRect(-400,376,W+800,98);x.fillStyle="#f6a3ad";x.fillRect(-400,382,W+800,86);
 for(let i=0;i<12;i++){const bx=((i*118+t*34)%1400)-250,by=410+((i*37)%40);x.save();x.translate(bx,by);x.fillStyle="#c23a4c";x.strokeStyle="#8f1f30";x.lineWidth=1.5;x.beginPath();x.ellipse(0,0,20,12,0,0,7);x.fill();x.stroke();x.fillStyle="#d9606f";x.beginPath();x.ellipse(0,0,8,5,0,0,7);x.fill();x.restore()}
 for(let i=0;i<NC;i++){const cx=cellCx(i);const gc=x.createLinearGradient(0,TOP,0,BOT);gc.addColorStop(0,"#fbdde3");gc.addColorStop(1,"#f4c6d1");x.fillStyle=gc;x.fill(CP[i]);x.lineWidth=4;x.strokeStyle="#bf5a78";x.stroke(CP[i]);
  x.fillStyle="#bba3e6";x.strokeStyle="#6d4fb0";x.lineWidth=3;x.beginPath();x.ellipse(cx,266,30,37,0,0,7);x.fill();x.stroke();x.fillStyle="#7a5bb5";x.beginPath();x.arc(cx-6,262,9,0,7);x.fill()}
 /* the membrane on the blood side of each cell glows */
 if(glow){x.save();x.globalAlpha=.55+.4*Math.sin(t*5);x.strokeStyle="#ffd21f";x.lineWidth=9;x.lineCap="round";x.beginPath();for(let i=0;i<NC;i++){const x0=CX0+CW*i;x.moveTo(x0+18,BOT);x.lineTo(x0+CW-18,BOT)}x.stroke();x.restore()}}
const Z={stop:0,tr:null,last:0};
const CAMS=[{s:Wd/880,cx:450,cy:300},{s:1.75,cx:cellCx(2),cy:BOT+8}];
function where(x,T){const dt=Math.max(0,T-Z.last);Z.last=T;x.clearRect(0,0,Wd,Ht);let c=CAMS[Z.stop],wo=0;
 if(Z.tr){Z.tr.u=Math.min(1,Z.tr.u+dt/Z.tr.d);const e=ease(Z.tr.u),a=CAMS[Z.tr.from],b=Z.tr.to;c={s:a.s+(b.s-a.s)*e,cx:a.cx+(b.cx-a.cx)*e,cy:a.cy+(b.cy-a.cy)*e};if(Z.tr.white)wo=(e-.55)*2.4}
 x.save();x.translate(Wd/2,Ht/2);x.scale(c.s,c.s);x.translate(-c.cx,-c.cy);drawTissue(x,T,Z.stop===1||(Z.tr&&Z.tr.white));x.restore();
 if(!Z.tr){if(Z.stop===0){pill(x,"INSIDE the small intestine (food)",12,22,16);pill(x,"Cells",14,Ht*.47,16);pill(x,"BLOOD vessel",14,Ht*.8,16);
   x.strokeStyle="#ffd21f";x.lineWidth=5;x.setLineDash([10,8]);const r=CAMS[1],k=CAMS[0].s,bx=Wd/2+(r.cx-CAMS[0].cx)*k,by=Ht/2+(r.cy-CAMS[0].cy)*k;x.strokeRect(bx-150,by-120,300,240);x.setLineDash([])}
  else{pill(x,"Cell (the inside is called the CYTOPLASM)",12,22,15);pill(x,"Cell membrane next to the blood",Wd/2-150,Ht/2-42,16);pill(x,"BLOOD vessel",14,Ht-40,16)}}
 if(wo>0){x.fillStyle="rgba(255,255,255,"+Math.min(1,wo)+")";x.fillRect(0,0,Wd,Ht)}
 if(Z.tr&&Z.tr.u>=1){const f=Z.tr.done;Z.tr=null;f&&f()}}
const zoomIn=(s,a)=>{if(Z.tr)return;if(Z.stop===0){Z.tr={u:0,d:1.6,from:0,to:CAMS[1],done:()=>{Z.stop=1}}}
 else{Z.tr={u:0,d:2.2,from:1,to:{s:16,cx:cellCx(2),cy:BOT},white:1,done:()=>{D.data.p4where=1;L.save();a.scene("nak");L.flash("This is the cell membrane next to the blood")}}}};

/* ================= 4A pumps (blood cells flow by on the outside) ================= */
const RBC=[...Array(8)].map((_,i)=>({x:i*90,y:350+((i*53)%170),ph:i}));
const under=(x,T)=>{x.save();x.globalAlpha=.5;RBC.forEach(r=>{const bx=((r.x+T*28)%(Wd+120))-60,by=r.y+Math.sin(T*.7+r.ph)*6;x.save();x.translate(bx,by);x.fillStyle="#c23a4c";x.strokeStyle="#8f1f30";x.lineWidth=1.5;x.beginPath();x.ellipse(0,0,26,15,0,0,7);x.fill();x.stroke();x.fillStyle="#d9606f";x.beginPath();x.ellipse(0,0,10,6,0,0,7);x.fill();x.restore()});
 x.globalAlpha=.35;x.fillStyle="#b48ac2";for(let i=0;i<26;i++){x.beginPath();x.arc((i*97)%Wd,30+((i*61)%220),2.4,0,7);x.fill()}x.restore()};
const PUMPBTN={label:s=>"Pumps: "+(s.pumpOn?"ON":"OFF"),fn:s=>{s.pumpOn=!s.pumpOn},off:s=>!s.pumpOn};
const cfg=()=>({regions:[{name:"Inside the cell (the cytoplasm)",col:CEL},{name:"Outside the cell: in the BLOOD vessel",col:BLD}],under,
 mem:[{y:290,prot:[{t:"channel",x:40,f:["na"],cap:90},{t:"channel",x:105,f:["k"],cap:90},{t:"pump",x:190,inside:-1},{t:"channel",x:275,f:["na"],cap:90},{t:"channel",x:340,f:["k"],cap:90},{t:"pump",x:425,inside:-1},{t:"channel",x:510,f:["na"],cap:90},{t:"channel",x:575,f:["k"],cap:90}]}],
 rule:{},mols:[{k:"na",n:[4,22]},{k:"k",n:[22,5]},{k:"atp",n:[12,0]}],
 /* the cell keeps making ATP, so the ATP count stays topped up */
 refill:[{k:"atp",r:0,min:10}],
 /* used-up ATP (ADP and phosphate) fades away so the picture stays simple */
 update:(s,dt)=>{s.ps.forEach(p=>{if((p.k==="adp"||p.k==="pi")&&!p.tr){p.age=(p.age||0)+dt;if(p.age>2.2)p.dead=true}})}});

/* ================= 4B / 4C endocytosis and exocytosis (no particles, a timeline u from 0 to 1) ================= */
const VY=260,VCX=320,VR=66;
function ves(x,mode,u0){const u=mode==="exo"?1-u0:u0,Y=VY,cx=VCX,r=VR,TH=Sim.TH;
 x.fillStyle=OUT;x.fillRect(0,0,Wd,Y);x.fillStyle=CEL;x.fillRect(0,Y,Wd,Ht-Y);
 x.font="800 16px 'Open Sans',sans-serif";x.fillStyle="rgba(36,26,56,.75)";x.textAlign="left";x.textBaseline="middle";x.fillText("Outside the cell",12,18);x.fillText("Inside the cell (the cytoplasm)",12,Ht-18);
 const pts=[],opt={gap:12,len:15,hl:5.5,lw:1.8,wob:1.2,t:u0*8};let vs=null,cargo=[cx,Y-TH-16];
 const seg=(a,b,fn)=>{for(let X=a;X<=b+.1;X+=6)pts.push([X,fn?fn(X):Y])};
 if(u<.2){seg(14,Wd-14);cargo=[cx,70+(u/.2)*(Y-TH-20-70)]}
 else if(u<.45){const d=(u-.2)/.25*r*.95;seg(14,Wd-14,X=>Y+d*Math.exp(-Math.pow((X-cx)/(r*.85),2)));cargo=[cx,Y-TH-16+d*.9]}
 else if(u<.7){const k=(u-.45)/.25,nw=r*.95+(7-r*.95)*k,sq=Math.sqrt(Math.max(0,r*r-nw*nw)),yc=Y+sq,phi=Math.asin(Math.min(1,sq/r));seg(14,cx-nw);for(let t=Math.PI+phi;t>=-phi;t-=.08)pts.push([cx+r*Math.cos(t),yc+r*Math.sin(t)]);seg(cx+nw,Wd-14);cargo=[cx,yc+4]}
 else{const vy=u<.8?Y+r+6*((u-.7)/.1):Y+r+6+(u-.8)/.2*130;seg(14,Wd-14);vs=[cx,vy];cargo=[cx,vy+2]}
 G.bilayer(x,pts,{...opt,skip:[]});
 if(vs){const c=[];for(let t=0;t>=-6.283;t-=.07)c.push([vs[0]+r*Math.cos(t),vs[1]+r*Math.sin(t)]);G.bilayer(x,c,{...opt,closed:true});
  x.font="800 14px 'Open Sans',sans-serif";x.fillStyle="#1c2140";x.textAlign="left";x.fillText("← Vesicle",vs[0]+r+18,vs[1])}
 G.mol(x,"prot",cargo[0],cargo[1],1.2);
 x.fillStyle="#fff";x.strokeStyle="#c0762b";x.lineWidth=3;x.beginPath();x.roundRect(Wd-196,8,184,34,17);x.fill();x.stroke();x.fillStyle="#7a4a12";x.font="800 14px 'Open Sans',sans-serif";x.textAlign="center";x.fillText("⚡ Uses energy (ATP)",Wd-104,26)}
const CAP={endo:[[.2,"A big particle is too large for a channel or a pump."],[.45,"The cell membrane folds inward around it."],[.7,"The edges of the fold come together."],[.8,"The membrane pinches off. The particle is now inside a bubble called a vesicle."],[9,"The vesicle carries the particle into the cell."]],
 exo:[[.2,"A vesicle (a bubble of membrane) carries material to the edge of the cell."],[.45,"The vesicle touches the cell membrane."],[.7,"The vesicle joins the cell membrane and opens to the outside."],[.8,"The material spills out of the cell."],[9,"The vesicle is now part of the cell membrane."]]};
const STEPS=[.05,.3,.58,.75,.95];
const stepNo=u=>{const i=CAP.endo.findIndex(c=>u<c[0]);return i<0?5:i+1};
const VS={endo:{u:0,auto:true,last:0},exo:{u:0,auto:true,last:0}};
const vesScene=mode=>{const V=VS[mode];return{paused:PRED(mode==="endo"?"p4.b.pred":"p4.c.pred"),title:mode==="endo"?"Endocytosis: bringing something big IN":"Exocytosis: sending something big OUT",cross:false,
 note:"Press Play to watch the movie. Use Step to go one step at a time.",
 start:s=>{V.u=0;V.auto=true;V.last=s.T;s.custom=(x,T)=>{const dt=Math.max(0,T-V.last);V.last=T;if(V.auto&&!s.paused){V.u+=dt*.075;if(V.u>1.15)V.u=0}ves(x,mode,Math.min(V.u,1))}},
 reset:s=>{V.u=0;V.auto=true},
 btns:[{label:"◀ Step",fn:()=>{V.auto=false;const n=[...STEPS].reverse().find(v=>v<V.u-.02);V.u=n==null?STEPS[STEPS.length-1]:n}},{label:"Step ▶",fn:()=>{V.auto=false;const n=STEPS.find(v=>v>V.u+.02);V.u=n==null?STEPS[0]:n}},{label:"↺ Watch again",fn:(s,a)=>{V.u=0;V.auto=true;if(s.paused){s.paused=false;document.getElementById("spz").textContent="❚❚ Pause";a.unpauseUI()}}}],
 extra:()=>{const u=Math.min(V.u,1),c=CAP[mode].find(a=>u<a[0]);return`<div class="info" style="margin:6px 0;font-size:17px"><b>Step ${stepNo(u)} of 5:</b> ${c[1]}</div>`}}};
/* a still picture of the movie for the PDF */
const vesShot=(mode,key,cap)=>{const c=document.createElement("canvas");c.width=Wd;c.height=Ht;ves(c.getContext("2d"),mode,mode==="endo"?.6:.55);L.shot(key,c,cap)};

const SC={
 where:{title:"Where are we? Your small intestine",cross:false,note:"Press Zoom in to move closer. The yellow box shows where we are going.",start:s=>{Z.stop=0;Z.tr=null;Z.last=s.T;s.custom=where},reset:s=>{Z.stop=0;Z.tr=null},
  btns:[{label:()=>Z.stop===0?"🔍 Zoom in to the cells":"🔍 Zoom in to the membrane",fn:zoomIn,dis:()=>!!Z.tr}],
  extra:()=>`<div class="info" style="margin:6px 0;font-size:16.5px">${Z.stop===0?"<b>Step 1 of 2:</b> These are the cells that line your small intestine. Food is above them. A <b>blood vessel</b> is below them.":"<b>Step 2 of 2:</b> Each cell has a <b>cell membrane</b>. The glowing part is the membrane next to the <b>blood</b>. The inside of the cell is the <b>cytoplasm</b>."}</div>`},
 nak:{paused:PRED("p4.pred"),title:"The cell membrane next to the blood",kinds:["na","k","atp"],cols:["Inside","Outside"],cross:false,
  note:"The orange proteins are pumps. The blue proteins are channels where Na⁺ and K⁺ can leak through. The red shapes are blood cells flowing by.",
  cfg,btns:[PUMPBTN,{label:"↩ Show where we are",fn:(s,a)=>a.scene("where")}],reset:s=>{s.load(cfg())},
  extra:s=>{const c=s.counts(),na=c.na||[0,0],k=c.k||[0,0];return`<div class="info" style="margin:6px 0">Na⁺: <b>${na[0]}</b> inside, <b>${na[1]}</b> outside. K⁺: <b>${k[0]}</b> inside, <b>${k[1]}</b> outside. Pumps are <b>${s.pumpOn?"ON":"OFF"}</b>.</div>`}},
 endo:vesScene("endo"),exo:vesScene("exo")};
const info=(b,html)=>b.appendChild(L.addSpk(Object.assign(document.createElement("div"),{className:"info",innerHTML:html})));
const api=CH.bench({id:"p4",q:"How does a cell move molecules the hard way?",scenes:SC,tabs:[
 {label:"4A",sub:"Pumps",title:"Pumps use energy",scene:"where",words:["act","atp","pump","na","k"],onShow:a=>{if(D.data.p4where)a.scene("nak")},build:(h,a)=>{
  a.fold(h,"Read first",`<p>Sometimes a cell needs to move molecules the <b>hard way</b>: from where there are <b>FEWER</b> to where there are <b>MORE</b>. That is like pushing a ball <b>uphill</b>. It takes <b>energy</b>.</p><p>The cell's energy molecule is <b>ATP</b>. A <b>pump</b> is a protein that uses ATP to move molecules. This is called <b>active transport</b>.</p><p>The <b>sodium-potassium pump</b> pushes sodium (Na⁺) <b>out</b> of the cell and pulls potassium (K⁺) <b>in</b>. This keeps lots of Na⁺ outside and lots of K⁺ inside.</p>`,true);
  const b=document.createElement("div");h.appendChild(b);
  info(b,"<b>Do this first:</b> Look at the picture. It shows the cells in your small intestine again. Press <b>🔍 Zoom in</b> under the picture <b>two times</b> to see where the pumps are.");
  L.choice(b,"p4.pred","Prediction: what will happen if the pumps are turned <b>OFF</b>?",["Na⁺ and K⁺ will even out on both sides","Nothing will change"],0,{pred:true,fixed:true,onPick:()=>a.cue()});
  info(b,"<b>Do this:</b><br>1. Press <b>▶ Play</b>.<br>2. Press <b>Pumps: ON</b> to turn the pumps OFF.<br>3. Slide the <b>Speed</b> to 3×.<br>4. Watch the numbers for 30 seconds.");
  L.choice(b,"p4.off","1. With the pumps <b>OFF</b>, what happened to Na⁺ and K⁺?",["They evened out on both sides","They stayed the same"],0,{hint:"Look at the inside and outside numbers. Are they getting closer?",onRight:chk});
  info(b,"<b>Do this:</b> Press <b>↺ Reset</b>. Now the pumps are ON again. Watch for 30 seconds.");
  L.choice(b,"p4.on","2. With the pumps <b>ON</b>, where did most of the Na⁺ stay?",["Outside the cell, in the blood","Inside the cell, in the cytoplasm"],0,{hint:"The pump pushes Na⁺ out. Check the table.",onRight:()=>{if(a.cur==="nak")a.shotAuto("pump","Sodium-potassium pump");chk()}});
  L.choice(b,"p4.atp","3. What does the pump use for energy?",["ATP","Water","Oxygen"],0,{hint:"Look at the word bank: what is the cell's energy molecule?",onRight:chk});
  a.shotBtn(b,"pump","Sodium-potassium pump")}},
 {label:"4B",sub:"Endocytosis",title:"Endocytosis: bringing big things IN",scene:"endo",words:["endo","ves"],build:(h,a)=>{
  a.fold(h,"Read first",`<p>Some things are too <b>BIG</b> to fit through a channel or a pump, like a whole protein or a piece of food.</p><p>The cell membrane can <b>fold around</b> them and bring them in. This is called <b>endocytosis</b>. (<b>Endo</b> means <b>into</b>.)</p><p>Remember the amoeba wrapping around its food? That was endocytosis!</p>`,true);
  const b=document.createElement("div");h.appendChild(b);
  L.choice(b,"p4.b.pred","Prediction: a big protein is too large for a channel. How do you think the cell will bring it in?",["The membrane will fold around it","It will squeeze through a channel"],0,{pred:true,fixed:true,onPick:()=>a.cue()});
  info(b,"<b>Do this:</b> Press <b>▶ Play</b> and watch the whole movie. Read the steps under the picture. Use <b>Step ▶</b> to go one step at a time.");
  L.choice(b,"p4.b.fold","4. How did the big particle get into the cell?",["The membrane folded in around it and pinched off","It squeezed through a protein channel","It slipped between the phospholipids"],0,{hint:"Use Step ▶ and watch what the membrane does.",onRight:()=>{vesShot("endo","endo","Endocytosis: the membrane folds in around a big particle");chk()}});
  L.choice(b,"p4.b.ves","5. The bubble of membrane around the particle is called a...",["Vesicle","Nucleus","Pump"],0,{hint:"Look for the label on the bubble at the end of the movie.",onRight:chk});
  L.choice(b,"p4.b.amoeba","6. Which amoeba job used endocytosis?",["Wrapping around food to eat it","Moving away from salt","Splitting into two cells"],0,{hint:"Endo means into. Which job brought something into the amoeba?",onRight:chk})}},
 {label:"4C",sub:"Exocytosis",title:"Exocytosis: sending big things OUT",scene:"exo",words:["exo","ves"],build:(h,a)=>{
  a.fold(h,"Read first",`<p><b>Exocytosis</b> is the opposite of endocytosis. (<b>Exo</b> means <b>out</b>.)</p><p>A vesicle carries material to the cell membrane. The vesicle <b>joins</b> the membrane, and the material spills <b>out</b> of the cell.</p><p>Remember the amoeba pushing its leftover waste out? That was exocytosis!</p>`,true);
  const b=document.createElement("div");h.appendChild(b);
  L.choice(b,"p4.c.pred","Prediction: exocytosis is the opposite of endocytosis. Which way will the material go?",["Out of the cell","Into the cell"],0,{pred:true,fixed:true,onPick:()=>a.cue()});
  info(b,"<b>Do this:</b> Press <b>▶ Play</b> and watch the whole movie. Read the steps under the picture. Use <b>Step ▶</b> to go one step at a time.");
  L.choice(b,"p4.c.out","7. What did the vesicle do in exocytosis?",["It joined the membrane and let its material out","It popped inside the cell","It carried its material to the nucleus"],0,{hint:"Watch the vesicle when it reaches the cell membrane.",onRight:()=>{vesShot("exo","exo","Exocytosis: a vesicle joins the membrane and lets material out");chk()}});
  L.choice(b,"p4.c.amoeba","8. Which amoeba job used exocytosis?",["Pushing leftover waste out","Wrapping around food","Moving toward food"],0,{hint:"Exo means out. Which job sent something out of the amoeba?",onRight:chk});
  L.cloze(b,"p4.c.cmp","<p>9. Endocytosis brings big things {{*into|out of}} the cell. Exocytosis sends big things {{*out of|into}} the cell. Both {{*use|do not use}} energy (ATP).</p>",{q:"Compare endocytosis and exocytosis.",hint:"Endo = into. Exo = out. Look at the energy sign on the picture.",onRight:chk})}},
 {label:"4D",sub:"Wrap-up",title:"Active transport",scene:null,words:["act"],build:(h,a)=>{
  const b=document.createElement("div");h.appendChild(b);
  info(b,"Pumps, endocytosis and exocytosis all use <b>energy</b>. They are all <b>active transport</b>.");
  L.cloze(b,"p4.sum","<p>10. Active transport moves molecules from {{*fewer|more}} to {{*more|fewer}}. It {{*uses|does not use}} energy (ATP).</p>",{q:"Complete the active transport sentences.",hint:"Active transport is like pushing a ball uphill.",onRight:chk});
  L.choice(b,"p4.why","11. Why does the cell need active transport?",["To keep conditions inside the cell steady (homeostasis)","To make the cell bigger"],0,{hint:"What is the big idea of this whole activity?",onRight:chk});
  const e=document.createElement("div");e.className="box";e.hidden=true;b.appendChild(e);
  CH.nav(b,"p4",{hint:"Answer every question in 4A to 4D to unlock Part 5: Summary."});
  reveal=()=>{e.hidden=false;e.innerHTML=`<h3 class="sh" style="margin-top:0">✓ Part 4 complete</h3><p>Great work! Press <b>Next</b> to go to Part 5: Summary.</p>`;CH.sync&&CH.sync()};
  if(done())reveal()}}
]});
api.show(0);
})();
