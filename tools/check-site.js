#!/usr/bin/env node
/* Site check: run with `node tools/check-site.js` from the repo root. No packages needed.
   1. Every local file a page points to (scripts, styles, images, links) exists.
   2. Every .js file, and every inline script in a page, has valid syntax.
   3. Every .json file parses.
   Exit code 1 if anything fails, so GitHub shows a red X on the pull request. */
const fs=require("fs"),path=require("path"),vm=require("vm");
const root=process.cwd(),skip=new Set([".git","node_modules",".github","tools","templates"]);
const problems=[];let nHtml=0,nJs=0,nJson=0;
function walk(d,out){for(const f of fs.readdirSync(d)){if(skip.has(f))continue;const p=path.join(d,f),s=fs.statSync(p);if(s.isDirectory())walk(p,out);else out.push(p)}return out}
const files=walk(root,[]);
const rel=p=>path.relative(root,p);
function exists(base,ref){
  ref=ref.split("#")[0].split("?")[0].trim();if(!ref)return true;
  if(/^(https?:|mailto:|tel:|data:|javascript:|blob:|\/\/)/i.test(ref)||/\$\{|\{\{|\+/.test(ref))return true;
  let p=ref.startsWith("/")?path.join(root,ref):path.resolve(path.dirname(base),ref);
  if(fs.existsSync(p)){const st=fs.statSync(p);return st.isDirectory()?(/[\/]$/.test(ref)&&!/^\/?$/.test(ref)?true:fs.existsSync(path.join(p,"index.html"))):true}
  if(/[\/_]$/.test(ref))return true; /* the start of a path the page finishes in JavaScript */
  return fs.existsSync(p+".html");
}
function syntax(code,label){try{new vm.Script(code,{filename:label})}catch(e){problems.push(label+": "+e.message)}}
for(const f of files){
  const ext=path.extname(f).toLowerCase();
  if(ext===".js"){nJs++;syntax(fs.readFileSync(f,"utf8"),rel(f))}
  else if(ext===".json"){nJson++;try{JSON.parse(fs.readFileSync(f,"utf8"))}catch(e){problems.push(rel(f)+": invalid JSON")}}
  else if(ext===".html"){
    nHtml++;const t=fs.readFileSync(f,"utf8");
    for(const m of t.matchAll(/<(?:script|img|source|link|a|iframe)\b[^>]*?\b(?:src|href)=["']([^"']+)["']/gi)){if(!exists(f,m[1]))problems.push(rel(f)+": missing file "+m[1])}
    for(const m of t.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
      const a=m[1];if(/\bsrc=/.test(a))continue;if(/type=["'](?!text\/javascript|module)/i.test(a))continue;
      if(m[2].trim())syntax(m[2],rel(f)+" (inline script)")}
  }
}
console.log("Checked "+nHtml+" pages, "+nJs+" scripts, "+nJson+" JSON files.");
if(problems.length){console.log("\n"+problems.length+" problem(s):");problems.slice(0,200).forEach(p=>console.log(" - "+p));process.exit(1)}
console.log("All good.");
