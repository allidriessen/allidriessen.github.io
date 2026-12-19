/* Shared activity-page header.
   Pages mark their own title and subtitle with data-pg="title" and data-pg="desc" (and optionally an empty
   <div data-pg="ctx"></div> where the context line should go). This file then:
   1. fills the title and description from the Catalog tab (through the Publish tab) when the sheet has them,
      and leaves the page's built-in wording if not;
   2. shows one context line above the title:
        signed-in RHS student:  RHS Honors Biology · Unit 3: Cellular Dynamics · Exploration
        everyone else (public): Honors Biology · Inheritance & Variation › Cell Cycle & Cancer · Exploration
   It also gives pages BVL.pageTitle(fallback) and BVL.ctxLine() so PDFs and Grade Reports can use the same words. */
(function(){
var B=window.BVL;if(!B||window.BVL_PG)return;window.BVL_PG=1;
function pid(){return decodeURIComponent(location.pathname).replace(/^\/+/,"").replace(/\.html$/,"").replace(/\/+$/,"").toLowerCase()}
function entry(id){var S=B.sched||{},e=S[id]||(window.BVL_ALIAS&&S[String(BVL_ALIAS[id]||"").toLowerCase()]);return e&&e.v3?e:null}
function apply(){
 var id=pid(),e=entry(id),t=document.querySelector('[data-pg="title"]'),d=document.querySelector('[data-pg="desc"]'),x=document.querySelector('[data-pg="ctx"]');
 if(!t&&!x)return;
 if(e&&t&&e.title)t.textContent=e.title;
 if(e&&d&&e.desc)d.textContent=e.desc;
 var line=B.ctxLine();if(!line)return;
 if(!x){x=document.createElement("div");x.setAttribute("data-pg","ctx");t.parentNode.insertBefore(x,t)}
 x.className="bvl-ctx";x.textContent=line;x.setAttribute("role","note")}
var st=document.createElement("style");
st.textContent='.bvl-ctx{display:inline-block;max-width:100%;box-sizing:border-box;margin:0 0 8px;padding:4px 12px;border-radius:999px;background:rgba(255,255,255,.93);color:#2c2745;border:1px solid rgba(40,30,80,.18);font:700 13px/1.35 "Open Sans",system-ui,sans-serif;letter-spacing:.02em}@media (prefers-color-scheme:dark){.bvl-ctx{background:#232a3a;color:#e6eaf4;border-color:#3b4660}}@media print{.bvl-ctx{border:0;padding:0}}';
document.head.appendChild(st);
var go=function(){apply()};
if(B.loadSchedule)B.loadSchedule(go);
if(!window.BVL_UNITS){var u=document.createElement("script");u.src="/assets/units.js";u.onload=function(){if(window.BVL_CFG)B.cfg=window.BVL_CFG;go()};document.head.appendChild(u)}
go();
})();
