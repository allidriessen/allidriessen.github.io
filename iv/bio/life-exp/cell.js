/* A Day in the Life of a Cell: amoeba under a microscope (canvas, 640 x 560, drawn through the lab bench's sim.custom).
   The amoeba wanders with pseudopods, wraps around food, digests it in food vacuoles (energy goes up), reacts to salt,
   food and poking, squirts extra water out with its contractile vacuole, pushes waste out, and can grow and divide.
   new Pond({food, energy, R, maxR, labels, co2, cvPer, on:eventName=>{}})  events: eat, digest, water, waste, salt, toward, poke, divide */
(function(){
const W=640,H=560,CX=320,CY=282,FR=262,TAU=Math.PI*2;
const R_=(a,b)=>a+Math.random()*(b-a);
const ad=(a,b)=>{let d=a-b;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;return d};
const ease=u=>u<0?0:u>1?1:u*u*(3-2*u);
const mix=(a,b,u)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const A=p(a),B=p(b);return"rgb("+A.map((v,i)=>Math.round(v+(B[i]-v)*u)).join(",")+")"};
const blob=(x,P)=>{x.beginPath();const n=P.length;for(let i=0;i<=n;i++){const a=P[i%n],b=P[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(i===0)x.moveTo(m[0],m[1]);else x.quadraticCurveTo(a[0],a[1],m[0],m[1])}x.closePath()};
class Pond{
 constructor(o){this.o=o=o||{};this.t=0;this.lastT=null;this.cells=[];this.food=[];this.salt=[];this.ps=[];this.on=o.on||(()=>{});this.labels=!!o.labels;this.cnt={eat:0,digest:0,water:0,waste:0,divide:0,salt:0,poke:0};
  this.debris=[...Array(30)].map(()=>{const a=R_(0,TAU),r=Math.sqrt(Math.random())*FR;return{x:CX+Math.cos(a)*r,y:CY+Math.sin(a)*r,s:R_(1,2.8),c:Math.random()<.5?"rgba(110,140,100,.22)":"rgba(150,125,95,.2)"}});
  this.addCell(o.x==null?CX-30:o.x,o.y==null?CY:o.y,o.R||76,o.energy==null?60:o.energy);
  for(let i=0;i<(o.food||0);i++)this.addFood()}
 addCell(x,y,R,en){const c={x,y,R,en,head:R_(0,TAU),pods:[],podT:0,round:0,roundT:0,nuc:{x:0,y:0},cvA:R_(0,TAU),cv:{r:2,pop:0},vac:[],
  gran:[...Array(48)].map(()=>({a:R_(0,TAU),f:Math.sqrt(Math.random())*.8,da:R_(-.12,.12),s:R_(1.1,2.3)})),s1:R_(0,6),s2:R_(0,6),msg:"",msgT:0,mode:"wander",wa:R_(0,TAU),co2T:R_(1,3),div:null,cup:null};
  c.pods.push({a:c.wa,e:.4,t:1});this.cells.push(c);return c}
 addFood(x,y,drop){if(x==null){for(let k=0;k<40;k++){const a=R_(0,TAU),r=R_(.25,.88)*FR;x=CX+Math.cos(a)*r;y=CY+Math.sin(a)*r;if(this.cells.every(c=>Math.hypot(c.x-x,c.y-y)>c.R*2.3))break}}
  const f={x,y,r:R_(8.5,10.5),rot:R_(0,6),vx:R_(-3,3),vy:R_(-3,3),kind:Math.random()<.6?"alga":"bact",drop:!!drop};this.food.push(f);return f}
 addSalt(x,y){this.salt.push({x,y,age:0,hit:[],gr:[...Array(10)].map(()=>[R_(-10,10),R_(-10,10),R_(2.2,4),R_(0,1.5)])})}
 saltR(s){return s.age<2?25+s.age*35:s.age<11?95:Math.max(0,95*(1-(s.age-11)/5))}
 rad(c,th){const t=this.t,R=c.R;let r=R*(1+.07*Math.sin(3*th+t*.7+c.s1)+.045*Math.sin(5*th-t*1.1+c.s2));const k=1-c.round;
  for(const p of c.pods){const d=ad(th,p.a);r+=R*.6*p.e*k*Math.exp(-(d*d)/(.16))}
  return r*(1-.12*c.round)}
 pts(c,n){n=n||72;const o=[];for(let i=0;i<n;i++){const a=i/n*TAU,r=this.rad(c,a);o.push([c.x+Math.cos(a)*r,c.y+Math.sin(a)*r])}return o}
 say(c,m,d){c.msg=m;c.msgT=d||2.5}
 nearFood(c){let best=null,bd=1e9;this.food.forEach(f=>{const d=Math.hypot(f.x-c.x,f.y-c.y)-(f.drop?120:0);if(d<bd&&d<330){bd=d;best=f}});return best}
 /* ---------- time ---------- */
 frame(x,T){if(this.lastT==null)this.lastT=T;let dt=T-this.lastT;this.lastT=T;if(!(dt>0))dt=0;dt=Math.min(dt,.25);
  while(dt>0){const h=Math.min(.04,dt);this.step(h);dt-=h}this.draw(x)}
 step(h){this.t+=h;
  this.food.forEach(f=>{if(f.held)return;f.vx+=R_(-1,1)*h*4;f.vy+=R_(-1,1)*h*4;const v=Math.hypot(f.vx,f.vy);if(v>4){f.vx*=4/v;f.vy*=4/v}f.x+=f.vx*h;f.y+=f.vy*h;f.rot+=h*.3;const d=Math.hypot(f.x-CX,f.y-CY);if(d>FR-14){f.vx-=(f.x-CX)/d*3;f.vy-=(f.y-CY)/d*3}});
  this.salt.forEach(s=>s.age+=h);this.salt=this.salt.filter(s=>s.age<16);
  this.cells.slice().forEach(c=>this.stepCell(c,h));
  this.ps.forEach(p=>{p.age+=h;if(p.drag){p.vx*=Math.max(0,1-p.drag*h);p.vy*=Math.max(0,1-p.drag*h)}if(p.cell){p.lx+=p.vx*h;p.ly+=p.vy*h}else{p.x+=p.vx*h;p.y+=p.vy*h}});this.ps=this.ps.filter(p=>p.age<p.life)}
 stepCell(c,h){if(c.div){this.stepDiv(c,h);return}
  c.msgT-=h;let want=null,mode="wander";
  const fv=c.vac.filter(v=>v.kind==="food").length;
  const salt=this.salt.find(s=>Math.hypot(s.x-c.x,s.y-c.y)<this.saltR(s)+c.R*1.3);
  if(c.round>.45)mode="poked";
  else if(salt){want=Math.atan2(c.y-salt.y,c.x-salt.x);mode="salt";if(!salt.hit.includes(c)){salt.hit.push(c);this.cnt.salt++;this.on("salt")}
   const sa=want+Math.PI;c.pods.forEach(p=>{if(Math.abs(ad(p.a,sa))<1.4)p.t=0});c.cup=null}
  else if(c.cup){mode="eating";want=c.cup.a}
  else{const f=(c.en<97&&fv<2)?this.nearFood(c):null;
   if(f){want=Math.atan2(f.y-c.y,f.x-c.x);mode="food";if(f.drop&&!f.seen){f.seen=1;this.on("toward")}}
   else{c.wa+=R_(-1,1)*h*1.1;want=c.wa}}
  const dc=Math.hypot(c.x-CX,c.y-CY);if(dc>FR-c.R*1.55&&mode!=="eating"){const inA=Math.atan2(CY-c.y,CX-c.x);if(mode!=="salt"||dc>FR-c.R*1.15){want=inA;c.wa=inA+R_(-.5,.5)}}
  c.mode=mode;
  /* pseudopods */
  c.podT-=h;
  if(want!=null&&c.round<.3&&!c.cup&&c.podT<=0){c.pods.forEach(p=>p.t=0);c.pods.push({a:want+R_(-.3,.3),e:0,t:R_(.75,1)});c.podT=mode==="salt"?.7:mode==="food"?1.1:R_(1.7,2.7)}
  c.pods.forEach(p=>{p.e+=(p.t-p.e)*Math.min(1,h*(p.t>p.e?1.1:1.5))});c.pods=c.pods.filter(p=>p.t>0||p.e>.02);if(c.pods.length>4)c.pods.splice(0,c.pods.length-4);
  /* movement: the cell flows toward its stretched-out pseudopods */
  let vx=0,vy=0;const k=1-c.round;c.pods.forEach(p=>{const g=p.t>0?p.e:p.e*.25;vx+=Math.cos(p.a)*g;vy+=Math.sin(p.a)*g});
  const spd=(mode==="salt"?32:mode==="eating"?3:20)*k*(c.en>6?1:.45);c.x+=vx*spd*h;c.y+=vy*spd*h;
  const mv=Math.hypot(vx,vy)*k*(mode==="eating"?.1:1);if(mv>.05)c.head=Math.atan2(vy,vx);
  c.en=Math.max(0,c.en-h*(.3+mv*.75)*(this.o.drain==null?1:this.o.drain));
  c.nuc.x+=(-vx*c.R*.12-c.nuc.x)*h*1.5;c.nuc.y+=(-vy*c.R*.12-c.nuc.y)*h*1.5;
  c.gran.forEach(g=>{g.a+=g.da*h+ad(c.head,g.a)*h*.04*mv});
  if(c.roundT>0){c.roundT-=h;c.round+=(1-c.round)*Math.min(1,h*5)}else c.round+=(0-c.round)*Math.min(1,h*.8);
  /* eating: reach out around the food (a cup), then close around it */
  if(c.cup){const cu=c.cup;cu.t+=h;const f=cu.f;
   if(!this.food.includes(f)){c.cup=null}
   else{f.x+=(cu.x-f.x)*h*2;f.y+=(cu.y-f.y)*h*2;
    if(cu.t>1.6){const i=this.food.indexOf(f);this.food.splice(i,1);f.held=0;c.vac.push({kind:"food",f,lx:f.x-c.x,ly:f.y-c.y,age:0,dig:0});c.cup=null;c.pods.forEach(p=>p.t=0);c.pods.push({a:cu.a,e:.7,t:.5});
     this.cnt.eat++;this.on("eat");this.say(c,"Eating: the food is now inside a food vacuole",3.5);if(this.o.maxR&&c.R<this.o.maxR)c.R=Math.min(this.o.maxR,c.R+3)}}}
  else if(c.round<.3&&fv<2&&(c.en<97||this.food.some(f=>f.drop))){
   for(const f of this.food){const a=Math.atan2(f.y-c.y,f.x-c.x),d=Math.hypot(f.x-c.x,f.y-c.y);
    if(d<this.rad(c,a)+f.r+10){c.cup={f,a,t:0,x:f.x,y:f.y};f.held=1;c.pods.forEach(p=>p.t=0);c.pods.push({a:a-.62,e:.3,t:1},{a:a+.62,e:.3,t:1});c.podT=2;this.say(c,"Eating: the cell wraps around the food",2.2);break}}}
  /* vacuoles: digest food, then push the leftovers out */
  for(let i=c.vac.length-1;i>=0;i--){const v=c.vac[i];v.age+=h;
   if(v.kind==="food"){const tl=c.R*.36,d=Math.hypot(v.lx,v.ly)||1;if(d>tl){const m=Math.min(d-tl,h*c.R*.5);v.lx-=v.lx/d*m;v.ly-=v.ly/d*m}
    if(v.age>1.4){const b=v.dig;v.dig=Math.min(1,v.dig+h/7);c.en=Math.min(100,c.en+(v.dig-b)*34);
     v.sp=(v.sp||0)-h;if(v.sp<=0){v.sp=.5;const a=R_(0,TAU);this.ps.push({k:"spark",cell:c,lx:v.lx,ly:v.ly,vx:Math.cos(a)*16,vy:Math.sin(a)*16-6,age:0,life:1.2})}
     if(v.dig>=1){v.kind="waste";v.age=0;this.cnt.digest++;this.on("digest");this.say(c,"The food is digested. Energy goes up!",3)}}}
   else if(v.kind==="waste"&&v.age>2.5){const ba=c.head+Math.PI+.4,re=this.rad(c,ba)-3,tx=Math.cos(ba)*re,ty=Math.sin(ba)*re,dx=tx-v.lx,dy=ty-v.ly,d=Math.hypot(dx,dy);
    if(d<4){c.vac.splice(i,1);this.ps.push({k:"waste",x:c.x+tx,y:c.y+ty,vx:Math.cos(ba)*14,vy:Math.sin(ba)*14,drag:.35,age:0,life:22});this.cnt.waste++;this.on("waste");this.say(c,"Pushing waste out through the membrane",3)}
    else{const m=Math.min(d,h*c.R*.32);v.lx+=dx/d*m;v.ly+=dy/d*m}}}
  /* contractile vacuole: slowly fills with extra water, then squirts it out */
  const cv=c.cv;if(cv.pop>0){cv.pop-=h;cv.r=Math.max(2,cv.r-h*36)}
  else{cv.r+=h*(12/(this.o.cvPer||8));if(cv.r>=14){cv.pop=.5;const re=this.rad(c,c.cvA),px=c.x+Math.cos(c.cvA)*re,py=c.y+Math.sin(c.cvA)*re;
   for(let j=0;j<8;j++){const a=c.cvA+R_(-.6,.6),s=R_(26,46);this.ps.push({k:"drop",x:px,y:py,vx:Math.cos(a)*s,vy:Math.sin(a)*s,drag:1.3,age:0,life:2})}
   this.cnt.water++;this.on("water");if(c.msgT<=0)this.say(c,"Squirting extra water out of the cell",2)}}
  c.cvA+=ad(c.head+Math.PI-.5,c.cvA)*h*.05;
  /* carbon dioxide: a gas waste that drifts out */
  if(this.o.co2){c.co2T-=h;if(c.co2T<=0){c.co2T=R_(1.6,3.2);const a=R_(0,TAU);this.ps.push({k:"co2",x:c.x+Math.cos(a)*c.R*.3,y:c.y+Math.sin(a)*c.R*.3,vx:Math.cos(a)*16,vy:Math.sin(a)*16,age:0,life:7})}}}
 /* ---------- division ---------- */
 grow(){const c=this.cells.find(c=>!c.div);if(!c)return;c.R=Math.max(c.R,this.o.maxR||90);c.en=Math.max(c.en,90);c.vac=c.vac.filter(v=>v.kind!=="waste");c.cup=null;c.div={t:0,a:R_(-.6,.6)};this.say(c,"Dividing into two cells",5)}
 stepDiv(c,h){const d=c.div;d.t+=h;c.round+=(1-c.round)*Math.min(1,h*3);c.pods.forEach(p=>{p.t=0;p.e*=Math.max(0,1-h*2)});
  if(d.t>=4.6){const ax=Math.cos(d.a),ay=Math.sin(d.a),off=c.R*.85,R2=c.R*.8;this.cells.splice(this.cells.indexOf(c),1);
   [-1,1].forEach(s=>{const n=this.addCell(c.x+ax*off*s,c.y+ay*off*s,R2,c.en/2);n.round=.8;n.wa=Math.atan2(ay*s,ax*s);n.pods=[]});
   this.cnt.divide++;this.on("divide");this.cells.forEach(n=>this.say(n,"Now there are two cells!",4))}}
 /* ---------- input ---------- */
 tap(px,py,tool){if(Math.hypot(px-CX,py-CY)>FR-6)return"";
  if(tool==="food"){this.addFood(px,py,true);return"food"}
  if(tool==="salt"){this.addSalt(px,py);return"salt"}
  if(tool==="poke"){this.ps.push({k:"ring",x:px,y:py,vx:0,vy:0,age:0,life:.7});const c=this.cells.find(c=>!c.div&&Math.hypot(px-c.x,py-c.y)<this.rad(c,Math.atan2(py-c.y,px-c.x))+8);
   if(c){c.roundT=2.6;c.pods.forEach(p=>p.t=0);c.cup&&(c.cup.f.held=0);c.cup=null;this.cnt.poke++;this.on("poke");this.say(c,"Poked! The cell pulls in and gets round",3)}return c?"poke":"miss"}
  return""}
 /* ---------- what the cell is doing (shown under the picture) ---------- */
 status(){const c=this.cells[0];if(!c)return"";if(this.cells.length>1&&!this.cells.some(c=>c.div))return c.msgT>0?c.msg:"Two cells are exploring the pond water";if(c.div)return"Dividing into two cells";if(c.msgT>0)return c.msg;
  if(c.mode==="salt")return"Moving AWAY from the salt";if(c.mode==="poked")return"Pulled in and round";if(c.mode==="eating")return"Eating: the cell wraps around the food";if(c.mode==="food")return"Moving TOWARD food";
  if(c.vac.some(v=>v.kind==="food"&&v.age>1.4))return"Digesting food";if(c.en<15)return"Low on energy: it needs food";return"Exploring the pond water"}
 energy(){const c=this.cells[0];return c?Math.round(c.en):0}
 /* ---------- drawing ---------- */
 draw(x){x.clearRect(0,0,W,H);
  x.save();x.beginPath();x.arc(CX,CY,FR,0,TAU);x.clip();
  const g=x.createRadialGradient(CX-60,CY-70,30,CX,CY,FR);g.addColorStop(0,"#f6fbf2");g.addColorStop(1,"#dcebd6");x.fillStyle=g;x.fillRect(0,0,W,H);
  this.debris.forEach(d=>{x.fillStyle=d.c;x.beginPath();x.arc(d.x,d.y,d.s,0,TAU);x.fill()});
  this.salt.forEach(s=>this.drawSalt(x,s));
  this.food.forEach(f=>this.drawFood(x,f));
  this.ps.filter(p=>p.k==="waste").forEach(p=>this.drawP(x,p));
  this.cells.forEach(c=>c.div?this.drawDiv(x,c):this.drawCell(x,c));
  this.ps.filter(p=>p.k!=="waste").forEach(p=>this.drawP(x,p));
  x.restore();
  /* microscope eyepiece */
  x.save();x.beginPath();x.rect(0,0,W,H);x.arc(CX,CY,FR,0,TAU,true);x.fillStyle="#161827";x.fill();x.lineWidth=8;x.strokeStyle="rgba(0,0,0,.3)";x.beginPath();x.arc(CX,CY,FR-3,0,TAU);x.stroke();
  x.fillStyle="rgba(255,255,255,.75)";x.font="700 13px 'Open Sans',sans-serif";x.textAlign="right";x.textBaseline="bottom";x.fillText("Pond water · 400× magnified",W-10,H-8);x.restore();
  if(this.labels)this.drawLabels(x)}
 drawFood(x,f,sc,u){x.save();x.translate(f.x,f.y);x.rotate(f.rot);const r=f.r*(sc==null?1:sc);u=u||0;
  if(f.kind==="alga"){x.fillStyle=mix("#62b04f","#8d7a3e",u);x.strokeStyle=mix("#2f6b25","#5d4a1c",u);x.lineWidth=1.6;x.beginPath();x.ellipse(0,0,r,r*.72,0,0,TAU);x.fill();x.stroke();x.fillStyle=mix("#2f7d2a","#6b5a26",u);[[-.4,-.1],[.3,.18],[.02,-.22]].forEach(p=>{x.beginPath();x.arc(p[0]*r,p[1]*r,r*.2,0,TAU);x.fill()})}
  else{x.fillStyle=mix("#d39a4c","#8d7a3e",u);x.strokeStyle=mix("#7a4f17","#5d4a1c",u);x.lineWidth=1.6;x.beginPath();x.roundRect(-r*1.1,-r*.38,r*2.2,r*.76,r*.38);x.fill();x.stroke()}
  x.restore()}
 drawSalt(x,s){const r=this.saltR(s),a=s.age<11?1:Math.max(0,1-(s.age-11)/5);x.save();const g=x.createRadialGradient(s.x,s.y,4,s.x,s.y,Math.max(5,r));g.addColorStop(0,`rgba(255,255,255,${.85*a})`);g.addColorStop(.7,`rgba(205,214,245,${.55*a})`);g.addColorStop(1,`rgba(190,200,240,${.25*a})`);x.fillStyle=g;x.beginPath();x.arc(s.x,s.y,Math.max(5,r),0,TAU);x.fill();x.setLineDash([6,6]);x.lineWidth=2;x.strokeStyle=`rgba(90,100,160,${.55*a})`;x.stroke();x.setLineDash([]);
  if(s.age<9){x.globalAlpha=Math.max(0,1-s.age/9);s.gr.forEach(q=>{x.save();x.translate(s.x+q[0],s.y+q[1]);x.rotate(q[3]);x.fillStyle="#fff";x.strokeStyle="#8a93b3";x.lineWidth=1;x.fillRect(-q[2],-q[2],q[2]*2,q[2]*2);x.strokeRect(-q[2],-q[2],q[2]*2,q[2]*2);x.restore()});x.globalAlpha=1}
  if(s.age<5){x.font="800 13px 'Open Sans',sans-serif";x.fillStyle="rgba(60,70,110,.85)";x.textAlign="center";x.fillText("salt",s.x,s.y-18)}x.restore()}
 cvPos(c){const re=this.rad(c,c.cvA)*.62;return[c.x+Math.cos(c.cvA)*re,c.y+Math.sin(c.cvA)*re]}
 inside(x,c){/* granules, contractile vacuole, vacuoles, nucleus (already clipped to the cell) */
  x.fillStyle="rgba(85,105,150,.33)";c.gran.forEach(g=>{const r=this.rad(c,g.a)*g.f;x.beginPath();x.arc(c.x+Math.cos(g.a)*r,c.y+Math.sin(g.a)*r,g.s,0,TAU);x.fill()});
  const[px,py]=this.cvPos(c),cr=c.cv.r;
  if(c.cv.pop<=0){x.strokeStyle="rgba(80,165,225,.45)";x.lineWidth=1.6;for(let i=0;i<8;i++){const a=i/8*TAU+this.t*.2;x.beginPath();x.moveTo(px+Math.cos(a)*(cr+2),py+Math.sin(a)*(cr+2));x.lineTo(px+Math.cos(a)*(cr+9+cr*.3),py+Math.sin(a)*(cr+9+cr*.3));x.stroke()}}
  x.fillStyle="rgba(175,226,255,.9)";x.strokeStyle="#3d97d6";x.lineWidth=2;x.beginPath();x.arc(px,py,Math.max(2,cr),0,TAU);x.fill();x.stroke();
  c.vac.forEach(v=>{const vx=c.x+v.lx,vy=c.y+v.ly;
   if(v.kind==="food"){const sc=1-.7*v.dig,rr=v.f.r*1.35*(1-.3*v.dig)+4;x.fillStyle="rgba(205,232,255,.55)";x.strokeStyle="#6f93c2";x.lineWidth=2;x.beginPath();x.arc(vx,vy,rr,0,TAU);x.fill();x.stroke();
    this.drawFood(x,{...v.f,x:vx,y:vy},sc,v.dig);
    if(v.age>1.1&&v.dig<.3){const u=Math.min(1,(v.age-1.1)/1.2);x.fillStyle="#e8892b";for(let j=0;j<3;j++){const a=j*2.1+.5,d=rr+16*(1-u);x.beginPath();x.arc(vx+Math.cos(a)*d,vy+Math.sin(a)*d,3.2,0,TAU);x.fill()}}}
   else{x.fillStyle="rgba(205,232,255,.5)";x.strokeStyle="#8a7a55";x.lineWidth=1.8;x.beginPath();x.arc(vx,vy,8,0,TAU);x.fill();x.stroke();x.fillStyle="#6b5226";[[-2.5,-1.5],[2.5,0],[-.5,2.6]].forEach(p=>{x.beginPath();x.arc(vx+p[0],vy+p[1],2.1,0,TAU);x.fill()})}});
  const nx=c.x+c.nuc.x,ny=c.y+c.nuc.y;x.fillStyle="#a9b3e0";x.strokeStyle="#3f4d8f";x.lineWidth=2.5;x.beginPath();x.arc(nx,ny,c.R*.22,0,TAU);x.fill();x.stroke();x.fillStyle="#3f4d8f";x.beginPath();x.arc(nx+c.R*.04,ny-c.R*.03,c.R*.07,0,TAU);x.fill()}
 cellFill(x,c,R){const g=x.createRadialGradient(c.x-R*.3,c.y-R*.35,R*.15,c.x,c.y,R*1.6);g.addColorStop(0,"#f1f6fc");g.addColorStop(1,"#c9d7ea");return g}
 drawCell(x,c){const P=this.pts(c,72);x.save();x.shadowColor="rgba(40,60,100,.18)";x.shadowBlur=12;blob(x,P);x.fillStyle=this.cellFill(x,c,c.R);x.fill();x.restore();
  x.save();blob(x,P);x.clip();this.inside(x,c);x.restore();
  blob(x,P);x.lineWidth=4;x.strokeStyle="#4f63a0";x.stroke();
  /* thin clear outer layer */
  x.save();blob(x,P);x.clip();x.lineWidth=7;x.strokeStyle="rgba(255,255,255,.45)";blob(x,P);x.stroke();x.restore()}
 drawDiv(x,c){const d=c.div,k1=ease(d.t/1.6),k2=ease((d.t-1.6)/3),ax=Math.cos(d.a),ay=Math.sin(d.a),R=c.R;
  const lobes=[-1,1].map(s=>{const L={x:c.x+ax*s*k2*R*.85,y:c.y+ay*s*k2*R*.85,R:R*(1-.2*k2)};const P=[];for(let i=0;i<64;i++){const a=i/64*TAU,r=L.R*(1+.04*Math.sin(3*a+this.t+s)+.03*Math.sin(5*a-this.t*1.3));P.push([L.x+Math.cos(a)*r,L.y+Math.sin(a)*r])}L.P=P;return L});
  /* membrane outline first, then the inside on top: where the two halves still overlap, no line shows */
  lobes.forEach(L=>{blob(x,L.P);x.lineWidth=8;x.strokeStyle="#4f63a0";x.stroke()});
  lobes.forEach(L=>{blob(x,L.P);x.fillStyle=this.cellFill(x,L,L.R);x.fill()});
  x.save();x.beginPath();lobes.forEach(L=>{const P=L.P,n=P.length;for(let i=0;i<=n;i++){const a=P[i%n],b=P[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(i===0)x.moveTo(m[0],m[1]);else x.quadraticCurveTo(a[0],a[1],m[0],m[1])}x.closePath()});x.clip();
  x.fillStyle="rgba(85,105,150,.33)";c.gran.forEach((g,i)=>{const L=lobes[i%2],r=L.R*g.f;x.beginPath();x.arc(L.x+Math.cos(g.a)*r,L.y+Math.sin(g.a)*r,g.s,0,TAU);x.fill()});
  [-1,1].forEach((s,i)=>{const L=lobes[i],off=d.t<1.6?k1*R*.3:R*.3*(1-k2),nx=(d.t<1.6?c.x+c.nuc.x:L.x)+ax*s*off*(d.t<1.6?1:0),ny=(d.t<1.6?c.y+c.nuc.y:L.y)+ay*s*off*(d.t<1.6?1:0),nr=R*.22*(d.t<1.6?1-.25*k1:.75+.05*k2);
   x.fillStyle="#a9b3e0";x.strokeStyle="#3f4d8f";x.lineWidth=2.5;x.beginPath();x.arc(nx,ny,nr,0,TAU);x.fill();x.stroke();x.fillStyle="#3f4d8f";x.beginPath();x.arc(nx,ny,nr*.3,0,TAU);x.fill()});
  x.restore()}
 drawP(x,p){const a=Math.max(0,1-p.age/p.life),px=p.cell?p.cell.x+p.lx:p.x,py=p.cell?p.cell.y+p.ly:p.y;x.save();x.globalAlpha=a;
  if(p.k==="drop"){x.fillStyle="#3d97d6";x.beginPath();x.arc(px,py,3,0,TAU);x.fill()}
  else if(p.k==="waste"){x.globalAlpha=Math.min(1,a*2.5);x.fillStyle="#6b5226";[[-2.5,-1.5],[2.5,0],[-.5,2.6]].forEach(q=>{x.beginPath();x.arc(px+q[0],py+q[1],2.3,0,TAU);x.fill()})}
  else if(p.k==="co2"){x.strokeStyle="#6a7085";x.lineWidth=1.5;x.beginPath();x.arc(px,py,3.2,0,TAU);x.stroke()}
  else if(p.k==="spark"){x.fillStyle="#f5b700";x.strokeStyle="#b57d0b";x.lineWidth=1;x.beginPath();for(let i=0;i<8;i++){const r=i%2?2.4:7,an=i/8*TAU+p.age*3;x.lineTo(px+Math.cos(an)*r,py+Math.sin(an)*r)}x.closePath();x.fill();x.stroke()}
  else if(p.k==="ring"){x.strokeStyle="#c0392b";x.lineWidth=3;x.beginPath();x.arc(px,py,6+p.age*50,0,TAU);x.stroke()}
  x.restore()}
 drawLabels(x){const c=this.cells.find(c=>!c.div);if(!c)return;const L=[];
  const ma=-2.2;L.push(["Cell membrane",c.x+Math.cos(ma)*this.rad(c,ma),c.y+Math.sin(ma)*this.rad(c,ma),ma]);
  L.push(["Nucleus",c.x+c.nuc.x,c.y+c.nuc.y,2.2]);
  const ca=.5,cr=this.rad(c,ca)*.55;L.push(["Cytoplasm",c.x+Math.cos(ca)*cr,c.y+Math.sin(ca)*cr,ca]);
  const cp=this.cvPos(c);L.push(["Contractile vacuole",cp[0],cp[1],c.cvA]);
  const pod=c.pods.filter(p=>p.t>0).sort((a,b)=>b.e-a.e)[0];if(pod&&pod.e>.45&&c.round<.3){const r=this.rad(c,pod.a)*.9;L.push(["Pseudopod",c.x+Math.cos(pod.a)*r,c.y+Math.sin(pod.a)*r,pod.a])}
  const fv=c.vac.find(v=>v.kind==="food");if(fv)L.push(["Food vacuole",c.x+fv.lx,c.y+fv.ly,Math.atan2(fv.ly,fv.lx)||1]);
  const wv=c.vac.find(v=>v.kind==="waste");if(wv)L.push(["Waste",c.x+wv.lx,c.y+wv.ly,Math.atan2(wv.ly,wv.lx)||-1]);
  /* callouts: left column and right column, spread out so they do not overlap */
  x.save();x.font="800 14px 'Open Sans',sans-serif";let mr=0;for(let a=0;a<TAU;a+=.2)mr=Math.max(mr,this.rad(c,a));
  const cols={l:[],r:[]};L.forEach(l=>{l.w=x.measureText(l[0]).width+20;(l[1]<c.x?cols.l:cols.r).push(l)});
  if(c.x-mr-40-Math.max(0,...cols.l.map(l=>l.w))<8){cols.r.push(...cols.l);cols.l=[]}
  if(c.x+mr+40+Math.max(0,...cols.r.map(l=>l.w))>W-8){cols.l.push(...cols.r);cols.r=[]}
  [["l",-1],["r",1]].forEach(([k,sd])=>{const a=cols[k].sort((p,q)=>p[2]-q[2]);const n=a.length;if(!n)return;
   let ys=a.map(l=>l[2]);const gap=32;for(let i=1;i<n;i++)ys[i]=Math.max(ys[i],ys[i-1]+gap);const over=ys[n-1]-(H-30);if(over>0)ys=ys.map(y=>y-over);for(let i=n-2;i>=0;i--)ys[i]=Math.min(ys[i],ys[i+1]-gap);const under=20-ys[0];if(under>0)ys=ys.map(y=>y+under);
   a.forEach((l,i)=>{const[t,ax,ay]=l,w=l.w,by=ys[i],edge=c.x+sd*(mr+34),bx=sd<0?Math.max(8+w/2,edge-w/2):Math.min(W-8-w/2,edge+w/2),ex=bx-sd*w/2;
    x.strokeStyle="#241a38";x.lineWidth=2;x.beginPath();x.moveTo(ex,by);x.lineTo(ax,ay);x.stroke();x.fillStyle="#241a38";x.beginPath();x.arc(ax,ay,3.5,0,TAU);x.fill();
    x.fillStyle="#fff";x.strokeStyle="#3a56a8";x.lineWidth=2.5;x.beginPath();x.roundRect(bx-w/2,by-14,w,28,14);x.fill();x.stroke();x.fillStyle="#241a38";x.textAlign="center";x.textBaseline="middle";x.fillText(t,bx,by+1)})});
  x.restore()}
}
Pond.W=W;Pond.H=H;window.Pond=Pond;
})();
