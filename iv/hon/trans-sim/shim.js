/* layout shim: puts the simulation, scene bar and table on one screen (simulation-only view) */
(function(){CH.open=()=>true;const ob=CH.bench;
CH.bench=cfg=>{const api=ob(cfg);document.body.classList.add("simonly");const $=id=>document.getElementById(id);
 const bar=document.createElement("div");bar.className="sobar";
 bar.innerHTML=cfg.tabs.filter(t=>t.scene).map(t=>`<button type="button" class="pbtn sm ghost" data-j="${cfg.tabs.indexOf(t)}"><b>${t.label}</b> ${t.sub}</button>`).join("");
 const sp=$("spin"),body=document.createElement("div"),Lc=document.createElement("div"),Rc=document.createElement("div");body.className="sobody";Lc.className="sol";Rc.className="sor";
 const ctl=sp.querySelector(".sctl");
 Lc.append($("cvw"),ctl);Rc.append($("stitle"),$("scb"),$("srd"),$("snote"));body.append(Lc,Rc);sp.append(bar,body);
 const mark=j=>[...bar.children].forEach(b=>b.classList.toggle("on",+b.dataset.j===j));
 bar.onclick=e=>{const b=e.target.closest("button");if(!b)return;api.show(+b.dataset.j);mark(+b.dataset.j)};
 const sm=api.sim,of=sm.fit.bind(sm);
 sm.fit=w=>{if(innerWidth<560){Lc.style.width="";of(w);return}const maxW=Math.min(sp.clientWidth*.44,sp.clientWidth-20-340);const go=h=>of(Math.max(170,Math.min(maxW,h*Sim.W/Sim.H)));
  const set=()=>{Lc.style.width=($("cvw").offsetWidth)+"px"};
  go(sp.clientHeight);set();for(let i=0;i<4;i++){const hh=Math.max(sp.clientHeight-bar.offsetHeight-ctl.offsetHeight-22,150);go(hh);set()}};
 new ResizeObserver(()=>sm.fit()).observe(sp);let lh=0;new ResizeObserver(()=>{if(Math.abs(ctl.offsetHeight-lh)>2){lh=ctl.offsetHeight;sm.fit()}}).observe(ctl);
 const os=api.show;api.show=j=>{os(j);mark(j);sm.fit()};return api}})();
