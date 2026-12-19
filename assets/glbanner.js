/* Glossary banner at the bottom of a unit page. Put <div id="glb" data-course="bio|hon|con"></div> where it should appear, then load this file. */
(function(){var h=document.getElementById("glb");if(!h)return;var c=h.dataset.course||"bio";
function load(src,ok){var s=document.createElement("script");s.src=src;s.onload=ok;document.body.appendChild(s)}
function go(){if(!window.VOC)return;if(!window.BVL){setTimeout(go,150);return}var lv=VOC.level(c);function g(){VOC.mountBanner(h,lv)}g();if(window.BVL&&BVL.loadSchedule)BVL.loadSchedule(g)}
if(window.VOC)go();else load("/assets/vocab-data.js",function(){load("/assets/vocab.js",go)})})();
