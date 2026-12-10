/* Concepts Cancer Cell Exploration: drawings (race track and cars, tissue, tumor stages, pathology samples). Plain SVG strings. */
(function(){
const A=window.ART=window.ART||{};
const NS="http://www.w3.org/2000/svg";
/* small seeded random numbers so every student sees the same pictures */
A.rng=seed=>{let s=seed%2147483647;if(s<=0)s+=2147483646;return()=>(s=(s*16807)%2147483647)/2147483647};
A.blob=(x,y,r,j,R)=>{const n=10,p=[];for(let i=0;i<n;i++){const a=i/n*6.2832,q=r*(1+j*(R()*2-1));p.push([x+Math.cos(a)*q,y+Math.sin(a)*q])}
 const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let s=m(p[n-1],p[0]),d=`M${s[0].toFixed(1)},${s[1].toFixed(1)}`;
 for(let i=0;i<n;i++){const e=m(p[i],p[(i+1)%n]);d+=`Q${p[i][0].toFixed(1)},${p[i][1].toFixed(1)} ${e[0].toFixed(1)},${e[1].toFixed(1)}`}return d+"Z"};

/* ================= race track ================= */
/* track centre line: a stadium, driven clockwise starting at the top middle (the finish line). viewBox 0 0 720 430 */
A.TRACK="M360,80 H520 A135,135 0 0 1 520,350 H200 A135,135 0 0 1 200,80 Z";
/* where each phase ends, as a fraction of one lap (same sizes as the cell cycle wheel) */
A.SEC=[{k:"G1",f0:0,f1:.42,c:"#4f7fd9",n:"G1: grow"},{k:"S",f0:.42,f1:.71,c:"#2f8f83",n:"S: copy DNA"},{k:"G2",f0:.71,f1:.875,c:"#d9962b",n:"G2: grow more"},{k:"M",f0:.875,f1:1,c:"#c0503a",n:"M: divide"}];
A.LIGHTS=[.42,.71,.875];
A.trackSvg=()=>`<defs><pattern id="chk" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#111"/><rect x="5" y="5" width="5" height="5" fill="#111"/><rect x="5" width="5" height="5" fill="#fff"/><rect y="5" width="5" height="5" fill="#fff"/></pattern></defs>
<rect width="720" height="430" rx="16" fill="#cfe8c4"/>
<path id="trk" d="${A.TRACK}" fill="none" stroke="#9fc792" stroke-width="84"/>
<g id="secs"></g>
<path d="${A.TRACK}" fill="none" stroke="#5b5f66" stroke-width="58"/>
<path d="${A.TRACK}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="14 12" opacity=".8"/>
<rect x="352" y="51" width="16" height="58" fill="url(#chk)"/>
<text x="360" y="40" text-anchor="middle" font-size="14" font-weight="800" fill="#1c2140">FINISH = DIVIDE</text>
<g id="lights"></g><g id="cars"></g><g id="fx"></g>
<text x="360" y="200" text-anchor="middle" font-size="24" font-weight="800" fill="#1c2140">The Cell Cycle</text>
<text x="360" y="226" text-anchor="middle" font-size="16" font-weight="700" fill="#1c2140">Race Track</text>
<text id="cnt" x="360" y="262" text-anchor="middle" font-size="18" font-weight="800" fill="#3a56a8">Cells: 1</text>`;
/* colour bands for the phases, plus their labels (needs the track path in the page so its length can be measured) */
A.drawSecs=svg=>{const p=svg.querySelector("#trk"),L=p.getTotalLength();let s="";
 A.SEC.forEach(sc=>{const a=sc.f0*L,b=sc.f1*L;s+=`<path d="${A.TRACK}" fill="none" stroke="${sc.c}" stroke-width="72" stroke-dasharray="${(b-a).toFixed(1)} ${(L-(b-a)+1).toFixed(1)}" stroke-dashoffset="${(-a).toFixed(1)}"/>`;
  const m=p.getPointAtLength((sc.f0+sc.f1)/2*L),c=[360,215],dx=m.x-c[0],dy=m.y-c[1],d=Math.hypot(dx,dy),out=m.x+dx/d*58<66||m.x+dx/d*58>654,ox=out?m.x-dx/d*100:m.x+dx/d*58,oy=out?m.y-dy/d*60:m.y+dy/d*52;
  s+=`<g transform="translate(${ox.toFixed(1)} ${oy.toFixed(1)})"><rect x="-58" y="-14" width="116" height="26" rx="8" fill="#fff" stroke="${sc.c}" stroke-width="3"/><text y="5" text-anchor="middle" font-size="13" font-weight="800" fill="${sc.c}">${sc.n}</text></g>`});
 svg.querySelector("#secs").innerHTML=s;return L};
/* one traffic light. st: "g" green, "r" red, "off", "stuck" (green, stuck on), "broken" (red bulb broken) */
A.light=(x,y,n,st)=>{const red=st==="r",grn=st==="g"||st==="stuck",brk=st==="broken";
 return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><rect x="-13" y="-34" width="26" height="62" rx="8" fill="#2b2b2b" stroke="#111" stroke-width="2"/>
 <circle cy="-17" r="9" fill="${red?"#ff4040":"#5a2a2a"}"/>${brk?'<path d="M-7,-24 L7,-10 M7,-24 L-7,-10" stroke="#ddd" stroke-width="2.5"/>':""}
 <circle cy="10" r="9" fill="${grn?"#33d16a":"#1f4a2c"}"/>${st==="stuck"?'<text x="0" y="45" text-anchor="middle" font-size="11" font-weight="800" fill="#1c2140">STUCK</text>':""}${brk?'<text x="0" y="45" text-anchor="middle" font-size="11" font-weight="800" fill="#1c2140">BROKEN</text>':""}
 <circle cx="18" cy="-30" r="10" fill="#fff" stroke="#1c2140" stroke-width="2"/><text x="18" y="-25.5" text-anchor="middle" font-size="12" font-weight="800" fill="#1c2140">${n}</text></g>`};
A.lightPos=(svg,L,i)=>{const p=svg.querySelector("#trk"),f=A.LIGHTS[i],m=p.getPointAtLength(f*L),c=[360,215],dx=m.x-c[0],dy=m.y-c[1],d=Math.hypot(dx,dy);return[m.x-dx/d*74,m.y-dy/d*66]};
/* a car (a cell) facing right; dmg = damaged DNA (dents + smoke) */
A.car=(dmg,col)=>`<g><rect x="-17" y="-9" width="34" height="18" rx="6" fill="${col||"#3a56a8"}" stroke="#1c2140" stroke-width="1.8"/><rect x="-6" y="-7" width="12" height="14" rx="3" fill="#cfe3ff" stroke="#1c2140" stroke-width="1.2"/>
 <rect x="-14" y="-12" width="8" height="4" rx="2" fill="#111"/><rect x="6" y="-12" width="8" height="4" rx="2" fill="#111"/><rect x="-14" y="8" width="8" height="4" rx="2" fill="#111"/><rect x="6" y="8" width="8" height="4" rx="2" fill="#111"/>
 ${dmg?'<path d="M10,-9 l3,5 l-4,2 l5,4" fill="none" stroke="#ffde59" stroke-width="2.4"/><circle cx="-22" cy="-6" r="5" fill="#9a9a9a" opacity=".8"/><circle cx="-28" cy="-12" r="6" fill="#b4b4b4" opacity=".7"/>':""}</g>`;

/* ================= tissue: normal vs cancer (viewBox 0 0 360 280) ================= */
A.tissue=(cancer,seed)=>{const R=A.rng(seed||7);let s=`<rect width="360" height="280" rx="14" fill="${cancer?"#f8e2ec":"#fbeef4"}"/>`;
 if(!cancer){for(let r=0;r<5;r++)for(let c=0;c<7;c++){const x=34+c*49+(r%2?24:0),y=34+r*53;if(x>340)continue;
   s+=`<path d="${A.blob(x,y,22,.05,R)}" fill="#f6c6d8" stroke="#b35a84" stroke-width="2.2"/><circle cx="${x}" cy="${y}" r="7.5" fill="#a78bd1"/>`}}
 else{for(let k=0;k<34;k++){const x=20+R()*320,y=20+R()*240,r=13+R()*22;
   s+=`<path d="${A.blob(x,y,r,.32,R)}" fill="#e7a9c6" stroke="#8a3f86" stroke-width="2"/><path d="${A.blob(x+R()*4-2,y+R()*4-2,r*(.5+R()*.18),.25,R)}" fill="#3b1d6e"/>`}}
 return s};
/* mixed sample for "find the cancer cells": 24 cells on a grid, 5 of them cancer cells. kinds: n / c */
A.MIX=(()=>{const R=A.rng(42),cells=[],can=[3,9,14,17,22];let i=0;for(let r=0;r<4;r++)for(let c=0;c<6;c++){cells.push({x:48+c*56+(r%2?18:0)+R()*6-3,y:52+r*62+R()*6-3,k:can.includes(i)?"c":"n",s:R()});i++}return cells})();
A.mixSvg=()=>{const R=A.rng(99);let s=`<rect width="400" height="300" rx="14" fill="#fbeef4"/>`;
 A.MIX.forEach((c,i)=>{s+=`<g class="mx" data-i="${i}" data-k="${c.k}" transform="translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})" tabindex="0" role="button" aria-label="Cell ${i+1}">`;
  if(c.k==="n")s+=`<path d="${A.blob(0,0,22,.05,R)}" fill="#f6c6d8" stroke="#b35a84" stroke-width="2.2"/><circle r="7.5" fill="#a78bd1"/>`;
  else{const r=18+c.s*12;s+=`<path d="${A.blob(0,0,r,.3,R)}" fill="#e7a9c6" stroke="#8a3f86" stroke-width="2.2"/><path d="${A.blob(1,0,r*.6,.22,R)}" fill="#3b1d6e"/>`}
  s+=`<circle class="ring" r="31" fill="none" stroke-width="5"/></g>`});return s};
/* a dish of cells for the growth race: n dots (max 64 drawn), seeded so the picture is stable */
A.dish=(n,cancer,seed)=>{const R=A.rng(seed);let s=`<circle cx="100" cy="100" r="92" fill="#fff" stroke="#9aa3c7" stroke-width="4"/><circle cx="100" cy="100" r="84" fill="${cancer?"#fbe6ee":"#f3f6fd"}"/>`;
 const m=Math.min(n,64);for(let i=0;i<m;i++){const a=R()*6.283,d=Math.sqrt(R())*70,x=100+Math.cos(a)*d,y=100+Math.sin(a)*d;
  s+=cancer?`<path d="${A.blob(x,y,8,.3,R)}" fill="#e7a9c6" stroke="#8a3f86" stroke-width="1.4"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#3b1d6e"/>`:`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="#f6c6d8" stroke="#b35a84" stroke-width="1.4"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#a78bd1"/>`}
 return s};

/* ================= tumor stages: colon wall cross-section (viewBox 0 0 640 330) ================= */
A.stage=n=>{const R=A.rng(5+n);let s=`<rect width="640" height="330" rx="14" fill="#fff4cc"/><text x="20" y="30" font-size="13" font-weight="800" fill="#6a5a1a">Inside the colon</text>`;
 s+=`<rect x="0" y="150" width="640" height="180" fill="#f7e0d4"/>`;
 /* blood vessel and lymph vessel */
 s+=`<path d="M0,268 C160,250 300,292 460,262 S640,270 640,270" fill="none" stroke="#b3262f" stroke-width="22"/><path d="M0,268 C160,250 300,292 460,262 S640,270 640,270" fill="none" stroke="#e0565e" stroke-width="15"/>`;
 s+=`<path d="M0,306 C200,296 360,318 640,300" fill="none" stroke="#2f8f63" stroke-width="12"/><path d="M0,306 C200,296 360,318 640,300" fill="none" stroke="#7fd3a5" stroke-width="7"/>`;
 s+=`<text x="626" y="250" text-anchor="end" font-size="12" font-weight="800" fill="#8a1d24">blood vessel</text><text x="626" y="324" text-anchor="end" font-size="12" font-weight="800" fill="#1d6a45">lymph vessel</text>`;
 /* the floor (basement membrane) */
 const gap=n>=3;s+=gap?`<path d="M0,152 H272 M368,152 H640" stroke="#1c2140" stroke-width="5"/>`:`<path d="M0,152 H640" stroke="#1c2140" stroke-width="5"/>`;
 s+=`<text x="16" y="172" font-size="12" font-weight="800" fill="#1c2140">the floor (basement membrane)</text>`;
 /* lining cells */
 for(let x=10;x<640;x+=26){if(n>=2&&x>220&&x<420)continue;s+=`<rect x="${x}" y="110" width="22" height="40" rx="6" fill="#f2a28a" stroke="#c0603a" stroke-width="1.5"/><circle cx="${x+11}" cy="138" r="5" fill="#8a6cc8"/>`}
 if(n>=2){/* the polyp / tumor: a bump of extra cells */
  const pts=[];for(let k=0;k<(n>=3?46:34);k++){const a=Math.PI*(R()),d=Math.sqrt(R())*95,x=320+Math.cos(a)*d*1.15,y=150-Math.sin(a)*d*.9;pts.push([x,y])}
  pts.forEach(([x,y])=>{const c=n>=3;s+=`<path d="${A.blob(x,y,c?11+R()*5:12,c?.3:.06,R)}" fill="${c?"#e7a9c6":"#f2a28a"}" stroke="${c?"#8a3f86":"#c0603a"}" stroke-width="1.5"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${c?6:4.5}" fill="${c?"#3b1d6e":"#8a6cc8"}"/>`})}
 if(n>=3){/* cells break through the floor toward the vessels */
  [[300,175],[330,190],[312,210],[345,222],[322,240]].forEach(([x,y])=>s+=`<path d="${A.blob(x,y,11,.3,R)}" fill="#e7a9c6" stroke="#8a3f86" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="5.5" fill="#3b1d6e"/>`)}
 if(n>=4){/* cells riding the highways */
  [[420,265],[500,262],[560,266],[380,309],[470,307]].forEach(([x,y])=>s+=`<circle cx="${x}" cy="${y}" r="7" fill="#c77bb0" stroke="#5b2a63" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="3" fill="#3b1d6e"/>`);
  s+=`<path d="M585,250 L548,128" stroke="#1c2140" stroke-width="3" marker-end="url(#ah2)"/><g transform="translate(500 46)"><path d="M0,40 C0,5 40,0 70,10 C70,40 40,70 0,40Z" fill="#8b5a2b" stroke="#5a3a1a" stroke-width="2"/><circle cx="34" cy="28" r="9" fill="#7a3a9a" stroke="#3b1d6e" stroke-width="2"/><text x="36" y="-6" text-anchor="middle" font-size="12" font-weight="800" fill="#1c2140">liver: new tumor</text></g>`}
 return `<defs><marker id="ah2" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#1c2140"/></marker></defs>`+s};

/* ================= pathology samples (viewBox 0 0 220 220) ================= */
A.sample=(cancer,seed)=>{const R=A.rng(seed);let s=`<circle cx="110" cy="110" r="106" fill="#1c2140"/><clipPath id="cp${seed}"><circle cx="110" cy="110" r="100"/></clipPath><g clip-path="url(#cp${seed})"><rect width="220" height="220" fill="${cancer?"#f8e2ec":"#fbeef4"}"/>`;
 if(!cancer){const g=40+R()*4;for(let r=0;r<7;r++)for(let c=0;c<7;c++){const x=10+c*g+(r%2?g/2:0),y=12+r*g*.88;s+=`<path d="${A.blob(x,y,g*.44,.05,R)}" fill="#f6c6d8" stroke="#b35a84" stroke-width="2"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(g*.14).toFixed(1)}" fill="#a78bd1"/>`}}
 else{for(let k=0;k<30;k++){const x=R()*220,y=R()*220,r=12+R()*18;s+=`<path d="${A.blob(x,y,r,.32,R)}" fill="#e7a9c6" stroke="#8a3f86" stroke-width="1.8"/><path d="${A.blob(x,y,r*(.5+R()*.15),.22,R)}" fill="#3b1d6e"/>`}}
 return s+`</g>`};
})();
