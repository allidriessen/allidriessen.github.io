/* Membrane Transport Simulator: a build-your-own Sandbox (first tab, see sandbox.js) plus the Part 2 (passive) and Part 3 (active) scenes, with a zoomed-out start. */
(function(){
const P=window.TR_PASSIVE,A=window.TR_ACTIVE,$=id=>document.getElementById(id);
/* a short challenge for each scene (review and practice) */
const TRY={
 diff:"Try this: add O₂ to the lumen. Which way does it move, and when does it stop?",
 fac:"Try this: with no proteins, does glucose or Na⁺ cross? Add the right protein for each one. Which needs a carrier and which needs a channel?",
 osm:"Try this: predict which way the membrane will move, then pick each setup to test your prediction.",
 pump:"Try this: run one cycle and list what the pump binds, what it moves, and where the ATP goes.",
 nak:"Try this: turn the pump off and watch the Na⁺ and K⁺ counts. Why does the cell need the pump?",
 sglt:"Try this: turn the pump off. What happens to the carriers in the top membrane, and why?",
 ves:"Try this: switch between endocytosis and exocytosis and change the cargo. When does the cell use a vesicle instead of a protein?"};
const SC={box:window.TR_SANDBOX.scene};Object.assign(SC,P,A);
Object.keys(SC).forEach(k=>{if(TRY[k])SC[k].note=(SC[k].note?SC[k].note+" ":"")+TRY[k]});
const T=(label,sub,scene)=>({label,sub,title:sub,scene,build:()=>{}});
const api=CH.bench({id:"p2",q:"",scenes:SC,tabs:[
 T("Sandbox","Build your own","box"),
 T("Passive","Diffusion","diff"),T("Passive","Facilitated","fac"),T("Passive","Osmosis","osm"),
 T("Active","One pump","pump"),T("Active","Cell with pumps","nak"),T("Active","Glucose uptake","sglt"),T("Active","Vesicles","ves")]});
/* leaving the Sandbox tab switches its controls off so the other scenes run normally */
const os=api.show;api.show=j=>{window.TR_SANDBOX.stop();os(j)};
api.show(0);
/* ---------- zoomed-out start ---------- */
const ov=$("zov"),cv=$("zcv"),x=cv.getContext("2d");let W=0,H=0,DPR=1,s=1,zin=false,anim=null;
function size(){DPR=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*DPR;cv.height=H*DPR}
function cell(sc){/* a cell with its membrane on the right edge as the zoom target */
 const cx=W*.42,cy=H*.4,rx=Math.min(W,H*1.3)*.3,ry=rx*.82,tx=cx+rx,ty=cy;
 x.setTransform(DPR,0,0,DPR,0,0);x.clearRect(0,0,W,H);x.fillStyle="#e6f1ff";x.fillRect(0,0,W,H);
 x.save();const kk=Math.log(sc)/Math.log(16);x.translate(tx+(W*.5-tx)*kk,ty+(H*.46-ty)*kk);x.scale(sc,sc);x.translate(-tx,-ty);
 /* outside dots */
 x.fillStyle="#6a8fd8";for(let i=0;i<70;i++){const a=i*2.399,r=rx*(1.12+((i*37)%50)/60);x.beginPath();x.arc(cx+Math.cos(a)*r*1.1,cy+Math.sin(a)*r*.9,4/Math.sqrt(sc>3?sc/3:1),0,6.3);x.fill()}
 x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,6.3);x.fillStyle="#f9d9e0";x.fill();x.lineWidth=Math.max(6,14/Math.sqrt(sc));x.strokeStyle="#c0762b";x.stroke();
 x.beginPath();x.ellipse(cx-rx*.18,cy-ry*.05,rx*.3,ry*.34,.2,0,6.3);x.fillStyle="#d9b3e6";x.fill();x.strokeStyle="#8a4fa8";x.lineWidth=5;x.stroke();
 [[.35,.35,.16],[.3,-.4,.13],[-.55,.4,.12]].forEach(([a,b,r])=>{x.beginPath();x.ellipse(cx+rx*a,cy+ry*b,rx*r,ry*r*.55,.4,0,6.3);x.fillStyle="#f3aa60";x.fill();x.strokeStyle="#b5651d";x.lineWidth=3;x.stroke()});
 x.fillStyle="#3a2a52";x.font="800 "+Math.round(rx*.09)+"px 'Open Sans',sans-serif";x.textAlign="center";x.fillText("Nucleus",cx-rx*.18,cy-ry*.05);
 x.restore();
 if(sc<2){x.fillStyle="#1c2140";x.font="800 18px 'Open Sans',sans-serif";x.textAlign="left";x.fillText("Outside the cell",12,26);x.fillText("Inside the cell",cx-rx*.5,cy+ry*.72)}}
function run(from,to,done){const t0=performance.now(),D=2300;cancelAnimationFrame(anim);(function f(t){const k=Math.min(1,(t-t0)/D),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;s=from*Math.pow(to/from,e);cell(s);if(k>.78&&to>from)ov.classList.add("gone");if(k<1)anim=requestAnimationFrame(f);else{done&&done()}})(t0)}
$("zgo").onclick=()=>{$("zgo").parentNode.style.display="none";run(1,16,()=>{$("zout").hidden=false;ov.style.display="none"})};
$("zout").onclick=()=>{$("zout").hidden=true;ov.style.display="";ov.classList.remove("gone");void ov.offsetWidth;run(16,1,()=>{$("zgo").parentNode.style.display=""})};
size();cell(1);addEventListener("resize",()=>{size();cell(s)});
})();
