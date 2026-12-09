/* Biology Part 1: Introduction.
   A. Recap of "A Day in the Life of a Cell": four looping amoeba clips (the four jobs) and the summary questions from that activity.
   B. Zoom into YOUR body: digestive system -> small intestine lining -> a few cells -> the cell membrane
      (adapted from the Honors intro, /iv/hon/ch-exp/intro.js, with big Zoom buttons and one simple question at each stop).
   Needs /iv/bio/life-exp/cell.js (the amoeba) and /iv/hon/ch-exp/gfx.js (membrane picture and molecules). */
(function(){
const L=LAB,D=L.D,G=window.G,C=G.C,W=900,H=550;
const main=CH.init({id:"p1",q:"What jobs does a cell do, and where are cells in YOUR body?",words:["amoeba","homeo","mem","cell","smint"]});
const REQ=["p1.sort","p1.big","p1.water","p1.memall","p1.mjob","p1.z0","p1.z1","p1.z2","p1.z3"];
const done=()=>REQ.every(i=>D.mc[i]&&D.mc[i].d)&&!!D.data.p1zoom;
const chk=()=>{if(done()&&CH.unlock)CH.unlock()};
const R=(a,b)=>a+Math.random()*(b-a),ease=u=>u<0?0:u>1?1:u*u*(3-2*u);
const box=(h)=>{const b=document.createElement("div");b.className="box";b.innerHTML=h;main.appendChild(b);return b};

/* ================= A. Recap: the amoeba's four jobs ================= */
const A=box(`<h2>A. Remember the amoeba?</h2><div class="say">${L.spkB()}<p>In <b>A Day in the Life of a Cell</b>, you watched an <b>amoeba</b>. An amoeba is a living thing made of just <b>one cell</b>.</p><p>It did four big jobs to stay alive. Watch it do them again. (If you were absent, this is what your class saw.)</p></div><div class="jobs" id="jobs"></div><div id="qa"></div>`);
const JOBS=[
 {k:"eat",t:"1. Eating for energy",c:"It wraps around food. The food is digested inside a food vacuole, and the cell gets energy."},
 {k:"react",t:"2. Responding",c:"It reacts to its environment. It moves away from salt and toward food."},
 {k:"waste",t:"3. Getting rid of waste",c:"It squirts out extra water (blue drops) and pushes leftover waste (brown specks) out."},
 {k:"divide",t:"4. Making more cells",c:"When it gets big enough, it splits into two cells."}];
A.querySelector("#jobs").innerHTML=JOBS.map(j=>`<div class="jobc" data-say data-k="${j.k}"><h3>${L.spkB()}${j.t}</h3><canvas width="640" height="560" aria-label="Animation: ${j.t.replace(/^\d\. /,"")}"></canvas><p>${j.c}</p><div class="jnow"></div></div>`).join("");
/* each clip is a small scripted amoeba that repeats its job */
const CX=320,CY=282;
const SCRIPT={
 eat:{make:c=>new Pond({food:0,energy:25,R:78,x:CX,y:CY,drain:.6}),
  tick:(c,p)=>{const cl=p.cells[0];if(!cl)return;if(!p.food.length&&!cl.cup&&!cl.vac.some(v=>v.kind==="food")){c.wait=(c.wait||0)+c.dt;if(c.wait>1.5){c.wait=0;let fx,fy;for(let k=0;k<20;k++){const a=R(0,6.28);fx=CX+Math.cos(a)*115;fy=CY+Math.sin(a)*100;if(Math.hypot(fx-cl.x,fy-cl.y)>cl.R+45)break}p.addFood(fx,fy,true)}}}},
 react:{make:c=>new Pond({food:0,energy:85,R:74,x:CX,y:CY,drain:.15}),
  tick:(c,p)=>{const cl=p.cells[0];if(!cl)return;c.sT=(c.sT==null?1.5:c.sT)-c.dt;if(c.sT<=0){c.sT=7;let sx=cl.x+Math.cos(cl.head)*(cl.R+55),sy=cl.y+Math.sin(cl.head)*(cl.R+55);const d=Math.hypot(sx-CX,sy-CY);if(d>150){sx=CX+(sx-CX)/d*150;sy=CY+(sy-CY)/d*150}p.addSalt(sx,sy)}}},
 waste:{make:c=>new Pond({food:0,energy:70,R:78,x:CX,y:CY,co2:true,cvPer:3.2,drain:.2}),
  tick:(c,p)=>{const cl=p.cells[0];if(!cl)return;c.wT=(c.wT==null?.5:c.wT)-c.dt;if(c.wT<=0&&!cl.vac.some(v=>v.kind==="waste")){c.wT=5;cl.vac.push({kind:"waste",lx:cl.R*.05,ly:-cl.R*.1,age:1.6})}}},
 divide:{make:c=>new Pond({food:0,energy:80,R:70,maxR:86,x:CX,y:CY,drain:.1,on:e=>{if(e==="divide")c.ev=c.t}}),
  tick:(c,p)=>{if(!c.grown&&c.t>2){c.grown=1;p.grow()}if(c.ev!=null&&c.t-c.ev>4.5)c.reset()}}};
const CL=[...A.querySelectorAll(".jobc")].map(el=>{const c={k:el.dataset.k,el,cv:el.querySelector("canvas"),now:el.querySelector(".jnow"),vis:true,st:0};
 c.x=c.cv.getContext("2d");c.reset=()=>{c.t=0;c.ev=null;c.grown=0;c.p=SCRIPT[c.k].make(c)};c.reset();return c});
if("IntersectionObserver" in window){const io=new IntersectionObserver(es=>es.forEach(e=>{const c=CL.find(c=>c.cv===e.target);if(c)c.vis=e.isIntersecting}));CL.forEach(c=>io.observe(c.cv))}
function clips(dt){CL.forEach(c=>{if(!c.vis||document.hidden)return;c.dt=dt;c.t+=dt;SCRIPT[c.k].tick(c,c.p);
 /* keep each amoeba near the middle of its small view */
 c.p.cells.forEach(cl=>{if(!cl.div&&Math.hypot(cl.x-CX,cl.y-CY)>60)cl.wa=Math.atan2(CY-cl.y,CX-cl.x)});if(c.t>70&&c.k!=="divide")c.reset();
 /* zoom in 30% on the middle of the microscope view so the amoeba is easier to see */
 c.x.setTransform(1.3,0,0,1.3,-CX*.3,-CY*.3);c.p.frame(c.x,c.t);c.x.setTransform(1,0,0,1,0,0);
 c.st-=dt;if(c.st<=0){c.st=.4;c.now.textContent="Now: "+c.p.status()}})}
/* the summary questions from A Day in the Life of a Cell */
const qa=A.querySelector("#qa");
qa.insertAdjacentHTML("beforeend",`<div class="info">${L.spkB()}<b>Use the four videos above</b> to answer these questions about the amoeba.</div>`);
L.addSpk(qa.lastElementChild);
L.dnd(qa,"p1.sort","1. Match each job to what you saw. Drag each card into a box, or tap a card and then tap a box.",["Eating for energy","Responding","Getting rid of waste","Making more cells"],['<div class="stp">It wraps around food</div>','<div class="stp">It moves away from salt</div>','<div class="stp">It squirts out extra water</div>','<div class="stp">It splits into two</div>'],{names:["It wraps around food","It moves away from salt","It squirts out extra water","It splits into two"]});
L.choice(qa,"p1.big","2. What do all of these jobs do for the cell?",["They help the cell stay alive and steady","They make the cell grow without stopping","They turn the cell into a different cell"],0,{hint:"Why does a cell eat, react and clean up?",onRight:chk});
L.choice(qa,"p1.water","3. Which job helps the cell keep the right amount of water inside?",["Squirting extra water out","Eating a piece of food","Dividing into two cells"],0,{hint:"Look at video 3, Getting rid of waste.",onRight:chk});
L.choice(qa,"p1.memall","4. Which part of the cell helps with ALL of these jobs by controlling what goes in and out?",["The cell membrane","The nucleus","The food vacuole"],0,{hint:"Food goes in. Waste goes out. Salt is felt at the edge.",onRight:chk});
L.dnd(qa,"p1.mjob","5. Match each job to how the cell membrane helps. Drag each card into a box, or tap a card and then tap a box.",["Eating for energy","Responding","Getting rid of waste","Making more cells"],['<div class="stp">It wraps around food and lets it in</div>','<div class="stp">It is the edge that touches the salt</div>','<div class="stp">It lets waste and extra water out</div>','<div class="stp">It pinches in the middle to make two</div>'],{names:["It wraps around food and lets it in","It is the edge that touches the salt","It lets waste and extra water out","It pinches in the middle to make two"]});
A.insertAdjacentHTML("beforeend",`<div class="bridge say">${L.spkB()}<b>Coming up next: Cellular Homeostasis.</b> You saw that a cell is always working to keep its inside steady. Keeping the inside steady is called <b>homeostasis</b>. Next, you will learn how the <b>cell membrane</b> controls what goes in and out.</div>`);

/* ================= B. Zoom into your body ================= */
const B=box(`<h2>B. Zoom into YOUR body</h2><div class="say">${L.spkB()}<p>The amoeba is one cell living all on its own. <b>Your body</b> is made of trillions of cells working together.</p><p>Your cells have a cell membrane too! Let's zoom in from your whole body, all the way down to one cell membrane.</p></div>
<div class="zsteps" id="zsteps"></div><div id="zstage"><canvas id="zcv" aria-label="Zoom picture"></canvas></div>
<div class="zctl"><button type="button" class="pbtn zbtn" id="zgo"></button><button type="button" class="pbtn ghost sm" id="zback" hidden>↺ Start the zoom over</button></div><div id="zsay" class="say"></div><div id="zq"></div>`);
const $=id=>document.getElementById(id),cv=$("zcv"),ctx=cv.getContext("2d");
const STOPS=[
 {n:"1. Your body",size:"You!",btn:"🔍 Zoom in to the small intestine",
  say:"<b>Your digestive system.</b> Food goes into your <b>mouth</b>, down to your <b>stomach</b>, and then into your <b>small intestine</b>. The moving dots are food. The small intestine is circled in yellow. That is where we will zoom.",
  q:["p1.z0","6. Where do the food molecules from your lunch get into your body?",["The small intestine","The mouth","The esophagus"],"Look for the yellow circle. That is where we are zooming."]},
 {n:"2. Small intestine",size:"About 20 feet long, folded up inside you",btn:"🔍 Zoom in to the cells",
  say:"<b>The lining of your small intestine.</b> The yellow space at the top is the <b>inside of the intestine</b>, where the food is. Each pink box is one <b>cell</b>. The red tube at the bottom is a <b>blood vessel</b>. Watch the sugar (glucose) and water molecules move.",
  q:["p1.z1","7. Where do the glucose (sugar) molecules go?",["Into the cells, then into the blood","Back up to the stomach","Out of the body"],"Follow one sugar molecule from the top of the picture to the bottom."]},
 {n:"3. Cells",size:"Too small to see without a microscope",btn:"🔍 Zoom in to the cell membrane",
  say:"<b>A few of your cells, up close.</b> Each cell is wrapped in a <b>cell membrane</b>, just like the amoeba! The glowing yellow line is the membrane that touches the food.",
  q:["p1.z2","8. What is the glowing yellow edge at the top of each cell?",["The cell membrane","The blood vessel","The nucleus"],"It is the same part that wrapped around the amoeba's food."]},
 {n:"4. Cell membrane",size:"About 10,000 times thinner than paper",btn:"",
  say:"<b>The cell membrane, as close as we can see it.</b> It is made of two layers of molecules, with proteins set into it. Food molecules (top) must cross the membrane to get into the cell (bottom). In Part 2 you will learn the names of these parts.",
  q:["p1.z3","9. The amoeba's membrane and your cells' membranes do the same job. What is it?",["They control what goes in and out of the cell","They make food for the cell","They pump blood around the body"],"Think about how the amoeba took in food and pushed out waste."]}];
let stage=0,tr=null,T=0;const cam={s:1,cx:W/2,cy:H/2};
function fit(){const r=Math.min(devicePixelRatio||1,2),w=$("zstage").parentElement.clientWidth-6,maxH=innerHeight*.62,h=Math.min(w*H/W,maxH),w2=h*W/H;cv.style.width=w2+"px";cv.width=Math.round(w2*r);cv.height=Math.round(h*r)}
addEventListener("resize",fit);fit();
const mix=(a,b,u)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),P=h(a),Q=h(b);return"#"+P.map((v,i)=>Math.round(v+(Q[i]-v)*u).toString(16).padStart(2,"0")).join("")};
/* ---- stop 1: the body and digestive system (from the Honors intro, fewer labels) ---- */
const OR={},FOOD={path:[]};
(function(){
 const cr=(pts,n)=>{n=n||8;const out=[],P=[pts[0]].concat(pts,[pts[pts.length-1]]);for(let i=1;i<P.length-2;i++){const a=P[i-1],b=P[i],c=P[i+1],d=P[i+2];for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;out.push([.5*((2*b[0])+(-a[0]+c[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*t2+(-a[0]+3*b[0]-3*c[0]+d[0])*t3),.5*((2*b[1])+(-a[1]+c[1])*t+(2*a[1]-5*b[1]+4*c[1]-d[1])*t2+(-a[1]+3*b[1]-3*c[1]+d[1])*t3)])}}out.push(pts[pts.length-1]);return out};
 const P2=pts=>{const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));return p};
 const mouth=[[450,94],[450,108],[450,124]],eso=cr([[450,124],[450,150],[451,178],[456,206],[466,224]]),stom=cr([[466,224],[508,232],[524,256],[502,280],[470,282]]);
 let si=[[470,282],[468,298],[458,318],[440,338],[422,352]];
 const row=(y,x0,x1)=>{const o=[];for(let i=0;i<=10;i++)o.push([x0+(x1-x0)*i/10,y]);return o},turn=(xe,y,dir)=>{const o=[];for(let i=1;i<8;i++){const a=-Math.PI/2+Math.PI*i/8;o.push([xe+dir*10*Math.cos(a),y+10+10*Math.sin(a)])}return o};
 si=si.concat(row(352,422,500),turn(500,352,1),row(372,500,400),turn(400,372,-1),row(392,400,500),turn(500,392,1),row(412,500,400),turn(400,412,-1),row(432,400,470),cr([[470,432],[448,444],[420,452],[392,450],[378,444]]));
 const lg=cr([[372,448],[372,380],[372,340],[376,326],[392,321],[450,329],[508,321],[524,326],[528,340],[528,420],[522,452],[500,470],[474,462],[456,478],[452,500]]),rec=[[452,500],[452,518]];
 OR.esoph={pts:eso,w:11,col:"#e69a9a",edge:"#b05a5a"};OR.stomach={pts:stom,w:46,col:"#f0a592",edge:"#b86a58"};OR.small={pts:si,w:13,col:"#f3b0bb",edge:"#c96a80"};
 OR.large={pts:lg,w:30,col:"#d9a066",edge:"#a8703a"};OR.rect={pts:rec,w:20,col:"#c98a50",edge:"#8f5c2a"};
 OR.liver=new Path2D("M354,238 C380,214 440,208 474,222 C476,252 462,276 430,286 C396,294 360,278 354,238 Z");
 ["esoph","stomach","small","large","rect"].forEach(k=>OR[k].p=P2(OR[k].pts));
 const reg=[["mouth",mouth,38],["esoph",eso,70],["stomach",stom,26],["small",si,46],["large",lg,34],["rect",rec,30]];
 let tot=0;reg.forEach(([n,pts,v])=>{for(let i=0;i<pts.length;i++){FOOD.path.push({x:pts[i][0],y:pts[i][1],v,r:n,d:tot});if(i<pts.length-1)tot+=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1])}});FOOD.len=tot})();
const FCOL=["#6dbb4a","#f08a2a","#e2b66a","#d9473a","#9a6cc4"];let fp=[];
function foodAt(d){const P=FOOD.path;let lo=0,hi=P.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(P[m].d<=d)lo=m;else hi=m}const a=P[lo],b=P[hi],u=b.d>a.d?Math.min(1,Math.max(0,(d-a.d)/(b.d-a.d))):0;return{x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,v:a.v,r:a.r}}
function foodInit(){fp=[];for(let i=0;i<16;i++)fp.push({d:-i*FOOD.len/16*.9+R(0,20),c:FCOL[i%FCOL.length],ph:R(0,6),j:R(-3,3)})}
function foodStep(dt){fp.forEach(p=>{if(p.d<0){p.d+=dt*60;return}const f=foodAt(p.d);p.d+=f.v*dt;if(p.d>=FOOD.len){p.d=-R(10,120);p.c=FCOL[Math.floor(R(0,FCOL.length))]}})}
function foodDraw(x,t){fp.forEach(p=>{if(p.d<0)return;const f=foodAt(p.d),u=p.d/FOOD.len,ox=Math.sin(t*3+p.ph)*p.j*.7,oy=Math.cos(t*2.4+p.ph)*p.j*.7;
 let col=p.c,r=7;if(f.r==="stomach"){col=mix(p.c,"#e8cf9a",.6);r=6}else if(f.r==="small"){col="#e9d3a2";r=4.6}else if(f.r==="large"){col=mix("#e9d3a2","#8a5a2a",Math.min(1,(u-.7)*4));r=4.4}else if(f.r==="rect"){col="#7a4a22";r=4.6}else if(f.r==="mouth")r=8;
 x.beginPath();x.arc(f.x+ox,f.y+oy,r,0,7);x.fillStyle=col;x.fill();x.lineWidth=1.6;x.strokeStyle="rgba(40,30,20,.55)";x.stroke()})}
function drawBody(x,t){const bg=x.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#eaf1fb");bg.addColorStop(1,"#dbe6f6");x.fillStyle=bg;x.fillRect(0,0,W,H);
 const skin=C.skin,sk=C.skind;
 x.beginPath();x.moveTo(426,110);x.lineTo(426,150);x.bezierCurveTo(380,154,312,162,300,204);x.bezierCurveTo(296,262,322,330,330,400);x.bezierCurveTo(334,450,320,500,314,H+4);x.lineTo(586,H+4);x.bezierCurveTo(580,500,566,450,570,400);x.bezierCurveTo(578,330,604,262,600,204);x.bezierCurveTo(588,162,520,154,474,150);x.lineTo(474,110);x.closePath();
 x.fillStyle=skin;x.fill();x.lineWidth=5;x.strokeStyle=sk;x.stroke();
 x.beginPath();x.ellipse(450,64,47,58,0,0,7);x.fillStyle=skin;x.fill();x.stroke();
 x.fillStyle=sk;[[432,46],[468,46]].forEach(e=>{x.beginPath();x.ellipse(e[0],e[1],3.6,2.6,0,0,7);x.fill()});x.lineWidth=2.5;x.strokeStyle=sk;x.beginPath();x.moveTo(450,50);x.quadraticCurveTo(445,66,452,68);x.stroke();
 x.beginPath();x.ellipse(450,94,21,11,0,0,7);x.fillStyle="#7a2f2f";x.fill();x.lineWidth=3;x.strokeStyle="#5a1f1f";x.stroke();x.fillStyle="#fff";x.beginPath();x.roundRect(436,84,28,5,2);x.fill();x.beginPath();x.ellipse(450,98,13,5.5,0,0,7);x.fillStyle="#e0707a";x.fill();
 x.beginPath();x.moveTo(438,100);x.lineTo(462,100);x.lineTo(462,176);x.bezierCurveTo(500,176,548,186,552,226);x.bezierCurveTo(558,320,560,420,548,500);x.quadraticCurveTo(540,528,450,528);x.quadraticCurveTo(360,528,352,500);x.bezierCurveTo(340,420,342,320,348,226);x.bezierCurveTo(352,186,400,176,438,176);x.closePath();
 x.fillStyle="#f6e6d6";x.fill();x.lineWidth=3;x.strokeStyle="#c9a081";x.stroke();
 const tube=o=>{x.lineCap="round";x.lineJoin="round";x.strokeStyle=o.edge;x.lineWidth=o.w+5;x.stroke(o.p);x.strokeStyle=o.col;x.lineWidth=o.w;x.stroke(o.p)};
 x.fillStyle="#9a4a3a";x.strokeStyle="#6a2a20";x.lineWidth=4;x.fill(OR.liver);x.stroke(OR.liver);
 tube(OR.esoph);tube(OR.stomach);tube(OR.small);tube(OR.large);tube(OR.rect);
 foodDraw(x,t);
 /* yellow circle around the small intestine */
 if(stage===0&&!tr){const r=(t*30)%30;x.strokeStyle="#ffd21f";x.lineWidth=6;x.beginPath();x.arc(450,392,62,0,7);x.stroke();x.strokeStyle="rgba(255,210,31,"+(1-r/30)+")";x.lineWidth=4;x.beginPath();x.arc(450,392,66+r,0,7);x.stroke()}
 const lab=(txt,tx,ty,px,py,al)=>{x.strokeStyle="#1c2140";x.lineWidth=2.5;x.beginPath();x.moveTo(tx+(al==="right"?8:-8),ty);x.lineTo(px,py);x.stroke();x.beginPath();x.arc(px,py,5,0,7);x.fillStyle="#1c2140";x.fill();
  x.font="800 22px 'Open Sans',sans-serif";const w=x.measureText(txt).width;x.fillStyle="rgba(255,255,255,.9)";x.beginPath();x.roundRect(al==="right"?tx-w-8:tx-8,ty-17,w+16,34,17);x.fill();x.fillStyle="#1c2140";x.textAlign=al;x.textBaseline="middle";x.fillText(txt,tx,ty+1)};
 lab("Mouth",380,94,430,94,"right");lab("Stomach",614,238,520,248,"left");lab("Small intestine",614,392,514,392,"left");
 x.font="800 17px 'Open Sans',sans-serif";x.textAlign="left";x.fillStyle="rgba(255,255,255,.92)";const cap="Food: mouth → stomach → small intestine";const cw=x.measureText(cap).width+20;x.beginPath();x.roundRect(14,14,cw,32,16);x.fill();x.fillStyle="#1c2140";x.textBaseline="middle";x.fillText(cap,24,31)}
/* ---- stops 2 and 3: intestine lining, cells and blood ---- */
const NC=6,CW=140,CX0=30,cellCx=i=>CX0+CW*i+CW/2,TOP=172,BOT=352;
function cellPath(i){const x0=CX0+CW*i,p=new Path2D();p.moveTo(x0+3,TOP+3);for(let j=0;j<7;j++){const mx=x0+14+j*(CW-28)/6;p.lineTo(mx-5,TOP+2);p.lineTo(mx-5,TOP-16);p.quadraticCurveTo(mx,TOP-24,mx+5,TOP-16);p.lineTo(mx+5,TOP+2)}
 p.lineTo(x0+CW-3,TOP+3);p.lineTo(x0+CW-3,BOT-14);p.quadraticCurveTo(x0+CW-3,BOT,x0+CW-17,BOT);p.lineTo(x0+20,BOT);p.quadraticCurveTo(x0+3,BOT,x0+3,BOT-14);p.closePath();return p}
const CP=[...Array(NC)].map((_,i)=>cellPath(i));
function drawTissue(x,t,glow){const g=x.createLinearGradient(0,0,0,TOP);g.addColorStop(0,"#fff3d8");g.addColorStop(1,"#fbe0b0");x.fillStyle=g;x.fillRect(-200,-200,W+400,TOP+200);
 x.fillStyle="#efdcc0";x.fillRect(-200,TOP,W+400,H-TOP+200);x.fillStyle="#d96672";x.fillRect(-200,376,W+400,98);x.fillStyle="#f6a3ad";x.fillRect(-200,382,W+400,86);
 for(let i=0;i<9;i++){const bx=((i*118+t*34)%1100)-100,by=410+((i*37)%40);x.save();x.translate(bx,by);x.fillStyle="#c23a4c";x.strokeStyle="#8f1f30";x.lineWidth=1.5;x.beginPath();x.ellipse(0,0,20,12,0,0,7);x.fill();x.stroke();x.fillStyle="#d9606f";x.beginPath();x.ellipse(0,0,8,5,0,0,7);x.fill();x.restore()}
 for(let i=0;i<NC;i++){const cx=cellCx(i);const gc=x.createLinearGradient(0,TOP,0,BOT);gc.addColorStop(0,"#fbdde3");gc.addColorStop(1,"#f4c6d1");x.fillStyle=gc;x.fill(CP[i]);x.lineWidth=4;x.strokeStyle="#bf5a78";x.stroke(CP[i]);
  x.fillStyle="#bba3e6";x.strokeStyle="#6d4fb0";x.lineWidth=3;x.beginPath();x.ellipse(cx,266,30,37,0,0,7);x.fill();x.stroke();x.fillStyle="#7a5bb5";x.beginPath();x.arc(cx-6,262,9,0,7);x.fill()}
 if(glow){x.save();x.globalAlpha=.55+.4*Math.sin(t*5);x.strokeStyle="#ffd21f";x.lineWidth=8;x.lineJoin="round";x.beginPath();CP.forEach((p,i)=>{const x0=CX0+CW*i;x.moveTo(x0+3,TOP+3);for(let j=0;j<7;j++){const mx=x0+14+j*(CW-28)/6;x.lineTo(mx-5,TOP+2);x.lineTo(mx-5,TOP-16);x.quadraticCurveTo(mx,TOP-24,mx+5,TOP-16);x.lineTo(mx+5,TOP+2)}x.lineTo(x0+CW-3,TOP+3)});x.stroke();x.restore()}
 const pill=(txt,px,py)=>{x.font="800 19px 'Open Sans',sans-serif";const w=x.measureText(txt).width+18;x.fillStyle="rgba(255,255,255,.9)";x.beginPath();x.roundRect(px,py-15,w,30,15);x.fill();x.fillStyle="#1c2140";x.textAlign="left";x.textBaseline="middle";x.fillText(txt,px+9,py+1)};
 pill("INSIDE the small intestine (the food is here)",30,26);pill("Cell",cellCx(1)-24,330);pill("Cell",cellCx(4)-24,330);pill("BLOOD vessel",30,440);
 if(glow)pill("Cell membrane",cellCx(3)-70,TOP-44)}
/* glucose and water molecules: inside of the intestine -> cell -> blood */
const MOL={glu:{n:9,v:48,sc:.32},h2o:{n:12,v:75,sc:.26}},SI=k=>k==="glu"?1.8:2.1,spr={};
const sp=k=>spr[k]||(spr[k]=(()=>{const c=document.createElement("canvas");c.width=c.height=128;G.mol(c.getContext("2d"),k,64,64,SI(k));return c})());
let ps=[];
function route(k){const ci=Math.floor(R(0,NC)),cx=cellCx(ci)+R(-34,34);return{wp:[[cx,190],[cx+R(-18,18),262],[cx,358],[cx,420],[cx+380,430,"end"]],s:[cx+R(-30,30),R(30,140)]}}
function mkP(k){const r=route(k);return{k,wp:r.wp,wi:0,x:r.s[0],y:r.s[1],ph:R(0,6),delay:R(0,6)}}
function molInit(){ps=[];Object.keys(MOL).forEach(k=>{for(let i=0;i<MOL[k].n;i++)ps.push(mkP(k))})}
function molStep(dt){ps.forEach(p=>{if(p.delay>0){p.delay-=dt;return}const w=p.wp[p.wi],dx=w[0]-p.x,dy=w[1]-p.y,d=Math.hypot(dx,dy),m=Math.min(d,MOL[p.k].v*dt);if(d>.01){p.x+=dx/d*m;p.y+=dy/d*m}
 if(d<5){if(w[2]==="end"){Object.assign(p,mkP(p.k));p.delay=R(.5,3)}else p.wi++}})}
function molDraw(x,t){ps.forEach(p=>{if(p.delay>0)return;const s=MOL[p.k].sc*2.1/SI(p.k),ox=Math.sin(t*3+p.ph)*2.5,oy=Math.cos(t*2.3+p.ph)*2.5;x.save();x.translate(p.x+ox,p.y+oy);x.rotate(Math.sin(t*1.4+p.ph)*.5);x.drawImage(sp(p.k),-64*s,-64*s,128*s,128*s);x.restore()})}
/* ---- stop 4: the membrane ---- */
const MI=[["glu",.5,.2,.1],["h2o",.2,.28,.2],["glu",.78,.26,.7],["h2o",.62,.3,.4],["h2o",.34,.16,.9],["glu",.3,.8,.5],["h2o",.6,.84,.3]];
function drawMem(x){G.memScene(x,T,{});MI.forEach(([k,fx,fy,ph])=>G.mol(x,k,fx*W+Math.sin(T*.9+ph*9)*14,fy*H+Math.cos(T*.7+ph*7)*10,1.25,Math.sin(T+ph*5)*.3));
 x.font="800 19px 'Open Sans',sans-serif";[["Food side (inside the intestine)",14,24],["Inside your cell",14,H-34]].forEach(([t,px,py])=>{const w=x.measureText(t).width+18;x.fillStyle="rgba(255,255,255,.9)";x.beginPath();x.roundRect(px,py-15,w,30,15);x.fill();x.fillStyle="#1c2140";x.textAlign="left";x.textBaseline="middle";x.fillText(t,px+9,py+1)})}
/* ---- camera and transitions (same idea as the Honors intro) ---- */
function view(x,fn,c){x.save();x.translate(W/2,H/2);x.scale(c.s,c.s);x.translate(-c.cx,-c.cy);fn();x.restore()}
function whiteout(x,a){if(a>0){x.fillStyle="rgba(255,255,255,"+Math.min(1,a)+")";x.fillRect(0,0,W,H)}}
function drawStage(x){if(stage===0)view(x,()=>drawBody(x,T),cam);else if(stage===1||stage===2)view(x,()=>{drawTissue(x,T,stage===2);molDraw(x,T)},cam);else drawMem(x)}
function go(to,doneFn){const now=performance.now(),a={...cam};
 if(to===1)tr={t0:now,dur:2300,done:doneFn,draw:u=>{if(u<.55){const e=ease(u/.55);view(ctx,()=>drawBody(ctx,T),{s:1+e*6,cx:W/2+(450-W/2)*e,cy:H/2+(392-H/2)*e});whiteout(ctx,(e-.55)*2.4)}
  else{const e=ease((u-.55)/.45);stage=1;cam.s=1;cam.cx=W/2;cam.cy=H/2;view(ctx,()=>{drawTissue(ctx,T,false);molDraw(ctx,T)},{s:.4+.6*e,cx:W/2,cy:H/2});whiteout(ctx,1-e*1.4)}}};
 if(to===2)tr={t0:now,dur:1500,done:()=>{cam.s=2;cam.cx=520;cam.cy=282;doneFn()},draw:u=>{const e=ease(u);stage=2;cam.s=a.s+(2-a.s)*e;cam.cx=a.cx+(520-a.cx)*e;cam.cy=a.cy+(282-a.cy)*e;view(ctx,()=>{drawTissue(ctx,T,true);molDraw(ctx,T)},cam)}};
 if(to===3){const tx=cellCx(3),ty=TOP;tr={t0:now,dur:2400,done:doneFn,draw:u=>{if(u<.6){const e=ease(u/.6);view(ctx,()=>{drawTissue(ctx,T,true);molDraw(ctx,T)},{s:a.s+(16-a.s)*e,cx:a.cx+(tx-a.cx)*e,cy:a.cy+(ty-a.cy)*e});whiteout(ctx,(e-.5)*2)}
  else{const e=ease((u-.6)/.4);stage=3;ctx.save();ctx.translate(W/2,H/2);ctx.scale(.55+.45*e,.55+.45*e);ctx.translate(-W/2,-H/2);drawMem(ctx);ctx.restore();whiteout(ctx,1-e*1.3)}}}}}
/* ---- the controls, the "where am I" strip and the questions ---- */
const reached=()=>D.data.p1stop||0;
const qDone=i=>{const id=STOPS[i].q[0];return!!(D.mc[id]&&D.mc[id].d)};
function strip(){$("zsteps").innerHTML=STOPS.map((s,i)=>`<div class="zs ${i===stage?"on":i<stage?"dn":""}"><b>${s.n}</b>${s.size}</div>`).join("")}
function controls(){const s=STOPS[stage],b=$("zgo");$("zback").hidden=stage===0;
 if(!s.btn){b.hidden=true}else{b.hidden=false;const ok=qDone(stage)||CH.teach();b.disabled=!!tr||!ok;b.textContent=ok?s.btn+" ➜":"Answer question "+(stage+6)+" to zoom in"}}
const madeQ={};
function askQ(i){if(madeQ[i])return;madeQ[i]=1;const[id,q,opts,hint]=STOPS[i].q;L.choice($("zq"),id,q,opts,0,{hint,onRight:()=>{controls();chk()}})}
function show(i){stage=i;if(i===0){cam.s=1;cam.cx=W/2;cam.cy=H/2;foodInit()}if(i===1){cam.s=1;cam.cx=W/2;cam.cy=H/2;molInit()}if(i===2){cam.s=2;cam.cx=520;cam.cy=282;if(!ps.length)molInit()}
 $("zsay").innerHTML=L.spkB()+STOPS[i].say;for(let j=0;j<=i;j++)askQ(j);
 if(i>reached()){D.data.p1stop=i;L.save()}
 if(i===3&&!D.data.p1zoom){D.data.p1zoom=1;L.save();LAB.flash("You reached the cell membrane!")}
 strip();controls();chk()}
$("zgo").onclick=()=>{if(tr||stage>=3)return;if(!qDone(stage)&&!CH.teach())return;const n=stage+1;$("zgo").disabled=true;
 if(n===1)molInit();go(n,()=>{tr=null;show(n)})};
$("zback").onclick=()=>{if(tr)return;show(0)};
/* one animation loop for the four amoeba clips and the zoom */
let last=null;
function loop(now){const dt=last==null?0:Math.min(.05,(now-last)/1000);last=now;T+=dt;clips(dt);
 if(stage===0)foodStep(dt);if(stage===1||stage===2)molStep(dt);
 const r=cv.width/W;ctx.setTransform(r,0,0,r,0,0);
 if(tr){const u=Math.min(1,(now-tr.t0)/tr.dur);tr.draw(u);if(u>=1){const f=tr.done;tr=null;f&&f()}}else drawStage(ctx);
 requestAnimationFrame(loop)}
show(Math.min(3,reached()));requestAnimationFrame(loop);
/* next part */
const fin=document.createElement("div");main.appendChild(fin);
CH.nav(fin,"p1",{hint:"Answer all 9 questions and zoom all the way to the cell membrane to unlock Part 2."});
chk();setInterval(()=>{controls();chk()},700);
})();
