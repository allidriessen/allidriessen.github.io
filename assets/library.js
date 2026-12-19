/* Builds the list of activities for the open-access page and the catalog.
   Source: the Release Dates sheet (Publish tab) when it can be read; otherwise the activities in /assets/units.js. */
window.LIB=(function(){
var TOPICS=[{id:"eco",title:"Ecosystem Interactions & Dynamics"},{id:"me",title:"Matter & Energy"},{id:"iv",title:"Inheritance & Variation"},{id:"evo",title:"Evolution"},{id:"bs",title:"Body Systems"}];
var SUBS={iv:["Cells & Cell Processes","Cell Cycle & Cancer","DNA, Genes & Proteins","Heredity & Genetics","Reproduction & Variation"]};
var TYPES={lab:"Lab",exp:"Exploration",sim:"Simulation"};
function typeOf(id,sheetType){var s0=(sheetType||"").toLowerCase();if(s0.indexOf("data")===0||s0.indexOf("ref")===0)return"Data";if(s0.indexOf("lab")===0)return"Lab";if(s0.indexOf("sim")===0)return"Simulation";if(s0.indexOf("expl")===0)return"Exploration";var m=id.match(/-(lab|exp|sim)$/);if(m)return TYPES[m[1]];var s=(sheetType||"").toLowerCase();return s.indexOf("lab")===0?"Lab":s.indexOf("sim")===0?"Simulation":s.indexOf("expl")===0?"Exploration":""}
function build(){
  var out=[],sc=BVL.sched||{},ids=Object.keys(sc).filter(function(k){return sc[k].v3&&!/^rhs\//.test(k)&&sc[k].type!=="unit"});
  var base={};
  [].concat(window.BVL_UNITS||[],window.BVL_UNITS_BIO||[],window.BVL_UNITS_CON||[]).forEach(function(u){(u.activities||[]).forEach(function(a){if(a.id)base[a.id]=a})});
  if(!ids.length)ids=Object.keys(base);
  ids.forEach(function(id){
    var e=sc[id]&&sc[id].v3?sc[id]:null,a=base[id]||{},sg=id.split("/");
    out.push({id:id,url:a.url||("/"+id+".html"),title:(e&&e.title)||a.title||id,desc:(e&&e.desc)||a.desc||"",topic:(e&&e.topic)||sg[0],also:(e&&e.also)||"",sub:(e&&e.sub)||"",sub2:(e&&e.sub2)||"",level:(e&&e.level)||sg[1],type:typeOf(id,(e&&e.blk&&e.blk.pub&&e.blk.pub.type)||(e&&e.type)||(a.group==="data"?"data":"")),entry:e,release:a.release})});
  return out}
function status(e,k){if(!e)return"";var b=e.blk[k]||{};if(/^(hide|lock|close)/.test(b.ov))return"Hidden";if(/^open/.test(b.ov))return"Open";if(!(b.rel||b.ov||b.ord))return"";
  var m=(b.rel||"").match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);if(!m)return"Not scheduled";var a=new Date(+m[1],m[2]-1,+m[3]),n=new Date();
  if(n<a)return"Opens "+a.toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"});
  var c=(b.close||"").match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);if(c&&n>=new Date(+c[1],c[2]-1,+c[3]+1))return"Closed";return"Open"}
function load(src,ok,bad){var s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=bad;document.body.appendChild(s)}
function start(cb,err){load("/assets/units.js",function(){load("/assets/bvl.js",function(){BVL.loadSchedule(function(){cb(build())})},function(){err("bvl.js")})},function(){err("units.js")})}
return{TOPICS:TOPICS,SUBS:SUBS,build:build,status:status,start:start,typeOf:typeOf}
})();
