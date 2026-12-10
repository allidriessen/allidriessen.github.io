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
.emb body{background:transparent}.emb body:has(#tb:not([hidden])){padding-bottom:110px}.emb .wrap{padding-top:4px}
.emb .toast,.emb .vtoast{position:absolute!important;top:auto!important;bottom:calc(var(--bb,0px) + 74px)!important}
.emb .tb{position:absolute!important;top:auto!important;bottom:var(--bb,0px)!important}
.emb #zm{position:absolute!important;inset:auto 0 auto 0!important;top:var(--vt,0px)!important;height:var(--vh,600px)!important}
.emb #vmod{position:absolute!important;top:var(--vt,0px)!important;height:var(--vh,600px)!important}`;
document.head.appendChild(st);
const send=m=>{try{parent.postMessage(Object.assign({cce:1},m),location.origin)}catch(x){}};
/* The part of this frame that is on screen: --vt = its top, --vh = its height, --bb = gap between its bottom and the
   frame's bottom. Floating bars and zoom windows use these so they stay on screen and are never cut off. */
function vis(){try{const r=frameElement.getBoundingClientRect(),vt=Math.max(0,-r.top),vb=Math.max(vt,Math.min(r.height,parent.innerHeight-r.top));
 de.style.setProperty("--vt",vt+"px");de.style.setProperty("--vh",Math.max(160,vb-vt)+"px");de.style.setProperty("--bb",Math.max(0,r.height-vb)+"px")}catch(x){}}
try{parent.addEventListener("scroll",vis,{passive:true});parent.addEventListener("resize",vis)}catch(x){}vis();
/* Height of the real content. (documentElement.scrollHeight is never smaller than the frame itself, so using it
   made the frame grow a few pixels every time it reported: the "box keeps expanding" bug.) Fixed and absolute
   overlays (toasts, zoom windows) are left out because they sit in the visible part of the frame. */
const meas=()=>{const b=document.body;if(!b)return 0;let m=0;
 for(const el of b.children){const cs=getComputedStyle(el);if(cs.display==="none"||cs.position==="fixed"||cs.position==="absolute")continue;
  const r=el.getBoundingClientRect();if(r.height>0)m=Math.max(m,r.bottom+(parseFloat(cs.marginBottom)||0))}
 const bs=getComputedStyle(b);return Math.ceil(m+(parseFloat(bs.paddingBottom)||0)+(parseFloat(bs.marginBottom)||0)+(window.scrollY||0))};
let lh=0;const rep=()=>{const h=meas();if(h>0&&Math.abs(h-lh)>2){lh=h;send({t:"h",h})}vis()};
/* A part that moves to its next step calls scrollTo(0,0). Inside the frame that does nothing, so the student was
   left far down the page while the new step drew above. Ask the lesson page to bring the top of the part into view. */
const _st=window.scrollTo.bind(window);
window.scrollTo=function(a,b){const y=typeof a==="object"&&a?(a.top||0):(b||0);if(y<=0){send({t:"top"});return}_st(a,b)};
addEventListener("load",()=>{rep();if(window.ResizeObserver)new ResizeObserver(rep).observe(document.body);setInterval(rep,700)});
window.EMB={nav(u){const f=String(u||"").split("#")[0].split("?")[0].split("/").pop();send({t:"go",file:f});return true}};
})();
