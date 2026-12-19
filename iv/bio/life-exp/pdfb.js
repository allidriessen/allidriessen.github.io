/* Biology (on-level) A Day in the Life of a Cell: PDF of the student's work (built from saved data, so it works from any part). */
(function(){
const L=LAB,D=L.D,W_=504,pt=L.pt;
const TITLES={p1:"Part 1: Meet the Cell",p2:"Part 2: Eating for Energy",p3:"Part 3: Reacting to the Environment",p4:"Part 4: Getting Rid of Waste",p5:"Part 5: Growing and Summary"};
const IMGS={p1:[["meet","An amoeba: a living thing made of one cell."]],p2:[["eat","Eating for energy: the amoeba wraps around food and digests it in a food vacuole."]],
 p3:[["react","Responding: the amoeba moves away from salt and toward food."]],p4:[["waste","Getting rid of waste: the contractile vacuole squirts out extra water and leftovers are pushed out."]],p5:[["grow","Growing and dividing: one cell becomes two."]]};
const ORDER=["p1","p2","p3","p4","p5"];
CH.buildPdf=(o)=>{o=o||{};const b=window.BVL,p=b.profile(),d=new PDFDoc(),now=new Date(),id=(Date.now().toString(36)+Math.random().toString(36).slice(2,5)).toUpperCase();
 const upto=o.partial?ORDER.indexOf(o.partialId||"p1"):ORDER.length-1,url=location.origin+CH.HOME;
 const banner=t=>{d.gap(8);d.room(70);d.box(54,d.y,W_,22,[58,86,168]);d.y+=4;d.text(t,{size:13,bold:true,color:[255,255,255],x:62,gap:0});d.y+=8};
 d.text(BVL.pageTitle?BVL.pageTitle("A Day in the Life of a Cell"):"A Day in the Life of a Cell",{size:20,bold:true,gap:2});d.text(BVL.ctxLine&&BVL.ctxLine()||"",{size:9.5,color:[90,90,110],gap:2});
 d.text((BVL.pageDesc?BVL.pageDesc("What jobs does a cell do to stay alive?"):"What jobs does a cell do to stay alive?")+"  Click to return to the activity page: "+url,{size:9.5,color:[26,80,200],link:url,gap:6});d.rule();
 d.text("Name: "+p.name+"     Teacher: "+p.teacher+"     Period: "+p.period,{size:11,bold:true,gap:1});
 d.text("Date: "+now.toLocaleDateString()+"     Submission ID: "+id+(o.partial?"     (Progress copy through "+o.partial+")":""),{size:10,gap:6});
 let scored=0,first=0,answered=0;
 ORDER.slice(0,upto+1).forEach(part=>{D.order.filter(i=>i.part===part&&i.t==="mc").forEach(it=>{const q=D.mc[it.id];if(!q||q.pred)return;scored++;if(q.d)answered++;if(q.d&&!q.w)first++})});
 {d.room(o.partial?44:140);const y0=d.y;d.box(54,y0,W_,(o.partial?34:122),[243,246,253],[58,86,168]);d.y+=8;
  d.text(scored?"Score: "+first+" of "+scored+" correct on the first try  ("+answered+" of "+scored+" questions answered)":"Score: no scored questions yet",{size:13,bold:true,color:[36,26,56],x:62,gap:4});
  if(!o.partial){
  d.text("Honor statement: I did this work myself.",{size:10.5,bold:true,x:62,gap:4});
  if(D.sig)d.image(D.sig,1040,300,170,62);else d.text("(No signature)",{size:10,x:62,gap:4});
  d.text("Signed by "+p.name+" on "+now.toLocaleString(),{size:9.5,x:62,gap:2});
  }
  d.y=y0+(o.partial?34:122)+10}
 scored=0;first=0;answered=0;
 if(window.BVL&&BVL.pdfSelfCheck)BVL.pdfSelfCheck(d,"biolife",W_);
 ORDER.slice(0,upto+1).forEach(part=>{
  const items=D.order.filter(i=>i.part===part);
  if(!items.length&&!IMGS[part])return;
  banner(TITLES[part]);
  items.forEach(it=>{
   if(it.t!=="mc")return;const q=D.mc[it.id];if(!q)return;d.text(pt(q.q),{size:10.5,bold:true,gap:1});
   if(q.obs){d.text("   My observations: "+(q.d?pt(q.pt||""):"(not saved)"),{size:10,color:q.d?[20,20,20]:[150,60,50],gap:3});return}
   if(q.pred){d.text("   Prediction: "+(q.d?pt(q.pt||""):"(not answered)"),{size:10,color:q.d?[20,20,20]:[150,60,50],gap:3});return}
   scored++;if(q.d)answered++;const ok=q.d&&!q.w;if(ok)first++;
   d.text("   "+(q.d?(ok?"Correct on the first try":"Correct after "+(q.w+1)+" tries"):"Not answered yet")+(q.d?"   (answer: "+pt(q.a)+")":""),{size:10,color:q.d?(ok?[20,120,60]:[160,90,20]):[150,60,50],gap:3})});
  (IMGS[part]||[]).forEach(([k,cap])=>{const im=L.img(k);d.room(im&&im.d?240:30);
   if(im&&im.d){const wpt=Math.min(W_-60,300);d.gap(4);d.text(pt(cap),{size:10.5,bold:true,gap:2,w:W_});d.image(im.d,im.w,im.h,wpt);d.gap(6)}
   else d.text(pt(cap.split(":")[0])+": (picture not saved yet)",{size:10,color:[150,150,150],gap:4})});
 });
 d.gap(6);d.room(90);d.text("Word bank",{size:12,bold:true,color:[58,86,168],gap:3});
 CH.WORD_ORDER.forEach(k=>{const v=CH.WORDS[k];d.text(pt(v.t)+": "+pt(v.d),{size:10,x:62,w:W_-14,gap:3})});
 d.gap(6);d.rule();
 return{d,id,p}};
CH.gradeReport=()=>{L.load();return BVL.gradeReport({D,title:'A Day in the Life of a Cell',sub:'Biology',file:'Day-in-the-Life-of-a-Cell',sc:'biolife',parts:ORDER.filter(k=>TITLES[k]&&k!=="intro").map(k=>[TITLES[k],k]),honor:"Honor statement: I did this work myself."})};
CH.pdf=(msgEl,o)=>{if(!window.BVL||!BVL.user()){msgEl.className="fb bad";msgEl.textContent="Sign in on the home page first so your work can be saved and printed.";return}
 try{L.load();const r=CH.buildPdf(o),nm="Day-in-the-Life-of-a-Cell-"+r.p.name.replace(/\s+/g,"-")+".pdf";
  r.d.save(nm,(i,n)=>r.p.name+" · "+r.p.teacher+" · Period "+r.p.period+" · ID "+r.id+" · Page "+i+" of "+n);msgEl.className="fb good";msgEl.textContent="Your PDF was saved. Check your Downloads or Files app. Upload it to Schoology."}
 catch(e){msgEl.className="fb bad";msgEl.textContent="Could not make the PDF: "+e.message}};
})();
