/* Biology (on-level) The Cell Cycle: shared SVG drawings (cell cycle wheel, one cell through each phase,
   the colon crypt animation, body-to-crypt zoom, cell gallery, microscope slides). Plain SVG strings. */
(function(){
const A=window.ART={};
const NS="http://www.w3.org/2000/svg";A.NS=NS;
/* ---------- cell cycle wheel (angles in degrees, 0 = top, clockwise). Slice size shows time spent. ---------- */
A.PH=[{k:"G1",a0:0,a1:150,c:"#4f7fd9",n:"Gap 1"},{k:"S",a0:150,a1:255,c:"#2f8f83",n:"Synthesis"},{k:"G2",a0:255,a1:315,c:"#d9962b",n:"Gap 2"},{k:"M",a0:315,a1:360,c:"#c0503a",n:"Mitosis"}];
A.GATE={G1:150,S:255,G2:315};
const pt=(cx,cy,a,r)=>[cx+r*Math.sin(a*Math.PI/180),cy-r*Math.cos(a*Math.PI/180)];
A.pt=pt;
const arc=(cx,cy,a0,a1,r0,r1)=>{const[p0,q0]=pt(cx,cy,a0,r1),[p1,q1]=pt(cx,cy,a1,r1),[p2,q2]=pt(cx,cy,a1,r0),[p3,q3]=pt(cx,cy,a0,r0),lg=a1-a0>180?1:0;
 return `M${p0.toFixed(1)},${q0.toFixed(1)}A${r1},${r1} 0 ${lg} 1 ${p1.toFixed(1)},${q1.toFixed(1)}L${p2.toFixed(1)},${q2.toFixed(1)}A${r0},${r0} 0 ${lg} 0 ${p3.toFixed(1)},${q3.toFixed(1)}Z`};
A.arc=arc;
/* o: {cx,cy,r0,r1,labels:true|false|"?" , hl:"G1"|..., dim:[keys], fill:{G1:"#fff"}, gates:[{a,col,id}], tok:angle, center:text, g0:bool, ids:true, ring:"Interphase"} */
A.wheel=o=>{o=o||{};const cx=o.cx||200,cy=o.cy||200,r0=o.r0||70,r1=o.r1||150;let s="";
 if(o.ring){const R=r1+20;s+=`<path d="${arc(cx,cy,0.5,314.5,r1+8,r1+30)}" fill="#efe9ff" stroke="#7a5bb5" stroke-width="2"/>`;
  const[a,b]=pt(cx,cy,157,R+3);s+=`<text x="${a}" y="${b}" font-size="15" font-weight="800" fill="#4b3486" text-anchor="middle" transform="rotate(-23 ${a} ${b})">${o.ring}</text>`}
 A.PH.forEach(p=>{const dim=(o.hl&&o.hl!==p.k)||(o.dim&&o.dim.includes(p.k));const f=(o.fill&&o.fill[p.k])||p.c;
  s+=`<path d="${arc(cx,cy,p.a0,p.a1,r0,r1)}" fill="${f}" opacity="${dim?.28:1}" stroke="#fff" stroke-width="4" ${o.ids?`data-ph="${p.k}" class="wsl"`:""}/>`;
  if(o.labels!==false){const[mx,my]=pt(cx,cy,(p.a0+p.a1)/2,(r0+r1)/2);const t=o.labels==="?"?"?":p.k;
   s+=`<text x="${mx.toFixed(1)}" y="${(my+9).toFixed(1)}" text-anchor="middle" font-size="${p.k==="M"?24:28}" font-weight="800" fill="${o.fill&&o.fill[p.k]?"#1c2140":"#fff"}" opacity="${dim?.55:1}" pointer-events="none">${t}</text>`}});
 if(o.g0){const[a,b]=pt(cx,cy,75,r1),[c,d]=pt(cx,cy,75,r1+20),[e,f]=pt(cx,cy,75,r1+48);s+=`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#1c2140" stroke-width="3" stroke-dasharray="5 4"/><circle cx="${e}" cy="${f}" r="28" fill="#fff" stroke="#1c2140" stroke-width="3" stroke-dasharray="6 4"/><text x="${e}" y="${f+8}" text-anchor="middle" font-size="22" font-weight="800" fill="#1c2140">G0</text>`}
 (o.gates||[]).forEach(g=>{const[a,b]=pt(cx,cy,g.a,r0-4),[c,d]=pt(cx,cy,g.a,r1+12);
  s+=`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#fff" stroke-width="13" stroke-linecap="round"/><line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${g.col||"#1c2140"}" stroke-width="7" stroke-linecap="round"/>`;
  if(g.t){const[e,f]=pt(cx,cy,g.a,r1+34);s+=`<circle cx="${e}" cy="${f}" r="17" fill="#f5b700" stroke="#1c2140" stroke-width="3"/><text x="${e}" y="${f+8}" text-anchor="middle" font-size="22" font-weight="800" fill="#1c2140">${g.t}</text>`}});
 if(o.center!==false){const lines=String(o.center||"Cell cycle").split("|");lines.forEach((l,i)=>s+=`<text x="${cx}" y="${cy+8+(i-(lines.length-1)/2)*24}" text-anchor="middle" font-size="${o.cs||20}" font-weight="800" fill="#1c2140">${l}</text>`)}
 if(o.tok!=null){const[x,y]=pt(cx,cy,o.tok,r1-22);s+=`<g class="tok" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="17" fill="#fff" stroke="#1c2140" stroke-width="4"/><circle r="7" fill="#b5338a"/></g>`}
 /* arrow showing direction */
 if(o.dir!==false){const[a,b]=pt(cx,cy,-14,r1+14),[c,d]=pt(cx,cy,14,r1+14);s+=`<path d="M${a},${b} A${r1+14},${r1+14} 0 0 1 ${c},${d}" fill="none" stroke="#1c2140" stroke-width="3" marker-end="url(#ah)" data-noshot="1"/>`}
 return s};
A.defs=()=>`<defs><marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#1c2140"/></marker></defs>`;

/* ---------- one cell through the cycle ---------- */
const mito=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r||0})"><ellipse rx="11" ry="6" fill="#f6c46a" stroke="#a8711c" stroke-width="2"/><path d="M-7,0 q2,-4 4,0 t4,0 t4,0" fill="none" stroke="#a8711c" stroke-width="1.5"/></g>`;
const rod=(x,y,c,rot)=>`<rect x="${x-3.5}" y="${y-13}" width="7" height="26" rx="3.5" fill="${c}" transform="rotate(${rot||0} ${x} ${y})"/>`;
const dbl=(x,y,c,rot)=>`<g transform="rotate(${rot||0} ${x} ${y})"><rect x="${x-8}" y="${y-13}" width="7" height="26" rx="3.5" fill="${c}"/><rect x="${x+1}" y="${y-13}" width="7" height="26" rx="3.5" fill="${c}"/><circle cx="${x}" cy="${y}" r="3.5" fill="#1c2140"/></g>`;
const RED="#d0453a",BLU="#3a63c8",MEM="#c0603a",CYT="#fde6d8";
const ring=(n,cx,cy,R,rot)=>{let s="";for(let i=0;i<n;i++){const a=(i/n)*Math.PI*2+(rot||0);s+=mito(cx+R*Math.cos(a),cy+R*Math.sin(a),a*57+90)}return s};
/* states: g1a, g1b, s, g2, mit, cyto, two */
A.cell=st=>{const W=360,H=240,cx=180,cy=120;let s="";
 const one=(x,y,r,nr,nm,chrom,nd)=>{let t=`<circle cx="${x}" cy="${y}" r="${r}" fill="${CYT}" stroke="${MEM}" stroke-width="5"/>`;t+=ring(nm,x,y,r-17,.3);
  t+=`<circle cx="${x}" cy="${y}" r="${nr}" fill="#ece4ff" stroke="#6d4fb0" stroke-width="3" ${nd?'stroke-dasharray="5 5"':""}/>`;
  t+=chrom==="d"?dbl(x-10,y,RED,-15)+dbl(x+11,y,BLU,15):rod(x-8,y,RED,-15)+rod(x+8,y,BLU,15);return t};
 if(st==="g1a")s=one(cx,cy,58,26,2,"s");
 else if(st==="g1b")s=one(cx,cy,80,28,5,"s");
 else if(st==="s")s=one(cx,cy,84,30,5,"d");
 else if(st==="g2")s=one(cx,cy,98,32,9,"d");
 else if(st==="mit"){s=`<circle cx="${cx}" cy="${cy}" r="98" fill="${CYT}" stroke="${MEM}" stroke-width="5"/>`+ring(9,cx,cy,80,.3);
  s+=`<path d="M${cx-60},${cy} Q${cx},${cy-46} ${cx+60},${cy} M${cx-60},${cy} Q${cx},${cy+46} ${cx+60},${cy} M${cx-60},${cy} L${cx+60},${cy}" fill="none" stroke="#9a8fbf" stroke-width="1.5" stroke-dasharray="4 4"/>`;
  s+=rod(cx-40,cy-10,RED,0)+rod(cx-40,cy+16,BLU,0)+rod(cx+40,cy-10,RED,0)+rod(cx+40,cy+16,BLU,0);
  s+=`<path d="M${cx-18},${cy-36} l-14,0 m0,0 l6,-5 m-6,5 l6,5 M${cx+18},${cy-36} l14,0 m0,0 l-6,-5 m6,5 l-6,5" stroke="#1c2140" stroke-width="2.5" fill="none"/>`}
 else if(st==="cyto"){const d=`M${cx},${cy-60} C${cx-30},${cy-98} ${cx-150},${cy-98} ${cx-150},${cy} C${cx-150},${cy+98} ${cx-30},${cy+98} ${cx},${cy+60} C${cx+30},${cy+98} ${cx+150},${cy+98} ${cx+150},${cy} C${cx+150},${cy-98} ${cx+30},${cy-98} ${cx},${cy-60} Z`;
  s=`<path d="${d}" fill="${CYT}" stroke="${MEM}" stroke-width="5"/>`+ring(4,cx-78,cy,52,.5)+ring(4,cx+78,cy,52,.2);
  s+=`<circle cx="${cx-78}" cy="${cy}" r="27" fill="#ece4ff" stroke="#6d4fb0" stroke-width="3"/><circle cx="${cx+78}" cy="${cy}" r="27" fill="#ece4ff" stroke="#6d4fb0" stroke-width="3"/>`+rod(cx-86,cy,RED,-15)+rod(cx-70,cy,BLU,15)+rod(cx+70,cy,RED,-15)+rod(cx+86,cy,BLU,15);
  s+=`<path d="M${cx},${cy-80} v14 M${cx-6},${cy-72} l6,6 l6,-6 M${cx},${cy+80} v-14 M${cx-6},${cy+72} l6,-6 l6,6" stroke="#1c2140" stroke-width="2.5" fill="none"/>`}
 else if(st==="two"){s=one(cx-88,cy,62,26,3,"s")+one(cx+88,cy,62,26,3,"s")}
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="A cell in this phase">${s}</svg>`};

/* ---------- body -> colon lining -> crypt zoom levels (viewBox 0 0 420 460) ---------- */
A.body=()=>`<rect width="420" height="460" fill="#eef4fb"/>
<circle cx="210" cy="62" r="40" fill="#f3d2b8" stroke="#a9765a" stroke-width="3"/>
<path d="M135,118 Q210,96 285,118 L300,330 Q210,350 120,330 Z" fill="#f3d2b8" stroke="#a9765a" stroke-width="3"/>
<path d="M135,125 L95,260 M285,125 L325,260" stroke="#a9765a" stroke-width="22" stroke-linecap="round"/>
<path d="M150,330 L150,440 M270,330 L270,440" stroke="#a9765a" stroke-width="30" stroke-linecap="round"/>
<path d="M200,124 Q195,150 205,160 Q240,170 225,190" fill="none" stroke="#e0a6a0" stroke-width="10" stroke-linecap="round"/>
<path d="M178,212 q14,-14 28,0 t28,0 t28,0 M178,232 q14,14 28,0 t28,0 t28,0 M178,252 q14,-14 28,0 t28,0 t28,0" fill="none" stroke="#f0b8bf" stroke-width="9" stroke-linecap="round"/>
<path d="M160,300 L160,200 Q160,180 180,180 L250,180 Q262,180 262,200 L262,300 Q262,312 240,316" fill="none" stroke="#b44a5c" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" class="colon"/>
<path d="M160,300 L160,200 Q160,180 180,180 L250,180 Q262,180 262,200 L262,300 Q262,312 240,316" fill="none" stroke="#e98fa0" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="160" cy="250" r="34" fill="none" stroke="#f5b700" stroke-width="5" stroke-dasharray="7 5"/>
<rect x="250" y="388" width="160" height="58" rx="12" fill="#fff" stroke="#b44a5c" stroke-width="2"/>
<text x="330" y="412" text-anchor="middle" font-size="15" font-weight="800" fill="#7a2c3b">Colon</text><text x="330" y="432" text-anchor="middle" font-size="13" fill="#7a2c3b">(large intestine)</text>
<line x1="262" y1="388" x2="262" y2="320" stroke="#b44a5c" stroke-width="2"/>`;
A.lining=()=>{let s=`<rect width="420" height="460" fill="#fff4cc"/><text x="210" y="34" text-anchor="middle" font-size="15" font-weight="800" fill="#6a5a1a">Inside the colon: food and waste pass by here</text>`;
 s+=`<rect x="0" y="100" width="420" height="300" fill="#f7d6c6"/><path d="M0,100 H420" stroke="#c0603a" stroke-width="3"/>`;
 for(let i=0;i<6;i++){const x=20+i*70;s+=`<path d="M${x},100 V310 Q${x},340 ${x+17},340 Q${x+34},340 ${x+34},310 V100 Z" fill="#fffaf5" stroke="#c0603a" stroke-width="2.5"/>`;
  for(let y=112;y<=318;y+=19){s+=`<circle cx="${x-6}" cy="${y}" r="5.5" fill="#f2a28a"/><circle cx="${x+40}" cy="${y}" r="5.5" fill="#f2a28a"/>`}
  s+=`<circle cx="${x+3}" cy="${346}" r="5.5" fill="#8a5bc8"/><circle cx="${x+31}" cy="${346}" r="5.5" fill="#8a5bc8"/>`}
 s+=`<rect x="152" y="88" width="72" height="276" rx="14" fill="none" stroke="#f5b700" stroke-width="5" stroke-dasharray="8 6"/>`;
 s+=`<rect x="40" y="408" width="340" height="40" rx="10" fill="#fff" stroke="#c0603a" stroke-width="2"/><text x="210" y="434" text-anchor="middle" font-size="14" font-weight="700" fill="#7a3a26">The lining has millions of tiny pockets called crypts</text>`;
 return s};
/* crypt background for the animation (viewBox 0 0 360 460) */
A.cryptBg=()=>`<rect width="360" height="460" fill="#f7e0d4"/><rect x="0" y="0" width="360" height="46" fill="#fff4cc"/>
<text x="180" y="28" text-anchor="middle" font-size="14" font-weight="800" fill="#6a5a1a">Inside the colon (food and waste)</text>
<path d="M120,46 V384 A60,60 0 0 0 240,384 V46 Z" fill="#fffaf5" stroke="#e8c8b6" stroke-width="2"/>
<text x="22" y="74" font-size="12" font-weight="800" fill="#7a4a3a">TOP:</text><text x="22" y="90" font-size="12" fill="#7a4a3a">old cells</text><text x="22" y="104" font-size="12" fill="#7a4a3a">wear out</text><text x="22" y="118" font-size="12" fill="#7a4a3a">and die</text>
<text x="22" y="404" font-size="12" font-weight="800" fill="#7a4a3a">BOTTOM:</text><text x="22" y="420" font-size="12" fill="#7a4a3a">new cells</text><text x="22" y="434" font-size="12" fill="#7a4a3a">are made</text>
<path d="M300,400 V90" stroke="#7a4a3a" stroke-width="3" marker-end="url(#ah)"/><text x="316" y="250" font-size="12" font-weight="700" fill="#7a4a3a" transform="rotate(-90 316 250)">cells move up</text>`;
/* crypt animation. Returns {stop, onCount}. Cells are born at the bottom, move up two columns and pop at the top. */
A.crypt=(g,fx,onCount)=>{const cols=[148,212],N=12,R=14,ys=[];for(let k=0;k<N;k++)ys.push(400-k*30);
 const st={cells:[],frags:[],made:0,died:0,raf:0,last:performance.now(),paused:false};
 const mk=(c,i)=>{const e=document.createElementNS(NS,"g");e.innerHTML=`<circle r="${R}" fill="#f2a28a" stroke="#fff" stroke-width="2"/><circle r="${R*.42}" fill="#8a5bc8"/>`;g.appendChild(e);const o={e,c,i,pos:i,sc:1};st.cells.push(o);return o};
 cols.forEach(c=>{for(let i=0;i<N;i++)mk(c,i)});
 const timers=cols.map((c,j)=>({c,t:.8+j*1.1,p:2.2}));
 const place=o=>{const k=Math.max(0,Math.min(N-1+1.2,o.pos)),y=400-k*30,x=o.c;o.e.setAttribute("transform",`translate(${x} ${y.toFixed(1)}) scale(${o.sc.toFixed(3)})`)};
 const tick=tm=>{const top=st.cells.find(o=>o.c===tm.c&&o.i===N-1&&!o.dead);
  if(top){top.dead=.001;top.e.firstChild.setAttribute("fill","#a9adb5");top.e.lastChild.setAttribute("fill","#6b7078");st.died++;
   const x=tm.c,y=400-(N-1)*30;for(let k=0;k<5;k++){const e=document.createElementNS(NS,"circle");e.setAttribute("r",3.5);e.setAttribute("fill","#a9adb5");fx.appendChild(e);const a=Math.random()*6.28;st.frags.push({e,x,y,vx:Math.cos(a)*22,vy:Math.sin(a)*22-14,t:0})}}
  st.cells.forEach(o=>{if(o.c===tm.c&&!o.dead)o.i++});
  const n=mk(tm.c,0);n.pos=-.6;n.born=0;n.sc=0;st.made++;onCount&&onCount(st)};
 const loop=now=>{const dt=Math.min(.05,(now-st.last)/1000);st.last=now;
  if(!st.paused){timers.forEach(tm=>{tm.t-=dt;if(tm.t<=0){tick(tm);tm.t=tm.p*(.85+Math.random()*.3)}});
   st.cells.forEach(o=>{if(o.dead){o.dead+=dt;o.sc=Math.max(0,1-o.dead/1);o.e.style.opacity=Math.max(0,1-o.dead);o.pos+=dt*.6}
    else{o.pos+=(o.i-o.pos)*Math.min(1,dt*5);if(o.born!=null){o.born+=dt;o.sc=Math.min(1,o.born/.5);if(o.born>=.5)o.born=null}}place(o)});
   st.cells=st.cells.filter(o=>{if(o.dead>1.05){o.e.remove();return false}return true});
   st.frags.forEach(f=>{f.t+=dt;f.e.setAttribute("cx",f.x+f.vx*f.t);f.e.setAttribute("cy",f.y+f.vy*f.t);f.e.style.opacity=Math.max(0,1-f.t)});
   st.frags=st.frags.filter(f=>{if(f.t>1){f.e.remove();return false}return true})}
  st.raf=requestAnimationFrame(loop)};
 st.cells.forEach(place);st.raf=requestAnimationFrame(loop);
 st.stop=()=>cancelAnimationFrame(st.raf);st.alive=()=>st.cells.filter(o=>!o.dead).length;return st};

/* ---------- cell gallery (each drawn in a 120 x 100 box) ---------- */
A.gal={
 colon:`<rect x="36" y="10" width="48" height="82" rx="10" fill="#f7d6c6" stroke="#c0603a" stroke-width="3"/><path d="M40,12 v-6 M48,12 v-6 M56,12 v-6 M64,12 v-6 M72,12 v-6 M80,12 v-6" stroke="#c0603a" stroke-width="2"/><ellipse cx="60" cy="68" rx="12" ry="14" fill="#ece4ff" stroke="#6d4fb0" stroke-width="2.5"/>`,
 skin:`${[0,1,2].map(i=>`<path d="M${14+i*6},${30+i*22} q46,-10 92,0 q-46,14 -92,0z" fill="#f3d2b8" stroke="#a9765a" stroke-width="2.5"/><ellipse cx="${60+i*3}" cy="${31+i*22}" rx="8" ry="4" fill="#ece4ff" stroke="#6d4fb0" stroke-width="1.5"/>`).join("")}`,
 rbc:`<ellipse cx="60" cy="50" rx="44" ry="36" fill="#e45a5a" stroke="#9a2323" stroke-width="3"/><ellipse cx="60" cy="50" rx="20" ry="15" fill="#c63d3d"/>`,
 liver:`<polygon points="60,8 98,30 98,72 60,94 22,72 22,30" fill="#d9a066" stroke="#8a5a26" stroke-width="3"/><circle cx="60" cy="51" r="14" fill="#ece4ff" stroke="#6d4fb0" stroke-width="2.5"/>`,
 neuron:`<path d="M44,50 L14,22 M44,50 L10,58 M44,50 L22,88 M60,38 L58,8 M76,50 L116,50 M108,44 L116,50 L108,56" stroke="#6d4fb0" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="58" cy="50" r="20" fill="#d9ccf5" stroke="#6d4fb0" stroke-width="3"/><circle cx="58" cy="50" r="8" fill="#9b84d8"/>`};
A.galSvg=k=>`<svg viewBox="0 0 120 100" width="120" height="100" aria-hidden="true">${A.gal[k]}</svg>`;

/* ---------- microscope slide: cells in a circle. kinds: n normal, d dividing (mitosis), x dying (apoptosis). ---------- */
A.scope=(cells,o)=>{o=o||{};let s=`<defs><clipPath id="sc${o.id}"><circle cx="200" cy="200" r="186"/></clipPath></defs><circle cx="200" cy="200" r="194" fill="#1c2140"/><g clip-path="url(#sc${o.id})"><rect width="400" height="400" fill="${o.bg||"#fbeef4"}"/>`;
 cells.forEach((c,i)=>{const{x,y,k}=c,r=c.r||24,nuc=o.big?"#5b3a9a":"#8a6cc8",nr=o.big?r*.55:r*.42;
  s+=`<g class="sc" data-i="${i}" data-k="${k}" transform="translate(${x} ${y})" tabindex="0" role="button" aria-label="Cell ${i+1}">`;
  if(k==="n")s+=`<circle r="${r}" fill="#f6c6d8" stroke="#b35a84" stroke-width="2.5"/><circle r="${nr}" fill="${nuc}"/>`;
  else if(k==="d")s+=`<path d="M0,${-r} C${-r*.35},${-r*1.1} ${-r*1.3},${-r*1.05} ${-r*1.3},0 C${-r*1.3},${r*1.05} ${-r*.35},${r*1.1} 0,${r} C${r*.35},${r*1.1} ${r*1.3},${r*1.05} ${r*1.3},0 C${r*1.3},${-r*1.05} ${r*.35},${-r*1.1} 0,${-r}Z" fill="#f6c6d8" stroke="#b35a84" stroke-width="2.5"/>`+
   [-1,1].map(sg=>`<g transform="translate(${sg*r*.65} 0)"><rect x="-3" y="-9" width="6" height="18" rx="3" fill="#3b2470" transform="rotate(20)"/><rect x="-3" y="-9" width="6" height="18" rx="3" fill="#3b2470" transform="rotate(-25) translate(5 0)"/></g>`).join("");
  else s+=`<circle r="${r*.7}" fill="#d9c8d0" stroke="#8d7c86" stroke-width="2" stroke-dasharray="4 3"/><circle r="${r*.25}" fill="#6b5c66"/>`+[[-1.05,-.6],[.95,-.75],[1.0,.7],[-.8,.95],[.1,1.15]].map(([a,b])=>`<circle cx="${a*r}" cy="${b*r}" r="${r*.16}" fill="#c7b5bf" stroke="#8d7c86"/>`).join("");
  s+=`<circle class="ring" r="${(k==="d"?r*1.4:r)+5}" fill="none" stroke-width="5"/></g>`});
 return s+`</g>`};
})();
