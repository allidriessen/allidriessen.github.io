/* Scenes for the combined transport simulator. Copied from Part 2 (passive) and Part 3 (active) of u3/ch. */
(function(){const L=window.LAB,D=L.D,G=window.G,W=Sim.W,Wd=Sim.W,Ht=Sim.H;
const LUM="#fff1d6",CEL="#f9d9e0";
const base=()=>({regions:[{name:"Lumen (outside the cell)",col:LUM},{name:"Inside the cell",col:CEL}],mem:[{y:290,prot:[]}],rule:{}});
const osm=(h,s)=>()=>{const c=base();c.rule={h2o:"slow"};c.mols=[{k:"h2o",n:h},{k:"sol",n:s}];
 /* the membrane moves up when the cell swells and down when it shrinks */
 c.update=(sim,dt)=>{const cn=sim.counts(),n=(cn.h2o?cn.h2o[1]:0)+(cn.sol?cn.sol[1]:0);if(sim.v0==null)sim.v0=n;const tg=Math.max(180,Math.min(405,290-(n/sim.v0-1)*240)),m=sim.mems[0];sim.moveMem(0,m.y+(tg-m.y)*Math.min(1,dt*1.2))};return c};
const SC={
 diff:{title:"Scene: O₂ and CO₂ at a cell membrane",kinds:["o2","co2"],note:"Tap a molecule's row in the table to follow just that molecule.",
  cfg:()=>{const c=base();c.rule={o2:"free",co2:"free"};c.mols=[{k:"o2",n:[26,4]},{k:"co2",n:[4,26]}];return c},
  btns:[{label:"+10 O₂ in the lumen",fn:s=>{for(let i=0;i<10;i++)s.add("o2",0)}},{label:"+10 CO₂ in the cell",fn:s=>{for(let i=0;i<10;i++)s.add("co2",1)}}]},
 fac:{title:"Scene: glucose and Na⁺ at a cell membrane",kinds:["glu","na"],note:"Add proteins with the buttons. Tap a row in the table to follow one molecule.",
  cfg:()=>{const c=base();c.mols=[{k:"glu",n:[24,2]},{k:"na",n:[24,2]}];return c},
  btns:[{label:"+ Carrier protein (glucose)",fn:s=>{const m=s.mems[0],n=m.prot.filter(p=>p.t==="carrier").length;if(n<2)s.addProt(0,{t:"carrier",x:n?470:170,f:["glu"]})}},
   {label:"+ Channel protein (Na⁺)",fn:s=>{const m=s.mems[0],n=m.prot.filter(p=>p.t==="channel").length;if(n<2)s.addProt(0,{t:"channel",x:n?570:320,f:["na"]})}},
   {label:"Remove proteins",fn:s=>{s.mems[0].prot=[]}}]},
 osm:{title:"Scene: water and large dissolved particles",kinds:["h2o","sol"],note:"The big purple particles are dissolved solute that cannot cross. Pick a setup with the buttons. Watch the membrane: it moves up when the cell swells and down when it shrinks.",
  cfg:osm([30,30],[8,8]),
  btns:[{label:"Equal solute",fn:(s,a)=>{s.load(osm([30,30],[8,8])());s.v0=null}},{label:"More solute in the cell",fn:s=>{s.load(osm([36,24],[0,16])());s.v0=null}},{label:"More solute in the lumen",fn:s=>{s.load(osm([24,36],[16,0])());s.v0=null}}],
  extra:s=>{const cn=s.counts(),n=(cn.h2o?cn.h2o[1]:0)+(cn.sol?cn.sol[1]:0);if(s.v0==null)s.v0=n;const pc=Math.round((n/s.v0-1)*100);return`<div class="vol"><svg width="52" height="52" viewBox="-26 -26 52 52"><circle r="${(22*Math.sqrt(n/s.v0)).toFixed(1)}" fill="#f4c6d1" stroke="#bf5a78" stroke-width="3"/><circle r="6" fill="#bba3e6"/></svg><span>Cell contents: ${n} particles (${pc>0?"+":""}${pc}% from the start)<br><span class="note">More contents: the cell swells and the membrane moves <b>up</b>. Fewer: it shrinks and the membrane moves <b>down</b>.</span></span></div>`}}
};
window.TR_PASSIVE=SC})();
(function(){const L=window.LAB,D=L.D,G=window.G,W=Sim.W,Wd=Sim.W,Ht=Sim.H;
const LUM="#fff1d6",CEL="#f9d9e0",BLD="#f6b8c0";
/* ---------- endocytosis / exocytosis drawing (no particles, just a timeline u from 0 to 1) ---------- */
const VY=250,VCX=320,VR=66;
function ves(x,mode,u0){const u=mode==="exo"?1-u0:u0,Y=VY,cx=VCX,r=VR,TH=Sim.TH;
 x.fillStyle=mode==="exo"?BLD:LUM;x.fillRect(0,0,Wd,Y);x.fillStyle=CEL;x.fillRect(0,Y,Wd,Ht-Y);
 x.font="800 15px 'Open Sans',sans-serif";x.fillStyle="rgba(36,26,56,.7)";x.textAlign="left";x.textBaseline="middle";x.fillText(mode==="exo"?"Outside the cell (blood side)":"Lumen (outside the cell)",12,18);x.fillText("Inside the cell",12,Ht-16);
 const pts=[],opt={gap:12,len:15,hl:5.5,lw:1.8,wob:1.2,t:u0*8};let vs=null,cargo=[cx,Y-TH-16];
 const seg=(a,b,fn)=>{for(let X=a;X<=b+.1;X+=6)pts.push([X,fn?fn(X):Y])};
 if(u<.2){seg(14,Wd-14);cargo=[cx,70+(u/.2)*(Y-TH-20-70)]}
 else if(u<.45){const d=(u-.2)/.25*r*.95;seg(14,Wd-14,X=>Y+d*Math.exp(-Math.pow((X-cx)/(r*.85),2)));cargo=[cx,Y-TH-16+d*.9]}
 else if(u<.7){const k=(u-.45)/.25,nw=r*.95+(7-r*.95)*k,sq=Math.sqrt(Math.max(0,r*r-nw*nw)),yc=Y+sq,phi=Math.asin(Math.min(1,sq/r));seg(14,cx-nw);for(let t=Math.PI+phi;t>=-phi;t-=.08)pts.push([cx+r*Math.cos(t),yc+r*Math.sin(t)]);seg(cx+nw,Wd-14);cargo=[cx,yc+4]}
 else{const vy=u<.8?Y+r+6*((u-.7)/.1):Y+r+6+(u-.8)/.2*130;seg(14,Wd-14);vs=[cx,vy];cargo=[cx,vy+2]}
 G.bilayer(x,pts,{...opt,skip:[]});
 if(vs){const c=[];for(let t=0;t>=-6.283;t-=.07)c.push([vs[0]+r*Math.cos(t),vs[1]+r*Math.sin(t)]);G.bilayer(x,c,{...opt,closed:true})}
 G.mol(x,V.cargo,cargo[0],cargo[1],1.15);
 /* icon key */
 {const it=[["prot","Protein"],["lip","Lipid (fat)"],["carb","Carbohydrate"]];x.fillStyle="rgba(255,255,255,.92)";x.strokeStyle="#cfd7ee";x.lineWidth=2;x.beginPath();x.roundRect(Wd-392,6,382,40,12);x.fill();x.stroke();x.font="800 11.5px 'Open Sans',sans-serif";x.textBaseline="middle";x.textAlign="left";it.forEach((a,i)=>{const px=Wd-382+i*122;G.mol(x,a[0],px+18,26,.5);x.fillStyle=V.cargo===a[0]?"#14803f":"#241a38";x.fillText(a[1],px+40,27)})}
 x.fillStyle="#fff";x.strokeStyle="#c0762b";x.lineWidth=3;x.beginPath();x.roundRect(Wd-190,Ht-48,178,34,17);x.fill();x.stroke();x.fillStyle="#7a4a12";x.font="800 14px 'Open Sans',sans-serif";x.textAlign="center";x.fillText("Uses energy (ATP → ADP)",Wd-101,Ht-30)}
const CAP={endo:[[.2,"A large particle, like a protein, is too big for a channel or a carrier."],[.45,"The membrane folds inward around the particle."],[.7,"The edges of the fold come together."],[.8,"The membrane pinches off and forms a vesicle (a bubble of membrane) around the particle."],[1.2,"The vesicle carries the particle into the cell."]],
 exo:[[.2,"A vesicle full of material moves toward the membrane."],[.45,"The vesicle touches the membrane and begins to fuse with it."],[.7,"The vesicle membrane merges into the cell membrane and opens to the outside."],[.8,"The contents spill out of the cell."],[1.2,"The vesicle membrane is now part of the cell membrane."]]};
const caption=(mode,u)=>{const c=CAP[mode].find(a=>u<a[0])||CAP[mode][4];return c[1]};
const V={mode:"endo",u:0,auto:true,last:0,cargo:"prot"};
const MITO={label:s=>"Mitochondria: "+(s.mitoOn?"ON":"OFF"),fn:s=>{s.mitoOn=!s.mitoOn},on:s=>s.mitoOn};
const PUMPBTN={label:s=>"Pump: "+(s.pumpOn?"ON":"OFF"),fn:s=>{s.pumpOn=!s.pumpOn},off:s=>!s.pumpOn};
/* step-by-step view of the pump (the live scene, driven one stage at a time) */
const ST=[0,.3,.48,.8,.985],STT=["<b>Start:</b> the pump is open to the <b>inside</b> of the cell. 3 Na⁺ ions and 1 ATP are nearby.","<b>Step 1:</b> ATP and 3 Na⁺ <b>bind</b> to the pump.","<b>Step 2:</b> 2 K⁺ <b>bind</b> from outside. The ATP <b>splits</b> into ADP + a phosphate (P), and the pump <b>changes shape</b>.","<b>Step 3:</b> The 2 K⁺ <b>move inside</b> and the 3 Na⁺ <b>move outside</b>.","<b>Step 4:</b> The molecules are <b>released</b>: Na⁺ outside, K⁺ inside, and the phosphate comes off. The ADP and P can be remade into ATP by a mitochondrion. The pump is ready to start again."];
const PSTEP={top:true,zoom:{x:320,y:290,z:2.2},note:"Use Back and Next to go through the pump one step at a time. Drag the picture to look around.",
 cfg:()=>({regions:[{name:"Inside the cell",col:CEL},{name:"Outside the cell (blood)",col:BLD}],mem:[{y:290,prot:[{t:"pump",x:320,inside:-1}]}],rule:{},pumpOn:true,mito:[{x:110,y:110},{x:530,y:120,r:-.2}],mols:[{k:"na",n:[3,5]},{k:"k",n:[4,3]},{k:"atp",n:[1,0]}]}),
 on:(s,a)=>{a.si=0;s.pumpOn=true;s.stepMode=true;const m=s.mems[0],pr=m.prot[0],put=(k,r,xy)=>{const q=s.ps.filter(p=>p.k===k&&s.region(p.y)===r);xy.forEach((c,i)=>{if(q[i]){q[i].x=c[0];q[i].y=c[1]}})};
  put("na",0,[[pr.x-70,m.y-115],[pr.x-30,m.y-135],[pr.x+10,m.y-118]]);put("atp",0,[[pr.x+62,m.y-102]]);put("k",1,[[pr.x-62,m.y+98],[pr.x+56,m.y+108]]);s.step(.001);pr.target=ST[0]},
 btns:[{label:"◀ Back",fn:(s,a)=>{a.si=Math.max(0,a.si-1);s.mems[0].prot[0].target=ST[a.si]},dis:(s,a)=>a.si<=0},{label:"Next ▶",fn:(s,a)=>{a.si=Math.min(ST.length-1,a.si+1);s.mems[0].prot[0].target=ST[a.si]},dis:(s,a)=>a.si>=ST.length-1},{label:"↺ Start over",fn:(s,a)=>{s.load(PSTEP.cfg());PSTEP.on(s,a)}}],
 extra:(s,a)=>`<div class="stepdots">${ST.map((c,i)=>`<i class="${i===a.si?"on":i<a.si?"dn":""}"></i>`).join("")}</div><div class="info" style="margin:6px 0">${STT[a.si||0]}</div>`};
const SC={
 pump:{title:"Scene: one Na⁺/K⁺ pump (slowed down)",kinds:["na","k","atp","adp","pi"],cross:false,speed:.6,
  note:"Press Run one cycle. Watch the pump and read the caption.",
  zoom:{x:320,y:290,z:2.2},step:PSTEP,
  cfg:()=>({regions:[{name:"Inside the cell",col:CEL},{name:"Outside the cell (blood)",col:BLD}],mem:[{y:290,prot:[{t:"pump",x:320,inside:-1}]}],rule:{},pumpOn:false,mito:[{x:110,y:110},{x:530,y:120,r:-.2}],mols:[{k:"na",n:[3,10]},{k:"k",n:[10,3]},{k:"atp",n:[3,0]}]}),
  btns:[{label:"▶ Run one cycle",fn:(s,a)=>{if(s.mems[0].prot[0].cy==null){s.pumpOn=true;a.cyc=1}}},MITO],
  extra:s=>{const c=s.mems[0].prot[0].cy;const t=c==null?"The pump is waiting. Press <b>Run one cycle</b>.":c<.3?"<b>Step 1:</b> ATP and 3 Na⁺ from inside the cell bind to the pump.":c<.5?"<b>Step 2:</b> 2 K⁺ bind from outside. The ATP splits into ADP + a phosphate, and the pump changes shape.":c<.9?"<b>Step 3:</b> The 2 K⁺ move inside and the 3 Na⁺ move outside.":"<b>Step 4:</b> The molecules are released: Na⁺ outside, K⁺ inside, and the phosphate comes off. The pump is ready to start again.";return`<div class="info" style="margin:6px 0">${t}</div>`}},
 nak:{title:"Scene: a cell with Na⁺/K⁺ pumps",kinds:["na","k","atp","adp","pi"],note:"Tap a row to follow one molecule. Turn the pump off and on with the button.",
  zoom:{x:307,y:235,z:2.7},
  cfg:()=>({regions:[{name:"Inside the cell",col:CEL},{name:"Outside the cell (blood)",col:BLD}],mito:[{x:90,y:175},{x:330,y:205},{x:560,y:170}],mem:[{y:290,prot:[{t:"channel",x:40,f:["na"],cap:90},{t:"channel",x:105,f:["k"],cap:90},{t:"pump",x:190,inside:-1},{t:"channel",x:275,f:["na"],cap:90},{t:"channel",x:340,f:["k"],cap:90},{t:"pump",x:425,inside:-1},{t:"channel",x:510,f:["na"],cap:90},{t:"channel",x:575,f:["k"],cap:90}]}],rule:{},mols:[{k:"na",n:[4,22]},{k:"k",n:[22,5]},{k:"atp",n:[16,0]}]}),
  btns:[PUMPBTN,MITO],
  reset:(s,a)=>{s.load(SC.nak.cfg())}},
 sglt:{title:"Scene: absorbing glucose from the lumen",kinds:["glu","na","k","atp"],cols:["Lumen","In the cell","Blood"],note:"Top membrane faces the lumen. Bottom membrane faces the blood.",
  zoom:{x:470,y:405,z:2.4,label:"pump"},
  cfg:()=>({mito:[{x:70,y:300},{x:330,y:285},{x:575,y:290}],mitoR:1,regions:[{name:"Lumen of the intestine",col:LUM},{name:"Inside the cell",col:CEL},{name:"Blood",col:BLD}],mem:[{y:150,prot:[{t:"sglt",x:170,f:["glu"],cap:140},{t:"sglt",x:430,f:["glu"],cap:140}]},{y:410,prot:[{t:"carrier",x:130,f:["glu"],cap:110},{t:"carrier",x:280,f:["glu"],cap:110},{t:"pump",x:470,inside:-1}]}],rule:{},refill:[{k:"na",r:0,min:20}],mols:[{k:"na",n:[22,4,22]},{k:"glu",n:[18,0,2]},{k:"k",n:[0,10,10]},{k:"atp",n:[0,14,0]}]}),
  btns:[PUMPBTN,MITO],
  extra:s=>{const Lc=s.count("na",0),C=s.count("na",1),ok=s.sgltOk(null,0);return`<div class="info" style="margin:6px 0"><b>Na⁺ gradient check:</b> Na⁺ in the lumen (${Lc}) ÷ Na⁺ in the cell (${C}; it started at 4) = <b>${C?(Lc/C).toFixed(1):"–"}</b>. The lumen always has more Na⁺ than the cell, but the carriers only run when it has about <b>2 times as much or more</b>. As Na⁺ enters the cell and the pump is not removing it, this number drops.<br>${ok?"✔ The gradient is strong, so the carriers <b>can run</b>.":"✖ The gradient is too weak, so the carriers have <b>stalled</b>."}</div>`},
  reset:(s,a)=>{s.load(SC.sglt.cfg())}},
 ves:{title:"Scene: moving large particles",note:"Use the buttons to switch processes, step through, or change the cargo. The key in the top right names each icon.",
  start:(s,a)=>{V.u=0;V.auto=true;s.custom=(x,T)=>{const dt=Math.max(0,T-V.last);V.last=T;if(V.auto&&!s.paused){V.u+=dt*.07;if(V.u>1.15)V.u=0}ves(x,V.mode,Math.min(V.u,1));V.cap=caption(V.mode,Math.min(V.u,1));const e=document.getElementById("vcap");if(e&&e.textContent!==V.cap)e.textContent=V.cap}},
  btns:[{label:"Endocytosis",fn:()=>{V.mode="endo";V.u=0;V.auto=true},on:()=>V.mode==="endo"},{label:"Exocytosis",fn:()=>{V.mode="exo";V.u=0;V.auto=true},on:()=>V.mode==="exo"},{label:"◀ Step",fn:()=>{V.auto=false;const st=[.05,.3,.58,.75,.95],n=[...st].reverse().find(v=>v<V.u-.02);V.u=n==null?st[st.length-1]:n}},{label:"Step ▶",fn:()=>{V.auto=false;const st=[.05,.3,.58,.75,.95],n=st.find(v=>v>V.u+.02);V.u=n==null?st[0]:n}},{label:"▶ Auto",fn:()=>{V.auto=true},on:()=>V.auto},
   {label:"Cargo: protein",fn:()=>{V.cargo="prot"},on:()=>V.cargo==="prot"},{label:"Cargo: lipid",fn:()=>{V.cargo="lip"},on:()=>V.cargo==="lip"},{label:"Cargo: carbohydrate",fn:()=>{V.cargo="carb"},on:()=>V.cargo==="carb"}],
  extra:()=>`<div class="info" id="vcap" style="margin:6px 0">${V.cap||""}</div>`,cross:false,reset:(s,a)=>{V.u=0;V.auto=true}}
};
window.TR_ACTIVE=SC})();
