/* Site footer: fills <footer id="site-footer"></footer> with the credit, contact and license text. Edit here once for every page. */
(function(){
var el=document.getElementById("site-footer");if(!el)return;
el.style.cssText="margin:44px auto 0;max-width:760px;padding:18px 0 8px;border-top:1px solid var(--line,#e6e0d4);color:var(--muted,#6a647a);font-size:14px;line-height:1.6;text-align:center";
el.innerHTML='<p style="margin:0 0 6px"><a href="/search/" style="color:inherit">Search</a> · <a id="report-problem" href="mailto:hello@exploratorybiology.com" style="color:inherit">Report a problem</a></p>'+
'<p style="margin:0 0 6px">Created by <b>Alli Driessen</b> · © '+new Date().getFullYear()+' Allison Driessen · <a href="mailto:hello@exploratorybiology.com" style="color:inherit">hello@exploratorybiology.com</a></p>'+
'<p style="margin:0">Exploratory Biology is licensed under <a rel="license noopener" target="_blank" href="https://creativecommons.org/licenses/by-nc-sa/4.0/" style="color:inherit">CC BY-NC-SA 4.0</a>: you may share and adapt it with credit, for non-commercial use, under the same license.</p>';
var rp=document.getElementById("report-problem");if(rp)rp.addEventListener("click",function(){var t=document.title||"";rp.href="mailto:hello@exploratorybiology.com?subject="+encodeURIComponent("Problem report: "+t)+"&body="+encodeURIComponent("What went wrong? (Describe it here, and what you were doing.)\n\n\n\n---\nPage: "+location.href+"\nTitle: "+t+"\nBrowser: "+navigator.userAgent+"\nTime: "+new Date().toString())});
})();
