/* Embedded mode for Cancer Cell Exploration.
   When a part is shown inside the single lesson page (/iv/hon/cce-exp.html) it hides its own header and
   "save" boxes, reports its height to the lesson page, and sends Back/Next moves to the lesson page.
   Opened on its own (an old link), nothing here does anything and the part works exactly as before. */
(function(){
let e=false;try{e=window.top!==window&&/\/iv\/hon\/cce-exp\.html$/.test(top.location.pathname)}catch(x){}
if(!e){window.EMB=null;return}
const de=document.documentElement;de.classList.add("emb");
const st=document.createElement("style");
st.textContent=`.emb .ph,.emb .vph,.emb #hm,.emb #lp,.emb #sv,.emb #savebox,.emb .foot,.emb .bvl-bar{display:none!important}
.emb body{background:transparent}.emb .wrap{padding-top:4px}
.emb .toast,.emb .vtoast{position:absolute!important;bottom:auto!important;top:calc(var(--vt,0px) + var(--vh,600px) - 90px)!important}
.emb .tb{position:absolute!important;bottom:auto!important;top:calc(var(--vt,0px) + var(--vh,600px) - 60px)!important}
.emb #zm{position:absolute!important;inset:auto 0 auto 0!important;top:var(--vt,0px)!important;height:var(--vh,600px)!important}
.emb #vmod{position:absolute!important;top:var(--vt,0px)!important;height:var(--vh,600px)!important}`;
document.head.appendChild(st);
const send=m=>{try{parent.postMessage(Object.assign({cce:1},m),location.origin)}catch(x){}};
function vis(){try{const r=frameElement.getBoundingClientRect();de.style.setProperty("--vt",Math.max(0,-r.top)+"px");de.style.setProperty("--vh",Math.min(parent.innerHeight,900)+"px")}catch(x){}}
try{parent.addEventListener("scroll",vis,{passive:true});parent.addEventListener("resize",vis)}catch(x){}vis();
let lh=0;const rep=()=>{const h=Math.ceil(Math.max(de.scrollHeight,document.body?document.body.scrollHeight:0));if(Math.abs(h-lh)>1){lh=h;send({t:"h",h})}};
addEventListener("load",()=>{rep();if(window.ResizeObserver)new ResizeObserver(rep).observe(document.body);setInterval(rep,700)});
window.EMB={nav(u){const f=String(u||"").split("#")[0].split("?")[0].split("/").pop();send({t:"go",file:f});return true}};
})();
