/* "Report a problem": a small button on activity pages (pages with the site footer get a footer link instead). It opens an email addressed to the site, with the page, title and browser filled in. */
(function(){
if(window.top!==window||document.getElementById("report-problem")||document.getElementById("site-footer"))return;
function url(){var t=document.title||"",b="What went wrong? (Describe it here, and what you were doing.)\n\n\n\n---\nPage: "+location.href+"\nTitle: "+t+"\nBrowser: "+navigator.userAgent+"\nTime: "+new Date().toString();
 return"mailto:hello@exploratorybiology.com?subject="+encodeURIComponent("Problem report: "+t)+"&body="+encodeURIComponent(b)}
function add(){if(document.getElementById("report-problem"))return;
 var st=document.createElement("style");st.textContent="#report-problem{position:fixed;left:8px;bottom:8px;z-index:40;font:600 12px 'Open Sans',system-ui,sans-serif;color:#fff;background:rgba(36,26,56,.78);padding:6px 12px;border-radius:999px;text-decoration:none;opacity:.8}#report-problem:hover,#report-problem:focus-visible{opacity:1;outline:3px solid #ffd23f}@media print{#report-problem{display:none}}";
 document.head.appendChild(st);
 var a=document.createElement("a");a.id="report-problem";a.textContent="Report a problem";a.href="mailto:hello@exploratorybiology.com";
 a.addEventListener("click",function(){a.href=url()});a.setAttribute("aria-label","Report a problem with this page (opens an email)");document.body.appendChild(a)}
if(document.body)add();else document.addEventListener("DOMContentLoaded",add)})();
