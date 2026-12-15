/* Class home page (/rhs/hon/, /rhs/bio/, /rhs/con/): shows that class's unit buttons to signed-in students.
   Before sign-in no unit buttons are shown. Titles and fallback dates come from /assets/units.js; the Google Sheet controls release. */
(function(){
var C=document.currentScript.dataset.course;
function $(i){return document.getElementById(i)}
function problem(t){$("err").insertAdjacentHTML("beforeend",'<div class="err">'+t+'</div>')}
function load(src,ok,bad){var s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=bad;document.body.appendChild(s)}
load("/assets/units.js",function(){
  if(window.BVL_CFG&&BVL_CFG.siteSub)$("ss").textContent=BVL_CFG.siteSub;
  start()
},function(){problem("Teacher: the file /assets/units.js could not be loaded, so the unit buttons are hidden.")});
function start(){
  load("/assets/bvl.js",function(){
    $("crs").textContent=BVL.courseTitle(C);
    function draw(){
      var g=$("grid"),u=BVL.user(),mine=u&&BVL.course();
      if(u&&!BVL.preview&&mine!==C){location.replace(mine?BVL.courseUrl(mine)+location.search:"/rhs/"+location.search);return}
      if(!u&&!BVL.preview){g.innerHTML='<p class="lead">Sign in above to see your units.</p>';return}
      var list=C==="hon"?BVL_UNITS:(C==="con"?(window.BVL_UNITS_CON||BVL_UNITS_BIO):BVL_UNITS_BIO);
      BVL.unitHome(g,list,C)}
    try{BVL.mountSignIn($("signin"),draw)}catch(e){problem("The sign-in box had a problem: "+e.message)}
    /* glossary link at the bottom of the class page (teacher preview until the sheet's Settings tab opens it) */
    load("/assets/vocab-data.js",function(){load("/assets/vocab.js",function(){
      var f=$("site-footer");if(!f||!window.VOC)return;var p=document.createElement("p");p.id="glr";p.style.cssText="margin:28px 0 0;text-align:center";f.parentNode.insertBefore(p,f);
      var lv=VOC.level(C);function g(){VOC.mountLink(p,lv)}g();BVL.loadSchedule(g)})});
    try{draw();BVL.loadSchedule(function(){try{draw()}catch(e){}})}catch(e){problem("Teacher: the unit buttons could not be drawn ("+e.message+").")}
  },function(){problem("Teacher: the file /assets/bvl.js could not be loaded, so sign-in and the unit buttons are unavailable.")});
}
})();
